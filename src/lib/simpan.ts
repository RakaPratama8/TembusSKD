import { bacaRiwayat, KUNCI_HASIL, type HasilSesi } from './hasil';
import { KUNCI_RIWAYAT, KUNCI_SESI, selesai, type Sesi } from './sesi';

/** Akhiri sesi: tambahkan jawaban ke riwayat, simpan hasil untuk /hasil, hapus sesi berjalan. */
export function simpanHasil(sesi: Sesi, nowMs = Date.now()) {
  const jawaban = selesai(sesi, nowMs, new Date(nowMs).toISOString());
  const riwayat = bacaRiwayat(localStorage.getItem(KUNCI_RIWAYAT));
  localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify([...riwayat, ...jawaban]));
  const data: HasilSesi = { pilihan: sesi.pilihan, soal: sesi.soal, jawaban, batasDetik: sesi.batasDetik };
  localStorage.setItem(KUNCI_HASIL, JSON.stringify(data));
  localStorage.removeItem(KUNCI_SESI);
}
