import React from "react";
import Section, { Reveal, Stop } from "./Section.jsx";

const GROUPS = [
  {
    key: "work",
    letter: "A",
    title: "Work",
    note: "Programs I worked on at Stoneridge. The code is proprietary, so there's nothing to link.",
  },
  {
    key: "personal",
    letter: "B",
    title: "Personal",
    note: "What I build on my own time. Most of it lives in private repos; happy to walk through any of it.",
  },
];

export default function Projects({ projects }) {
  return (
    <Section id="projects" num="04" title="Projects">
      {GROUPS.map((g) => (
        <div key={g.key} id={`projects-${g.key}`}>
          <div className="border-b-2 border-ink">
            <div className="swiss-wrap py-9 md:py-12 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="flex items-baseline gap-4">
                <span className="font-black text-accent-ink text-sm">{g.letter}</span>
                <h3
                  className="font-black uppercase tracking-[-0.04em] leading-none"
                  style={{ fontSize: "clamp(2.4rem, 6vw, 4.25rem)" }}
                >
                  {g.title}
                  <Stop />
                </h3>
                <span className="swiss-label text-faint tabular-nums">
                  {String(projects[g.key].length).padStart(2, "0")}
                </span>
              </div>
              <p className="text-sm text-sub max-w-sm md:text-right leading-relaxed">{g.note}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {projects[g.key].map((p, i) => (
              <ProjectCard key={p.name} project={p} index={i} />
            ))}
          </div>
        </div>
      ))}
    </Section>
  );
}

function ProjectCard({ project: p, index: i }) {
  return (
    <Reveal
      as="article"
      delay={(i % 2) * 70}
      className={`group relative border-b-2 border-ink transition-colors duration-300 hover:bg-block hover:text-on-block ${
        i % 2 === 0 ? "md:border-r-2" : ""
      }`}
    >
      {/* Red bar slides in along the top edge on hover */}
      <span
        className="absolute left-0 top-0 h-1 w-0 bg-accent transition-[width] duration-300 group-hover:w-full"
        aria-hidden="true"
      />

      <div className={`card-pad ${i % 2 === 0 ? "card-pad-l" : "card-pad-r"} h-full flex flex-col`}>
        <div className="flex items-start justify-between gap-3 mb-5">
          <span className="font-black text-accent-ink group-hover:text-accent text-sm tabular-nums">
            {String(i + 1).padStart(2, "0")}
          </span>
          {p.href && (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Source for ${p.name} on GitHub`}
              className="swiss-label ulink text-faint group-hover:text-on-block-sub hover:!text-accent"
            >
              Source&nbsp;↗
            </a>
          )}
        </div>

        <h4 className="font-black uppercase tracking-[-0.01em] text-lg md:text-xl leading-tight mb-1.5">{p.name}</h4>
        <p className="swiss-label text-faint group-hover:text-on-block-sub mb-5 transition-colors duration-300">
          {p.context}
        </p>

        <p className="text-sm md:text-[0.95rem] text-sub group-hover:text-on-block-sub leading-relaxed transition-colors duration-300">
          {p.description}
        </p>

        {p.note && (
          <p className="mt-4 border-l-2 border-accent pl-3 text-[0.8rem] font-medium text-ink group-hover:text-on-block leading-relaxed transition-colors duration-300">
            {p.note}
          </p>
        )}

        <div className="mt-auto pt-6 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span
              key={s}
              className="tag text-faint group-hover:text-on-block-sub group-hover:border-block-rule transition-colors duration-300"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
