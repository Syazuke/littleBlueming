import { NextResponse } from "next/server";
import crypto from "node:crypto";
import bcrypt from "bcrypt";
import prisma from "@/app/libs/prisma";

export const dynamic = "force-dynamic";

const INVALID = "Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.";

export async function POST(request) {
  try {
    const { token, newPassword } = await request.json();

    if (typeof token !== "string" || token.length < 32 || token.length > 200) {
      return NextResponse.json({ error: INVALID }, { status: 400 });
    }
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return NextResponse.json({ error: "Password baru minimal 8 karakter." }, { status: 400 });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });

    if (!record || record.expiresAt < new Date()) {
      return NextResponse.json({ error: INVALID }, { status: 400 });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    // Ganti password dan hapus semua token milik akun ini (tautan hanya bisa dipakai sekali).
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { password: hash } }),
      prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
    ]);

    return NextResponse.json({ message: "Password berhasil diganti." });
  } catch (error) {
    console.error("Error reset-password:", error);
    return NextResponse.json({ error: "Gagal mengganti password." }, { status: 500 });
  }
}
