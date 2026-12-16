import { useEffect, useMemo, useState } from 'react';
import { seedPlants } from '../data/seed';
import * as store from '../services/storage';
import { today } from '../utils/dateUtils';
import { addToList, markCareDone, normalizePlant, removeFromList, updateInList } from '../utils/plants';
import { sortByUrgency } from '../utils/reminders';

// Semua state dan operasi data tanaman (CRUD, tandai selesai + riwayat, batalkan, ganti semua) ada di sini.
// State React adalah sumber data; storage hanya tempat menyimpan.
export default function usePlants() {
  const [plants, setPlants] = useState(store.getPlants);
  const [tick, setTick] = useState(0); // berdetak tiap menit agar status/tanggal ikut diperbarui
  const [undoInfo, setUndoInfo] = useState(null);

  useEffect(() => { store.savePlants(plants); }, [plants]);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 60000); return () => clearInterval(t); }, []);
  // Sinkron antar tab: bila tab lain mengubah data, muat ulang di sini
  useEffect(() => {
    const onStorage = (e) => { if (e.key === null || e.key === store.PLANTS_KEY) setPlants(store.getPlants()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const sorted = useMemo(() => sortByUrgency(plants), [plants, tick]);

  const markDone = (id, field) => {
    const p = plants.find((x) => x.id === id);
    if (!p) return;
    const date = today();
    setUndoInfo({ id, field, prev: p[field], prevHistory: p.history ?? [], name: p.name, at: Date.now() });
    setPlants((l) => markCareDone(l, id, field, date));
  };
  const undo = () => {
    if (!undoInfo) return;
    const { id, field, prev, prevHistory } = undoInfo;
    setPlants((l) => updateInList(l, id, { [field]: prev, history: prevHistory }));
    setUndoInfo(null);
  };

  return {
    plants, sorted, tick, undoInfo,
    add: (data) => setPlants((l) => addToList(l, data)),
    update: (id, data) => setPlants((l) => updateInList(l, id, data)),
    remove: (id) => setPlants((l) => removeFromList(l, id)),
    reset: () => setPlants(seedPlants()),
    replaceAll: (list) => setPlants(list.map(normalizePlant)),
    markDone, undo, dismissUndo: () => setUndoInfo(null),
  };
}
