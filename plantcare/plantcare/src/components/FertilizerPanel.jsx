import { useState } from 'react';
import { FERTILIZERS, FERT_UNITS, MAX_NAME } from '../constants';
import { formatID, today } from '../utils/dateUtils';
import { validateFertLog } from '../utils/records';
import { buildReport } from '../utils/report';
import Err from './Err';

// Riwayat dan pencatatan pemupukan: jenis pupuk, jumlah, dan tanggal
export default function FertilizerPanel({ plant, onLog }) {
  const [f, setF] = useState(() => ({ date: today(), fertilizer: plant.fertilizerType || '', amount: plant.fertilizerAmount > 0 ? String(plant.fertilizerAmount) : '', unit: plant.fertilizerUnit || 'gram' }));
  const [tried, setTried] = useState(false);
  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }));
  const errors = validateFertLog(f);
  const show = (k) => (tried ? errors[k] : null);
  const report = buildReport([plant], 'pupuk');

  const submit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length) { setTried(true); return; }
    onLog({ date: f.date, fertilizer: f.fertilizer.trim(), amount: f.amount === '' ? 0 : Number(f.amount), unit: f.unit });
    setTried(false);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} noValidate className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Jenis pupuk
            <input className="field" list="fert-log-list" maxLength={MAX_NAME} value={f.fertilizer} onChange={(e) => set('fertilizer', e.target.value)} />
            <datalist id="fert-log-list">{FERTILIZERS.map((k) => <option key={k} value={k} />)}</datalist>
            <Err msg={show('fertilizer')} />
          </label>
          <label className="text-sm">Tanggal pemupukan
            <input className="field" type="date" max={today()} value={f.date} onChange={(e) => set('date', e.target.value)} />
            <Err msg={show('date')} />
          </label>
          <label className="text-sm">Jumlah pupuk
            <input className="field" type="number" step="any" min="0" value={f.amount} onChange={(e) => set('amount', e.target.value)} />
            <Err msg={show('amount')} />
          </label>
          <label className="text-sm">Satuan
            <select className="field" aria-label="Satuan pupuk" value={f.unit} onChange={(e) => set('unit', e.target.value)}>
              {FERT_UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </label>
        </div>
        <button type="submit" className="btn text-sm">Catat pemupukan</button>
      </form>

      <div>
        <p className="text-sm font-bold">Riwayat penggunaan pupuk</p>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>{report.summary[0]}</p>
        <ul className="mt-2 space-y-1 text-sm">
          {report.rows.length === 0 && <li style={{ color: 'var(--muted)' }}>Belum ada pemupukan tercatat.</li>}
          {report.rows.map((r, i) => <li key={`${r[0]}-${i}`}>{r[0]} · {r[2]} · {r[3]}</li>)}
        </ul>
        <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>Jadwal berikutnya mengikuti tanggal pemupukan terakhir ({formatID(plant.lastFert)}).</p>
      </div>
    </div>
  );
}
