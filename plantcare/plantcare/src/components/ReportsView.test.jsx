import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ReportsView from './ReportsView';

const plants = [
  {
    id: 1, name: 'Cabai',
    history: [{ type: 'water', date: '2026-06-10' }, { type: 'fert', date: '2026-06-12', fertilizer: 'NPK', amount: 5, unit: 'gram' }],
    growth: [{ id: 1, date: '2026-06-05', height: 20, leaves: 6, note: 'Sehat' }],
    harvests: [{ id: 1, date: '2026-06-13', amount: 2, unit: 'kg', quality: 'Baik', note: '' }],
  },
  { id: 2, name: 'Tomat', history: [{ type: 'water', date: '2026-06-11' }] },
];

describe('ReportsView', () => {
  it('menampilkan riwayat perawatan secara bawaan', () => {
    render(<ReportsView plants={plants} />);
    expect(screen.getByRole('heading', { name: 'Riwayat perawatan' })).toBeInTheDocument();
    expect(screen.getByText('Pemupukan (NPK, 5 gram)')).toBeInTheDocument();
    expect(screen.getAllByText('Penyiraman')).toHaveLength(2);
  });
  it('berpindah ke riwayat pertumbuhan', async () => {
    const user = userEvent.setup();
    render(<ReportsView plants={plants} />);
    await user.click(screen.getByRole('button', { name: 'Riwayat pertumbuhan' }));
    expect(screen.getByRole('columnheader', { name: 'Tinggi (cm)' })).toBeInTheDocument();
    expect(screen.getByText('Sehat')).toBeInTheDocument();
  });
  it('berpindah ke laporan panen dengan total', async () => {
    const user = userEvent.setup();
    render(<ReportsView plants={plants} />);
    await user.click(screen.getByRole('button', { name: 'Laporan panen' }));
    expect(screen.getByText('1 kali panen. Total: 2 kg')).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getByText('2 kg')).toBeInTheDocument();
  });
  it('menyaring berdasarkan tanaman', async () => {
    const user = userEvent.setup();
    render(<ReportsView plants={plants} />);
    await user.selectOptions(screen.getByLabelText('Filter tanaman laporan'), '2');
    expect(screen.getByText('1 kegiatan tercatat')).toBeInTheDocument();
    expect(screen.queryByText('Pemupukan (NPK, 5 gram)')).not.toBeInTheDocument();
  });
  it('menyediakan tombol ekspor PDF', () => {
    render(<ReportsView plants={plants} />);
    expect(screen.getByRole('button', { name: 'Ekspor PDF' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ekspor PDF lengkap' })).toBeInTheDocument();
  });
  it('tanpa data menampilkan tabel kosong', () => {
    render(<ReportsView plants={[]} />);
    expect(screen.getByText('Belum ada data.')).toBeInTheDocument();
  });
});

describe('ReportsView tanpa data panen', () => {
  it('tombol Laporan panen disembunyikan untuk tanaman hias', () => {
    render(<ReportsView plants={[{ id: 1, name: 'Monstera', history: [{ type: 'water', date: '2026-06-10' }] }]} />);
    expect(screen.queryByRole('button', { name: 'Laporan panen' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Riwayat pupuk' })).toBeInTheDocument();
  });
});
