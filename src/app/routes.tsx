import { createBrowserRouter } from 'react-router-dom';
import { App } from './App';
import { PatientDetailPage } from '../pages/PatientDetailPage';
import { TaskQueuePage } from '../pages/TaskQueuePage';
import { WardOverviewPage } from '../pages/WardOverviewPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <WardOverviewPage />,
      },
      {
        path: 'patients/:patientId',
        element: <PatientDetailPage />,
      },
      {
        path: 'tasks',
        element: <TaskQueuePage />,
      },
    ],
  },
]);
