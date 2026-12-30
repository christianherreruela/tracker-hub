// src/data/trackers/happyfappy.ts
// References: Prowlarr Indexers and Jackett happyfappy.yml (Luminance).
// Profile layout, automated profile access and rules still need verification.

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
  previousHosts: ["happyfappy.org"],

  userClasses: [],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  warning: true,
  warningNote:
    "Draft only: confirm operator permission for automated profile reads and validate the profile and login flow. Do not rely on unverified ratio or seeding rules.",
  draft: true,
  supportsTransitPapers: false,
  profileUrlPattern: "/user.php?id={id}",
}
