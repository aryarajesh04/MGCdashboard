export type Sex = 'female' | 'male' | 'other';

export type MobilityStatus =
  | 'independent'
  | 'supervised'
  | 'limited'
  | 'bedbound';

export type AssistanceLevel =
  | 'independent'
  | 'prompting'
  | 'partial-assist'
  | 'full-assist';

export type SensorEventType = 'drink' | 'refill' | 'moved' | 'unknown';

export type PriorityLevel = 'low' | 'moderate' | 'high' | 'urgent';

export type ConcernLevel = 'low' | 'watch' | 'high' | 'needs-review';

export type AlertStatus =
  | 'routine'
  | 'watch'
  | 'attention'
  | 'acknowledged'
  | 'suppressed'
  | 'monitoring-only';

export type RecommendedAction =
  | 'Continue routine monitoring'
  | 'Refill cup soon'
  | 'Refill now'
  | 'Encourage oral fluids'
  | 'Review hydration support needs'
  | 'Monitor per NPO plan'
  | 'Review restricted fluid plan';

export interface PatientProfile {
  patientId: string;
  name: string;
  age: number;
  sex: Sex;
  roomNumber: string;
  bodyWeightKg: number;
  mobilityStatus: MobilityStatus;
  assistanceNeeded: AssistanceLevel;
  fluidGoalMlPerDay: number;
  fluidRestrictionFlag: boolean;
  npoFlag: boolean;
  medicationsRiskFlags: string[];
  deliriumVulnerabilityFlags: string[];
  sensorCupId: string;
}

export interface SensorCupEvent {
  sensorCupId: string;
  timestamp: string;
  cupWeight: number;
  estimatedLiquidMl: number;
  inferredEventType: SensorEventType;
  confidenceScore: number;
}

export interface ScoreComponent {
  label: string;
  points: number;
  detail: string;
}

export interface RefillPriorityScoreBreakdown {
  score: number;
  level: PriorityLevel;
  components: ScoreComponent[];
  reasons: string[];
}

export interface HydrationConcernScoreBreakdown {
  score: number;
  level: ConcernLevel;
  components: ScoreComponent[];
  reasons: string[];
}

export interface NursePatientAction {
  patientId: string;
  acknowledged: boolean;
  suppressedUntil?: string;
  lastEncouragedAt?: string;
  lastManualRefillAt?: string;
  completedTaskIds: string[];
}

export interface NurseActionState {
  patients: Record<string, NursePatientAction>;
}

export interface IntakePoint {
  timestamp: string;
  liquidMl: number;
  cumulativeIntakeMl: number;
  eventType: SensorEventType;
}

export interface DerivedPatientStatus {
  patient: PatientProfile;
  currentCupMl: number;
  currentCupPercent: number;
  consumedTodayMl: number;
  expectedIntakeByNowMl: number;
  intakeProgressPercent: number;
  timeSinceLastDrinkMinutes: number | null;
  lastRefillTime: string | null;
  refillPriority: RefillPriorityScoreBreakdown;
  hydrationConcern: HydrationConcernScoreBreakdown;
  recommendedAction: RecommendedAction;
  alertStatus: AlertStatus;
  nurseAcknowledged: boolean;
  fluidCaution: boolean;
  monitoringOnly: boolean;
  riskFactors: string[];
  explanation: string[];
  timeline: IntakePoint[];
}

export type TaskGroup = 'Refill now' | 'Encourage oral fluids' | 'Review patient';

export interface TaskQueueItem {
  id: string;
  patientId: string;
  roomNumber: string;
  patientName: string;
  group: TaskGroup;
  priorityScore: number;
  alertStatus: AlertStatus;
  label: string;
  rationale: string;
  recommendedAction: RecommendedAction;
  acknowledged: boolean;
  suppressed: boolean;
}
