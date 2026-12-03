import { today } from '../utils/dateUtils';
import { getNotified, saveNotified } from './storage';

export const notifSupported = () => typeof Notification !== 'undefined';

// Kirim notifikasi browser, maksimal sekali per hari untuk tiap pengingat.
// Chrome Android tidak mendukung `new Notification()`, jadi memakai Service Worker bila tersedia.
export async function sendNotifications(alerts) {
  if (!notifSupported() || Notification.permission !== 'granted') return;
  // Hanya catatan hari ini yang disimpan, jadi ukurannya tidak terus bertambah
  const seen = Object.fromEntries(Object.entries(getNotified()).filter(([, d]) => d === today()));
  const fresh = alerts.filter((a) => seen[a.key] !== today());
  if (!fresh.length) return;
  fresh.forEach((a) => { seen[a.key] = today(); });
  saveNotified(seen); // ditandai dulu agar tidak terkirim ganda

  let reg = null;
  try { reg = await navigator.serviceWorker?.getRegistration(); } catch { /* abaikan */ }
  fresh.forEach((a) => {
    try {
      if (reg) reg.showNotification('PlantCare 🌱', { body: a.text, tag: a.key });
      else new Notification('PlantCare 🌱', { body: a.text, tag: a.key });
    } catch { /* abaikan */ }
  });
}
