import { MAX_CUP_ML } from '../data/sensor-events';
import type {
  DerivedPatientStatus,
  HydrationConcernScoreBreakdown,
  NursePatientAction,
  PatientProfile,
  RefillPriorityScoreBreakdown,
  ScoreComponent,
  SensorCupEvent,
} from './types';
import { clamp, getHoursIntoClinicalDay, minutesBetween } from '../utils/time';

export function getPatientEvents(
  sensorCupId: string,
  events: SensorCupEvent[],
): SensorCupEvent[] {
  return events
    .filter((event) => event.sensorCupId === sensorCupId)
    .sort((left, right) => left.timestamp.localeCompare(right.timestamp));
}

export function withManualRefillEvent(
  events: SensorCupEvent[],
  sensorCupId: string,
  nurseAction?: NursePatientAction,
): SensorCupEvent[] {
  if (!nurseAction?.lastManualRefillAt) {
    return events;
  }

  const lastEvent = events[events.length - 1];
  if (lastEvent && nurseAction.lastManualRefillAt <= lastEvent.timestamp) {
    return events;
  }

  return [
    ...events,
    {
      sensorCupId,
      timestamp: nurseAction.lastManualRefillAt,
      cupWeight: 280 + MAX_CUP_ML,
      estimatedLiquidMl: MAX_CUP_ML,
      inferredEventType: 'refill',
      confidenceScore: 1,
    },
  ];
}

export function getConsumedTodayMl(events: SensorCupEvent[]): number {
  return events.reduce((total, event, index) => {
    if (index === 0) {
      return total;
    }

    const previous = events[index - 1];

    if (event.inferredEventType !== 'drink') {
      return total;
    }

    return total + Math.max(0, previous.estimatedLiquidMl - event.estimatedLiquidMl);
  }, 0);
}

export function getTimeline(events: SensorCupEvent[]) {
  let cumulative = 0;

  return events.map((event, index) => {
    if (index > 0 && event.inferredEventType === 'drink') {
      const previous = events[index - 1];
      cumulative += Math.max(0, previous.estimatedLiquidMl - event.estimatedLiquidMl);
    }

    return {
      timestamp: event.timestamp,
      liquidMl: event.estimatedLiquidMl,
      cumulativeIntakeMl: cumulative,
      eventType: event.inferredEventType,
    };
  });
}

export function getCurrentCupMl(
  events: SensorCupEvent[],
  nurseAction?: NursePatientAction,
): { currentCupMl: number; lastRefillTime: string | null } {
  const lastEvent = events[events.length - 1];
  const baseCupMl = lastEvent?.estimatedLiquidMl ?? 0;
  const lastSensorRefill = [...events]
    .reverse()
    .find((event) => event.inferredEventType === 'refill')?.timestamp ?? null;

  if (
    nurseAction?.lastManualRefillAt &&
    (!lastEvent || nurseAction.lastManualRefillAt > lastEvent.timestamp)
  ) {
    return { currentCupMl: MAX_CUP_ML, lastRefillTime: nurseAction.lastManualRefillAt };
  }

  return { currentCupMl: baseCupMl, lastRefillTime: lastSensorRefill };
}

export function getTimeSinceLastDrinkMinutes(
  events: SensorCupEvent[],
  now: string,
): number | null {
  const lastDrink = [...events]
    .reverse()
    .find((event) => event.inferredEventType === 'drink');

  return lastDrink ? minutesBetween(lastDrink.timestamp, now) : null;
}

export function getExpectedIntakeByNowMl(
  patient: PatientProfile,
  now: string,
): number {
  const progressThroughDay = clamp(getHoursIntoClinicalDay(now) / 16, 0, 1);
  return patient.fluidGoalMlPerDay * progressThroughDay;
}

function levelFromScore(score: number): RefillPriorityScoreBreakdown['level'] {
  if (score >= 70) {
    return 'urgent';
  }

  if (score >= 50) {
    return 'high';
  }

  if (score >= 25) {
    return 'moderate';
  }

  return 'low';
}

function concernLevelFromScore(
  score: number,
): HydrationConcernScoreBreakdown['level'] {
  if (score >= 70) {
    return 'needs-review';
  }

  if (score >= 50) {
    return 'high';
  }

  if (score >= 25) {
    return 'watch';
  }

  return 'low';
}

