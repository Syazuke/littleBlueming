"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { markActivityNow } from "@/app/libs/session";
import AuthShell from "./AuthShell";
import PasswordToggle from "../atoms/PasswordToggle";
import { useToast } from "../atoms/ToastProvider";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const FormLogin = () => {
  const router = useRouter();
  const toast = useToast();
  const passwordRef = useRef(null);
  const focusPassword = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isLoading && focusPassword.current) {
      focusPassword.current = false;
      passwordRef.current?.focus();
    }
  }, [isLoading]);

  // Muncul setelah keluar otomatis karena tidak ada aktivitas.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("sesi") === "habis") {
      toast.info("Sesi berakhir karena tidak ada aktivitas selama 20 menit. Silakan masuk lagi.", { duration: 9000 });
      window.history.replaceState(null, "", "/login");
    }
  }, [toast]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const v = email.trim();
    const err = {};
    if (!v) err.email = "Isi email dulu.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      err.email = "Format email belum benar, contoh: nama@email.com.";
    if (!password) err.password = "Isi password dulu.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setIsLoading(true);
    let res;
    try {
      // Spinner minimal tampil 0,6 detik supaya tidak berkedip kalau server sangat cepat.
      [res] = await Promise.all([
        signIn("credentials", { email: v, password, redirect: false }),
        wait(600),
      ]);
    } catch {
      res = { error: "network" };
    }

    if (res?.error) {
      const message =
        res.error === "network"
          ? "Koneksi bermasalah. Coba lagi sebentar."
          : res.error === "Database tidak dapat diakses"
            ? "Server tidak dapat terhubung ke database. Coba lagi beberapa saat."
            : "Gagal masuk. Pastikan email dan password benar, lalu coba lagi beberapa saat.";
      toast.error(message);
      setPassword("");
      setIsLoading(false);
      focusPassword.current = true; // fokus diberikan setelah kolom aktif lagi
      return;
    }

    markActivityNow();
    toast.success("Berhasil masuk. Mengalihkan ke dashboard…");
    setRedirecting(true);
    window.dispatchEvent(new Event("lb:navstart"));
    router.push("/dashboard");
    router.refresh();
    // Pengaman: kalau pengalihan tidak terjadi, jangan biarkan tombol menggantung.
    setTimeout(() => {
      setIsLoading(false);
      setRedirecting(false);
    }, 12000);
  };

  return (
    <AuthShell heading="Selamat datang kembali." text="Masuk untuk mengelola katalog buket Little Blueming.">
      <Link className="lb-back" href="/">Kembali ke beranda</Link>
      <h2>Masuk ke akun admin</h2>
      <p className="lb-lead">Gunakan email dan password yang terdaftar.</p>

      <form onSubmit={handleLogin} noValidate aria-busy={isLoading}>
        <div className={`lb-fld ${errors.email ? "is-err" : ""}`}>
          <label htmlFor="email">Email</label>
          <input id="email" className="lb-in" type="email" inputMode="email" autoComplete="username" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} disabled={isLoading} />
          <div className="lb-msg" aria-live="polite">{errors.email}</div>
        </div>

        <div className={`lb-fld ${errors.password ? "is-err" : ""}`}>
          <label htmlFor="pw">Password</label>
          <div className="lb-inp">
            <input id="pw" ref={passwordRef} className="lb-in" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} disabled={isLoading} />
            <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />
          </div>
          <div className="lb-msg" aria-live="polite">{errors.password}</div>
        </div>

        <button className="lb-submit" type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="lb-spin" aria-hidden="true" />
              {redirecting ? "Mengalihkan…" : "Memeriksa…"}
            </>
          ) : (
            "Masuk"
          )}
        </button>

        <Link className="lb-btn lb-btn--out lb-block" href="/forgot-password">
          Lupa password?
        </Link>
      </form>
    </AuthShell>
  );
};

export default FormLogin;
