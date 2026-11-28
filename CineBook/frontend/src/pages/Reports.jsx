import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context';
import * as api from '../api/bookingApi';
import BookingTable from '../components/BookingTable';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import StatCard from '../components/StatCard';
import { inr } from '../utils/currency';

const CFG = {
  date: { tab: 'Date Report', label: 'Show Date', input: 'date', fetch: api.dateReport, money: 'Total Revenue' },
  movie: { tab: 'Movie Report', label: 'Movie Name', input: 'text', fetch: api.movieReport, ph: 'Interstellar', money: 'Total Revenue' },
  customer: { tab: 'Customer Report', label: 'Customer Name', input: 'text', fetch: api.customerReport, ph: 'Rahul Sharma', money: 'Total Spent' },
};

export default function Reports() {
  const { type } = useParams();
  const navigate = useNavigate();
  const { bookings } = useApp();
  const [value, setValue] = useState('');
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const cfg = CFG[type];

  useEffect(() => { setValue(''); setRows(null); setError(''); }, [type]);
  if (!cfg) return <Navigate to="/reports/date" replace />;

  // keep report rows in sync with edits / cancellations done from this page
  const byId = Object.fromEntries(bookings.map((b) => [b.bookingId, b]));
  const live = rows ? rows.map((r) => byId[r.bookingId]).filter(Boolean) : null;

  const generate = async (e) => {
    e.preventDefault();
    if (!value.trim()) { setError(`Please enter a ${cfg.label.toLowerCase()}`); return; }
    setLoading(true); setError('');
    try { setRows(await cfg.fetch(value.trim())); } catch (err) { setError(api.errMsg(err)); setRows(null); }
    finally { setLoading(false); }
  };

  const exportCsv = () => {
    const head = ['Booking ID', 'Customer', 'Movie', 'Show Date', 'Show Time', 'Seats', 'Unit Price', 'Total'];
    const body = live.map((b) => [`CB-${b.bookingId}`, b.customerName, b.movieName, b.showDate, b.showTime, b.seatsBooked, b.unitPrice, b.totalAmount]);
    const csv = [head, ...body].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `cinebook-${type}-report.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const tickets = live ? live.reduce((s, b) => s + b.seatsBooked, 0) : 0;
  const money = live ? live.reduce((s, b) => s + Number(b.totalAmount), 0) : 0;

  return (
    <>
      <div className="mb-4"><h2 className="welcome">Reports</h2><p className="text-muted mb-0">Generate booking reports and export them.</p></div>
      <ul className="nav report-tabs mb-3">
        {Object.entries(CFG).map(([k, c]) => (
          <li className="nav-item" key={k}>
            <button className={`nav-link ${k === type ? 'active' : ''}`} onClick={() => navigate(`/reports/${k}`)}>{c.tab}</button>
          </li>
        ))}
      </ul>

      <form className="card-soft p-3 mb-3 row g-2 align-items-end mx-0" onSubmit={generate}>
        <div className="col-md-6">
          <label className="form-label small">{cfg.label}</label>
          <input type={cfg.input} className="form-control cb-input" placeholder={cfg.ph} value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div className="col-auto"><button className="btn btn-brand" disabled={loading}>Generate Report</button></div>
        <div className="col-auto"><button type="button" className="btn btn-light" onClick={() => { setValue(''); setRows(null); setError(''); }}>Clear</button></div>
        {live && live.length > 0 && <div className="col-auto ms-auto"><button type="button" className="btn btn-white" onClick={exportCsv}><i className="bi bi-download me-1" />Export CSV</button></div>}
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? <div className="card-soft"><LoadingState /></div> : live === null ? (
        <div className="card-soft"><EmptyState icon="file-earmark-bar-graph" title="No report generated" text={`Enter a ${cfg.label.toLowerCase()} and click Generate Report.`} /></div>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-md-4"><StatCard icon="ticket-detailed" label="Total Bookings" value={live.length} tint="purple" /></div>
            <div className="col-md-4"><StatCard icon="people" label="Total Tickets" value={tickets} tint="green" /></div>
            <div className="col-md-4"><StatCard icon="currency-rupee" label={cfg.money} value={inr(money)} tint="coral" /></div>
          </div>
          <div className="card-soft p-0 overflow-hidden">
            {live.length === 0 ? <EmptyState icon="search" title="No matching bookings" text="Try a different value." /> : <BookingTable rows={live} />}
          </div>
        </>
      )}
    </>
  );
}
