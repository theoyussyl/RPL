import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PlantCard from './PlantCard';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const plant = {
  id: 1, name: 'Monstera', emoji: '🌿', location: 'Ruang tamu', notes: 'Dekat jendela', photo: '',
  history: [{ type: 'water', date: '2026-06-10' }],
  waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-06-10', lastFert: '2026-06-15',
};
const setup = (p = plant) => {
  const handlers = { onWatered: vi.fn(), onFertilized: vi.fn(), onTaskDone: vi.fn(), onDetail: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  render(<PlantCard plant={p} {...handlers} />);
  return handlers;
};

describe('PlantCard', () => {
  it('menampilkan nama, lokasi, dan catatan', () => {
    setup();
    expect(screen.getByText('Monstera')).toBeInTheDocument();
    expect(screen.getByText(/Ruang tamu/)).toBeInTheDocument();
    expect(screen.getByText(/Dekat jendela/)).toBeInTheDocument();
  });
  it('menampilkan status terlambat untuk siram', () => {
    setup();
    expect(screen.getByText('Terlambat 2 hari')).toBeInTheDocument();
  });
  it('tombol Sudah disiram memanggil onWatered', () => {
    const h = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Sudah disiram' }));
    expect(h.onWatered).toHaveBeenCalledTimes(1);
  });
  it('tombol Sudah dipupuk memanggil onFertilized', () => {
    const h = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Sudah dipupuk' }));
    expect(h.onFertilized).toHaveBeenCalledTimes(1);
  });
  it('tombol Ubah dan Hapus memanggil handler masing-masing', () => {
    const h = setup();
    fireEvent.click(screen.getByRole('button', { name: /Ubah/ }));
    fireEvent.click(screen.getByRole('button', { name: /Hapus/ }));
    expect(h.onEdit).toHaveBeenCalledTimes(1);
    expect(h.onDelete).toHaveBeenCalledTimes(1);
  });
  it('menampilkan riwayat perawatan', () => {
    setup();
    expect(screen.getByText(/Disiram · 10 Juni 2026/)).toBeInTheDocument();
  });
  it('menampilkan pesan bila riwayat kosong', () => {
    setup({ ...plant, history: [] });
    expect(screen.getByText('Belum ada riwayat.')).toBeInTheDocument();
  });
  it('memakai foto bila ada', () => {
    setup({ ...plant, photo: 'data:image/jpeg;base64,AAAA' });
    expect(screen.getByAltText('Foto Monstera')).toBeInTheDocument();
  });
  it('data lama tanpa kolom opsional tidak membuat error', () => {
    const old = { id: 1, name: 'Monstera', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-06-10', lastFert: '2026-06-15' };
    setup(old);
    expect(screen.getByText('Monstera')).toBeInTheDocument();
  });
});

describe('PlantCard: data penanaman dan perawatan lain', () => {
  const full = {
    ...plant, kind: 'Sayuran', quantity: 3, plantedOn: '2026-05-01', harvestDays: 30,
    tasks: [{ id: 7, name: 'Pemangkasan', every: 1, unit: 'bulan', last: '2026-06-01' }],
  };
  it('menampilkan jenis, jumlah, dan tanggal tanam', () => {
    setup(full);
    expect(screen.getByText('Sayuran · 3 tanaman · ditanam 1 Mei 2026')).toBeInTheDocument();
  });
  it('menandai tanaman yang siap panen', () => {
    setup(full);
    expect(screen.getByText(/Siap panen!/)).toBeInTheDocument();
  });
  it('menampilkan perawatan lain dan tombol Selesai memanggil onTaskDone', () => {
    const h = setup(full);
    expect(screen.getByText(/Pemangkasan/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Selesai' }));
    expect(h.onTaskDone).toHaveBeenCalledWith(7);
  });
  it('tombol Detail memanggil onDetail', () => {
    const h = setup(full);
    fireEvent.click(screen.getByRole('button', { name: /Detail/ }));
    expect(h.onDetail).toHaveBeenCalledTimes(1);
  });
  it('tanaman selesai menyembunyikan tombol perawatan', () => {
    setup({ ...full, status: 'selesai' });
    expect(screen.getByText(/✅ Selesai/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sudah disiram' })).not.toBeInTheDocument();
  });
  it('menampilkan estimasi panen bila belum waktunya', () => {
    setup({ ...full, harvestDays: 90 });
    expect(screen.getByText(/Panen ±30 Juli 2026/)).toBeInTheDocument();
  });
});

describe('PlantCard: tanaman yang tidak dipanen', () => {
  it('tidak menampilkan penanda panen walau punya data estimasi', () => {
    setup({ ...plant, harvestable: false, plantedOn: '2026-05-01', harvestDays: 30 });
    expect(screen.queryByText(/Siap panen!/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Panen ±/)).not.toBeInTheDocument();
  });
});
