// src/data/trackers/720pier.ts

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const pier720: TrackerRegistryEntry = {
  // ── Identity ────────────────────────────────────────────────────────
  slug: "720pier",
  name: "720pier",
  abbreviation: "720P",
  url: "https://720pier.ru",
  description: "Semi-private tracker for most sports.",

  // ── Platform & API ──────────────────────────────────────────────────
  platform: "720pier",
  apiPath: "/memberlist.php",
  minimumPollIntervalMinutes: 1440,

  // ── Content ─────────────────────────────────────────────────────────
  specialty: "Sports",
  contentCategories: ["Sports"],
  language: "English",

  // ── Visual ──────────────────────────────────────────────────────────
  color: "#4caf50",
  logo: "/tracker-logos/720pier_logo.png",

  // ── External Links ──────────────────────────────────────────────────
  trackerHubSlug: "",
  statusPageUrl: "",

  // ── Community ───────────────────────────────────────────────────────
  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // ── Rules ───────────────────────────────────────────────────────────
  rulesUnverified: true,
  rules: {
    minimumRatio: 0,
    seedTimeHours: 0,
    loginIntervalDays: 0,
  },

  // ── Status ──────────────────────────────────────────────────────────
  warning: true,
  warningNote: "Read-only English profile preview. Automatic polling at most once every 24 hours. Use only if authorized by tracker staff; rules and live profile compatibility are unverified.",

  // ── Flags ───────────────────────────────────────────────────────────
  draft: false,
  supportsTransitPapers: false,
  profileUrlPattern: "/memberlist.php?mode=viewprofile&u={id}",
}
