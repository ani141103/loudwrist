import { ScrollStoryController } from "@/components/canvas/ScrollStoryController";
import { WatchCanvas } from "@/components/canvas/WatchCanvas";
import { ConfiguratorSection } from "@/components/sections/ConfiguratorSection";
import { ExplodedSection } from "@/components/sections/ExplodedSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { StorySection } from "@/components/sections/StorySection";

export default function Home() {
  return (
    <>
      <WatchCanvas />
      <ScrollStoryController />
      <main className="w-full min-w-0">
        <HeroSection />
        <StorySection />
        <ExplodedSection />
        <ConfiguratorSection />
        <FooterSection />
      </main>
    </>
  );
}
