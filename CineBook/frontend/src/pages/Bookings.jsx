import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context';
import BookingTable from '../components/BookingTable';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';

const PER_PAGE = 8;

export default function Bookings() {
  const { bookings, loading, error, refresh } = useApp();
  const [sp] = useSearchParams();
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [movie, setMovie] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQ(sp.get('q') || '');
    setFrom(sp.get('date') || '');
    setTo(sp.get('date') || '');
    setPage(1);
  }, [sp]);

  const movies = useMemo(() => [...new Set(bookings.map((b) => b.movieName))].sort(), [bookings]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = bookings.filter((b) => {
      if (s && !(String(b.bookingId) === s || `cb-${b.bookingId}`.includes(s)
        || b.customerName.toLowerCase().includes(s) || b.movieName.toLowerCase().includes(s))) return false;
      if (movie && b.movieName !== movie) return false;
      if (from && b.showDate < from) return false;
      if (to && b.showDate > to) return false;
      return true;
    });
    const cmp = {
      newest: (a, b) => b.bookingId - a.bookingId,
      'date-asc': (a, b) => a.showDate.localeCompare(b.showDate),
      'date-desc': (a, b) => b.showDate.localeCompare(a.showDate),
      'amount-desc': (a, b) => b.totalAmount - a.totalAmount,
      'amount-asc': (a, b) => a.totalAmount - b.totalAmount,
    }[sort];
    return r.sort(cmp);
  }, [bookings, q, movie, from, to, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const visible = rows.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  const clear = () => { setQ(''); setFrom(''); setTo(''); setMovie(''); setSort('newest'); setPage(1); };
  const reset = (fn) => (e) => { fn(e.target.value); setPage(1); };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="welcome">Booking Management</h2>
          <p className="text-muted mb-0">Manage reservations, customers and ticket details.</p>
        </div>
        <Link to="/bookings/new" className="btn btn-brand">+ Create Booking</Link>
      </div>

      <div className="card-soft p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-lg-3"><label className="form-label small">Search</label>
            <input className="form-control cb-input" placeholder="ID, customer or movie" value={q} onChange={reset(setQ)} /></div>
          <div className="col-6 col-lg-2"><label className="form-label small">From</label>
            <input type="date" className="form-control cb-input" value={from} onChange={reset(setFrom)} /></div>
          <div className="col-6 col-lg-2"><label className="form-label small">To</label>
            <input type="date" className="form-control cb-input" value={to} onChange={reset(setTo)} /></div>
          <div className="col-6 col-lg-2"><label className="form-label small">Movie</label>
            <select className="form-select cb-input" value={movie} onChange={reset(setMovie)}>
              <option value="">All movies</option>{movies.map((m) => <option key={m}>{m}</option>)}
            </select></div>
          <div className="col-6 col-lg-2"><label className="form-label small">Sort by</label>
            <select className="form-select cb-input" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option><option value="date-asc">Date (earliest)</option>
              <option value="date-desc">Date (latest)</option><option value="amount-desc">Amount (high)</option>
              <option value="amount-asc">Amount (low)</option>
            </select></div>
          <div className="col-lg-1"><button className="btn btn-light w-100" onClick={clear}>Clear</button></div>
        </div>
      </div>

      <div className="card-soft p-0 overflow-hidden">
        {error ? (
          <EmptyState icon="wifi-off" title="Could not load bookings" text={error}>
            <button className="btn btn-brand" onClick={refresh}>Retry</button>
          </EmptyState>
        ) : loading ? <LoadingState rows={6} />
          : rows.length === 0 ? (
            <EmptyState icon="ticket-perforated" title="No bookings found" text="Try clearing the filters or create a new booking.">
              <Link to="/bookings/new" className="btn btn-brand">Create Booking</Link>
            </EmptyState>
          ) : <BookingTable rows={visible} />}
        {rows.length > 0 && (
          <div className="d-flex justify-content-between align-items-center p-3 border-top">
            <small className="text-muted">Showing {visible.length} of {rows.length} bookings</small>
            <div className="btn-group">
              <button className="btn btn-sm btn-light" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Prev</button>
              <button className="btn btn-sm btn-light disabled">{cur} / {pages}</button>
              <button className="btn btn-sm btn-light" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
