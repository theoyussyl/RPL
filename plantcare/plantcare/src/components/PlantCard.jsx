import { formatID, getStatus, taskStatus } from '../utils/dateUtils';
import { harvestEstimate, isReadyToHarvest } from '../utils/harvest';
import { isActive } from '../utils/plants';

const TINTS = ['#e3f4dc', '#fde7ef', '#fff3cf', '#e4f0fb', '#efe6f8'];

function CareRow({ icon, title, status, every, unit, doneText, onDone }) {
  return (
    <div className="rounded-xl p-2 mt-2" style={{ background: 'rgba(127,127,127,.1)' }}>
      <div className="flex justify-between items-center gap-2 text-sm">
        <b>{icon} {title}</b>
        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${status.cls}`}>{status.label}</span>
      </div>
      <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
        Setiap {every} {unit} · berikutnya: {formatID(status.next)}
      </div>
      <button className="btn-outline mt-2 text-sm w-full" onClick={onDone}>{doneText}</button>
    </div>
  );
}

export default function PlantCard({ plant, onWatered, onFertilized, onTaskDone, onEdit, onDelete, onDetail }) {
  const history = plant.history ?? [];
  const active = isActive(plant);
  const estimate = harvestEstimate(plant);
  const info = [plant.kind, plant.quantity > 1 && `${plant.quantity} tanaman`, plant.plantedOn && `ditanam ${formatID(plant.plantedOn)}`].filter(Boolean).join(' · ');

  return (
    <div className="card overflow-hidden">
      <div className="p-3 flex items-center gap-3" style={{ background: TINTS[plant.id % TINTS.length], color: '#1f2d22' }}>
        {plant.photo
          ? <img src={plant.photo} alt={`Foto ${plant.name}`} className="w-12 h-12 rounded-full object-cover shrink-0" />
          : <span className="text-4xl shrink-0">{plant.emoji}</span>}
        <div className="flex-1 min-w-0">
          <b className="text-lg break-words">{plant.name}</b>
          {plant.location && <div className="text-xs opacity-80">📍 {plant.location}</div>}
        </div>
      </div>
      <div className="p-3">
        {info && <p className="text-xs" style={{ color: 'var(--muted)' }}>{info}</p>}
        <div className="flex flex-wrap gap-1 mt-1">
          {!active && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-gray-200 text-gray-800">✅ Selesai</span>}
          {isReadyToHarvest(plant) && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">🧺 Siap panen!</span>}
          {active && estimate && !isReadyToHarvest(plant) && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">Panen ±{formatID(estimate)}</span>}
        </div>
        {plant.notes && <p className="text-sm italic mt-1" style={{ color: 'var(--muted)' }}>“{plant.notes}”</p>}
        {active && (
          <>
            <CareRow icon="💧" title="Air" status={getStatus(plant, 'water')} every={plant.waterEvery} unit={plant.waterUnit} doneText="Sudah disiram" onDone={onWatered} />
            <CareRow icon="🧪" title="Pupuk" status={getStatus(plant, 'fert')} every={plant.fertEvery} unit={plant.fertUnit} doneText="Sudah dipupuk" onDone={onFertilized} />
            {(plant.tasks ?? []).map((t) => (
              <CareRow key={t.id} icon="🛠️" title={t.name} status={taskStatus(t)} every={t.every} unit={t.unit} doneText="Selesai" onDone={() => onTaskDone(t.id)} />
            ))}
          </>
        )}
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-bold">🕘 Riwayat perawatan</summary>
          {history.length === 0
            ? <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>Belum ada riwayat.</p>
            : (
              <ul className="mt-1 space-y-0.5 text-xs">
                {history.slice(0, 5).map((h, i) => (
                  <li key={`${h.date}-${h.type}-${i}`}>{h.type === 'water' ? '💧 Disiram' : h.type === 'fert' ? '🧪 Dipupuk' : `🛠️ ${h.label || 'Perawatan'}`} · {formatID(h.date)}</li>
                ))}
              </ul>
            )}
        </details>
        <div className="flex gap-2 mt-3">
          <button className="btn-outline text-sm flex-1" onClick={onDetail}>📋 Detail</button>
          <button className="btn-outline text-sm flex-1" onClick={onEdit}>✏️ Ubah</button>
          <button className="btn-outline text-sm flex-1" style={{ borderColor: '#c0392b', color: '#c0392b' }} onClick={onDelete}>🗑️ Hapus</button>
        </div>
      </div>
    </div>
  );
}
