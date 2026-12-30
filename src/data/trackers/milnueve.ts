// src/data/trackers/milnueve.ts
// Platform reference: https://github.com/Jackett/Jackett/issues/16789
// Account polling uses the documented platform endpoint; live verification is pending.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const milnueve: TrackerRegistryEntry = {
  slug: "milnueve",
  name: "Milnueve",
  abbreviation: "MN",
  url: "https://tracker.milnueve.cc",
  description: "Spanish-language private tracker based on UNIT3D.",

  platform: "unit3d",
  apiPath: "/api/user",

  specialty: "Spanish-language films and television",
  contentCategories: ["Movies", "TV"],
  language: "Spanish",

  color: "#0d9488",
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
