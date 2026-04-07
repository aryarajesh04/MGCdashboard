import { NavLink } from 'react-router-dom';
import { useDashboardData } from '../../hooks/useDashboardData';
import { formatMl, formatPercent } from '../../utils/formatters';
import { MAX_CUP_ML } from '../../data/sensor-events';
import styles from './AppShell.module.css';
import type { PropsWithChildren } from 'react';

export function AppShell({ children }: PropsWithChildren) {
  const { derivedPatients, tasks } = useDashboardData();
  const refillNowCount = derivedPatients.filter(
    (patient) => patient.refillPriority.score >= 50 && !patient.monitoringOnly,
  ).length;
  const concernCount = derivedPatients.filter(
    (patient) => patient.hydrationConcern.score >= 50 && !patient.monitoringOnly,
  ).length;
  const averageCupFill =
    derivedPatients.reduce((total, patient) => total + patient.currentCupMl, 0) /
    Math.max(1, derivedPatients.length);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <p className={styles.eyebrow}>Ward hydration workflow prototype</p>
          <h1>Hydration Monitor</h1>
          <p className={styles.subcopy}>
            Clinical workflow support for bedside cups, refill visibility, and
            hydration review.
          </p>
        </div>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            Ward overview
          </NavLink>
          <NavLink
            to="/tasks"
            className={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            Nurse task queue
          </NavLink>
        </nav>

        <div className={styles.snapshot}>
          <div>
            <span>Monitored patients</span>
            <strong>{derivedPatients.length}</strong>
          </div>
          <div>
            <span>Refill now</span>
            <strong>{refillNowCount}</strong>
          </div>
          <div>
            <span>Needs review</span>
            <strong>{concernCount}</strong>
          </div>
          <div>
            <span>Open tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div>
            <span>Average cup remaining</span>
            <strong>{formatPercent((averageCupFill / MAX_CUP_ML) * 100)}</strong>
          </div>
          <div>
            <span>Average cup volume</span>
            <strong>{formatMl(averageCupFill)}</strong>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.banner}>
          <div>
            <p className={styles.bannerEyebrow}>Decision support prototype</p>
            <h2>Refill priority and hydration concern are tracked separately.</h2>
          </div>
          <p className={styles.bannerText}>
            Scores are rules-based and explanatory only. The UI highlights
            patients who may need review, refill support, or routine prompting.
          </p>
        </div>
        {children}
      </main>
    </div>
  );
}
