import React from "react";
import { Stop } from "./Section.jsx";

const Arrow = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

export default function Hero({ profile, resumeHref }) {
  const photo = import.meta.env.BASE_URL + profile.photo.base;
  const sizes = "(min-width: 1024px) 380px, (min-width: 640px) 60vw, 100vw";

  return (
    <section id="top" className="relative border-b-2 border-ink min-h-[100svh] flex flex-col pt-14 overflow-hidden">
      {/* Grid texture, fading out toward the bottom */}
      <div className="swiss-grid fade-down absolute inset-0 pointer-events-none" aria-hidden="true" />

      <div className="relative swiss-wrap w-full flex-1 py-10 md:py-14 flex flex-col">
        {/* Status label */}
        <div className="rise flex items-center gap-3 mb-8 md:mb-10">
          <span className="relative flex w-2 h-2 flex-shrink-0" aria-hidden="true">
            <span className="absolute inset-0 bg-accent animate-ping opacity-60 motion-reduce:hidden" />
            <span className="relative w-2 h-2 bg-accent" />
          </span>
          <span className="swiss-label text-accent-ink">{profile.status}</span>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: text block */}
          <div className="lg:col-span-8 flex flex-col">
            <h1
              className="rise font-black uppercase leading-[0.86] tracking-[-0.045em] text-ink"
              style={{ fontSize: "clamp(4.2rem, 12.5vw, 10.5rem)", "--d": "60ms" }}
            >
              Lemmy{" "}
              <br />
              Lin<Stop />
            </h1>

            <div className="grow-x h-1.5 w-16 bg-accent mt-7 mb-6" style={{ "--d": "380ms" }} aria-hidden="true" />

            <p className="rise swiss-label text-ink mb-4 !text-[0.74rem] !tracking-[0.18em]" style={{ "--d": "420ms" }}>
              {profile.title}
            </p>

            <p className="rise text-base md:text-lg text-sub leading-relaxed max-w-[44rem] mb-10" style={{ "--d": "480ms" }}>
              {profile.tagline}
            </p>

            <div className="rise flex flex-wrap gap-3 mb-12" style={{ "--d": "540ms" }}>
              <a href="#projects" className="btn btn-primary">
                See Projects
                <Arrow />
              </a>
              <a href={resumeHref} target="_blank" rel="noreferrer" className="btn btn-secondary">
                View Résumé&nbsp;↗
              </a>
            </div>

            {/* Stats */}
            <dl className="rise grid grid-cols-2 sm:grid-cols-4 border-t-2 border-ink mt-auto" style={{ "--d": "600ms" }}>
              {profile.stats.map(({ num, label }, i) => (
                <div
                  key={label}
                  className={[
                    "py-5 flex flex-col-reverse",
                    i % 2 === 1 ? "border-l-2 border-ink pl-5" : "pr-5",
                    i >= 2 ? "border-t-2 border-ink sm:border-t-0" : "",
                    i === 2 ? "sm:border-l-2 sm:pl-5" : "",
                  ].join(" ")}
                >
                  <dt className="swiss-label text-faint mt-2">{label}</dt>
                  <dd className="font-black text-3xl md:text-[2.6rem] leading-none tracking-tight tabular-nums text-ink">
                    {num}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: photo + meta card */}
          <div className="rise lg:col-span-4 w-full max-w-[420px] lg:max-w-none" style={{ "--d": "200ms" }}>
            <figure className="relative border-2 border-ink bg-surface">
              <picture>
                <source type="image/webp" srcSet={`${photo}-640.webp 640w, ${photo}-1200.webp 1200w`} sizes={sizes} />
                <img
                  src={`${photo}-640.jpg`}
                  srcSet={`${photo}-640.jpg 640w, ${photo}-1200.jpg 1200w`}
                  sizes={sizes}
                  width="1200"
                  height="1200"
                  alt={profile.photo.alt}
                  fetchpriority="high"
                  className="block w-full aspect-square object-cover"
                />
              </picture>
              <figcaption className="absolute left-0 bottom-0 bg-ink text-paper swiss-label px-3 py-2">
                {profile.photo.caption}
              </figcaption>
            </figure>

            <div className="border-2 border-t-0 border-ink bg-surface">
              <dl className="divide-y divide-rule">
                {profile.now.map(({ label, value }) => (
                  <div key={label} className="px-5 py-3.5">
                    <dt className="swiss-label text-faint mb-1">{label}</dt>
                    <dd className="text-sm font-semibold leading-snug">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t-2 border-ink px-5 py-3.5 flex flex-wrap gap-x-5 gap-y-2">
                <a href={`mailto:${profile.email}`} className="swiss-label ulink text-ink hover:text-accent-ink">
                  Email
                </a>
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
        </div>
      </div>
    </section>
  );
}
