import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GrowthChart from './GrowthChart';

const data = [{ date: '2026-06-01', value: 10 }, { date: '2026-06-08', value: 25 }, { date: '2026-06-15', value: 40 }];

describe('GrowthChart', () => {
  it('menampilkan pesan bila belum ada data', () => {
    render(<GrowthChart title="Tinggi tanaman" unit="cm" data={[]} />);
    expect(screen.getByText('Tinggi tanaman: belum ada data.')).toBeInTheDocument();
  });
  it('menggambar garis dan satu titik per data', () => {
    const { container } = render(<GrowthChart title="Tinggi tanaman" unit="cm" data={data} />);
    expect(screen.getByRole('img', { name: 'Grafik Tinggi tanaman' })).toBeInTheDocument();
    expect(container.querySelectorAll('circle')).toHaveLength(3);
    expect(container.querySelector('polyline')).not.toBeNull();
  });
  it('satu data hanya menampilkan titik tanpa garis', () => {
    const { container } = render(<GrowthChart title="Jumlah daun" unit="daun" data={[data[0]]} />);
    expect(container.querySelectorAll('circle')).toHaveLength(1);
    expect(container.querySelector('polyline')).toBeNull();
  });
  it('menampilkan judul dengan satuan dan nilai tertinggi', () => {
    render(<GrowthChart title="Tinggi tanaman" unit="cm" data={data} />);
    expect(screen.getByText('Tinggi tanaman (cm)')).toBeInTheDocument();
    expect(screen.getByText('40')).toBeInTheDocument();
  });
  it('nilai semua nol tidak membuat error', () => {
    const { container } = render(<GrowthChart title="Jumlah daun" unit="daun" data={[{ date: '2026-06-01', value: 0 }, { date: '2026-06-02', value: 0 }]} />);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
  });
});
