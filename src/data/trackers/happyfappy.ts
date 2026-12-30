// src/data/trackers/happyfappy.ts
// References: Prowlarr Indexers and Jackett happyfappy.yml (Luminance).
// Public Luminance profile template confirms the stats fields; live HTML and
// operator permission for automated profile reads are not yet verified.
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

  warning: true,
  warningNote:
    "Draft only: profile fields identified, live profile and operator permission for automated reads still unverified. Telegram bots are prohibited.",
  draft: true,
  supportsTransitPapers: false,
  profileUrlPattern: "/user.php?id={id}",
}
