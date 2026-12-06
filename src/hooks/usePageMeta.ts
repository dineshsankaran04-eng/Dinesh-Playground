import { useEffect } from 'react';
import { site } from '../config/site';
import { asset } from '../lib/asset';

interface PageMeta {
  /** Page title without the site suffix. Omit for the site name alone. */
  title?: string;
  description?: string;
  image?: string;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Sets document title, description and social tags for the current route. */
export function usePageMeta({ title, description, image }: PageMeta) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${site.name}` : site.name;
    const desc = description ?? site.description;
    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:url', window.location.href);
    setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    if (image) setMeta('property', 'og:image', new URL(asset(image), window.location.origin).href);
  }, [title, description, image]);
}
