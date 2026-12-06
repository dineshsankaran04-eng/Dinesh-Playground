import { Outlet, ScrollRestoration } from 'react-router';

/** Shared shell. No global nav: the homepage is the hub, experiment pages carry their own bar. */
export function Layout() {
  return (
    <>
      <a href="#main" className="skip-link label">
        Skip to content
      </a>
      <main id="main">
        <Outlet />
      </main>
      {/* Restores gallery scroll when returning from an experiment; new pages start at the top. */}
      <ScrollRestoration />
    </>
  );
}
