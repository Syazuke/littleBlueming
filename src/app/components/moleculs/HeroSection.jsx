import Image from "next/image";
import Link from "next/link";
import { rp } from "@/app/libs/format";

function Tag({ product, cls }) {
  return (
    <div className={`lb-gt ${cls}`}>
      <div className="lb-gt-ph">
        {product.image && (
          <Image src={product.image} alt={product.name} fill sizes="160px" priority />
        )}
      </div>
      <b className="lb-gt-name">{product.name}</b>
      <span>{rp(product.price)}</span>
    </div>
  );
}

export function HeroSection({ products = [] }) {
  const [a, b] = products;
  return (
    <header className="lb-top" id="top">
      <div className="lb-wrap lb-hero">
        <div className="lb-hl">
          <h1>Bikin harimu lebih berbunga.</h1>
          <p>
            Buket satin, uang, snack, dan artificial untuk wisuda, ulang tahun,
            dan momen lain yang layak dirayakan. Warna dan isinya bisa kamu atur
            sendiri.
          </p>
          <div className="lb-btns">
            <Link className="lb-btn lb-btn--white" href="/product">
              Lihat koleksi
            </Link>
            <a className="lb-btn lb-btn--line" href="#custom">
              Buat buket custom
            </a>
          </div>
        </div>
        {a && (
          <div className="lb-hr" aria-hidden="true">
            <Tag product={a} cls="lb-g1" />
            {b && <Tag product={b} cls="lb-g2" />}
          </div>
        )}
      </div>
    </header>
  );
}
