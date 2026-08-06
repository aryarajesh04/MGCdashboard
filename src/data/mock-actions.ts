import type { NurseActionState } from '../domain/types';
import { defaultDeviceAssignments } from './devices';

export const defaultNurseActions: NurseActionState = {
  deviceAssignments: { ...defaultDeviceAssignments },
  patients: {
    P009: {
      patientId: 'P009',
      acknowledged: true,
      completedTaskIds: [],
      eventCorrections: {},
    },
  },
};
