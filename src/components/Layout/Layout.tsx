import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { trackPageView } from '../../lib/analytics';

/** Shared shell. No global nav: the homepage is the hub, experiment pages carry their own bar. */
export function Layout() {
  const { pathname } = useLocation();

  // One page view per route. Child pages set document.title in their own effects,
  // which run before this one, so GA receives the right title.
  useEffect(() => {
    trackPageView();
  }, [pathname]);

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
