import axios from 'axios';

const apiBase = (import.meta.env.VITE_API_BASE_URL || 'https://cinebook-theatre-booking-system-production.up.railway.app')
  .replace(/\/+$/, '')
  .replace(/\/api\/v1\/theatre-bookings\/?$/, '');
const http = axios.create({ baseURL: `${apiBase}/api/v1/theatre-bookings`, timeout: 15000 });

export const errMsg = (e) => {
  const payload = e.response?.data;
  const serverMessage = typeof payload === 'string'
    ? payload
    : payload?.error ?? payload?.message;
  if (typeof serverMessage === 'string' && serverMessage.trim()) return serverMessage;
  if (e.request) return 'Cannot reach the booking server. Please try again later.';
  return typeof e.message === 'string' ? e.message : 'The request could not be completed.';
};

export const getBookings = () => http.get('').then((r) => r.data);
export const getBooking = (id) => http.get(`/${id}`).then((r) => r.data);
export const createBooking = (b) => http.post('', b).then((r) => r.data);
export const updateBooking = (id, b) => http.put(`/${id}`, b).then((r) => r.data);
export const deleteBooking = (id) => http.delete(`/${id}`).then(() => true);
export const dateReport = (showDate) => http.get('/reports/date', { params: { showDate } }).then((r) => r.data);
export const movieReport = (movieName) => http.get('/reports/movie', { params: { movieName } }).then((r) => r.data);
export const customerReport = (customerName) =>
  http.get('/reports/customer', { params: { customerName } }).then((r) => r.data);
