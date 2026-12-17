import { isReadyToHarvest } from './harvest';
import { describeGrowth, describeHarvest, describeHistory } from './report';
import { isActive } from './plants';

// Angka untuk kartu dashboard. `alerts` berasal dari buildAlerts.
export function dashboardStats(plants, alerts) {
  const active = plants.filter(isActive);
  return {
    total: plants.length,
    totalQuantity: plants.reduce((sum, p) => sum + (p.quantity ?? 1), 0),
    active: active.length,
    careToday: alerts.filter((a) => a.type !== 'harvest').length,
    ready: active.filter(isReadyToHarvest),
  };
}

// Aktivitas terbaru dari seluruh tanaman (perawatan, pertumbuhan, panen), terbaru di atas
export function recentActivity(plants, limit = 8) {
  const items = [];
  plants.forEach((p) => {
    (p.history ?? []).forEach((h, i) => items.push({ key: `${p.id}-h-${i}`, date: h.date, order: i, plantName: p.name, text: describeHistory(h) }));
    (p.growth ?? []).forEach((g) => items.push({ key: `${p.id}-g-${g.id}`, date: g.date, order: 0, plantName: p.name, text: `Pertumbuhan: ${describeGrowth(g)}` }));
    (p.harvests ?? []).forEach((h) => items.push({ key: `${p.id}-p-${h.id}`, date: h.date, order: 0, plantName: p.name, text: describeHarvest(h) }));
  });
  return items.sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order).slice(0, limit);
}
