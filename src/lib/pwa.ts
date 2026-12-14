// Kunci riwayat ditulis langsung (sama dengan KUNCI_RIWAYAT di sesi.ts) agar layout tidak ikut memuat generator soal.
const KUNCI_RIWAYAT = 'tembusskd:riwayat';
/** Waktu (ms) pengguna menutup tawaran pasang; tawaran muncul lagi setelah 14 hari. */
const KUNCI_TAWAR = 'tembusskd:tawar-pasang';
const JEDA_TAWAR = 14 * 24 * 60 * 60 * 1000;

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Service worker (offline), status offline, dan tombol/tawaran "Pasang aplikasi". */
export function pasangPwa() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  const luring = document.getElementById('luring');
  const cekJaringan = () => luring && (luring.hidden = navigator.onLine);
  addEventListener('online', cekJaringan);
  addEventListener('offline', cekJaringan);
  cekJaringan();

  const tawar = document.getElementById('tawar-pasang');
  const tombolPasang = document.querySelectorAll<HTMLButtonElement>('.pasang');
  let ajakan: BeforeInstallPromptEvent | null = null;

  const tutupTawar = () => {
    if (tawar) tawar.hidden = true;
    localStorage.setItem(KUNCI_TAWAR, String(Date.now()));
  };

  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ajakan = e as BeforeInstallPromptEvent;
    tombolPasang.forEach((b) => (b.hidden = false));
    // Tawaran di HP hanya untuk yang sudah pernah latihan, dan tidak di tengah sesi latihan.
    const ditutup = Number(localStorage.getItem(KUNCI_TAWAR) ?? 0);
    const sudahLatihan = !!localStorage.getItem(KUNCI_RIWAYAT);
    if (tawar && sudahLatihan && Date.now() - ditutup > JEDA_TAWAR && !document.querySelector('main[data-fokus]') && innerWidth < 1024) {
      tawar.hidden = false;
    }
  });

  tombolPasang.forEach(
    (b) =>
      (b.onclick = async () => {
        if (!ajakan) return;
        await ajakan.prompt();
        await ajakan.userChoice;
        ajakan = null;
        tombolPasang.forEach((x) => (x.hidden = true));
        if (tawar) tawar.hidden = true;
      }),
  );
  tawar?.querySelectorAll<HTMLButtonElement>('.tutup, .nanti').forEach((b) => (b.onclick = tutupTawar));
  addEventListener('appinstalled', () => {
    tombolPasang.forEach((x) => (x.hidden = true));
    if (tawar) tawar.hidden = true;
  });
}
