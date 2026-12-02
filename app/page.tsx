import { ScrollStoryController } from "@/components/canvas/ScrollStoryController";
import { WatchCanvas } from "@/components/canvas/WatchCanvas";
import { ConfiguratorSection } from "@/components/sections/ConfiguratorSection";
import { ExplodedSection } from "@/components/sections/ExplodedSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { SpecsSection } from "@/components/sections/SpecsSection";
import { StorySection } from "@/components/sections/StorySection";

export default function Home() {
  return (
    <>
      <WatchCanvas />
      <ScrollStoryController />
      <main className="w-full min-w-0">
        <HeroSection />
        <StorySection />
        <FeaturesSection />
        <ExplodedSection />
        <ConfiguratorSection />
        <SpecsSection />
        <FooterSection />
      </main>
    </>
  );
}
