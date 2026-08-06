import { MAX_CUP_ML } from '../data/sensor-events';
import {
  getDayWindow,
  getHoursIntoClinicalDay,
  minutesBetween,
  clamp,
} from '../utils/time';
import { classifyDeviceSamples, getEffectiveEventType } from './events';
import type {
  ClassifiedEvent,
  DerivedPatientStatus,
  DeviceStatus,
  HydraSenseDevice,
  IntakeTimelinePoint,
  MonitoringStatus,
  NurseActionState,
  PatientProfile,
  RecommendedAction,
  WeightSample,
} from './types';

const LOW_BATTERY_THRESHOLD = 20;
const LOW_INTAKE_PROGRESS = 50;
const APPROACHING_LIMIT_PROGRESS = 85;
const CLINICAL_DAY_HOURS = 12;

function getPatientAction(state: NurseActionState, patientId: string) {
  return (
    state.patients[patientId] ?? {
      patientId,
      acknowledged: false,
      completedTaskIds: [],
      eventCorrections: {},
    }
  );
}

export function getDeviceStatus(device: HydraSenseDevice | null): DeviceStatus {
  if (!device) {
    return 'unassigned';
  }
  if (device.bleStatus === 'offline') {
    return 'offline';
  }
  if ((device.batteryPercent ?? 100) <= LOW_BATTERY_THRESHOLD) {
    return 'low-battery';
  }
  if (device.bleStatus === 'weak') {
    return 'weak-signal';
  }
  if (!device.assignedPatientId) {
    return 'unassigned';
  }
  return 'connected';
}

function buildTimeline(events: ClassifiedEvent[]): IntakeTimelinePoint[] {
  let cumulative = 0;
  const points: IntakeTimelinePoint[] = [];

  for (const event of events) {
    const effective = getEffectiveEventType(event);
    if (effective === 'estimated-intake') {
      cumulative += Math.abs(event.deltaMl);
    }

    points.push({
      timestamp: event.timestamp,
      liquidMl: event.currentMl,
      cumulativeIntakeMl: cumulative,
      eventType:
        event.staffCorrection && effective !== 'excluded'
          ? 'corrected'
          : event.classification,
    });
  }

  return points;
}

function expectedProgressPercent(now: string, targetMl: number, consumedMl: number): number {
  const hours = getHoursIntoClinicalDay(now);
  const expectedByNow = targetMl * clamp(hours / CLINICAL_DAY_HOURS, 0, 1);
  if (expectedByNow <= 0) {
    return 100;
  }
  return clamp((consumedMl / expectedByNow) * 100, 0, 200);
}

function absoluteProgressPercent(consumedMl: number, targetMl: number): number {
  if (targetMl <= 0) {
    return 0;
  }
  return clamp((consumedMl / targetMl) * 100, 0, 200);
}

function getMonitoringStatus(params: {
  deviceStatus: DeviceStatus;
  monitoringType: PatientProfile['monitoringType'];
  progressPercent: number;
  absoluteProgress: number;
  openUncertainCount: number;
  acknowledged: boolean;
}): MonitoringStatus {
  const {
    deviceStatus,
    monitoringType,
    progressPercent,
    absoluteProgress,
    openUncertainCount,
    acknowledged,
  } = params;

  if (deviceStatus === 'offline' || deviceStatus === 'unassigned') {
    return 'device-issue';
  }

  if (openUncertainCount > 0 && !acknowledged) {
    return 'attention';
  }

  if (monitoringType === 'fluid-restriction' && absoluteProgress >= APPROACHING_LIMIT_PROGRESS) {
    return 'approaching-limit';
  }

  if (monitoringType === 'standard-target' && progressPercent < LOW_INTAKE_PROGRESS) {
    return 'low-intake';
  }

  if (deviceStatus === 'low-battery') {
    return 'device-issue';
  }

  return 'on-track';
}

