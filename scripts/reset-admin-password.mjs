// Mengatur ulang password admin lewat server.
// Pakai:  npm run reset-password
// Butuh file .env berisi DATABASE_URL di folder proyek.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import readline from "node:readline";

const prisma = new PrismaClient();
const DEFAULT_EMAIL = "admin@buket.com";

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    if (hidden) {
      // Tampilkan * saat mengetik password.
      rl._writeToOutput = (s) => rl.output.write(s.includes("\n") || s.includes("\r") ? s : "*");
    }
  });
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL tidak ditemukan. Pastikan file .env ada di folder proyek.");
    process.exit(1);
  }

  const typed = (await ask(`Email admin [${DEFAULT_EMAIL}]: `)).trim();
  const email = typed || DEFAULT_EMAIL;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`Akun dengan email "${email}" tidak ditemukan. Tidak ada yang diubah.`);
    process.exit(1);
  }

  const pw1 = await ask("Password baru (minimal 8 karakter): ", { hidden: true });
  if (pw1.length < 8) {
    console.error("Password terlalu pendek. Tidak ada yang diubah.");
    process.exit(1);
  }
  const pw2 = await ask("Ulangi password baru: ", { hidden: true });
  if (pw1 !== pw2) {
    console.error("Kedua password tidak sama. Tidak ada yang diubah.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(pw1, 10);
  await prisma.user.update({ where: { id: user.id }, data: { password: hash } });
  console.log(`Password untuk ${email} berhasil diganti. Silakan login dengan password baru.`);
}

main()
  .catch((e) => {
    console.error("Gagal mengatur ulang password:", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
