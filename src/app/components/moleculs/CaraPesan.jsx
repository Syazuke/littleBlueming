const STEPS = [
  { t: "Pilih buket", d: "Lihat katalog atau ceritakan buket custom yang kamu mau." },
  { t: "Kirim detail", d: "Tulis tanggal, alamat tujuan, dan ucapan di chat." },
  { t: "Bayar", d: "Transfer lewat SeaBank, BNI, DANA, atau bayar tunai." },
  { t: "Terima buket", d: "Buket diantar atau kamu ambil langsung di toko." },
];

export function CaraPesan() {
  return (
    <section id="cara-pesan" className="lb-sec">
      <h2 className="lb-h2">Cara pesan</h2>
      <p className="lb-lead">Empat langkah, semuanya lewat WhatsApp.</p>
      <div className="lb-steps">
        {STEPS.map((s) => (
          <div className="lb-step" key={s.t}>
            <b>{s.t}</b>
            <p>{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
