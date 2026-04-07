import { MAX_CUP_ML } from '../data/sensor-events';
import {
  calculateHydrationConcern,
  calculateRefillPriority,
  getConsumedTodayMl,
  getCurrentCupMl,
  getExpectedIntakeByNowMl,
  getPatientEvents,
  getTimeSinceLastDrinkMinutes,
  getTimeline,
  withManualRefillEvent,
} from './scoring';
import type {
  AlertStatus,
  DerivedPatientStatus,
  NurseActionState,
  PatientProfile,
  RecommendedAction,
  SensorCupEvent,
} from './types';
import { buildExplanationLines, buildRiskFactors } from './explanations';
import { clamp } from '../utils/time';

function getRecommendedAction(
  patient: PatientProfile,
  currentCupPercent: number,
  refillScore: number,
  concernScore: number,
): RecommendedAction {
  if (patient.npoFlag) {
    return 'Monitor per NPO plan';
  }

  if (patient.fluidRestrictionFlag && concernScore >= 45) {
    return 'Review restricted fluid plan';
  }

  if (refillScore >= 70 || currentCupPercent <= 10) {
    return 'Refill now';
  }

  if (refillScore >= 45) {
    return 'Refill cup soon';
  }

  if (concernScore >= 55) {
    return 'Review hydration support needs';
  }

  if (concernScore >= 30) {
    return 'Encourage oral fluids';
  }

  return 'Continue routine monitoring';
}

function getAlertStatus(
  patient: PatientProfile,
  refillScore: number,
  concernScore: number,
  acknowledged: boolean,
  suppressed: boolean,
): AlertStatus {
  if (patient.npoFlag) {
    return 'monitoring-only';
  }

  if (suppressed) {
    return 'suppressed';
  }

  if (acknowledged) {
    return 'acknowledged';
  }

  if (refillScore >= 50 || concernScore >= 50) {
    return 'attention';
  }

  if (refillScore >= 25 || concernScore >= 25) {
    return 'watch';
  }

  return 'routine';
}

export function derivePatientStatus(
  patient: PatientProfile,
  allEvents: SensorCupEvent[],
  now: string,
  nurseState: NurseActionState,
): DerivedPatientStatus {
  const patientEvents = getPatientEvents(patient.sensorCupId, allEvents);
  const patientAction = nurseState.patients[patient.patientId];
  const displayEvents = withManualRefillEvent(
    patientEvents,
    patient.sensorCupId,
    patientAction,
  );
  const refillPriority = calculateRefillPriority(patient, patientEvents, now, patientAction);
  const hydrationConcern = calculateHydrationConcern(patient, patientEvents, now);
  const { currentCupMl, lastRefillTime } = getCurrentCupMl(patientEvents, patientAction);
  const currentCupPercent = clamp((currentCupMl / MAX_CUP_ML) * 100, 0, 100);
  const consumedTodayMl = getConsumedTodayMl(patientEvents);
  const expectedIntakeByNowMl = getExpectedIntakeByNowMl(patient, now);
  const intakeProgressPercent = expectedIntakeByNowMl
    ? clamp((consumedTodayMl / expectedIntakeByNowMl) * 100, 0, 160)
    : 0;
  const timeSinceLastDrinkMinutes = getTimeSinceLastDrinkMinutes(patientEvents, now);
  const suppressed =
    patientAction?.suppressedUntil !== undefined &&
    new Date(patientAction.suppressedUntil).getTime() > new Date(now).getTime();
  const recommendedAction = getRecommendedAction(
    patient,
    currentCupPercent,
    refillPriority.score,
    hydrationConcern.score,
  );
  const alertStatus = getAlertStatus(
    patient,
    refillPriority.score,
    hydrationConcern.score,
    patientAction?.acknowledged ?? false,
    suppressed,
  );

  return {
    patient,
    currentCupMl,
    currentCupPercent,
    consumedTodayMl,
    expectedIntakeByNowMl,
    intakeProgressPercent,
    timeSinceLastDrinkMinutes,
    lastRefillTime,
    refillPriority,
    hydrationConcern,
    recommendedAction,
    alertStatus,
    nurseAcknowledged: patientAction?.acknowledged ?? false,
    fluidCaution: patient.fluidRestrictionFlag,
    monitoringOnly: patient.npoFlag,
    riskFactors: buildRiskFactors(patient),
    explanation: buildExplanationLines(refillPriority, hydrationConcern),
    timeline: getTimeline(displayEvents),
  };
}
