// Work = things I did for an employer or client (code is proprietary, so no links).
// Personal = things I build on my own time.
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
      context: "Stoneridge · internal bench tool",
      description:
        "Reads SENT sensor frames (3- and 6-nibble) and rebroadcasts the fields on remappable CAN IDs, so sensors can be watched and logged on the bench without disturbing existing bus traffic.",
      stack: ["C", "SENT", "CAN", "Arduino"],
    },
    {
      name: "Tachograph Motion Sensor",
      context: "Stoneridge · concept",
      description:
        "Requirements matrix and prototype software concept for an ISO 16844-3 speed/distance sensor. The product was later deprioritized.",
      stack: ["ISO 16844-3", "Requirements"],
    },
  ],
  personal: [
    {
      name: "MeetingMind",
      context: "Side project",
      description:
        "Meeting transcription that runs OpenAI's Whisper entirely in the browser with Transformers.js. Audio never leaves the machine.",
      stack: ["JavaScript", "Transformers.js", "Whisper"],
    },
    {
      name: "Home Server",
      context: "Side project",
      description:
        "A Mac mini M4 running a headless Windows VM in VMware, with direct-attached storage over Mini-SAS. It's my dev box and where my files live.",
      stack: ["macOS", "VMware", "DAS"],
    },
    {
      name: "Labubu Restock Bot",
      context: "Side project",
      description:
        "Watches Pop Mart for Labubu restocks and pings a Discord channel when something comes back. Headless Selenium with some rate limiting so it doesn't get blocked.",
      stack: ["Python", "Selenium", "Discord webhooks"],
    },
    {
      name: "This Site",
      context: "Side project",
      description: "Built with React, Vite, and Tailwind. Deployed to GitHub Pages on every push to main.",
      stack: ["React", "Vite", "Tailwind"],
      href: "https://github.com/lemmylin/lemmylin.github.io",
    },
  ],
};

export default projects;
