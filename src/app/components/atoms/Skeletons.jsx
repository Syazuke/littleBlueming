// Tampilan kerangka (skeleton) yang muncul sementara halaman dimuat.
// Memakai kelas yang sama dengan halaman asli supaya posisinya tidak melompat.

function Sk({ w = "100%", h = 16, r, light, dark, style, className = "" }) {
  const cls = ["lb-sk", light ? "lb-sk--light" : "", dark ? "lb-sk--dark" : "", className].filter(Boolean).join(" ");
  return <div className={cls} style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

function Busy({ children, as: Tag = "div", className }) {
  return (
    <Tag className={className} role="status" aria-busy="true" aria-live="polite">
      <span className="lb-sr">Memuat…</span>
      {children}
    </Tag>
  );
}

function ProductCards({ count }) {
  return (
    <div className="lb-prods lb-prods--all">
      {Array.from({ length: count }).map((_, i) => (
        <div className="lb-prod" key={i}>
          <div className="lb-sk" style={{ aspectRatio: "4/5", borderRadius: "34px 34px 10px 10px" }} />
          <Sk h={20} w="70%" style={{ marginTop: 14 }} />
          <Sk h={26} w={96} r={999} style={{ margin: "10px 0 14px" }} />
          <Sk h={46} r={14} />
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <Busy as="main">
      <header className="lb-top">
        <div className="lb-wrap lb-hero">
          <div className="lb-hl">
            <Sk light h={60} w="88%" style={{ marginBottom: 14 }} />
            <Sk light h={60} w="62%" style={{ marginBottom: 28 }} />
            <Sk light h={16} w="92%" style={{ marginBottom: 10 }} />
            <Sk light h={16} w="84%" style={{ marginBottom: 10 }} />
            <Sk light h={16} w="60%" style={{ marginBottom: 30 }} />
            <div className="lb-btns">
              <Sk light h={54} w={160} r={999} />
              <Sk light h={54} w={190} r={999} />
            </div>
          </div>
          <div className="lb-hr">
            <div className="lb-sk lb-sk--light lb-sktag lb-g1" />
            <div className="lb-sk lb-sk--light lb-sktag lb-g2" />
          </div>
        </div>
      </header>
      <div className="lb-wrap">
        <Sk h={58} r={999} style={{ maxWidth: 760, margin: "-34px auto 0", position: "relative", zIndex: 3 }} />
        <section className="lb-sec">
          <Sk h={44} w="38%" style={{ marginBottom: 14 }} />
          <Sk h={16} w="52%" style={{ marginBottom: 34 }} />
          <ProductCards count={4} />
        </section>
      </div>
    </Busy>
  );
}

export function ProductSkeleton() {
  return (
    <Busy as="main">
      <header className="lb-top lb-top--page">
        <div className="lb-wrap lb-hero">
          <Sk light h={16} w={140} style={{ marginBottom: 18 }} />
          <Sk light h={64} w="58%" style={{ marginBottom: 16 }} />
          <Sk light h={16} w="46%" />
        </div>
      </header>
      <div className="lb-wrap">
        <Sk h={58} r={999} style={{ maxWidth: 1000, margin: "-34px auto 0", position: "relative", zIndex: 3 }} />
        <div style={{ margin: "34px 0 22px" }}>
          <Sk h={16} w={200} />
        </div>
        <ProductCards count={8} />
      </div>
    </Busy>
  );
}

export function DashRingkasanSkeleton() {
  return (
    <Busy>
      <div className="lb-banner">
        <Sk light h={48} w="40%" style={{ marginBottom: 14 }} />
        <Sk light h={18} w="30%" style={{ marginBottom: 24 }} />
        <div className="lb-btns">
          <Sk light h={46} w={150} r={999} />
          <Sk light h={46} w={150} r={999} />
        </div>
      </div>
      <div className="lb-cols">
        <div>
          <Sk h={26} w={180} style={{ marginBottom: 20 }} />
          {[0, 1, 2, 3].map((i) => (
            <Sk key={i} h={14} style={{ margin: "16px 0" }} />
          ))}
        </div>
        <div>
          <Sk h={26} w={220} style={{ marginBottom: 20 }} />
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 0" }}>
              <Sk h={48} w={48} r={12} style={{ flex: "none" }} />
              <div style={{ flex: 1 }}>
                <Sk h={16} w="60%" style={{ marginBottom: 8 }} />
                <Sk h={14} w="35%" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Busy>
  );
}

export function DashKatalogSkeleton() {
  return (
    <Busy>
      <div className="lb-dhead">
        <Sk h={44} w={180} />
        <Sk h={48} w={150} r={999} />
      </div>
      <div className="lb-tools">
        <Sk h={46} r={12} style={{ flex: 1, minWidth: 200 }} />
        <Sk h={46} w={150} r={12} />
      </div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div className="lb-row" key={i}>
          <div className="lb-th lb-sk" />
          <div className="lb-nm"><Sk h={16} w="70%" /></div>
          <div className="lb-ct"><Sk h={14} w={70} /></div>
          <div className="lb-pr"><Sk h={16} w={90} /></div>
          <div className="lb-ac"><Sk h={28} w={100} r={8} /></div>
        </div>
      ))}
    </Busy>
  );
}

export function DashFormSkeleton({ fields = 3 }) {
  return (
    <Busy className="lb-center">
      <div className="lb-pagehead">
        <Sk h={44} w="55%" style={{ margin: "0 auto 12px" }} />
        <Sk h={16} w="75%" style={{ margin: "0 auto" }} />
      </div>
      <div className="lb-card">
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} style={{ marginBottom: 22 }}>
            <Sk h={14} w={110} style={{ marginBottom: 10 }} />
            <Sk h={50} r={14} />
          </div>
        ))}
        <Sk h={54} r={14} />
      </div>
    </Busy>
  );
}

