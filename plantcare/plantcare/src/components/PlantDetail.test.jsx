import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import PlantDetail from './PlantDetail';

const plant = {
  id: 7, name: 'Cabai', emoji: '🌶️', fertilizerType: 'NPK', fertilizerAmount: 5, fertilizerUnit: 'gram', lastFert: '2026-06-01',
  plantedOn: '2026-05-01', harvestDays: 60, tasks: [{ id: 2, name: 'Pemangkasan', every: 1, unit: 'bulan', last: '2026-06-01' }],
  growth: [{ id: 1, date: '2026-06-05', height: 20, leaves: 6, note: 'Sehat' }], harvests: [{ id: 1, date: '2026-06-10', amount: 2, unit: 'kg', quality: 'Baik', note: '' }],
  history: [{ type: 'fert', date: '2026-06-01', fertilizer: 'NPK', amount: 5, unit: 'gram' }],
};
const makeActions = () => ({
  addGrowth: vi.fn(), removeGrowth: vi.fn(), logFertilizer: vi.fn(), addHarvest: vi.fn(), removeHarvest: vi.fn(), addTask: vi.fn(), removeTask: vi.fn(), taskDone: vi.fn(),
});
const setup = (tab) => {
  const actions = makeActions();
  const onTab = vi.fn();
  const onClose = vi.fn();
  render(<PlantDetail plant={plant} tab={tab} onTab={onTab} onClose={onClose} actions={actions} />);
  return { actions, onTab, onClose, user: userEvent.setup() };
};

