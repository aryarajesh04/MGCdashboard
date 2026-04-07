import type {
  HydrationConcernScoreBreakdown,
  PatientProfile,
  RefillPriorityScoreBreakdown,
} from './types';

export function buildRiskFactors(patient: PatientProfile): string[] {
  const factors = [
    ...patient.medicationsRiskFlags,
    ...patient.deliriumVulnerabilityFlags,
  ];

  if (patient.assistanceNeeded !== 'independent') {
    factors.push(`Assistance: ${patient.assistanceNeeded}`);
  }

  if (patient.fluidRestrictionFlag) {
    factors.push('Fluid restriction plan active');
  }

  if (patient.npoFlag) {
    factors.push('NPO plan active');
  }

  return factors;
}

export function buildExplanationLines(
  refill: RefillPriorityScoreBreakdown,
  concern: HydrationConcernScoreBreakdown,
): string[] {
  const refillLines = refill.components
    .filter((component) => component.points > 0)
    .map((component) => `Refill priority: ${component.detail}`);

  const concernLines = concern.components
    .filter((component) => component.points > 0)
    .map((component) => `Hydration concern: ${component.detail}`);

  return [...refillLines, ...concernLines];
}
