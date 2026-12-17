// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sendNotifications } from './notify';

const alerts = [{ key: '1-w', text: 'Monstera perlu disiram hari ini' }];
let ctor;
const mockNotification = (permission) => {
  ctor = vi.fn();
  function N(...args) { ctor(...args); }
  N.permission = permission;
  vi.stubGlobal('Notification', N);
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe('sendNotifications', () => {
  it('mengirim notifikasi bila izin diberikan', async () => {
    mockNotification('granted');
    await sendNotifications(alerts);
    expect(ctor).toHaveBeenCalledTimes(1);
  });
  it('tidak mengirim dua kali pada hari yang sama', async () => {
    mockNotification('granted');
    await sendNotifications(alerts);
    await sendNotifications(alerts);
    expect(ctor).toHaveBeenCalledTimes(1);
  });
  it('tidak mengirim bila izin ditolak', async () => {
    mockNotification('denied');
    await sendNotifications(alerts);
    expect(ctor).not.toHaveBeenCalled();
  });
});

describe('catatan notifikasi', () => {
  it('entri hari sebelumnya dibersihkan', async () => {
    localStorage.setItem('plantcare-notified', JSON.stringify({ 'lama-w': '2020-01-01' }));
    mockNotification('granted');
    await sendNotifications(alerts);
    const saved = JSON.parse(localStorage.getItem('plantcare-notified'));
    expect(saved['lama-w']).toBeUndefined();
    expect(saved['1-w']).toBeDefined();
  });
});
