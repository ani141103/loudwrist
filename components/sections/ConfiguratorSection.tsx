export function ConfiguratorSection() {
  return (
    <section
      id="configurator"
      aria-label="Configurator"
      className="relative min-h-svh w-full border-b-4 border-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-configurator"
      />
    </section>
  );
}
