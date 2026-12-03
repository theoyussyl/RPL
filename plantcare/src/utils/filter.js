import { isDue } from './reminders';

// Pencarian nama (tidak peka huruf besar/kecil) + filter "perlu dirawat saja"
export function filterPlants(plants, query = '', onlyDue = false) {
  const q = query.trim().toLowerCase();
  return plants.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!onlyDue || isDue(p)));
}
