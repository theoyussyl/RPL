import { useEffect, useState } from 'react';
import { EMOJIS, FERTILIZERS, FERT_UNITS, KIND_SUGGESTIONS, LOCATIONS, MAX_HARVEST_DAYS, MAX_INTERVAL, MAX_NAME, MAX_NOTES, MAX_QUANTITY, UNITS } from '../constants';
import { formatID, today } from '../utils/dateUtils';
import { harvestEstimate } from '../utils/harvest';
import { canHarvest } from '../utils/plants';
import { resizeImage } from '../utils/image';
import { validate } from '../utils/validate';
import Err from './Err';

function UnitSelect({ value, onChange, label, options = UNITS }) {
  return (
    <select className="field" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((u) => <option key={u}>{u}</option>)}
    </select>
  );
}

const blank = (v) => v === undefined || v === null || v === '';

// Dipakai untuk tambah (plant = null) maupun ubah (plant berisi data lama)
export default function PlantForm({ plant, existingNames = [], kindOptions = [], onSave, onClose }) {
  const [f, setF] = useState(() => {
    const init = {
      name: '', emoji: '🌿', kind: '', quantity: 1, plantedOn: '', harvestDays: '', status: 'aktif',
      location: '', notes: '', photo: '', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan',
      lastWater: today(), lastFert: today(), fertilizerType: '', fertilizerAmount: '', fertilizerUnit: 'gram', ...plant,
    };
    init.harvestDays = init.harvestDays ?? '';
    init.fertilizerAmount = init.fertilizerAmount || '';
    init.harvestable = plant ? canHarvest(plant) : false;
    return init;
  });
  const [tried, setTried] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }));
  const errors = validate(f, existingNames);
  const show = (k) => (tried ? errors[k] : null);
  const estimate = f.harvestable ? harvestEstimate({ harvestable: true, plantedOn: f.plantedOn, harvestDays: Number(f.harvestDays) }) : null;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = () => {
    if (Object.keys(errors).length) { setTried(true); return; }
    onSave({
      ...f,
      name: f.name.trim(),
      kind: f.kind.trim(),
      quantity: blank(f.quantity) ? 1 : Number(f.quantity),
      harvestable: Boolean(f.harvestable),
      harvestDays: f.harvestable && !blank(f.harvestDays) ? Number(f.harvestDays) : null,
      fertilizerType: f.fertilizerType.trim(),
      fertilizerAmount: blank(f.fertilizerAmount) ? 0 : Number(f.fertilizerAmount),
      waterEvery: Number(f.waterEvery),
      fertEvery: Number(f.fertEvery),
    });
  };
  const handleSubmit = (e) => { e.preventDefault(); submit(); }; // Enter di kolom mana pun ikut menyimpan

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    try { set('photo', await resizeImage(file)); } catch (err) { setPhotoError(err.message || 'Foto tidak bisa dibaca.'); }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.5)' }}>
      <form onSubmit={handleSubmit} noValidate className="card p-5 w-full max-w-md max-h-full overflow-auto space-y-3" role="dialog" aria-modal="true" aria-label={plant ? 'Ubah tanaman' : 'Tambah tanaman'}>
        <h2 className="text-xl font-extrabold">{plant ? '✏️ Ubah Tanaman' : '🌱 Tambah Tanaman'}</h2>
        <label className="block text-sm">Nama tanaman
          <input className="field" autoFocus maxLength={MAX_NAME} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="cth: Cabai Rawit Pot 1" />
          <Err msg={show('name')} />
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Pilih ikon tanaman">
          {EMOJIS.map((e) => (
            <button key={e} type="button" aria-label={`Ikon ${e}`} aria-pressed={f.emoji === e} onClick={() => set('emoji', e)}
              className="text-2xl rounded-lg px-1" style={{ outline: f.emoji === e ? '3px solid var(--accent)' : 'none' }}>{e}</button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Jenis tanaman
            <input className="field" list="kind-list" maxLength={MAX_NAME} value={f.kind} onChange={(e) => set('kind', e.target.value)} placeholder="cth: Cabai" />
            <datalist id="kind-list">{[...new Set([...kindOptions, ...KIND_SUGGESTIONS])].map((k) => <option key={k} value={k} />)}</datalist>
            <Err msg={show('kind')} />
          </label>
          <label className="text-sm">Jumlah tanaman
            <input className="field" type="number" inputMode="numeric" step="1" min="1" max={MAX_QUANTITY} value={f.quantity} onChange={(e) => set('quantity', e.target.value)} />
            <Err msg={show('quantity')} />
          </label>
          <label className="text-sm">Tanggal tanam
            <input className="field" type="date" max={today()} value={f.plantedOn} onChange={(e) => set('plantedOn', e.target.value)} />
            <Err msg={show('plantedOn')} />
          </label>
          <label className="flex items-center gap-2 text-sm self-end pb-2">
            <input type="checkbox" checked={Boolean(f.harvestable)} onChange={(e) => set('harvestable', e.target.checked)} /> Tanaman ini bisa dipanen
          </label>
        </div>
        {f.harvestable && (
          <div className="space-y-1">
            <label className="block text-sm">Umur panen (hari)
              <input className="field" type="number" inputMode="numeric" step="1" min="1" max={MAX_HARVEST_DAYS} value={f.harvestDays} onChange={(e) => set('harvestDays', e.target.value)} placeholder="cth: 90" />
              <Err msg={show('harvestDays')} />
            </label>
            {estimate && <p className="text-xs" style={{ color: 'var(--muted)' }}>Estimasi panen: {formatID(estimate)}</p>}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Lokasi penanaman
            <select className="field" aria-label="Lokasi tanaman" value={f.location} onChange={(e) => set('location', e.target.value)}>
              <option value="">Tanpa lokasi</option>
              {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          {plant && (
            <label className="text-sm">Status
              <select className="field" aria-label="Status tanaman" value={f.status ?? 'aktif'} onChange={(e) => set('status', e.target.value)}>
                <option value="aktif">Sedang ditanam</option>
                <option value="selesai">Selesai / dipanen</option>
              </select>
            </label>
          )}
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

        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Jenis pupuk bawaan
            <input className="field" list="fert-list" maxLength={MAX_NAME} value={f.fertilizerType} onChange={(e) => set('fertilizerType', e.target.value)} placeholder="cth: NPK" />
            <datalist id="fert-list">{FERTILIZERS.map((k) => <option key={k} value={k} />)}</datalist>
            <Err msg={show('fertilizerType')} />
          </label>
          <div className="grid grid-cols-2 gap-1">
            <label className="text-sm">Jumlah
              <input className="field" type="number" step="any" min="0" value={f.fertilizerAmount} onChange={(e) => set('fertilizerAmount', e.target.value)} />
            </label>
            <label className="text-sm">Satuan <UnitSelect label="Satuan pupuk bawaan" options={FERT_UNITS} value={f.fertilizerUnit} onChange={(v) => set('fertilizerUnit', v)} /></label>
          </div>
          <Err msg={show('fertilizerAmount')} />
        </div>

        <label className="block text-sm">Catatan (opsional)
          <textarea className="field" rows="2" maxLength={MAX_NOTES} value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="cth: Jangan terlalu banyak air" />
          <Err msg={show('notes')} />
        </label>
        <div className="text-sm">Foto (opsional)
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {f.photo && <img src={f.photo} alt="Pratinjau foto" className="w-14 h-14 rounded-xl object-cover" />}
            <input type="file" accept="image/*" aria-label="Pilih foto tanaman" onChange={handlePhoto} className="text-xs max-w-full" />
            {f.photo && <button type="button" className="btn-outline text-xs" onClick={() => set('photo', '')}>Hapus foto</button>}
          </div>
          <Err msg={photoError} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-outline" onClick={onClose}>Batal</button>
          <button type="submit" className="btn">Simpan</button>
        </div>
      </form>
    </div>
  );
}
