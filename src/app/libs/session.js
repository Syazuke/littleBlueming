// Pengaturan sesi login. Aman dipakai di server maupun browser.
//
// Aturan: admin otomatis keluar kalau 20 menit tidak ada aktivitas.
// Selama admin masih memakai website, sesi diperpanjang terus tanpa batas.
export const IDLE_MS = 20 * 60 * 1000; // batas tanpa aktivitas
export const WARN_MS = 60 * 1000; // peringatan sebelum keluar otomatis
export const REFRESH_MS = 4 * 60 * 1000; // seberapa sering sesi diperpanjang saat aktif

// Jaring pengaman di server: masa berlaku tanda login setelah perpanjangan terakhir.
// Sengaja lebih panjang dari IDLE_MS + REFRESH_MS supaya server tidak pernah
// memutus sesi sebelum 20 menit tanpa aktivitas.
export const SESSION_MAX_AGE_S = 25 * 60;

export const ACTIVITY_KEY = "lb:last-activity";

export function markActivityNow() {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
  } catch {}
}
