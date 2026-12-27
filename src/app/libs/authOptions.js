import CredentialsProvider from "next-auth/providers/credentials"; // Ini yang tadi terlewat
import prisma from "@/app/libs/prisma"; // Pastikan path ini sama dengan yang di file setup tadi
import bcrypt from "bcrypt";
import { SESSION_MAX_AGE_S } from "@/app/libs/session";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password wajib diisi");
        }

        let user;
        try {
          user = await prisma.user.findUnique({
            where: { email: credentials.email },
          });
        } catch (error) {
          console.error("[auth] Gagal mengakses database saat login:", error);
          throw new Error("Database tidak dapat diakses");
        }

        if (!user) {
          throw new Error("Email tidak terdaftar");
        }

        const isPasswordMatch = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isPasswordMatch) {
          throw new Error("Password salah");
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    // Diperpanjang otomatis selama admin aktif (lihat SessionGuard).
    maxAge: SESSION_MAX_AGE_S,
  },
  jwt: {
    maxAge: SESSION_MAX_AGE_S,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
