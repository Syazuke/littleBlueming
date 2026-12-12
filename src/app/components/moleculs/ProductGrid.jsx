import Link from "next/link";
import ProductCard from "../atoms/ProductCard";

export function ProductGrid({ products = [], error = false }) {
  return (
    <section id="katalog" className="lb-sec">
      <div className="lb-head">
        <div>
          <h2 className="lb-h2">Pilih buketmu</h2>
          <p className="lb-lead">
            Ketuk “Pesan lewat WhatsApp” dan nama buketnya langsung terisi di chat.
          </p>
        </div>
        <Link className="lb-btn lb-btn--fill" href="/product">
          Lihat semua koleksi
        </Link>
      </div>

      {error ? (
        <div className="lb-state">
          <b>Katalog belum bisa dimuat.</b>
          Muat ulang halaman, atau chat kami lewat WhatsApp untuk melihat buket terbaru.
        </div>
      ) : products.length === 0 ? (
        <div className="lb-state">
          <b>Belum ada buket di katalog.</b>
          Chat kami lewat WhatsApp untuk melihat buket yang tersedia.
        </div>
      ) : (
        <div className="lb-prods">
          {products.map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </div>
      )}
    </section>
  );
}
