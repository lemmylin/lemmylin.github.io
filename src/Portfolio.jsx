import React from "react";
import profile from "./data/profile.js";
import experience from "./data/experience.js";
import projects from "./data/projects.js";
import skills from "./data/skills.js";
import education from "./data/education.js";
import about from "./data/about.js";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Experience from "./components/Experience.jsx";
import Projects from "./components/Projects.jsx";
import Skills from "./components/Skills.jsx";
import Education from "./components/Education.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";

const resumeHref = `${import.meta.env.BASE_URL}Resume.pdf`;

export default function Portfolio({ onBack, landingHref, onPrefetchLanding }) {
  const [showTop, setShowTop] = React.useState(false);

  // Arriving with a section in the URL (e.g. /portfolio/#projects): React rendered after the
  // browser tried to scroll, so do it now.
  React.useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  React.useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-0 focus:top-0 focus:z-[200] focus:bg-accent focus:text-white focus:px-6 focus:py-3 focus:font-bold focus:uppercase focus:tracking-widest focus:outline-none"
      >
        Skip to content
      </a>

      <Header resumeHref={resumeHref} onBack={onBack} landingHref={landingHref} onPrefetchLanding={onPrefetchLanding} />

      <main id="main">
        <Hero profile={profile} resumeHref={resumeHref} />
        <About about={about} />
        <Education education={education} />
        <Experience experience={experience} />
        <Projects projects={projects} />
        <Skills skills={skills} />
        <Contact profile={profile} resumeHref={resumeHref} />
      </main>

      <Footer name={profile.name} />

      {/* Back to top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={`fixed bottom-6 right-6 z-40 w-11 h-11 flex items-center justify-center bg-ink text-paper border-2 border-ink transition-[opacity,transform,background-color,border-color] duration-200 hover:bg-accent hover:border-accent hover:text-white ${
          showTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5l-7 7m7-7l7 7M12 5v14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      </button>
    </>
  );
}
