import {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';
import { usePersistentNurseActions } from '../hooks/usePersistentNurseActions';
import type { NurseActionState } from '../domain/types';

type AppContextValue = {
  nurseState: NurseActionState;
  acknowledgePatient: (patientId: string) => void;
  suppressPatient: (patientId: string, hours?: number) => void;
  markEncouraged: (patientId: string) => void;
  markRefilled: (patientId: string) => void;
  completeTask: (patientId: string, taskId: string) => void;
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
