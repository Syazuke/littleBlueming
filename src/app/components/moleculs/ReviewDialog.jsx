"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../atoms/ToastProvider";
import { LIMITS, countWords, limitWords, maskName, validateReview } from "@/app/libs/reviewRules";

export default function ReviewDialog() {
  const dlg = useRef(null);
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState("");
  const [context, setContext] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [mask, setMask] = useState(true);
  const [trap, setTrap] = useState(""); // kolom jebakan bot
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const close = () => dlg.current?.close();
  const clearErr = (k) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  async function submit(e) {
    e.preventDefault();
    setFormError("");
    const { errors: err } = validateReview({ name, context, message, rating });
    setErrors(err);
    if (Object.keys(err).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, context, message, rating, mask, website: trap }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        close();
        setName("");
        setContext("");
        setMessage("");
        setRating(0);
        setErrors({});
        toast.success(
          data.status === "published"
            ? "Terima kasih! Ulasanmu sudah tampil."
            : "Terima kasih! Ulasanmu akan tampil setelah dicek admin.",
          { duration: 6000 },
        );
        if (data.status === "published") router.refresh();
      } else {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error || "Ulasan belum bisa dikirim. Coba lagi.");
      }
    } catch {
      setFormError("Koneksi bermasalah. Coba kirim lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" className="lb-btn lb-btn--fill" onClick={() => dlg.current?.showModal()}>
        Tulis ulasan
      </button>

      <dialog
        ref={dlg}
        className="lb-dlg lb-dlg--wide"
        aria-labelledby="rv-title"
        onClick={(e) => {
          if (e.target === dlg.current) close();
        }}
      >
        <form className="lb-dlg-body" onSubmit={submit} noValidate>
          <h2 id="rv-title">Tulis ulasan</h2>
          <p className="lb-muted" style={{ marginBottom: 16 }}>
            Ceritakan pengalamanmu. Ulasan akan dicek admin sebelum tampil di website.
          </p>
          {formError && <div className="lb-alert" role="alert">{formError}</div>}

          <div className={`lb-fld ${errors.name ? "is-err" : ""}`}>
            <label htmlFor="rv-name">Nama</label>
            <input id="rv-name" className="lb-in" value={name} onChange={(e) => { setName(e.target.value); clearErr("name"); }} maxLength={LIMITS.name + 10} autoComplete="given-name" />
            <div className="lb-msg">{errors.name}</div>
          </div>

          <label className="lb-chk" style={{ marginTop: -6 }}>
            <input type="checkbox" checked={mask} onChange={(e) => setMask(e.target.checked)} />
            <span>
              Samarkan namaku
              {name.trim() && (
                <small className="lb-muted"> (tampil sebagai {mask ? maskName(name) : name.trim()})</small>
              )}
            </span>
          </label>

          <div className={`lb-fld ${errors.context ? "is-err" : ""}`}>
            <label htmlFor="rv-ctx">Keperluan <span className="lb-muted">(boleh dikosongkan)</span></label>
            <input id="rv-ctx" className="lb-in" value={context} onChange={(e) => { setContext(e.target.value); clearErr("context"); }} placeholder="Contoh: beli buket untuk wisuda" />
            <div className="lb-msg">{errors.context}</div>
          </div>

          <fieldset className="lb-fld lb-stars-in">
            <legend>Penilaian <span className="lb-muted">(boleh dikosongkan)</span></legend>
            <div className="lb-stars-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className={n <= rating ? "on" : ""} title={`${n} dari 5`}>
                  <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} />
                  <span aria-hidden="true">★</span>
                  <span className="lb-sr">{n} dari 5</span>
                </label>
              ))}
              {rating > 0 && (
                <button type="button" className="lb-link" onClick={() => setRating(0)}>Hapus penilaian</button>
              )}
            </div>
          </fieldset>

          <div className={`lb-fld ${errors.message ? "is-err" : ""}`}>
            <label htmlFor="rv-msg">Ulasanmu <span className="lb-muted">(maksimal {LIMITS.maxWords} kata)</span></label>
            <textarea id="rv-msg" className="lb-in" rows={2} value={message} placeholder="Contoh: Lucu banget, rapi sekali" onChange={(e) => { setMessage(limitWords(e.target.value)); clearErr("message"); }} />
            <div className="lb-msg lb-msg--split">
              <span>{errors.message}</span>
              <span className="lb-muted">{countWords(message)}/{LIMITS.maxWords} kata</span>
            </div>
          </div>

          {/* Kolom jebakan: disembunyikan dari manusia */}
          <input className="lb-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />

          <div className="lb-dlg-act">
            <button type="button" className="lb-btn lb-btn--out" onClick={close} disabled={loading}>Batal</button>
            <button type="submit" className="lb-btn lb-btn--fill" disabled={loading}>
              {loading && <span className="lb-spin" aria-hidden="true" />}
              {loading ? "Mengirim…" : "Kirim ulasan"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
