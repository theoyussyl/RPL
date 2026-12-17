// Adaptor cloud (Supabase). OPSIONAL: aktif hanya bila VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY diisi.
// Pustaka dimuat lazy sehingga tidak membebani aplikasi bila fitur ini tidak dipakai.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const cloudEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

let clientPromise;
const client = () => {
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_KEY));
  return clientPromise;
};

export async function getUser() {
  const { data } = await (await client()).auth.getSession();
  return data.session?.user ?? null;
}
export async function onAuthChange(callback) {
  const { data } = (await client()).auth.onAuthStateChange((_event, session) => callback(session?.user ?? null));
  return () => data.subscription.unsubscribe();
}
export async function signIn(email, password) {
  const { error } = await (await client()).auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function signUp(email, password) {
  const { error } = await (await client()).auth.signUp({ email, password });
  if (error) throw error;
}
export async function signOut() {
  await (await client()).auth.signOut();
}
// Satu baris per pengguna berisi seluruh daftar tanaman (lihat docs/supabase.sql)
export async function loadCloudPlants(userId) {
  const { data, error } = await (await client()).from('plant_lists').select('data').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data?.data ?? null;
}
export async function saveCloudPlants(userId, plants) {
  const { error } = await (await client()).from('plant_lists').upsert({ user_id: userId, data: plants, updated_at: new Date().toISOString() });
  if (error) throw error;
}
