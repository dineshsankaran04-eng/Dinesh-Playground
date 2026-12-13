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
      width: 1088,
      height: 726,
      alt: 'A hand-inked tear in a dark screen with Dinesh peeking through',
    },
    preview: { containerRatio: 0.9, scale: 0.86 },
    stage: { sizing: 'responsive', width: 960 },
    instructions: 'Hover, tap or tab to the logo.',
    load: () => import('../experiments/interactive-peek-logo'),
  },
  {
    id: 'exp-002',
    slug: 'name-in-3d',
    title: 'Name in 3D',
    description:
      'Each letter of my name grows into its own tiny 3D world. Hover, tap or drag across the letters to step inside.',
    category: '3D Interaction',
    date: '2026-12-13',
    tech: ['React', 'WebGL2'],
    thumbnail: {
      src: '/thumbnails/name-in-3d.webp',
      width: 1200,
      height: 800,
      alt: 'The name DINESH in cream letters on a dark stage, each letter opening into a small 3D room',
    },
    preview: { containerRatio: 0.9, scale: 0.88 },
    stage: { sizing: 'responsive', width: 1040 },
    instructions: 'Hover or tap a letter. On a phone, drag your finger along the name.',
    load: () => import('../experiments/dinesh-name'),
  },
];
