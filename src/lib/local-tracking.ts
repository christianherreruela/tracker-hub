/** Pure, conservative accounting of client byte counters. No tracker network I/O. */
export type LocalMode = "manual" | "hybrid"

export interface LocalOfficial {
  uploaded: string
  downloaded: string
  seedbonus: number | null
  group: string | null
  seedingCount: number | null
  leechingCount: number | null
  hitAndRuns: number | null
}
export interface LocalCounter {
  hash: string
  uploaded: number
  downloaded: number
  addedAt: number
}
interface ClientObservation {
  at: string
  counters: LocalCounter[]
  seen: string[]
}
export interface LocalTrackingState {
  mode: LocalMode
  calibratedAt: string
  official: LocalOfficial
  uploaded: string
  downloaded: string
  clients: Record<string, ClientObservation>
  gap: boolean
}
export const MAX_BYTES = 9223372036854775807n

export function calibrateLocal(
  mode: LocalMode,
  official: LocalOfficial,
  at: string
): LocalTrackingState {
  return {
    mode,
    calibratedAt: at,
    official,
    uploaded: official.uploaded,
    downloaded: official.downloaded,
    clients: {},
    gap: false,
  }
}

function validCounter(t: LocalCounter): boolean {
  return (
    /^[a-f0-9]{40,64}$/i.test(t.hash) &&
    Number.isSafeInteger(t.uploaded) &&
    t.uploaded >= 0 &&
    Number.isSafeInteger(t.downloaded) &&
    t.downloaded >= 0 &&
    Number.isSafeInteger(t.addedAt)
  )
}

/** The first successful sample is a baseline, not additional traffic.
 * Count only deltas on stable identities. New torrents can carry bytes
 * accumulated since the preceding sample; old/imported/re-added torrents
 * are baselined. Removed torrents never subtract credited local traffic.
 */
export function observeLocal(
  state: LocalTrackingState,
  clientId: number,
  at: string,
  input: readonly LocalCounter[]
): LocalTrackingState {
  if (state.mode !== "hybrid" || at <= state.calibratedAt) return state
  const key = String(clientId)
  const previous = state.clients[key]
  if (previous && at <= previous.at) return state
  const unique = new Map<string, LocalCounter>()
  let gap = state.gap || !previous
  for (const t of input) {
    if (!validCounter(t) || unique.has(t.hash.toLowerCase())) {
      gap = true
      continue
    }
    const hash = t.hash.toLowerCase()
    // Never persist names, paths, tags or announce URLs.
    unique.set(hash, { hash, uploaded: t.uploaded, downloaded: t.downloaded, addedAt: t.addedAt })
  }
  const alreadySeen = new Set(
    Object.values(state.clients).flatMap(
      (sample) => sample.seen ?? sample.counters.map((t) => t.hash)
    )
  )
  let uploaded = BigInt(state.uploaded)
  let downloaded = BigInt(state.downloaded)
  if (previous) {
    const old = new Map(previous.counters.map((t) => [t.hash, t]))
    for (const t of unique.values()) {
      const prior = old.get(t.hash)
      if (!prior) {
        if (
          !alreadySeen.has(t.hash) &&
          t.addedAt * 1000 > Date.parse(previous.at) &&
          t.addedAt * 1000 <= Date.parse(at)
        ) {
          uploaded += BigInt(t.uploaded)
          downloaded += BigInt(t.downloaded)
        } else {
          gap = true
        }
      } else if (
        t.addedAt === prior.addedAt &&
        t.uploaded >= prior.uploaded &&
        t.downloaded >= prior.downloaded
      ) {
        uploaded += BigInt(t.uploaded - prior.uploaded)
        downloaded += BigInt(t.downloaded - prior.downloaded)
      } else {
        gap = true
      }
    }
    if (previous.counters.some((t) => !unique.has(t.hash))) gap = true
  }
  if (uploaded > MAX_BYTES || downloaded > MAX_BYTES) return { ...state, gap: true }
  return {
    ...state,
    uploaded: uploaded.toString(),
    downloaded: downloaded.toString(),
    gap,
    clients: {
      ...state.clients,
      [key]: {
        at,
        counters: [...unique.values()],
        seen: [...new Set([...(previous?.seen ?? []), ...unique.keys()])],
      },
    },
  }
}

export function localRatio(uploaded: string, downloaded: string): number | null {
  return downloaded === "0" ? null : Number(uploaded) / Number(downloaded)
}
