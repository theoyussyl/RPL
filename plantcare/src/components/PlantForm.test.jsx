import { render, screen } from '@testing-library/react';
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