export function DashStatSkeleton() {
  return (
    <Busy>
      <div className="lb-dhead">
        <Sk h={44} w={190} />
        <Sk h={44} w={250} r={999} />
      </div>
      <Sk h={14} w="45%" style={{ marginBottom: 28 }} />
      <div className="lb-sums">
        <Sk h={64} w={150} />
        <Sk h={64} w={150} />
        <Sk h={64} w={190} />
      </div>
      <Sk h={200} r={16} style={{ margin: "8px 0 14px" }} />
      <div className="lb-lists">
        {[0, 1, 2, 3].map((c) => (
          <div key={c}>
            <Sk h={24} w={150} style={{ marginBottom: 18 }} />
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ margin: "14px 0" }}>
                <Sk h={14} w="60%" style={{ marginBottom: 8 }} />
                <Sk h={8} r={99} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Busy>
  );
}

export function DashUlasanSkeleton() {
  return (
    <Busy>
      <Sk h={44} w={160} style={{ marginBottom: 12 }} />
      <Sk h={14} w="50%" style={{ marginBottom: 24 }} />
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <Sk h={40} w={110} r={999} />
        <Sk h={40} w={130} r={999} />
        <Sk h={40} w={110} r={999} />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ borderTop: "1px solid var(--line)", padding: "20px 0" }}>
          <Sk h={18} w="35%" style={{ marginBottom: 12 }} />
          <Sk h={16} w="90%" style={{ marginBottom: 8 }} />
          <Sk h={16} w="60%" style={{ marginBottom: 16 }} />
          <Sk h={30} w={220} r={8} />
        </div>
      ))}
    </Busy>
  );
}

export function AuthSkeleton() {
  return (
    <Busy className="lb-login">
      <aside className="lb-side">
        <Sk light h={37} w={124} r={10} />
        <div>
          <Sk light h={56} w="80%" style={{ marginBottom: 14 }} />
          <Sk light h={56} w="60%" style={{ marginBottom: 20 }} />
          <Sk light h={16} w="70%" />
        </div>
        <span />
      </aside>
      <div className="lb-main">
        <div className="lb-box">
          <Sk h={16} w={140} style={{ marginBottom: 34 }} />
          <Sk h={44} w="75%" style={{ marginBottom: 14 }} />
          <Sk h={16} w="60%" style={{ marginBottom: 30 }} />
          <Sk h={14} w={60} style={{ marginBottom: 10 }} />
          <Sk h={52} r={14} style={{ marginBottom: 22 }} />
          <Sk h={14} w={80} style={{ marginBottom: 10 }} />
          <Sk h={52} r={14} style={{ marginBottom: 26 }} />
          <Sk h={54} r={14} />
        </div>
      </div>
    </Busy>
  );
}
