import React from "react";
import { useReducedMotion } from "framer-motion";

export const ease = [0, 0, 0.2, 1];

/* Scroll-triggered fade-up; returns no-op props when reduced motion is on */
export function useFadeIn() {
  const reduce = useReducedMotion();
  return (delay = 0, y = 14) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-8% 0px" },
          transition: { duration: 0.35, delay, ease },
        };
}

/* Numbered gray label bar at the top of each section */
export function SectionHeader({ num, title }) {
  return (
    <div className="border-b-2 border-black bg-[#f2f2f2] swiss-diagonal">
      <div className="swiss-wrap py-5 flex items-center gap-4">
        <span className="font-black text-[#ff3000] text-sm tabular-nums">{num}</span>
        <span className="w-4 h-px bg-black flex-shrink-0" aria-hidden="true" />
        <h2 className="font-black uppercase tracking-widest text-xs">{title}</h2>
      </div>
    </div>
  );
}

export default function Section({ id, num, title, children }) {
  return (
    <section id={id} className="border-b-4 border-black">
      <SectionHeader num={num} title={title} />
      {children}
    </section>
  );
}
