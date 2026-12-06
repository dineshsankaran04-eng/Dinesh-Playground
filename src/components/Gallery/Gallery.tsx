import { useMemo, type CSSProperties } from 'react';
import { useElementWidth } from '../../hooks/useElementWidth';
import type { ExperimentMeta } from '../../types/experiment';
import { ProjectCard } from '../ProjectCard/ProjectCard';
import './Gallery.css';

interface GalleryProps {
  experiments: ExperimentMeta[];
  /** Number of cards to load eagerly (above the fold). */
  priorityCount?: number;
}

/** Column count from the gallery's own width. */
function columnsFor(width: number): number {
  if (width >= 1140) return 4;
  if (width >= 720) return 3;
  if (width >= 330) return 2;
  return 1;
}

/**
 * Shortest-column masonry. Card heights are known up front from each preview's
 * container ratio, so placement is stable — no measuring, no jumping.
 */
function distribute(items: ExperimentMeta[], columns: number) {
  const cols: { item: ExperimentMeta; index: number }[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(0);
  items.forEach((item, index) => {
    let target = 0;
    for (let c = 1; c < columns; c++) if (heights[c] < heights[target] - 1e-6) target = c;
    cols[target].push({ item, index });
    heights[target] += 1 / item.preview.containerRatio;
  });
  return cols;
}

export function Gallery({ experiments, priorityCount = 4 }: GalleryProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const columns = width ? columnsFor(width) : 1;
  const layout = useMemo(() => distribute(experiments, columns), [experiments, columns]);

  if (experiments.length === 0) {
    return (
      <div ref={ref} className="gallery gallery--empty">
        <div className="gallery__empty">
          <p className="label">Nothing on display yet</p>
          <p className="gallery__empty-text">The first exploration is being installed.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="gallery"
      style={{ '--gallery-columns': columns } as CSSProperties}
      data-columns={columns}
    >
      {layout.map((column, c) => (
        <div className="gallery__column" key={c}>
          {column.map(({ item, index }) => (
            <ProjectCard key={item.id} experiment={item} priority={index < priorityCount} />
          ))}
        </div>
      ))}
    </div>
  );
}
