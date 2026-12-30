// src/data/trackers/torrenteros.ts
// Platform reference: https://trackersignup.org/posts/344-torrenteros
// Account polling uses the documented platform endpoint; live verification is pending.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const torrenteros: TrackerRegistryEntry = {
  slug: "torrenteros",
  name: "Torrenteros",
  abbreviation: "TTR",
  url: "https://torrenteros.org",
  description: "Spanish-language private tracker based on UNIT3D.",

  platform: "unit3d",
  apiPath: "/api/user",

  specialty: "Spanish-language film and television",
  contentCategories: ["Movies", "TV", "Music"],
  language: "Spanish",

  color: "#2563eb",
  logo: "",
  trackerHubSlug: "",
  statusPageUrl: "",

  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // Placeholders required by the registry schema; not verified rules.
  rulesUnverified: true,
  rules: {
    minimumRatio: 0,
    seedTimeHours: 0,
    loginIntervalDays: 0,
    fullRulesMarkdown: [
      "Rules are unverified. Consult the tracker before removing torrents or relying on ratio and seed-time thresholds.",
    ],
  },

  warning: true,
  warningNote:
    "Account statistics preview; live account and tracker rules are unverified. Zero rule values are placeholders, not tracker policies.",
  draft: false,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
