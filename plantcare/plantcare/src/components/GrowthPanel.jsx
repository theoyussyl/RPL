import { useState } from 'react';
import { MAX_NOTES } from '../constants';
import { formatID, today } from '../utils/dateUtils';
import { resizeImage } from '../utils/image';
import { growthSeries, toGrowthEntry, validateGrowth } from '../utils/records';
import { describeGrowth } from '../utils/report';
import Err from './Err';
import GrowthChart from './GrowthChart';

const blankForm = () => ({ date: today(), height: '', leaves: '', note: '', photo: '' });

export default function GrowthPanel({ plant, onAdd, onRemove }) {
  const [f, setF] = useState(blankForm);
  const [tried, setTried] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }));
  const errors = validateGrowth(f);
  const show = (k) => (tried ? errors[k] : null);
  const entries = [...(plant.growth ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  const submit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length) { setTried(true); return; }
    onAdd(toGrowthEntry(f));
    setF(blankForm());
    setTried(false);
  };
  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    try { set('photo', await resizeImage(file, 240, 0.7)); } catch (err) { setPhotoError(err.message || 'Foto tidak bisa dibaca.'); }
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <GrowthChart title="Tinggi tanaman" unit="cm" data={growthSeries(plant, 'height')} />
        <GrowthChart title="Jumlah daun" unit="daun" data={growthSeries(plant, 'leaves')} />
      </div>

      <form onSubmit={submit} noValidate className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          <label className="text-sm">Tanggal pengukuran
            <input className="field" type="date" max={today()} value={f.date} onChange={(e) => set('date', e.target.value)} />
            <Err msg={show('date')} />
          </label>
          <label className="text-sm">Tinggi (cm)
            <input className="field" type="number" step="any" min="0" value={f.height} onChange={(e) => set('height', e.target.value)} />
            <Err msg={show('height')} />
          </label>
          <label className="text-sm">Jumlah daun
            <input className="field" type="number" step="1" min="0" value={f.leaves} onChange={(e) => set('leaves', e.target.value)} />
            <Err msg={show('leaves')} />
          </label>
        </div>
        <label className="block text-sm">Catatan kondisi
          <textarea className="field" rows="2" maxLength={MAX_NOTES} value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="cth: daun menguning di bagian bawah" />
          <Err msg={show('note')} />
        </label>
        <div className="text-sm">Foto perkembangan (opsional)
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {f.photo && <img src={f.photo} alt="Pratinjau foto perkembangan" className="w-14 h-14 rounded-xl object-cover" />}
            <input type="file" accept="image/*" aria-label="Pilih foto perkembangan" onChange={handlePhoto} className="text-xs max-w-full" />
            {f.photo && <button type="button" className="btn-outline text-xs" onClick={() => set('photo', '')}>Hapus foto</button>}
          </div>
          <Err msg={photoError} />
        </div>
        <Err msg={show('form')} />
        <button type="submit" className="btn text-sm">Catat pertumbuhan</button>
      </form>

      <ul className="space-y-2">
        {entries.length === 0 && <li className="text-sm" style={{ color: 'var(--muted)' }}>Belum ada catatan pertumbuhan.</li>}
        {entries.map((g) => (
          <li key={g.id} className="flex items-center gap-2 text-sm rounded-xl p-2" style={{ background: 'rgba(127,127,127,.1)' }}>
            {g.photo && <img src={g.photo} alt={`Foto tanggal ${g.date}`} className="w-12 h-12 rounded-lg object-cover shrink-0" />}
            <span className="flex-1 min-w-0 break-words">{formatID(g.date)} · {describeGrowth(g)}</span>
            <button type="button" className="btn-outline text-xs" aria-label={`Hapus catatan pertumbuhan ${g.date}`} onClick={() => onRemove(g.id)}>Hapus</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
