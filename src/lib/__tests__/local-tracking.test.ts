import { describe, expect, it } from "vitest"
import { trackerSiteFor } from "@/data/tracker-registry"
import { calibrateLocal, localRatio, observeLocal } from "@/lib/local-tracking"

const start = "2026-12-30T12:00:00.000Z"
const t1 = "2026-12-30T12:05:00.000Z"
const t2 = "2026-12-30T12:10:00.000Z"
const t3 = "2026-12-30T12:15:00.000Z"
const official = {
  uploaded: "1000",
  downloaded: "500",
  seedbonus: 10,
  group: "Member",
  seedingCount: 1,
  leechingCount: 0,
  hitAndRuns: 0,
}
const torrent = { hash: "a".repeat(40), uploaded: 500, downloaded: 200, addedAt: 1 }
describe("local-only account tracking", () => {
  it("never resolves a remote polling site for local-only presets", () => {
    for (const registrySlug of ["torrentland", "720pier", "boxing-torrents"]) {
      expect(trackerSiteFor({ registrySlug })).toBeNull()
    }
    expect(trackerSiteFor({ registrySlug: "torrentleech" })).not.toBeNull()
  })
  it("takes a first baseline and increments only new traffic", () => {
    const base = calibrateLocal("hybrid", official, start)
    const first = observeLocal(base, 1, t1, [torrent])
    expect(first.uploaded).toBe("1000")
    const next = observeLocal(first, 1, t2, [{ ...torrent, uploaded: 620, downloaded: 210 }])
    expect(next.uploaded).toBe("1120")
    expect(next.downloaded).toBe("510")
    expect(next.official).toEqual(official)
    expect(observeLocal(next, 1, t2, [torrent])).toBe(next)
  })
  it("preserves totals on resets, deletion, and initial observation on a second client", () => {
    const first = observeLocal(calibrateLocal("hybrid", official, start), 1, t1, [torrent])
    const reset = observeLocal(first, 1, t2, [{ ...torrent, downloaded: 0 }])
    expect(reset.downloaded).toBe("500")
    const removed = observeLocal(reset, 1, t3, [])
    expect(removed.uploaded).toBe("1000")
    expect(removed.gap).toBe(true)
    expect(observeLocal(removed, 2, t3, [torrent]).uploaded).toBe("1000")
  })
  it("does not add historical bytes when a deleted torrent is re-added", () => {
    const first = observeLocal(calibrateLocal("hybrid", official, start), 1, t1, [torrent])
    const deleted = observeLocal(first, 1, t2, [])
    const readded = observeLocal(deleted, 1, t3, [
      { ...torrent, addedAt: Date.parse(t2) / 1000 + 1 },
    ])
    expect(readded.uploaded).toBe("1000")
    expect(readded.downloaded).toBe("500")
  })
  it("counts a genuinely new local torrent after the previous observation", () => {
    const first = observeLocal(calibrateLocal("hybrid", official, start), 1, t1, [])
    const next = observeLocal(first, 1, t2, [{ ...torrent, addedAt: Date.parse(t1) / 1000 + 1 }])
    expect(next.uploaded).toBe("1500")
    expect(next.downloaded).toBe("700")
  })
  it("does not estimate in manual mode and recalibrates without prior counters", () => {
    const manual = calibrateLocal("manual", official, start)
    expect(observeLocal(manual, 1, t1, [torrent])).toBe(manual)
    expect(calibrateLocal("hybrid", { ...official, uploaded: "42" }, t2)).toMatchObject({
      uploaded: "42",
      clients: {},
    })
    expect(localRatio("0", "0")).toBeNull()
  })
})
