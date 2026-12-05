'use strict';

/* ================= constants & helpers ================= */
const BASE = window.CINEBOOK_API_BASE || '';
const API = `${BASE}/api/v1/theatre-bookings`;
const MOVIES_API = `${BASE}/api/v1/movies`;
const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const COLS = 10;
const MAX_SEATS = 10;
const SLOTS = ['10:00 AM', '01:30 PM', '04:30 PM', '07:30 PM', '10:30 PM'];
const NAME_RE = /^\p{L}[\p{L} .'-]{1,99}$/u;

const $ = (id) => document.getElementById(id);
const inr = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(n) || 0);
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => iso(new Date());
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtLong = (s) => parseISO(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = (s) => parseISO(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const ref = (id) => `CB-${id}`;
const sortSeats = (a) => [...a].sort((x, y) => x[0].localeCompare(y[0]) || Number(x.slice(1)) - Number(y.slice(1)));

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text; // textContent => no HTML injection
  return e;
}

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch (e) {
    throw new Error('Cannot reach the server. Is the Spring Boot backend running on port 8080?');
  }
  if (!res.ok) {
    let msg = `Request failed (HTTP ${res.status})`;
    try { msg = (await res.json()).error || msg; } catch (e) { /* non-JSON body */ }
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

function toast(msg, type = 'success') {
  const t = el('div', `toast-msg ${type === 'danger' ? 'danger' : ''}`, msg);
  $('toastBox').append(t);
  setTimeout(() => t.remove(), 4200);
}

/* ================= state ================= */
const S = {
  movies: [], bookings: [], movie: null, date: todayISO(), time: SLOTS[3],
  taken: new Set(), selected: new Set(), editing: null, filter: '',
};
const R = { type: 'date', rows: null };
const confirmModal = new bootstrap.Modal($('confirmModal'));
const ticketModal = new bootstrap.Modal($('ticketModal'));
let currentTicket = null;
let cancelTarget = null;

/* ================= validation ================= */
function nameError(v) {
  const t = v.trim();
  if (!t) return 'Customer name is required';
  if (/\d/.test(t)) return 'Numbers are not allowed in the name';
  if (!NAME_RE.test(t)) return "Use letters only (spaces . ' - allowed), minimum 2 characters";
  return '';
}
function priceError(v) {
  if (v === '') return 'Ticket price is required';
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return 'Enter a valid amount (max 2 decimals)';
  const n = parseFloat(v);
  if (n < 1) return 'Amount must be at least ₹1';
  if (n > 5000) return 'Amount cannot exceed ₹5000';
  return '';
}
function showFieldError(inputId, msg) {
  const input = $(inputId);
  input.classList.toggle('is-invalid', !!msg);
  $(`${inputId}Fb`).textContent = msg;
}

/* ================= BOOK SEATS view ================= */
function renderDates() {
  const box = $('dateStrip');
  box.innerHTML = '';
  const list = Array.from({ length: 10 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return iso(d); });
  if (!list.includes(S.date)) list.unshift(S.date); // editing an older / later booking
  list.forEach((v) => {
    const d = parseISO(v);
    const b = el('button', `date-chip${v === S.date ? ' active' : ''}`);
    b.type = 'button';
    b.append(el('small', '', v === todayISO() ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })),
      el('b', '', d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })));
    b.onclick = () => { S.date = v; S.selected.clear(); renderDates(); refreshSeats(); };
    box.append(b);
  });
}

function renderTimes() {
  const box = $('timeChips');
  box.innerHTML = '';
  const times = SLOTS.includes(S.time) ? SLOTS : [...SLOTS, S.time];
  times.forEach((t) => {
    const b = el('button', `chip${t === S.time ? ' active' : ''}`, t);
    b.type = 'button';
    b.onclick = () => { S.time = t; S.selected.clear(); renderTimes(); refreshSeats(); };
    box.append(b);
  });
}

