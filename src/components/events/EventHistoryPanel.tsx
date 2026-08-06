import { useAppContext } from '../../app/app-context';
import type { ClassifiedEvent, StaffCorrection } from '../../domain/types';
import { formatDeltaMl, formatMl } from '../../utils/formatters';
import { formatDateTime } from '../../utils/time';
import { StatusBadge } from '../badges/StatusBadge';
import styles from './EventHistoryPanel.module.css';

type Props = {
  patientId: string;
  intakeEvents: ClassifiedEvent[];
  refillEvents: ClassifiedEvent[];
  uncertainEvents: ClassifiedEvent[];
  allEvents: ClassifiedEvent[];
};

const corrections: { value: StaffCorrection; label: string }[] = [
  { value: 'confirm-intake', label: 'Confirm as intake' },
  { value: 'mark-refill', label: 'Mark as refill / replacement' },
  { value: 'mark-spill', label: 'Mark as spill / discarded' },
  { value: 'ignore', label: 'Ignore erroneous reading' },
];

function EventRow({ event }: { event: ClassifiedEvent }) {
  return (
    <li className={styles.row}>
      <div>
        <strong>{formatDateTime(event.timestamp)}</strong>
        <p>{event.classificationReason}</p>
      </div>
      <div className={styles.meta}>
        <span>{formatDeltaMl(event.deltaMl)}</span>
        <span className={styles.muted}>
          {formatMl(event.previousMl)} → {formatMl(event.currentMl)}
        </span>
      </div>
    </li>
  );
}

export function EventHistoryPanel({
  patientId,
  intakeEvents,
  refillEvents,
  uncertainEvents,
  allEvents,
}: Props) {
  const { correctEvent } = useAppContext();
  const corrected = allEvents.filter((event) => event.staffCorrection);

  return (
    <div className={styles.grid}>
      <section className={styles.panel}>
        <div className={styles.header}>
          <h3>Estimated intake events</h3>
          <span>{intakeEvents.length}</span>
        </div>
        {intakeEvents.length === 0 ? (
          <p className={styles.empty}>No estimated intake events today.</p>
        ) : (
          <ul>{intakeEvents.map((event) => <EventRow key={event.id} event={event} />)}</ul>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.header}>
          <h3>Refill / replacement</h3>
          <span>{refillEvents.length}</span>
        </div>
        {refillEvents.length === 0 ? (
          <p className={styles.empty}>No refill events detected today.</p>
        ) : (
          <ul>{refillEvents.map((event) => <EventRow key={event.id} event={event} />)}</ul>
        )}
      </section>

      <section className={`${styles.panel} ${styles.wide}`}>
        <div className={styles.header}>
          <h3>Uncertain events</h3>
          <span>{uncertainEvents.length} open</span>
        </div>
        {uncertainEvents.length === 0 ? (
          <p className={styles.empty}>
            No open uncertain events. Normal intake and refill events do not require review.
          </p>
        ) : (
          <ul className={styles.uncertainList}>
            {uncertainEvents.map((event) => (
              <li key={event.id} className={styles.uncertainItem}>
                <div className={styles.uncertainTop}>
                  <div>
                    <strong>{formatDateTime(event.timestamp)}</strong>
                    <p>{event.classificationReason}</p>
                  </div>
                  <StatusBadge label={formatDeltaMl(event.deltaMl)} tone="attention" />
                </div>
                <div className={styles.corrections}>
                  {corrections.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => correctEvent(patientId, event.id, item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}

        {corrected.length > 0 ? (
          <div className={styles.corrected}>
            <p className={styles.correctedLabel}>Staff corrections this session</p>
            <ul>
              {corrected.map((event) => (
                <li key={`c-${event.id}`}>
                  {formatDateTime(event.timestamp)} · {event.classificationReason}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  );
}
