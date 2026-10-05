import React from "react";
import { motion } from "framer-motion";
import Section, { useFadeIn } from "./Section.jsx";

export default function Contact({ profile }) {
  const fade = useFadeIn();

  return (
    <Section id="contact" num="06" title="Contact">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2">
        <motion.div
          {...fade(0)}
          className="px-6 sm:px-10 lg:px-16 py-12 md:py-16 lg:border-r-4 lg:border-black flex flex-col justify-between gap-10"
        >
          <h2
            className="font-black uppercase leading-none tracking-tighter text-black"
            style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}
          >
            SAY
            <br />
            HELLO.
          </h2>

          <p className="text-lg text-gray-600 leading-relaxed max-w-md">
            Email is the best way to reach me. Happy to talk about embedded work, grad school,
            or part-time and research roles while I'm in the program.
          </p>
        </motion.div>

        <motion.div
          {...fade(0.1)}
          className="px-6 sm:px-10 lg:px-16 py-12 md:py-16 flex flex-col justify-between gap-10"
        >
          <div className="flex flex-col gap-3">
            <a href={`mailto:${profile.email}`} className="btn btn-primary w-full">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" />
                <path d="M22 8l-10 6L2 8" stroke="currentColor" strokeWidth="2" />
              </svg>
              Send Email&nbsp;→
            </a>
            <a
              href={`${import.meta.env.BASE_URL}Resume.pdf`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary w-full"
            >
              Résumé (PDF)&nbsp;↗
            </a>
          </div>

          <div className="border-t-2 border-black pt-8 grid grid-cols-2 gap-6">
            <div>
              <div className="swiss-label text-gray-500 mb-2">Email</div>
              <a
                href={`mailto:${profile.email}`}
                className="text-sm font-semibold text-black hover:text-[#ff3000] transition-colors duration-150 break-all"
              >
                {profile.email}
              </a>
            </div>
            <div>
              <div className="swiss-label text-gray-500 mb-2">Elsewhere</div>
              <div className="flex flex-col gap-1.5">
                {profile.links.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="swiss-label text-black hover:text-[#ff3000] transition-colors duration-150"
                  >
                    {s.label}&nbsp;↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