function renderFilms() {
  const grid = $('filmGrid');
  grid.innerHTML = '';
  const q = S.filter.trim().toLowerCase();
  const list = S.movies.filter((m) => !q || `${m.title} ${m.genre} ${m.language}`.toLowerCase().includes(q));
  if (!list.length) { grid.append(el('p', 'text-muted small', 'No films found')); return; }
  list.forEach((m) => {
    const b = el('button', `film${S.movie && S.movie.id === m.id ? ' active' : ''}`);
    b.type = 'button';
    b.style.background = `linear-gradient(160deg, ${m.color1 || '#7257E8'}, ${m.color2 || '#2B1E6B'})`;
    b.append(el('i', 'bi bi-film'), el('strong', '', m.title), el('small', '', `${m.genre} · ${m.language} · ${inr(m.ticketPrice)}`));
    b.onclick = () => selectMovie(m);
    grid.append(b);
  });
}

function renderMovieCard() {
  const m = S.movie;
  $('mcTitle').textContent = m ? m.title : 'Select a film';
  const chips = $('mcChips');
  chips.innerHTML = '';
  if (m) [m.genre, m.language, `${m.durationMinutes} min`].forEach((c) => chips.append(el('span', 'chip', c)));
}

function selectMovie(m) {
  S.movie = m;
  S.selected.clear();
  $('unitPrice').value = m.ticketPrice;
  showFieldError('unitPrice', '');
  renderFilms(); renderMovieCard(); refreshSeats();
}

async function refreshSeats() {
  if (S.movie) {
    try {
      const q = new URLSearchParams({ movieName: S.movie.title, showDate: S.date, showTime: S.time });
      S.taken = new Set(await request(`${API}/seats?${q}`));
      const e = S.editing;
      if (e && e.movieName.toLowerCase() === S.movie.title.toLowerCase() && e.showDate === S.date && e.showTime === S.time) {
        e.seatNumbers.forEach((s) => S.taken.delete(s)); // own seats stay selectable while editing
      }
      [...S.selected].forEach((s) => { if (S.taken.has(s)) S.selected.delete(s); });
    } catch (err) { toast(err.message, 'danger'); }
  }
  renderSeatMap();
  renderSummary();
}

function renderSeatMap() {
  const map = $('seatMap');
  map.innerHTML = '';
  if (!S.movie) { map.append(el('p', 'text-muted text-center my-4', 'Select a film to see the seats')); return; }
  ROWS.forEach((r) => {
    const row = el('div', 'seat-row');
    row.append(el('span', 'row-label', r));
    for (let c = 1; c <= COLS; c++) {
      const id = `${r}${c}`;
      const taken = S.taken.has(id);
      const b = el('button', `seat ${taken ? 'taken' : S.selected.has(id) ? 'selected' : 'free'}`);
      b.type = 'button';
      b.disabled = taken;
      b.title = taken ? `${id} (booked)` : id;
      b.setAttribute('aria-label', `Seat ${id}${taken ? ' booked' : ''}`);
      b.append(el('span', '', r), el('span', '', String(c)));
      b.onclick = () => toggleSeat(id);
      row.append(b);
      if (c === 5) row.append(el('span', 'aisle'));
    }
    map.append(row);
  });
}

function toggleSeat(id) {
  if (S.selected.has(id)) S.selected.delete(id);
  else if (S.selected.size >= MAX_SEATS) { toast(`You can select at most ${MAX_SEATS} seats`, 'danger'); return; }
  else S.selected.add(id);
  renderSeatMap();
  renderSummary();
}

function renderSummary() {
  const seats = sortSeats(S.selected);
  const price = Number($('unitPrice').value) || 0;
  const total = seats.length * price;
  $('seatList').textContent = seats.length ? seats.join(', ') : '-';
  $('ticketCount').textContent = `${seats.length} Ticket${seats.length === 1 ? '' : 's'}`;
  $('subTotal').textContent = inr(total);
  $('grandTotal').textContent = inr(total);
  $('seatHint').textContent = `Select ${seats.length} Seat${seats.length === 1 ? '' : 's'}${seats.length ? '' : ' (max ' + MAX_SEATS + ')'}`;
}

function resetForm() {
  S.editing = null;
  S.selected.clear();
  $('customerName').value = '';
  $('unitPrice').value = S.movie ? S.movie.ticketPrice : '';
  showFieldError('customerName', ''); showFieldError('unitPrice', '');
  $('editBanner').classList.add('d-none');
  $('btnBook').textContent = 'Confirm Booking';
}

