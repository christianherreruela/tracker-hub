// src/lib/tracker-platforms/__tests__/speedapp.test.ts

import { afterEach, describe, expect, it, vi } from "vitest"
import { SpeedAppAdapter } from "../adapters/speedapp"

const BASE = "https://speedapp.io"
const PATH = "/api/me"
const TOKEN = "synthetic-token"
const adapter = new SpeedAppAdapter()

// Synthetic data; no real user credentials or account information.
const account = {
  user_id: 123,
  username: "test-user",
  class: 2,
  uploaded: "1000",
  downloaded: 200,
  seeding: 12,
  bonus_points: "42.5",
  hit_and_runs: 0,
  fl_tokens: 3,
  join_date: "2025-01-01",
}

function mockBody(body: unknown) {
  return vi.spyOn(global, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => body,
  } as Response)
}

describe("SpeedAppAdapter", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("maps account statistics and sends the token in an Authorization header only", async () => {
    const fetchSpy = mockBody(account)
    const stats = await adapter.fetchStats(BASE, TOKEN, PATH)
    expect(stats).toMatchObject({
      username: "test-user",
      group: "Power User",
      uploadedBytes: 1000n,
      downloadedBytes: 200n,
      ratio: 5,
      bufferBytes: 800n,
      seedingCount: 12,
      leechingCount: null,
      seedbonus: 42.5,
      hitAndRuns: 0,
      freeleechTokens: 3,
      requiredRatio: null,
      warned: null,
      remoteUserId: 123,
      joinedDate: "2025-01-01",
    })
    expect(fetchSpy).toHaveBeenCalledWith(
      `${BASE}${PATH}`,
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: `Bearer ${TOKEN}` }),
        redirect: "manual",
      })
    )
  })

  it("preserves exact byte strings and distinguishes unknown from zero", async () => {
    mockBody({ username: "test-user", uploaded: "9007199254740993", downloaded: 0 })
    const stats = await adapter.fetchStats(BASE, TOKEN, PATH)
    expect(stats.uploadedBytes).toBe(9007199254740993n)
    expect(stats.ratio).toBe(Infinity)
    expect(stats.seedingCount).toBeNull()
    expect(stats.hitAndRuns).toBeNull()
    expect(stats.group).toBeNull()
  })

  it.each([undefined, null, -1, "invalid", 1.5, Number.MAX_SAFE_INTEGER + 1])(
    "rejects an invalid byte total (%s) in both poll and debug output",
    async (uploaded) => {
      mockBody({ ...account, uploaded })
      await expect(adapter.fetchStats(BASE, TOKEN, PATH)).rejects.toThrow("uploaded")
      const calls = await adapter.fetchRaw(BASE, TOKEN, PATH)
      expect(calls[0].error).toContain("uploaded")
    }
  )

  it("reports a valid debug call", async () => {
    mockBody(account)
    expect(await adapter.fetchRaw(BASE, TOKEN, PATH)).toEqual([
      { label: "User Stats", endpoint: PATH, data: account, error: null },
    ])
  })
})
