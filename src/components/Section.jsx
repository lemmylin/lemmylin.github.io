import React, { useEffect, useRef } from "react";

/* Fades its children up once when they scroll into view (CSS in index.css; off with reduced motion). */
export function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ "--d": `${delay}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  );
}

/* Square red full stop for display headings (Inter's own period is round) */
export function Stop() {
  return (
    <span
      className="inline-block w-[0.15em] h-[0.15em] bg-accent ml-[0.05em] align-baseline"
      aria-hidden="true"
    />
  );
}

/* Numbered label bar at the top of each section */
export function SectionHeader({ num, title, aside }) {
  return (
    <div className="border-b-2 border-ink bg-surface">
      <div className="swiss-wrap py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="font-black text-accent-ink text-sm tabular-nums">{num}</span>
          <span className="w-6 h-[2px] bg-ink flex-shrink-0" aria-hidden="true" />
          <h2 className="font-extrabold uppercase tracking-[0.18em] text-[0.78rem]">{title}</h2>
        </div>
        {aside && <span className="swiss-label text-faint hidden sm:block">{aside}</span>}
      </div>
    </div>
  );
}

export default function Section({ id, num, title, aside, children }) {
  return (
    <section id={id} className="border-b-2 border-ink">
      <SectionHeader num={num} title={title} aside={aside} />
      {children}
    </section>
  );
}
