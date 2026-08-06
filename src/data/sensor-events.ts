import type { WeightSample } from '../domain/types';

export const MAX_CUP_ML = 800;

type SampleSeed = {
  time: string;
  liquidMl: number;
  unstable?: boolean;
};

function buildSamples(deviceId: string, seeds: SampleSeed[]): WeightSample[] {
  return seeds.map((seed) => ({
    deviceId,
    timestamp: seed.time,
    liquidMl: seed.liquidMl,
    unstable: seed.unstable,
  }));
}

/**
 * Sequential cup liquid-level samples for the mock clinical day.
 * Classification is derived from deltas between consecutive samples.
 */
export const weightSamples: WeightSample[] = [
  ...buildSamples('HS-401A-01', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T07:15:00+08:00', liquidMl: 680 },
    { time: '2026-04-07T09:00:00+08:00', liquidMl: 570 },
    { time: '2026-04-07T11:20:00+08:00', liquidMl: 460 },
    { time: '2026-04-07T13:05:00+08:00', liquidMl: 360 },
  ]),
  ...buildSamples('HS-401B-02', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 780 },
    { time: '2026-04-07T08:00:00+08:00', liquidMl: 700 },
    { time: '2026-04-07T10:45:00+08:00', liquidMl: 590 },
    { time: '2026-04-07T13:10:00+08:00', liquidMl: 510 },
  ]),
  ...buildSamples('HS-402A-03', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T08:45:00+08:00', liquidMl: 710 },
    { time: '2026-04-07T12:10:00+08:00', liquidMl: 670 },
    // Small / noisy change → uncertain
    { time: '2026-04-07T13:40:00+08:00', liquidMl: 665, unstable: true },
  ]),
  ...buildSamples('HS-402B-04', [
    { time: '2026-04-07T06:20:00+08:00', liquidMl: 600 },
    { time: '2026-04-07T08:50:00+08:00', liquidMl: 560 },
    { time: '2026-04-07T10:30:00+08:00', liquidMl: 520 },
    { time: '2026-04-07T12:50:00+08:00', liquidMl: 480 },
  ]),
  ...buildSamples('HS-403A-05', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 120 },
    { time: '2026-04-07T10:15:00+08:00', liquidMl: 118, unstable: true },
  ]),
  ...buildSamples('HS-403B-06', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 780 },
    { time: '2026-04-07T07:40:00+08:00', liquidMl: 640 },
    { time: '2026-04-07T09:10:00+08:00', liquidMl: 470 },
    { time: '2026-04-07T10:30:00+08:00', liquidMl: 260 },
    { time: '2026-04-07T12:45:00+08:00', liquidMl: 90 },
    // Large refill
    { time: '2026-04-07T13:30:00+08:00', liquidMl: 760 },
  ]),
  ...buildSamples('HS-404A-07', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 780 },
    { time: '2026-04-07T07:20:00+08:00', liquidMl: 640 },
    { time: '2026-04-07T08:30:00+08:00', liquidMl: 520 },
    { time: '2026-04-07T09:50:00+08:00', liquidMl: 390 },
    { time: '2026-04-07T11:10:00+08:00', liquidMl: 250 },
    { time: '2026-04-07T12:40:00+08:00', liquidMl: 120 },
  ]),
  ...buildSamples('HS-404B-08', [
    { time: '2026-04-07T06:15:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T09:55:00+08:00', liquidMl: 720 },
    { time: '2026-04-07T13:20:00+08:00', liquidMl: 680 },
  ]),
  ...buildSamples('HS-405A-09', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T07:10:00+08:00', liquidMl: 650 },
    { time: '2026-04-07T08:55:00+08:00', liquidMl: 560 },
    { time: '2026-04-07T10:15:00+08:00', liquidMl: 430 },
    { time: '2026-04-07T11:55:00+08:00', liquidMl: 290 },
    { time: '2026-04-07T13:25:00+08:00', liquidMl: 120 },
  ]),
  ...buildSamples('HS-405B-10', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 780 },
    { time: '2026-04-07T08:25:00+08:00', liquidMl: 700 },
    { time: '2026-04-07T10:40:00+08:00', liquidMl: 600 },
    { time: '2026-04-07T12:20:00+08:00', liquidMl: 470 },
  ]),
  ...buildSamples('HS-406A-11', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T08:15:00+08:00', liquidMl: 670 },
    { time: '2026-04-07T10:45:00+08:00', liquidMl: 610 },
    { time: '2026-04-07T13:15:00+08:00', liquidMl: 520 },
  ]),
  ...buildSamples('HS-406B-12', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T08:20:00+08:00', liquidMl: 640 },
    { time: '2026-04-07T11:10:00+08:00', liquidMl: 520 },
    // Unusually large drop → uncertain
    { time: '2026-04-07T12:55:00+08:00', liquidMl: 80 },
  ]),
  ...buildSamples('HS-407A-13', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 780 },
    { time: '2026-04-07T09:30:00+08:00', liquidMl: 710 },
    { time: '2026-04-07T12:35:00+08:00', liquidMl: 650 },
  ]),
  ...buildSamples('HS-407B-14', [
    { time: '2026-04-07T06:05:00+08:00', liquidMl: 540 },
    { time: '2026-04-07T08:40:00+08:00', liquidMl: 400 },
    { time: '2026-04-07T10:15:00+08:00', liquidMl: 220 },
    { time: '2026-04-07T11:45:00+08:00', liquidMl: 80 },
    { time: '2026-04-07T12:30:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T13:20:00+08:00', liquidMl: 620 },
  ]),
  ...buildSamples('HS-408A-15', [
    { time: '2026-04-07T06:00:00+08:00', liquidMl: 780 },
    { time: '2026-04-07T07:30:00+08:00', liquidMl: 660 },
    { time: '2026-04-07T09:10:00+08:00', liquidMl: 530 },
    { time: '2026-04-07T11:30:00+08:00', liquidMl: 410 },
    { time: '2026-04-07T13:10:00+08:00', liquidMl: 290 },
  ]),
  ...buildSamples('HS-408B-16', [
    { time: '2026-04-07T06:10:00+08:00', liquidMl: 760 },
    { time: '2026-04-07T09:20:00+08:00', liquidMl: 690 },
    { time: '2026-04-07T12:50:00+08:00', liquidMl: 620 },
  ]),
];
