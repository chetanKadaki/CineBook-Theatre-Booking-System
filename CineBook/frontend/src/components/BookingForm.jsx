import { useState } from 'react';
import { inr } from '../utils/currency';
import { fmtLong, nextDays, toISO } from '../utils/dateFormat';

const TIME_RE = /^(([01]?\d|2[0-3]):[0-5]\d|(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM|am|pm))$/;
const SLOTS = ['10:00 AM', '01:00 PM', '04:00 PM', '06:30 PM', '09:30 PM'];
const blank = { customerName: '', movieName: '', showDate: '', showTime: '', seatsBooked: 1, unitPrice: '' };

export default function BookingForm({ initial, submitting, onSubmit, onCancel, editing }) {
  const start = initial ? { ...blank, ...initial } : blank;
  const [v, setV] = useState(start);
  const [err, setErr] = useState({});
  const set = (k, val) => setV((p) => ({ ...p, [k]: val }));
  const total = (Number(v.seatsBooked) || 0) * (Number(v.unitPrice) || 0);

  const validate = () => {
    const e = {};
    if (!v.customerName.trim()) e.customerName = 'Customer name is required';
    else if (v.customerName.length > 100) e.customerName = 'Maximum 100 characters';
    if (!v.movieName.trim()) e.movieName = 'Movie name is required';
    if (!v.showDate) e.showDate = 'Select a show date';
    if (!v.showTime.trim()) e.showTime = 'Show time is required';
    else if (!TIME_RE.test(v.showTime.trim())) e.showTime = 'Use 18:30 or 06:30 PM';
    if (!(Number.isInteger(Number(v.seatsBooked)) && Number(v.seatsBooked) > 0)) e.seatsBooked = 'Seats must be greater than 0';
    if (!(Number(v.unitPrice) > 0)) e.unitPrice = 'Unit price must be greater than 0';
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({
      customerName: v.customerName.trim(),
      movieName: v.movieName.trim(),
      showDate: v.showDate,
      showTime: v.showTime.trim(),
      seatsBooked: Number(v.seatsBooked),
      unitPrice: Number(v.unitPrice),
    });
  };

  const field = (k, label, props = {}) => (
    <div className={props.col || 'col-12'}>
      <label className="form-label">{label}</label>
      <input className={`form-control cb-input ${err[k] ? 'is-invalid' : ''}`} value={v[k]}
        onChange={(e) => set(k, e.target.value)} {...props.input} />
      {err[k] && <div className="invalid-feedback">{err[k]}</div>}
    </div>
  );

  return (
    <form className="row g-4" onSubmit={submit} noValidate>
      <div className="col-lg-8">
        <div className="card-soft p-4">
          <h5 className="section-title"><i className="bi bi-person me-2" />Customer &amp; Movie</h5>
          <div className="row g-3 mb-4">
            {field('customerName', 'Customer Name', { col: 'col-md-6', input: { maxLength: 100, placeholder: 'Rahul Sharma' } })}
            {field('movieName', 'Movie Name', { col: 'col-md-6', input: { maxLength: 100, placeholder: 'Interstellar' } })}
          </div>

          <h5 className="section-title"><i className="bi bi-calendar-event me-2" />Show Date</h5>
          <div className="date-strip mb-2">
            {nextDays(7).map((d) => {
              const iso = toISO(d);
              return (
                <button type="button" key={iso} className={`date-chip ${v.showDate === iso ? 'active' : ''}`} onClick={() => set('showDate', iso)}>
                  <small>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</small>
                  <b>{d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</b>
                </button>
              );
            })}
          </div>
          <input type="date" className={`form-control cb-input mb-1 ${err.showDate ? 'is-invalid' : ''}`} value={v.showDate}
            onChange={(e) => set('showDate', e.target.value)} />
          {err.showDate && <div className="invalid-feedback d-block mb-2">{err.showDate}</div>}

          <h5 className="section-title mt-4"><i className="bi bi-clock me-2" />Show Time</h5>
          <div className="d-flex flex-wrap gap-2 mb-2">
            {SLOTS.map((s) => (
              <button type="button" key={s} className={`time-chip ${v.showTime === s ? 'active' : ''}`} onClick={() => set('showTime', s)}>{s}</button>
            ))}
          </div>
          <input className={`form-control cb-input ${err.showTime ? 'is-invalid' : ''}`} placeholder="or type: 18:30 / 06:30 PM"
            value={v.showTime} onChange={(e) => set('showTime', e.target.value)} />
          {err.showTime && <div className="invalid-feedback">{err.showTime}</div>}

          <h5 className="section-title mt-4"><i className="bi bi-ticket-perforated me-2" />Tickets</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Seats Booked</label>
              <div className="stepper">
                <button type="button" onClick={() => set('seatsBooked', Math.max(1, (Number(v.seatsBooked) || 1) - 1))}>-</button>
                <input type="number" min="1" value={v.seatsBooked} onChange={(e) => set('seatsBooked', e.target.value)} />
                <button type="button" onClick={() => set('seatsBooked', (Number(v.seatsBooked) || 0) + 1)}>+</button>
              </div>
              {err.seatsBooked && <div className="text-danger small mt-1">{err.seatsBooked}</div>}
            </div>
            {field('unitPrice', 'Unit Price per Seat (₹)', { col: 'col-md-6', input: { type: 'number', min: '0.01', step: '0.01', placeholder: '250' } })}
          </div>
        </div>
      </div>

      <div className="col-lg-4">
        <div className="card-soft p-4 summary-card">
          <h5 className="section-title">Booking Summary</h5>
          <div className="sum-movie">{v.movieName || 'Movie name'}</div>
          <div className="text-muted small mb-3">{v.customerName || 'Customer name'}</div>
          <div className="sum-row"><span>Date</span><b>{v.showDate ? fmtLong(v.showDate) : '-'}</b></div>
          <div className="sum-row"><span>Time</span><b>{v.showTime || '-'}</b></div>
          <hr />
          <div className="sum-row"><span>{Number(v.seatsBooked) || 0} Ticket(s)</span><b>{inr(v.unitPrice)} each</b></div>
          <div className="sum-row"><span>Sub Total</span><b>{inr(total)}</b></div>
          <div className="sum-total"><span>Total</span><b>{inr(total)}</b></div>
          <small className="text-muted d-block mb-3">Final amount is calculated by the server.</small>
          <button className="btn btn-brand w-100 mb-2" disabled={submitting}>
            {submitting ? 'Saving...' : editing ? 'Update Booking' : 'Create Booking'}
          </button>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-light flex-fill" onClick={() => { setV(start); setErr({}); }}>Reset</button>
            <button type="button" className="btn btn-light flex-fill" onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </div>
    </form>
  );
}
