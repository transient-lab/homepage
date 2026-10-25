"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** One quiet entrance. Content remains visible without JavaScript. */
export default function Reveal({ children, className = "", delay = 0, stagger = false }: {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window) || !element.animate) return;
    const targets = stagger ? Array.from(element.children) : [element];
    const animations: Animation[] = [];
    const played = new Set<Element>();

    const reveal = (target: Element, index = 0, immediate = false) => {
      target.removeAttribute("data-reveal-pending");
      if (played.has(target)) return;
      played.add(target);
      if (immediate || motion.matches) return;
        animations.push(target.animate([
          { opacity: 0, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ], {
          duration: 600,
          delay: Math.min(delay, 160) + (stagger ? Math.min(index * 65, 240) : 0),
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        }));
    };
    const observer = new IntersectionObserver((entries) => {
      entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
        reveal(entry.target, index);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -48px 0px" });
    targets.forEach((target, index) => {
      const bounds = target.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) reveal(target, index);
      else {
        target.setAttribute("data-reveal-pending", "");
        observer.observe(target);
      }
    });
    const showOnFocus = () => {
      targets.forEach(target => reveal(target, 0, true));
      animations.forEach(animation => animation.cancel());
    };
    const onPreferenceChange = () => {
      if (motion.matches) {
        showOnFocus();
        observer.disconnect();
      }
    };
    element.addEventListener("focusin", showOnFocus);
    motion.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect();
      animations.forEach(animation => animation.cancel());
      targets.forEach(target => target.removeAttribute("data-reveal-pending"));
      element.removeEventListener("focusin", showOnFocus);
      motion.removeEventListener("change", onPreferenceChange);
    };
  }, [delay, stagger]);

  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}
