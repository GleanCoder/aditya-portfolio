export type ArtKind = "interview" | "cv" | "roast" | "ats";

export type Project = {
  name: string;
  blurb: string;
  category: "candidates" | "companies";
  tags: string[];
  points: string[]; // what I built on it
  accent: string; // card art color
  art: ArtKind;
  github?: string;
  link?: string;
  image?: string; // optional real screenshot in /public, overrides the drawn art
};

// All four are products of Skillioz, an AI career & hiring platform by Owision (skillioz.com).
export const projects: Project[] = [
  {
    name: "CV Builder", category: "candidates", art: "cv", accent: "#d3869b",
    blurb: "every bullet rewritten around a result, readable by ats",
    tags: ["next.js", "react", "typescript", "tailwind", "node.js", "express", "mongodb"],
    points: [
      "jd match, built end to end: jd input, match score and results, apply-suggestions flow, role matching, draft state, plus the jd match service and resume-by-id api",
      "jd match versioning: history modal, preview bar, restore, and undo / redo across sections",
      "premium shareable cv links: link apis, visit counter, viewers with last access, revocation, visitor analytics ui",
      "cv strength score, read-only builder for expired plans, and cv templates (denver, bogota, lidingo) with localized sample data",
    ],
    link: "https://skillioz.com/career-hub/cv-builder",
    image: "/projects/cv-builder.webp",
  },
  {
    name: "Roast My CV", category: "candidates", art: "roast", accent: "#ef7d6e",
    blurb: "why recruiters skip your cv, in 10 seconds",
    tags: ["next.js", "typescript", "node.js", "express", "pdf.js", "aws s3"],
    points: [
      "pdf-to-image pipeline and blurred-resume generation in the ai service",
      "cv fixing flow with unlock modal and file upload",
      "landing page, footer and quick links",
      "performance: stopped loading roast code on every page",
    ],
    link: "https://skillioz.com/career-hub/cv-roast",
    image: "/projects/roast-my-cv.webp",
  },
  {
    name: "Mock Interview", category: "candidates", art: "interview", accent: "#88bfb3",
    blurb: "ai voice interviews with follow-ups and an instant score",
    tags: ["next.js", "three.js", "typescript", "node.js", "express", "mongodb"],
    points: [
      "3d interviewer avatar enhancements",
      "gamified registration flow and auth ui refactor",
      "interview redirection fixes and landing faqs",
      "ai token locking for expired plans across services",
    ],
    link: "https://skillioz.com/career-hub/mock-interview",
    image: "/projects/mock-interview.webp",
  },
  {
    name: "Skillioz ATS", category: "companies", art: "ats", accent: "#f09658",
    blurb: "ai applicant tracking system for recruiters",
    tags: ["next.js", "typescript", "dnd kit", "node.js", "express", "mongodb", "gmail api"],
    points: [
      "kanban workspace ui revamp, card / label / rename fixes",
      "board and card services: clone ownership, comment authors, drag library change",
      "gmail integration: tagged emails shown under their label",
      "companies page redesign and performance work",
    ],
    link: "https://skillioz.com/companies",
    image: "/projects/skillioz-ats.webp",
  },
];
