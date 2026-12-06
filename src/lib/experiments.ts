import { lazy, type LazyExoticComponent, type ComponentType } from 'react';
import { experiments } from '../data/experiments';
import type { ExperimentMeta } from '../types/experiment';

/**
 * Query layer over the registry.
 * Pages and components read experiments only through these functions, so the static
 * registry can later be swapped for a CMS/API without touching the UI.
 */

const bySlug = new Map(experiments.map((e) => [e.slug, e]));
const byId = new Map(experiments.map((e) => [e.id, e]));

if (import.meta.env.DEV) {
  if (bySlug.size !== experiments.length) console.warn('[experiments] Duplicate slug in registry.');
  if (byId.size !== experiments.length) console.warn('[experiments] Duplicate id in registry.');
}

function toMeta({ load: _load, ...meta }: (typeof experiments)[number]): ExperimentMeta {
  return meta;
}

export function getExperiments(): ExperimentMeta[] {
  return experiments.map(toMeta);
}

export function getExperimentCount(): number {
  return experiments.length;
}

export function getExperimentBySlug(slug: string | undefined): ExperimentMeta | undefined {
  if (!slug) return undefined;
  const entry = bySlug.get(slug);
  return entry ? toMeta(entry) : undefined;
}

/** 1-based position in the collection, or 0 if not found. */
export function getExperimentIndex(slug: string): number {
  return experiments.findIndex((e) => e.slug === slug) + 1;
}

/** Previous/next wrap around so there is always somewhere to go. */
export function getNeighbours(slug: string): { previous?: ExperimentMeta; next?: ExperimentMeta } {
  const i = experiments.findIndex((e) => e.slug === slug);
  if (i === -1 || experiments.length < 2) return {};
  const n = experiments.length;
  return {
    previous: toMeta(experiments[(i - 1 + n) % n]),
    next: toMeta(experiments[(i + 1) % n]),
  };
}

/** Hand-picked related ids first, then fill with the next experiments in order. */
export function getRelated(slug: string, limit = 3): ExperimentMeta[] {
  const current = bySlug.get(slug);
  if (!current) return [];
  const picked = (current.relatedIds ?? [])
    .map((id) => byId.get(id))
    .filter((e): e is NonNullable<typeof e> => !!e && e.slug !== slug);

  const i = experiments.indexOf(current);
  const rest = [...experiments.slice(i + 1), ...experiments.slice(0, i)].filter(
    (e) => !picked.includes(e),
  );

  return [...picked, ...rest].slice(0, limit).map(toMeta);
}

const componentCache = new Map<string, LazyExoticComponent<ComponentType>>();

/** Lazily-loaded component for an experiment; each one is its own code-split chunk. */
export function getExperimentComponent(slug: string): LazyExoticComponent<ComponentType> | undefined {
  const entry = bySlug.get(slug);
  if (!entry) return undefined;
  let component = componentCache.get(slug);
  if (!component) {
    component = lazy(entry.load);
    componentCache.set(slug, component);
  }
  return component;
}

export function experimentPath(slug: string): string {
  return `/explorations/${slug}`;
}
