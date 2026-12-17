import { useState } from 'react';

const STATUS = { idle: '', syncing: '⏳ Menyinkronkan…', synced: '☁️ Tersinkron', error: '⚠️ Gagal menyinkronkan' };

// Masuk/daftar akun untuk sinkronisasi cloud. Hanya ditampilkan bila cloud dikonfigurasi.
export default function AccountPanel({ user, status, onSignIn, onSignUp, onSignOut }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('masuk');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    try {
      if (mode === 'masuk') await onSignIn(email.trim(), password);
      else { await onSignUp(email.trim(), password); setInfo('Pendaftaran berhasil. Jika diminta, konfirmasi email lalu masuk.'); }
    } catch (err) {
      setError(err?.message || 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <b>☁️ Akun</b>
        <span className="text-sm">{user.email}</span>
        <span className="text-xs" style={{ color: 'var(--muted)' }}>{STATUS[status]}</span>
        <button className="btn-outline text-sm" onClick={onSignOut}>Keluar</button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="card p-4 space-y-2">
      <b>☁️ Masuk untuk sinkron antar perangkat</b>
      <div className="grid sm:grid-cols-2 gap-2">
        <input className="field" type="email" aria-label="Email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="field" type="password" aria-label="Kata sandi" placeholder="Kata sandi (min. 6 karakter)" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
      {info && <p className="text-xs" style={{ color: 'var(--muted)' }}>{info}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn text-sm" disabled={busy}>{mode === 'masuk' ? 'Masuk' : 'Daftar'}</button>
        <button type="button" className="btn-outline text-sm" onClick={() => setMode(mode === 'masuk' ? 'daftar' : 'masuk')}>
          {mode === 'masuk' ? 'Belum punya akun?' : 'Sudah punya akun?'}
        </button>
      </div>
    </form>
  );
}
