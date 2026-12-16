// Work = things I did for an employer or client (code is proprietary, so no links).
// Personal = things I build on my own time (private repos unless there's an href).
const projects = {
  work: [
    {
      name: "Park Lock Actuator",
      context: "Stoneridge · Aisin",
      description:
        "Actuator control firmware on Infineon AURIX TC27x with EB tresos and AUTOSAR Classic. PID tuning, a self-tuning control algorithm, park-position learning, and torque/PWM inhibit logic. Also refactored the state and fault-handling state machines.",
      stack: ["C", "AUTOSAR Classic", "EB tresos", "AURIX TC27x"],
    },
    {
      name: "Transmission Control Module",
      context: "Stoneridge · Geely/Volvo",
      description:
        "My main coordination role. Owned 200+ Jira issues across 36 feature branches, ran daily stand-ups with TCS and KPIT, and synced weekly with the China team to hold milestones and budget. Supported ASPICE Level 2 readiness and customer/assessor reviews.",
      stack: ["C", "SVN", "Jira", "ASPICE"],
    },
    {
      name: "Automatic Transmission Controller",
      context: "Stoneridge · GM Corvette",
      description:
        "Integrated a shift-quality motor control algorithm into the production controller, which improved shift time and reduced position overshoot. Supported on-site validation at GM.",
      stack: ["C", "Motor control", "CAN"],
    },
    {
      name: "Hall-Effect Sensing Migration",
      context: "Stoneridge · Amsted",
      description:
        "Moved position sensing from SENT decoding to a ratiometric ADC (Allegro A1308) on an NXP S32K312, including configuring the S32K3 RTD/ADC drivers in S32 Design Studio.",
      stack: ["C", "NXP S32K312", "ADC", "S32DS"],
    },
    {
      name: "SENT-to-CAN Bridge",
      context: "Stoneridge · Internal bench tool",
      description:
        "Reads SENT sensor frames (3- and 6-nibble) and rebroadcasts the fields on remappable CAN IDs, so sensors can be watched and logged on the bench without disturbing existing bus traffic.",
      stack: ["C", "SENT", "CAN", "Arduino"],
    },
    {
      name: "Tachograph Motion Sensor",
      context: "Stoneridge · Concept",
      description:
        "Requirements matrix and prototype software concept for an ISO 16844-3 speed/distance sensor. The product was later deprioritized.",
      stack: ["ISO 16844-3", "Requirements"],
    },
  ],
  personal: [
    {
      name: "Murmur",
      context: "macOS app · 2026",
      description:
        "Speech-to-text for the Mac that keeps the work on the Apple Neural Engine. Transcribes files, stitches a lecture recorded in several chunks into one transcript, records Zoom and Teams calls with speaker labels and live captions, and does system-wide dictation. Nothing leaves the machine.",
      note: "A 78-minute lecture, stitched with speaker labels, in 54 seconds on an M5 Pro.",
      stack: ["Swift", "SwiftUI", "Core ML", "Core Audio"],
    },
    {
      name: "notebot",
      context: "Study assistant · 2026",
      description:
        "Ask questions about your own class notes and get cited answers from a model running locally. Notes and PDFs go into a SQLite index; each question runs a keyword search and a vector search, fuses them, and reranks before the model answers. Spots multiple-choice questions and reads pasted screenshots.",
      note: "Benchmarked local models on 20 algorithms MCQs and 6 proofs. A speculative-decoding drafter took the default model from 78 to 113 tokens/s.",
      stack: ["Python", "MLX", "SQLite", "Swift"],
    },
    {
      name: "Errand",
      context: "Phone agent · 2026",
      description:
        "Makes simple phone calls for me, like checking on an order or moving an appointment, from my Google Voice number, and texts me when it needs a decision. Speech recognition runs on the Neural Engine, Claude handles the conversation with a self-hosted model as backup, and a local TTS model speaks.",
      note: "Won't read out card or bank numbers or agree to charges the task didn't allow, says it's an AI when asked, and hands the call to me if anything seems off.",
      stack: ["Swift", "Python", "Parakeet", "Chatterbox"],
    },
    {
      name: "gvoice",
      context: "Library + MCP server · 2026",
      description:
        "An unofficial Google Voice toolkit written from scratch against the current web client: a Python library, CLI, REST API, and MCP server for texts, voicemail, and two-way calls over SIP and WebRTC. Errand is built on it.",
      note: "About 220 offline tests against fakes of Google's payloads, plus allow-lists, rate limits, and an audit log for agents.",
      stack: ["Python", "asyncio", "aiortc", "MCP"],
    },
    {
      name: "MSU Mail & Calendar Connector",
      context: "MCP server · 2026",
      description:
        "A Model Context Protocol connector that gives an AI assistant access to my MSU mailbox and calendars. It reads mail and calendars and saves email drafts; it never sends. A second connector does the same for my Obsidian vault, behind the same passphrase + authenticator sign-in.",
      stack: ["Python", "TypeScript", "OAuth", "EventKit"],
    },
    {
      name: "Home Server",
      context: "Mac mini M4",
      description:
        "Runs Docker, Ollama for local LLMs, TeslaMate, and the connectors above, reached only through Tailscale. It also serves a 35B mixture-of-experts model from a llama.cpp build tuned to fit in 16 GB of memory.",
      note: "On my laptop, a small proxy saves each chat's KV cache to the SSD, so returning to a 9K-token conversation takes 1.3 s instead of 33 s.",
      stack: ["Docker", "Ollama", "llama.cpp", "Tailscale"],
    },
    {
      name: "Pocket TV",
      context: "iOS app · 2026",
      description:
        "Turns an iPhone into a streaming stick for hotel TVs. Over HDMI or AirPlay the TV gets its own 10-foot interface, and the phone becomes the remote: touchpad, D‑pad, and keyboard. The remote layout adapts to foldable hinge postures.",
      stack: ["Swift", "SwiftUI", "WebKit", "MusicKit"],
    },
    {
      name: "This Site",
      context: "Open source",
      description:
        "React, Vite, and Tailwind, deployed to GitHub Pages on every push to main. Light and dark themes follow your device.",
      stack: ["React", "Vite", "Tailwind"],
      href: "https://github.com/lemmylin/lemmylin.github.io",
    },
  ],
};

export default projects;
