import axios from 'axios';

const http = axios.create({ baseURL: '/api/v1/theatre-bookings', timeout: 15000 });

export const errMsg = (e) =>
  e.response?.data?.error ||
  (e.request ? 'Cannot reach the server. Is the Spring Boot backend running on port 8080?' : e.message);

export const getBookings = () => http.get('').then((r) => r.data);
export const getBooking = (id) => http.get(`/${id}`).then((r) => r.data);
export const createBooking = (b) => http.post('', b).then((r) => r.data);
export const updateBooking = (id, b) => http.put(`/${id}`, b).then((r) => r.data);
export const deleteBooking = (id) => http.delete(`/${id}`).then(() => true);
export const dateReport = (showDate) => http.get('/reports/date', { params: { showDate } }).then((r) => r.data);
export const movieReport = (movieName) => http.get('/reports/movie', { params: { movieName } }).then((r) => r.data);
export const customerReport = (customerName) =>
  http.get('/reports/customer', { params: { customerName } }).then((r) => r.data);
