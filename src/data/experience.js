const experience = [
  {
    company: "MSU AgBioResearch",
    team: "Research Evaluation & Data Analytics (RE&DA)",
    role: "Student Technical Assistant II",
    location: "East Lansing, MI",
    period: "Nov 2026 – Present",
    bullets: [
      "Build and manage databases and data libraries for CANR and AgBioResearch.",
      "Automate research evaluation and analytics workflows, and build end-to-end apps on MSU's IT infrastructure.",
      "Work in Microsoft Power Platform (SharePoint as a database, Power Automate flows, Power Apps canvas apps), plus Python and SQL scripts that collect and process data from APIs.",
      "Part-time, about 20 hours a week alongside the M.S.",
    ],
    tags: ["Power Apps", "Power Automate", "SharePoint", "Python", "SQL"],
  },
  {
    company: "Stoneridge, Inc.",
    team: "Control Devices division, later acquired by GHSP",
    role: "Embedded Software Engineer",
    location: "Novi, MI",
    period: "May 2023 – May 2026",
    bullets: [
      "Wrote production firmware for transmission and park-lock controllers on GM, Aisin, and Geely/Volvo programs, on Infineon AURIX TC27x and NXP S32K3. The individual programs are under Projects → Work.",
      "Ran 100+ daily stand-ups with offshore partners (TCS, KPIT) and weekly syncs with the China team on the Geely/Volvo program. Owned 200+ Jira issues across 36 feature branches.",
      "Traced an intermittent corrupted UDS diagnostic response to a CAN transmit-buffer conflict between an application frame and the AUTOSAR DCM. Earlier fix attempts had missed it.",
      "Decoupled application code from AUTOSAR RTE, DEM, and NvM with shims and a small cooperative scheduler, so it builds and runs without the EB tresos toolchain.",
      "Wrote Python/CAN scripts for ECU flashing, log parsing, and regression testing.",
      "Helped prepare for ASPICE Capability Level 2 and define the HAL-level modularity contract for a shared platform architecture.",
    ],
    tags: ["C", "AUTOSAR Classic", "UDS", "CAN", "SENT", "AURIX TC27x", "NXP S32K3", "EB tresos", "Vector CANoe", "Python", "SVN", "Jira"],
  },
  {
    company: "Targets' Tip",
    role: "Full Stack Developer / Consultant",
    location: "Okemos, MI · Remote",
    period: "Aug 2022 – May 2023",
    bullets: [
      "Started as my CSE 498 capstone: a five-person team building a Flutter app for iOS and Android to help academics connect with each other and deal with academic harassment.",
      "Kept working on it as a consultant after the semester ended. Firebase for auth, real-time sync, and storage.",
    ],
    tags: ["Flutter", "Dart", "Firebase"],
  },
  {
    company: "Fidelity Investments",
    role: "Systems Engineering Intern",
    location: "Merrimack, NH",
    period: "Jun 2022 – Aug 2022",
    bullets: [
      "Imaged, deployed, and provisioned machines and VMware VMs across thousands of systems.",
      "Wrote IT how-to guides that made onboarding faster for new hires.",
    ],
    tags: ["VMware", "Windows", "HP iLO"],
  },
  {
    company: "MSU Spartan Spirit Shop",
    role: "Retail Attendant (part-time)",
    location: "East Lansing, MI",
    period: "May 2021 – May 2023",
    bullets: ["Worked the register and the floor at the campus store through most of undergrad."],
    tags: [],
  },
];

export default experience;
