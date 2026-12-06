import { site } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import './SimplePage.css';

export function About() {
  usePageMeta({ title: 'About' });

  return (
    <div className="page simple-page">
      <p className="label simple-page__eyebrow">About</p>
      <h1 className="simple-page__title">A playground, not a portfolio.</h1>
      <p className="simple-page__text">
        Interfaces, interactions and small ideas, each given its own place to be played with.
      </p>
      <a
        href={site.mainPortfolioUrl}
        className="label simple-page__link"
        target="_blank"
        rel="noopener noreferrer"
      >
        Main portfolio ↗<span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
