// Edit this file with your own details — everything on the site reads from here.
export const site = {
  name: "aditya",
  title: "Aditya — Portfolio",
  tagline: "I architect systems, ship features, and teach machines to be useful.",
  status: "fullstack", // badge text on the hero, set to "" to hide, or "open to work"
  email: "adityakiranacharya0@gmail.com",
  formEndpoint: "https://formspree.io/f/xpzgbepl", // contact form submissions land in the owner's inbox via Formspree
  githubUser: "AdityaOwision", // account shown in the contribution graph (public contributions only)
  skills: [
    { name: "go", color: "aqua" },
    { name: "javascript", color: "orange" },
    { name: "typescript", color: "blue" },
    { name: "nodejs", color: "green" },
    { name: "expressjs", color: "purple" },
    { name: "reactjs", color: "aqua" },
    { name: "nextjs", color: "lime" },
    { name: "tailwind", color: "blue" },
    { name: "linux", color: "orange" },
    { name: "aws", color: "red" },
    { name: "firebase", color: "orange" },
    { name: "s3", color: "red" },
    { name: "git", color: "orange" },
    { name: "vercel", color: "purple" },
  ] as { name: string; color: "green" | "aqua" | "purple" | "lime" | "orange" | "red" | "blue" }[],
  socials: [
    { label: "github", href: "https://github.com/GleanCoder", icon: "github" },
    { label: "x", href: "https://x.com/gleancoder", icon: "x" },
    { label: "linkedin", href: "https://linkedin.com/in/adityakiranacharya", icon: "linkedin" },
    { label: "email", href: "mailto:adityakiranacharya0@gmail.com", icon: "mail" },
  ],
  nav: [
    { label: "projects", href: "/projects" },
    { label: "blog", href: "/blog" },
    { label: "gears", href: "/gears" },
  ],
  experience: [
    {
      title: "software engineer — owision",
      body: "full-stack work on skillioz since jan 2026, from the web app to the backend services (Authentication, AI, ATS, REST APIs and API Gateway). owned features end to end — jd match with versioning, premium share links with visitor analytics, plan-expiry handling — and delivered seo and page-weight work as part of the team effort that took the site audit from 67 to 90. top contributor over the last 3 months (#1 of 14).",
    },
  ],
  // items = merged PRs; add optional `open` / `closed` string arrays per repo to fill those tabs
  contributions: [
    {
      repo: "Owision/skillioz",
      meta: "full-stack",
      items: [
        "cv sharing apis: shareable links, per-link visit counter, viewers with de-duplication and last-access time, viewer-logout fix",
        "ai service: jd match service and resume-by-id api, pdf-to-image pipeline for cv roasting, blurred-resume generation for shared cvs",
        "plan expiry: ai token locking and app lock state shared across services through common packages",
        "identity and location: job-seeker login and registration, google auth and calendar link state, preference-based emails, cached city / country lookup",
        "ats services: kanban board and card services, userId → authId migration across services and tests, gmail tagged-email labels",
        "jd match with versioning: built end to end in the cv builder, with history, restore and undo / redo",
        "premium share links ui: visitor analytics with visit counts, viewers and revocation",
        "cv fixing flow with unlock modal and file upload; read-only cv builder with downloads for expired plans",
        "ats kanban workspace revamp and drag-and-drop rework",
        "multilingual: shipped the spanish translation, then added portuguese, russian and polish. skillioz.com now serves 13 languages",
        "eu compliance: terms for the eu, consent checkbox and cookie consent banner",
        "seo and performance: site audit score 67 → 90 (30 oct → 17 nov). og:image coverage 30/52 → 317/317 pages, pages over 300 KB 78 → 2, whole site ~6 MB lighter (team effort; my prs: seo v1 – v3, audit fixes, page-weight cuts)",
        "and more...",
      ],
    },
  ] as { repo: string; meta: string; items: string[]; open?: string[]; closed?: string[] }[],
  whyHire: [
    "I'm a self-taught developer. I just enjoy writing code and building things. I'm naturally curious about new tech, so I spend a lot of time learning and keeping myself updated.",
    "I definitely don't know everything, but I catch on fast. If I'm stuck, I ask for help. Honestly, I just want to show up, do good work, and keep getting better.",
    "And I'm easy to work with: I communicate early, take feedback well, and care about the team as much as the code.",
  ],
};
