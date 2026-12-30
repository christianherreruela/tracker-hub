// src/lib/tracker-platforms/adapters/sportscult.ts
//
// Functions: parseCredentials, authenticatedDocument, extractSportsCultUserId,
//            dateOnly, count, parseSportsCultProfile, readProfile, SportsCultAdapter
//
// Profile-only preview for SportsCult's XBTIT frontend.
// The profile fields are documented by public integration code; live HTML
// and permission to automate access still need independent confirmation.
import { parse as parseHtml } from "node-html-parser"
import { computeBufferBytes, computeRatio } from "@/lib/data-transforms"
import { validateCookieHeader } from "@/lib/tracker-credentials/cookie-header"
import type { DebugApiCall, FetchOptions, TrackerAdapter, TrackerStats } from "../contract"
import { parseCredentialJson } from "../helpers/cookie-credentials"
import { SessionExpiredError } from "../helpers/errors"
import { fetchTrackerHtml } from "../helpers/html-fetch"
import {
  isCloudflareChallenge,
  normalizeWhitespace,
  tryParseCount,
  tryParseSiteBytes,
} from "../helpers/html-parse"

const EXPIRED = "Session expired. Browser cookies need to be refreshed"

function parseCredentials(apiToken: string) {
  const { cookies, userAgent } = parseCredentialJson(apiToken, "SportsCult", [
    "cookies",
    "userAgent",
  ] as const)
  return {
    cookies: validateCookieHeader(cookies, {
      example: "PHPSESSID=abc123def456",
      extraCookieNames: ["PHPSESSID"],
    }),
    userAgent,
  }
}

function authenticatedDocument(html: string) {
  if (isCloudflareChallenge(html)) {
    throw new SessionExpiredError("Cloudflare challenge detected. Stop polling SportsCult")
  }
  const doc = parseHtml(html)
  if (doc.querySelector('input[type="password"]')) {
    throw new SessionExpiredError(EXPIRED)
  }
  return doc
}

/** Resolve the self-service control panel link, never a caller-provided uid. */
export function extractSportsCultUserId(html: string, baseUrl: string): number {
  const doc = authenticatedDocument(html)
  const base = new URL("/index.php", baseUrl)
  const ids = new Set<number>()
  for (const link of doc.querySelectorAll('a[href*="usercp"]')) {
    const href = link.getAttribute("href")
    if (!href) continue
    let url: URL
    try {
      url = new URL(href, base)
    } catch {
      continue
    }
    const uid = url.searchParams.get("uid")
    if (
      url.origin === base.origin &&
      url.pathname === "/index.php" &&
      url.searchParams.get("page") === "usercp" &&
      uid &&
      /^\d+$/.test(uid)
    ) {
      const id = Number(uid)
      if (Number.isSafeInteger(id) && id > 0) ids.add(id)
    }
  }
  if (ids.size !== 1) {
    throw new Error(
      `Unexpected response from ${base.hostname}: Could not find a unique SportsCult profile link`
    )
  }
  return [...ids][0]
}

