import { Link } from 'react-router';
import { usePageMeta } from '../hooks/usePageMeta';
import './SimplePage.css';

export function NotFound() {
  usePageMeta({ title: 'Not found' });

  return (
    <div className="page simple-page">
      <p className="label simple-page__eyebrow">404</p>
      <h1 className="simple-page__title">Nothing exhibited here.</h1>
      <p className="simple-page__text">This one may have moved, or never existed.</p>
      <Link to="/" className="label simple-page__link">
        ← All explorations
      </Link>
    </div>
  );
}
