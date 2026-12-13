import { NextResponse, after } from "next/server";
import crypto from "node:crypto";
import prisma from "@/app/libs/prisma";
import { sendResetEmail } from "@/app/libs/mailer";
import { getBaseUrl } from "@/app/libs/baseUrl";

export const dynamic = "force-dynamic";

const TTL_MINUTES = 30;
const COOLDOWN_MS = 60 * 1000; // minimal jeda antar permintaan
const MAX_PER_HOUR = 5;

// Jawaban selalu sama, ada atau tidaknya akun, supaya orang lain tidak bisa menebak email yang terdaftar.
const GENERIC = { message: "Jika email terdaftar, tautan reset sudah dikirim." };

export async function POST(request) {
  let email = "";
  try {
    const body = await request.json();
    email = String(body?.email || "").trim();
  } catch {}

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Format email belum benar." }, { status: 400 });
  }

  try {
    // Bersihkan token yang sudah kedaluwarsa.
    await prisma.passwordResetToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const now = Date.now();
      const recent = await prisma.passwordResetToken.findMany({
        where: { userId: user.id, createdAt: { gt: new Date(now - 60 * 60 * 1000) } },
        orderBy: { createdAt: "desc" },
      });
      const tooSoon = recent[0] && now - recent[0].createdAt.getTime() < COOLDOWN_MS;

      if (!tooSoon && recent.length < MAX_PER_HOUR) {
        const token = crypto.randomBytes(32).toString("hex");
        // Yang disimpan di database hanya hash-nya, bukan token aslinya.
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
        await prisma.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt: new Date(now + TTL_MINUTES * 60 * 1000) },
        });

        const link = `${getBaseUrl()}/reset-password?token=${token}`;
        // Email dikirim setelah respons selesai, jadi waktu jawab tidak membocorkan apakah akun ada.
        after(async () => {
          try {
            await sendResetEmail({ to: user.email, name: user.name, link, minutes: TTL_MINUTES });
          } catch (e) {
            console.error("Gagal mengirim email reset:", e.message);
          }
        });
      }
    }
  } catch (e) {
    console.error("Error forgot-password:", e);
  }

  return NextResponse.json(GENERIC);
}
