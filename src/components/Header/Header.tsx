import { Link, NavLink } from 'react-router';
import { site } from '../../config/site';
import './Header.css';

export function Header() {
  return (
    <header className="site-header">
      <div className="page site-header__inner">
        <Link to="/" className="site-header__mark label" aria-label={`${site.name} — home`}>
          {site.shortName}
        </Link>

        <nav aria-label="Primary">
          <ul className="site-header__nav">
            <li>
              <NavLink to="/" end className="site-header__link label">
                Home
              </NavLink>
            </li>
            <li aria-hidden="true" className="site-header__sep label">
              /
            </li>
            <li>
              <NavLink to="/about" className="site-header__link label">
                About
              </NavLink>
            </li>
            <li aria-hidden="true" className="site-header__sep label">
              /
            </li>
            <li>
              <a
                href={site.mainPortfolioUrl}
                className="site-header__link label"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="site-header__long">Main portfolio</span>
                <span className="site-header__short">Portfolio</span>
                <span aria-hidden="true"> ↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
