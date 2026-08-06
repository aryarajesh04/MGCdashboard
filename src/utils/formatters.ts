export function formatMl(value: number): string {
  return `${Math.round(value)} ml`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatMinutes(minutes: number | null): string {
  if (minutes === null) {
    return 'No intake recorded';
  }

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (remaining === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remaining} min`;
}

export function formatDeltaMl(delta: number): string {
  const rounded = Math.round(delta);
  if (rounded > 0) {
    return `+${rounded} ml`;
  }
  return `${rounded} ml`;
}

export function formatBleSignal(dbm: number | null): string {
  if (dbm === null) {
    return '—';
  }
  return `${dbm} dBm`;
}

export function formatBattery(percent: number | null): string {
  if (percent === null) {
    return '—';
  }
  return `${percent}%`;
}

export function monitoringTypeLabel(type: 'standard-target' | 'fluid-restriction'): string {
  return type === 'fluid-restriction' ? 'Fluid restriction' : 'Standard target';
}

export function targetLabel(type: 'standard-target' | 'fluid-restriction'): string {
  return type === 'fluid-restriction' ? 'Fluid limit' : 'Daily target';
}
