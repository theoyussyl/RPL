import { useEffect, useMemo, useState } from 'react';
import { notifSupported, sendNotifications } from '../services/notify';
import { buildAlerts } from '../utils/reminders';

// Pengingat: daftar banner + izin dan pengiriman notifikasi browser
export default function useReminders(plants, tick) {
  const [permission, setPermission] = useState(notifSupported() ? Notification.permission : 'unsupported');
  // `tick` sengaja dijadikan dependensi: hasil buildAlerts bergantung pada tanggal hari ini (tidak terlihat oleh linter),
  // jadi pengingat dihitung ulang tiap menit dan saat hari berganti.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const alerts = useMemo(() => buildAlerts(plants), [plants, tick]);

  useEffect(() => { if (permission === 'granted') sendNotifications(alerts); }, [alerts, permission]);

  const enable = () => notifSupported() && Notification.requestPermission().then(setPermission);
  return { alerts, permission, enable };
}
