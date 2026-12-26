import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

function CheckIcon() {
  return (
    <svg
      className={styles.icon}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5 8.2L7.1 10.3L11.2 5.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PendingIcon() {
  return (
    <svg
      className={styles.icon}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 4.6V8.4M8 11.1H8.01"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function NotesStatus({ status = 'pending', summary, units = [] }) {
  const isComplete = status === 'complete';

  return (
    <div
      className={clsx(styles.wrapper, isComplete ? styles.complete : styles.pending)}
      role="status"
      aria-label={`Notes status: ${isComplete ? 'Checked' : 'Pending'}`}
    >
      <div className={styles.header}>
        {isComplete ? <CheckIcon /> : <PendingIcon />}
        <span className={styles.label}>
          Status: <strong>{isComplete ? 'Checked' : 'Pending'}</strong>
        </span>
        {summary && <span className={styles.summary}>{summary}</span>}
      </div>

      {!isComplete && units.length > 0 && (
        <div className={styles.pills} aria-label="Unit status">
          {units.map((unit) => (
            <span
              key={unit.label}
              className={clsx(
                styles.pill,
                unit.done ? styles.pillDone : styles.pillPending
              )}
              title={unit.title || unit.label}
            >
              <span className={styles.dot} aria-hidden="true" />
              {unit.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
