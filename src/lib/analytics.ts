import { site } from '../config/site';

/**
 * Google Analytics 4 (gtag.js), loaded only in production builds and only when a
 * Measurement ID is set in config/site.ts.
 *
 * Page views are sent manually on every route change (this is a single-page app), after the
 * page has set its title. In GA, turn OFF: Admin → Data streams → (stream) → Enhanced measurement
 * → Page views → Show advanced settings → "Page changes based on browser history events",
 * otherwise each navigation is counted twice.
 */

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const id = site.gaMeasurementId;
const enabled = import.meta.env.PROD && /^G-[A-Z0-9]+$/.test(id);
let started = false;
let lastHref = '';

function start() {
  if (!enabled || started || typeof window === 'undefined') return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the `arguments` object itself, so it must be pushed as-is.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

/** Records a page view for the current URL and document title. */
export function trackPageView() {
  start();
  if (!started) return;
  // never count the same URL twice in a row (e.g. React re-running an effect)
  if (window.location.href === lastHref) return;
  lastHref = window.location.href;
  window.gtag?.('event', 'page_view', {
    page_location: window.location.href,
    page_title: document.title,
  });
}

/** Records a custom event, e.g. track('peek_hi'). No-op when analytics is off. */
export function track(event: string, params?: Record<string, string | number | boolean>) {
  start();
  if (!started) return;
  window.gtag?.('event', event, params);
}
