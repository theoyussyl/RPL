import { addDays, addMonths, addYears, differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

const ISO = 'yyyy-MM-dd';
const adders = { hari: addDays, bulan: addMonths, tahun: addYears };

export const today = () => format(new Date(), ISO);
export const daysAgo = (n) => format(addDays(new Date(), -n), ISO);
export const isValidISO = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && isValid(parseISO(s));
// Aman dipanggil dengan data apa pun: tidak pernah melempar error
export const formatID = (s) => (isValidISO(s) ? format(parseISO(s), 'd MMMM yyyy', { locale: id }) : '-');

// Tanggal perawatan berikutnya = tanggal terakhir + interval (hari/bulan/tahun)
export const nextDate = (last, every, unit) => format(adders[unit](parseISO(last), Number(every)), ISO);

// Jadwal yang jauh ditulis dalam bulan/tahun agar mudah dibaca
const remaining = (d) => (d >= 365 ? `${Math.round(d / 365)} tahun lagi` : d >= 60 ? `${Math.round(d / 30)} bulan lagi` : `${d} hari lagi`);

const INVALID = { next: null, diff: 9999, label: 'Data tidak valid', cls: 'bg-gray-200 text-gray-800' };

function statusFrom(next) {
  const diff = differenceInCalendarDays(parseISO(next), new Date());
  if (diff < 0) return { next, diff, label: `Terlambat ${-diff} hari`, cls: 'bg-red-100 text-red-800' };
  if (diff === 0) return { next, diff, label: 'Hari ini!', cls: 'bg-orange-100 text-orange-800' };
  if (diff === 1) return { next, diff, label: 'Besok', cls: 'bg-yellow-100 text-yellow-800' };
  return { next, diff, label: remaining(diff), cls: 'bg-green-100 text-green-800' };
}

// Status jadwal berulang dari tanggal terakhir + interval. Aman untuk data rusak (tidak melempar error).
export function statusFor(last, every, unit) {
  try { return statusFrom(nextDate(last, every, unit)); } catch { return INVALID; }
}

// type: 'water' atau 'fert'. Mengembalikan tanggal berikutnya, selisih hari, label, dan warna status
export const getStatus = (plant, type) => (type === 'water'
  ? statusFor(plant.lastWater, plant.waterEvery, plant.waterUnit)
  : statusFor(plant.lastFert, plant.fertEvery, plant.fertUnit));

// Jadwal perawatan tambahan (pemangkasan, penyemprotan, dll.)
export const taskStatus = (t) => statusFor(t.last, t.every, t.unit);

export const formatShort = (s) => (isValidISO(s) ? format(parseISO(s), 'd MMM', { locale: id }) : '-');
