// src/data/trackers/speedapp.ts
// Platform reference: https://github.com/Yata-Dash/Yata-Dash/blob/5ac5c8036dadd07e376790f0730c1c9825e781a5/defs/trackers/speedapp.json
// Account polling uses the documented platform endpoint; live verification is pending.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const speedapp: TrackerRegistryEntry = {
  slug: "speedapp",
  name: "SpeedApp.io",
  abbreviation: "SP",
  url: "https://speedapp.io",
  description: "General private tracker with a dedicated personal-account API.",

  platform: "speedapp",
  apiPath: "/api/me",

  specialty: "General",
  contentCategories: ["Movies", "TV", "Music", "Games", "Apps"],
  language: "English / Romanian",

  color: "#f97316",
  logo: "",
  trackerHubSlug: "",
  statusPageUrl: "",

  userClasses: [
    { name: "Peasant", outsideLadder: "below" },
    { name: "User" },
    { name: "Power User" },
    { name: "Elite User" },
    { name: "Xtreme User" },
    { name: "Super User" },
    { name: "Legend User" },
    { name: "VIP", outsideLadder: "above" },
    { name: "Legend VIP", outsideLadder: "above" },
    { name: "Hyperseeder", outsideLadder: "above" },
    { name: "Hall of Fame", outsideLadder: "above" },
    { name: "Helper", outsideLadder: "above" },
    { name: "Junior Uploader", outsideLadder: "above" },
    { name: "Uploader", outsideLadder: "above" },
    { name: "Elite Uploader", outsideLadder: "above" },
    { name: "Encoder", outsideLadder: "above" },
    { name: "Junior Moderator", outsideLadder: "above" },
    { name: "Moderator", outsideLadder: "above" },
    { name: "Administrator", outsideLadder: "above" },
    { name: "Supervisor", outsideLadder: "above" },
    { name: "Owner", outsideLadder: "above" },
    { name: "Coder", outsideLadder: "above" },
  ],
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
