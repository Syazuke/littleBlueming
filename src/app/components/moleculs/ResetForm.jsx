"use client";

import Link from "next/link";
import { useState } from "react";
import AuthShell from "./AuthShell";
import { PasswordField } from "./PasswordForm";

export default function ResetForm({ token }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(!token);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setFormError("");
    const err = {};
    if (pw.length < 8) err.pw = "Password baru minimal 8 karakter.";
    if (pw2 !== pw) err.pw2 = "Konfirmasi belum sama dengan password baru.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: pw }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setDone(true);
      else if (data.error && data.error.startsWith("Tautan")) setExpired(true);
      else setFormError(data.error || "Gagal mengganti password.");
    } catch {
      setFormError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell heading="Buat password baru." text="Pilih password yang kuat dan belum pernah kamu pakai di tempat lain.">
      {done ? (
        <>
          <h2>Password berhasil diganti</h2>
          <p className="lb-lead" style={{ margin: "10px 0 24px" }}>Silakan masuk dengan password barumu.</p>
          <Link className="lb-btn lb-btn--fill" href="/login">Masuk</Link>
        </>
      ) : expired ? (
        <>
          <h2>Tautan tidak berlaku</h2>
          <p className="lb-lead" style={{ margin: "10px 0 24px" }}>
            Tautan ini sudah kedaluwarsa atau sudah pernah dipakai. Minta tautan baru, lalu buka email terbaru.
          </p>
          <Link className="lb-btn lb-btn--fill" href="/forgot-password">Minta tautan baru</Link>
        </>
      ) : (
        <>
          <h2>Password baru</h2>
          <p className="lb-lead">Minimal 8 karakter.</p>
          <form onSubmit={submit} noValidate>
            {formError && <div className="lb-alert" role="alert">{formError}</div>}
            <PasswordField id="rp1" label="Password baru" value={pw} onChange={setPw} error={errors.pw} autoComplete="new-password" />
            <PasswordField id="rp2" label="Ulangi password baru" value={pw2} onChange={setPw2} error={errors.pw2} autoComplete="new-password" />
            <button className="lb-submit" type="submit" disabled={loading}>
              {loading ? "Menyimpan…" : "Simpan password baru"}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
