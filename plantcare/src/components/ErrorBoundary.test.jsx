import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';

const Bomb = () => { throw new Error('meledak'); };

afterEach(() => vi.restoreAllMocks());

describe('ErrorBoundary', () => {
  it('menampilkan anak bila tidak ada error', () => {
    render(<ErrorBoundary><p>aman</p></ErrorBoundary>);
    expect(screen.getByText('aman')).toBeInTheDocument();
  });
  it('menampilkan layar pemulihan bila ada error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><Bomb /></ErrorBoundary>);
    expect(screen.getByText('Ups, terjadi kesalahan')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Muat ulang' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hapus data/ })).toBeInTheDocument();
  });
});
