"use client";

import { useEffect } from "react";

const TRAIL_COUNT = 8;

const TEXT_FIELD =
    "input:not([type]), input[type='text'], input[type='search'], input[type='email'], input[type='url'], input[type='password'], input[type='number'], textarea, [contenteditable='true']";

const INTERACTIVE =
    "a, button, label, summary, select, input, [role='button']";

type Hover = "idle" | "link" | "drag" | "text";

export default function CustomCursor() {
    useEffect(() => {
        const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
        const forced = window.matchMedia("(forced-colors: active)");
        if (!fine.matches || forced.matches) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const root = document.documentElement;

        const layer = document.createElement("div");
        layer.className = "lw-cursor-layer";
        layer.setAttribute("aria-hidden", "true");
        layer.dataset.visible = "false";
        layer.dataset.idle = "false";
        layer.dataset.state = "idle";

        const dots: HTMLDivElement[] = [];
        if (!reduced) {
            for (let i = 0; i < TRAIL_COUNT; i++) {
                const dot = document.createElement("div");
                dot.className = "lw-cursor-trail";
                dot.style.setProperty("--i", String(i));
                layer.appendChild(dot);
                dots.push(dot);
            }
        }

        const ring = document.createElement("div");
        ring.className = "lw-cursor";
        const glass = document.createElement("div");
        glass.className = "lw-cursor-glass";
        ring.appendChild(glass);
        layer.appendChild(ring);
        document.body.appendChild(layer);

        const ringPos = { x: 0, y: 0 };
        const trailPos = dots.map(() => ({ x: 0, y: 0 }));
        let targetX = 0;
        let targetY = 0;
        let hasPosition = false;
        let raf = 0;
        let idleTimer = 0;
        let hover: Hover = "idle";
        let pressed = false;

        const place = (el: HTMLElement, x: number, y: number) => {
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        };

        const syncState = () => {
            const next = hover === "text" ? "text" : pressed ? "press" : hover;
            if (layer.dataset.state !== next) layer.dataset.state = next;
        };

        const tick = () => {
            raf = 0;
            const k = reduced ? 1 : 0.38;
            ringPos.x += (targetX - ringPos.x) * k;
            ringPos.y += (targetY - ringPos.y) * k;
            let busy =
                Math.abs(targetX - ringPos.x) + Math.abs(targetY - ringPos.y) > 0.3;
            place(ring, ringPos.x, ringPos.y);

            let prevX = ringPos.x;
            let prevY = ringPos.y;
            for (let i = 0; i < dots.length; i++) {
                const p = trailPos[i];
                p.x += (prevX - p.x) * 0.34;
                p.y += (prevY - p.y) * 0.34;
                if (Math.abs(prevX - p.x) + Math.abs(prevY - p.y) > 0.3) busy = true;
                place(dots[i], p.x, p.y);
                prevX = p.x;
                prevY = p.y;
            }
            if (busy) raf = requestAnimationFrame(tick);
        };

        const kick = () => {
            if (!raf) raf = requestAnimationFrame(tick);
        };

        const onMove = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            targetX = e.clientX;
            targetY = e.clientY;

            if (!hasPosition) {
                hasPosition = true;
                ringPos.x = targetX;
                ringPos.y = targetY;
                trailPos.forEach((p) => {
                    p.x = targetX;
                    p.y = targetY;
                });
                place(ring, targetX, targetY);
                dots.forEach((d) => place(d, targetX, targetY));
                root.setAttribute("data-cursor", "on");
            }

            if (layer.dataset.visible !== "true") layer.dataset.visible = "true";
            if (layer.dataset.idle !== "false") layer.dataset.idle = "false";

            const el = e.target instanceof Element ? e.target : null;
            let next: Hover = "idle";
            if (el) {
                if (el.closest(TEXT_FIELD)) next = "text";
                else if (el.closest(INTERACTIVE)) next = "link";
                else if (el.closest("[data-cursor-drag]")) next = "drag";
            }
            if (next !== hover) {
                hover = next;
                syncState();
            }

            window.clearTimeout(idleTimer);
            idleTimer = window.setTimeout(() => {
                layer.dataset.idle = "true";
            }, 160);
            kick();
        };

        const onDown = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            pressed = true;
            syncState();
        };
        const onUp = () => {
            pressed = false;
            syncState();
        };
        const hide = () => {
            layer.dataset.visible = "false";
        };
        const onOut = (e: MouseEvent) => {
            if (!e.relatedTarget) hide();
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onDown, { passive: true });
        window.addEventListener("pointerup", onUp, { passive: true });
        window.addEventListener("pointercancel", onUp, { passive: true });
        window.addEventListener("blur", hide);
        document.addEventListener("mouseout", onOut);

        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerdown", onDown);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            window.removeEventListener("blur", hide);
            document.removeEventListener("mouseout", onOut);
            window.clearTimeout(idleTimer);
            if (raf) cancelAnimationFrame(raf);
            layer.remove();
            root.removeAttribute("data-cursor");
        };
    }, []);

    return null;
}