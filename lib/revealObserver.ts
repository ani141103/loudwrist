"use client";

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const listenerMap = new Map<Element, RevealCallback>();

function getSharedRevealObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const callback = listenerMap.get(entry.target);
          if (callback) {
            listenerMap.delete(entry.target);
            sharedObserver?.unobserve(entry.target);
            callback();
          }
        }
        if (listenerMap.size === 0 && sharedObserver) {
          sharedObserver.disconnect();
          sharedObserver = null;
        }
      },
      {
        // Fires as element enters the lower 85% of viewport
        rootMargin: "0px 0px -15% 0px",
        threshold: 0,
      },
    );
  }
  return sharedObserver;
}

export function observeRevealOnce(
  element: HTMLElement,
  onReveal: RevealCallback,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const id = window.requestAnimationFrame(onReveal);
    return () => window.cancelAnimationFrame(id);
  }

  const rect = element.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.85 && rect.bottom > 0) {
    const id = window.requestAnimationFrame(onReveal);
    return () => window.cancelAnimationFrame(id);
  }

  const observer = getSharedRevealObserver();
  listenerMap.set(element, onReveal);
  observer.observe(element);

  return () => {
    if (listenerMap.has(element)) {
      listenerMap.delete(element);
      sharedObserver?.unobserve(element);
      if (listenerMap.size === 0 && sharedObserver) {
        sharedObserver.disconnect();
        sharedObserver = null;
      }
    }
  };
}
