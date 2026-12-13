import Link from "next/link";

// Kerangka dua kolom untuk halaman login, lupa password, dan reset password.
export default function AuthShell({ heading, text, children }) {
  return (
    <div className="lb-login">
      <aside className="lb-side">
        <Link className="lb-logo" href="/" aria-label="Little Blueming, ke beranda">
          <span className="lb-lm" />
          <span className="lb-lw" />
        </Link>
        <div>
          <h1>{heading}</h1>
          <p>{text}</p>
        </div>
        <div className="lb-gt" aria-hidden="true">
          <div className="lb-gt-ph" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#4860ba" }}>
            <span className="lb-lm" style={{ width: 64, height: 62 }} />
          </div>
          The Perfect Gift
          <span>Little Blueming</span>
        </div>
      </aside>
      <main className="lb-main">
        <div className="lb-box">{children}</div>
      </main>
    </div>
  );
}
