// src/lib/tracker-platforms/__tests__/sportscult.test.ts

import { afterEach, describe, expect, it, vi } from "vitest"
import {
  extractSportsCultUserId,
  parseSportsCultProfile,
  SportsCultAdapter,
} from "../adapters/sportscult"

const BASE = "https://tracker.example"
const HOME = '<a href="index.php?page=usercp&amp;uid=42">My profile</a>'
const PROFILE = `
<table>
  <tr><td class="header">User</td><td>example-user</td></tr>
  <tr><td class="header">Uploaded:</td><td>12 GiB</td></tr>
  <tr><td class="header">Downloaded:</td><td>3 GiB</td></tr>
  <tr><td class="header">Ratio:</td><td>4.00</td></tr>
  <tr><td class="header">Rank:</td><td>Athlete</td></tr>
  <tr><td class="header">Joined on</td><td>05/06/2026 10:00:00</td></tr>
  <tr><td class="header">Last access</td><td>29/12/2026 13:15:00</td></tr>
  <tr><td class="green">Bonus: 1,234.50</td></tr>
  <tr><td class="header">Seeding:</td><td>7</td></tr>
</table>`
const TOKEN = JSON.stringify({ cookies: "PHPSESSID=synthetic-secret", userAgent: "test-browser" })

afterEach(() => {
  vi.restoreAllMocks()
})

describe("SportsCult profile", () => {
  it("reads account statistics from labelled cells", () => {
    expect(parseSportsCultProfile(PROFILE, "tracker.example", 42)).toMatchObject({
      username: "example-user",
      uploadedBytes: 12n * 1024n ** 3n,
      downloadedBytes: 3n * 1024n ** 3n,
      ratio: 4,
      bufferBytes: 9n * 1024n ** 3n,
      group: "Athlete",
      seedbonus: 1234.5,
      seedingCount: 7,
      leechingCount: null,
      joinedDate: "2026-06-05",
      lastAccessDate: "2026-12-29",
      remoteUserId: 42,
    })
  })

  it("does not mistake omitted statistics for zero", () => {
    const html = PROFILE.replace("Seeding:", "Unrelated:")
      .replace("Bonus:", "Unrelated:")
      .replace("05/06/2026", "31/02/2026")
    const stats = parseSportsCultProfile(html, "tracker.example", 42)
    expect(stats.seedingCount).toBeNull()
    expect(stats.seedbonus).toBeNull()
    expect(stats.joinedDate).toBeUndefined()
  })

  it("rejects missing required data, login forms and challenges", () => {
    expect(() =>
      parseSportsCultProfile(PROFILE.replace("3 GiB", "?"), "tracker.example", 42)
    ).toThrow("Could not find profile stats")
    expect(() => extractSportsCultUserId('<input type="password">', BASE)).toThrow(
      "Session expired"
    )
    expect(() => extractSportsCultUserId("<title>Just a moment...</title>", BASE)).toThrow(
      "Cloudflare challenge detected"
    )
  })

  it("refuses ambiguous, off-origin or absent profile links", () => {
    expect(extractSportsCultUserId(HOME, BASE)).toBe(42)
    expect(() => extractSportsCultUserId(HOME.replace("42", "0"), BASE)).toThrow()
    expect(() =>
      extractSportsCultUserId(
        '<a href="https://other.example/index.php?page=usercp&amp;uid=42">Profile</a>',
        BASE
      )
    ).toThrow()
    expect(() => extractSportsCultUserId(HOME + HOME.replace("42", "43"), BASE)).toThrow()
  })

  it("uses only the same-origin home and self-profile GET requests", async () => {
    const fetch = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(new Response(HOME))
      .mockResolvedValueOnce(new Response(PROFILE))
    const stats = await new SportsCultAdapter().fetchStats(BASE, TOKEN, "/unused", {
      remoteUserId: 999,
    })
    expect(stats.remoteUserId).toBe(42)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      `${BASE}/index.php`,
      `${BASE}/index.php?page=usercp&uid=42`,
    ])
    for (const [, init] of fetch.mock.calls) {
      expect(init?.method ?? "GET").toBe("GET")
      expect(init?.redirect).toBe("manual")
    }
  })

  it("returns parsed debug stats without the source HTML or cookie", async () => {
    const secretHtml = `${PROFILE}<div>synthetic-secret</div>`
    vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(new Response(HOME))
      .mockResolvedValueOnce(new Response(secretHtml))
    const calls = await new SportsCultAdapter().fetchRaw(BASE, TOKEN, "/index.php")
    expect(calls).toEqual([
      {
        label: "Profile",
        endpoint: "/index.php?page=usercp",
        data: expect.objectContaining({ username: "example-user", remoteUserId: 42 }),
        error: null,
      },
    ])
    const serialized = JSON.stringify(calls, (_, value) => {
      return typeof value === "bigint" ? value.toString() : value
    })
    expect(serialized).not.toContain("synthetic-secret")
    expect(serialized).not.toContain("<table>")
  })

  it("does not follow a login or off-origin redirect", async () => {
    const fetch = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(null, { status: 302, headers: { Location: "https://other.example/" } })
    )
    await expect(new SportsCultAdapter().fetchStats(BASE, TOKEN, "/index.php")).rejects.toThrow(
      "Session expired"
    )
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
