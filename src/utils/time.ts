export const MOCK_NOW = '2026-04-07T14:00:00+08:00';
export const DAY_START_HOUR = 6;

export function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

export function minutesBetween(start: string | Date, end: string | Date): number {
  return Math.max(
    0,
    Math.round((toDate(end).getTime() - toDate(start).getTime()) / 60000),
  );
}

export function hoursBetween(start: string | Date, end: string | Date): number {
  return Math.max(0, (toDate(end).getTime() - toDate(start).getTime()) / 3600000);
}

export function formatTimestamp(value: string): string {
  return new Intl.DateTimeFormat('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(toDate(value));
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-SG', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(toDate(value));
}

export function getDayWindow(now: string | Date): { start: Date; end: Date } {
  const current = toDate(now);
  const start = new Date(current);
  start.setHours(DAY_START_HOUR, 0, 0, 0);

  if (current.getHours() < DAY_START_HOUR) {
    start.setDate(start.getDate() - 1);
  }

  return { start, end: current };
}

export function getHoursIntoClinicalDay(now: string | Date): number {
  const { start, end } = getDayWindow(now);
  return hoursBetween(start, end);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
