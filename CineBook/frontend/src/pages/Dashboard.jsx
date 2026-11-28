import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useApp } from '../context';
import StatCard from '../components/StatCard';
import BookingTable from '../components/BookingTable';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import { inr } from '../utils/currency';
import { nextDays, parseISO, toISO, todayISO } from '../utils/dateFormat';

const COLORS = ['#7257E8', '#5266D5', '#20B486', '#F4A340', '#E45D6B', '#8E9BEA'];
const GRADS = [
  'linear-gradient(160deg,#7257E8,#2B1E6B)', 'linear-gradient(160deg,#E45D6B,#5B1B3A)', 'linear-gradient(160deg,#20B486,#0E3B3A)',
  'linear-gradient(160deg,#F4A340,#6B3410)', 'linear-gradient(160deg,#5266D5,#16225E)', 'linear-gradient(160deg,#B65FCF,#3E1655)',
];
const short = (s) => parseISO(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

export default function Dashboard() {
  const { bookings, loading, error, refresh } = useApp();
  const navigate = useNavigate();
  const today = todayISO();

  const d = useMemo(() => {
    const byDate = {};
    const byMovie = {};
    bookings.forEach((b) => {
      const x = (byDate[b.showDate] ||= { date: b.showDate, bookings: 0, revenue: 0 });
      x.bookings += 1; x.revenue += Number(b.totalAmount);
      const m = (byMovie[b.movieName] ||= { name: b.movieName, tickets: 0, bookings: 0 });
      m.tickets += b.seatsBooked; m.bookings += 1;
    });
    const dates = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-10)
      .map((x) => ({ ...x, label: short(x.date) }));
    return {
      total: bookings.length,
      todays: bookings.filter((b) => b.showDate === today).length,
      tickets: bookings.reduce((s, b) => s + b.seatsBooked, 0),
      revenue: bookings.reduce((s, b) => s + Number(b.totalAmount), 0),
      dates,
      movies: Object.values(byMovie).sort((a, b) => b.tickets - a.tickets),
      recent: [...bookings].sort((a, b) => b.bookingId - a.bookingId).slice(0, 6),
    };
  }, [bookings, today]);

  const countOn = (iso) => bookings.filter((b) => b.showDate === iso).length;
  const empty = <EmptyState icon="bar-chart" title="No data yet" text="Create a booking to see analytics." />;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="welcome">Welcome back, Admin</h2>
          <p className="text-muted mb-0">Here's your theatre booking overview.</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/bookings/new" className="btn btn-brand"><i className="bi bi-plus-lg me-1" />Create Booking</Link>
          <Link to="/bookings" className="btn btn-white">View All Bookings</Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span><button className="btn btn-sm btn-outline-danger" onClick={refresh}>Retry</button>
        </div>
      )}

      <div className="date-strip big mb-4">
        {nextDays(10).map((day, i) => {
          const iso = toISO(day);
          const n = countOn(iso);
          return (
            <button key={iso} className={`date-chip ${i === 0 ? 'active' : ''}`} onClick={() => navigate(`/bookings?date=${iso}`)}>
              <small>{i === 0 ? 'Today' : day.toLocaleDateString('en-GB', { weekday: 'short' })}</small>
              <b>{day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</b>
              <em>{n} show{n === 1 ? '' : 's'}</em>
            </button>
          );
        })}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><StatCard icon="ticket-detailed" label="Total Bookings" value={d.total} tint="purple" /></div>
        <div className="col-6 col-xl-3"><StatCard icon="calendar-check" label="Today's Shows" value={d.todays} tint="indigo" /></div>
        <div className="col-6 col-xl-3"><StatCard icon="people" label="Tickets Sold" value={d.tickets} tint="green" /></div>
        <div className="col-6 col-xl-3"><StatCard icon="currency-rupee" label="Total Revenue" value={inr(d.revenue)} tint="coral" /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="card-soft p-4 h-100">
            <h5 className="section-title">Booking Trends</h5>
            {d.dates.length === 0 ? empty : (
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={d.dates}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F8" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip /><Line type="monotone" dataKey="bookings" name="Bookings" stroke="#7257E8" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card-soft p-4 h-100">
            <h5 className="section-title">Revenue Overview</h5>
            {d.dates.length === 0 ? empty : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={d.dates}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8F8" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => inr(v)} /><Bar dataKey="revenue" name="Revenue" fill="#5266D5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="card-soft p-4 h-100">
            <h5 className="section-title">Movie Popularity (tickets)</h5>
            {d.movies.length === 0 ? empty : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={d.movies} dataKey="tickets" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3}>
                    {d.movies.map((m, i) => <Cell key={m.name} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="col-lg-7">
          <div className="card-soft p-4 h-100">
            <div className="d-flex justify-content-between"><h5 className="section-title">Top Films</h5>
              <Link to="/reports/movie" className="small">Movie report</Link></div>
            {d.movies.length === 0 ? empty : (
              <div className="film-grid">
                {d.movies.slice(0, 6).map((m, i) => (
                  <button key={m.name} className="film-tile" style={{ background: GRADS[i % GRADS.length] }}
                    onClick={() => navigate(`/bookings?q=${encodeURIComponent(m.name)}`)}>
                    <i className="bi bi-film" />
                    <strong>{m.name}</strong>
                    <small>{m.tickets} tickets · {m.bookings} booking{m.bookings === 1 ? '' : 's'}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card-soft p-0 overflow-hidden">
        <div className="d-flex justify-content-between align-items-center p-4 pb-2">
          <h5 className="section-title mb-0">Recent Bookings</h5>
          <Link to="/bookings" className="btn btn-sm btn-white">View All Bookings</Link>
        </div>
        {loading ? <LoadingState /> : d.recent.length === 0
          ? <EmptyState icon="ticket-perforated" title="No bookings yet" text="Create your first booking."><Link to="/bookings/new" className="btn btn-brand">Create Booking</Link></EmptyState>
          : <BookingTable rows={d.recent} showUnit={false} />}
      </div>
    </>
  );
}