async function submitBooking() {
  const name = $('customerName').value.trim();
  const price = $('unitPrice').value.trim();
  const ne = nameError(name);
  const pe = priceError(price);
  showFieldError('customerName', ne);
  showFieldError('unitPrice', pe);
  if (!S.movie) { toast('Please select a film', 'danger'); return; }
  const seats = sortSeats(S.selected);
  if (!seats.length) { toast('Please select at least one seat', 'danger'); return; }
  if (ne || pe) return;

  const payload = { customerName: name, movieName: S.movie.title, showDate: S.date, showTime: S.time, seatNumbers: seats, unitPrice: parseFloat(price) };
  const btn = $('btnBook');
  btn.disabled = true;
  try {
    const editing = S.editing;
    const saved = editing
      ? await request(`${API}/${editing.bookingId}`, { method: 'PUT', body: JSON.stringify(payload) })
      : await request(API, { method: 'POST', body: JSON.stringify(payload) });
    toast(`Booking ${ref(saved.bookingId)} ${editing ? 'updated' : 'confirmed'}`);
    resetForm();
    showTicket(saved);
    await loadBookings();
    await refreshSeats();
  } catch (e) {
    toast(e.message, 'danger'); // validation / seat-conflict message from the server
    await refreshSeats();
  } finally {
    btn.disabled = false;
  }
}

function startEdit(b) {
  const m = S.movies.find((x) => x.title.toLowerCase() === b.movieName.toLowerCase());
  if (!m) { toast('Movie not found for this booking', 'danger'); return; }
  S.editing = b; S.movie = m; S.date = b.showDate; S.time = b.showTime; S.selected = new Set(b.seatNumbers);
  $('customerName').value = b.customerName;
  $('unitPrice').value = b.unitPrice;
  showFieldError('customerName', ''); showFieldError('unitPrice', '');
  $('editRef').textContent = ref(b.bookingId);
  $('editBanner').classList.remove('d-none');
  $('btnBook').textContent = 'Update Booking';
  showView('book');
  renderFilms(); renderMovieCard(); renderDates(); renderTimes();
  refreshSeats();
}

