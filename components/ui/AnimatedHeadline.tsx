"use client";

import { useEffect, useRef } from "react";
import { observeRevealOnce } from "@/lib/revealObserver";

interface AnimatedHeadlineProps {
  text: string;
  as?: "h1" | "h2";
  className?: string;
  immediate?: boolean;
}

export function AnimatedHeadline({
  text,
  as = "h2",
  className = "",
  immediate = false,
}: AnimatedHeadlineProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (immediate) {
      el.setAttribute("data-headline-revealed", "true");
      return;
    }

    return observeRevealOnce(el, () => {
      el.setAttribute("data-headline-revealed", "true");
    });
  }, [immediate]);

  const Tag = as;
  const words = text.trim().split(/\s+/);
  const perWord = text.length > 14;
  const totalUnits = perWord
    ? words.length
    : words.reduce((acc, w) => acc + w.length, 0);
  // Keep full reveal <= 560ms (240ms anim + max 320ms stagger)
  const stepMs =
    totalUnits > 1
      ? Math.min(perWord ? 60 : 34, Math.floor(320 / (totalUnits - 1)))
      : 0;

  const wordStartOffsets = words.reduce<number[]>((offsets, word, idx) => {
    offsets.push(idx === 0 ? 0 : offsets[idx - 1] + words[idx - 1].length);
    return offsets;
  }, []);

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wIdx) => {
          if (perWord) {
            const delay = wIdx * stepMs;
            return (
              <span key={`${word}-${wIdx}`}>
                <span
                  style={{ animationDelay: `${delay}ms` }}
                  className="lw-headline-part inline-block whitespace-nowrap"
                >
                  {word}
                </span>
                {wIdx < words.length - 1 ? " " : null}
              </span>
            );
          }

          const chars = word.split("");
          const startIdx = wordStartOffsets[wIdx] ?? 0;
          return (
            <span key={`${word}-${wIdx}`}>
              <span className="inline-block whitespace-nowrap">
                {chars.map((char, cIdx) => {
                  const delay = (startIdx + cIdx) * stepMs;
                  return (
                    <span
                      key={`${char}-${cIdx}`}
                      style={{ animationDelay: `${delay}ms` }}
                      className="lw-headline-part inline-block"
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
              {wIdx < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
