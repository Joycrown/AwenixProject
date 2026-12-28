import { Suspense, lazy } from "react";
import HeroSection from "./hero";
import OfferSection from "./offer";
import ProductSection from "./product";
import VisionSection from "./vision";

// Its slider is large, so the top of the page shows without waiting for it
const AboutSection = lazy(() => import("./about"));

function LandingPage() {
  return (
    <section>
      <HeroSection />
      <div className="max-w-[1200px] w-[95%] mx-auto mb-16">
        <Suspense fallback={<div className="min-h-[500px]" />}>
          <AboutSection />
        </Suspense>
        <ProductSection />
      </div>
      <VisionSection />
      <OfferSection />
    </section>
  );
}

export default LandingPage;
