// Helper & konstanta yang aman dipakai di server maupun client.
export const WA_NUMBER = "6285188083810";
export const ADMIN_EMAIL = "admin@buket.com";
export const CATEGORIES = ["Satin", "Artificial", "Makanan", "Uang"];

// Ulasan baru dari pelanggan: false = menunggu disetujui admin dulu, true = langsung tampil.
export const REVIEW_AUTO_PUBLISH = false;

export function rp(n) {
  return n ? "Rp " + Number(n).toLocaleString("id-ID") : "Harga belum disetel";
}

export function waLink(text = "Halo Little Blueming, saya mau pesan buket") {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}