function assistancePoints(patient: PatientProfile): ScoreComponent {
  if (patient.assistanceNeeded === 'full-assist') {
    return {
      label: 'Dependence level',
      points: 15,
      detail: 'Needs full assistance for oral intake support.',
    };
  }

  if (patient.assistanceNeeded === 'partial-assist') {
    return {
      label: 'Dependence level',
      points: 10,
      detail: 'Partial assistance may delay refills or prompting.',
    };
  }

  if (patient.assistanceNeeded === 'prompting') {
    return {
      label: 'Dependence level',
      points: 6,
      detail: 'Benefits from prompting during the shift.',
    };
  }

  return {
    label: 'Dependence level',
    points: 0,
    detail: 'Independent with fluids.',
  };
}

export function calculateRefillPriority(
  patient: PatientProfile,
  events: SensorCupEvent[],
  now: string,
  nurseAction?: NursePatientAction,
): RefillPriorityScoreBreakdown {
  if (patient.npoFlag) {
    return {
      score: 0,
      level: 'low',
      components: [
        {
          label: 'NPO guardrail',
          points: 0,
          detail: 'Normal refill prompting is suppressed while NPO is active.',
        },
      ],
      reasons: ['NPO plan in place; refill prompts suppressed.'],
    };
  }

  const components: ScoreComponent[] = [];
  const { currentCupMl, lastRefillTime } = getCurrentCupMl(events, nurseAction);
  const remainingPercent = clamp((currentCupMl / MAX_CUP_ML) * 100, 0, 100);
  const consumedTodayMl = getConsumedTodayMl(events);
  const timeSinceDrinkMinutes = getTimeSinceLastDrinkMinutes(events, now);

  let score = 0;

  if (remainingPercent <= 10) {
    components.push({
      label: 'Cup remaining',
      points: 40,
      detail: 'Cup is nearly empty and likely needs immediate refill support.',
    });
    score += 40;
  } else if (remainingPercent <= 25) {
    components.push({
      label: 'Cup remaining',
      points: 28,
      detail: 'Cup is low and should be refilled soon.',
    });
    score += 28;
  } else if (remainingPercent <= 50) {
    components.push({
      label: 'Cup remaining',
      points: 12,
      detail: 'Cup is partly depleted.',
    });
    score += 12;
  } else {
    components.push({
      label: 'Cup remaining',
      points: 0,
      detail: 'Cup has adequate remaining volume.',
    });
  }

  if (consumedTodayMl >= 500 && remainingPercent <= 25) {
    components.push({
      label: 'Recent intake demand',
      points: 14,
      detail: 'Patient has been drinking steadily and may need a timely refill.',
    });
    score += 14;
  } else if (consumedTodayMl < 200 && remainingPercent <= 25) {
    components.push({
      label: 'Recent intake demand',
      points: 4,
      detail: 'Low intake lowers urgency slightly but cup is still low.',
    });
    score += 4;
  } else {
    components.push({
      label: 'Recent intake demand',
      points: 0,
      detail: 'Recent drinking pattern does not add refill urgency.',
    });
  }

  if (lastRefillTime) {
    const minutesSinceRefill = minutesBetween(lastRefillTime, now);
    if (minutesSinceRefill >= 360) {
      components.push({
        label: 'Time since refill',
        points: 12,
        detail: 'No refill logged for at least 6 hours.',
      });
      score += 12;
    } else if (minutesSinceRefill >= 240) {
      components.push({
        label: 'Time since refill',
        points: 8,
        detail: 'No refill logged for at least 4 hours.',
      });
      score += 8;
    } else {
      components.push({
        label: 'Time since refill',
        points: 0,
        detail: 'Refill timing is still recent.',
      });
    }
  }

  const dependence = assistancePoints(patient);
  components.push(dependence);
  score += dependence.points;

  if (timeSinceDrinkMinutes !== null && timeSinceDrinkMinutes >= 150 && remainingPercent <= 25) {
    components.push({
      label: 'Delayed follow-up',
      points: 8,
      detail: 'Low cup volume has persisted without a recent drink.',
    });
    score += 8;
  }

  score = clamp(score, 0, 100);

  return {
    score,
    level: levelFromScore(score),
    components,
    reasons: components.filter((component) => component.points > 0).map((component) => component.detail),
  };
}

