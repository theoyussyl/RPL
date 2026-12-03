// Operasi daftar tanaman sebagai fungsi murni (tidak mengubah daftar asli)
// Id baru selalu lebih besar dari id yang ada, sehingga tidak bisa bentrok.
export const addToList = (list, plant) => [...list, { ...plant, id: Math.max(Date.now(), ...list.map((p) => p.id + 1)) }];
export const updateInList = (list, id, data) => list.map((p) => (p.id === id ? { ...p, ...data } : p));
export const removeFromList = (list, id) => list.filter((p) => p.id !== id);
