import React from "react";
import { motion } from "framer-motion";
import Section, { useFadeIn } from "./Section.jsx";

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
    note: "Things I build on my own time.",
  },
];

export default function Projects({ projects }) {
  return (
    <Section id="projects" num="04" title="Projects">
      {GROUPS.map((g) => (
        <div key={g.key} id={`projects-${g.key}`}>
          <div className="border-b-2 border-black">
            <div className="swiss-wrap py-8 md:py-10 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
              <div className="flex items-baseline gap-4">
                <span className="font-black text-[#ff3000] text-sm">{g.letter}</span>
                <h3
                  className="font-black uppercase tracking-tighter leading-none"
                  style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
                >
                  {g.title}
                </h3>
              </div>
              <p className="text-sm text-gray-600 max-w-md md:text-right">{g.note}</p>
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
  const fade = useFadeIn();

  return (
    <motion.article
      {...fade((i % 2) * 0.07, 16)}
      className={`group border-b-2 border-black hover:bg-black hover:text-white transition-colors duration-200 ${
        i % 2 === 0 ? "md:border-r-2" : ""
      }`}
    >
      <div className="p-6 md:p-8 h-full flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-4">
          <span className="font-black text-[#ff3000] text-sm tabular-nums">
            {String(i + 1).padStart(2, "0")}
          </span>
          {p.href && (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${p.name} (external)`}
              className="swiss-label text-gray-500 group-hover:text-gray-300 hover:!text-[#ff3000] transition-colors duration-150"
            >
              Source&nbsp;↗
            </a>
          )}
        </div>

        <h4 className="font-black uppercase tracking-tight text-lg leading-tight mb-1">{p.name}</h4>
        <p className="swiss-label text-gray-500 group-hover:text-gray-400 mb-4 transition-colors duration-200">
          {p.context}
        </p>

        <p className="text-sm text-gray-600 group-hover:text-gray-300 leading-relaxed mb-5 flex-1 transition-colors duration-200">
          {p.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span
              key={s}
              className="px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-widest border border-current opacity-50 group-hover:opacity-75 transition-opacity duration-200"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
