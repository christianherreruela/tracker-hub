import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { registryEntryFor } from "@/data/tracker-registry"
import { authenticate, parseJsonBody, parseTrackerId, type RouteContext } from "@/lib/api-helpers"
import { db } from "@/lib/db"
import { trackers, trackerSnapshots } from "@/lib/db/schema"
import { calibrateLocal, localRatio, MAX_BYTES, type LocalOfficial } from "@/lib/local-tracking"

function bytes(value: unknown): value is string {
  return typeof value === "string" && /^\d{1,19}$/.test(value) && BigInt(value) <= MAX_BYTES
}

export async function GET(_request: Request, props: RouteContext) {
  const auth = await authenticate()
  if (auth instanceof NextResponse) return auth
  const id = await parseTrackerId(props.params)
  if (id instanceof NextResponse) return id
  const [row] = await db.select().from(trackers).where(eq(trackers.id, id)).limit(1)
  if (!row || !registryEntryFor(row)?.localOnly)
    return NextResponse.json({ error: "Not a local-only tracker" }, { status: 404 })
  const state = row.localTrackingState
  if (!state) return NextResponse.json(null)
  const { clients, ...summary } = state
  return NextResponse.json({ ...summary, observations: Object.values(clients).map((c) => c.at) })
}

export async function POST(request: Request, props: RouteContext) {
  const auth = await authenticate()
  if (auth instanceof NextResponse) return auth
  const id = await parseTrackerId(props.params)
  if (id instanceof NextResponse) return id
  const body = await parseJsonBody(request)
  if (body instanceof NextResponse) return body
  if (!body || typeof body !== "object" || Array.isArray(body))
    return NextResponse.json({ error: "Invalid calibration values" }, { status: 400 })
  const { mode, uploaded, downloaded, seedbonus, group, seedingCount, leechingCount, hitAndRuns } =
    body as Record<string, unknown>
  const count = (v: unknown) =>
    v == null || (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 2147483647)
  if (
    (mode !== "manual" && mode !== "hybrid") ||
    !bytes(uploaded) ||
    !bytes(downloaded) ||
    !count(seedingCount) ||
    !count(leechingCount) ||
    !count(hitAndRuns) ||
    (seedbonus != null &&
      (typeof seedbonus !== "number" ||
        !Number.isFinite(seedbonus) ||
        seedbonus < 0 ||
        seedbonus > 1e15)) ||
    (group != null && (typeof group !== "string" || group.length > 255))
  ) {
    return NextResponse.json({ error: "Invalid calibration values" }, { status: 400 })
  }
  const official: LocalOfficial = {
    uploaded: BigInt(uploaded).toString(),
    downloaded: BigInt(downloaded).toString(),
    seedbonus: (seedbonus ?? null) as number | null,
    group: (group ?? null) as string | null,
    seedingCount: (seedingCount ?? null) as number | null,
    leechingCount: (leechingCount ?? null) as number | null,
    hitAndRuns: (hitAndRuns ?? null) as number | null,
  }
  const saved = await db.transaction(async (tx) => {
    const [row] = await tx.select().from(trackers).where(eq(trackers.id, id)).for("update")
    if (!row || !row.isActive || !registryEntryFor(row)?.localOnly) return false
    const now = new Date()
    const state = calibrateLocal(mode, official, now.toISOString())
    await tx
      .update(trackers)
      .set({ localTrackingState: state, lastPolledAt: now })
      .where(eq(trackers.id, id))
    await tx.insert(trackerSnapshots).values({
      trackerId: id,
      polledAt: now,
      uploadedBytes: BigInt(official.uploaded),
      downloadedBytes: BigInt(official.downloaded),
      ratio: localRatio(official.uploaded, official.downloaded),
      seedbonus: official.seedbonus,
      group: official.group,
      seedingCount: official.seedingCount,
      leechingCount: official.leechingCount,
      hitAndRuns: official.hitAndRuns,
      isManual: true,
    })
    return true
  })
  return saved
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "Not an active local-only tracker" }, { status: 404 })
}
