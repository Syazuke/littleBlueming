import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt"; // ganti ke 'bcrypt' jika proyekmu pakai bcrypt

const prisma = new PrismaClient();

async function main() {
  const email = "admin@buket.com";
  const passwordAsli = "buket123.";
  const hashedPassword = await bcrypt.hash(passwordAsli, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
    },
    create: {
      name: "Admin",
      email,
      password: hashedPassword,
    },
  });

  console.log("Akun admin berhasil dibuat:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
