export function formatMl(value: number): string {
  return `${Math.round(value)} mL`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatMinutes(minutes: number | null): string {
  if (minutes === null) {
    return 'No drink logged';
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

export function formatRiskList(values: string[]): string {
  return values.length === 0 ? 'None documented' : values.join(', ');
}
