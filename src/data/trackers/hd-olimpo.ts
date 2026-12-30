// HD-Olimpo registry entry for Tracker Hub.
// Account polling is supported; tracker-specific rules still need verification.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const hdOlimpo: TrackerRegistryEntry = {
  slug: "hd-olimpo",
  name: "HD-Olimpo",
  abbreviation: "HDO",
  url: "https://hd-olimpo.club",
  description: "Spanish-language private tracker.",

  platform: "unit3d",
  unit3dAuthStyle: "bearer",
  apiPath: "/api/user",

  specialty: "Spanish-language content",
  contentCategories: ["Movies", "TV"],
  language: "Spanish",

  color: "#3b82f6",
  logo: "",

  trackerHubSlug: "",
  statusPageUrl: "",

  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // Required numeric placeholders, NOT confirmed tracker rules.
  // Never rely on these values for ratio, H&R or retention decisions.
  rulesUnverified: true,
  rules: {
    minimumRatio: 0,
    seedTimeHours: 0,
    loginIntervalDays: 0,
    fullRulesMarkdown: [
      "Rules have not been verified. Consult HD-Olimpo's own rules before removing torrents.",
    ],
  },

  warning: true,
  warningNote:
    "Statistics preview only. Ratio, seeding and login rules are unverified; zero values are not tracker policies.",

  draft: false,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
