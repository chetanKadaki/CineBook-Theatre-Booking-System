import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { inr } from '../utils/currency';
import { fmtLong, ref } from '../utils/dateFormat';

export default function DigitalTicket({ booking, onClose, notify }) {
  const sheet = useRef(null);
  const [busy, setBusy] = useState(false);
  if (!booking) return null;
  const code = ref(booking.bookingId);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      notify(`Booking reference ${code} copied`);
    } catch {
      notify('Copy is not available in this browser', 'danger');
    }
  };

  const pdf = async () => {
    setBusy(true);
    try {
      const canvas = await html2canvas(sheet.current, { scale: 2, backgroundColor: '#F3F0FC' });
      const w = canvas.width / 2;
      const h = canvas.height / 2;
      const doc = new jsPDF({ unit: 'px', format: [w, h], orientation: w > h ? 'l' : 'p' });
      doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, h);
      doc.save(`CineBook-${code}.pdf`);
    } catch {
      notify('Could not generate the PDF', 'danger');
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="ticket-overlay" onClick={onClose}>
      <div className="ticket-panel" onClick={(e) => e.stopPropagation()}>
        <div className="ticket-sheet" ref={sheet}>
          <div className="ticket">
            <div className="ticket-top">
              <div className="film-strip" />
              <div className="d-flex justify-content-between align-items-center">
                <div className="t-brand"><i className="bi bi-film" /> CineBook</div>
                <div className="t-ref">{code}</div>
              </div>
              <div className="t-label">DIGITAL MOVIE TICKET</div>
              <h2 className="t-movie">{booking.movieName}</h2>
              <div className="t-grid">
                <div><span>Customer</span><b>{booking.customerName}</b></div>
                <div><span>Show Date</span><b>{fmtLong(booking.showDate)}</b></div>
                <div><span>Show Time</span><b>{booking.showTime}</b></div>
                <div><span>Tickets</span><b>{booking.seatsBooked} Ticket{booking.seatsBooked > 1 ? 's' : ''}</b></div>
              </div>
            </div>
            <div className="t-divider"><i className="notch l" /><span className="perf" /><i className="notch r" /></div>
            <div className="ticket-bottom">
              <div className="t-row"><span>Price per ticket</span><b>{inr(booking.unitPrice)}</b></div>
              <div className="t-row"><span>Number of tickets</span><b>{booking.seatsBooked}</b></div>
              <div className="t-total"><span>Total Amount</span><b>{inr(booking.totalAmount)}</b></div>
              <div className="t-row ref"><span>Booking Reference</span><b>{code}</b></div>
              <div className="t-foot">Enjoy your movie experience!</div>
            </div>
          </div>
        </div>
        <div className="ticket-actions no-print">
          <button className="btn btn-brand" onClick={() => window.print()}><i className="bi bi-printer me-1" />Print</button>
          <button className="btn btn-brand" onClick={pdf} disabled={busy}><i className="bi bi-file-earmark-pdf me-1" />{busy ? 'Preparing...' : 'PDF'}</button>
          <button className="btn btn-light" onClick={copy}><i className="bi bi-clipboard me-1" />Copy Ref</button>
          <button className="btn btn-light" onClick={onClose}>Close Preview</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
