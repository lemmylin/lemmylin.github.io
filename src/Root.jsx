import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Portfolio from "./Portfolio.jsx";

// three.js and the scene live in this chunk; visitors who go straight to /portfolio/ never load it.
const loadLanding = () => import("./landing/Landing.jsx");
const Landing = lazy(loadLanding);

const BASE = import.meta.env.BASE_URL; // "/" on lemmylin.github.io
const PORTFOLIO_PATH = `${BASE}portfolio/`;
const SECTIONS = new Set(["top", "main", "about", "education", "experience", "projects", "skills", "contact"]);

const viewFromLocation = () => (window.location.pathname.startsWith(`${BASE}portfolio`) ? "portfolio" : "landing");

function initialView() {
  // Old deep links like lemmylin.github.io/#projects should land on the portfolio section.
  if (viewFromLocation() === "landing" && SECTIONS.has(window.location.hash.slice(1))) {
    window.history.replaceState(null, "", PORTFOLIO_PATH + window.location.hash);
  }
  return viewFromLocation();
}

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export default function Root() {
  const [view, setView] = useState(initialView);
  const viewRef = useRef(view);
  const wipeRef = useRef(null);
  const busy = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    viewRef.current = view;
    document.title = view === "landing" ? "Lemmy Lin" : "Lemmy Lin · Portfolio";
  }, [view]);

  /* Page change with a wipe: a colored circle grows from where you clicked, the view swaps
     underneath it, then the panel lifts like a curtain. */
  const go = useCallback(
    async (to, { origin, push = true } = {}) => {
      if (busy.current || to === viewRef.current) return;
      busy.current = true;
      const url = to === "portfolio" ? PORTFOLIO_PATH : BASE;
      const el = wipeRef.current;
      try {
        if (reduced || !el?.animate) {
          setView(to);
          if (push) window.history.pushState({ view: to }, "", url);
          window.scrollTo(0, 0);
          return;
        }
        const o = origin || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        const r = Math.hypot(Math.max(o.x, window.innerWidth - o.x), Math.max(o.y, window.innerHeight - o.y));
        el.dataset.to = to;
        el.style.display = "grid";
        await el.animate(
          [{ clipPath: `circle(0px at ${o.x}px ${o.y}px)` }, { clipPath: `circle(${r + 2}px at ${o.x}px ${o.y}px)` }],
          { duration: 780, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" }
        ).finished;
        if (to === "landing") await loadLanding(); // so the curtain lifts onto the scene, not a spinner
        setView(to);
        if (push) window.history.pushState({ view: to }, "", url);
        window.scrollTo(0, 0);
        await frame();
        const lift = el.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], {
          duration: 760,
          easing: "cubic-bezier(0.7, 0, 0.2, 1)",
          fill: "forwards",
        });
        await lift.finished;
        el.getAnimations().forEach((a) => a.cancel());
        el.style.display = "none";
      } finally {
        busy.current = false;
      }
    },
    [reduced]
  );

  // Browser back/forward between the two pages (hash links inside the portfolio don't change the view).
  useEffect(() => {
    const onPop = () => go(viewFromLocation(), { push: false });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [go]);

  return (
    <>
      {view === "landing" ? (
        <Suspense fallback={<div className="landing-shell" />}>
          <Landing
            portfolioHref={PORTFOLIO_PATH}
            reducedMotion={reduced}
            onEnter={(origin) => go("portfolio", { origin })}
          />
        </Suspense>
      ) : (
        <Portfolio landingHref={BASE} onBack={(origin) => go("landing", { origin })} onPrefetchLanding={loadLanding} />
      )}

      <div ref={wipeRef} className="wipe" aria-hidden="true">
        <span className="wipe-word">
          <span data-for="portfolio">Portfolio</span>
          <span data-for="landing">the couch</span>
        </span>
      </div>
    </>
  );
}
