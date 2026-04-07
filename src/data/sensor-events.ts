import type { SensorCupEvent, SensorEventType } from '../domain/types';

const CUP_WEIGHT_EMPTY_G = 280;
export const MAX_CUP_ML = 800;

type EventSeed = {
  time: string;
  liquidMl: number;
  type: SensorEventType;
  confidence?: number;
};

function buildEvents(sensorCupId: string, seeds: EventSeed[]): SensorCupEvent[] {
  return seeds.map((seed) => ({
    sensorCupId,
    timestamp: seed.time,
    estimatedLiquidMl: seed.liquidMl,
    cupWeight: CUP_WEIGHT_EMPTY_G + seed.liquidMl,
    inferredEventType: seed.type,
    confidenceScore: seed.confidence ?? 0.95,
  }));
}

// These mock traces keep one stable day view for demo consistency. Each series
// models bedside cup level snapshots after drinks, refills, or sensor movement.
export const sensorEvents: SensorCupEvent[] = [
  ...buildEvents('cup-401a', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T07:15:00+08:00', liquidMl: 680, type: 'drink' },
    { time: '2026-04-07T09:00:00+08:00', liquidMl: 570, type: 'drink' },
    { time: '2026-04-07T11:20:00+08:00', liquidMl: 460, type: 'drink' },
    { time: '2026-04-07T13:05:00+08:00', liquidMl: 360, type: 'drink' },
  ]),
  ...buildEvents('cup-401b', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 780, type: 'refill' },
    { time: '2026-04-07T08:00:00+08:00', liquidMl: 700, type: 'drink' },
    { time: '2026-04-07T10:45:00+08:00', liquidMl: 590, type: 'drink' },
    { time: '2026-04-07T13:10:00+08:00', liquidMl: 510, type: 'drink' },
  ]),
  ...buildEvents('cup-402a', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T08:45:00+08:00', liquidMl: 710, type: 'drink' },
    { time: '2026-04-07T12:10:00+08:00', liquidMl: 670, type: 'drink' },
  ]),
  ...buildEvents('cup-402b', [
    { time: '2026-04-07T06:20:00+08:00', liquidMl: 600, type: 'refill' },
    { time: '2026-04-07T08:50:00+08:00', liquidMl: 560, type: 'drink' },
    { time: '2026-04-07T10:30:00+08:00', liquidMl: 520, type: 'drink' },
    { time: '2026-04-07T12:50:00+08:00', liquidMl: 480, type: 'drink' },
  ]),
  ...buildEvents('cup-403a', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 120, type: 'moved', confidence: 0.72 },
    { time: '2026-04-07T10:15:00+08:00', liquidMl: 120, type: 'unknown', confidence: 0.55 },
  ]),
  ...buildEvents('cup-403b', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 780, type: 'refill' },
    { time: '2026-04-07T07:40:00+08:00', liquidMl: 640, type: 'drink' },
    { time: '2026-04-07T09:10:00+08:00', liquidMl: 470, type: 'drink' },
    { time: '2026-04-07T10:30:00+08:00', liquidMl: 260, type: 'drink' },
    { time: '2026-04-07T12:45:00+08:00', liquidMl: 90, type: 'drink' },
  ]),
  ...buildEvents('cup-404a', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 780, type: 'refill' },
    { time: '2026-04-07T07:20:00+08:00', liquidMl: 640, type: 'drink' },
    { time: '2026-04-07T08:30:00+08:00', liquidMl: 520, type: 'drink' },
    { time: '2026-04-07T09:50:00+08:00', liquidMl: 390, type: 'drink' },
    { time: '2026-04-07T11:10:00+08:00', liquidMl: 250, type: 'drink' },
    { time: '2026-04-07T12:40:00+08:00', liquidMl: 120, type: 'drink' },
  ]),
  ...buildEvents('cup-404b', [
    { time: '2026-04-07T06:15:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T09:55:00+08:00', liquidMl: 720, type: 'drink' },
    { time: '2026-04-07T13:20:00+08:00', liquidMl: 680, type: 'drink' },
  ]),
  ...buildEvents('cup-405a', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T07:10:00+08:00', liquidMl: 650, type: 'drink' },
    { time: '2026-04-07T08:55:00+08:00', liquidMl: 560, type: 'drink' },
    { time: '2026-04-07T10:15:00+08:00', liquidMl: 430, type: 'drink' },
    { time: '2026-04-07T11:55:00+08:00', liquidMl: 290, type: 'drink' },
    { time: '2026-04-07T13:25:00+08:00', liquidMl: 120, type: 'drink' },
  ]),
  ...buildEvents('cup-405b', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 780, type: 'refill' },
    { time: '2026-04-07T08:25:00+08:00', liquidMl: 700, type: 'drink' },
    { time: '2026-04-07T10:40:00+08:00', liquidMl: 600, type: 'drink' },
    { time: '2026-04-07T12:20:00+08:00', liquidMl: 470, type: 'drink' },
  ]),
  ...buildEvents('cup-406a', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T08:15:00+08:00', liquidMl: 670, type: 'drink' },
    { time: '2026-04-07T10:45:00+08:00', liquidMl: 610, type: 'drink' },
    { time: '2026-04-07T13:15:00+08:00', liquidMl: 520, type: 'drink' },
  ]),
  ...buildEvents('cup-406b', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T08:20:00+08:00', liquidMl: 640, type: 'drink' },
    { time: '2026-04-07T11:10:00+08:00', liquidMl: 520, type: 'drink' },
    { time: '2026-04-07T12:55:00+08:00', liquidMl: 180, type: 'drink' },
  ]),
  ...buildEvents('cup-407a', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 780, type: 'refill' },
    { time: '2026-04-07T09:30:00+08:00', liquidMl: 710, type: 'drink' },
    { time: '2026-04-07T12:35:00+08:00', liquidMl: 650, type: 'drink' },
  ]),
  ...buildEvents('cup-407b', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 540, type: 'refill' },
    { time: '2026-04-07T08:40:00+08:00', liquidMl: 500, type: 'drink' },
    { time: '2026-04-07T11:45:00+08:00', liquidMl: 420, type: 'drink' },
    { time: '2026-04-07T13:00:00+08:00', liquidMl: 390, type: 'drink' },
  ]),
  ...buildEvents('cup-408a', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 780, type: 'refill' },
    { time: '2026-04-07T07:30:00+08:00', liquidMl: 660, type: 'drink' },
    { time: '2026-04-07T09:10:00+08:00', liquidMl: 530, type: 'drink' },
    { time: '2026-04-07T11:30:00+08:00', liquidMl: 410, type: 'drink' },
    { time: '2026-04-07T13:10:00+08:00', liquidMl: 290, type: 'drink' },
  ]),
  ...buildEvents('cup-408b', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 760, type: 'refill' },
    { time: '2026-04-07T09:20:00+08:00', liquidMl: 690, type: 'drink' },
    { time: '2026-04-07T12:50:00+08:00', liquidMl: 620, type: 'drink' },
  ]),
];
