import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReminderList from './ReminderList';

const alerts = [{ key: '1-w', text: '🌿 Monstera perlu disiram hari ini' }];

describe('ReminderList', () => {
  it('menampilkan daftar pengingat dan jumlahnya', () => {
    render(<ReminderList alerts={alerts} permission="granted" onEnable={() => {}} />);
    expect(screen.getByText('🌿 Monstera perlu disiram hari ini')).toBeInTheDocument();
    expect(screen.getByText('🔔 Pengingat (1)')).toBeInTheDocument();
  });
  it('menampilkan pesan aman bila tidak ada pengingat', () => {
    render(<ReminderList alerts={[]} permission="granted" onEnable={() => {}} />);
    expect(screen.getByText(/Semua tanaman aman/)).toBeInTheDocument();
  });
  it('tombol aktifkan notifikasi muncul saat izin belum diminta', () => {
    const onEnable = vi.fn();
    render(<ReminderList alerts={[]} permission="default" onEnable={onEnable} />);
    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan notifikasi browser' }));
    expect(onEnable).toHaveBeenCalledTimes(1);
  });
  it('menjelaskan bila izin ditolak', () => {
    render(<ReminderList alerts={[]} permission="denied" onEnable={() => {}} />);
    expect(screen.getByText(/diblokir/)).toBeInTheDocument();
  });
  it('menjelaskan bila browser tidak mendukung notifikasi', () => {
    render(<ReminderList alerts={[]} permission="unsupported" onEnable={() => {}} />);
    expect(screen.getByText(/belum mendukung notifikasi/)).toBeInTheDocument();
  });
});
