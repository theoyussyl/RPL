import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { today } from './utils/dateUtils';

beforeEach(() => localStorage.clear());

const openTab = (user, name) => user.click(screen.getByRole('tab', { name }));
const cardOf = (name) => screen.getByText(name).closest('.card');

describe('App: dashboard', () => {
  it('menampilkan ringkasan, jadwal, siap panen, dan aktivitas dari data contoh', () => {
    render(<App />);
    expect(screen.getByText('Total tanaman')).toBeInTheDocument();
    expect(screen.getByText('18 batang/individu')).toBeInTheDocument();
    expect(screen.getByText(/Jadwal perawatan hari ini \(3\)/)).toBeInTheDocument();
    expect(screen.getByText(/Tanaman siap panen \(1\)/)).toBeInTheDocument();
    expect(screen.getByText(/Aktivitas terbaru/)).toBeInTheDocument();
  });

  it('tombol Catat panen membuka detail pada tab Panen', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Catat panen' }));
    expect(screen.getByRole('dialog', { name: 'Detail Bunga Matahari' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Panen' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('App: manajemen tanaman', () => {
  it('menampilkan 5 tanaman contoh', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    expect(screen.getByText('Tanaman Saya (5)')).toBeInTheDocument();
    expect(screen.getByText('Monstera')).toBeInTheDocument();
  });

  it('menambah tanaman dengan jenis dan jumlah', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(screen.getByRole('button', { name: '+ Tambah Tanaman' }));
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Cabai Rawit');
    await user.type(screen.getByLabelText(/Jenis tanaman/i), 'Cabai');
    await user.clear(screen.getByLabelText(/Jumlah tanaman/i));
    await user.type(screen.getByLabelText(/Jumlah tanaman/i), '4');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await screen.findByText('Cabai Rawit')).toBeInTheDocument();
    expect(screen.getByText('Tanaman Saya (6)')).toBeInTheDocument();
    expect(screen.getByText('Cabai · 4 tanaman')).toBeInTheDocument();
  });

  it('menghapus tanaman setelah konfirmasi', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(within(cardOf('Kaktus Mini')).getByRole('button', { name: /Hapus/ }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('Hapus Kaktus Mini?')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Hapus' }));
    expect(screen.queryByText('Kaktus Mini')).not.toBeInTheDocument();
    expect(screen.getByText('Tanaman Saya (4)')).toBeInTheDocument();
  });

  it('mencari berdasarkan nama atau jenis', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.type(screen.getByRole('searchbox', { name: 'Cari tanaman' }), 'bunga');
    expect(screen.getByText('Mawar Merah')).toBeInTheDocument();
    expect(screen.getByText('Bunga Matahari')).toBeInTheDocument();
    expect(screen.queryByText('Monstera')).not.toBeInTheDocument();
  });

  it('menyaring berdasarkan lokasi dan status', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.selectOptions(screen.getByLabelText('Filter lokasi'), 'Balkon');
    expect(screen.getByText('Bonsai Beringin')).toBeInTheDocument();
    expect(screen.queryByText('Monstera')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Filter lokasi'), '');
    await user.selectOptions(screen.getByLabelText('Filter status'), 'selesai');
    expect(screen.getByText(/Tidak ada tanaman yang cocok/)).toBeInTheDocument();
  });

  it('tandai disiram mencatat riwayat lalu bisa dibatalkan', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    const card = cardOf('Monstera');
    await user.click(within(card).getByRole('button', { name: 'Sudah disiram' }));
    expect(screen.getByRole('status')).toHaveTextContent('Monstera sudah disiram hari ini');
    expect(within(card).getByText(/Disiram ·/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Batalkan' }));
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(within(card).getByText('Belum ada riwayat.')).toBeInTheDocument();
  });

  it('perawatan lain (pemangkasan) bisa diselesaikan dari kartu', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(within(cardOf('Mawar Merah')).getByRole('button', { name: 'Selesai' }));
    expect(screen.getByRole('status')).toHaveTextContent('Mawar Merah: Pemangkasan selesai hari ini');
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
    await openTab(user, /Tanaman/);
    await user.click(screen.getByRole('button', { name: '+ Tambah Tanaman' }));
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Tersimpan');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    await waitFor(() => expect(localStorage.getItem('plantcare-plants')).toContain('Tersimpan'));
  });
});

describe('App: detail tanaman', () => {
  it('mencatat pertumbuhan lalu muncul di riwayat', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(within(cardOf('Monstera')).getByRole('button', { name: /Detail/ }));
    const dialog = screen.getByRole('dialog', { name: 'Detail Monstera' });
    await user.type(within(dialog).getByLabelText(/Tinggi \(cm\)/), '25');
    await user.click(within(dialog).getByRole('button', { name: 'Catat pertumbuhan' }));
    expect(await within(dialog).findByText(/tinggi 25 cm/)).toBeInTheDocument();
    expect(within(dialog).getByRole('img', { name: 'Grafik Tinggi tanaman' })).toBeInTheDocument();
  });

  it('mencatat panen terakhir menandai tanaman selesai', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    const card = cardOf('Bunga Matahari');
    await user.click(within(card).getByRole('button', { name: /Detail/ }));
    const dialog = screen.getByRole('dialog', { name: 'Detail Bunga Matahari' });
    await user.click(within(dialog).getByRole('tab', { name: 'Panen' }));
    await user.type(within(dialog).getByLabelText(/Jumlah hasil panen/), '3');
    await user.click(within(dialog).getByLabelText(/Panen terakhir/));
    await user.click(within(dialog).getByRole('button', { name: 'Catat panen' }));
    await user.click(within(dialog).getByRole('button', { name: 'Tutup' }));
    expect(within(card).getByText(/✅ Selesai/)).toBeInTheDocument();
    expect(within(card).queryByRole('button', { name: 'Sudah disiram' })).not.toBeInTheDocument();
  });

  it('menambah jadwal perawatan lain', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(within(cardOf('Monstera')).getByRole('button', { name: /Detail/ }));
    const dialog = screen.getByRole('dialog', { name: 'Detail Monstera' });
    await user.click(within(dialog).getByRole('tab', { name: 'Jadwal lain' }));
    await user.selectOptions(within(dialog).getByLabelText('Jenis perawatan'), 'Penyemprotan hama');
    await user.click(within(dialog).getByRole('button', { name: 'Tambah jadwal' }));
    expect(await within(dialog).findByRole('button', { name: 'Hapus jadwal Penyemprotan hama' })).toBeInTheDocument();
  });
});

