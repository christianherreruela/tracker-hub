import type { TrackerRegistryEntry, TrackerRules } from "@/data/tracker-registry"

export const RULE_FIELDS = [
  { key: "minimumRatio", label: "Minimum account ratio", integer: false, max: 100000 },
  { key: "seedTimeHours", label: "Minimum seeding (hours)", integer: true, max: 1000000 },
  { key: "fulfillmentPeriodHours", label: "Seeding deadline (hours)", integer: true, max: 1000000 },
  { key: "loginIntervalDays", label: "Maximum inactivity (days)", integer: true, max: 36500 },
  { key: "hnrBanLimit", label: "Hit & Run ban threshold", integer: true, max: 1000000 },
] as const

export type RuleKey = (typeof RULE_FIELDS)[number]["key"]
export type RuleOverrides = Partial<Record<RuleKey, number>>

/** null clears all overrides; undefined is invalid. No implicit coercion. */
export function parseRuleOverrides(value: unknown): RuleOverrides | null | undefined {
  if (value === null) return null
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined
  const result: RuleOverrides = {}
  for (const [key, number] of Object.entries(value)) {
    const field = RULE_FIELDS.find((f) => f.key === key)
    if (
      !field ||
      typeof number !== "number" ||
      !Number.isFinite(number) ||
      number < 0 ||
      number > field.max ||
      (field.integer && !Number.isInteger(number))
    ) return undefined
    result[field.key] = number
  }
  return Object.keys(result).length ? result : null
}

function validRatio(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
}

/** Manual account rule > live account requirement > verified registry rule. */
export function effectiveRules(
  entry: TrackerRegistryEntry | undefined,
  overrides?: RuleOverrides | null,
  liveRatio?: number | null
): Partial<TrackerRules> {
  const base = entry?.rulesUnverified ? {} : (entry?.rules ?? {})
  return {
    ...base,
    ...(validRatio(liveRatio) ? { minimumRatio: liveRatio } : {}),
    ...overrides,
  }
}

/** An account ratio override must not silently relax a separate per-torrent
 * ratio requirement. Keep the verified catalog's torrent ratio/mode.
 */
export function effectiveTorrentRules(
  entry: TrackerRegistryEntry | undefined,
  overrides?: RuleOverrides | null
): Partial<TrackerRules> {
  const base = effectiveRules(entry, overrides)
  return {
    ...base,
    minimumRatio: entry?.rulesUnverified ? undefined : entry?.rules?.minimumRatio,
  }
}
