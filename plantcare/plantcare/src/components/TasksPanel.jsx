import { useState } from 'react';
import { MAX_INTERVAL, MAX_NAME, TASK_PRESETS, UNITS } from '../constants';
import { formatID, taskStatus, today } from '../utils/dateUtils';
import { validateTask } from '../utils/records';
import Err from './Err';

const blankForm = () => ({ preset: TASK_PRESETS[0], custom: '', every: 1, unit: 'bulan', last: today() });

// Jadwal perawatan lain: pemangkasan, penyemprotan hama, dan sebagainya
export default function TasksPanel({ plant, onAdd, onRemove, onDone }) {
  const [f, setF] = useState(blankForm);
  const [tried, setTried] = useState(false);
  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }));
  const name = f.preset === 'Lainnya' ? f.custom : f.preset;
  const task = { name, every: f.every, unit: f.unit, last: f.last };
  const errors = validateTask(task);
  const show = (k) => (tried ? errors[k] : null);
  const tasks = plant.tasks ?? [];

  const submit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length) { setTried(true); return; }
    onAdd({ name: name.trim(), every: Number(f.every), unit: f.unit, last: f.last });
    setF(blankForm());
    setTried(false);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} noValidate className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Jenis perawatan
            <select className="field" value={f.preset} onChange={(e) => set('preset', e.target.value)}>
              {TASK_PRESETS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          {f.preset === 'Lainnya' && (
            <label className="text-sm">Nama perawatan
              <input className="field" maxLength={MAX_NAME} value={f.custom} onChange={(e) => set('custom', e.target.value)} />
              <Err msg={show('name')} />
            </label>
          )}
          <label className="text-sm">Ulangi setiap
            <input className="field" type="number" step="1" min="1" max={MAX_INTERVAL} value={f.every} onChange={(e) => set('every', e.target.value)} />
            <Err msg={show('every')} />
          </label>
          <label className="text-sm">Satuan
            <select className="field" aria-label="Satuan interval" value={f.unit} onChange={(e) => set('unit', e.target.value)}>
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </label>
          <label className="text-sm">Terakhir dilakukan
            <input className="field" type="date" max={today()} value={f.last} onChange={(e) => set('last', e.target.value)} />
            <Err msg={show('last')} />
          </label>
        </div>
        <button type="submit" className="btn text-sm">Tambah jadwal</button>
      </form>

      <ul className="space-y-2">
        {tasks.length === 0 && <li className="text-sm" style={{ color: 'var(--muted)' }}>Belum ada jadwal perawatan lain.</li>}
        {tasks.map((t) => {
          const s = taskStatus(t);
          return (
            <li key={t.id} className="rounded-xl p-2 text-sm space-y-1" style={{ background: 'rgba(127,127,127,.1)' }}>
              <div className="flex justify-between items-center gap-2">
                <span className="font-bold">{t.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${s.cls}`}>{s.label}</span>
              </div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>Setiap {t.every} {t.unit} · berikutnya: {formatID(s.next)}</div>
              <div className="flex gap-2">
                <button type="button" className="btn-outline text-xs" aria-label={`Selesai hari ini: ${t.name}`} onClick={() => onDone(t.id)}>Selesai hari ini</button>
                <button type="button" className="btn-outline text-xs" aria-label={`Hapus jadwal ${t.name}`} onClick={() => onRemove(t.id)}>Hapus</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
