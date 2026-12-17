import { useEffect, useState } from 'react';
import { seedPlants } from '../data/seed';
import * as store from '../services/storage';
import { today } from '../utils/dateUtils';
import { addToList, markCareDone, normalizePlant, removeFromList, updateInList } from '../utils/plants';
import { addGrowth, addHarvest, addTask, logFertilizer, markTaskDone, removeGrowth, removeHarvest, removeTask } from '../utils/records';
import { sortByUrgency } from '../utils/reminders';

// Semua state dan operasi data tanaman ada di sini: CRUD, tandai selesai + riwayat, batalkan,
// pertumbuhan, pupuk, panen, dan jadwal perawatan lain.
// State React adalah sumber data; storage hanya tempat menyimpan.
export default function usePlants() {
  const [plants, setPlants] = useState(store.getPlants);
  const [tick, setTick] = useState(0); // berdetak tiap menit agar status/tanggal ikut diperbarui
  const [undoInfo, setUndoInfo] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => { setSaveFailed(!store.savePlants(plants)); }, [plants]);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 60000); return () => clearInterval(t); }, []);
  // Sinkron antar tab: bila tab lain mengubah data, muat ulang di sini
  useEffect(() => {
    const onStorage = (e) => { if (e.key === null || e.key === store.PLANTS_KEY) setPlants(store.getPlants()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Dihitung ulang setiap render (murah untuk puluhan tanaman), sehingga urutan ikut berubah saat `tick` berdetak
  // tiap menit atau hari berganti. Hasilnya bergantung pada tanggal hari ini, bukan hanya pada `plants`.
  const sorted = sortByUrgency(plants);

  // Menyimpan keadaan sebelum aksi agar bisa dibatalkan (Batalkan)
  const withUndo = (id, message, apply) => {
    const p = plants.find((x) => x.id === id);
    if (!p) return;
    setUndoInfo({ id, prevPlant: p, message: message(p), at: Date.now() });
    setPlants(apply);
  };
  const change = (fn) => (...args) => setPlants((l) => fn(l, ...args));

  const markDone = (id, field) => withUndo(id,
    (p) => `${p.name} ${field === 'lastWater' ? 'sudah disiram' : 'sudah dipupuk'} hari ini`,
    (l) => markCareDone(l, id, field, today()));
  const taskDone = (id, taskId) => withUndo(id,
    (p) => `${p.name}: ${(p.tasks ?? []).find((t) => t.id === taskId)?.name ?? 'perawatan'} selesai hari ini`,
    (l) => markTaskDone(l, id, taskId, today()));
  const undo = () => {
    if (!undoInfo) return;
    const { id, prevPlant } = undoInfo;
    setPlants((l) => l.map((p) => (p.id === id ? prevPlant : p)));
    setUndoInfo(null);
  };

  return {
    plants, sorted, tick, undoInfo, saveFailed,
    add: change(addToList),
    update: change(updateInList),
    remove: change(removeFromList),
    reset: () => setPlants(seedPlants()),
    replaceAll: (list) => setPlants(list.map(normalizePlant)),
    markDone, taskDone, undo, dismissUndo: () => setUndoInfo(null),
    addTask: change(addTask), removeTask: change(removeTask),
    addGrowth: change(addGrowth), removeGrowth: change(removeGrowth),
    logFertilizer: change(logFertilizer),
    addHarvest: change(addHarvest), removeHarvest: change(removeHarvest),
  };
}
