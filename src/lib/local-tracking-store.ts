import "server-only"
import { eq } from "drizzle-orm"
import { registryEntryFor } from "@/data/tracker-registry"
import { db } from "@/lib/db"
import { trackers, trackerSnapshots } from "@/lib/db/schema"
import type { SlimTorrent } from "@/lib/download-clients/transforms"
import { parseTorrentTags } from "@/lib/fleet"
import { localRatio, observeLocal } from "@/lib/local-tracking"
import { announceMatchesTracker } from "@/lib/tracker-matching"

interface MatchRow {
  id: number
  registrySlug: string | null
  baseUrl: string
  qbtTag: string | null
}

export async function recordLocalClientObservation(
  clientId: number,
  torrents: readonly SlimTorrent[],
  now: Date,
  rows: readonly MatchRow[]
) {
  // Attribute a torrent only once. Conflicting label/announce evidence is skipped.
  const localRows = rows.filter((row) => registryEntryFor(row)?.localOnly)
  if (!localRows.length) return
  const attributed = new Map<number, SlimTorrent[]>()
  for (const t of torrents) {
    const tags = parseTorrentTags(t.tags ?? "")
    const matches = rows.filter(
      (r) =>
        (r.qbtTag && tags.includes(r.qbtTag.toLowerCase())) || announceMatchesTracker(t.tracker, r)
    )
    const match = matches.length === 1 ? matches[0] : undefined
    if (!match || !registryEntryFor(match)?.localOnly) continue
    const list = attributed.get(match.id) ?? []
    list.push(t)
    attributed.set(match.id, list)
  }
  for (const row of localRows) {
    await db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(trackers)
        .where(eq(trackers.id, row.id))
        .for("update")
      if (
        !current?.isActive ||
        !registryEntryFor(current)?.localOnly ||
        !current.localTrackingState ||
        current.qbtTag !== row.qbtTag
      )
        return
      const state = current.localTrackingState
      const next = observeLocal(state, clientId, now.toISOString(), attributed.get(row.id) ?? [])
      if (next === state) return
      // Observations from different clients can arrive out of order. Serialize
      // aggregate snapshots by commit order, not by individual sample time.
      const polledAt = new Date(Math.max(now.getTime(), (current.lastPolledAt?.getTime() ?? 0) + 1))
      const changed = next.uploaded !== state.uploaded || next.downloaded !== state.downloaded
      await tx
        .update(trackers)
        .set({ localTrackingState: next, lastPolledAt: polledAt })
        .where(eq(trackers.id, row.id))
      if (changed) {
        await tx.insert(trackerSnapshots).values({
          trackerId: row.id,
          polledAt,
          uploadedBytes: BigInt(next.uploaded),
          downloadedBytes: BigInt(next.downloaded),
          ratio: localRatio(next.uploaded, next.downloaded),
          isManual: false,
        })
      }
    })
  }
}
