import type { ExperimentDefinition } from '../types/experiment';

/**
 * The single source of truth for every experiment.
 * Order here = order in the gallery = previous/next order.
 *
 * To add an experiment:
 *   1. Create src/experiments/<slug>/index.tsx with a default-exported component.
 *   2. Add its thumbnail to public/thumbnails/<slug>.webp (or .png/.jpg).
 *   3. Add an entry below.
 *
 * Example entry:
 *
 * {
 *   id: 'exp-001',
 *   slug: 'tiny-music-player',
 *   title: 'Tiny Music Player',
 *   description: 'A pocket-sized player with a draggable scrubber.',
 *   category: 'UI Component',
 *   date: '2026-12-06',
 *   tech: ['React', 'CSS'],
 *   thumbnail: { src: '/thumbnails/tiny-music-player.webp', width: 1200, height: 800, alt: 'A small music player' },
 *   preview: { containerRatio: 4 / 5, scale: 0.62 },
 *   stage: { sizing: 'scale', width: 420, height: 280 },
 *   instructions: 'Drag the scrubber.',
 *   load: () => import('../experiments/tiny-music-player'),
 * },
 */
export const experiments: ExperimentDefinition[] = [];
