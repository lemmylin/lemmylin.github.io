import React from "react";

/* Build date is injected by vite.config.js, so "Updated" moves with every deploy. */
const updated = new Date(__BUILD_DATE__).toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "America/Detroit",
});

export default function Footer({ name }) {
  return (
    <footer className="bg-surface">
      <div className="swiss-wrap py-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <span className="swiss-label text-ink flex items-center gap-2.5">
          <span className="w-2 h-2 bg-accent" aria-hidden="true" />
          &copy; {new Date().getFullYear()} {name}
        </span>
        <span className="flex items-center gap-5">
          <span className="swiss-label text-faint">Updated {updated}</span>
          <a
            href="https://github.com/lemmylin/lemmylin.github.io"
            target="_blank"
            rel="noreferrer"
            className="swiss-label ulink text-ink hover:text-accent-ink"
          >
            Source&nbsp;↗
          </a>
        </span>
      </div>
    </footer>
  );
}