describe('PlantDetail', () => {
  it('menampilkan nama tanaman dan empat tab', () => {
    setup('pertumbuhan');
    expect(screen.getByRole('dialog', { name: 'Detail Cabai' })).toBeInTheDocument();
    ['Pertumbuhan', 'Pupuk', 'Panen', 'Jadwal lain'].forEach((n) => expect(screen.getByRole('tab', { name: n })).toBeInTheDocument());
    expect(screen.getByRole('tab', { name: 'Pertumbuhan' })).toHaveAttribute('aria-selected', 'true');
  });
  it('mengganti tab dan menutup dengan tombol serta Escape', async () => {
    const { onTab, onClose, user } = setup('pertumbuhan');
    await user.click(screen.getByRole('tab', { name: 'Panen' }));
    expect(onTab).toHaveBeenCalledWith('panen');
    await user.click(screen.getByRole('button', { name: 'Tutup' }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('pertumbuhan: menampilkan grafik dan riwayat, lalu mencatat data baru', async () => {
    const { actions, user } = setup('pertumbuhan');
    expect(screen.getByRole('img', { name: 'Grafik Tinggi tanaman' })).toBeInTheDocument();
    expect(screen.getByText(/tinggi 20 cm, 6 daun, Sehat/)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Tinggi \(cm\)/), '25');
    await user.type(screen.getByLabelText('Jumlah daun'), '8');
    await user.click(screen.getByRole('button', { name: 'Catat pertumbuhan' }));
    expect(actions.addGrowth).toHaveBeenCalledWith(7, expect.objectContaining({ height: 25, leaves: 8 }));
  });
  it('pertumbuhan: formulir kosong ditolak', async () => {
    const { actions, user } = setup('pertumbuhan');
    await user.click(screen.getByRole('button', { name: 'Catat pertumbuhan' }));
    expect(await screen.findByText(/Isi minimal satu/)).toBeInTheDocument();
    expect(actions.addGrowth).not.toHaveBeenCalled();
  });
  it('pertumbuhan: menghapus catatan', async () => {
    const { actions, user } = setup('pertumbuhan');
    await user.click(screen.getByRole('button', { name: /Hapus catatan pertumbuhan 2026-06-05/ }));
    expect(actions.removeGrowth).toHaveBeenCalledWith(7, 1);
  });

  it('pupuk: terisi jenis dan jumlah bawaan, lalu mencatat pemupukan', async () => {
    const { actions, user } = setup('pupuk');
    expect(screen.getByLabelText('Jenis pupuk')).toHaveValue('NPK');
    expect(screen.getByText(/NPK · 5 gram/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Catat pemupukan' }));
    expect(actions.logFertilizer).toHaveBeenCalledWith(7, expect.objectContaining({ fertilizer: 'NPK', amount: 5, unit: 'gram' }));
  });
  it('pupuk: jenis kosong ditolak', async () => {
    const { actions, user } = setup('pupuk');
    await user.clear(screen.getByLabelText('Jenis pupuk'));
    await user.click(screen.getByRole('button', { name: 'Catat pemupukan' }));
    expect(await screen.findByText('Jenis pupuk wajib diisi.')).toBeInTheDocument();
    expect(actions.logFertilizer).not.toHaveBeenCalled();
  });

  it('panen: mencatat panen dengan opsi tandai selesai', async () => {
    const { actions, user } = setup('panen');
    expect(screen.getByText(/Estimasi panen/)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Jumlah hasil panen/), '3');
    await user.click(screen.getByLabelText(/Panen terakhir/));
    await user.click(screen.getByRole('button', { name: 'Catat panen' }));
    expect(actions.addHarvest).toHaveBeenCalledWith(7, expect.objectContaining({ amount: 3, unit: 'kg', quality: 'Baik' }), true);
  });
  it('panen: jumlah kosong ditolak dan riwayat panen bisa dihapus', async () => {
    const { actions, user } = setup('panen');
    await user.click(screen.getByRole('button', { name: 'Catat panen' }));
    expect(await screen.findByText('Isi jumlah lebih dari 0.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Hapus panen 2026-06-10/ }));
    expect(actions.removeHarvest).toHaveBeenCalledWith(7, 1);
  });

  it('jadwal lain: menambah, menyelesaikan, dan menghapus jadwal', async () => {
    const { actions, user } = setup('jadwal');
    await user.click(screen.getByRole('button', { name: 'Tambah jadwal' }));
    expect(actions.addTask).toHaveBeenCalledWith(7, expect.objectContaining({ name: 'Pemangkasan', every: 1, unit: 'bulan' }));
    await user.click(screen.getByRole('button', { name: 'Selesai hari ini: Pemangkasan' }));
    expect(actions.taskDone).toHaveBeenCalledWith(7, 2);
    await user.click(screen.getByRole('button', { name: 'Hapus jadwal Pemangkasan' }));
    expect(actions.removeTask).toHaveBeenCalledWith(7, 2);
  });
  it('jadwal lain: pilihan Lainnya meminta nama perawatan', async () => {
    const { actions, user } = setup('jadwal');
    await user.selectOptions(screen.getByLabelText('Jenis perawatan'), 'Lainnya');
    await user.click(screen.getByRole('button', { name: 'Tambah jadwal' }));
    expect(await screen.findByText('Nama perawatan wajib diisi.')).toBeInTheDocument();
    expect(actions.addTask).not.toHaveBeenCalled();
  });
});

describe('PlantDetail: tanaman yang tidak dipanen', () => {
  const hias = { ...plant, harvestable: false, harvestDays: null, harvests: [] };
  const render2 = (tab) => render(<PlantDetail plant={hias} tab={tab} onTab={() => {}} onClose={() => {}} actions={makeActions()} />);
  it('tab Panen disembunyikan', () => {
    render2('pertumbuhan');
    expect(screen.queryByRole('tab', { name: 'Panen' })).not.toBeInTheDocument();
    ['Pertumbuhan', 'Pupuk', 'Jadwal lain'].forEach((n) => expect(screen.getByRole('tab', { name: n })).toBeInTheDocument());
  });
  it('tab panen yang diminta dialihkan ke Pertumbuhan', () => {
    render2('panen');
    expect(screen.getByRole('tab', { name: 'Pertumbuhan' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('button', { name: 'Catat panen' })).not.toBeInTheDocument();
  });
});