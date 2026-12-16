import React, { useState, useEffect, useRef } from "react";

const NAV = [
  { href: "#about",      label: "About" },
  { href: "#education",  label: "Education" },
  { href: "#experience", label: "Experience" },
  { href: "#projects",   label: "Projects" },
  { href: "#skills",     label: "Skills" },
  { href: "#contact",    label: "Contact" },
];

export default function Header({ resumeHref }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["top", ...NAV.map((n) => n.href.slice(1))];
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive("#" + e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    const onClick = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [menuOpen]);

  return (
    <header
      ref={menuRef}
      className={`fixed top-0 left-0 right-0 z-50 border-b-2 transition-[border-color,background-color] duration-200 ${
        scrolled || menuOpen
          ? "border-ink bg-paper/90 backdrop-blur-md backdrop-saturate-150"
          : "border-transparent bg-paper"
      }`}
    >
      <div className="swiss-wrap flex items-center justify-between h-14">
        {/* Logotype */}
        <a href="#top" aria-label="Lemmy Lin, back to top" className="group flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 bg-accent transition-transform duration-200 group-hover:rotate-45" aria-hidden="true" />
          <span className="text-sm font-black uppercase tracking-[0.2em] group-hover:text-accent-ink transition-colors duration-150">
            Lemmy Lin
          </span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              aria-current={active === href ? "true" : undefined}
              className={`swiss-label relative py-1 transition-colors duration-150 ${
                active === href ? "text-accent-ink" : "text-ink hover:text-accent-ink"
              }`}
            >
              {label}
              <span
                className={`absolute left-0 -bottom-0.5 h-[2px] bg-accent transition-all duration-200 ${
                  active === href ? "w-full" : "w-0"
                }`}
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <a href={resumeHref} target="_blank" rel="noreferrer" className="hidden lg:inline-flex btn btn-secondary h-9 px-4">
            Résumé&nbsp;↗
          </a>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="lg:hidden w-10 h-10 flex items-center justify-center border-2 border-ink hover:bg-ink hover:text-paper transition-colors duration-150"
          >
            {menuOpen ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-nav" className="lg:hidden border-t-2 border-ink bg-paper">
          <div className="swiss-wrap py-2 flex flex-col">
            {NAV.map(({ href, label }, i) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-4 py-3.5 border-b border-rule swiss-label transition-colors duration-150 ${
                  active === href ? "text-accent-ink" : "text-ink hover:text-accent-ink"
                }`}
              >
                <span className="text-accent-ink tabular-nums w-5">{String(i + 1).padStart(2, "0")}</span>
                {label}
              </a>
            ))}
            <a
              href={resumeHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className="py-3.5 swiss-label text-ink hover:text-accent-ink transition-colors duration-150"
            >
              Résumé (PDF)&nbsp;↗
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