function dateOnly(value: string | undefined): string | undefined {
  const match = value?.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s|$)/)
  if (!match) return undefined
  const result = `${match[3]}-${match[2]}-${match[1]}`
  const date = new Date(`${result}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === result
    ? result
    : undefined
}

function count(value: string | undefined): number | null {
  const n = tryParseCount(value)
  return n !== undefined && n >= 0 && Number.isSafeInteger(n) ? n : null
}

export function parseSportsCultProfile(html: string, hostname: string, userId: number): TrackerStats {
  const doc = authenticatedDocument(html)
  const rows = new Map<string, string>()
  for (const label of doc.querySelectorAll("td.header")) {
    const key = normalizeWhitespace(label.textContent).replace(/:$/, "").toLowerCase()
    const value = label.nextElementSibling
    if (value) rows.set(key, normalizeWhitespace(value.textContent))
  }

  const username = rows.get("user") ?? rows.get("username") ?? ""
  const uploadedBytes = tryParseSiteBytes(rows.get("uploaded") ?? "")
  const downloadedBytes = tryParseSiteBytes(rows.get("downloaded") ?? "")
  if (!username || uploadedBytes === undefined || downloadedBytes === undefined) {
    throw new Error(
      `Unexpected response from ${hostname}: Could not find profile stats on SportsCult page`
    )
  }

  const bonusCell = doc
    .querySelectorAll("td.green")
    .find((cell) => /\bBonus\b/i.test(cell.textContent))
  const bonusText = rows.get("bonus") ?? bonusCell?.textContent
  const bonus = tryParseCount(bonusText)
  const ratio = tryParseCount(rows.get("ratio"))
  const joinedDate = dateOnly(rows.get("joined on"))
  const lastAccessDate = dateOnly(rows.get("last access"))

  // Only count a clearly labelled seeding table with torrent rows (or a
  // numeric profile summary). An absent/changed table must not report zero.
  let seedingCount = count(rows.get("seeding"))
  if (seedingCount === null) {
    const tables = doc.querySelectorAll("#mcol div.b-content table.lista")
    const table = tables[2]
    const header = table?.querySelector("tr")
    if (header && /\bseeding\b/i.test(header.textContent)) {
      const torrentRows = table
        .querySelectorAll("tr")
        .filter((row) => row.querySelector('a[href*="page=torrent-details"]'))
      if (torrentRows.length > 0) seedingCount = torrentRows.length
    }
  }

  return {
    username,
    group: rows.get("rank") || null,
    uploadedBytes,
    downloadedBytes,
    ratio:
      downloadedBytes > 0n && ratio !== undefined && ratio >= 0
        ? ratio
        : computeRatio(uploadedBytes, downloadedBytes),
    bufferBytes: computeBufferBytes(uploadedBytes, downloadedBytes),
    seedingCount,
    leechingCount: count(rows.get("leeching")),
    seedbonus: bonus !== undefined && bonus >= 0 ? bonus : null,
    hitAndRuns: null,
    requiredRatio: null,
    warned: null,
    freeleechTokens: null,
    remoteUserId: userId,
    ...(joinedDate ? { joinedDate } : {}),
    ...(lastAccessDate ? { lastAccessDate } : {}),
  }
}

async function readProfile(
  baseUrl: string,
  credentials: ReturnType<typeof parseCredentials>,
  options?: FetchOptions
): Promise<TrackerStats> {
  const base = new URL("/index.php", baseUrl)
  if (base.protocol !== "https:") throw new Error("SportsCult requires HTTPS")
  const get = (url: string) =>
    fetchTrackerHtml({
      url,
      ...credentials,
      label: "SportsCult",
      proxyAgent: options?.proxyAgent,
      sessionExpiredMessage: EXPIRED,
    })

  const home = await get(base.href)
  const uid = extractSportsCultUserId(home, base.href)
  const profile = new URL(base)
  profile.searchParams.set("page", "usercp")
  profile.searchParams.set("uid", String(uid))
  const html = await get(profile.href)
  return parseSportsCultProfile(html, base.hostname, uid)
}

export class SportsCultAdapter implements TrackerAdapter {
  async fetchStats(
    baseUrl: string,
    apiToken: string,
    _apiPath: string,
    options?: FetchOptions
  ): Promise<TrackerStats> {
    return readProfile(baseUrl, parseCredentials(apiToken), options)
  }

  async fetchRaw(
    baseUrl: string,
    apiToken: string,
    _apiPath: string,
    options?: FetchOptions
  ): Promise<DebugApiCall[]> {
    const credentials = parseCredentials(apiToken)
    const endpoint = "/index.php?page=usercp"
    const label = "Profile"
    try {
      const stats = await readProfile(baseUrl, credentials, options)
      return [{ label, endpoint, data: stats, error: null }]
    } catch (err) {
      return [
        { label, endpoint, data: null, error: err instanceof Error ? err.message : "Request failed" },
      ]
    }
  }
}
