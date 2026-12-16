import React, { useState } from "react";
import Section, { Reveal } from "./Section.jsx";

export default function Experience({ experience }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <Section id="experience" num="03" title="Experience" aside="Newest first">
      <ol>
        {experience.map((exp, i) => {
          const isOpen = openIdx === i;
          const panelId = `exp-panel-${i}`;

          return (
            <Reveal as="li" key={exp.company + exp.role} delay={i * 40} className="border-b-2 border-ink last:border-b-0">
              {/* Accordion trigger */}
              <button
                type="button"
                className={`group w-full text-left transition-colors duration-200 ${
                  isOpen ? "bg-block text-on-block" : "bg-paper hover:bg-surface"
                }`}
                onClick={() => setOpenIdx(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                aria-controls={panelId}
              >
                <div className="swiss-wrap py-5 md:py-6 grid grid-cols-[auto_1fr_auto] items-start gap-x-4 md:gap-x-6">
                  <span className="font-black text-xs text-accent-ink pt-1 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <h3 className="font-black uppercase tracking-[-0.01em] text-base md:text-xl leading-snug">
                      {exp.role}
                    </h3>
                    <p className={`text-sm mt-1 font-medium ${isOpen ? "text-on-block-sub" : "text-sub"}`}>
                      {exp.company}
                      {exp.team && <span className="hidden sm:inline">&nbsp;·&nbsp;{exp.team}</span>}
                      <span className="hidden md:inline">&nbsp;·&nbsp;{exp.location}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    <span className={`hidden sm:block text-xs font-semibold tabular-nums ${isOpen ? "text-on-block-sub" : "text-faint"}`}>
                      {exp.period}
                    </span>
                    <span
                      className={`flex items-center justify-center w-8 h-8 border-2 transition-[border-color,color,background-color] duration-300 ${
                        isOpen
                          ? "border-accent bg-accent text-white"
                          : "border-current group-hover:border-accent group-hover:text-accent-ink"
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                      >
                        <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
                      </svg>
                    </span>
                  </div>
                </div>
              </button>

              {/* Panel: grid-rows 0fr → 1fr animates to the content's real height */}
              <div
                id={panelId}
                role="region"
                aria-label={`${exp.role}, ${exp.company}`}
                className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] bg-block text-on-block"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                inert={isOpen ? undefined : ""}
              >
                <div className="overflow-hidden">
                  <div className="swiss-wrap pb-8 md:pb-10">
                    <div className="border-t border-block-rule pt-6 md:pl-[2.75rem] grid gap-6 lg:grid-cols-12">
                      <div className="lg:col-span-8">
                        <p className="sm:hidden swiss-label text-on-block-sub mb-1">{exp.period}</p>
                        {exp.team && <p className="sm:hidden text-sm text-on-block-sub mb-4">{exp.team}</p>}
                        <ul className="space-y-3">
                          {exp.bullets.map((b, j) => (
                            <li key={j} className="grid grid-cols-[1.25rem_1fr] text-sm md:text-[0.95rem] text-on-block-sub leading-relaxed">
                              <span className="text-accent font-bold" aria-hidden="true">—</span>
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {exp.tags?.length > 0 && (
                        <div className="lg:col-span-4">
                          <p className="swiss-label text-on-block-sub mb-3">Stack</p>
                          <div className="flex flex-wrap gap-1.5">
                            {exp.tags.map((t) => (
                              <span key={t} className="tag text-on-block-sub hover:text-accent hover:border-accent">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </ol>
    </Section>
  );
}
