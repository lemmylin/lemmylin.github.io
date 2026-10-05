import React from "react";
import { motion } from "framer-motion";
import Section, { useFadeIn } from "./Section.jsx";

export default function Skills({ skills }) {
  const fade = useFadeIn();

  return (
    <Section id="skills" num="05" title="Skills">
      {skills.map(({ label, items }, i) => (
        <motion.div
          key={label}
          {...fade(i * 0.04, 0)}
          className="border-b border-black last:border-b-0 hover:bg-[#f2f2f2] transition-colors duration-150"
        >
          <div className="swiss-wrap py-5 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-3 sm:gap-8 items-start">
            <span className="swiss-label text-[#ff3000] sm:pt-1">{label}</span>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => (
                <span key={item} className="tag">{item}</span>
              ))}
            </div>
          </div>
        </motion.div>
      ))}
    </Section>
  );
}
