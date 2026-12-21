"use client";

import { useEffect, useRef } from "react";
import { visitDesign } from "@/lib/visit-art";

type Placement = "side" | "hero" | "header" | "intro";
const captions = ["∠ACB = 90°", "x² + y² + z² = r²", "y = A sin (ωx + φ)", "V − E + F = 2", "α ≈ 137.5°", "R : r = 8 : 3"];

export function StudyArt({ place }: { place: Placement }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const mode = visitDesign();
    canvas.dataset.design = String(mode);
    if (place === "side") parent.dataset.caption = captions[mode - 1];

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const target = {x: 0, y: 0}, focus = {x: 0, y: 0};
    let visible = false, disposed = false, request = 0, last = 0, elapsed = 1.2;
    let draw: typeof import("@/lib/study-art").drawStudyArt | undefined;
    let width = 0, height = 0;
    const pointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = 2 * e.clientX / window.innerWidth - 1;
      target.y = 2 * e.clientY / window.innerHeight - 1;
    };
    const leave = () => { target.x = target.y = 0; };

    function paint(now: number) {
      request = 0;
      if (!draw || !canvas || !ctx || !visible || !width || !height || disposed || document.hidden) return;
      if (!reduced.matches) request = requestAnimationFrame(paint);
      const dt = last ? Math.min(60, now - last) : 0;
      if (last && dt < (place === "hero" ? 32 : 48)) return;
      last = now;
      elapsed += dt / 1000;
      focus.x += (target.x - focus.x) * (1 - Math.exp(-dt / 220));
      focus.y += (target.y - focus.y) * (1 - Math.exp(-dt / 220));
      ctx.clearRect(0, 0, width, height);
      draw(ctx, width, height, elapsed, document.documentElement.dataset.theme === "dark", focus, mode, place === "side");
    }

    function refresh() {
      if (request) cancelAnimationFrame(request);
      last = request = 0;
      if (visible && !document.hidden && draw) request = requestAnimationFrame(paint);
    }

    // Never force a title to wrap to make room for a decoration.
    function fitHeader() {
      if (!parent || !canvas || place !== "header") return;
      const rect = parent.getBoundingClientRect();
      const [title, tools] = Array.from(parent.children).filter(node => node !== canvas);
      const left = (title?.getBoundingClientRect().right ?? rect.right) + 18;
      const right = (tools?.getBoundingClientRect().left ?? rect.right) - 18;
      const space = Math.min(200, right - left);
      canvas.style.width = space >= 98 && rect.height > 55 ? space + "px" : "0";
      canvas.style.left = Math.max(0, left - rect.left + (right - left - space) * .68) + "px";
    }
    const sizes = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target !== canvas) { fitHeader(); continue; }
        ({width, height} = entry.contentRect);
        const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio));
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        refresh();
      }
    });
    if (place === "header") {
      sizes.observe(parent);
      for (const child of parent.children) if (child !== canvas) sizes.observe(child);
    }
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0;
      if (visible && !draw) {
        import("@/lib/study-art").then(module => {
          if (disposed) return;
          draw = module.drawStudyArt;
          refresh();
        }).catch(() => { /* A missing decoration must not block a lesson. */ });
      }
      refresh();
    }, {threshold: [0, .001]});
    visibility.observe(canvas);
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    if (place === "hero" && mode !== 1) {
      document.addEventListener("pointermove", pointer, {passive: true});
      document.addEventListener("pointerleave", leave);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(request);
      sizes.disconnect();
      visibility.disconnect();
      theme.disconnect();
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      document.removeEventListener("pointermove", pointer);
      document.removeEventListener("pointerleave", leave);
    };
  }, [place]);

  return <canvas ref={ref} aria-hidden="true" className={"study-art art-" + place} />;
}
