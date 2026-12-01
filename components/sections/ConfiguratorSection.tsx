export function ConfiguratorSection() {
  return (
    <section
      id="configurator"
      aria-label="Configurator"
      className="relative min-h-svh w-full"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-configurator"
      />
      <div className="relative z-20" />
    </section>
  );
}
