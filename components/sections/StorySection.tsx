const STORY_PANELS = [
  { id: "story-1", label: "Story panel 1", bgClass: "bg-story-1" },
  { id: "story-2", label: "Story panel 2", bgClass: "bg-story-2" },
  { id: "story-3", label: "Story panel 3", bgClass: "bg-story-3" },
] as const;

export function StorySection() {
  return (
    <section id="story" aria-label="Story" className="w-full">
      {STORY_PANELS.map((panel) => (
        <div
          key={panel.id}
          id={panel.id}
          aria-label={panel.label}
          className="relative min-h-svh w-full"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-0 border-b-4 border-ink ${panel.bgClass}`}
          />
          <div className="relative z-20" />
        </div>
      ))}
    </section>
  );
}
