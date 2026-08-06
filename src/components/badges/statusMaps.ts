import type {
  DeviceStatus,
  MonitoringStatus,
  RecommendedAction,
} from '../../domain/types';
import type { BadgeTone } from './StatusBadge';

export function monitoringTone(status: MonitoringStatus): BadgeTone {
  switch (status) {
    case 'on-track':
      return 'ok';
    case 'low-intake':
      return 'watch';
    case 'approaching-limit':
      return 'attention';
    case 'attention':
      return 'attention';
    case 'device-issue':
      return 'critical';
  }
}

export function deviceTone(status: DeviceStatus): BadgeTone {
  switch (status) {
    case 'connected':
      return 'ok';
    case 'weak-signal':
      return 'watch';
    case 'low-battery':
      return 'attention';
    case 'offline':
    case 'unassigned':
      return 'critical';
  }
}

export function monitoringLabel(status: MonitoringStatus): string {
  switch (status) {
    case 'on-track':
      return 'On track';
    case 'low-intake':
      return 'Low intake';
    case 'approaching-limit':
      return 'Approaching limit';
    case 'attention':
      return 'Needs review';
    case 'device-issue':
      return 'Device issue';
  }
}

export function deviceLabel(status: DeviceStatus): string {
  switch (status) {
    case 'connected':
      return 'Connected';
    case 'weak-signal':
      return 'Weak signal';
    case 'low-battery':
      return 'Low battery';
    case 'offline':
      return 'Offline';
    case 'unassigned':
      return 'Unassigned';
  }
}

export function actionTone(action: RecommendedAction): BadgeTone {
  if (action === 'Continue routine monitoring') {
    return 'ok';
  }
  if (action === 'Charge device' || action === 'Check device connection') {
    return 'critical';
  }
  if (action === 'Review uncertain event' || action === 'Review fluid-limit risk') {
    return 'attention';
  }
  return 'watch';
}
