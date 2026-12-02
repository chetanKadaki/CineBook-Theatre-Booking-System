import axios from 'axios';

const apiBase = (import.meta.env.VITE_API_BASE_URL || 'https://cinebook-theatre-booking-system-production.up.railway.app')
  .replace(/\/+$/, '')
  .replace(/\/api\/v1\/theatre-bookings\/?$/, '');
const http = axios.create({ baseURL: `${apiBase}/api/v1/theatre-bookings`, timeout: 15000 });

const messageFrom = (value) => {
  if (typeof value === 'string' && value.trim()) return value;
  if (!value || typeof value !== 'object') return '';

  // APIs may return either { message } or { error: { code, message } }.
  if (typeof value.message === 'string' && value.message.trim()) return value.message;
  if (typeof value.error === 'string' && value.error.trim()) return value.error;
  if (value.error && typeof value.error === 'object'
    && typeof value.error.message === 'string' && value.error.message.trim()) {
    return value.error.message;
  }
  return '';
};

export const errMsg = (e = {}) => {
  const serverMessage = messageFrom(e.response?.data);
  if (serverMessage) return serverMessage;
  if (e.request) return 'Cannot reach the booking server. Please try again later.';
  return typeof e.message === 'string' && e.message.trim()
    ? e.message
    : 'The request could not be completed.';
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
