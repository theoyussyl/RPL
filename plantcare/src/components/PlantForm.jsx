import { useEffect, useState } from 'react';
import { EMOJIS, MAX_INTERVAL, MAX_NAME, UNITS } from '../constants';
import { today } from '../utils/dateUtils';
import { validate } from '../utils/validate';

function Err({ msg }) {
  return msg ? <span className="block text-xs text-red-500 mt-0.5" role="alert">{msg}</span> : null;
}

function UnitSelect({ value, onChange, label }) {
  return (
    <select className="field" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {UNITS.map((u) => <option key={u}>{u}</option>)}
    </select>
  );
}

// Dipakai untuk tambah (plant = null) maupun ubah (plant berisi data lama)
export default function PlantForm({ plant, existingNames = [], onSave, onClose }) {
  const [f, setF] = useState(plant ?? {
    name: '', emoji: '🌿', waterEvery: 3, waterUnit: 'hari',
    fertEvery: 1, fertUnit: 'bulan', lastWater: today(), lastFert: today(),
  });
  const [tried, setTried] = useState(false);
  const set = (k, v) => setF({ ...f, [k]: v });
  const errors = validate(f, existingNames);
  const show = (k) => (tried ? errors[k] : null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = () => {
    if (Object.keys(errors).length) { setTried(true); return; }
    onSave({ ...f, name: f.name.trim(), waterEvery: Number(f.waterEvery), fertEvery: Number(f.fertEvery) });
  };

  const handleSubmit = (e) => { e.preventDefault(); submit(); }; // Enter di kolom mana pun ikut menyimpan

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.5)' }}>
      <form onSubmit={handleSubmit} noValidate className="card p-5 w-full max-w-md max-h-full overflow-auto space-y-3" role="dialog" aria-modal="true" aria-label={plant ? 'Ubah tanaman' : 'Tambah tanaman'}>
        <h2 className="text-xl font-extrabold">{plant ? '✏️ Ubah Tanaman' : '🌱 Tambah Tanaman'}</h2>
        <label className="block text-sm">Nama tanaman
          <input className="field" autoFocus maxLength={MAX_NAME} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="cth: Lidah Buaya" />
          <Err msg={show('name')} />
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Pilih ikon tanaman">
          {EMOJIS.map((e) => (
            <button key={e} type="button" aria-label={`Ikon ${e}`} aria-pressed={f.emoji === e} onClick={() => set('emoji', e)}
              className="text-2xl rounded-lg px-1" style={{ outline: f.emoji === e ? '3px solid var(--accent)' : 'none' }}>{e}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">💧 Siram setiap
            <input className="field" type="number" inputMode="numeric" step="1" min="1" max={MAX_INTERVAL} value={f.waterEvery} onChange={(e) => set('waterEvery', e.target.value)} />
            <Err msg={show('waterEvery')} />
          </label>
          <label className="text-sm">Satuan <UnitSelect label="Satuan interval siram" value={f.waterUnit} onChange={(v) => set('waterUnit', v)} /></label>
          <label className="text-sm">🧪 Pupuk setiap
            <input className="field" type="number" inputMode="numeric" step="1" min="1" max={MAX_INTERVAL} value={f.fertEvery} onChange={(e) => set('fertEvery', e.target.value)} />
            <Err msg={show('fertEvery')} />
          </label>
          <label className="text-sm">Satuan <UnitSelect label="Satuan interval pupuk" value={f.fertUnit} onChange={(v) => set('fertUnit', v)} /></label>
          <label className="text-sm">Terakhir disiram
            <input className="field" type="date" max={today()} value={f.lastWater} onChange={(e) => set('lastWater', e.target.value)} />
            <Err msg={show('lastWater')} />
          </label>
          <label className="text-sm">Terakhir dipupuk
            <input className="field" type="date" max={today()} value={f.lastFert} onChange={(e) => set('lastFert', e.target.value)} />
            <Err msg={show('lastFert')} />
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-outline" onClick={onClose}>Batal</button>
          <button type="submit" className="btn">Simpan</button>
        </div>
      </form>
    </div>
  );
}
