import { readStore, writeStore } from './persist';

/**
 * Slip gaji yang sudah dikirim HRD. Satu sumber untuk panel pusat dan portal staf.
 * Disimpan ke berkas supaya tetap ada setelah API restart.
 */
export interface PublishedSlip {
  id: string;
  employeeId: string;
  employeeName: string;
  outletCode: string;
  period: string;
  base: number;
  allowance: number;
  overtime: number;
  bonus: number;
  deduction: number;
  pph21: number;
  bpjs: number;
  net: number;
  sentAt: string;
}

function keyOf(slip: { employeeId: string; period: string }) {
  return `${slip.employeeId.toUpperCase()}|${slip.period}`;
}

export function listPublishedSlips(): PublishedSlip[] {
  return readStore<{ slips: PublishedSlip[] }>('published-slips', { slips: [] }).slips;
}

/** Ganti slip lama pada periode yang sama, agar kiriman ulang tidak dobel. */
export function publishSlips(input: PublishedSlip[]) {
  const rows = new Map(listPublishedSlips().map((slip) => [keyOf(slip), slip]));
  for (const slip of input) rows.set(keyOf(slip), slip);
  const next = [...rows.values()].sort((a, b) => (a.period < b.period ? 1 : a.period > b.period ? -1 : 0));
  writeStore('published-slips', { slips: next });
  return input.length;
}

export function slipsForEmployee(employeeId: string) {
  const key = employeeId.toUpperCase();
  return listPublishedSlips().filter((slip) => slip.employeeId.toUpperCase() === key);
}
