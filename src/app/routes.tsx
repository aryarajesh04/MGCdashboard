import { createHashRouter } from 'react-router-dom';
import { App } from './App';
import { DeviceLinkingPage } from '../pages/DeviceLinkingPage';
import { PatientDetailPage } from '../pages/PatientDetailPage';
import { TaskQueuePage } from '../pages/TaskQueuePage';
import { WardOverviewPage } from '../pages/WardOverviewPage';

/** Hash router keeps deep links working in the single-file web artifact. */
export const router = createHashRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <WardOverviewPage /> },
      { path: 'patients/:patientId', element: <PatientDetailPage /> },
      { path: 'tasks', element: <TaskQueuePage /> },
      { path: 'devices', element: <DeviceLinkingPage /> },
    ],
  },
]);
