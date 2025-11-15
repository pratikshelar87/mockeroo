import Link from 'next/link';
import { ReactNode } from 'react';
import styles from './Layout.module.css';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <Link href="/projects" className={styles.logo}>
          mockeroo
        </Link>
        <nav className={styles.nav}>
          <Link href="/projects">Projects</Link>
        </nav>
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
