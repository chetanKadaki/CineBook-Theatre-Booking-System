import { fmtLong, ref } from '../utils/dateFormat';
import { inr } from '../utils/currency';

export default function BookingDetails({ booking, onClose, onTicket, onEdit }) {
  if (!booking) return null;
  const rows = [
    ['Booking ID', ref(booking.bookingId)], ['Customer', booking.customerName], ['Movie', booking.movieName],
    ['Show Date', fmtLong(booking.showDate)], ['Show Time', booking.showTime], ['Seats', booking.seatsBooked],
    ['Unit Price', inr(booking.unitPrice)], ['Total Amount', inr(booking.totalAmount)],
  ];
  return (
    <div className="cb-backdrop" onClick={onClose}>
      <div className="cb-modal" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Booking Details</h5>
          <button className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        {rows.map(([k, val]) => <div className="sum-row py-2" key={k}><span>{k}</span><b>{val}</b></div>)}
        <div className="d-flex gap-2 mt-4">
          <button className="btn btn-brand flex-fill" onClick={onTicket}><i className="bi bi-ticket-perforated me-1" />View Digital Ticket</button>
          <button className="btn btn-light flex-fill" onClick={onEdit}>Edit Booking</button>
          <button className="btn btn-light" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
