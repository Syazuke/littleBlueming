// Aturan ulasan. Aman dipakai di server dan di browser (tanpa Prisma).
export const LIMITS = { name: 40, context: 60, message: 100, minMessage: 2, maxWords: 5 };
export const STATUSES = ["pending", "published"];

// "Gina" -> "G***", "Dinda Putri" -> "D**** P****"
export function maskName(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0) + "*".repeat(Math.max(w.length - 1, 0)))
    .join(" ");
}

export function countWords(text) {
  return String(text ?? "").trim().split(/\s+/).filter(Boolean).length;
}

// Memotong teks setelah kata ke-n (untuk membatasi ketikan di kolom).
export function limitWords(text, n = LIMITS.maxWords) {
  const s = String(text ?? "").replace(/^\s+/, "");
  let count = 0;
  let end = s.length;
  const re = /\S+/g;
  let m;
  while ((m = re.exec(s))) {
    count++;
    if (count === n) {
      end = m.index + m[0].length;
      break;
    }
  }
  const cut = s.slice(0, end);
  // Boleh ada satu spasi di ujung selama belum melewati batas, supaya enak diketik.
  return count >= n ? cut + (s.slice(end).match(/^\s/) ? " " : "") : s;
}

// Rapikan teks: buang karakter kontrol, satukan spasi dan baris baru.
export function cleanText(v) {
  return String(v ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LINK = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|id|io|co|xyz|top|site|online|link)\b)/i;

// Mengembalikan { values, errors }. errors kosong = valid.
export function validateReview(input, { requireName = true } = {}) {
  const errors = {};
  const name = cleanText(input?.name);
  const context = cleanText(input?.context);
  const message = cleanText(input?.message);
  let rating = input?.rating;
  rating = rating === "" || rating == null || Number(rating) === 0 ? null : Number(rating);

  if (requireName && !name) errors.name = "Isi nama dulu.";
  else if (name.length > LIMITS.name) errors.name = `Nama maksimal ${LIMITS.name} karakter.`;

  if (context.length > LIMITS.context) errors.context = `Keterangan maksimal ${LIMITS.context} karakter.`;
  else if (context && LINK.test(context)) errors.context = "Keterangan tidak boleh berisi tautan.";

  if (!message) errors.message = "Tulis ulasannya dulu.";
  else if (message.length < LIMITS.minMessage) errors.message = `Ulasan minimal ${LIMITS.minMessage} karakter.`;
  else if (countWords(message) > LIMITS.maxWords) errors.message = `Ulasan maksimal ${LIMITS.maxWords} kata.`;
  else if (message.length > LIMITS.message) errors.message = `Ulasan maksimal ${LIMITS.message} karakter.`;
  else if (LINK.test(message)) errors.message = "Ulasan tidak boleh berisi tautan.";

  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    errors.rating = "Penilaian harus 1 sampai 5.";
  }

  return { values: { name, context: context || null, message, rating }, errors };
}
