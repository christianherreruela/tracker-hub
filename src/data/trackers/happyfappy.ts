// src/data/trackers/happyfappy.ts
// References: Prowlarr Indexers and Jackett happyfappy.yml (Luminance).
// Public Luminance profile template and PT-depiler confirm the profile fields.
// Live account access and operator permission for automated reads remain unverified.
// The site rules explicitly prohibit Telegram bots. This integration does not use them.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const happyfappy: TrackerRegistryEntry = {
  slug: "happyfappy",
  name: "HappyFappy",
  abbreviation: "HF",
  url: "https://www.happyfappy.net",
  description: "Private tracker running Luminance.",

  platform: "luminance",
  apiPath: "/user.php",

  specialty: "Adult content",
  contentCategories: ["XXX"],
  language: "English",

  color: "#a855f7",
  logo: "",
  trackerHubSlug: "",
  statusPageUrl: "",
  bonusName: "Credits",
  previousHosts: ["happyfappy.org"],

  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // Placeholders, not verified tracker rules. Use the profile's required ratio.
  rulesUnverified: true,
  rules: {
    minimumRatio: 0,
    seedTimeHours: 0,
    loginIntervalDays: 0,
    fullRulesMarkdown: [
      "Rules are unverified. Consult the tracker before relying on ratio, seed-time or inactivity thresholds. Telegram bots are prohibited.",
    ],
  },
  minimumPollIntervalMinutes: 1440,
  warning: true,
  warningNote:
    "Opt-in account statistics preview. Automatic profile polls are at least 24 hours apart. Live account access and operator permission are unverified; only add if authorized. Zero rule values are placeholders. Telegram bots are prohibited.",
  draft: false,
  supportsTransitPapers: false,
  profileUrlPattern: "/user.php?id={id}",
}
