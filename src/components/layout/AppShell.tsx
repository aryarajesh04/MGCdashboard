import { NavLink } from 'react-router-dom';
import { useDashboardData } from '../../hooks/useDashboardData';
import styles from './AppShell.module.css';
import type { PropsWithChildren } from 'react';

export function AppShell({ children }: PropsWithChildren) {
  const { tasks, metrics } = useDashboardData();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <p className={styles.eyebrow}>Ward workflow</p>
          <h1>HydraSense</h1>
          <p className={styles.subcopy}>
            Intake monitoring and bedside device support.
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
            Task queue
            {tasks.length > 0 ? <span className={styles.count}>{tasks.length}</span> : null}
          </NavLink>
          <NavLink
            to="/devices"
            className={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            Device linking
          </NavLink>
        </nav>

        <div className={styles.snapshot}>
          <div>
            <span>Needs attention</span>
            <strong>{metrics.attentionCount}</strong>
          </div>
          <div>
            <span>Open tasks</span>
            <strong>{tasks.length}</strong>
          </div>
        </div>

        <p className={styles.disclaimer}>
          Decision support only. Does not diagnose dehydration or replace
          clinical assessment, output measurement, daily weight, or labs.
        </p>
      </aside>

      <main className={styles.main}>{children}</main>
    </div>
  );
}
