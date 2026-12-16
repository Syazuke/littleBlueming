import { NextResponse } from "next/server";
import prisma from "@/app/libs/prisma";
import { visitorIdOf } from "@/app/libs/visitor";
import { maskName, validateReview } from "@/app/libs/reviewRules";
import { REVIEW_AUTO_PUBLISH } from "@/app/libs/format";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|headless|curl|wget|python|axios|node-fetch/i;
const COOLDOWN_MS = 60 * 1000; // jeda antar ulasan dari orang yang sama
const MAX_PER_DAY = 3;

// Ulasan dari pelanggan (tanpa login).
export async function POST(request) {
  try {
    const ua = request.headers.get("user-agent") || "";
    if (!ua || BOT.test(ua)) {
      return NextResponse.json({ error: "Permintaan tidak diterima." }, { status: 400 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Data tidak terbaca." }, { status: 400 });
    }

    // Kolom jebakan untuk bot: manusia tidak melihat dan tidak mengisinya.
    if (body?.website) {
      return NextResponse.json({ message: "Terima kasih!", status: "pending" }, { status: 201 });
    }

    const { values, errors } = validateReview(body);
    if (Object.keys(errors).length) {
      return NextResponse.json({ error: "Periksa lagi isian ulasanmu.", fields: errors }, { status: 400 });
    }

    const visitorId = visitorIdOf(request);
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await prisma.review.findMany({
      where: { visitorId, createdAt: { gt: since } },
      select: { createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    if (recent.length >= MAX_PER_DAY) {
      return NextResponse.json({ error: "Kamu sudah mengirim beberapa ulasan hari ini. Coba lagi besok." }, { status: 429 });
    }
    if (recent[0] && Date.now() - new Date(recent[0].createdAt).getTime() < COOLDOWN_MS) {
      return NextResponse.json({ error: "Tunggu sebentar sebelum mengirim ulasan lagi." }, { status: 429 });
    }

    const status = REVIEW_AUTO_PUBLISH ? "published" : "pending";
    await prisma.review.create({
      data: {
        name: body?.mask ? maskName(values.name) : values.name,
        context: values.context,
        message: values.message,
        rating: values.rating,
        status,
        visitorId,
      },
    });

    return NextResponse.json({ message: "Terima kasih!", status }, { status: 201 });
  } catch (error) {
    console.error("Gagal menyimpan ulasan:", error);
    return NextResponse.json({ error: "Ulasan belum bisa disimpan. Coba lagi sebentar." }, { status: 500 });
  }
}
