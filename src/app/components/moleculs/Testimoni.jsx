import Stars from "../atoms/Stars";
import ReviewDialog from "./ReviewDialog";
import { getPublishedReviews } from "@/app/libs/reviews";

export async function Testimoni() {
  const reviews = await getPublishedReviews(6);

  return (
    <section id="testimoni" className="lb-sec">
      <div className="lb-head">
        <div>
          <h2 className="lb-h2">Kata pelanggan</h2>
          <p className="lb-lead">Cerita dari pelanggan Little Blueming.</p>
        </div>
        <ReviewDialog />
      </div>

      {reviews.length > 0 ? (
        <div className="lb-quotes">
          {reviews.map((r) => (
            <blockquote key={r.id}>
              <Stars value={r.rating} />
              “{r.message}”
              <cite title={r.context ? `${r.name}, ${r.context}` : r.name}>
                {r.name}
                {r.context ? `, ${r.context}` : ""}
              </cite>
            </blockquote>
          ))}
        </div>
      ) : (
        <div className="lb-state">
          <b>Belum ada ulasan.</b>
          Jadilah yang pertama menceritakan pengalamanmu.
        </div>
      )}
    </section>
  );
}
