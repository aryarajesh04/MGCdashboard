import type { DerivedPatientStatus, TaskGroup, TaskQueueItem } from './types';

function determineTaskGroup(patient: DerivedPatientStatus): TaskGroup | null {
  if (patient.monitoringOnly || patient.alertStatus === 'suppressed') {
    return null;
  }

  if (patient.refillPriority.score >= 50) {
    return 'Refill now';
  }

  if (
    patient.hydrationConcern.score >= 55 ||
    (patient.hydrationConcern.score >= 35 && patient.fluidCaution)
  ) {
    return 'Review patient';
  }

  if (patient.hydrationConcern.score >= 25) {
    return 'Encourage oral fluids';
  }

  return null;
}

export function buildTaskQueue(derivedPatients: DerivedPatientStatus[]): TaskQueueItem[] {
  return derivedPatients
    .map((patient) => {
      const group = determineTaskGroup(patient);

      if (!group) {
        return null;
      }

      const priorityScore =
        group === 'Refill now'
          ? patient.refillPriority.score
          : patient.hydrationConcern.score;

      return {
        id: `${patient.patient.patientId}-${group}`,
        patientId: patient.patient.patientId,
        roomNumber: patient.patient.roomNumber,
        patientName: patient.patient.name,
        group,
        priorityScore,
        alertStatus: patient.alertStatus,
        label:
          group === 'Refill now'
            ? 'Cup low, refill support needed'
            : group === 'Review patient'
              ? 'Hydration concern needs review'
              : 'Encourage oral fluids',
        rationale:
          group === 'Refill now'
            ? patient.refillPriority.reasons[0] ?? 'Low remaining cup volume.'
            : patient.hydrationConcern.reasons[0] ?? 'Hydration concern needs review.',
        recommendedAction: patient.recommendedAction,
        acknowledged: patient.nurseAcknowledged,
        suppressed: patient.alertStatus === 'suppressed',
      } satisfies TaskQueueItem;
    })
    .filter((item): item is TaskQueueItem => item !== null)
    .sort((left, right) => right.priorityScore - left.priorityScore);
}
