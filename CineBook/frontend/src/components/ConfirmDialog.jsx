import { fmtLong, ref } from '../utils/dateFormat';
import { inr } from '../utils/currency';

export default function ConfirmDialog({ booking, busy, onKeep, onConfirm }) {
  if (!booking) return null;
  return (
    <div className="cb-backdrop" onClick={onKeep}>
      <div className="cb-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-icon"><i className="bi bi-exclamation-triangle" /></div>
        <h5 className="text-center">Are you sure you want to cancel this booking?</h5>
        <div className="my-3">
          <div className="sum-row"><span>Booking ID</span><b>{ref(booking.bookingId)}</b></div>
          <div className="sum-row"><span>Customer</span><b>{booking.customerName}</b></div>
          <div className="sum-row"><span>Movie</span><b>{booking.movieName}</b></div>
          <div className="sum-row"><span>Show Date</span><b>{fmtLong(booking.showDate)}</b></div>
          <div className="sum-row"><span>Total Amount</span><b>{inr(booking.totalAmount)}</b></div>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-light flex-fill" onClick={onKeep} disabled={busy}>Keep Booking</button>
          <button className="btn btn-danger flex-fill" onClick={onConfirm} disabled={busy}>
            {busy ? 'Cancelling...' : 'Confirm Cancellation'}
          </button>
        </div>
      </div>
    </div>
  );
}
