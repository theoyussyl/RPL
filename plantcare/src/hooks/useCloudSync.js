import { useEffect, useRef, useState } from 'react';
import * as cloud from '../services/cloud';
import { resolveSync } from '../utils/sync';

// Login + sinkronisasi ke cloud. Tidak melakukan apa pun bila cloud tidak dikonfigurasi.
export default function useCloudSync(plants, replaceAll) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | syncing | synced | error
  const plantsRef = useRef(plants);
  const replaceRef = useRef(replaceAll);
  const ready = useRef(false); // true setelah data cloud dimuat; baru saat itu perubahan boleh diunggah
  plantsRef.current = plants;
  replaceRef.current = replaceAll;
  const userId = user?.id;

  useEffect(() => {
    if (!cloud.cloudEnabled) return undefined;
    let off;
    cloud.getUser().then(setUser).catch(() => {});
    cloud.onAuthChange(setUser).then((f) => { off = f; }).catch(() => {});
    return () => { if (off) off(); };
  }, []);

  // Saat login: ambil data cloud (cloud menang bila ada isinya, bila kosong data lokal diunggah)
  useEffect(() => {
    ready.current = false;
    if (!userId) { setStatus('idle'); return undefined; }
    let cancelled = false;
    setStatus('syncing');
    cloud.loadCloudPlants(userId)
      .then((remote) => {
        if (cancelled) return null;
        const r = resolveSync(plantsRef.current, remote);
        if (r.useRemote) replaceRef.current(r.list);
        ready.current = true;
        return r.upload ? cloud.saveCloudPlants(userId, r.list) : null;
      })
      .then(() => { if (!cancelled) setStatus('synced'); })
      .catch(() => { if (!cancelled) setStatus('error'); });
    return () => { cancelled = true; };
  }, [userId]);

  // Setiap perubahan data: unggah ke cloud (ditunda 1 detik agar tidak terlalu sering)
  useEffect(() => {
    if (!userId || !ready.current) return undefined;
    const t = setTimeout(() => {
      setStatus('syncing');
      cloud.saveCloudPlants(userId, plants).then(() => setStatus('synced')).catch(() => setStatus('error'));
    }, 1000);
    return () => clearTimeout(t);
  }, [plants, userId]);

  return { enabled: cloud.cloudEnabled, user, status, signIn: cloud.signIn, signUp: cloud.signUp, signOut: cloud.signOut };
}
