import React from "react";
import Section, { Reveal } from "./Section.jsx";

export default function Education({ education }) {
  return (
    <Section id="education" num="02" title="Education">
      <div className="swiss-wrap py-14 md:py-20">
        <Reveal className="border-2 border-ink">
          <div className="h-2 bg-accent" aria-hidden="true" />

          <div className="px-6 py-6 md:px-8 md:py-7 border-b-2 border-ink flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-black uppercase tracking-[-0.01em] text-2xl md:text-[2rem] leading-tight">
              {education.school}
            </h3>
            <span className="swiss-label text-faint">{education.location}</span>
          </div>

          {education.degrees.map((d, i) => (
            <div key={d.degree} className={`grid grid-cols-1 md:grid-cols-12 ${i > 0 ? "border-t-2 border-ink" : ""}`}>
              <div className="md:col-span-8 lg:col-span-9 px-6 py-6 md:p-8 md:border-r-2 border-ink">
                <p className="text-lg md:text-xl font-bold text-ink mb-3">{d.degree}</p>
                <ul className="space-y-2">
                  {d.notes.map((n) => (
                    <li key={n} className="grid grid-cols-[1.25rem_1fr] text-sm md:text-[0.95rem] text-sub leading-relaxed">
                      <span className="text-accent-ink font-bold" aria-hidden="true">—</span>
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="md:col-span-4 lg:col-span-3 px-6 py-4 md:p-8 bg-surface border-t-2 md:border-t-0 border-ink flex md:flex-col justify-between md:justify-start gap-2">
                <span className="swiss-label text-faint">{i === 0 ? "Current" : "Completed"}</span>
                <span className="font-bold text-sm md:text-base tabular-nums text-ink">{d.period}</span>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </Section>
  );
}
