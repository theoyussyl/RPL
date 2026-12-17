import { formatID } from '../utils/dateUtils';
import { harvestEstimate } from '../utils/harvest';
import ReminderList from './ReminderList';

function Stat({ icon, value, label, hint }) {
  return (
    <div className="card p-3 text-center">
      <div className="text-2xl font-extrabold">{icon} {value}</div>
      <div className="text-sm font-bold">{label}</div>
      {hint && <div className="text-xs" style={{ color: 'var(--muted)' }}>{hint}</div>}
    </div>
  );
}

// Halaman ringkasan: angka penting, jadwal hari ini, tanaman siap panen, dan aktivitas terbaru
export default function Dashboard({ stats, alerts, activity, permission, onEnable, onOpenPlant, showHarvest = true }) {
  const schedule = alerts.filter((a) => a.type !== 'harvest');
  return (
    <div className="space-y-4">
      <div className={`grid grid-cols-2 ${showHarvest ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-2`}>
        <Stat icon="🪴" value={stats.total} label="Total tanaman" hint={`${stats.totalQuantity} batang/individu`} />
        <Stat icon="🌱" value={stats.active} label="Sedang ditanam" />
        <Stat icon="📅" value={stats.careToday} label="Perawatan hari ini" />
        {showHarvest && <Stat icon="🧺" value={stats.ready.length} label="Siap panen" />}
      </div>

      <ReminderList title="Jadwal perawatan hari ini" alerts={schedule} permission={permission} onEnable={onEnable} />

      {showHarvest && (
      <div className="card p-4">
        <h2 className="font-extrabold">🧺 Tanaman siap panen ({stats.ready.length})</h2>
        {stats.ready.length === 0 ? (
          <p className="text-sm mt-2" style={{ color: 'var(--muted)' }}>Belum ada tanaman yang siap dipanen. Isi tanggal tanam dan estimasi panen pada tanaman.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {stats.ready.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between items-center gap-2 text-sm">
                <span>{p.emoji} {p.name} (estimasi panen {formatID(harvestEstimate(p))})</span>
                <button className="btn-outline text-xs" onClick={() => onOpenPlant(p.id, 'panen')}>Catat panen</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      )}

      <div className="card p-4">
        <h2 className="font-extrabold">🕘 Aktivitas terbaru</h2>
        {activity.length === 0 ? (
          <p className="text-sm mt-2" style={{ color: 'var(--muted)' }}>Belum ada aktivitas. Catat perawatan, pertumbuhan, atau panen.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {activity.map((a) => <li key={a.key}>{formatID(a.date)} · {a.plantName}: {a.text}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
