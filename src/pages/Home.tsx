import { Gallery } from '../components/Gallery/Gallery';
import { site } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { getExperiments } from '../lib/experiments';
import './Home.css';

const experiments = getExperiments();

export function Home() {
  usePageMeta({});

  return (
    <div className="page home">
      <section className="home__hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="home__title">
          {site.name}
          <span className="home__title-dot">.</span>
        </h1>
        <p className="home__intro">{site.description}</p>
      </section>

      <section className="home__gallery" aria-labelledby="gallery-title">
        <div className="home__gallery-head">
          <h2 id="gallery-title" className="label">
            Experiments
          </h2>
          <span className="label home__count" aria-label={`${experiments.length} experiments`}>
            ({String(experiments.length).padStart(2, '0')})
          </span>
        </div>
        <Gallery experiments={experiments} />
      </section>
    </div>
  );
}
