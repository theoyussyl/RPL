import { useEffect, useRef } from 'react';

// Pesan singkat di bawah layar dengan tombol aksi (mis. Batalkan). Hilang sendiri.
export default function Toast({ message, actionText, onAction, onClose, duration = 6000 }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => { const t = setTimeout(() => closeRef.current(), duration); return () => clearTimeout(t); }, [duration]);

  return (
    <div className="fixed left-0 right-0 bottom-0 z-30 flex justify-center p-4" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}>
      <div role="status" aria-live="polite" className="card px-4 py-2 flex items-center gap-3 text-sm" style={{ border: '1px solid var(--accent)' }}>
        <span>{message}</span>
        <button className="btn-outline text-sm" onClick={onAction}>{actionText}</button>
      </div>
    </div>
  );
}
