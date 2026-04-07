import { useAppContext } from '../../app/app-context';
import styles from './NurseActionBar.module.css';

type Props = {
  patientId: string;
};

export function NurseActionBar({ patientId }: Props) {
  const {
    acknowledgePatient,
    markEncouraged,
    markRefilled,
    suppressPatient,
  } = useAppContext();

  return (
    <section className={styles.card}>
      <div>
        <p className={styles.eyebrow}>Nurse actions</p>
        <h3>Document bedside follow-up</h3>
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={() => markRefilled(patientId)}>
          Mark refilled
        </button>
        <button type="button" onClick={() => markEncouraged(patientId)}>
          Encourage fluids
        </button>
        <button type="button" onClick={() => acknowledgePatient(patientId)}>
          Acknowledge alert
        </button>
        <button type="button" onClick={() => suppressPatient(patientId)}>
          Suppress 2h
        </button>
      </div>
    </section>
  );
}
