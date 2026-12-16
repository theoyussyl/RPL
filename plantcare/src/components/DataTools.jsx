import { buildBackup, parseBackup } from '../utils/backup';
import { today } from '../utils/dateUtils';

// Cadangan data: ekspor ke file JSON dan impor kembali (mis. pindah perangkat)
export default function DataTools({ plants, onImport }) {
  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([buildBackup(plants)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `plantcare-cadangan-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // agar file yang sama bisa dipilih lagi
    if (!file) return;
    try { onImport(parseBackup(await file.text())); } catch { onImport({ error: 'File tidak bisa dibaca.' }); }
  };

  return (
    <div className="card p-4 flex flex-wrap items-center gap-3">
      <b>💾 Cadangan data</b>
      <button className="btn-outline text-sm" onClick={exportJson}>Ekspor JSON</button>
      <label className="btn-outline text-sm cursor-pointer">
        Impor JSON
        <input type="file" accept="application/json,.json" className="sr-only" onChange={importJson} />
      </label>
      <span className="text-xs" style={{ color: 'var(--muted)' }}>Data tersimpan di browser ini. Ekspor untuk cadangan atau pindah perangkat.</span>
    </div>
  );
}
