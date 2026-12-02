import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppCtx } from './context';
import * as api from './api/bookingApi';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ToastNotification from './components/ToastNotification';
import DigitalTicket from './components/DigitalTicket';
import BookingDetails from './components/BookingDetails';
import ConfirmDialog from './components/ConfirmDialog';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import CreateBooking from './pages/CreateBooking';
import Reports from './pages/Reports';

export default function App() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [details, setDetails] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setBookings(await api.getBookings());
      setError('');
    } catch (e) {
      setError(api.errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const notify = useCallback((msg, type = 'success') => setToast({
    msg: typeof msg === 'string' ? msg : api.errMsg({ response: { data: msg } }),
    type,
    id: Date.now(),
  }), []);

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      await api.deleteBooking(cancelTarget.bookingId); // UI only changes after backend success
      notify(`Booking CB-${cancelTarget.bookingId} cancelled`);
      setCancelTarget(null);
      await refresh();
    } catch (e) {
      notify(api.errMsg(e), 'danger');
    } finally {
      setCancelling(false);
    }
  };

  const ctx = useMemo(() => ({
    bookings, loading, error, refresh, notify, navigate,
    openTicket: setTicket, openDetails: setDetails, askCancel: setCancelTarget,
  }), [bookings, loading, error, refresh, notify, navigate]);

  const menu = () => (window.innerWidth < 992 ? setMobileOpen((o) => !o) : setCollapsed((c) => !c));

  return (
    <AppCtx.Provider value={ctx}>
      <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
        <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onToggle={() => setCollapsed((c) => !c)} onClose={() => setMobileOpen(false)} />
        {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}
        <div className="main-area">
          <Navbar onMenu={menu} />
          <main className="content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/bookings/new" element={<CreateBooking />} />
              <Route path="/bookings/:id/edit" element={<CreateBooking />} />
              <Route path="/reports" element={<Navigate to="/reports/date" replace />} />
              <Route path="/reports/:type" element={<Reports />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
      <BookingDetails booking={details} onClose={() => setDetails(null)}
        onTicket={() => { setTicket(details); setDetails(null); }}
        onEdit={() => { navigate(`/bookings/${details.bookingId}/edit`); setDetails(null); }} />
      <ConfirmDialog booking={cancelTarget} busy={cancelling} onKeep={() => setCancelTarget(null)} onConfirm={confirmCancel} />
      <DigitalTicket booking={ticket} onClose={() => setTicket(null)} notify={notify} />
    </AppCtx.Provider>
  );
}
