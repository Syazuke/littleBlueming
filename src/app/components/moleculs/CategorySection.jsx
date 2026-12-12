import Link from "next/link";
import { CATEGORIES } from "@/app/libs/format";

export function CategorySection() {
  return (
    <nav className="lb-kinds" aria-label="Jenis buket">
      {CATEGORIES.map((c) => (
        <Link key={c} href={`/product?kategori=${encodeURIComponent(c)}`}>
          {c === "Uang" ? "Buket uang" : c}
        </Link>
      ))}
    </nav>
  );
}
