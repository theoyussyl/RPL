import { useEffect } from 'react';
import FertilizerPanel from './FertilizerPanel';
import GrowthPanel from './GrowthPanel';
import HarvestPanel from './HarvestPanel';
import { canHarvest } from '../utils/plants';
import TasksPanel from './TasksPanel';

const TABS = [['pertumbuhan', 'Pertumbuhan'], ['pupuk', 'Pupuk'], ['panen', 'Panen'], ['jadwal', 'Jadwal lain']];

// Jendela detail satu tanaman: pertumbuhan, pupuk, panen, dan jadwal perawatan lain
export default function PlantDetail({ plant, tab, onTab, onClose, actions }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const id = plant.id;
  // Tab Panen hanya untuk tanaman yang bisa dipanen
  const tabs = canHarvest(plant) ? TABS : TABS.filter(([key]) => key !== 'panen');
  const current = tabs.some(([key]) => key === tab) ? tab : 'pertumbuhan';
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.5)' }}>
      <div className="card p-5 w-full max-w-lg max-h-full overflow-auto space-y-3" role="dialog" aria-modal="true" aria-label={`Detail ${plant.name}`}>
        <div className="flex justify-between items-start gap-2">
          <h2 className="text-xl font-extrabold break-words min-w-0">{plant.emoji} {plant.name}</h2>
          <button type="button" className="btn-outline text-sm" onClick={onClose}>Tutup</button>
        </div>
        <div role="tablist" aria-label="Bagian detail" className="flex gap-2 overflow-x-auto">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={current === key} onClick={() => onTab(key)}
              className="px-3 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap"
              style={{ background: current === key ? 'var(--accent)' : 'rgba(127,127,127,.15)', color: current === key ? '#fff' : 'var(--ink)' }}>{label}</button>
          ))}
        </div>
        {current === 'pertumbuhan' && <GrowthPanel plant={plant} onAdd={(e) => actions.addGrowth(id, e)} onRemove={(eid) => actions.removeGrowth(id, eid)} />}
        {current === 'pupuk' && <FertilizerPanel plant={plant} onLog={(e) => actions.logFertilizer(id, e)} />}
        {current === 'panen' && <HarvestPanel plant={plant} onAdd={(e, finish) => actions.addHarvest(id, e, finish)} onRemove={(eid) => actions.removeHarvest(id, eid)} />}
        {current === 'jadwal' && <TasksPanel plant={plant} onAdd={(t) => actions.addTask(id, t)} onRemove={(tid) => actions.removeTask(id, tid)} onDone={(tid) => actions.taskDone(id, tid)} />}
      </div>
    </div>
  );
}
