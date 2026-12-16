import React, { useEffect, useRef, useState } from "react";
import "./landing.css";

const WORDS = ["firmware for cars", "on-device AI", "Swift apps for my Mac", "MCP servers", "excuses to pet cats"];
const NAME = "Lemmy Lin";

function useLansingTime() {
  const fmt = useRef(new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Detroit" }));
  const [now, setNow] = useState(() => fmt.current.format(new Date()));
  useEffect(() => {
    const id = setInterval(() => setNow(fmt.current.format(new Date())), 15000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Paw(props) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" {...props}>
      <ellipse cx="12" cy="16" rx="5" ry="4.2" fill="currentColor" />
      <ellipse cx="5.5" cy="10" rx="2" ry="2.6" fill="currentColor" />
      <ellipse cx="9.5" cy="6.5" rx="2" ry="2.7" fill="currentColor" />
      <ellipse cx="14.5" cy="6.5" rx="2" ry="2.7" fill="currentColor" />
      <ellipse cx="18.5" cy="10" rx="2" ry="2.6" fill="currentColor" />
    </svg>
  );
}

export default function Landing({ onEnter, portfolioHref, reducedMotion }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const sceneRef = useRef(null);
  const ctaRef = useRef(null);
  const cursorRef = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | ready | fallback
  const [hover, setHover] = useState(null);
  const [pets, setPets] = useState(0);
  const [word, setWord] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const time = useLansingTime();

  // Lock page scroll while the landing is up.
  useEffect(() => {
    document.documentElement.classList.add("landing-lock");
    return () => document.documentElement.classList.remove("landing-lock");
  }, []);

  // Load three.js only now, then build the scene.
  useEffect(() => {
    let cancelled = false;
    let ctl = null;
    import("./scene.js")
      .then(({ createScene }) =>
        createScene({
          canvas: canvasRef.current,
          overlay: overlayRef.current,
          reducedMotion,
          onReady: () => !cancelled && setStatus("ready"),
          onHover: (label) => !cancelled && setHover(label),
          onPet: (n) => !cancelled && setPets(n),
          onError: () => !cancelled && setStatus("fallback"),
        })
      )
      .then((c) => {
        if (cancelled) c.dispose();
        else {
          ctl = c;
          sceneRef.current = c;
        }
      })
      .catch((err) => {
        console.warn("3D scene unavailable, showing the flat version.", err);
        if (!cancelled) setStatus("fallback");
      });
    return () => {
      cancelled = true;
      ctl?.dispose();
      sceneRef.current = null;
    };
  }, [reducedMotion]);

  // Rotating "I build ___" line.
  useEffect(() => {
    const id = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2400);
    return () => clearInterval(id);
  }, []);

  // Custom cursor (fine pointers only): a dot plus a ring that trails it and shows labels.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || reducedMotion) return;
    const el = cursorRef.current;
    const root = rootRef.current;
    if (!el || !root) return;
    root.classList.add("has-cursor");
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf;
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = "1";
    };
    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--y", `${y}px`);
      el.style.setProperty("--rx", `${rx}px`);
      el.style.setProperty("--ry", `${ry}px`);
      raf = requestAnimationFrame(tick);
    };
    const hide = () => (el.style.opacity = "0");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      root.classList.remove("has-cursor");
    };
  }, [reducedMotion]);

  // Magnetic CTA.
  const onCtaMove = (e) => {
    if (reducedMotion) return;
    const b = ctaRef.current.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2);
    const dy = e.clientY - (b.top + b.height / 2);
    ctaRef.current.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
  };
  const onCtaLeave = () => (ctaRef.current.style.transform = "");

  const enter = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let new-tab clicks through
    e.preventDefault();
    if (leaving) return;
    setLeaving(true);
    const r = e.currentTarget.getBoundingClientRect();
    sceneRef.current?.exit();
    onEnter({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  const cursorLabel = hover || null;

  return (
    <div ref={rootRef} className={`landing ${status} ${leaving ? "leaving" : ""}`}>
      <canvas ref={canvasRef} className="landing-canvas" aria-hidden="true" />
      <div ref={overlayRef} className="landing-bubbles" aria-hidden="true" />
      <div className="landing-flat" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>

      <p className="sr-only">
        An animated 3D illustration: Lemmy sits on a couch on a small floating island at night, petting his two cats:
        Ash, a gray cat curled up and purring, and Mia, a brown tabby-and-white cat watching you.
      </p>

      {/* top bar */}
      <header className="landing-top">
        <div className="landing-meta">
          <span className="dot" aria-hidden="true" />
          <span>Lansing, MI</span>
          <span className="sep" aria-hidden="true">/</span>
          <span className="tabular-nums">{time}</span>
        </div>
        <a href={portfolioHref} onClick={enter} className="landing-skip">
          Portfolio <span aria-hidden="true">→</span>
        </a>
      </header>

      {/* headline + CTA */}
      <main className="landing-copy">
        <p className="landing-eyebrow">Embedded engineer → CS grad student</p>
        <h1 className="landing-name" aria-label={NAME}>
          {[...NAME].map((ch, i) => (
            <span key={i} className="ch" style={{ "--i": i }} aria-hidden="true">
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h1>
        <p className="landing-line">
          I build{" "}
          <span className="landing-word" aria-live="polite">
            <span key={word} className="w">
              {WORDS[word]}
            </span>
          </span>
          <span className="sr-only">.</span>
        </p>
        <div className="landing-cta-wrap" onMouseMove={onCtaMove} onMouseLeave={onCtaLeave}>
          <a ref={ctaRef} href={portfolioHref} onClick={enter} className="landing-cta">
            <span>Enter the portfolio</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
            </svg>
          </a>
          <span className="landing-or">
            or stay: drag to look around, tap Ash and Mia
          </span>
        </div>
      </main>

      {/* bottom-right: hints + pet counter */}
      <aside className="landing-hud" aria-hidden="true">
        <span className="pets">
          <Paw /> <span className="tabular-nums">{pets}</span> pets so far
        </span>
      </aside>

      <div className="landing-loader" aria-hidden="true">
        <span>warming up the couch</span>
      </div>

      <div ref={cursorRef} className="landing-cursor" aria-hidden="true">
        <span className="c-dot" />
        <span className={`c-ring ${cursorLabel ? "on" : ""}`}>{cursorLabel && <em>{cursorLabel}</em>}</span>
      </div>
    </div>
  );
}
