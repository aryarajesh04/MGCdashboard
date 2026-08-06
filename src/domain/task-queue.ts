import type { DerivedPatientStatus, TaskGroup, TaskQueueItem } from './types';
import { MOCK_NOW } from '../utils/time';
import { formatMl, formatPercent, formatMinutes } from '../utils/formatters';

const groupOrder: TaskGroup[] = [
  'Low intake',
  'Approaching fluid limit',
  'Low battery',
  'Review uncertain event',
  'Device issue',
];

export function buildTaskQueue(patients: DerivedPatientStatus[]): TaskQueueItem[] {
  const tasks: TaskQueueItem[] = [];

  for (const patient of patients) {
    const { patient: profile, device, deviceStatus, monitoringStatus } = patient;

    if (deviceStatus === 'offline' || deviceStatus === 'unassigned') {
      tasks.push({
        id: `${profile.patientId}-device`,
        patientId: profile.patientId,
        roomNumber: profile.roomNumber,
        patientName: profile.name,
        group: 'Device issue',
        reason:
          deviceStatus === 'unassigned'
            ? 'No HydraSense device assigned'
            : 'Device offline / not connected over BLE',
        relevantValue: device?.deviceId ?? 'Unassigned',
        timeRaised: MOCK_NOW,
        suggestedAction: 'Check device connection',
        acknowledged: false,
      });
    } else if (deviceStatus === 'low-battery') {
      tasks.push({
        id: `${profile.patientId}-battery`,
        patientId: profile.patientId,
        roomNumber: profile.roomNumber,
        patientName: profile.name,
        group: 'Low battery',
        reason: 'Device battery is low',
        relevantValue: `${device?.batteryPercent ?? 0}%`,
        timeRaised: MOCK_NOW,
        suggestedAction: 'Charge device',
        acknowledged: false,
      });
    }

    for (const event of patient.uncertainEvents) {
      tasks.push({
        id: `${profile.patientId}-uncertain-${event.id}`,
        patientId: profile.patientId,
        roomNumber: profile.roomNumber,
        patientName: profile.name,
        group: 'Review uncertain event',
        reason: event.classificationReason,
        relevantValue: `${event.deltaMl > 0 ? '+' : ''}${Math.round(event.deltaMl)} ml`,
        timeRaised: event.timestamp,
        suggestedAction: 'Review uncertain event',
        acknowledged: false,
      });
    }

    if (monitoringStatus === 'approaching-limit') {
      tasks.push({
        id: `${profile.patientId}-limit`,
        patientId: profile.patientId,
        roomNumber: profile.roomNumber,
        patientName: profile.name,
        group: 'Approaching fluid limit',
        reason: 'Consumed volume is approaching the clinician-set fluid limit',
        relevantValue: `${formatMl(patient.consumedTodayMl)} / ${formatMl(patient.dailyTargetOrLimitMl)} (${formatPercent(patient.progressPercent)})`,
        timeRaised: MOCK_NOW,
        suggestedAction: 'Review fluid-limit risk',
        acknowledged: false,
      });
    }

    if (monitoringStatus === 'low-intake') {
      tasks.push({
        id: `${profile.patientId}-low-intake`,
        patientId: profile.patientId,
        roomNumber: profile.roomNumber,
        patientName: profile.name,
        group: 'Low intake',
        reason: 'Estimated intake is behind expected progress toward the daily target',
        relevantValue: `${formatPercent(patient.progressPercent)} · last intake ${formatMinutes(patient.timeSinceLastIntakeMinutes)}`,
        timeRaised: patient.lastIntakeTime ?? MOCK_NOW,
        suggestedAction:
          patient.progressPercent < 40 ? 'Review low intake' : 'Encourage oral fluids',
        acknowledged: false,
      });
    }
  }

  return tasks.sort((left, right) => {
    const groupDiff = groupOrder.indexOf(left.group) - groupOrder.indexOf(right.group);
    if (groupDiff !== 0) {
      return groupDiff;
    }
    return right.timeRaised.localeCompare(left.timeRaised);
  });
}
