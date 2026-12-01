export function ExplodedSection() {
  return (
    <section
      id="exploded"
      aria-label="Exploded"
      className="relative min-h-svh w-full border-b-4 border-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-exploded"
      />
    </section>
  );
}
