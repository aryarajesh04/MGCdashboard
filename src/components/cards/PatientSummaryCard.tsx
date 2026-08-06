import type { DerivedPatientStatus } from '../../domain/types';
import {
  formatBattery,
  formatBleSignal,
  formatMl,
  formatPercent,
  monitoringTypeLabel,
  targetLabel,
} from '../../utils/formatters';
import { StatusBadge } from '../badges/StatusBadge';
import {
  actionTone,
  deviceLabel,
  deviceTone,
  monitoringLabel,
  monitoringTone,
} from '../badges/statusMaps';
import styles from './PatientSummaryCard.module.css';

type Props = {
  patient: DerivedPatientStatus;
};

export function PatientSummaryCard({ patient }: Props) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Patient summary</p>
          <h2>{patient.patient.name}</h2>
          <p className={styles.meta}>
            Room {patient.patient.roomNumber} · {patient.patient.age} y/o ·{' '}
            {monitoringTypeLabel(patient.patient.monitoringType)}
          </p>
        </div>
        <div className={styles.badges}>
          <StatusBadge
            label={monitoringLabel(patient.monitoringStatus)}
            tone={monitoringTone(patient.monitoringStatus)}
          />
          <StatusBadge
            label={deviceLabel(patient.deviceStatus)}
            tone={deviceTone(patient.deviceStatus)}
          />
          <StatusBadge
            label={patient.recommendedAction}
            tone={actionTone(patient.recommendedAction)}
          />
        </div>
      </div>

      <div className={styles.grid}>
        <div>
          <span>Device ID</span>
          <strong>{patient.device?.deviceId ?? 'Not assigned'}</strong>
          <p>BLE {patient.device?.bleStatus ?? '—'} · {formatBleSignal(patient.device?.bleSignalDbm ?? null)}</p>
        </div>
        <div>
          <span>Battery</span>
          <strong>{formatBattery(patient.device?.batteryPercent ?? null)}</strong>
          <p>{deviceLabel(patient.deviceStatus)}</p>
        </div>
        <div>
          <span>{targetLabel(patient.patient.monitoringType)}</span>
          <strong>{formatMl(patient.dailyTargetOrLimitMl)}</strong>
          <p>
            {formatMl(patient.consumedTodayMl)} consumed · {formatPercent(patient.progressPercent)}
          </p>
        </div>
        <div>
          <span>Cup remaining</span>
          <strong>{formatMl(patient.currentCupMl)}</strong>
          <p>{formatPercent(patient.currentCupPercent)} of cup capacity</p>
        </div>
      </div>
    </section>
  );
}
