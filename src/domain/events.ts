import type {
  ClassifiedEvent,
  EventClassification,
  HydraSenseDevice,
  NurseActionState,
  StaffCorrection,
  WeightSample,
} from './types';

/** Stable deltas below this are treated as noise / uncertain. */
export const MIN_STABLE_DELTA_ML = 25;
/** Decreases larger than this without a clean signature are uncertain. */
export const MAX_INTAKE_DELTA_ML = 350;
/** Increases larger than this are still accepted as refill if stable. */
export const MAX_REFILL_DELTA_ML = 800;

function classifyDelta(
  previousMl: number,
  currentMl: number,
  unstable?: boolean,
): { classification: EventClassification; reason: string } {
  const deltaMl = currentMl - previousMl;
  const abs = Math.abs(deltaMl);

  if (unstable) {
    return {
      classification: 'uncertain',
      reason: 'Unstable weight change — needs staff review',
    };
  }

  if (abs < MIN_STABLE_DELTA_ML) {
    return {
      classification: 'uncertain',
      reason: `Small change (${abs} ml) — may be noise or partial pour`,
    };
  }

  if (deltaMl < 0) {
    if (abs > MAX_INTAKE_DELTA_ML) {
      return {
        classification: 'uncertain',
        reason: `Unusually large decrease (${abs} ml) — confirm intake vs spill`,
      };
    }
    return {
      classification: 'estimated-intake',
      reason: `Stable decrease of ${abs} ml`,
    };
  }

  if (deltaMl > 0) {
    if (abs > MAX_REFILL_DELTA_ML) {
      return {
        classification: 'uncertain',
        reason: `Inconsistent increase (${abs} ml)`,
      };
    }
    return {
      classification: 'refill-replacement',
      reason: `Stable increase of ${abs} ml — refill or container replacement`,
    };
  }

  return {
    classification: 'uncertain',
    reason: 'No measurable change',
  };
}

function applyCorrection(
  classification: EventClassification,
  correction?: StaffCorrection,
): { effective: EventClassification | 'spill' | 'ignored'; resolved: boolean } {
  if (!correction) {
    return {
      effective: classification,
      resolved: classification !== 'uncertain',
    };
  }

  switch (correction) {
    case 'confirm-intake':
      return { effective: 'estimated-intake', resolved: true };
    case 'mark-refill':
      return { effective: 'refill-replacement', resolved: true };
    case 'mark-spill':
      return { effective: 'spill', resolved: true };
    case 'ignore':
      return { effective: 'ignored', resolved: true };
  }
}

export function classifyDeviceSamples(
  samples: WeightSample[],
  deviceId: string,
  patientId: string | null,
  corrections: Record<string, StaffCorrection> = {},
): ClassifiedEvent[] {
  const ordered = samples
    .filter((sample) => sample.deviceId === deviceId)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const events: ClassifiedEvent[] = [];

  for (let index = 1; index < ordered.length; index += 1) {
    const previous = ordered[index - 1];
    const current = ordered[index];
    const deltaMl = current.liquidMl - previous.liquidMl;
    const { classification, reason } = classifyDelta(
      previous.liquidMl,
      current.liquidMl,
      current.unstable,
    );
    const id = `${deviceId}-${current.timestamp}`;
    const correction = corrections[id];
    const applied = applyCorrection(classification, correction);

    let finalClassification: EventClassification = classification;
    let finalReason = reason;

    if (correction === 'confirm-intake') {
      finalClassification = 'estimated-intake';
      finalReason = 'Staff confirmed as intake';
    } else if (correction === 'mark-refill') {
      finalClassification = 'refill-replacement';
      finalReason = 'Staff marked as refill / replacement';
    } else if (correction === 'mark-spill') {
      finalClassification = 'uncertain';
      finalReason = 'Staff marked as spill / discarded (excluded from intake)';
    } else if (correction === 'ignore') {
      finalClassification = 'uncertain';
      finalReason = 'Staff ignored erroneous reading';
    }

    events.push({
      id,
      deviceId,
      patientId,
      timestamp: current.timestamp,
      previousMl: previous.liquidMl,
      currentMl: current.liquidMl,
      deltaMl,
      classification: finalClassification,
      classificationReason: finalReason,
      staffCorrection: correction,
      resolved:
        applied.resolved ||
        correction === 'mark-spill' ||
        correction === 'ignore',
    });
  }

  return events;
}

export function resolveDevices(
  seedDevices: HydraSenseDevice[],
  assignments: NurseActionState['deviceAssignments'],
): HydraSenseDevice[] {
  return seedDevices.map((device) => ({
    ...device,
    assignedPatientId:
      device.deviceId in assignments
        ? assignments[device.deviceId]
        : device.assignedPatientId,
  }));
}

export function getEffectiveEventType(
  event: ClassifiedEvent,
): 'estimated-intake' | 'refill-replacement' | 'uncertain' | 'excluded' {
  if (event.staffCorrection === 'mark-spill' || event.staffCorrection === 'ignore') {
    return 'excluded';
  }
  if (event.staffCorrection === 'confirm-intake') {
    return 'estimated-intake';
  }
  if (event.staffCorrection === 'mark-refill') {
    return 'refill-replacement';
  }
  return event.classification;
}
