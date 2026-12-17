import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Dashboard from './Dashboard';

const ready = { id: 4, emoji: '🌻', name: 'Bunga Matahari', plantedOn: '2026-04-01', harvestDays: 30 };
const stats = { total: 5, totalQuantity: 20, active: 4, careToday: 1, ready: [ready] };
const alerts = [{ key: '1-w', type: 'water', text: '🌿 Monstera perlu disiram hari ini' }, { key: '4-h', type: 'harvest', text: '🌻 Bunga Matahari sudah siap dipanen' }];
const activity = [{ key: 'a', date: '2026-06-15', plantName: 'Monstera', text: 'Penyiraman' }];

const setup = (props = {}) => {
  const onOpenPlant = vi.fn();
  render(<Dashboard stats={stats} alerts={alerts} activity={activity} permission="granted" onEnable={() => {}} onOpenPlant={onOpenPlant} {...props} />);
  return { onOpenPlant };
};

describe('Dashboard', () => {
  it('menampilkan kartu ringkasan', () => {
    setup();
    expect(screen.getByText('Total tanaman')).toBeInTheDocument();
    expect(screen.getByText('20 batang/individu')).toBeInTheDocument();
    expect(screen.getByText('Sedang ditanam')).toBeInTheDocument();
    expect(screen.getByText('Perawatan hari ini')).toBeInTheDocument();
    expect(screen.getByText('Siap panen')).toBeInTheDocument();
  });
  it('jadwal hari ini tidak memuat pengingat panen', () => {
    setup();
    expect(screen.getByText('🔔 Jadwal perawatan hari ini (1)')).toBeInTheDocument();
    expect(screen.getByText('🌿 Monstera perlu disiram hari ini')).toBeInTheDocument();
    expect(screen.queryByText('🌻 Bunga Matahari sudah siap dipanen')).not.toBeInTheDocument();
  });
  it('menampilkan tanaman siap panen dan tombol Catat panen', () => {
    const { onOpenPlant } = setup();
    expect(screen.getByText(/estimasi panen 1 Mei 2026/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Catat panen' }));
    expect(onOpenPlant).toHaveBeenCalledWith(4, 'panen');
  });
  it('menampilkan aktivitas terbaru', () => {
    setup();
    expect(screen.getByText('15 Juni 2026 · Monstera: Penyiraman')).toBeInTheDocument();
  });
  it('menampilkan keadaan kosong', () => {
    setup({ stats: { ...stats, ready: [] }, alerts: [], activity: [] });
    expect(screen.getByText(/Belum ada tanaman yang siap dipanen/)).toBeInTheDocument();
    expect(screen.getByText(/Belum ada aktivitas/)).toBeInTheDocument();
    expect(screen.getByText(/Semua tanaman aman/)).toBeInTheDocument();
  });
});

describe('Dashboard tanpa tanaman yang dipanen', () => {
  it('menyembunyikan kartu dan daftar panen', () => {
    setup({ showHarvest: false });
    expect(screen.queryByText('Siap panen')).not.toBeInTheDocument();
    expect(screen.queryByText(/Tanaman siap panen/)).not.toBeInTheDocument();
    expect(screen.getByText('Total tanaman')).toBeInTheDocument();
    expect(screen.getByText(/Aktivitas terbaru/)).toBeInTheDocument();
  });
});
