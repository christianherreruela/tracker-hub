import { afterEach, describe, expect, it, vi } from "vitest"
import { Pier720Adapter, parse720pierProfile } from "../adapters/720pier"

const BASE = "https://720pier.ru"
const URL_PROFILE = new URL("/memberlist.php?mode=viewprofile&u=42", BASE)
const TOKEN = JSON.stringify({
  cookies: "phpbb3_example_u=42; phpbb3_example_sid=synthetic-secret",
  username: "test-user",
  userAgent: "test-browser",
})
// Synthetic phpBB markup with the English labels from the user's screenshot.
const PROFILE = `
<div id="username_logged_in">
  <a href="./ucp.php" class="header-profile">test-user</a>
  <a href="./memberlist.php?mode=viewprofile&amp;u=42">Profile</a>
</div>
<div class="panel"><h3>Contact test-user</h3></div>
<div class="panel"><h3>User statistics</h3>
  <dl><dt>Joined:</dt><dd>11 Dec 2026, 01:02</dd></dl>
</div>
<div class="panel"><div class="inner"><h3>Tracker data</h3>
<div class="row">Torrents: <b>0</b></div>
<div class="row">Comments: <b>0</b></div>
<div class="row">Ratio: <b>Inf.</b></div>
<div class="row">Uploaded: <b>0 Bytes</b></div>
<div class="row">Downloaded: <b>0 Bytes</b></div>
</div></div>
<div class="panel"><h3>Torrent data</h3><a href="/unused">Seeding</a></div>
`
const parse = (html: string) => parse720pierProfile(html, URL_PROFILE, 42, "test-user")
afterEach(() => vi.restoreAllMocks())

describe("720pier profile-only preview", () => {
  it("reads a new account without inventing torrent counts or bonus", () => {
    expect(parse(PROFILE)).toMatchObject({
      username: "test-user",
      uploadedBytes: 0n,
      downloadedBytes: 0n,
      group: null,
      seedingCount: null,
      leechingCount: null,
      seedbonus: null,
      requiredRatio: null,
      joinedDate: "2026-12-11",
      remoteUserId: 42,
    })
  })
  it("reads nonzero totals and the official ratio", () => {
    const profile = PROFILE.replace("Inf.", "4.00").replace("0 Bytes", "12 GiB").replace("0 Bytes", "3 GiB")
    expect(parse(profile)).toMatchObject({
      uploadedBytes: 12n * 1024n ** 3n,
      downloadedBytes: 3n * 1024n ** 3n,
      ratio: 4,
      bufferBytes: 9n * 1024n ** 3n,
    })
  })
  it("rejects expired sessions, mismatched profiles and incomplete stats", () => {
    expect(() => parse('<input type="password">')).toThrow("Session expired")
    expect(() => parse(PROFILE.replace("u=42", "u=43"))).toThrow()
    expect(() => parse(PROFILE.replace("Contact test-user", "Contact other-user"))).toThrow()
    expect(() => parse(PROFILE.replace("Downloaded:", "Unknown:"))).toThrow()
    expect(() => parse(PROFILE.replace("0 Bytes", "0..0 Bytes"))).toThrow()
    expect(() => parse(PROFILE.replace("Inf.", "Unknown"))).toThrow()
  })
  it("uses only one self-profile GET, with no redirects or use of stored ids", async () => {
    const fetch = vi.spyOn(global, "fetch").mockResolvedValueOnce(new Response(PROFILE))
    const result = await new Pier720Adapter().fetchStats(BASE, TOKEN, "/unused", { remoteUserId: 123 })
    expect(result.remoteUserId).toBe(42)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch.mock.calls[0][0]).toBe(URL_PROFILE.href)
    expect(fetch.mock.calls[0][1]?.method ?? "GET").toBe("GET")
    expect(fetch.mock.calls[0][1]?.redirect).toBe("manual")
  })
  it("rejects anonymous, incomplete and ambiguous cookies before a request", async () => {
    const fetch = vi.spyOn(global, "fetch")
    for (const cookies of ["p_u=1; p_sid=x", "p_u=42", "p_u=42; p_sid=x; q_u=43; q_sid=y"]) {
      await expect(new Pier720Adapter().fetchStats(BASE, JSON.stringify({ ...JSON.parse(TOKEN), cookies }), "/unused")).rejects.toThrow()
    }
    expect(fetch).not.toHaveBeenCalled()
  })
  it("refuses redirects without a second request", async () => {
    const fetch = vi.spyOn(global, "fetch").mockResolvedValueOnce(new Response(null, {status:302, headers:{Location:"https://other.example/"}}))
    await expect(new Pier720Adapter().fetchStats(BASE, TOKEN, "/unused")).rejects.toThrow("Session expired")
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it("exposes only parsed debug stats", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(new Response(PROFILE + "<div>synthetic-secret</div>"))
    const debug = await new Pier720Adapter().fetchRaw(BASE, TOKEN, "/unused")
    expect(debug[0].error).toBeNull()
    expect(debug[0].data).toMatchObject({ remoteUserId: 42 })
    expect(JSON.stringify(debug, (_, v) => typeof v === "bigint" ? v.toString() : v)).not.toContain("synthetic-secret")
  })
})
