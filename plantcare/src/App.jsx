import { useState } from 'react';
import AccountPanel from './components/AccountPanel';
import ConfirmDialog from './components/ConfirmDialog';
import Dashboard from './components/Dashboard';
import DataTools from './components/DataTools';
import Header from './components/Header';
import NavTabs from './components/NavTabs';
import PlantCard from './components/PlantCard';
import PlantDetail from './components/PlantDetail';
import PlantForm from './components/PlantForm';
import ReportsView from './components/ReportsView';
import Toast from './components/Toast';
import { LOCATIONS } from './constants';
import useCloudSync from './hooks/useCloudSync';
import useInstallPrompt from './hooks/useInstallPrompt';
import usePlants from './hooks/usePlants';
import useReminders from './hooks/useReminders';
import useTheme from './hooks/useTheme';
import { dashboardStats, recentActivity } from './utils/dashboard';
import { canHarvest } from './utils/plants';
import { filterPlants } from './utils/filter';

const TABS = [['dashboard', '📊 Dashboard'], ['tanaman', '🪴 Tanaman'], ['laporan', '📑 Laporan']];

function dialogProps(confirm, target) {
  if (confirm.type === 'reset') return { title: 'Reset ke data contoh?', message: 'Semua tanaman yang kamu buat akan diganti data contoh.', confirmText: 'Reset' };
  if (confirm.type === 'import') {
    const skipped = confirm.skipped ? ` ${confirm.skipped} entri tidak valid dilewati.` : '';
    return { title: 'Impor data cadangan?', message: `${confirm.plants.length} tanaman akan menggantikan data saat ini.${skipped}`, confirmText: 'Impor' };
  }
  return { title: `Hapus ${target?.name ?? 'tanaman ini'}?`, message: 'Tanaman beserta jadwal dan seluruh catatannya akan dihapus dan tidak bisa dikembalikan.', confirmText: 'Hapus' };
}

// App hanya merangkai tampilan; logika ada di hooks, aturan bisnis di utils, penyimpanan di services.
export default function App() {
  const [theme, setTheme] = useTheme();
  const data = usePlants();
  const { plants, sorted, tick, undoInfo, saveFailed } = data;
  const { alerts, permission, enable } = useReminders(plants, tick);
  const cloud = useCloudSync(plants, data.replaceAll);
  const { canInstall, install } = useInstallPrompt();
  const [tab, setTab] = useState('dashboard');
  const [editing, setEditing] = useState(null); // null = tertutup, {} = tambah, objek tanaman = ubah
  const [detail, setDetail] = useState(null); // { id, tab } atau null
  const [confirm, setConfirm] = useState(null); // { type: 'delete', id } | { type: 'reset' } | { type: 'import', plants, skipped }
  const [notice, setNotice] = useState(null);
  const [query, setQuery] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');

  const visible = filterPlants(sorted, query, onlyDue, location, status);
  const stats = dashboardStats(plants, alerts);
  const activity = recentActivity(plants, 8);
  const target = confirm?.type === 'delete' ? plants.find((p) => p.id === confirm.id) : null;
  const detailPlant = detail ? plants.find((p) => p.id === detail.id) : null;
  const kindOptions = [...new Set(plants.map((p) => p.kind).filter(Boolean))];

  const handleSave = (values) => { if (editing.id) data.update(editing.id, values); else data.add(values); setEditing(null); };
  const handleConfirm = () => {
    if (confirm.type === 'reset') data.reset();
    else if (confirm.type === 'import') data.replaceAll(confirm.plants);
    else data.remove(confirm.id);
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
        <NavTabs tabs={TABS} active={tab} onChange={setTab} />
        {saveFailed && (
          <div role="alert" className="card p-3 text-sm" style={{ border: '2px solid #c0392b' }}>
            ⚠️ Penyimpanan browser penuh atau tidak tersedia, jadi perubahan terbaru belum tersimpan. Hapus foto lama atau ekspor cadangan data di menu Laporan.
          </div>
        )}

        {tab === 'dashboard' && (
          <Dashboard stats={stats} alerts={alerts} activity={activity} permission={permission} onEnable={enable} showHarvest={plants.some(canHarvest)}
            onOpenPlant={(id, t) => setDetail({ id, tab: t })} />
        )}

        {tab === 'tanaman' && (
          <>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h2 className="text-xl font-extrabold">Tanaman Saya ({plants.length})</h2>
              <div className="flex gap-2">
                <button className="btn-outline text-sm" onClick={() => setConfirm({ type: 'reset' })}>Reset data contoh</button>
                <button className="btn" onClick={() => setEditing({})}>+ Tambah Tanaman</button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input className="field max-w-xs" type="search" aria-label="Cari tanaman" placeholder="🔎 Cari nama atau jenis..." value={query} onChange={(e) => setQuery(e.target.value)} />
              <select className="field max-w-xs" aria-label="Filter lokasi" value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="">Semua lokasi</option>
                {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
              </select>
              <select className="field max-w-xs" aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Semua status</option>
                <option value="aktif">Sedang ditanam</option>
                <option value="selesai">Selesai / dipanen</option>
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
                  onWatered={() => data.markDone(p.id, 'lastWater')}
                  onFertilized={() => data.markDone(p.id, 'lastFert')}
                  onTaskDone={(taskId) => data.taskDone(p.id, taskId)}
                  onDetail={() => setDetail({ id: p.id, tab: 'pertumbuhan' })}
                  onEdit={() => setEditing(p)}
                  onDelete={() => setConfirm({ type: 'delete', id: p.id })} />
              ))}
            </div>
          </>
        )}

        {tab === 'laporan' && (
          <>
            <ReportsView plants={plants} />
            <DataTools plants={plants} onImport={handleImport} />
            {cloud.enabled && (
              <AccountPanel user={cloud.user} status={cloud.status} onSignIn={cloud.signIn} onSignUp={cloud.signUp} onSignOut={cloud.signOut} />
            )}
          </>
        )}
      </main>

      {editing && (
        <PlantForm plant={editing.id ? editing : null} kindOptions={kindOptions}
          existingNames={plants.filter((p) => p.id !== editing.id).map((p) => p.name.toLowerCase())}
          onSave={handleSave} onClose={() => setEditing(null)} />
      )}
      {detailPlant && (
        <PlantDetail plant={detailPlant} tab={detail.tab} onTab={(t) => setDetail({ id: detail.id, tab: t })} onClose={() => setDetail(null)} actions={data} />
      )}
      {confirm && <ConfirmDialog {...dialogProps(confirm, target)} onCancel={() => setConfirm(null)} onConfirm={handleConfirm} />}
      {notice
        ? <Toast key={notice} message={notice} actionText="Tutup" onAction={() => setNotice(null)} onClose={() => setNotice(null)} />
        : undoInfo && <Toast key={undoInfo.at} message={undoInfo.message} actionText="Batalkan" onAction={data.undo} onClose={data.dismissUndo} />}
    </div>
  );
}
