import { useEffect } from 'react';

export default function ConfirmDialog({ title, message, confirmText = 'Hapus', onConfirm, onCancel }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.5)' }}>
      <div className="card p-5 max-w-sm w-full" role="alertdialog" aria-modal="true" aria-label={title}>
        <p className="font-bold">{title}</p>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>{message}</p>
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn-outline" onClick={onCancel}>Batal</button>
          <button className="btn" style={{ background: '#c0392b' }} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
