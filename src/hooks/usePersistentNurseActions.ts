import { useEffect, useMemo, useReducer } from 'react';
import { defaultNurseActions } from '../data/mock-actions';
import type { NurseActionState, NursePatientAction } from '../domain/types';
import { MOCK_NOW, toDate } from '../utils/time';

const STORAGE_KEY = 'hydration-dashboard-nurse-actions';

type Action =
  | { type: 'acknowledge'; patientId: string }
  | { type: 'suppress'; patientId: string; until: string }
  | { type: 'encourage'; patientId: string; at: string }
  | { type: 'refill'; patientId: string; at: string }
  | { type: 'complete-task'; patientId: string; taskId: string };

function getPatientAction(
  state: NurseActionState,
  patientId: string,
): NursePatientAction {
  return (
    state.patients[patientId] ?? {
      patientId,
      acknowledged: false,
      completedTaskIds: [],
    }
  );
}

function reducer(state: NurseActionState, action: Action): NurseActionState {
  const current = getPatientAction(state, action.patientId);

  switch (action.type) {
    case 'acknowledge':
      return {
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: true,
          },
        },
      };
    case 'suppress':
      return {
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: true,
            suppressedUntil: action.until,
          },
        },
      };
    case 'encourage':
      return {
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: false,
            lastEncouragedAt: action.at,
          },
        },
      };
    case 'refill':
      return {
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            acknowledged: false,
            suppressedUntil: undefined,
            lastManualRefillAt: action.at,
          },
        },
      };
    case 'complete-task':
      return {
        patients: {
          ...state.patients,
          [action.patientId]: {
            ...current,
            completedTaskIds: current.completedTaskIds.includes(action.taskId)
              ? current.completedTaskIds
              : [...current.completedTaskIds, action.taskId],
          },
        },
      };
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
      suppressPatient: (patientId: string, hours = 2) => {
        const untilDate = new Date(toDate(MOCK_NOW).getTime() + hours * 3600000);
        dispatch({
          type: 'suppress',
          patientId,
          until: untilDate.toISOString(),
        });
      },
      markEncouraged: (patientId: string) =>
        dispatch({ type: 'encourage', patientId, at: MOCK_NOW }),
      markRefilled: (patientId: string) =>
        dispatch({ type: 'refill', patientId, at: MOCK_NOW }),
      completeTask: (patientId: string, taskId: string) =>
        dispatch({ type: 'complete-task', patientId, taskId }),
    }),
    [state],
  );
}
