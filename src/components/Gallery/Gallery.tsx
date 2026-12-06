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

/** Placeholder plinths keep the grid looking intentional while the collection is small. */
const MIN_ROWS = 3;
const PLACEHOLDER_RATIO = 0.9;

type Slot =
  | { kind: 'experiment'; item: ExperimentMeta; index: number }
  | { kind: 'placeholder'; key: string };

/** Real experiments first, then grey plinths up to MIN_ROWS rows, or to complete the last row. */
function withPlaceholders(items: ExperimentMeta[], columns: number): Slot[] {
  const slots: Slot[] = items.map((item, index) => ({ kind: 'experiment', item, index }));
  const target = Math.max(columns * MIN_ROWS, Math.ceil(items.length / columns) * columns);
  for (let i = items.length; i < target; i++) slots.push({ kind: 'placeholder', key: `placeholder-${i}` });
  return slots;
}

const ratioOf = (slot: Slot) =>
  slot.kind === 'experiment' ? slot.item.preview.containerRatio : PLACEHOLDER_RATIO;

/**
 * Shortest-column masonry. Card heights are known up front from each preview's
 * container ratio, so placement is stable — no measuring, no jumping.
 */
function distribute(slots: Slot[], columns: number) {
  const cols: Slot[][] = Array.from({ length: columns }, () => []);
  const heights = new Array<number>(columns).fill(0);
  slots.forEach((slot) => {
    let target = 0;
    for (let c = 1; c < columns; c++) if (heights[c] < heights[target] - 1e-6) target = c;
    cols[target].push(slot);
    heights[target] += 1 / ratioOf(slot);
  });
  return cols;
}

export function Gallery({ experiments, priorityCount = 4 }: GalleryProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const columns = width ? columnsFor(width) : 1;
  const layout = useMemo(
    () => distribute(withPlaceholders(experiments, columns), columns),
    [experiments, columns],
  );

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
          {column.map((slot) =>
            slot.kind === 'experiment' ? (
              <ProjectCard
                key={slot.item.id}
                experiment={slot.item}
                priority={slot.index < priorityCount}
              />
            ) : (
              <div
                key={slot.key}
                className="gallery__placeholder"
                style={{ aspectRatio: PLACEHOLDER_RATIO }}
                aria-hidden="true"
              />
            ),
          )}
        </div>
      ))}
    </div>
  );
}
