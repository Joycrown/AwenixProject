import CampaignBanner from "./campaignBanner";
import CategoriesSection from "./categories";
import EmailConsentSection from "./emailConsent";
import HeroSection from "./hero";
import OrderAgainSection from "./orderAgain";
import ProductSection from "./products";
import QuickOrderSection from "./quickOrder";

function HomePage() {
  return (
    <section className="max-w-[1200px] w-[95%] mx-auto space-y-16 pt-8 pb-16">
      <CampaignBanner />
      <HeroSection />
      <QuickOrderSection />
      <OrderAgainSection />
      <EmailConsentSection />
      <ProductSection />
      <CategoriesSection />
    </section>
  );
}

export default HomePage;
