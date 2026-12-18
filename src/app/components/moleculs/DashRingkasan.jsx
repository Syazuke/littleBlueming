import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, rp } from "@/app/libs/format";

const LABEL = { Uang: "Buket uang" };

export default function DashRingkasan({ name, products, error, pendingReviews = 0 }) {
  const counts = {};
  CATEGORIES.forEach((k) => (counts[k] = products.filter((p) => p.category === k).length));
  const max = Math.max(1, ...Object.values(counts));
  const recent = products.slice(0, 4);

  return (
    <section>
      <div className="lb-banner">
        <h1>Halo, {name}.</h1>
        <p style={{ marginBottom: pendingReviews > 0 ? 8 : undefined }}>
          {error ? "Katalog belum bisa dimuat." : `${products.length} buket di katalog.`}
        </p>
        {pendingReviews > 0 && (
          <p>
            <Link className="lb-bl" href="/dashboard/ulasan?filter=menunggu">
              {pendingReviews} ulasan menunggu persetujuan
            </Link>
          </p>
        )}
        <div className="lb-btns">
          <Link className="lb-btn lb-btn--white" href="/dashboard/tambah">Tambah buket</Link>
          <Link className="lb-btn lb-btn--line" href="/dashboard/katalog">Buka katalog</Link>
        </div>
      </div>

      <div className="lb-cols">
        <div>
          <h2>Buket per jenis</h2>
          {CATEGORIES.map((k) => (
            <div className="lb-barrow" key={k}>
              <span>{LABEL[k] || k}</span>
              <i><b style={{ width: `${(counts[k] / max) * 100}%` }} /></i>
              <span>{counts[k]}</span>
            </div>
          ))}
        </div>
        <div>
          <h2>Terakhir ditambahkan</h2>
          {recent.length === 0 ? (
            <p className="lb-muted">Belum ada buket. Tambahkan yang pertama lewat tombol di atas.</p>
          ) : (
            recent.map((p) => (
              <div className="lb-recent" key={p.id}>
                <Image src={p.image} alt="" width={48} height={48} />
                <span><b title={p.name}>{p.name}</b><span className="lb-muted">{rp(p.price)}</span></span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
