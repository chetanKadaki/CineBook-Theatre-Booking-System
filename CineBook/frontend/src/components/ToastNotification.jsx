import { useEffect } from 'react';

export default function ToastNotification({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(onClose, 3800);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  if (!toast) return null;
  const icon = toast.type === 'danger' ? 'exclamation-octagon-fill' : 'check-circle-fill';
  return (
    <div className={`cb-toast ${toast.type}`} role="status">
      <i className={`bi bi-${icon}`} /> <span>{toast.msg}</span>
      <button className="btn-close btn-close-white ms-3" onClick={onClose} aria-label="Close" />
    </div>
  );
}
