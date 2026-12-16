// Bintang penilaian (tampilan saja).
export default function Stars({ value }) {
  if (!value) return null;
  return (
    <span className="lb-stars" role="img" aria-label={`Penilaian ${value} dari 5`}>
      <span aria-hidden="true">
        {"★".repeat(value)}
        <i>{"★".repeat(5 - value)}</i>
      </span>
    </span>
  );
}
