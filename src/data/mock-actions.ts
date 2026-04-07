import type { NurseActionState } from '../domain/types';

export const defaultNurseActions: NurseActionState = {
  patients: {
    P009: {
      patientId: 'P009',
      acknowledged: true,
      completedTaskIds: [],
      lastEncouragedAt: '2026-04-07T12:20:00+08:00',
    },
    P012: {
      patientId: 'P012',
      acknowledged: false,
      completedTaskIds: [],
      suppressedUntil: '2026-04-07T14:30:00+08:00',
    },
  },
};
