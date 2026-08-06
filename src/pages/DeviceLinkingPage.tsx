import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../app/app-context';
import { StatusBadge } from '../components/badges/StatusBadge';
import { deviceLabel, deviceTone } from '../components/badges/statusMaps';
import { MetricCard } from '../components/cards/MetricCard';
import { getDeviceStatus } from '../domain/derivations';
import { useDashboardData } from '../hooks/useDashboardData';
import {
  formatBattery,
  formatBleSignal,
} from '../utils/formatters';
import styles from './DeviceLinkingPage.module.css';

export function DeviceLinkingPage() {
  const { devices, derivedPatients } = useDashboardData();
  const { assignDevice, unassignDevice } = useAppContext();
  const [pendingReassign, setPendingReassign] = useState<{
    deviceId: string;
    patientId: string;
    currentPatientName?: string;
  } | null>(null);

  const nearby = useMemo(
    () =>
      [...devices].sort((a, b) => {
        const aSignal = a.bleSignalDbm ?? -999;
        const bSignal = b.bleSignalDbm ?? -999;
        return bSignal - aSignal;
      }),
    [devices],
  );

  const unassignedPatients = derivedPatients.filter((p) => !p.device);

  const discoverableCount = devices.filter(
    (d) => d.bleStatus === 'discoverable' || !d.assignedPatientId,
  ).length;

  function requestAssign(deviceId: string, patientId: string) {
    const device = devices.find((item) => item.deviceId === deviceId);
    const currentAssignee = derivedPatients.find(
      (p) => p.patient.patientId === device?.assignedPatientId,
    );

    if (device?.assignedPatientId && device.assignedPatientId !== patientId) {
      setPendingReassign({
        deviceId,
        patientId,
        currentPatientName: currentAssignee?.patient.name,
      });
      return;
    }

    assignDevice(deviceId, patientId);
  }

  function confirmReassign() {
    if (!pendingReassign) {
      return;
    }
    assignDevice(pendingReassign.deviceId, pendingReassign.patientId);
    setPendingReassign(null);
  }

  return (
    <div className={styles.page}>
      <section className={styles.metrics}>
        <MetricCard
          label="Nearby BLE devices"
          value={String(devices.length)}
          supportingText="HydraSense devices discovered over Bluetooth Low Energy."
        />
        <MetricCard
          label="Unassigned / spare"
          value={String(discoverableCount)}
          supportingText="Available to assign or reassign to a patient."
        />
        <MetricCard
          label="Patients without device"
          value={String(unassignedPatients.length)}
        />
      </section>

      {pendingReassign ? (
        <div className={styles.confirm}>
          <div>
            <strong>Confirm device reassignment</strong>
            <p>
              {pendingReassign.deviceId} is currently linked to{' '}
              {pendingReassign.currentPatientName ?? 'another patient'}. Reassign to
              the selected patient?
            </p>
          </div>
          <div className={styles.confirmActions}>
            <button type="button" onClick={confirmReassign}>
              Confirm reassign
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => setPendingReassign(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <section className={styles.panel}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>BLE discovery</p>
            <h2>HydraSense devices</h2>
          </div>
          <p>Assign, reassign, or unassign devices. BLE only.</p>
        </div>

        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Device ID</th>
                <th>BLE signal</th>
                <th>Battery</th>
                <th>BLE status</th>
                <th>Assignment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {nearby.map((device) => {
                const status = getDeviceStatus(device);
                const assignee = derivedPatients.find(
                  (p) => p.patient.patientId === device.assignedPatientId,
                );

                return (
                  <tr key={device.deviceId}>
                    <td>
                      <div className={styles.stack}>
                        <strong>{device.deviceId}</strong>
                        <span className={styles.muted}>{device.label}</span>
                      </div>
                    </td>
                    <td>{formatBleSignal(device.bleSignalDbm)}</td>
                    <td>{formatBattery(device.batteryPercent)}</td>
                    <td>
                      <StatusBadge label={device.bleStatus} tone={deviceTone(status)} />
                    </td>
                    <td>
                      {assignee ? (
                        <Link
                          to={`/patients/${assignee.patient.patientId}`}
                          className={styles.link}
                        >
                          {assignee.patient.name} · {assignee.patient.roomNumber}
                        </Link>
                      ) : (
                        <StatusBadge label={deviceLabel('unassigned')} tone="critical" />
                      )}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <select
                          defaultValue=""
                          aria-label={`Assign ${device.deviceId}`}
                          onChange={(event) => {
                            const patientId = event.target.value;
                            if (!patientId) {
                              return;
                            }
                            requestAssign(device.deviceId, patientId);
                            event.target.value = '';
                          }}
                        >
                          <option value="" disabled>
                            Assign to…
                          </option>
                          {derivedPatients.map((patient) => (
                            <option
                              key={patient.patient.patientId}
                              value={patient.patient.patientId}
                            >
                              {patient.patient.roomNumber} · {patient.patient.name}
                            </option>
                          ))}
                        </select>
                        {device.assignedPatientId ? (
                          <button
                            type="button"
                            className={styles.secondary}
                            onClick={() => unassignDevice(device.deviceId)}
                          >
                            Unassign
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
