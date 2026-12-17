import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import PlantForm from './PlantForm';

const setup = (props = {}) => {
  const onSave = vi.fn();
  const onClose = vi.fn();
  render(<PlantForm plant={null} existingNames={[]} onSave={onSave} onClose={onClose} {...props} />);
  return { onSave, onClose, user: userEvent.setup() };
};

describe('PlantForm', () => {
  it('menampilkan error bila disimpan tanpa nama', async () => {
    const { onSave, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await screen.findByText('Nama wajib diisi.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
  it('menyimpan data yang valid', async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Lidah Buaya');
    await user.selectOptions(screen.getByLabelText(/Lokasi tanaman/i), 'Balkon');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: 'Lidah Buaya', location: 'Balkon', waterEvery: 3 }));
  });
  it('tombol Enter ikut menyimpan', async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Aloe{Enter}');
    expect(onSave).toHaveBeenCalledTimes(1);
  });
  it('menolak nama yang sudah ada', async () => {
    const { onSave, user } = setup({ existingNames: ['aloe'] });
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Aloe');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await screen.findByText('Nama tanaman sudah ada.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
  it('tombol Escape menutup dialog', async () => {
    const { onClose, user } = setup();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
  it('tombol Batal menutup dialog', async () => {
    const { onClose, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onClose).toHaveBeenCalled();
  });
  it('mode ubah terisi data lama', () => {
    setup({ plant: { id: 1, name: 'Monstera', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01' } });
    expect(screen.getByLabelText(/Nama tanaman/i)).toHaveValue('Monstera');
    expect(screen.getByText('✏️ Ubah Tanaman')).toBeInTheDocument();
  });
});

describe('PlantForm: data penanaman', () => {
  it('menyimpan jenis, jumlah, tanggal tanam, dan umur panen sebagai angka/tanggal', async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Cabai Pot 1');
    await user.type(screen.getByLabelText(/Jenis tanaman/i), 'Cabai');
    await user.clear(screen.getByLabelText(/Jumlah tanaman/i));
    await user.type(screen.getByLabelText(/Jumlah tanaman/i), '3');
    fireEvent.change(screen.getByLabelText(/Tanggal tanam/i), { target: { value: '2026-05-01' } });
    await user.click(screen.getByLabelText(/Tanaman ini bisa dipanen/i));
    await user.type(screen.getByLabelText(/Umur panen/i), '90');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ kind: 'Cabai', quantity: 3, plantedOn: '2026-05-01', harvestable: true, harvestDays: 90 }));
  });
  it('menampilkan estimasi tanggal panen', () => {
    setup();
    fireEvent.change(screen.getByLabelText(/Tanggal tanam/i), { target: { value: '2026-05-01' } });
    fireEvent.click(screen.getByLabelText(/Tanaman ini bisa dipanen/i));
    fireEvent.change(screen.getByLabelText(/Umur panen/i), { target: { value: '30' } });
    expect(screen.getByText('Estimasi panen: 31 Mei 2026')).toBeInTheDocument();
  });
  it('umur panen tanpa tanggal tanam ditolak', async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Tomat');
    await user.click(screen.getByLabelText(/Tanaman ini bisa dipanen/i));
    await user.type(screen.getByLabelText(/Umur panen/i), '60');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await screen.findByText(/Isi tanggal tanam/)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
  it('jenis pupuk dan jumlah bawaan ikut tersimpan', async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Mawar');
    await user.type(screen.getByLabelText(/Jenis pupuk bawaan/i), 'NPK');
    await user.type(screen.getByLabelText('Jumlah'), '5');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ fertilizerType: 'NPK', fertilizerAmount: 5, fertilizerUnit: 'gram' }));
  });
  it('pilihan status hanya muncul saat mengubah tanaman', () => {
    const { unmount } = render(<PlantForm plant={null} onSave={() => {}} onClose={() => {}} />);
    expect(screen.queryByLabelText('Status tanaman')).not.toBeInTheDocument();
    unmount();
    const plant = { id: 1, name: 'A', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01', status: 'selesai' };
    render(<PlantForm plant={plant} onSave={() => {}} onClose={() => {}} />);
    expect(screen.getByLabelText('Status tanaman')).toHaveValue('selesai');
  });
});

describe('PlantForm: opsi bisa dipanen', () => {
  const base = { id: 1, name: 'Monstera', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01' };
  it('bawaannya tidak dipanen dan kolom umur panen tersembunyi', () => {
    setup();
    expect(screen.getByLabelText(/Tanaman ini bisa dipanen/i)).not.toBeChecked();
    expect(screen.queryByLabelText(/Umur panen/i)).not.toBeInTheDocument();
  });
  it('mencentang opsi menampilkan kolom umur panen', async () => {
    const { user } = setup();
    await user.click(screen.getByLabelText(/Tanaman ini bisa dipanen/i));
    expect(screen.getByLabelText(/Umur panen/i)).toBeInTheDocument();
  });
  it('tanaman hias tersimpan sebagai tidak dipanen tanpa umur panen', async () => {
    const { onSave, user } = setup();
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Kaktus');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ harvestable: false, harvestDays: null }));
  });
  it('mengubah tanaman lama yang punya umur panen otomatis tercentang', () => {
    setup({ plant: { ...base, harvestDays: 60, plantedOn: '2026-05-01' } });
    expect(screen.getByLabelText(/Tanaman ini bisa dipanen/i)).toBeChecked();
    expect(screen.getByLabelText(/Umur panen/i)).toHaveValue(60);
  });
  it('mematikan opsi menghapus umur panen saat disimpan', async () => {
    const { onSave, user } = setup({ plant: { ...base, harvestDays: 60, plantedOn: '2026-05-01' } });
    await user.click(screen.getByLabelText(/Tanaman ini bisa dipanen/i));
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ harvestable: false, harvestDays: null }));
  });
});