/* ================= live input validation ================= */
$('customerName').addEventListener('input', (e) => {
  const before = e.target.value;
  const after = before.replace(/[^\p{L} .'-]/gu, '');
  if (before !== after) { e.target.value = after; showFieldError('customerName', 'Numbers and symbols are not allowed in the name'); }
  else showFieldError('customerName', after.trim() ? nameError(after) : '');
});
$('unitPrice').addEventListener('input', (e) => {
  let v = e.target.value.replace(/[^\d.]/g, '');
  const dot = v.indexOf('.');
  if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '').slice(0, 2);
  e.target.value = v;
  showFieldError('unitPrice', v ? priceError(v) : '');
  renderSummary();
});

/* ================= tables ================= */
function td(text, cls) { return el('td', cls || '', text); }

function renderTable(tbody, list, opts) {
  tbody.innerHTML = '';
  if (!list.length) {
    const tr = el('tr'); const c = el('td', 'empty', 'No bookings found'); c.colSpan = 9; tr.append(c); tbody.append(tr);
    return;
  }
  list.forEach((b) => {
    const tr = el('tr');
    const idCell = el('td'); idCell.append(el('span', 'pill', ref(b.bookingId)));
    const seatCell = el('td'); const tags = el('span', 'seat-tags'); b.seatNumbers.forEach((s) => tags.append(el('span', '', s))); seatCell.append(tags);
    tr.append(idCell, td(b.customerName, 'fw-semibold'), td(b.movieName), td(fmtShort(b.showDate)), td(b.showTime), seatCell,
      td(inr(b.unitPrice), 'text-end'), td(inr(b.totalAmount), 'text-end fw-bold'));
    const act = el('td', 'text-end');
    const mk = (icon, title, fn, cls) => { const x = el('button', `act ${cls || ''}`); x.type = 'button'; x.title = title; x.append(el('i', `bi bi-${icon}`)); x.onclick = fn; act.append(x); };
    mk('ticket-perforated', 'View ticket', () => showTicket(b));
    if (opts.edit) mk('pencil', 'Edit', () => startEdit(b));
    if (opts.cancel) mk('trash3', 'Cancel booking', () => askCancel(b), 'danger');
    tr.append(act);
    tbody.append(tr);
  });
}

/* ================= DASHBOARD view ================= */
function renderBars(box, data, fmt) {
  box.innerHTML = '';
  if (!data.length) { box.append(el('p', 'empty', 'No data yet - create a booking')); return; }
  const max = Math.max(...data.map((d) => d.value)) || 1;
  data.forEach((d) => {
    const col = el('div', 'bar-col');
    const wrap = el('div', 'bar-wrap');
    const bar = el('div', 'bar');
    bar.style.height = `${Math.max(5, (d.value / max) * 100)}%`;
    bar.title = `${d.label}: ${fmt(d.value)}`;
    bar.append(el('span', 'bar-val', fmt(d.value)));
    wrap.append(bar);
    col.append(wrap, el('span', 'bar-lbl', d.label));
    box.append(col);
  });
}

function renderDashboard() {
  const today = todayISO();
  // date strip with real show counts
  const strip = $('dashDates');
  strip.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const v = iso(d);
    const n = S.bookings.filter((b) => b.showDate === v).length;
    const chip = el('button', `date-chip${i === 0 ? ' active' : ''}`); chip.type = 'button';
    chip.append(el('small', '', i === 0 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })),
      el('b', '', d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })), el('em', '', `${n} booking${n === 1 ? '' : 's'}`));
    chip.onclick = () => { $('fDate').value = v; $('fSearch').value = ''; renderBookingsTable(); showView('bookings'); };
    strip.append(chip);
  }
  // charts from real data
  const byDate = {}; const byMovie = {};
  S.bookings.forEach((b) => {
    const x = (byDate[b.showDate] = byDate[b.showDate] || { date: b.showDate, n: 0, rev: 0 });
    x.n += 1; x.rev += Number(b.totalAmount);
    const m = (byMovie[b.movieName] = byMovie[b.movieName] || { name: b.movieName, tickets: 0, n: 0 });
    m.tickets += b.seatsBooked; m.n += 1;
  });
  const dates = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
  const lbl = (s) => parseISO(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  const short = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(Math.round(n)));
  renderBars($('chTrend'), dates.map((d) => ({ label: lbl(d.date), value: d.n })), String);
  renderBars($('chRevenue'), dates.map((d) => ({ label: lbl(d.date), value: d.rev })), short);
  const movies = Object.values(byMovie).sort((a, b) => b.tickets - a.tickets);
  const hb = $('chMovies'); hb.innerHTML = '';
  if (!movies.length) hb.append(el('p', 'empty', 'No data yet - create a booking'));
  const top = movies[0] ? movies[0].tickets : 1;
  movies.slice(0, 8).forEach((m) => {
    const row = el('div', 'hbar-row'); const track = el('div', 'hbar-track'); const fill = el('div', 'hbar-fill');
    fill.style.width = `${(m.tickets / top) * 100}%`; track.append(fill);
    row.append(el('span', 'hbar-name', m.name), track, el('b', '', String(m.tickets)));
    hb.append(row);
  });
  const tf = $('topFilms'); tf.innerHTML = '';
  if (!movies.length) tf.append(el('p', 'empty', 'No data yet - create a booking'));
  movies.slice(0, 6).forEach((m) => {
    const info = S.movies.find((x) => x.title === m.name) || {};
    const t = el('button', 'film'); t.type = 'button';
    t.style.background = `linear-gradient(160deg, ${info.color1 || '#7257E8'}, ${info.color2 || '#2B1E6B'})`;
    t.append(el('i', 'bi bi-film'), el('strong', '', m.name), el('small', '', `${m.tickets} tickets · ${m.n} booking${m.n === 1 ? '' : 's'}`));
    t.onclick = () => { $('fSearch').value = m.name; $('fDate').value = ''; renderBookingsTable(); showView('bookings'); };
    tf.append(t);
  });
  renderTable($('recentBody'), [...S.bookings].sort((a, b) => b.bookingId - a.bookingId).slice(0, 6), { edit: true, cancel: true });
}
$('dashNew').addEventListener('click', () => { resetForm(); showView('book'); refreshSeats(); });
$('dashAll').addEventListener('click', () => showView('bookings'));

