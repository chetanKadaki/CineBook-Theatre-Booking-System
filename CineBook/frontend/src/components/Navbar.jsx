import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context';
import { todayISO } from '../utils/dateFormat';

const title = (p) => {
  if (p === '/') return 'Dashboard';
  if (p === '/bookings') return 'All Bookings';
  if (p === '/bookings/new') return 'Create Booking';
  if (/\/edit$/.test(p)) return 'Edit Booking';
  if (p.startsWith('/reports')) return 'Reports';
  return 'CineBook';
};

export default function Navbar({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { bookings } = useApp();
  const [q, setQ] = useState('');
  const today = todayISO();
  const todays = bookings.filter((b) => b.showDate === today).length;

  const search = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/bookings?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onMenu} aria-label="Menu"><i className="bi bi-list" /></button>
      <div className="topbar-title">
        <div className="crumb"><Link to="/">CineBook</Link> / {title(pathname)}</div>
        <h1>{title(pathname)}</h1>
      </div>
      <form className="topbar-search" onSubmit={search}>
        <i className="bi bi-search" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ID, customer or movie..." />
      </form>
      <div className="topbar-date d-none d-xl-block">
        {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
      </div>
      <button className="icon-btn position-relative" title="Today's shows" onClick={() => navigate(`/bookings?date=${today}`)}>
        <i className="bi bi-bell" />
        {todays > 0 && <span className="notif-dot">{todays}</span>}
      </button>
      <Link to="/bookings/new" className="btn btn-brand d-none d-md-inline-flex">
        <i className="bi bi-plus-lg me-1" /> Create Booking
      </Link>
      <div className="avatar sm">A</div>
    </header>
  );
}
