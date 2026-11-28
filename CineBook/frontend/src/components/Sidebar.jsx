import { NavLink } from 'react-router-dom';

const groups = [
  { title: 'Overview', items: [{ to: '/', icon: 'grid-1x2', label: 'Dashboard', end: true }] },
  {
    title: 'Management',
    items: [
      { to: '/bookings', icon: 'ticket-perforated', label: 'All Bookings', end: true },
      { to: '/bookings/new', icon: 'plus-circle', label: 'Create Booking' },
    ],
  },
  {
    title: 'Reports',
    items: [
      { to: '/reports/date', icon: 'calendar-event', label: 'Date Report' },
      { to: '/reports/movie', icon: 'film', label: 'Movie Report' },
      { to: '/reports/customer', icon: 'person-lines-fill', label: 'Customer Report' },
    ],
  },
];

export default function Sidebar({ collapsed, mobileOpen, onToggle, onClose }) {
  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-logo"><i className="bi bi-film" /></div>
        <div className="brand-text">
          <div className="brand-name">CineBook</div>
          <div className="brand-tag">Cinema Management</div>
        </div>
        <button className="sidebar-toggle d-none d-lg-block" onClick={onToggle} aria-label="Collapse sidebar">
          <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`} />
        </button>
      </div>
      <nav className="sidebar-nav">
        {groups.map((g) => (
          <div key={g.title}>
            <div className="nav-group">{g.title}</div>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} onClick={onClose}
                className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`} title={i.label}>
                <i className={`bi bi-${i.icon}`} />
                <span>{i.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-profile">
        <div className="avatar">A</div>
        <div className="brand-text">
          <div className="fw-semibold">Admin</div>
          <small className="text-white-50">Administrator</small>
        </div>
      </div>
    </aside>
  );
}