describe('App: laporan', () => {
  it('menampilkan laporan, tombol PDF, dan cadangan data', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Laporan/);
    expect(screen.getByRole('heading', { name: 'Riwayat perawatan' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ekspor PDF' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ekspor JSON' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Laporan panen' }));
    expect(screen.getByText(/1 kali panen/)).toBeInTheDocument();
  });
});

describe('App: opsi bisa dipanen', () => {
  it('tanaman hias tidak punya tab Panen, tanaman panen punya', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(within(cardOf('Monstera')).getByRole('button', { name: /Detail/ }));
    expect(screen.queryByRole('tab', { name: 'Panen' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tutup' }));
    await user.click(within(cardOf('Bunga Matahari')).getByRole('button', { name: /Detail/ }));
    expect(screen.getByRole('tab', { name: 'Panen' })).toBeInTheDocument();
  });

  it('tanaman baru yang dicentang bisa dipanen mendapat estimasi panen', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(screen.getByRole('button', { name: '+ Tambah Tanaman' }));
    await user.type(screen.getByLabelText(/Nama tanaman/i), 'Tomat Cherry');
    fireEvent.change(screen.getByLabelText(/Tanggal tanam/i), { target: { value: today() } });
    await user.click(screen.getByLabelText(/Tanaman ini bisa dipanen/i));
    await user.type(screen.getByLabelText(/Umur panen/i), '90');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await screen.findByText('Tomat Cherry')).toBeInTheDocument();
    expect(cardOf('Tomat Cherry').textContent).toContain('Panen ±');
  });

  it('bagian panen hilang dari dashboard dan laporan bila tidak ada tanaman yang dipanen', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Tanaman/);
    await user.click(within(cardOf('Bunga Matahari')).getByRole('button', { name: /Hapus/ }));
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Hapus' }));
    await openTab(user, /Dashboard/);
    expect(screen.queryByText(/Tanaman siap panen/)).not.toBeInTheDocument();
    await openTab(user, /Laporan/);
    expect(screen.queryByRole('button', { name: 'Laporan panen' })).not.toBeInTheDocument();
  });
});
