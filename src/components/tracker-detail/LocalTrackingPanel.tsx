"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { formatBytesFromString } from "@/lib/formatters"
import type { LocalMode, LocalTrackingState } from "@/lib/local-tracking"

type Summary = Omit<LocalTrackingState, "clients"> & { observations: string[] }
const UNITS = {
  Bytes: 1n,
  GB: 1000000000n,
  GiB: 1073741824n,
  TB: 1000000000000n,
  TiB: 1099511627776n,
}

function toBytes(input: string, unit: keyof typeof UNITS): string {
  const clean = input.trim().replace(",", ".")
  if (!/^\d{1,19}(\.\d{1,9})?$/.test(clean)) throw new Error("Enter valid nonnegative byte totals.")
  const [whole, fraction = ""] = clean.split(".")
  return ((BigInt(whole + fraction) * UNITS[unit]) / 10n ** BigInt(fraction.length)).toString()
}

export function LocalTrackingPanel({
  trackerId,
  onSaved,
}: {
  trackerId: number
  onSaved: () => Promise<void>
}) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [mode, setMode] = useState<LocalMode>("manual")
  const [unit, setUnit] = useState<keyof typeof UNITS>("GiB")
  const [uploaded, setUploaded] = useState("")
  const [downloaded, setDownloaded] = useState("")
  const [bonus, setBonus] = useState("")
  const [group, setGroup] = useState("")
  const [seed, setSeed] = useState("")
  const [leech, setLeech] = useState("")
  const [hnr, setHnr] = useState("")
  const refresh = useCallback(async () => {
    const response = await fetch(`/api/trackers/${trackerId}/local-tracking`, { cache: "no-store" })
    if (!response.ok) throw new Error("Could not read local tracking state.")
    const data: Summary | null = await response.json()
    setSummary(data)
    return data
  }, [trackerId])
  useEffect(() => {
    refresh()
      .then((data) => {
        if (!data) return
        setMode(data.mode)
        setUnit("Bytes")
        setUploaded(data.official.uploaded)
        setDownloaded(data.official.downloaded)
        setBonus(data.official.seedbonus?.toString() ?? "")
        setGroup(data.official.group ?? "")
        setSeed(data.official.seedingCount?.toString() ?? "")
        setLeech(data.official.leechingCount?.toString() ?? "")
        setHnr(data.official.hitAndRuns?.toString() ?? "")
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
    const interval = setInterval(() => {
      refresh().catch(() => setError("Local statistics refresh failed."))
    }, 30000)
    return () => clearInterval(interval)
  }, [refresh])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (
      summary &&
      !window.confirm(
        "Replace the official baseline with these figures and restart local accounting?"
      )
    )
      return
    setSaving(true)
    setError("")
    try {
      const optionalNumber = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : null)
      const response = await fetch(`/api/trackers/${trackerId}/local-tracking`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          uploaded: toBytes(uploaded, unit),
          downloaded: toBytes(downloaded, unit),
          seedbonus: optionalNumber(bonus),
          group: group.trim() || null,
          seedingCount: optionalNumber(seed),
          leechingCount: optionalNumber(leech),
          hitAndRuns: optionalNumber(hnr),
        }),
      })
      if (!response.ok) throw new Error((await response.json()).error ?? "Calibration failed.")
      await refresh()
      await onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Calibration failed.")
    } finally {
      setSaving(false)
    }
  }
  const latestObservation = summary ? [...summary.observations].sort().at(-1) : undefined
  return (
    <section className="flex flex-col gap-4 rounded-nm-lg border border-border p-5">
      <h2 className="font-semibold text-lg">Local / manual tracking</h2>
      <p className="text-sm text-secondary">
        No requests to the tracker website. Local client totals are estimates, not account credit.
        Freeleech, bonuses, rank and tracker accounting can differ.
      </p>
      {summary && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-nm-md border border-border p-3">
            <h3 className="text-sm font-semibold">Official (entered manually)</h3>
            <p className="text-xs text-muted">{new Date(summary.calibratedAt).toLocaleString()}</p>
            <p>
              ↑ {formatBytesFromString(summary.official.uploaded)} · ↓{" "}
              {formatBytesFromString(summary.official.downloaded)}
            </p>
            <p className="text-xs text-secondary">
              Rank: {summary.official.group ?? "—"} · Bonus: {summary.official.seedbonus ?? "—"} ·
              Seeding: {summary.official.seedingCount ?? "—"} · Leeching:{" "}
              {summary.official.leechingCount ?? "—"} · H&R: {summary.official.hitAndRuns ?? "—"}
            </p>
          </div>
          <div className="rounded-nm-md border border-border p-3">
            <h3 className="text-sm font-semibold">
              {summary.mode === "hybrid" ? "Estimated (local clients)" : "Manual mode"}
            </h3>
            <p>
              ↑ {formatBytesFromString(summary.uploaded)} · ↓{" "}
              {formatBytesFromString(summary.downloaded)}
            </p>
            <p>
              Ratio:{" "}
              {summary.downloaded === "0"
                ? summary.uploaded === "0"
                  ? "—"
                  : "∞"
                : (Number(summary.uploaded) / Number(summary.downloaded)).toFixed(2)}
            </p>
            {summary.mode === "hybrid" && (
              <p className="text-xs text-muted">
                {summary.observations.length} observed client(s).{" "}
                {latestObservation
                  ? `Last observation: ${new Date(latestObservation).toLocaleString()}`
                  : "Waiting for first client sample."}{" "}
                {summary.gap && "Some traffic may be unaccounted for; recalibrate periodically."}
              </p>
            )}
          </div>
        </div>
      )}
      <form onSubmit={save} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Tracking mode
          <select
            className="rounded-nm-sm bg-control-bg border border-border p-2"
            value={mode}
            onChange={(e) => setMode(e.target.value as LocalMode)}
          >
            <option value="manual">Manual only</option>
            <option value="hybrid">Hybrid (local client estimates)</option>
          </select>
        </label>
        <p className="text-xs text-muted">
          The first successful client observation establishes the baseline; no historical traffic is
          added. Recalibrate using current official figures.
        </p>
        <label className="flex flex-col gap-1 text-sm">
          Units for both totals
          <select
            className="rounded-nm-sm bg-control-bg border border-border p-2"
            value={unit}
            onChange={(e) => {
              setUnit(e.target.value as keyof typeof UNITS)
              setUploaded("")
              setDownloaded("")
            }}
          >
            {Object.keys(UNITS).map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Official uploaded"
            value={uploaded}
            onChange={(e) => setUploaded(e.target.value)}
            required
          />
          <Input
            label="Official downloaded"
            value={downloaded}
            onChange={(e) => setDownloaded(e.target.value)}
            required
          />
          <Input
            label="Bonus points (optional)"
            value={bonus}
            onChange={(e) => setBonus(e.target.value)}
          />
          <Input label="Rank (optional)" value={group} onChange={(e) => setGroup(e.target.value)} />
          <Input
            label="Seeding (optional)"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
          />
          <Input
            label="Leeching (optional)"
            value={leech}
            onChange={(e) => setLeech(e.target.value)}
          />
          <Input
            label="Hit & runs (optional)"
            value={hnr}
            onChange={(e) => setHnr(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={saving || loading}
          text={
            saving ? "Saving…" : summary ? "Recalibrate official totals" : "Save official baseline"
          }
        />
      </form>
    </section>
  )
}
