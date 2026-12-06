import { Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorBoundary } from '../components/ErrorBoundary/ErrorBoundary';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  getExperimentBySlug,
  getExperimentComponent,
  getExperimentCount,
  getExperimentIndex,
} from '../lib/experiments';
import { NotFound } from './NotFound';
import './ExperimentPage.css';

/**
 * Phase 1 shell: resolves the slug, sets metadata, and mounts the real component
 * inside an error boundary. The full viewer (stage sizing, navigation, related
 * experiments) is built in Phase 3.
 */
export function ExperimentPage() {
  const { slug = '' } = useParams();
  const experiment = getExperimentBySlug(slug);
  const Component = getExperimentComponent(slug);

  usePageMeta(
    experiment
      ? {
          title: experiment.title,
          description: experiment.description,
          image: experiment.thumbnail.src,
        }
      : { title: 'Not found' },
  );

  if (!experiment || !Component) return <NotFound />;

  const index = getExperimentIndex(slug);
  const total = getExperimentCount();

  return (
    <div className="experiment page">
      <div className="experiment__bar">
        <Link to="/" className="experiment__back">
          <span className="experiment__back-arrow" aria-hidden="true">
            ←
          </span>
          <span>All experiments</span>
        </Link>
        <span className="label experiment__name" aria-hidden="true">
          {experiment.title}
        </span>
        <span className="label experiment__count">
          {pad(index)} / {pad(total)}
        </span>
      </div>

      <header className="experiment__info">
        <h1 className="experiment__title">{experiment.title}</h1>
        <p className="experiment__desc">{experiment.description}</p>
        <p className="label experiment__category">{experiment.category}</p>
        {experiment.instructions && (
          <p className="experiment__hint">{experiment.instructions}</p>
        )}
      </header>

      <section className="experiment__stage" aria-label={`${experiment.title} — interactive`}>
        <ErrorBoundary
          resetKey={slug}
          fallback={<p className="label experiment__status">This experiment failed to load.</p>}
        >
          <div className="experiment__object" style={{ maxWidth: experiment.stage.width }}>
            <Suspense fallback={<p className="label experiment__status">Loading…</p>}>
              <Component />
            </Suspense>
          </div>
        </ErrorBoundary>
      </section>
    </div>
  );
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}
