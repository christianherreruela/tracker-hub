// src/data/trackers/bitporn.ts
// Platform reference: https://bitporn.eu/application
// Account polling uses the documented platform endpoint; live verification is pending.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const bitporn: TrackerRegistryEntry = {
  slug: "bitporn",
  name: "BitPorn",
  abbreviation: "BP",
  url: "https://bitporn.eu",
  description: "Hungarian and English private tracker running a UNIT3D fork.",

  platform: "unit3d",
  apiPath: "/api/user",

  specialty: "Adult content",
  contentCategories: ["XXX"],
  language: "Hungarian / English",

  color: "#9333ea",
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
