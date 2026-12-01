export function ExplodedSection() {
  return (
    <section
      id="exploded"
      aria-label="Exploded"
      className="relative min-h-svh w-full"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-exploded"
      />
      <div className="relative z-20" />
    </section>
  );
}
