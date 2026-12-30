// src/data/trackers/sportscult.ts

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const sportscult: TrackerRegistryEntry = {
  // ── Identity ────────────────────────────────────────────────────────
  slug: "sportscult",
  name: "SportsCult",
  abbreviation: "SCult",
  url: "https://sportscult.org",
  description: "Private tracker with semi-frequent signups for most sports.",

  // ── Platform & API ──────────────────────────────────────────────────
  platform: "sportscult",
  apiPath: "/index.php",
  minimumPollIntervalMinutes: 1440,

  // ── Content ─────────────────────────────────────────────────────────
  specialty: "Sports",
  contentCategories: ["Sports"],
  language: "English",

  // ── Visual ──────────────────────────────────────────────────────────
  color: "#ff5722",
  logo: "/tracker-logos/sportscult_logo.png",

  // ── External Links ──────────────────────────────────────────────────
  trackerHubSlug: "",
  statusPageUrl: "",

  // ── Community ───────────────────────────────────────────────────────
  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // ── Rules ───────────────────────────────────────────────────────────
  rules: {
    minimumRatio: 0,
    seedTimeHours: 0,
    loginIntervalDays: 0,
  },

  // ── Status ──────────────────────────────────────────────────────────
  warning: true,
  warningNote:
    "Experimental read-only profile integration. Use only if permitted by tracker staff. Live profile and rules are not verified; poll at most once per 24 hours automatically.",

  // ── Flags ───────────────────────────────────────────────────────────
  draft: false,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
