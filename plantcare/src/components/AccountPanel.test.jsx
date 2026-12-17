import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AccountPanel from './AccountPanel';

describe('AccountPanel', () => {
  it('menampilkan email, status, dan tombol keluar saat sudah login', () => {
    const onSignOut = vi.fn();
    render(<AccountPanel user={{ email: 'a@b.co' }} status="synced" onSignIn={() => {}} onSignUp={() => {}} onSignOut={onSignOut} />);
    expect(screen.getByText('a@b.co')).toBeInTheDocument();
    expect(screen.getByText(/Tersinkron/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
  it('mengirim email dan kata sandi saat masuk', async () => {
    const onSignIn = vi.fn().mockResolvedValue();
    const user = userEvent.setup();
    render(<AccountPanel user={null} status="idle" onSignIn={onSignIn} onSignUp={() => {}} onSignOut={() => {}} />);
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Kata sandi'), 'rahasia1');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(onSignIn).toHaveBeenCalledWith('a@b.co', 'rahasia1');
  });
  it('menampilkan pesan error bila masuk gagal', async () => {
    const onSignIn = vi.fn().mockRejectedValue(new Error('Kata sandi salah'));
    const user = userEvent.setup();
    render(<AccountPanel user={null} status="idle" onSignIn={onSignIn} onSignUp={() => {}} onSignOut={() => {}} />);
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Kata sandi'), 'salahsalah');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Kata sandi salah');
  });
  it('bisa beralih ke mode daftar', async () => {
    const user = userEvent.setup();
    render(<AccountPanel user={null} status="idle" onSignIn={() => {}} onSignUp={() => {}} onSignOut={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Belum punya akun?' }));
    expect(screen.getByRole('button', { name: 'Daftar' })).toBeInTheDocument();
  });
});
