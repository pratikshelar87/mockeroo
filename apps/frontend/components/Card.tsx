import { ReactNode } from 'react';
import styles from './Card.module.css';

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className={styles.card}>
      {title && <header className={styles.header}>{title}</header>}
      <div className={styles.body}>{children}</div>
      {actions && <footer className={styles.actions}>{actions}</footer>}
    </section>
  );
}
