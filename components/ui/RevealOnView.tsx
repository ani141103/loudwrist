"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { observeRevealOnce } from "@/lib/revealObserver";

function useSharedReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observeRevealOnce(el, () => setRevealed(true));
  }, []);

  return { ref, revealed };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function RevealOnView({
  children,
  className = "",
  delayMs = 0,
}: RevealProps) {
  const { ref, revealed } = useSharedReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function RevealTableRow({
  children,
  className = "",
  delayMs = 0,
}: RevealProps) {
  const { ref, revealed } = useSharedReveal<HTMLTableRowElement>();

  return (
    <tr
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform,background-color] duration-300 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      } ${className}`}
    >
      {children}
    </tr>
  );
}
