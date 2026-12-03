import { getStatus } from './dateUtils';

// Fungsi murni: daftar pengingat untuk tanaman yang jatuh tempo atau terlambat
export function buildAlerts(plants) {
  const list = [];
  plants.forEach((p) => {
    const w = getStatus(p, 'water');
    const f = getStatus(p, 'fert');
    if (w.diff <= 0) list.push({ key: `${p.id}-w`, type: 'water', text: `${p.emoji} ${p.name} perlu disiram ${w.diff < 0 ? `(terlambat ${-w.diff} hari)` : 'hari ini'}` });
    if (f.diff <= 0) list.push({ key: `${p.id}-f`, type: 'fert', text: `${p.emoji} ${p.name} perlu dipupuk ${f.diff < 0 ? `(terlambat ${-f.diff} hari)` : 'hari ini'}` });
  });
  return list;
}

const urgency = (p) => Math.min(getStatus(p, 'water').diff, getStatus(p, 'fert').diff);

// Tanaman yang perlu dirawat (siram atau pupuk) hari ini atau sudah terlambat
export const isDue = (p) => urgency(p) <= 0;

// Tanaman paling mendesak berada paling atas
export const sortByUrgency = (plants) => [...plants].sort((a, b) => urgency(a) - urgency(b));
