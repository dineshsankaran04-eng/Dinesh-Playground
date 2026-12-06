import type { ComponentType } from 'react';

/** A thumbnail image shown on gallery cards. Paths are relative to /public. */
export interface ExperimentThumbnail {
  src: string;
  /** Intrinsic pixel size — used to reserve space and avoid layout shift. */
  width: number;
  height: number;
  alt: string;
}

/**
 * How the thumbnail sits inside its gallery card.
 * The card is a neutral container; the preview is an object exhibited inside it.
 */
export interface PreviewConfig {
  /** Card container ratio as width / height. ~0.9 matches the reference; vary it for masonry rhythm. */
  containerRatio: number;
  /** Preview width as a fraction of the container (0–1). Small objects stay small. */
  scale: number;
  /** Optional cap on preview height as a fraction of the container (0–1). */
  maxHeight?: number;
  /**
   * Let the object run off one edge of the card, like a phone cropped at the bottom
   * or a browser window cut off on the right. Default: 'none' (centred).
   */
  bleed?: 'none' | 'bottom' | 'right';
  /** Optional container colour override, used sparingly. */
  background?: string;
}

/**
 * How the live component is presented on its experiment page.
 * - `responsive`: the component sizes itself; the stage only constrains it.
 * - `scale`: the component has a fixed natural size and is scaled down (never up) to fit.
 */
export interface StageConfig {
  sizing: 'responsive' | 'scale';
  /** Natural width in CSS px (required for `scale`, a max-width for `responsive`). */
  width: number;
  /** Natural height in CSS px (required for `scale`). */
  height?: number;
  /** Minimum stage height in CSS px so small objects still get breathing room. */
  minStageHeight?: number;
  background?: string;
}

/**
 * Serializable experiment metadata. This is the part a future CMS or database can supply.
 */
export interface ExperimentMeta {
  id: string;
  /** URL segment: /explorations/:slug */
  slug: string;
  title: string;
  description: string;
  category: string;
  /** ISO date, e.g. "2026-12-06". */
  date: string;
  /** Optional technology labels, e.g. ["React", "Canvas"]. */
  tech?: string[];
  thumbnail: ExperimentThumbnail;
  preview: PreviewConfig;
  stage: StageConfig;
  /** Optional one-line hint shown near the stage, e.g. "Drag the knob". */
  instructions?: string;
  /** Optional ids of hand-picked related experiments. */
  relatedIds?: string[];
}

export type ExperimentModule = { default: ComponentType };
export type ExperimentLoader = () => Promise<ExperimentModule>;

/** A registry entry: metadata plus a lazy reference to the component code. */
export interface ExperimentDefinition extends ExperimentMeta {
  load: ExperimentLoader;
}
