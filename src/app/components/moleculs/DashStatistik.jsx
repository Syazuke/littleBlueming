import Link from "next/link";

const RANGES = [
  { d: 1, label: "Hari ini" },
  { d: 7, label: "7 hari" },
  { d: 30, label: "30 hari" },
];
const PAGE = { "/": "Beranda", "/product": "Semua buket" };
const DEVICE = { mobile: "Ponsel", tablet: "Tablet", desktop: "Komputer" };
const MONTH = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const fmt = (n) => n.toLocaleString("id-ID");

function refLabel(h) {
  if (h === "(langsung)") return "Langsung (tanpa perujuk)";
  if (/(^|\.)instagram\.com$/.test(h)) return "Instagram";
  if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(h)) return "WhatsApp";
  if (/(^|\.)(facebook\.com|fb\.com)$/.test(h)) return "Facebook";
  if (/(^|\.)google\./.test(h)) return "Google";
  if (/(^|\.)tiktok\.com$/.test(h)) return "TikTok";
  if (h === "t.co" || /(^|\.)(x|twitter)\.com$/.test(h)) return "X (Twitter)";
  return h;
}

function parts(key) {
  const [, m, d] = key.split("-");
  return { day: Number(d), mon: MONTH[Number(m) - 1] };
}

function Rank({ title, items, total, label }) {
  return (
    <div>
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="lb-muted">Belum ada data.</p>
      ) : (
        items.map((it) => {
          const pct = total ? Math.round((it.count / total) * 100) : 0;
          return (
            <div className="lb-rank" key={it.name}>
              <div className="lb-rank-top">
                <span>{label(it.name)}</span>
                <b>{fmt(it.count)}</b>
              </div>
              <i><b style={{ width: `${pct}%` }} /></i>
            </div>
          );
        })
      )}
    </div>
  );
}

export default function DashStatistik({ stats, days }) {
  const current = RANGES.find((r) => r.d === days) || RANGES[1];

  return (
    <section>
      <div className="lb-dhead">
        <h1>Statistik</h1>
        <nav className="lb-range" aria-label="Rentang waktu">
          {RANGES.map((r) => (
            <Link
              key={r.d}
              href={`/dashboard/statistik?rentang=${r.d}`}
              aria-current={r.d === current.d ? "true" : undefined}
            >
              {r.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="lb-hint">Jumlah orang yang membuka website.</p>

      {stats.error ? (
        <div className="lb-state">
          <b>Statistik belum bisa dimuat.</b>
          Pastikan tabel <code className="lb-code">PageView</code> sudah dibuat di database
          (jalankan <code className="lb-code">npx prisma db push</code>), lalu muat ulang halaman.
        </div>
      ) : stats.views === 0 ? (
        <div className="lb-state">
          <b>Belum ada kunjungan tercatat{days === 1 ? " hari ini" : ""}.</b>
          Data mulai terkumpul setelah fitur ini aktif dan ada yang membuka beranda atau halaman buket.
        </div>
      ) : (
        <>
          <div className="lb-sums">
            <div>
              <b>{fmt(stats.visitors)}</b>
              <span>pengunjung</span>
            </div>
            <div>
              <b>{fmt(stats.views)}</b>
              <span>kunjungan</span>
            </div>
            <div>
              <b>{stats.wa ? fmt(stats.waPeople) : "–"}</b>
              <span>orang mengklik WhatsApp</span>
              <em className="lb-sub">
                {stats.wa
                  ? stats.visitors > 0
                    ? `${Math.round((stats.waPeople / stats.visitors) * 100)}% dari pengunjung`
                    : ""
                  : "Belum aktif: jalankan npx prisma db push"}
              </em>
            </div>
          </div>

          {days > 1 && (
            <>
              {(() => {
                const max = Math.max(1, ...stats.series.map((s) => Math.max(s.views, s.wa || 0)));
                const step = stats.series.length > 10 ? 5 : 1;
                return (
                  <div className="lb-chart" role="img" aria-label={`Grafik pengunjung, kunjungan, dan klik WhatsApp per hari, ${current.label}`}>
                    {stats.series.map((s, i) => {
                      const { day, mon } = parts(s.key);
                      const show = i === 0 || i === stats.series.length - 1 || i % step === 0;
                      const ratio = s.views ? (s.visitors / s.views) * 100 : 0;
                      return (
                        <div className="lb-col" key={s.key} title={`${day} ${mon}: ${s.visitors} pengunjung, ${s.views} kunjungan${stats.wa ? `, ${s.wa} klik WhatsApp` : ""}`}>
                          <div className="lb-colbar">
                            <i style={{ height: `${(s.views / max) * 100}%` }}>
                              <b style={{ height: `${ratio}%` }} />
                            </i>
                            {stats.wa && <u style={{ height: `${((s.wa || 0) / max) * 100}%` }} />}
                          </div>
                          <span>{show ? (i === 0 || day === 1 ? `${day} ${mon}` : day) : ""}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
              <div className="lb-legend" aria-hidden="true">
                <span><i className="lb-dot lb-dot--visit" /> Pengunjung</span>
                <span><i className="lb-dot lb-dot--view" /> Kunjungan</span>
                {stats.wa && <span><i className="lb-dot lb-dot--wa" /> Klik WhatsApp</span>}
              </div>
              <ul className="lb-sr">
                {stats.series.map((s) => (
                  <li key={s.key}>{s.key}: {s.visitors} pengunjung, {s.views} kunjungan{stats.wa ? `, ${s.wa} klik WhatsApp` : ""}</li>
                ))}
              </ul>
            </>
          )}

          <div className="lb-lists">
            <Rank title="Halaman dibuka" items={stats.pages} total={stats.views} label={(n) => PAGE[n] || n} />
            <Rank title="Perangkat" items={stats.devices} total={stats.views} label={(n) => DEVICE[n] || n} />
            <Rank title="Asal pengunjung" items={stats.refs} total={stats.views} label={refLabel} />
            {stats.wa && (
              <Rank title="Tombol WhatsApp yang diklik" items={stats.waLabels} total={stats.waClicks} label={(n) => n} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
