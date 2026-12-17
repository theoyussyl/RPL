import { getStatus, taskStatus } from './dateUtils';
import { isReadyToHarvest } from './harvest';
import { isActive } from './plants';

const when = (diff) => (diff < 0 ? `(terlambat ${-diff} hari)` : 'hari ini');

// Fungsi murni: daftar pengingat (siram, pupuk, perawatan lain, siap panen). Tanaman yang sudah selesai dilewati.
export function buildAlerts(plants) {
  const list = [];
  plants.forEach((p) => {
    if (!isActive(p)) return;
    const w = getStatus(p, 'water');
    const f = getStatus(p, 'fert');
    if (w.diff <= 0) list.push({ key: `${p.id}-w`, type: 'water', text: `${p.emoji} ${p.name} perlu disiram ${when(w.diff)}` });
    if (f.diff <= 0) list.push({ key: `${p.id}-f`, type: 'fert', text: `${p.emoji} ${p.name} perlu dipupuk ${when(f.diff)}` });
    (p.tasks ?? []).forEach((t) => {
      const s = taskStatus(t);
      if (s.diff <= 0) list.push({ key: `${p.id}-t-${t.id}`, type: 'task', text: `${p.emoji} ${p.name}: ${t.name} perlu dilakukan ${when(s.diff)}` });
    });
    if (isReadyToHarvest(p)) list.push({ key: `${p.id}-h`, type: 'harvest', text: `${p.emoji} ${p.name} sudah siap dipanen` });
  });
  return list;
}

// Selisih hari terkecil dari semua jadwal (siram, pupuk, perawatan lain). Tanaman selesai paling akhir.
const urgency = (p) => (isActive(p)
  ? Math.min(getStatus(p, 'water').diff, getStatus(p, 'fert').diff, ...(p.tasks ?? []).map((t) => taskStatus(t).diff))
  : 9999);

// Tanaman yang perlu dirawat hari ini atau sudah terlambat
export const isDue = (p) => urgency(p) <= 0;

// Tanaman paling mendesak berada paling atas
export const sortByUrgency = (plants) => [...plants].sort((a, b) => urgency(a) - urgency(b));
