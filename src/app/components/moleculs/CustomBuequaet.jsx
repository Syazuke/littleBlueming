import Image from "next/image";
import buket from "@/app/assets/satin 7.jpg";
import { waLink } from "@/app/libs/format";

export function CustomBouquet() {
  return (
    <section id="custom" className="lb-sec">
      <div className="lb-custom">
        <div>
          <h2 className="lb-h2">Rangkai buket yang kamu bayangkan</h2>
          <p className="lb-lead">
            Ceritakan tema dan budget-mu. Kami bantu menentukan bunga, warna, dan
            pelengkapnya.
          </p>
          <ul className="lb-points">
            <li>
              <b>Pilih warna dan bunga</b>
              <small>Sesuaikan dengan tema dan seleramu.</small>
            </li>
            <li>
              <b>Tambah pelengkap</b>
              <small>Boneka, coklat, atau kartu ucapan.</small>
            </li>
            <li>
              <b>Konsultasi gratis</b>
              <small>Tanya rekomendasi sebelum memutuskan.</small>
            </li>
          </ul>
          <a
            className="lb-btn lb-btn--fill"
            href={waLink("Halo, saya mau konsultasi buket custom")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Konsultasi lewat WhatsApp
          </a>
        </div>
        <div className="lb-blob">
          <Image src={buket} alt="Contoh buket custom Little Blueming" fill sizes="(max-width: 860px) 100vw, 480px" />
        </div>
      </div>
    </section>
  );
}
