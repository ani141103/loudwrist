export function HeroSection() {
  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative min-h-svh w-full"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-hero"
      />
      <div className="relative z-20" />
    </section>
  );
}
