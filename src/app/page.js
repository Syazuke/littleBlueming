import { HeroSection } from "./components/moleculs/HeroSection";
import { CategorySection } from "./components/moleculs/CategorySection";
import { ProductGrid } from "./components/moleculs/ProductGrid";
import { CustomBouquet } from "./components/moleculs/CustomBuequaet";
import { CaraPesan } from "./components/moleculs/CaraPesan";
import { Testimoni } from "./components/moleculs/Testimoni";
import { Faq } from "./components/moleculs/Faq";
import { CtaBand } from "./components/moleculs/CtaBand";
import { getProducts } from "@/app/libs/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { products, error } = await getProducts(4);

  return (
    <main>
      <HeroSection products={products.slice(0, 2)} />
      <div className="lb-wrap">
        <CategorySection />
        <ProductGrid products={products} error={error} />
        <CustomBouquet />
        <CaraPesan />
        <Testimoni />
        <Faq />
        <CtaBand />
      </div>
    </main>
  );
}
