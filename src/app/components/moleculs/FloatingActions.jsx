"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/app/libs/format";

export function FloatingActions() {
  const [showUp, setShowUp] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowUp(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="lb-float">
      {showUp && (
        <button
          type="button"
          className="lb-up"
          aria-label="Kembali ke atas"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑
        </button>
      )}
      <a
        className="lb-wa"
        href={waLink("Halo Little Blueming, saya mau pesan buket")}
        target="_blank"
        rel="noopener noreferrer"
      >
        💬 Chat WhatsApp
      </a>
    </div>
  );
}
