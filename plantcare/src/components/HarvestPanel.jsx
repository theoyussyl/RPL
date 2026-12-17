import { useState } from 'react';
import { HARVEST_UNITS, MAX_NOTES, QUALITIES } from '../constants';
import { formatID, today } from '../utils/dateUtils';
import { harvestEstimate } from '../utils/harvest';
import { toHarvestEntry, validateHarvest } from '../utils/records';
import { buildReport } from '../utils/report';
import Err from './Err';

const blankForm = () => ({ date: today(), amount: '', unit: 'kg', quality: 'Baik', note: '', finish: false });

// Pencatatan hasil panen: tanggal, jumlah, kualitas, dan catatan
export default function HarvestPanel({ plant, onAdd, onRemove }) {
  const [f, setF] = useState(blankForm);
  const [tried, setTried] = useState(false);
  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }));
  const errors = validateHarvest(f);
  const show = (k) => (tried ? errors[k] : null);
  const estimate = harvestEstimate(plant);
  const report = buildReport([plant], 'panen');
  const entries = [...(plant.harvests ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  const submit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length) { setTried(true); return; }
    onAdd(toHarvestEntry(f), f.finish);
    setF(blankForm());
    setTried(false);
  };

  return (
    <div className="space-y-4">
      {estimate && <p className="text-sm">Estimasi panen: <span className="font-bold">{formatID(estimate)}</span></p>}
      <form onSubmit={submit} noValidate className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Tanggal panen
            <input className="field" type="date" max={today()} value={f.date} onChange={(e) => set('date', e.target.value)} />
            <Err msg={show('date')} />
          </label>
          <label className="text-sm">Kualitas hasil
            <select className="field" value={f.quality} onChange={(e) => set('quality', e.target.value)}>
              {QUALITIES.map((q) => <option key={q}>{q}</option>)}
            </select>
          </label>
          <label className="text-sm">Jumlah hasil panen
            <input className="field" type="number" step="any" min="0" value={f.amount} onChange={(e) => set('amount', e.target.value)} />
            <Err msg={show('amount')} />
          </label>
          <label className="text-sm">Satuan
            <select className="field" aria-label="Satuan hasil" value={f.unit} onChange={(e) => set('unit', e.target.value)}>
              {HARVEST_UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-sm">Catatan hasil panen
          <textarea className="field" rows="2" maxLength={MAX_NOTES} value={f.note} onChange={(e) => set('note', e.target.value)} />
          <Err msg={show('note')} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.finish} onChange={(e) => set('finish', e.target.checked)} /> Panen terakhir (tandai tanaman selesai)
        </label>
        <button type="submit" className="btn text-sm">Catat panen</button>
      </form>

      <div>
        <p className="text-sm font-bold">Riwayat panen</p>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>{report.summary[0]}</p>
        <ul className="mt-2 space-y-2">
          {entries.length === 0 && <li className="text-sm" style={{ color: 'var(--muted)' }}>Belum ada panen tercatat.</li>}
          {entries.map((h) => (
            <li key={h.id} className="flex items-center gap-2 text-sm rounded-xl p-2" style={{ background: 'rgba(127,127,127,.1)' }}>
              <span className="flex-1 min-w-0 break-words">{formatID(h.date)} · {h.amount} {h.unit}{h.quality ? ` · ${h.quality}` : ''}{h.note ? ` · ${h.note}` : ''}</span>
              <button type="button" className="btn-outline text-xs" aria-label={`Hapus panen ${h.date}`} onClick={() => onRemove(h.id)}>Hapus</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
