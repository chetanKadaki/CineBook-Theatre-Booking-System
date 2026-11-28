import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context';
import * as api from '../api/bookingApi';
import BookingForm from '../components/BookingForm';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function CreateBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify, refresh, openTicket } = useApp();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [loadErr, setLoadErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) { setInitial(null); setLoading(false); return; }
    setLoading(true);
    api.getBooking(id).then(setInitial).catch((e) => setLoadErr(api.errMsg(e))).finally(() => setLoading(false));
  }, [id]);

  const submit = async (payload) => {
    setSaving(true);
    try {
      if (id) {
        await api.updateBooking(id, payload);
        notify('Booking updated successfully');
        await refresh();
        navigate('/bookings');
      } else {
        const created = await api.createBooking(payload);
        notify(`Booking created! Booking ID: CB-${created.bookingId}`);
        await refresh();
        navigate('/bookings');
        openTicket(created);
      }
    } catch (e) {
      notify(api.errMsg(e), 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <h2 className="welcome">{id ? `Edit Booking CB-${id}` : 'Create Booking'}</h2>
        <p className="text-muted mb-0">Total Amount = Seats Booked × Unit Price</p>
      </div>
      {loading ? <div className="card-soft"><LoadingState /></div>
        : loadErr ? <div className="card-soft"><EmptyState icon="exclamation-circle" title="Booking not found" text={loadErr} /></div>
          : <BookingForm key={id || 'new'} initial={initial} editing={!!id} submitting={saving} onSubmit={submit} onCancel={() => navigate('/bookings')} />}
    </>
  );
}