/* ================= BOOKINGS view ================= */
async function loadBookings() {
  try { S.bookings = await request(API); } catch (e) { toast(e.message, 'danger'); }
  renderKpis();
  renderBookingsTable();
  renderDashboard();
}

function renderKpis() {
  const t = todayISO();
  $('kTotal').textContent = S.bookings.length;
  $('kToday').textContent = S.bookings.filter((b) => b.showDate === t).length;
  $('kSeats').textContent = S.bookings.reduce((s, b) => s + b.seatsBooked, 0);
  $('kRevenue').textContent = inr(S.bookings.reduce((s, b) => s + Number(b.totalAmount), 0));
}

function renderBookingsTable() {
  const q = $('fSearch').value.trim().toLowerCase();
  const d = $('fDate').value;
  const list = S.bookings.filter((b) => {
    if (d && b.showDate !== d) return false;
    return !q || String(b.bookingId) === q || ref(b.bookingId).toLowerCase().includes(q)
      || b.customerName.toLowerCase().includes(q) || b.movieName.toLowerCase().includes(q);
  }).sort((a, b) => b.bookingId - a.bookingId);
  renderTable($('bookingsBody'), list, { edit: true, cancel: true });
}

function askCancel(b) {
  cancelTarget = b;
  const box = $('confirmBody');
  box.innerHTML = '';
  [['Booking ID', ref(b.bookingId)], ['Customer', b.customerName], ['Movie', b.movieName], ['Show Date', fmtLong(b.showDate)],
    ['Seats', b.seatNumbers.join(', ')], ['Total Amount', inr(b.totalAmount)]].forEach(([k, v]) => {
    const r = el('div', 'c-row'); r.append(el('span', '', k), el('b', '', v)); box.append(r);
  });
  confirmModal.show();
}

$('btnConfirmCancel').addEventListener('click', async () => {
  if (!cancelTarget) return;
  const btn = $('btnConfirmCancel');
  btn.disabled = true;
  try {
    await request(`${API}/${cancelTarget.bookingId}`, { method: 'DELETE' }); // UI changes only after success
    toast(`Booking ${ref(cancelTarget.bookingId)} cancelled`);
    if (S.editing && S.editing.bookingId === cancelTarget.bookingId) resetForm();
    confirmModal.hide();
    R.rows = R.rows ? R.rows.filter((r) => r.bookingId !== cancelTarget.bookingId) : null;
    await loadBookings();
    await refreshSeats();
  } catch (e) { toast(e.message, 'danger'); confirmModal.hide(); }
  finally { btn.disabled = false; cancelTarget = null; }
});

['fSearch', 'fDate'].forEach((id) => $(id).addEventListener('input', renderBookingsTable));
$('fClear').addEventListener('click', () => { $('fSearch').value = ''; $('fDate').value = ''; renderBookingsTable(); });
$('btnNewBooking').addEventListener('click', () => { resetForm(); showView('book'); refreshSeats(); });

/* ================= REPORTS view ================= */
function setReportType(type) {
  R.type = type; R.rows = null;
  document.querySelectorAll('.rtab').forEach((b) => b.classList.toggle('active', b.dataset.type === type));
  const wrap = $('reportInputWrap');
  wrap.innerHTML = '';
  let input;
  if (type === 'date') { input = el('input', 'form-control field'); input.type = 'date'; }
  else if (type === 'movie') {
    input = el('select', 'form-select field');
    input.append(new Option('Select a movie', ''));
    S.movies.forEach((m) => input.append(new Option(m.title, m.title)));
  } else { input = el('input', 'form-control field'); input.type = 'text'; input.placeholder = 'Customer name'; input.maxLength = 100; }
  input.id = 'reportValue';
  wrap.append(input);
  renderReport();
}

