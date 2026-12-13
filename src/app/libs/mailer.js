// Hanya untuk server. Mengirim email lewat SMTP (Gmail, Brevo, dll).
import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    const port = Number(SMTP_PORT) || 465;
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

function esc(s = "") {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

export async function sendResetEmail({ to, name, link, minutes }) {
  const t = getTransporter();
  if (!t) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV] SMTP belum diatur. Tautan reset untuk ${to}: ${link}`);
      return;
    }
    throw new Error("SMTP belum dikonfigurasi (SMTP_HOST, SMTP_USER, SMTP_PASS).");
  }

  const from = process.env.MAIL_FROM || `Little Blueming <${process.env.SMTP_USER}>`;
  const hi = name ? `Halo ${name},` : "Halo,";

  await t.sendMail({
    from,
    to,
    subject: "Atur ulang password Little Blueming",
    text:
      `${hi}\n\nKami menerima permintaan untuk mengatur ulang password akunmu.\n` +
      `Buka tautan ini untuk membuat password baru (berlaku ${minutes} menit):\n\n${link}\n\n` +
      `Kalau kamu tidak merasa memintanya, abaikan email ini. Password-mu tidak berubah.\n\nLittle Blueming`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#18224f">
  <p style="font-size:18px;font-weight:bold;color:#4860ba;margin:0 0 16px">Little Blueming</p>
  <p>${esc(hi)}</p>
  <p>Kami menerima permintaan untuk mengatur ulang password akunmu. Klik tombol di bawah untuk membuat password baru. Tautannya berlaku ${minutes} menit.</p>
  <p style="margin:24px 0"><a href="${esc(link)}" style="background:#4860ba;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold;display:inline-block">Buat password baru</a></p>
  <p style="font-size:14px;color:#596592">Kalau tombolnya tidak bisa diklik, salin tautan ini ke browser:<br>${esc(link)}</p>
  <p style="font-size:14px;color:#596592">Kalau kamu tidak merasa memintanya, abaikan email ini. Password-mu tidak berubah.</p>
</div>`,
  });
}
