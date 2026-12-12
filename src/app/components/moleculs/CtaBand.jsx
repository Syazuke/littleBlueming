import { waLink } from "@/app/libs/format";

export function CtaBand({ title = "Mau kirim kejutan hari ini?", text = "Chat kami, sebutkan buket dan tanggalnya, kami urus sisanya.", label = "Chat lewat WhatsApp" }) {
  return (
    <div className="lb-cta">
      <h2>{title}</h2>
      <p>{text}</p>
      <a className="lb-btn lb-btn--white" href={waLink()} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    </div>
  );
}
