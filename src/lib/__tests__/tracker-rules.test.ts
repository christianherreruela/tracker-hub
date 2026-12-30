import { describe, expect, it } from "vitest"
import { getTrackerBySlug } from "@/data/tracker-registry"
import { resolveSatisfaction } from "@/lib/satisfaction"
import { effectiveRules, effectiveTorrentRules, parseRuleOverrides } from "@/lib/tracker-rules"
import { resolveRequiredRatio } from "@/lib/tracker-status"

describe("tracker rule overrides", () => {
  it("does not mistake unverified placeholders for permissive rules", () => {
    const entry = getTrackerBySlug("hd-olimpo")
    expect(entry?.rulesUnverified).toBe(true)
    expect(effectiveRules(entry)).toEqual({})
    expect(resolveRequiredRatio(null, { registrySlug: "hd-olimpo" })).toBeNull()
  })
  it("preserves verified zero and prioritizes settings over live stats", () => {
    const entry = getTrackerBySlug("sportscult")
    expect(effectiveRules(entry).seedTimeHours).toBe(0)
    expect(effectiveRules(entry).minimumRatio).toBe(0.4)
    expect(effectiveRules(entry, null, 0).minimumRatio).toBe(0)
    expect(effectiveRules(entry, { minimumRatio: 0.9 }, 0.1).minimumRatio).toBe(0.9)
    expect(resolveRequiredRatio(0.9, { registrySlug: "sportscult", ruleOverrides: { minimumRatio: 0 } })).toBe(0)
  })
  it("keeps the distinct per-torrent ratio and uses manual seed time", () => {
    const entry = getTrackerBySlug("torrentleech")
    const req = resolveSatisfaction(effectiveTorrentRules(entry, { minimumRatio: 0.4, seedTimeHours: 72 }))
    expect(req).toEqual({ mode: "any", requiredRatio: 1, requiredSeedSeconds: 72 * 3600 })
    expect(resolveSatisfaction(effectiveTorrentRules(getTrackerBySlug("hd-olimpo"), { seedTimeHours: 24 }))).toEqual({
      mode: "all", requiredRatio: null, requiredSeedSeconds: 86400,
    })
  })
  it("validates partial overrides and supports resetting them", () => {
    expect(parseRuleOverrides({ minimumRatio: 0, seedTimeHours: 48, loginIntervalDays: 30 })).toEqual({ minimumRatio: 0, seedTimeHours: 48, loginIntervalDays: 30 })
    expect(parseRuleOverrides({})).toBeNull()
    expect(parseRuleOverrides(null)).toBeNull()
    for (const invalid of [{ minimumRatio: -1 }, { minimumRatio: "1" }, { minimumRatio: Infinity }, { seedTimeHours: 0.5 }, { loginIntervalDays: 999999 }, { invalid: 0 }, [], 42]) {
      expect(parseRuleOverrides(invalid)).toBeUndefined()
    }
  })
})
