import { useEffect, useMemo, useReducer } from 'react';
import { defaultNurseActions } from '../data/mock-actions';
import type {
  NurseActionState,
  NursePatientAction,
  StaffCorrection,
} from '../domain/types';

const STORAGE_KEY = 'hydrasense-dashboard-state-v2';

type Action =
  | { type: 'acknowledge'; patientId: string }
  | { type: 'complete-task'; patientId: string; taskId: string }
  | {
      type: 'correct-event';
      patientId: string;
      eventId: string;
      correction: StaffCorrection;
    }
  | { type: 'assign-device'; deviceId: string; patientId: string }
  | { type: 'unassign-device'; deviceId: string }
  | { type: 'reset-ack'; patientId: string };

function getPatientAction(
  state: NurseActionState,
  patientId: string,
): NursePatientAction {
  return (
    state.patients[patientId] ?? {
      patientId,
      acknowledged: false,
      completedTaskIds: [],
      eventCorrections: {},
    }
  );
}

function reducer(state: NurseActionState, action: Action): NurseActionState {
  switch (action.type) {
    case 'acknowledge': {
      const current = getPatientAction(state, action.patientId);
      return {
        ...state,
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: true,
          },
        },
      };
    }
    case 'reset-ack': {
      const current = getPatientAction(state, action.patientId);
      return {
        ...state,
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: false,
          },
        },
      };
    }
    case 'complete-task': {
      const current = getPatientAction(state, action.patientId);
      return {
        ...state,
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: true,
            completedTaskIds: current.completedTaskIds.includes(action.taskId)
              ? current.completedTaskIds
              : [...current.completedTaskIds, action.taskId],
          },
        },
      };
    }
    case 'correct-event': {
      const current = getPatientAction(state, action.patientId);
      return {
        ...state,
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            eventCorrections: {
              ...current.eventCorrections,
              [action.eventId]: action.correction,
            },
          },
        },
      };
    }
    case 'assign-device': {
      const nextAssignments = { ...state.deviceAssignments };
      // Unassign any device currently on this patient
      for (const [deviceId, patientId] of Object.entries(nextAssignments)) {
        if (patientId === action.patientId) {
          nextAssignments[deviceId] = null;
        }
      }
      nextAssignments[action.deviceId] = action.patientId;
      return {
        ...state,
        deviceAssignments: nextAssignments,
      };
    }
    case 'unassign-device': {
      return {
        ...state,
        deviceAssignments: {
          ...state.deviceAssignments,
          [action.deviceId]: null,
        },
      };
    }
    default:
      return state;
  }
}

function loadInitialState(): NurseActionState {
  if (typeof window === 'undefined') {
    return defaultNurseActions;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return defaultNurseActions;
  }

  try {
    const parsed = JSON.parse(stored) as NurseActionState;
    if (!parsed.deviceAssignments || !parsed.patients) {
      return defaultNurseActions;
    }
    return parsed;
  } catch {
    return defaultNurseActions;
  }
}

export function usePersistentNurseActions() {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  return useMemo(
    () => ({
      nurseState: state,
      acknowledgePatient: (patientId: string) =>
        dispatch({ type: 'acknowledge', patientId }),
      completeTask: (patientId: string, taskId: string) =>
        dispatch({ type: 'complete-task', patientId, taskId }),
      correctEvent: (
        patientId: string,
        eventId: string,
        correction: StaffCorrection,
      ) => dispatch({ type: 'correct-event', patientId, eventId, correction }),
      assignDevice: (deviceId: string, patientId: string) =>
        dispatch({ type: 'assign-device', deviceId, patientId }),
      unassignDevice: (deviceId: string) =>
        dispatch({ type: 'unassign-device', deviceId }),
    }),
    [state],
  );
}
