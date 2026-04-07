import { useMemo } from 'react';
import { patients } from '../data/patients';
import { sensorEvents } from '../data/sensor-events';
import { derivePatientStatus } from '../domain/derivations';
import { buildTaskQueue } from '../domain/task-queue';
import type { DerivedPatientStatus, TaskQueueItem } from '../domain/types';
import { useAppContext } from '../app/app-context';
import { MOCK_NOW } from '../utils/time';

export function useDashboardData(): {
  derivedPatients: DerivedPatientStatus[];
  tasks: TaskQueueItem[];
  getPatientStatus: (patientId: string) => DerivedPatientStatus | undefined;
  now: string;
} {
  const { nurseState } = useAppContext();

  const derivedPatients = useMemo(
    () =>
      patients
        .map((patient) => derivePatientStatus(patient, sensorEvents, MOCK_NOW, nurseState))
        .sort((left, right) =>
          left.patient.roomNumber.localeCompare(right.patient.roomNumber),
        ),
    [nurseState],
  );

  const tasks = useMemo(() => buildTaskQueue(derivedPatients), [derivedPatients]);

  return {
    derivedPatients,
    tasks,
    getPatientStatus: (patientId: string) =>
      derivedPatients.find((patient) => patient.patient.patientId === patientId),
    now: MOCK_NOW,
  };
}
