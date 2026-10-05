import React from "react";
import { motion } from "framer-motion";
import Section, { useFadeIn } from "./Section.jsx";

export default function About({ about }) {
  const fade = useFadeIn();

  return (
    <Section id="about" num="01" title="About">
      <div className="swiss-wrap py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
          <motion.div className="lg:col-span-3" {...fade(0)}>
            <p className="text-xl md:text-2xl font-semibold leading-relaxed text-black mb-6">
              {about.intro}
            </p>
            <div className="space-y-4">
              {about.paragraphs.map((p, i) => (
                <p key={i} className="text-base text-gray-600 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </motion.div>

          <motion.div className="lg:col-span-2" {...fade(0.08)}>
            <p className="swiss-label text-[#ff3000] mb-4">Outside of school</p>
            <ul className="border-t-2 border-black">
              {about.interests.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 py-3 border-b border-black text-sm text-gray-700 leading-relaxed"
                >
                  <span className="text-[#ff3000] font-bold flex-shrink-0">—</span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
