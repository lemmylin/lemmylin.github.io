import React from "react";
import { motion } from "framer-motion";
import Section, { useFadeIn } from "./Section.jsx";

export default function Education({ education }) {
  const fade = useFadeIn();

  return (
    <Section id="education" num="02" title="Education">
      <div className="swiss-wrap py-12 md:py-16">
        <motion.div {...fade(0)} className="border-4 border-black">
          <div className="h-2 bg-[#ff3000]" aria-hidden="true" />

          <div className="p-8 border-b-2 border-black flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-black uppercase tracking-tight text-2xl md:text-3xl leading-tight">
              {education.school}
            </h3>
            <span className="swiss-label text-gray-500">{education.location}</span>
          </div>

          {education.degrees.map((d, i) => (
            <div
              key={d.degree}
              className={`grid grid-cols-1 md:grid-cols-3 ${i > 0 ? "border-t-2 border-black" : ""}`}
            >
              <div className="md:col-span-2 p-8 md:border-r-2 border-black">
                <p className="text-lg font-bold text-black mb-3">{d.degree}</p>
                <ul className="space-y-2">
                  {d.notes.map((n) => (
                    <li key={n} className="flex gap-2.5 text-sm text-gray-700 leading-relaxed">
                      <span className="text-[#ff3000] font-bold flex-shrink-0">—</span>
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="px-8 py-5 md:p-8 bg-[#f2f2f2] swiss-dots border-t-2 md:border-t-0 border-black">
                <span className="swiss-label text-[#ff3000]">{d.period}</span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </Section>
  );
}
