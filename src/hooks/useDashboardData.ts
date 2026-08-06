import { useMemo } from 'react';
import { useAppContext } from '../app/app-context';
import { devices as seedDevices } from '../data/devices';
import { patients } from '../data/patients';
import { weightSamples } from '../data/sensor-events';
import { derivePatientStatus, getDeviceStatus } from '../domain/derivations';
import { resolveDevices } from '../domain/events';
import { buildTaskQueue } from '../domain/task-queue';
import type {
  DerivedPatientStatus,
  HydraSenseDevice,
  TaskQueueItem,
} from '../domain/types';
import { MOCK_NOW } from '../utils/time';

export function useDashboardData(): {
  derivedPatients: DerivedPatientStatus[];
  tasks: TaskQueueItem[];
  devices: HydraSenseDevice[];
  getPatientStatus: (patientId: string) => DerivedPatientStatus | undefined;
  now: string;
  metrics: {
    totalIntakeMl: number;
    attentionCount: number;
    uncertainCount: number;
    deviceIssueCount: number;
  };
} {
  const { nurseState } = useAppContext();

  const devices = useMemo(
    () => resolveDevices(seedDevices, nurseState.deviceAssignments),
    [nurseState.deviceAssignments],
  );

  const derivedPatients = useMemo(
    () =>
      patients
        .map((patient) =>
          derivePatientStatus(patient, devices, weightSamples, MOCK_NOW, nurseState),
        )
        .sort((left, right) =>
          left.patient.roomNumber.localeCompare(right.patient.roomNumber),
        ),
    [devices, nurseState],
  );

  const tasks = useMemo(() => {
    const built = buildTaskQueue(derivedPatients);
    return built.filter((task) => {
      const patientAction = nurseState.patients[task.patientId];
      return !patientAction?.completedTaskIds.includes(task.id);
    });
  }, [derivedPatients, nurseState.patients]);

  const metrics = useMemo(() => {
    const totalIntakeMl = derivedPatients.reduce(
      (sum, patient) => sum + patient.consumedTodayMl,
      0,
    );
    const attentionCount = derivedPatients.filter((p) => p.requiresAttention).length;
    const uncertainCount = derivedPatients.reduce(
      (sum, patient) => sum + patient.openUncertainCount,
      0,
    );
    const deviceIssueCount = devices.filter((device) => {
      const status = getDeviceStatus(device);
      return status === 'offline' || status === 'low-battery';
    }).length;

    return { totalIntakeMl, attentionCount, uncertainCount, deviceIssueCount };
  }, [derivedPatients, devices]);

  return {
    derivedPatients,
    tasks,
    devices,
    getPatientStatus: (patientId: string) =>
      derivedPatients.find((patient) => patient.patient.patientId === patientId),
    now: MOCK_NOW,
    metrics,
  };
}