export function calculateHydrationConcern(
  patient: PatientProfile,
  events: SensorCupEvent[],
  now: string,
): HydrationConcernScoreBreakdown {
  if (patient.npoFlag) {
    return {
      score: 0,
      level: 'low',
      components: [
        {
          label: 'NPO guardrail',
          points: 0,
          detail: 'Hydration prompting is deferred to the active NPO plan.',
        },
      ],
      reasons: ['Monitoring only while NPO remains active.'],
    };
  }

  const components: ScoreComponent[] = [];
  const consumedTodayMl = getConsumedTodayMl(events);
  const expectedByNowMl = getExpectedIntakeByNowMl(patient, now);
  const deficitRatio = expectedByNowMl === 0 ? 0 : (expectedByNowMl - consumedTodayMl) / expectedByNowMl;
  const timeSinceDrinkMinutes = getTimeSinceLastDrinkMinutes(events, now);
  let score = 0;

  if (deficitRatio >= 0.55) {
    components.push({
      label: 'Intake versus expected',
      points: 34,
      detail: 'Intake is well below expected progress for the current time of day.',
    });
    score += 34;
  } else if (deficitRatio >= 0.35) {
    components.push({
      label: 'Intake versus expected',
      points: 24,
      detail: 'Intake is lagging behind expected progress.',
    });
    score += 24;
  } else if (deficitRatio >= 0.15) {
    components.push({
      label: 'Intake versus expected',
      points: 12,
      detail: 'Intake is slightly behind target.',
    });
    score += 12;
  } else {
    components.push({
      label: 'Intake versus expected',
      points: 0,
      detail: 'Intake is on track for the current time of day.',
    });
  }

  if (patient.age >= 85) {
    components.push({
      label: 'Age-related vulnerability',
      points: 14,
      detail: 'Advanced age can increase hydration support needs.',
    });
    score += 14;
  } else if (patient.age >= 75) {
    components.push({
      label: 'Age-related vulnerability',
      points: 8,
      detail: 'Older age adds moderate hydration concern.',
    });
    score += 8;
  }

  if (patient.bodyWeightKg <= 52) {
    components.push({
      label: 'Body weight factor',
      points: 6,
      detail: 'Lower body weight narrows hydration reserve.',
    });
    score += 6;
  }

  if (patient.medicationsRiskFlags.length > 0) {
    const medicationPoints = Math.min(12, patient.medicationsRiskFlags.length * 4);
    components.push({
      label: 'Medication risk flags',
      points: medicationPoints,
      detail: `${patient.medicationsRiskFlags.length} medication-related hydration risk flag(s) documented.`,
    });
    score += medicationPoints;
  }

  if (patient.deliriumVulnerabilityFlags.length > 0) {
    const vulnerabilityPoints = Math.min(12, patient.deliriumVulnerabilityFlags.length * 4);
    components.push({
      label: 'Delirium vulnerability flags',
      points: vulnerabilityPoints,
      detail: `${patient.deliriumVulnerabilityFlags.length} delirium vulnerability factor(s) documented.`,
    });
    score += vulnerabilityPoints;
  }

  if (timeSinceDrinkMinutes !== null && timeSinceDrinkMinutes >= 180) {
    components.push({
      label: 'Time since last drink',
      points: 14,
      detail: 'Long interval since the last drink event.',
    });
    score += 14;
  } else if (timeSinceDrinkMinutes !== null && timeSinceDrinkMinutes >= 120) {
    components.push({
      label: 'Time since last drink',
      points: 8,
      detail: 'Last drink was over 2 hours ago.',
    });
    score += 8;
  }

  const drinkEvents = events.filter((event) => event.inferredEventType === 'drink').length;
  if (drinkEvents <= 2 && consumedTodayMl < expectedByNowMl * 0.6) {
    components.push({
      label: 'Low-intake pattern',
      points: 12,
      detail: 'Pattern suggests repeated low intake across the shift so far.',
    });
    score += 12;
  }

  if (patient.fluidRestrictionFlag) {
    components.push({
      label: 'Fluid restriction caution',
      points: 6,
      detail: 'Restricted fluid plan requires review instead of standard encouragement prompts.',
    });
    score += 6;
  }

  score = clamp(score, 0, 100);

  return {
    score,
    level: concernLevelFromScore(score),
    components,
    reasons: components.filter((component) => component.points > 0).map((component) => component.detail),
  };
}

export function isStatusNeedingAttention(patient: DerivedPatientStatus): boolean {
  return (
    patient.refillPriority.score >= 50 ||
    patient.hydrationConcern.score >= 50 ||
    patient.alertStatus === 'attention'
  );
}
