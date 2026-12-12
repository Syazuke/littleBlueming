"use client";

import Image from "next/image";
import { useRef } from "react";
import { rp, waLink } from "@/app/libs/format";

export default function ProductCard({ item, isAdmin = false, onEdit }) {
  const dlg = useRef(null);
  const wa = waLink(`Halo, saya mau pesan buket ${item.name}`);

  return (
    <article className="lb-prod">
      <button
        type="button"
        className="lb-prod-img"
        aria-label={`Lihat foto ${item.name}`}
        onClick={() => dlg.current?.showModal()}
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

      <h3>{item.name}</h3>
      <span className="lb-price">{rp(item.price)}</span>
      <a className="lb-order" href={wa} target="_blank" rel="noopener noreferrer">
        Pesan lewat WhatsApp
      </a>

      <dialog
        ref={dlg}
        className="lb-dlg"
        aria-label={item.name}
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current.close();
        }}
      >
        <div className="lb-pop-img">
          <Image src={item.image} alt={item.name} fill sizes="440px" />
        </div>
        <div className="lb-pop-body">
          <h2>{item.name}</h2>
          <span className="lb-price">{rp(item.price)}</span>
          <a className="lb-order" href={wa} target="_blank" rel="noopener noreferrer">
            Pesan lewat WhatsApp
          </a>
          <div className="lb-dlg-act">
            <button type="button" className="lb-btn lb-btn--out" onClick={() => dlg.current?.close()}>
              Tutup
            </button>
          </div>
        </div>
      </dialog>
    </article>
  );
}
