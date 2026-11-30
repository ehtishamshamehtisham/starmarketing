import PageTransition from "../components/animations/PageTransition";
import HeroSection from "../components/home/HeroSection";
import BrandsShowcase from "../components/home/BrandsShowcase";
import BrandPhilosophy from "../components/home/BrandPhilosophy";
import CollectionsStage from "../components/home/CollectionsStage";
import SignatureCollections from "../components/home/SignatureCollections";
import FanExperience from "../components/home/FanExperience";
import LightingExperience from "../components/home/LightingExperience";
import HomeAppliances from "../components/home/HomeAppliances";
import WhyStarMarketing from "../components/home/WhyStarMarketing";
import BrandShowcase from "../components/home/BrandShowcase";
import GoogleReviews from "../components/home/GoogleReviews";
import FinalCTA from "../components/home/FinalCTA";

export default function Home() {
  return (
    <PageTransition>
      <HeroSection />
      <BrandsShowcase />
      <BrandPhilosophy />
      <CollectionsStage />
      <SignatureCollections />
      <FanExperience />
      <LightingExperience />
      <HomeAppliances />
      <WhyStarMarketing />
      <BrandShowcase />
      <GoogleReviews />
      <FinalCTA />
    </PageTransition>
  );
}

