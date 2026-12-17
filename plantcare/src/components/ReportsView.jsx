import { useState } from 'react';
import { exportPdf } from '../services/pdf';
import { today } from '../utils/dateUtils';
import { REPORT_KINDS, buildFullReport, buildReport, hasHarvestData } from '../utils/report';

// Laporan dan riwayat: perawatan, pertumbuhan, panen, pupuk, plus ekspor PDF
export default function ReportsView({ plants }) {
  const [kind, setKind] = useState('perawatan');
  const [plantId, setPlantId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Laporan panen hanya muncul bila ada tanaman yang dipanen
  const kinds = Object.entries(REPORT_KINDS).filter(([k]) => k !== 'panen' || hasHarvestData(plants));
  const activeKind = kinds.some(([k]) => k === kind) ? kind : 'perawatan';
  const report = buildReport(plants, activeKind, plantId);

  const doExport = async (full) => {
    setBusy(true);
    setError('');
    try {
      const data = full ? buildFullReport(plants) : { title: report.title, sections: [report] };
      await exportPdf({ ...data, filename: `plantcare-${full ? 'laporan-lengkap' : activeKind}-${today()}.pdf` });
    } catch {
      setError('Gagal membuat PDF. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Jenis laporan">
          {kinds.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={activeKind === k} onClick={() => setKind(k)}
              className="px-3 py-1.5 rounded-xl text-sm font-bold"
              style={{ background: activeKind === k ? 'var(--accent)' : 'rgba(127,127,127,.15)', color: activeKind === k ? '#fff' : 'var(--ink)' }}>{label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="field max-w-xs" aria-label="Filter tanaman laporan" value={plantId} onChange={(e) => setPlantId(e.target.value)}>
            <option value="">Semua tanaman</option>
            {plants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn text-sm" disabled={busy} onClick={() => doExport(false)}>Ekspor PDF</button>
          <button className="btn-outline text-sm" disabled={busy} onClick={() => doExport(true)}>Ekspor PDF lengkap</button>
        </div>
        {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
      </div>

      <div className="card p-4">
        <h2 className="font-extrabold">{report.title}</h2>
        {report.summary.map((line) => <p key={line} className="text-sm" style={{ color: 'var(--muted)' }}>{line}</p>)}
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-sm text-left">
            <thead>
              <tr>{report.head.map((h) => <th key={h} className="py-1 pr-3 whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
              {report.rows.length === 0 && <tr><td colSpan={report.head.length} className="py-2" style={{ color: 'var(--muted)' }}>Belum ada data.</td></tr>}
              {report.rows.map((row, i) => (
                <tr key={`${row[0]}-${i}`} style={{ borderTop: '1px solid rgba(127,127,127,.25)' }}>
                  {row.map((cell, j) => <td key={j} className="py-1 pr-3 align-top">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
