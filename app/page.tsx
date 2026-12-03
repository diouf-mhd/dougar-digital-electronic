import Header from "@/components/Header";
import Storefront from "@/components/Storefront";
import CartDrawer from "@/components/CartDrawer";
import SiteFooter from "@/components/SiteFooter";
import { listImages } from "@/lib/server-images";

export default function Home() {
  const images = listImages();
  return (
    <div className="page">
      <Header />
      <main>
        <Storefront images={images} />
      </main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}