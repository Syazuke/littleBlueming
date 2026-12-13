"use client";

import { useState } from "react";

export function PasswordField({ id, label, value, onChange, error, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className={`lb-fld ${error ? "is-err" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="lb-inp">
        <input
          id={id}
          className="lb-in"
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
        />
        <button type="button" className="lb-toggle" aria-pressed={show} onClick={() => setShow((s) => !s)}>
          {show ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
      <div className="lb-msg" aria-live="polite">{error}</div>
    </div>
  );
}

export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setFormError("");
    setDone(false);
    const err = {};
    if (!current) err.current = "Isi password lama dulu.";
    if (next.length < 8) err.next = "Password baru minimal 8 karakter.";
    else if (next === current) err.next = "Password baru harus berbeda dari yang lama.";
    if (confirm !== next) err.confirm = "Konfirmasi belum sama dengan password baru.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = await res.json();
      if (res.ok) {
        setDone(true);
        setCurrent("");
        setNext("");
        setConfirm("");
      } else {
        setFormError(data.error || "Gagal mengganti password.");
      }
    } catch {
      setFormError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="lb-dhead">
        <h1>Ganti password</h1>
      </div>
      <p className="lb-muted" style={{ marginBottom: 22 }}>
        Masukkan password lama, lalu pilih password baru minimal 8 karakter.
      </p>
      <div className="lb-card">
        {done && <div className="lb-ok" role="status">Password berhasil diganti. Pakai password baru saat login berikutnya.</div>}
        {formError && <div className="lb-alert" role="alert">{formError}</div>}
        <form onSubmit={submit} noValidate>
          <PasswordField id="pw-old" label="Password lama" value={current} onChange={setCurrent} error={errors.current} autoComplete="current-password" />
          <PasswordField id="pw-new" label="Password baru" value={next} onChange={setNext} error={errors.next} autoComplete="new-password" />
          <PasswordField id="pw-new2" label="Ulangi password baru" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
          <button className="lb-submit" type="submit" disabled={loading}>
            {loading ? "Menyimpan…" : "Simpan password baru"}
          </button>
        </form>
      </div>
    </section>
  );
}
