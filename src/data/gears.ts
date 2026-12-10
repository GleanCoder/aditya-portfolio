export type Gear = { label: string; name: string; href?: string; note?: string };
export type GearGroup = { title: string; color: "green" | "aqua" | "purple" | "lime" | "orange" | "red" | "blue"; items: Gear[]; image?: { src: string; alt: string; caption?: string } };

// Add rows here; empty groups are hidden automatically.
export const gearIntro = "the machines and tools behind everything i ship.";
export const gearOutro = "if you've got a tool i should try, tell me.";

export const gears: GearGroup[] = [
  {
    title: "hardware", color: "orange",
    items: [
      { label: "main laptop", name: "asus tuf gaming a15", note: "windows 11" },
      { label: "processor", name: "amd ryzen 7 7435hs", note: "3.1 GHz" },
      { label: "graphics", name: "nvidia geforce rtx 3050 laptop", note: "4 GB" },
      { label: "memory", name: "16 GB", note: "4800 MT/s" },
      { label: "storage", name: "477 GB" },
      { label: "linux laptop", name: "hp laptop", note: "ubuntu 26, after hopping through a lot of distros" },
    ],
  },
  {
    title: "desktop", color: "purple",
    items: [],
    image: { src: "/wallpaper.webp", alt: "space-themed collage wallpaper with an astronaut", caption: "wallpaper on the asus" },
  },
  {
    title: "editor", color: "blue",
    items: [{ label: "code editor", name: "vs code", href: "https://code.visualstudio.com" }],
  },
  {
    title: "dev tools", color: "green",
    items: [
      { label: "api client", name: "postman", href: "https://www.postman.com" },
      { label: "containers", name: "docker", href: "https://www.docker.com" },
      { label: "git client", name: "github desktop", href: "https://desktop.github.com", note: "plus vs code's built-in and the terminal" },
      { label: "database gui", name: "mongodb compass", href: "https://www.mongodb.com/products/tools/compass" },
      { label: "postgres gui", name: "pgadmin", href: "https://www.pgadmin.org" },
    ],
  },
  {
    title: "terminal", color: "lime",
    items: [{ label: "terminal", name: "warp", href: "https://www.warp.dev" }],
  },
  {
    title: "ai tools", color: "purple",
    items: [
      { label: "coding agent", name: "claude code", href: "https://claude.com/claude-code" },
      { label: "assistant", name: "github copilot", href: "https://github.com/features/copilot" },
    ],
  },
  {
    title: "productivity", color: "aqua",
    items: [
      { label: "notes", name: "obsidian", href: "https://obsidian.md" },
      { label: "docs & planning", name: "notion", href: "https://www.notion.com" },
      { label: "launcher", name: "raycast", href: "https://www.raycast.com" },
    ],
  },
];
