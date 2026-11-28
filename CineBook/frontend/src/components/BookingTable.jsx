import { useApp } from '../context';
import { fmtShort, ref } from '../utils/dateFormat';
import { inr } from '../utils/currency';

export default function BookingTable({ rows, showUnit = true }) {
  const { openDetails, openTicket, askCancel } = useApp();
  const navigate = useApp().navigate;
  return (
    <div className="table-responsive">
      <table className="table cb-table align-middle mb-0">
        <thead>
          <tr>
            <th>Booking ID</th><th>Customer</th><th>Movie</th><th>Show Date</th><th>Show Time</th>
            <th className="text-end">Seats</th>{showUnit && <th className="text-end">Unit Price</th>}
            <th className="text-end">Total</th><th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.bookingId}>
              <td><span className="ref-chip">{ref(b.bookingId)}</span></td>
              <td className="fw-semibold">{b.customerName}</td>
              <td>{b.movieName}</td>
              <td>{fmtShort(b.showDate)}</td>
              <td>{b.showTime}</td>
              <td className="text-end">{b.seatsBooked}</td>
              {showUnit && <td className="text-end">{inr(b.unitPrice)}</td>}
              <td className="text-end fw-bold">{inr(b.totalAmount)}</td>
              <td className="text-end text-nowrap">
                <button className="act" title="Details" onClick={() => openDetails(b)}><i className="bi bi-eye" /></button>
                <button className="act" title="View ticket" onClick={() => openTicket(b)}><i className="bi bi-ticket-perforated" /></button>
                <button className="act" title="Edit" onClick={() => navigate(`/bookings/${b.bookingId}/edit`)}><i className="bi bi-pencil" /></button>
                <button className="act danger" title="Cancel booking" onClick={() => askCancel(b)}><i className="bi bi-trash3" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
