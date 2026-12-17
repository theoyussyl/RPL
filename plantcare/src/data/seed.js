import { daysAgo } from '../utils/dateUtils';
import { normalizePlant } from '../utils/plants';

// Data contoh agar halaman tidak kosong saat pertama kali dibuka (mis. oleh dosen)
export const seedPlants = () => [
  { id: 1, name: 'Monstera', emoji: '🌿', kind: 'Tanaman hias', location: 'Ruang tamu', notes: 'Taruh dekat jendela, hindari sinar langsung.', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: daysAgo(4), lastFert: daysAgo(10) },
  { id: 2, name: 'Kaktus Mini', emoji: '🌵', kind: 'Kaktus', location: 'Kamar', waterEvery: 2, waterUnit: 'bulan', fertEvery: 6, fertUnit: 'bulan', lastWater: daysAgo(20), lastFert: daysAgo(60) },
  {
    id: 3, name: 'Mawar Merah', emoji: '🌹', kind: 'Bunga', location: 'Teras', quantity: 3, plantedOn: daysAgo(200),
    waterEvery: 2, waterUnit: 'hari', fertEvery: 2, fertUnit: 'bulan', lastWater: daysAgo(1), lastFert: daysAgo(70),
    tasks: [{ id: 1, name: 'Pemangkasan', every: 1, unit: 'bulan', last: daysAgo(40) }],
  },
  {
    id: 4, name: 'Bunga Matahari', emoji: '🌻', kind: 'Bunga', location: 'Kebun', quantity: 12, harvestable: true, plantedOn: daysAgo(60), harvestDays: 55,
    waterEvery: 1, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: daysAgo(0), lastFert: daysAgo(5),
    fertilizerType: 'NPK', fertilizerAmount: 5, fertilizerUnit: 'gram',
    history: [{ type: 'water', date: daysAgo(0) }, { type: 'fert', date: daysAgo(5), fertilizer: 'NPK', amount: 5, unit: 'gram' }],
    growth: [
      { id: 1, date: daysAgo(40), height: 20, leaves: 6, note: 'Tunas tumbuh sehat' },
      { id: 2, date: daysAgo(20), height: 55, leaves: 10, note: '' },
      { id: 3, date: daysAgo(5), height: 110, leaves: 16, note: 'Mulai berbunga' },
    ],
    harvests: [{ id: 1, date: daysAgo(3), amount: 2, unit: 'kg', quality: 'Baik', note: 'Panen pertama (biji)' }],
  },
  {
    id: 5, name: 'Bonsai Beringin', emoji: '🌳', kind: 'Tanaman hias', location: 'Balkon', waterEvery: 5, waterUnit: 'hari', fertEvery: 1, fertUnit: 'tahun', lastWater: daysAgo(2), lastFert: daysAgo(100),
    tasks: [{ id: 1, name: 'Pemangkasan', every: 3, unit: 'bulan', last: daysAgo(30) }],
  },
].map(normalizePlant);
