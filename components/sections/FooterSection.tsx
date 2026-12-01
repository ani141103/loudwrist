export function FooterSection() {
  return (
    <footer
      id="footer"
      aria-label="Footer"
      className="relative min-h-svh w-full"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 border-b-4 border-ink bg-footer"
      />
      <div className="relative z-20" />
    </footer>
  );
}
