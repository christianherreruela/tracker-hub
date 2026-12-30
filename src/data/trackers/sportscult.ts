// src/data/trackers/sportscult.ts
// Rules: https://sportscult.org/index.php?page=rules (reviewed 2026-12-30).
// Profile access and permission for automated reads remain unverified.

import type { TrackerRegistryEntry } from "@/data/tracker-registry"

export const sportscult: TrackerRegistryEntry = {
  // ── Identity ────────────────────────────────────────────────────────
  slug: "sportscult",
  name: "SportsCult",
  abbreviation: "SCult",
  url: "https://sportscult.org",
  description: "Private tracker with semi-frequent signups for most sports.",

  // ── Platform & API ──────────────────────────────────────────────────
  platform: "sportscult",
  apiPath: "/index.php",
  minimumPollIntervalMinutes: 1440,

  // ── Content ─────────────────────────────────────────────────────────
  specialty: "Sports",
  contentCategories: ["Sports"],
  language: "English",

  // ── Visual ──────────────────────────────────────────────────────────
  color: "#ff5722",
  logo: "/tracker-logos/sportscult_logo.png",
  bonusName: "Seed Bonus",

  // ── External Links ──────────────────────────────────────────────────
  trackerHubSlug: "",
  statusPageUrl: "",

  // ── Community ───────────────────────────────────────────────────────
  userClasses: [
    { name: "Validating/Disabled", outsideLadder: "below" },
    {
      name: "Sportsman",
      requirements: "Default class. Ratio above 0.40 after the first 20 GB downloaded",
    },
    { name: "Athlete", requirements: "Ratio above 0.90 and 50 GB uploaded" },
    { name: "ProAthlete", requirements: "Ratio above 1.80 and 250 GB uploaded" },
    {
      name: "VIP",
      requirements: "Donating members only; exempt from ratio requirements while VIP",
      outsideLadder: "above",
    },
    { name: "Uploader", outsideLadder: "above" },
  ],
  releaseGroups: [],
  bannedGroups: [],
  notableMembers: [],

  // ── Rules ───────────────────────────────────────────────────────────
  rules: {
    // Account-level threshold, with a first-20-GB exemption and a VIP exemption.
    minimumRatio: 0.4,
    // No mandatory per-torrent seed time or Hit & Run system.
    seedTimeHours: 0,
    loginIntervalDays: 365,
    fullRulesMarkdown: [
      "## Ratio and seeding",
      "",
      "- Keep your overall ratio above 0.40 after your first 20 GB downloaded; 0.90 or higher is recommended.",
      "- Members at or below 0.40 after that allowance receive warnings and may lose access if the ratio is not corrected within about three weeks.",
      "- VIP members are exempt from the ratio requirement while VIP.",
      "- No Hit & Run system. For new torrents under 24 hours old with fewer than 15 seeders, the tracker recommends seeding for at least 24 hours.",
      "",
      "## Account and access",
      "",
      "- A logged-in visit or active seeding within the last 365 days keeps the account active.",
      "- After 365 inactive days, a warning email gives 15 additional days to log in. VIPs, uploaders and staff are exempt from inactivity deletion.",
      "- Website access is limited to one IP per account; seeding and downloading may use multiple IPs.",
      "- Use the same normal home connection for the website and this integration. Do not share session cookies.",
      "- Automation permission remains unconfirmed. Consult tracker staff before enabling polling.",
      "",
      "[Official SportsCult rules](https://sportscult.org/index.php?page=rules)",
    ],
  },

  // ── Status ──────────────────────────────────────────────────────────
  warning: true,
  warningNote:
    "Opt-in read-only account statistics preview. Automatic polls are at least 24 hours apart. Public rules verified; live account access and automation permission are unverified. Only add if authorized, using the same IP as regular website access.",

  // ── Flags ───────────────────────────────────────────────────────────
  draft: false,
  supportsTransitPapers: false,
  profileUrlPattern: "",
}
