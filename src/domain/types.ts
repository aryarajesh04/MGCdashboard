export type Sex = 'female' | 'male' | 'other';

export type MonitoringType = 'standard-target' | 'fluid-restriction';

export type BleStatus = 'connected' | 'weak' | 'offline' | 'discoverable';

export type DeviceStatus =
  | 'connected'
  | 'weak-signal'
  | 'offline'
  | 'low-battery'
  | 'unassigned';

export type MonitoringStatus =
  | 'on-track'
  | 'low-intake'
  | 'approaching-limit'
  | 'attention'
  | 'device-issue';

export type EventClassification =
  | 'estimated-intake'
  | 'refill-replacement'
  | 'uncertain';

export type StaffCorrection =
  | 'confirm-intake'
  | 'mark-refill'
  | 'mark-spill'
  | 'ignore';

export type RecommendedAction =
  | 'Encourage oral fluids'
  | 'Review low intake'
  | 'Review fluid-limit risk'
  | 'Review uncertain event'
  | 'Check device connection'
  | 'Charge device'
  | 'Continue routine monitoring';

export type TaskGroup =
  | 'Low intake'
  | 'Approaching fluid limit'
  | 'Review uncertain event'
  | 'Device issue'
  | 'Low battery';

export interface PatientProfile {
  patientId: string;
  name: string;
  age: number;
  sex: Sex;
  roomNumber: string;
  monitoringType: MonitoringType;
  dailyTargetOrLimitMl: number;
}

export interface HydraSenseDevice {
  deviceId: string;
  label: string;
  bleSignalDbm: number | null;
  batteryPercent: number | null;
  bleStatus: BleStatus;
  assignedPatientId: string | null;
}

/** Raw cup liquid level sample used for classification. */
export interface WeightSample {
  deviceId: string;
  timestamp: string;
  liquidMl: number;
  /** When true, classification should treat the delta as unstable / noisy. */
  unstable?: boolean;
}

export interface ClassifiedEvent {
  id: string;
  deviceId: string;
  patientId: string | null;
  timestamp: string;
  previousMl: number;
  currentMl: number;
  deltaMl: number;
  classification: EventClassification;
  classificationReason: string;
  staffCorrection?: StaffCorrection;
  resolved: boolean;
}

export interface NursePatientAction {
  patientId: string;
  acknowledged: boolean;
  completedTaskIds: string[];
  eventCorrections: Record<string, StaffCorrection>;
}

export interface NurseActionState {
  patients: Record<string, NursePatientAction>;
  /** Mutable assignment map: deviceId -> patientId | null */
  deviceAssignments: Record<string, string | null>;
}

export interface IntakeTimelinePoint {
  timestamp: string;
  liquidMl: number;
  cumulativeIntakeMl: number;
  eventType: EventClassification | 'corrected';
}

export interface DerivedPatientStatus {
  patient: PatientProfile;
  device: HydraSenseDevice | null;
  deviceStatus: DeviceStatus;
  monitoringStatus: MonitoringStatus;
  recommendedAction: RecommendedAction;
  currentCupMl: number;
  currentCupPercent: number;
  consumedTodayMl: number;
  dailyTargetOrLimitMl: number;
  progressPercent: number;
  timeSinceLastIntakeMinutes: number | null;
  lastIntakeTime: string | null;
  lastRefillTime: string | null;
  events: ClassifiedEvent[];
  intakeEvents: ClassifiedEvent[];
  refillEvents: ClassifiedEvent[];
  uncertainEvents: ClassifiedEvent[];
  openUncertainCount: number;
  timeline: IntakeTimelinePoint[];
  requiresAttention: boolean;
}

export interface TaskQueueItem {
  id: string;
  patientId: string;
  roomNumber: string;
  patientName: string;
  group: TaskGroup;
  reason: string;
  relevantValue: string;
  timeRaised: string;
  suggestedAction: RecommendedAction;
  acknowledged: boolean;
}
