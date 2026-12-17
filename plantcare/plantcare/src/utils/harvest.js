import { differenceInCalendarDays, parseISO } from 'date-fns';
import { isValidISO, nextDate } from './dateUtils';
import { canHarvest, isActive } from './plants';

// Estimasi tanggal panen = tanggal tanam + umur panen (hari). null bila tanaman tidak dipanen atau datanya belum lengkap.
export const harvestEstimate = (p) => (canHarvest(p) && isValidISO(p.plantedOn) && Number.isInteger(p.harvestDays) && p.harvestDays > 0
  ? nextDate(p.plantedOn, p.harvestDays, 'hari') : null);

// Selisih hari dari hari ini ke estimasi panen (negatif = sudah lewat); null bila tidak ada estimasi
export const harvestDaysLeft = (p) => {
  const est = harvestEstimate(p);
  return est ? differenceInCalendarDays(parseISO(est), new Date()) : null;
};

// Siap panen: masih ditanam dan estimasi panen sudah tiba
export const isReadyToHarvest = (p) => {
  if (!isActive(p)) return false;
  const left = harvestDaysLeft(p);
  return left !== null && left <= 0;
};
