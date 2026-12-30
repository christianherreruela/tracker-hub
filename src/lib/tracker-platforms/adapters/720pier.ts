// Profile-only preview for 720pier's phpBB/PPK tracker extension.
// The English field labels are based on a user-supplied profile screenshot.
// Never follow profile links, log in, or request torrent data.
import { type HTMLElement, parse as parseHtml } from "node-html-parser"
import { computeBufferBytes, computeRatio } from "@/lib/data-transforms"
import { validateCookieHeader } from "@/lib/tracker-credentials/cookie-header"
import type { DebugApiCall, FetchOptions, TrackerAdapter, TrackerStats } from "../contract"
import { parseCredentialJson } from "../helpers/cookie-credentials"
import { SessionExpiredError } from "../helpers/errors"
import { fetchTrackerHtml } from "../helpers/html-fetch"
import {
  isCloudflareChallenge,
  normalizeWhitespace,
  tryParseSiteBytes,
} from "../helpers/html-parse"

const EXPIRED = "Session expired. Browser cookies need to be refreshed"
const EXAMPLE = "phpbb3_example_u=42; phpbb3_example_sid=abc123"
const UNEXPECTED = "Unexpected response from 720pier: Could not verify English profile stats"

// The phpBB session identifies its user via matching *_u and *_sid cookies.
// Anonymous is user 1. Reject ambiguity rather than querying another profile.
function userIdFromCookies(cookies: string): number {
  const pairs = cookies.split(";").map((pair) => pair.trim().split(/=(.*)/s, 2))
  const users = pairs.filter(([name]) => name.endsWith("_u"))
  if (users.length === 1) {
    const [name, value] = users[0]
    const sessionName = name.slice(0, -2) + "_sid"
    const sessions = pairs.filter(([key]) => key === sessionName)
    const id = Number(value)
    if (
      /^\d+$/.test(value ?? "") &&
      Number.isSafeInteger(id) &&
      id > 1 &&
      sessions.length === 1 &&
      sessions[0][1]
    ) return id
  }
  throw new Error("720pier requires cookies for one logged-in phpBB user (*_u and *_sid)")
}

function credentials(apiToken: string) {
  const { cookies, username, userAgent } = parseCredentialJson(apiToken, "720pier", [
    "cookies", "username", "userAgent",
  ] as const)
  const clean = validateCookieHeader(cookies, {
    example: EXAMPLE,
    extraCookieNames: ["\\w+_u", "\\w+_sid"],
  })
  return { cookies: clean, username: username.trim(), userAgent, id: userIdFromCookies(clean) }
}

function sameName(a: string, b: string) {
  return normalizeWhitespace(a).toLowerCase() === normalizeWhitespace(b).toLowerCase()
}

function selfProfile(doc: HTMLElement, base: URL, id: number, username: string): boolean {
  const nav = doc.querySelector("#username_logged_in")
  if (!nav) return false
  const links = nav.querySelectorAll("a[href]")
  const named = links.some((a) => sameName(a.textContent, username))
  const profile = links.some((a) => {
    try {
      const url = new URL(a.getAttribute("href") ?? "", base)
      return url.origin === base.origin &&
        url.pathname === "/memberlist.php" &&
        url.searchParams.get("mode") === "viewprofile" &&
        url.searchParams.get("u") === String(id)
    } catch { return false }
  })
  const identity = doc.querySelectorAll("h2,h3,h4,th").some((node) =>
    [`Contact ${username}`, `Viewing profile - ${username}`, `Viewing profile – ${username}`]
      .some((value) => sameName(node.textContent, value))
  )
  return named && profile && identity
}

// Support phpBB panels using list, table or definition-list rows. Only
// accept whole fields, never incidental mentions in navigation or other panels.
function field(root: HTMLElement, label: string): string | undefined {
  const values = new Set<string>()
  const pattern = new RegExp(`^${label}\\s*:\\s*(.*)$`, "i")
  for (const node of root.querySelectorAll("tr,td,th,li,dt,p,div")) {
    const match = normalizeWhitespace(node.textContent).match(pattern)
    if (!match) continue
    const value = match[1] || normalizeWhitespace(node.nextElementSibling?.textContent ?? "")
    if (value && !/\b(?:Uploaded|Downloaded|Ratio|Seeding|Leeching|Torrents|Comments)\s*:/i.test(value)) {
      values.add(value)
    }
  }
  return values.size === 1 ? [...values][0] : undefined
}

function bytes(value: string | undefined): bigint | undefined {
  if (!value || !/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?\s*[A-Za-z]+$/.test(value)) return undefined
  const amount = tryParseSiteBytes(value.replace(/\bBytes?$/i, "B"))
  return amount !== undefined && amount <= 9223372036854775807n ? amount : undefined
}

