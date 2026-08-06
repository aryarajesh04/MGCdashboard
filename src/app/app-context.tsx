import {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';
import { usePersistentNurseActions } from '../hooks/usePersistentNurseActions';
import type { NurseActionState, StaffCorrection } from '../domain/types';

type AppContextValue = {
  nurseState: NurseActionState;
  acknowledgePatient: (patientId: string) => void;
  completeTask: (patientId: string, taskId: string) => void;
  correctEvent: (
    patientId: string,
    eventId: string,
    correction: StaffCorrection,
  ) => void;
  assignDevice: (deviceId: string, patientId: string) => void;
  unassignDevice: (deviceId: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: PropsWithChildren) {
  const actions = usePersistentNurseActions();
  return <AppContext.Provider value={actions}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProviders');
  }
  return context;
}
