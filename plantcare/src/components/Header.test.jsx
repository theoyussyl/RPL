import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Header from './Header';

describe('Header', () => {
  it('menampilkan tiga tema dan memanggil onThemeChange', () => {
    const onThemeChange = vi.fn();
    render(<Header theme="hutan" onThemeChange={onThemeChange} />);
    fireEvent.click(screen.getByRole('button', { name: /Taman Bunga/ }));
    expect(onThemeChange).toHaveBeenCalledWith('bunga');
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });
  it('tombol pasang aplikasi hanya muncul bila onInstall diberikan', () => {
    const onInstall = vi.fn();
    const { rerender } = render(<Header theme="hutan" onThemeChange={() => {}} />);
    expect(screen.queryByRole('button', { name: /Pasang aplikasi/ })).not.toBeInTheDocument();
    rerender(<Header theme="hutan" onThemeChange={() => {}} onInstall={onInstall} />);
    fireEvent.click(screen.getByRole('button', { name: /Pasang aplikasi/ }));
    expect(onInstall).toHaveBeenCalledTimes(1);
  });
});
