// src/data/trackers/torrentland.ts
// Platform reference: https://github.com/Prowlarr/Prowlarr/issues/1611
// Account polling is disabled: the user supplied rules prohibiting automation.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const torrentland: TrackerRegistryEntry = {
  slug: "torrentland",
  name: "Torrentland",
  abbreviation: "TLD",
  url: "https://torrentland.li",
  description: "Spanish-language private tracker reported to use UNIT3D.",

  platform: "custom",
  apiPath: "",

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
    "Website automation prohibited by the rules supplied by the user. Local or manual statistics only.",
  draft: false,
  localOnly: true,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
