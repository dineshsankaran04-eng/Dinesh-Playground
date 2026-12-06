import { Outlet, ScrollRestoration } from 'react-router';
import { Header } from '../Header/Header';

/** Shared chrome for gallery-style pages. */
export function Layout() {
  return (
    <>
      <a href="#main" className="skip-link label">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      {/* Restores gallery scroll when returning from an experiment; new pages start at the top. */}
      <ScrollRestoration />
    </>
  );
}
