"use client";

import Image from "next/image";
import { useRef } from "react";
import { rp, waLink } from "@/app/libs/format";

export default function ProductCard({ item, isAdmin = false, onEdit }) {
  const dlg = useRef(null);
  const wa = waLink(`Halo, saya mau pesan buket ${item.name}`);

  function openPopup() {
    const d = dlg.current;
    if (!d) return;
    d.showModal();
    d.focus({ preventScroll: true }); // fokus ke popup, bukan ke tombol pertama
  }

  return (
    <article className="lb-prod">
      <button
        type="button"
        className="lb-prod-img"
        aria-label={`Lihat foto ${item.name}`}
        onClick={openPopup}
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 860px) 50vw, 280px"
        />
      </button>

      {isAdmin && onEdit && (
        <button type="button" className="lb-edit" onClick={() => onEdit(item)}>
          Ubah
        </button>
      )}

      <h3 title={item.name}>{item.name}</h3>
      <span className="lb-price">{rp(item.price)}</span>
      <a className="lb-order" href={wa} target="_blank" rel="noopener noreferrer">
        Pesan lewat WhatsApp
      </a>

      <dialog
        ref={dlg}
        className="lb-dlg"
        tabIndex={-1}
        aria-label={item.name}
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current.close();
        }}
      >
        <button type="button" className="lb-x" aria-label="Tutup" onClick={() => dlg.current?.close()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <line x1="5" y1="5" x2="19" y2="19" />
            <line x1="19" y1="5" x2="5" y2="19" />
          </svg>
        </button>
        <div className="lb-pop-img">
          <Image src={item.image} alt={item.name} fill sizes="440px" />
        </div>
        <div className="lb-pop-body">
          <h2>{item.name}</h2>
          <span className="lb-price">{rp(item.price)}</span>
          <a className="lb-order" href={wa} target="_blank" rel="noopener noreferrer">
            Pesan lewat WhatsApp
          </a>
        </div>
      </dialog>
    </article>
  );
}
