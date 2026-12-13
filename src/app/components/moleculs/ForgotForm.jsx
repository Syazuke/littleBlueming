"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthShell from "./AuthShell";

export default function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function submit(e) {
    e?.preventDefault();
    setError("");
    const v = email.trim();
    if (!v) return setError("Isi email dulu.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return setError("Format email belum benar, contoh: nama@email.com.");

    setLoading(true);
    try {
      const res = await fetch("/api/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: v }),
      });
      if (res.ok) {
        setSent(true);
        setWait(60);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Permintaan belum berhasil. Coba lagi.");
      }
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell heading="Lupa password?" text="Tenang, kami kirim tautan ke email supaya kamu bisa membuat password baru.">
      <Link className="lb-back" href="/login">Kembali ke login</Link>

      {sent ? (
        <>
          <h2>Cek email-mu</h2>
          <div className="lb-ok" role="status" style={{ marginTop: 18 }}>
            Jika <b>{email.trim()}</b> terdaftar, tautan untuk membuat password baru sudah dikirim. Tautannya berlaku 30 menit dan hanya bisa dipakai sekali.
          </div>
          <p className="lb-lead" style={{ marginBottom: 24 }}>
            Belum masuk? Cek folder spam, lalu tunggu satu atau dua menit.
          </p>
          <div className="lb-btns">
            <button type="button" className="lb-btn lb-btn--fill" onClick={submit} disabled={wait > 0 || loading}>
              {wait > 0 ? `Kirim ulang (${wait})` : "Kirim ulang"}
            </button>
            <button type="button" className="lb-btn lb-btn--out" onClick={() => setSent(false)}>
              Ganti email
            </button>
          </div>
        </>
      ) : (
        <>
          <h2>Atur ulang password</h2>
          <p className="lb-lead">Masukkan email akunmu.</p>
          <form onSubmit={submit} noValidate>
            {error && <div className="lb-alert" role="alert">{error}</div>}
            <div className="lb-fld">
              <label htmlFor="fe">Email</label>
              <input id="fe" className="lb-in" type="email" inputMode="email" autoComplete="username" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button className="lb-submit" type="submit" disabled={loading}>
              {loading ? "Mengirim…" : "Kirim tautan reset"}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
