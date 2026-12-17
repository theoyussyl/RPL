import { THEMES } from '../constants';
import { formatID, today } from '../utils/dateUtils';

export default function Header({ theme, onThemeChange, onInstall }) {
  return (
    <header className="px-4 pt-6 pb-8 text-white" style={{ background: 'var(--head)' }}>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-extrabold">🪴 PlantCare</h1>
        <p className="opacity-90">Kebun kecilmu, jadwal rawat yang rapi. Hari ini: {formatID(today())}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {Object.entries(THEMES).map(([k, v]) => (
            <button key={k} onClick={() => onThemeChange(k)} className="px-3 py-1 rounded-full text-sm font-bold"
              style={{ background: theme === k ? '#fff' : 'rgba(255,255,255,.25)', color: theme === k ? 'var(--accent)' : '#fff' }}>{v}</button>
          ))}
          {onInstall && (
            <button onClick={onInstall} className="px-3 py-1 rounded-full text-sm font-bold" style={{ background: '#fff', color: 'var(--accent)' }}>📲 Pasang aplikasi</button>
          )}
        </div>
      </div>
    </header>
  );
}
