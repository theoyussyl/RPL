// Menu utama: Dashboard / Tanaman / Laporan
export default function NavTabs({ tabs, active, onChange }) {
  return (
    <div role="tablist" aria-label="Menu utama" className="flex gap-2 overflow-x-auto">
      {tabs.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={active === id} onClick={() => onChange(id)}
          className="px-4 py-2 rounded-xl font-bold whitespace-nowrap shadow"
          style={{ background: active === id ? 'var(--accent)' : 'var(--card)', color: active === id ? '#fff' : 'var(--ink)' }}>
          {label}
        </button>
      ))}
    </div>
  );
}
