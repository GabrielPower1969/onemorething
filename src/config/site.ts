/**
 * Non-translatable site configuration: URLs, ids, years and feature flags.
 * Every external URL on the site lives here exactly once. Words live in src/i18n.
 * Every `work[].id` must have `work.<id>.{name,role,line}` in both locale files
 * (checked by scripts/i18n-check.mjs).
 */
export const SITE = {
  origin: "https://onemorething.today",
  productionHost: "onemorething.today",
  email: "gabriel@onemorething.today",
  author: {
    alternateName: "Guangyu Chen",
  },
} as const;

export type SocialId = "github" | "linkedin" | "youtube" | "bilibili";

/** Profiles of Gabriel himself (also used for JSON-LD sameAs). Empty url = hidden. */
export const SOCIAL: { id: SocialId; url: string; header: boolean }[] = [
  { id: "github", url: "https://github.com/GabrielPower1969", header: true },
  { id: "linkedin", url: "https://www.linkedin.com/in/gabriel-chen-digimon-programer", header: true },
  { id: "youtube", url: "https://www.youtube.com/@OneMoreGab", header: true },
  { id: "bilibili", url: "https://space.bilibili.com/109002669", header: true },
];

export type ProjectId = "recorder" | "onemorestar" | "flowgt" | "loyal";

/**
 * The "Projects" menu in the header, in order. A project has either a page on this site (`path`,
 * locale-less) or a site of its own (`url`). Every id needs `projects.<id>.{name,tag}` in both
 * locale files (checked by scripts/i18n-check.mjs).
 */
export const PROJECTS: { id: ProjectId; path?: string; url?: string; fresh?: boolean }[] = [
  { id: "recorder", path: "/recorder", fresh: true },
  { id: "onemorestar", path: "/onemore-star", fresh: true },
  { id: "flowgt", url: "https://flowgt.co.nz" },
  { id: "loyal", url: "https://loyalasabook.com" },
];

/** FlowGT Recorder product page (src/views/Recorder.astro). */
export const RECORDER = {
  repo: "https://github.com/GabrielPower1969/flowgt-recorder",
  poster: "/recorder/poster.png",
} as const;

export type WorkId = "flowgt" | "loyal" | "trimble" | "citanz" | "muse";

/** Portfolio rows on Home, in display order. */
export const WORK: { id: WorkId; url: string; since: string; until?: string }[] = [
  { id: "trimble", url: "https://www.trimble.com", since: "2025" },
  { id: "loyal", url: "https://loyalasabook.com", since: "2026" },
  { id: "flowgt", url: "https://flowgt.co.nz", since: "2025" },
  { id: "citanz", url: "https://www.cita.org.nz", since: "2024" },
  { id: "muse", url: "https://themuse.org.nz", since: "" },
];

export const FEATURES = {
  /** Show "Writing" in the header once at least this many posts are published (0 = always). */
  writingInHeaderMinPosts: 1,
  /** First-party analytics beacon. */
  analytics: true,
} as const;

export function yearsLabel(since: string, until?: string): string {
  if (!since) return "";
  return until ? `${since}–${until}` : `${since}–`;
}
