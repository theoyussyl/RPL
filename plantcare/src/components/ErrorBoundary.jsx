import { Component } from 'react';

// Jaring pengaman: error tak terduga tidak lagi membuat layar putih
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error) { console.error('PlantCare error:', error); }

  clearAndReload = () => {
    try { Object.keys(localStorage).filter((k) => k.startsWith('plantcare-')).forEach((k) => localStorage.removeItem(k)); } catch { /* abaikan */ }
    window.location.reload();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="card p-6 max-w-sm text-center space-y-3">
          <div className="text-4xl">🥀</div>
          <h1 className="font-extrabold text-xl">Ups, terjadi kesalahan</h1>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Coba muat ulang halaman. Jika masih gagal, hapus data tersimpan (data tanaman kembali ke data contoh).</p>
          <div className="flex gap-2 justify-center flex-wrap">
            <button className="btn" onClick={() => window.location.reload()}>Muat ulang</button>
            <button className="btn-outline" onClick={this.clearAndReload}>Hapus data &amp; muat ulang</button>
          </div>
        </div>
      </div>
    );
  }
}
