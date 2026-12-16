import React from "react";
import Section, { Reveal } from "./Section.jsx";

export default function About({ about }) {
  return (
    <Section id="about" num="01" title="About">
      <div className="swiss-wrap py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="text-2xl md:text-[1.9rem] font-bold leading-[1.3] tracking-[-0.015em] text-ink mb-8">
              {about.intro}
            </p>
            <div className="space-y-5 max-w-[40rem]">
              {about.paragraphs.map((p, i) => (
                <p key={i} className="text-base md:text-[1.05rem] text-sub leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={100}>
            <p className="swiss-label text-accent-ink mb-4">Outside of school</p>
            <ul className="border-t-2 border-ink">
              {about.interests.map((item, i) => (
                <li
                  key={item}
                  className="grid grid-cols-[2rem_1fr] py-3 border-b border-rule text-sm text-sub leading-relaxed"
                >
                  <span className="text-accent-ink font-bold tabular-nums text-xs pt-0.5">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
