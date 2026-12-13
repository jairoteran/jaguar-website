"use client";
import { useEffect } from "react";
/** Image drift stays inside the service photograph and never moves the controls. */
export function useOfferMotion() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-service-motion]"),
    );
    const visible = new Set<HTMLElement>();
    let frame = 0;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    const update = () => {
      frame = 0;
      if (media.matches) return;
      const height = window.innerHeight;
      const distance = window.innerWidth <= 700 ? 12 : 24;
      const values = Array.from(visible, (node) => {
        const rect = node.getBoundingClientRect();
        return {
          node,
          drift:
            (1 - clamp((height - rect.top) / (height + rect.height)) * 2) *
            distance,
        };
      });
      for (const { node, drift } of values) {
        node.style.setProperty("--service-drift", `${drift.toFixed(2)}px`);
      }
    };
    const schedule = () => {
      if (!frame && !media.matches) frame = requestAnimationFrame(update);
    };
    const reset = () => {
      if (media.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        nodes.forEach((node) => {
          node.style.removeProperty("--service-drift");
        });
      } else schedule();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(node);
          else visible.delete(node);
        }
        schedule();
      },
      { rootMargin: "80px" },
    );
    nodes.forEach((node) => observer.observe(node));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", reset);
      nodes.forEach((node) => {
        node.style.removeProperty("--service-drift");
      });
    };
  }, []);
}
