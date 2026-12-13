"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "./AuthShell";

const FormLogin = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setFormError("");
    const v = email.trim();
    const err = {};
    if (!v) err.email = "Isi email dulu.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      err.email = "Format email belum benar, contoh: nama@email.com.";
    if (!password) err.password = "Isi password dulu.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setIsLoading(true);
    const res = await signIn("credentials", { email: v, password, redirect: false });

    if (res?.error) {
      setFormError("Email atau password salah. Coba lagi.");
      setIsLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <AuthShell heading="Selamat datang kembali." text="Masuk untuk mengelola katalog buket Little Blueming.">
      <Link className="lb-back" href="/">Kembali ke beranda</Link>
      <h2>Masuk ke akun admin</h2>
      <p className="lb-lead">Gunakan email dan password yang terdaftar.</p>

      <form onSubmit={handleLogin} noValidate>
        {formError && <div className="lb-alert" role="alert">{formError}</div>}

        <div className={`lb-fld ${errors.email ? "is-err" : ""}`}>
          <label htmlFor="email">Email</label>
          <input id="email" className="lb-in" type="email" inputMode="email" autoComplete="username" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
          <div className="lb-msg" aria-live="polite">{errors.email}</div>
        </div>

        <div className={`lb-fld ${errors.password ? "is-err" : ""}`}>
          <div className="lb-lblrow">
            <label htmlFor="pw">Password</label>
            <Link className="lb-link" href="/forgot-password">Lupa password?</Link>
          </div>
          <div className="lb-inp">
            <input id="pw" className="lb-in" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
            <button type="button" className="lb-toggle" aria-pressed={showPassword} onClick={() => setShowPassword((s) => !s)}>
              {showPassword ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          <div className="lb-msg" aria-live="polite">{errors.password}</div>
        </div>

        <button className="lb-submit" type="submit" disabled={isLoading}>
          {isLoading ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </AuthShell>
  );
};

export default FormLogin;
