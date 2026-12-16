import { useState } from 'react';
import AccountPanel from './components/AccountPanel';
import ConfirmDialog from './components/ConfirmDialog';
import DataTools from './components/DataTools';
import Header from './components/Header';
import PlantCard from './components/PlantCard';
import PlantForm from './components/PlantForm';
import ReminderList from './components/ReminderList';
import Toast from './components/Toast';
import { LOCATIONS } from './constants';
import useCloudSync from './hooks/useCloudSync';
import useInstallPrompt from './hooks/useInstallPrompt';
import usePlants from './hooks/usePlants';
import useReminders from './hooks/useReminders';
import useTheme from './hooks/useTheme';
import { filterPlants } from './utils/filter';

function dialogProps(confirm, target) {
  if (confirm.type === 'reset') return { title: 'Reset ke data contoh?', message: 'Semua tanaman yang kamu buat akan diganti data contoh.', confirmText: 'Reset' };
  if (confirm.type === 'import') {
    const skipped = confirm.skipped ? ` ${confirm.skipped} entri tidak valid dilewati.` : '';
    return { title: 'Impor data cadangan?', message: `${confirm.plants.length} tanaman akan menggantikan data saat ini.${skipped}`, confirmText: 'Impor' };
  }
  return { title: `Hapus ${target?.name ?? 'tanaman ini'}?`, message: 'Tanaman beserta jadwalnya akan dihapus dan tidak bisa dikembalikan.', confirmText: 'Hapus' };
}

// App hanya merangkai tampilan; logika ada di hooks, aturan bisnis di utils, penyimpanan di services.
export default function App() {
  const [theme, setTheme] = useTheme();
  const { plants, sorted, tick, undoInfo, add, update, remove, reset, replaceAll, markDone, undo, dismissUndo } = usePlants();
  const { alerts, permission, enable } = useReminders(plants, tick);
  const cloud = useCloudSync(plants, replaceAll);
  const { canInstall, install } = useInstallPrompt();
  const [editing, setEditing] = useState(null); // null = tertutup, {} = tambah, objek tanaman = ubah
  const [confirm, setConfirm] = useState(null); // { type: 'delete', id } | { type: 'reset' } | { type: 'import', plants, skipped }
  const [notice, setNotice] = useState(null);
  const [query, setQuery] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [location, setLocation] = useState('');

  const visible = filterPlants(sorted, query, onlyDue, location);
  const waterDue = alerts.filter((a) => a.type === 'water').length;
  const fertDue = alerts.filter((a) => a.type === 'fert').length;
  const target = confirm?.type === 'delete' ? plants.find((p) => p.id === confirm.id) : null;

  const handleSave = (data) => { if (editing.id) update(editing.id, data); else add(data); setEditing(null); };
  const handleConfirm = () => {
    if (confirm.type === 'reset') reset();
    else if (confirm.type === 'import') replaceAll(confirm.plants);
    else remove(confirm.id);
    setConfirm(null);
  };
  const handleImport = (result) => {
    if (result.error) setNotice(result.error);
    else setConfirm({ type: 'import', plants: result.plants, skipped: result.skipped });
  };

  return (
    <div>
      <Header theme={theme} onThemeChange={setTheme} onInstall={canInstall ? install : undefined} />

      <main className="max-w-5xl mx-auto px-4 -mt-4 pb-10 space-y-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          {[['🪴', plants.length, 'Tanaman'], ['💧', waterDue, 'Perlu disiram'], ['🧪', fertDue, 'Perlu dipupuk']].map(([icon, n, label]) => (
            <div key={label} className="card p-2">
              <div className="text-xl font-extrabold">{icon} {n}</div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>{label}</div>
            </div>
          ))}
        </div>

        <ReminderList alerts={alerts} permission={permission} onEnable={enable} />

        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="text-xl font-extrabold">Tanaman Saya ({plants.length})</h2>
          <div className="flex gap-2">
            <button className="btn-outline text-sm" onClick={() => setConfirm({ type: 'reset' })}>Reset data contoh</button>
            <button className="btn" onClick={() => setEditing({})}>+ Tambah Tanaman</button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input className="field max-w-xs" type="search" aria-label="Cari tanaman" placeholder="🔎 Cari tanaman..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <select className="field max-w-xs" aria-label="Filter lokasi" value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">Semua lokasi</option>
            {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyDue} onChange={(e) => setOnlyDue(e.target.checked)} /> Perlu dirawat saja
          </label>
        </div>

        {plants.length === 0 && <div className="card p-8 text-center">🌱 Belum ada tanaman. Klik “Tambah Tanaman” untuk mulai.</div>}
        {plants.length > 0 && visible.length === 0 && <div className="card p-8 text-center">Tidak ada tanaman yang cocok dengan pencarian.</div>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <PlantCard key={p.id} plant={p}
              onWatered={() => markDone(p.id, 'lastWater')}
              onFertilized={() => markDone(p.id, 'lastFert')}
              onEdit={() => setEditing(p)}
              onDelete={() => setConfirm({ type: 'delete', id: p.id })} />
          ))}
        </div>

        <DataTools plants={plants} onImport={handleImport} />
        {cloud.enabled && (
          <AccountPanel user={cloud.user} status={cloud.status} onSignIn={cloud.signIn} onSignUp={cloud.signUp} onSignOut={cloud.signOut} />
        )}
      </main>

      {editing && (
        <PlantForm plant={editing.id ? editing : null}
          existingNames={plants.filter((p) => p.id !== editing.id).map((p) => p.name.toLowerCase())}
          onSave={handleSave} onClose={() => setEditing(null)} />
      )}
      {confirm && <ConfirmDialog {...dialogProps(confirm, target)} onCancel={() => setConfirm(null)} onConfirm={handleConfirm} />}
      {notice
        ? <Toast key={notice} message={notice} actionText="Tutup" onAction={() => setNotice(null)} onClose={() => setNotice(null)} />
        : undoInfo && (
          <Toast key={undoInfo.at} message={`${undoInfo.name} ${undoInfo.field === 'lastWater' ? 'sudah disiram' : 'sudah dipupuk'} hari ini`}
            actionText="Batalkan" onAction={undo} onClose={dismissUndo} />
        )}
    </div>
  );
}
