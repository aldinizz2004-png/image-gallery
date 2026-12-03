import { Link, NavLink, Outlet } from 'react-router-dom';

const navClass = ({ isActive }: { isActive: boolean }): string =>
  isActive ? 'nav-link active nav-link-on' : 'nav-link';

export function Layout() {
  return (
    <>
      <div className="scene" aria-hidden="true">
        <i className="orb o1" />
        <i className="orb o2" />
        <i className="orb o3" />
      </div>
      <header className="sticky-top pt-3 topbar">
        <div className="container">
          <nav className="navbar glass rounded-4 px-3 py-2" aria-label="Main">
            <Link to="/" className="navbar-brand d-flex align-items-center gap-2 m-0 brand">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 20 20">
                  <rect x="3" y="4" width="14" height="12" rx="2.5" />
                  <circle cx="7.5" cy="8.5" r="1.3" />
                  <path d="m4 14 4-3.5 3 2.5 2.5-2 3 3" />
                </svg>
              </span>
              <span className="fs-6">Gallery</span>
            </Link>
            <div className="d-flex align-items-center gap-1 gap-sm-2">
              <NavLink to="/" end className={navClass}>
                Photos
              </NavLink>
              <NavLink to="/albums" className={navClass}>
                Albums
              </NavLink>
              <Link to="/upload" className="btn btn-light btn-sm rounded-pill px-3 ms-1">
                Upload
              </Link>
            </div>
          </nav>
        </div>
      </header>
      <main className="container py-4 py-md-5">
        <Outlet />
      </main>
    </>
  );
}
