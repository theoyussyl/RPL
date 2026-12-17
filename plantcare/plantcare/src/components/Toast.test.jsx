import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Toast from './Toast';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('Toast', () => {
  it('menampilkan pesan dan tombol aksi', () => {
    const onAction = vi.fn();
    render(<Toast message="Monstera sudah disiram" actionText="Batalkan" onAction={onAction} onClose={() => {}} />);
    expect(screen.getByRole('status')).toHaveTextContent('Monstera sudah disiram');
    fireEvent.click(screen.getByRole('button', { name: 'Batalkan' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
  it('menutup diri setelah 6 detik', () => {
    const onClose = vi.fn();
    render(<Toast message="Halo" actionText="Tutup" onAction={() => {}} onClose={onClose} />);
    act(() => { vi.advanceTimersByTime(5900); });
    expect(onClose).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(200); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