function count(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  const n = Number(value)
  return Number.isSafeInteger(n) && n <= 2147483647 ? n : null
}

function dateOnly(value: string | undefined): string | undefined {
  const match = value?.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})(?:,|$)/)
  if (!match) return undefined
  const month = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].indexOf(match[2].toLowerCase()) + 1
  if (!month) return undefined
  const date = `${match[3]}-${String(month).padStart(2,"0")}-${match[1].padStart(2,"0")}`
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : undefined
}

export function parse720pierProfile(html: string, base: URL, id: number, username: string): TrackerStats {
  if (isCloudflareChallenge(html)) throw new SessionExpiredError("Cloudflare challenge detected. Stop polling 720pier")
  const doc = parseHtml(html)
  if (doc.querySelector('input[type="password"]') || !doc.querySelector("#username_logged_in")) {
    throw new SessionExpiredError(EXPIRED)
  }
  if (!selfProfile(doc, base, id, username)) throw new Error(UNEXPECTED)
  const headings = doc.querySelectorAll("h2,h3,h4,th,div")
    .filter((node) => sameName(node.textContent, "Tracker data"))
  if (!headings.length) throw new Error(UNEXPECTED)
  let panel: HTMLElement | null = headings[0].parentNode
  // Prefer the nearest container that contains both totals. Never fall back to
  // a whole page, which could contain unrelated stats.
  for (let depth = 0; panel && depth < 4; depth++, panel = panel.parentNode) {
    if (["HTML", "BODY"].includes(panel.tagName) || !panel.tagName) break
    const uploadedBytes = bytes(field(panel, "Uploaded"))
    const downloadedBytes = bytes(field(panel, "Downloaded"))
    if (uploadedBytes === undefined || downloadedBytes === undefined) continue
    const ratioText = field(panel, "Ratio")
    if (!ratioText) throw new Error(UNEXPECTED)
    const numericRatio = /^\d+(?:\.\d+)?$/.test(ratioText) ? Number(ratioText) : NaN
    const infinite = /^(?:Inf\.?|Infinity|∞)$/i.test(ratioText)
    if (!(Number.isFinite(numericRatio) || (downloadedBytes === 0n && infinite))) throw new Error(UNEXPECTED)
    const joinedDate = dateOnly(field(doc, "Joined"))
    return {
      username,
      group: null,
      uploadedBytes,
      downloadedBytes,
      ratio: downloadedBytes === 0n ? computeRatio(uploadedBytes, downloadedBytes) : numericRatio,
      bufferBytes: computeBufferBytes(uploadedBytes, downloadedBytes),
      seedingCount: count(field(panel, "Seeding")),
      leechingCount: count(field(panel, "Leeching")),
      seedbonus: null,
      hitAndRuns: null,
      requiredRatio: null,
      warned: null,
      freeleechTokens: null,
      remoteUserId: id,
      ...(joinedDate ? { joinedDate } : {}),
    }
  }
  throw new Error(UNEXPECTED)
}

async function readProfile(baseUrl: string, auth: ReturnType<typeof credentials>, options?: FetchOptions) {
  const base = new URL("/memberlist.php", baseUrl)
  if (base.protocol !== "https:") throw new Error("720pier requires HTTPS")
  base.searchParams.set("mode", "viewprofile")
  base.searchParams.set("u", String(auth.id))
  const html = await fetchTrackerHtml({
    url: base.href,
    cookies: auth.cookies,
    userAgent: auth.userAgent,
    label: "720pier",
    proxyAgent: options?.proxyAgent,
    sessionExpiredMessage: EXPIRED,
  })
  return parse720pierProfile(html, base, auth.id, auth.username)
}

export class Pier720Adapter implements TrackerAdapter {
  async fetchStats(baseUrl: string, apiToken: string, _apiPath: string, options?: FetchOptions): Promise<TrackerStats> {
    return readProfile(baseUrl, credentials(apiToken), options)
  }

  async fetchRaw(baseUrl: string, apiToken: string, _apiPath: string, options?: FetchOptions): Promise<DebugApiCall[]> {
    const auth = credentials(apiToken)
    const endpoint = "/memberlist.php?mode=viewprofile"
    const label = "Profile"
    try {
      const stats = await readProfile(baseUrl, auth, options)
      return [{ label, endpoint, data: stats, error: null }]
    } catch (err) {
      return [{ label, endpoint, data: null, error: err instanceof Error ? err.message : "Request failed" }]
    }
  }
}
