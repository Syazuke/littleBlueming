import { contactInfo, metodePayments, socialMedia } from "@/app/libs/footers";

export function Footer() {
  return (
    <footer id="tentang" className="lb-footer">
      <div className="lb-wrap">
        <div className="lb-fgrid">
          <div>
            <div className="lb-lock" role="img" aria-label="Little Blueming" />
            <p>
              The Perfect Gift. Buket yang dirangkai dengan teliti untuk momen
              berharga, sejak 2024.
            </p>
            <a href={socialMedia.instagram} target="_blank" rel="noopener noreferrer">
              Instagram @little_blueming
            </a>
          </div>
          <div>
            <h3>Hubungi kami</h3>
            <p>{contactInfo[0]}</p>
            <a href={socialMedia.tel}>{contactInfo[1]}</a>
            <p>{contactInfo[2]}</p>
          </div>
          <div>
            <h3>Metode pembayaran</h3>
            <div className="lb-pay">
              {metodePayments.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="lb-copy">
          <span>© 2026 Little Blueming</span>
        </div>
      </div>
    </footer>
  );
}
