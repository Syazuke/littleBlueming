import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import prisma from "@/app/libs/prisma";
import { authOptions } from "@/app/libs/authOptions";
import { ADMIN_EMAIL } from "@/app/libs/format";
import { STATUSES, validateReview } from "@/app/libs/reviewRules";

export const dynamic = "force-dynamic";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.email === ADMIN_EMAIL;
}

const deny = () => NextResponse.json({ error: "Tidak diizinkan! Anda bukan admin." }, { status: 401 });

// Admin: ubah isi atau status ulasan.
export async function PUT(request, { params }) {
  try {
    if (!(await isAdmin())) return deny();
    const { id } = await params;
    const body = await request.json();

    const data = {};
    const hasText = ["name", "context", "message", "rating"].some((k) => k in body);
    if (hasText) {
      const { values, errors } = validateReview(body);
      if (Object.keys(errors).length) {
        return NextResponse.json({ error: "Periksa lagi isian.", fields: errors }, { status: 400 });
      }
      Object.assign(data, values);
    }
    if ("status" in body) {
      if (!STATUSES.includes(body.status)) {
        return NextResponse.json({ error: "Status tidak dikenal." }, { status: 400 });
      }
      data.status = body.status;
    }
    if (!Object.keys(data).length) {
      return NextResponse.json({ error: "Tidak ada yang diubah." }, { status: 400 });
    }

    const review = await prisma.review.update({ where: { id }, data });
    return NextResponse.json({ id: review.id });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menyimpan perubahan ulasan." }, { status: 500 });
  }
}

// Admin: hapus ulasan.
export async function DELETE(request, { params }) {
  try {
    if (!(await isAdmin())) return deny();
    const { id } = await params;
    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ message: "Ulasan berhasil dihapus" });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus ulasan." }, { status: 500 });
  }
}
