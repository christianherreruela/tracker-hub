// src/data/trackers/torrentland.ts
// Platform reference: https://github.com/Prowlarr/Prowlarr/issues/1611
// Account polling uses the documented platform endpoint; live verification is pending.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const torrentland: TrackerRegistryEntry = {
  slug: "torrentland",
  name: "Torrentland",
  abbreviation: "TLD",
  url: "https://torrentland.li",
  description: "Spanish-language private tracker reported to use UNIT3D.",

  platform: "unit3d",
  apiPath: "/api/user",

  specialty: "Spanish-language films and television",
  contentCategories: ["Movies", "TV"],
  language: "Spanish",

  color: "#0891b2",
  logo: "",
  trackerHubSlug: "",
  statusPageUrl: "",

  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // Placeholders required by the registry schema; not verified rules.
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
    "Draft only: confirm current API permissions and a successful account stats response before enabling. Do not scrape or bypass access restrictions.",
  draft: true,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
