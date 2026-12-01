export function HeroSection() {
  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative min-h-svh w-full border-b-4 border-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-hero"
      />
    </section>
  );
}