function getRecommendedAction(params: {
  deviceStatus: DeviceStatus;
  monitoringStatus: MonitoringStatus;
  openUncertainCount: number;
  progressPercent: number;
}): RecommendedAction {
  const { deviceStatus, monitoringStatus, openUncertainCount, progressPercent } = params;

  if (deviceStatus === 'offline' || deviceStatus === 'unassigned') {
    return 'Check device connection';
  }
  if (deviceStatus === 'low-battery') {
    return 'Charge device';
  }
  if (openUncertainCount > 0) {
    return 'Review uncertain event';
  }
  if (monitoringStatus === 'approaching-limit') {
    return 'Review fluid-limit risk';
  }
  if (monitoringStatus === 'low-intake') {
    return progressPercent < 40 ? 'Review low intake' : 'Encourage oral fluids';
  }
  if (monitoringStatus === 'device-issue') {
    return 'Check device connection';
  }
  return 'Continue routine monitoring';
}

export function derivePatientStatus(
  patient: PatientProfile,
  devices: HydraSenseDevice[],
  samples: WeightSample[],
  now: string,
  nurseState: NurseActionState,
): DerivedPatientStatus {
  const action = getPatientAction(nurseState, patient.patientId);
  const device =
    devices.find((item) => item.assignedPatientId === patient.patientId) ?? null;
  const deviceStatus = getDeviceStatus(device);

  const rawEvents = device
    ? classifyDeviceSamples(
        samples,
        device.deviceId,
        patient.patientId,
        action.eventCorrections,
      )
    : [];

  const { start } = getDayWindow(now);
  const todayEvents = rawEvents.filter(
    (event) => new Date(event.timestamp).getTime() >= start.getTime(),
  );

  const intakeEvents = todayEvents.filter(
    (event) => getEffectiveEventType(event) === 'estimated-intake',
  );
  const refillEvents = todayEvents.filter(
    (event) => getEffectiveEventType(event) === 'refill-replacement',
  );
  const uncertainEvents = todayEvents.filter(
    (event) =>
      getEffectiveEventType(event) === 'uncertain' &&
      !event.staffCorrection,
  );

  const consumedTodayMl = intakeEvents.reduce(
    (sum, event) => sum + Math.abs(event.deltaMl),
    0,
  );

  const lastSample = device
    ? samples
        .filter((sample) => sample.deviceId === device.deviceId)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0]
    : undefined;

  const currentCupMl = lastSample?.liquidMl ?? 0;
  const currentCupPercent = clamp((currentCupMl / MAX_CUP_ML) * 100, 0, 100);

  const lastIntake = intakeEvents[intakeEvents.length - 1] ?? null;
  const lastRefill = refillEvents[refillEvents.length - 1] ?? null;

  const absoluteProgress = absoluteProgressPercent(
    consumedTodayMl,
    patient.dailyTargetOrLimitMl,
  );
  const progressPercent =
    patient.monitoringType === 'fluid-restriction'
      ? absoluteProgress
      : expectedProgressPercent(now, patient.dailyTargetOrLimitMl, consumedTodayMl);

  const monitoringStatus = getMonitoringStatus({
    deviceStatus,
    monitoringType: patient.monitoringType,
    progressPercent,
    absoluteProgress,
    openUncertainCount: uncertainEvents.length,
    acknowledged: action.acknowledged,
  });

  const recommendedAction = getRecommendedAction({
    deviceStatus,
    monitoringStatus,
    openUncertainCount: uncertainEvents.length,
    progressPercent,
  });

  const requiresAttention =
    deviceStatus === 'offline' ||
    deviceStatus === 'unassigned' ||
    deviceStatus === 'low-battery' ||
    monitoringStatus === 'approaching-limit' ||
    monitoringStatus === 'attention' ||
    (monitoringStatus === 'low-intake' && progressPercent < 40);

  return {
    patient,
    device,
    deviceStatus,
    monitoringStatus,
    recommendedAction,
    currentCupMl,
    currentCupPercent,
    consumedTodayMl,
    dailyTargetOrLimitMl: patient.dailyTargetOrLimitMl,
    progressPercent,
    timeSinceLastIntakeMinutes: lastIntake
      ? minutesBetween(lastIntake.timestamp, now)
      : null,
    lastIntakeTime: lastIntake?.timestamp ?? null,
    lastRefillTime: lastRefill?.timestamp ?? null,
    events: todayEvents,
    intakeEvents,
    refillEvents,
    uncertainEvents,
    openUncertainCount: uncertainEvents.length,
    timeline: buildTimeline(todayEvents),
    requiresAttention,
  };
}
