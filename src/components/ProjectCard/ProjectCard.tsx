import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { asset } from '../../lib/asset';
import { experimentPath } from '../../lib/experiments';
import type { ExperimentMeta } from '../../types/experiment';
import './ProjectCard.css';

interface ProjectCardProps {
  experiment: ExperimentMeta;
  /** Load the thumbnail eagerly (for cards visible on first paint). */
  priority?: boolean;
  headingLevel?: 'h2' | 'h3';
}

export function ProjectCard({ experiment, priority = false, headingLevel = 'h3' }: ProjectCardProps) {
  const { slug, title, category, thumbnail, preview } = experiment;
  const Heading = headingLevel;
  const bleed = preview.bleed ?? 'none';

  const style = {
    '--card-ratio': preview.containerRatio,
    '--preview-scale': clamp01(preview.scale),
    '--preview-max-h': clamp01(preview.maxHeight ?? 1),
    ...(preview.background ? { '--card-bg': preview.background } : null),
  } as CSSProperties;

  return (
    <article className="project-card" style={style}>
      <Link to={experimentPath(slug)} className="project-card__link" data-bleed={bleed}>
        <img
          className="project-card__preview"
          src={asset(thumbnail.src)}
          width={thumbnail.width}
          height={thumbnail.height}
          alt={thumbnail.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
        <div className="project-card__meta">
          <Heading className="project-card__title">{title}</Heading>
          <span className="project-card__category label">{category}</span>
        </div>
      </Link>
    </article>
  );
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0.05, n));
}
