// src/data/trackers/boxing-torrents.ts

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const boxingTorrents: TrackerRegistryEntry = {
  // ── Identity ────────────────────────────────────────────────────────
  slug: "boxing-torrents",
  name: "Boxing Torrents",
  abbreviation: "BOX",
  url: "https://tc-boxing.com",
  description: "Private boxing tracker.",

  // ── Platform & API ──────────────────────────────────────────────────
  platform: "custom",
  apiPath: "",

  // ── Content ─────────────────────────────────────────────────────────
  specialty: "Sports",
  contentCategories: ["Sports"],
  language: "English",

  // ── Visual ──────────────────────────────────────────────────────────
  color: "#4caf50",
  logo: "",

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
  warningNote: "Account API permission not confirmed. Local or manual statistics only.",

  // ── Flags ───────────────────────────────────────────────────────────
  draft: false,
  localOnly: true,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
