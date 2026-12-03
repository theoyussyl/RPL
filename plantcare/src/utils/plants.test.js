import { describe, expect, it } from 'vitest';
import { addToList, removeFromList, updateInList } from './plants';

const base = () => [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];

describe('operasi daftar tanaman', () => {
  it('addToList menambah tanpa mengubah daftar asli', () => {
    const list = base();
    const next = addToList(list, { name: 'C' });
    expect(next).toHaveLength(3);
    expect(list).toHaveLength(2);
  });
  it('id baru selalu lebih besar dari id yang ada', () => {
    const next = addToList([{ id: 9999999999999, name: 'X' }], { name: 'Y' });
    expect(next[1].id).toBe(10000000000000);
  });
  it('updateInList hanya mengubah target', () => {
    const next = updateInList(base(), 1, { name: 'Baru' });
    expect(next.map((p) => p.name)).toEqual(['Baru', 'B']);
  });
  it('removeFromList menghapus target', () => expect(removeFromList(base(), 1).map((p) => p.id)).toEqual([2]));
});
