import React from "react";
import Section, { Reveal, Stop } from "./Section.jsx";

export default function Contact({ profile, resumeHref }) {
  return (
    <Section id="contact" num="06" title="Contact">
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-2">
        <Reveal className="px-6 sm:px-10 lg:px-16 py-14 md:py-20 lg:border-r-2 lg:border-ink flex flex-col justify-between gap-10">
          <p
            className="font-black uppercase leading-[0.88] tracking-[-0.045em] text-ink"
            style={{ fontSize: "clamp(3.2rem, 8vw, 7rem)" }}
          >
            Say
            <br />
            hello<Stop />
          </p>

          <p className="text-lg text-sub leading-relaxed max-w-md">
            Email is the best way to reach me. Happy to talk about embedded work, on-device AI, or grad
            school at Michigan State.
          </p>
        </Reveal>

        <Reveal delay={100} className="px-6 sm:px-10 lg:px-16 py-14 md:py-20 flex flex-col justify-between gap-10 border-t-2 lg:border-t-0 border-ink">
          <div className="flex flex-col gap-3">
            <a href={`mailto:${profile.email}`} className="btn btn-primary w-full">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" />
                <path d="M22 8l-10 6L2 8" stroke="currentColor" strokeWidth="2" />
              </svg>
              Send Email
            </a>
            <a href={resumeHref} target="_blank" rel="noreferrer" className="btn btn-secondary w-full">
              Résumé (PDF)&nbsp;↗
            </a>
          </div>

          <div className="border-t-2 border-ink pt-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <div className="swiss-label text-faint mb-2.5">Email</div>
              <a
                href={`mailto:${profile.email}`}
                className="ulink text-base font-semibold text-ink hover:text-accent-ink break-all"
              >
                {profile.email}
              </a>
            </div>
            <div>
              <div className="swiss-label text-faint mb-2.5">Elsewhere</div>
              <div className="flex flex-col items-start gap-2">
                {profile.links.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="swiss-label ulink text-ink hover:text-accent-ink"
                  >
                    {s.label}&nbsp;↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
