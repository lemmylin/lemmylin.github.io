import React from "react";
import Section, { Reveal } from "./Section.jsx";

export default function Skills({ skills }) {
  return (
    <Section id="skills" num="05" title="Skills">
      {skills.map(({ label, items }, i) => (
        <Reveal
          key={label}
          delay={i * 40}
          className="border-b border-rule last:border-b-0 hover:bg-surface transition-colors duration-150"
        >
          <div className="swiss-wrap py-5 md:py-6 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 sm:gap-8 items-start">
            <span className="flex items-baseline gap-3">
              <span className="font-black text-xs text-accent-ink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="swiss-label text-ink">{label}</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => (
                <span key={item} className="tag text-ink hover:bg-ink hover:text-paper hover:border-ink">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </Section>
  );
}