function renderReport() {
  const rows = R.rows;
  const sum = $('rSummary');
  sum.innerHTML = '';
  $('rCsv').disabled = !rows || !rows.length;
  if (!rows) {
    const tr = el('tr'); const c = el('td', 'empty', 'Choose a report type, enter a value and click Generate Report.'); c.colSpan = 9; tr.append(c);
    $('reportBody').innerHTML = ''; $('reportBody').append(tr);
    return;
  }
  const label = R.type === 'customer' ? 'Total Spent' : 'Total Revenue';
  [['ticket-detailed', 'Total Bookings', rows.length], ['people', 'Total Tickets', rows.reduce((s, b) => s + b.seatsBooked, 0)],
    ['currency-rupee', label, inr(rows.reduce((s, b) => s + Number(b.totalAmount), 0))]].forEach(([icon, k, v]) => {
    const card = el('div', 'kpi'); const i = el('i', `bi bi-${icon}`); const d = el('div'); d.append(el('small', '', k), el('b', '', String(v))); card.append(i, d); sum.append(card);
  });
  renderTable($('reportBody'), rows, {});
}

$('reportForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = $('reportValue').value.trim();
  if (!v) { toast('Please enter a value for the report', 'danger'); return; }
  const param = { date: 'showDate', movie: 'movieName', customer: 'customerName' }[R.type];
  try {
    R.rows = await request(`${API}/reports/${R.type}?${param}=${encodeURIComponent(v)}`);
    renderReport();
  } catch (err) { toast(err.message, 'danger'); }
});
$('rClear').addEventListener('click', () => setReportType(R.type));
document.querySelectorAll('.rtab').forEach((b) => b.addEventListener('click', () => setReportType(b.dataset.type)));
$('rCsv').addEventListener('click', () => {
  const head = ['Booking ID', 'Customer', 'Movie', 'Show Date', 'Show Time', 'Seats', 'Unit Price', 'Total'];
  const body = R.rows.map((b) => [ref(b.bookingId), b.customerName, b.movieName, b.showDate, b.showTime, b.seatNumbers.join(' '), b.unitPrice, b.totalAmount]);
  const csv = [head, ...body].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `cinebook-${R.type}-report.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

/* ================= digital ticket ================= */
function showTicket(b) {
  currentTicket = b;
  $('tkRef').textContent = ref(b.bookingId);
  $('tkMovie').textContent = b.movieName;
  $('tkCustomer').textContent = b.customerName;
  $('tkDate').textContent = fmtLong(b.showDate);
  $('tkTime').textContent = b.showTime;
  $('tkSeats').textContent = b.seatNumbers.join(', ');
  $('tkUnit').textContent = inr(b.unitPrice);
  $('tkCount').textContent = `${b.seatsBooked} Ticket${b.seatsBooked === 1 ? '' : 's'}`;
  $('tkTotal').textContent = inr(b.totalAmount);
  ticketModal.show();
}
$('btnPrint').addEventListener('click', () => {
  $('printArea').innerHTML = $('ticketPrint').outerHTML; // only the ticket is printed (see @media print)
  window.print();
});
$('btnCopyRef').addEventListener('click', async () => {
  if (!currentTicket) return;
  try { await navigator.clipboard.writeText(ref(currentTicket.bookingId)); toast(`Reference ${ref(currentTicket.bookingId)} copied`); }
  catch (e) { toast('Copy is not available in this browser', 'danger'); }
});

/* ================= navigation & init ================= */
function showView(name) {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${name}`));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  if (name === 'bookings' || name === 'dashboard') loadBookings();
}
document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => showView(b.dataset.view)));
$('btnBook').addEventListener('click', submitBooking);
$('btnCancelEdit').addEventListener('click', () => { resetForm(); refreshSeats(); });
$('filmSearch').addEventListener('input', (e) => { S.filter = e.target.value; renderFilms(); });

async function init() {
  $('todayText').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  renderDates(); renderTimes(); renderSeatMap(); renderSummary();
  try {
    S.movies = await request(MOVIES_API);
    renderFilms();
    if (S.movies.length) selectMovie(S.movies[0]);
  } catch (e) { toast(e.message, 'danger'); }
  setReportType('date');
  loadBookings();
}
init();
