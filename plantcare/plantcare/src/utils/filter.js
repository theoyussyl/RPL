import { isDue } from './reminders';

// Pencarian nama/jenis (tidak peka huruf besar/kecil) + filter "perlu dirawat saja" + lokasi + status
export function filterPlants(plants, query = '', onlyDue = false, location = '', status = '') {
  const q = query.trim().toLowerCase();
  return plants.filter((p) => (!q || p.name.toLowerCase().includes(q) || (p.kind ?? '').toLowerCase().includes(q))
    && (!onlyDue || isDue(p))
    && (!location || p.location === location)
    && (!status || (p.status ?? 'aktif') === status));
}
