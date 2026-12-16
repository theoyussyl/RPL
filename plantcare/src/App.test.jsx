import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

beforeEach(() => localStorage.clear());

describe('App (integrasi)', () => {
  it('menampilkan 5 tanaman contoh dan ringkasan', () => {
    render(<App />);
    expect(screen.getByText('Tanaman Saya (5)')).toBeInTheDocument();
    expect(screen.getByText('Monstera')).toBeInTheDocument();
    expect(screen.getByText('Perlu disiram')).toBeInTheDocument();
  });

  it('menambah tanaman baru', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '+ Tambah Tanaman' }));
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Lidah Buaya');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await screen.findByText('Lidah Buaya')).toBeInTheDocument();
    expect(screen.getByText('Tanaman Saya (6)')).toBeInTheDocument();
  });

  it('menghapus tanaman setelah konfirmasi', async () => {
    const user = userEvent.setup();
    render(<App />);
    const card = screen.getByText('Kaktus Mini').closest('.card');
    await user.click(within(card).getByRole('button', { name: /Hapus/ }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('Hapus Kaktus Mini?')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Hapus' }));
    expect(screen.queryByText('Kaktus Mini')).not.toBeInTheDocument();
    expect(screen.getByText('Tanaman Saya (4)')).toBeInTheDocument();
  });

  it('mencari tanaman berdasarkan nama', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('searchbox', { name: 'Cari tanaman' }), 'kaktus');
    expect(screen.getByText('Kaktus Mini')).toBeInTheDocument();
    expect(screen.queryByText('Monstera')).not.toBeInTheDocument();
  });

  it('menyaring berdasarkan lokasi', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Filter lokasi'), 'Balkon');
    expect(screen.getByText('Bonsai Beringin')).toBeInTheDocument();
    expect(screen.queryByText('Monstera')).not.toBeInTheDocument();
  });

  it('tandai disiram mencatat riwayat lalu bisa dibatalkan', async () => {
    const user = userEvent.setup();
    render(<App />);
    const card = screen.getByText('Monstera').closest('.card');
    await user.click(within(card).getByRole('button', { name: 'Sudah disiram' }));
    expect(screen.getByRole('status')).toHaveTextContent('Monstera sudah disiram hari ini');
    expect(within(card).getByText(/Disiram ·/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Batalkan' }));
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(within(card).getByText('Belum ada riwayat.')).toBeInTheDocument();
  });

  it('mengganti tema', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Gurun Kaktus/ }));
    expect(document.documentElement.dataset.theme).toBe('gurun');
  });

  it('data tersimpan ke localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '+ Tambah Tanaman' }));
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Tersimpan');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    await waitFor(() => expect(localStorage.getItem('plantcare-plants')).toContain('Tersimpan'));
  });
});
