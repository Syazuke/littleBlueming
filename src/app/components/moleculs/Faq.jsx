const FAQ = [
  ["Bisa request warna dan isi buket?", "Bisa. Ceritakan tema dan budget-mu lewat WhatsApp, lalu kami bantu menyusunnya."],
  ["Bayarnya bagaimana?", "Kami menerima tunai, SeaBank, BNI, dan DANA. Nomor rekening dikirim lewat WhatsApp setelah pesanan dikonfirmasi."],
  ["Toko buka jam berapa?", "Setiap hari pukul 09.00–17.00."],
  ["Bisa dikirim ke alamat lain?", "Bisa. Kirim alamat tujuan lewat WhatsApp, nanti kami infokan ongkir dan estimasi waktunya."],
];

export function Faq() {
  return (
    <section id="faq" className="lb-sec">
      <div className="lb-faq">
        <h2 className="lb-h2">Pertanyaan umum</h2>
        <p className="lb-lead" style={{ marginBottom: 28 }}>
          Jawaban singkat sebelum kamu memesan.
        </p>
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
