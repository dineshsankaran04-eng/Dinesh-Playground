import type { ExperimentDefinition } from '../types/experiment';

/**
 * The single source of truth for every experiment.
 * Order here = order in the gallery = previous/next order.
 *
 * To add an experiment:
 *   1. Create src/experiments/<slug>/index.tsx with a default-exported component.
 *   2. Add its thumbnail to public/thumbnails/<slug>.webp (or .png/.jpg).
 *   3. Add an entry below (copy an existing one).
 *
 * preview.containerRatio  card shape (width / height); ~0.9 matches the reference
 * preview.scale           how much of the card width the object takes (0–1)
 * preview.bleed           'bottom' | 'right' to let the object run off an edge
 * stage.width             the most the live component may grow to on its page, in px
 */
export const experiments: ExperimentDefinition[] = [
  {
    id: 'exp-001',
    slug: 'interactive-peek-logo',
    title: 'Interactive Peek Logo',
    description:
      'A playful logo animation where my initials peek through the screen with a little greeting.',
    category: 'Logo Animation',
    date: '2026-12-06',
    tech: ['React', 'Web Animations API', 'SVG'],
    thumbnail: {
      src: '/thumbnails/interactive-peek-logo.webp',
      width: 871,
      height: 575,
      alt: 'A hand-inked DK logo torn open on a dark screen, with Dinesh peeking through and saying hi',
    },
    preview: { containerRatio: 0.9, scale: 0.86 },
    stage: { sizing: 'responsive', width: 960 },
    instructions: 'Hover, tap or tab to the logo.',
    load: () => import('../experiments/interactive-peek-logo'),
  },
];
