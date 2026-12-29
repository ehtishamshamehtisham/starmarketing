import PageTransition from "../components/animations/PageTransition";
import HeroSection from "../components/home/HeroSection";
import BrandsShowcase from "../components/home/BrandsShowcase";
import BrandPhilosophy from "../components/home/BrandPhilosophy";
import CollectionsStage from "../components/home/CollectionsStage";
import FeaturedProducts from "../components/home/FeaturedProducts";
import SignatureCollections from "../components/home/SignatureCollections";
import WhyStarMarketing from "../components/home/WhyStarMarketing";
import BrandShowcase from "../components/home/BrandShowcase";
import GoogleReviews from "../components/home/GoogleReviews";
import FaqSection from "../components/home/FaqSection";
import FinalCTA from "../components/home/FinalCTA";

export default function Home() {
  return (
    <PageTransition>
      <HeroSection />
      <BrandsShowcase />
      <BrandPhilosophy />
      <CollectionsStage />
      <FeaturedProducts />
      <SignatureCollections />
      <WhyStarMarketing />
      <BrandShowcase />
      <GoogleReviews />
      <FaqSection />
      <FinalCTA />
    </PageTransition>
  );
}

