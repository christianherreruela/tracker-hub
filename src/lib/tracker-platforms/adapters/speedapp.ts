// src/lib/tracker-platforms/adapters/speedapp.ts

import { computeBufferBytes, computeRatio } from "@/lib/data-transforms"
import { validateHeaderToken } from "@/lib/tracker-credentials/header-token"
import type { DebugApiCall, FetchOptions, TrackerAdapter, TrackerStats } from "../contract"
import { adapterFetch } from "../helpers/adapter-fetch"
import { pollError } from "../helpers/poll-error"

// API field mapping is based on the public SpeedApp integration definition.
// All fixture values are synthetic until an authenticated account is tested.
const CLASSES = [
  "Peasant",
  "User",
  "Power User",
  "Elite User",
  "Xtreme User",
  "Super User",
  "Legend User",
  "VIP",
  "Legend VIP",
  "Hyperseeder",
  "Hall of Fame",
  "Helper",
  "Junior Uploader",
  "Uploader",
  "Elite Uploader",
  "Encoder",
  "Junior Moderator",
  "Moderator",
  "Administrator",
  "Supervisor",
  "Owner",
  "Coder",
]

function parseBytes(value: unknown, field: string, host: string): bigint {
  if (typeof value === "string" && /^\d+$/.test(value)) return BigInt(value)
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) {
    return BigInt(value)
  }
  throw new Error(`Unexpected response from ${host}: missing or invalid ${field}`)
}

function count(value: unknown): number | null {
  const num = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value
  return typeof num === "number" && Number.isSafeInteger(num) && num >= 0 ? num : null
}

function points(value: unknown): number | null {
  const num =
    typeof value === "string" && /^\d+(\.\d+)?$/.test(value) ? Number(value) : value
  return typeof num === "number" && Number.isFinite(num) && num >= 0 ? num : null
}

function className(value: unknown): string | null {
  const id = count(value)
  if (id !== null) return CLASSES[id] ?? null
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null
}

function parseStats(body: unknown, host: string): TrackerStats {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error(`Unexpected response from ${host}: expected an account object`)
  }
  const data = body as Record<string, unknown>
  const uploadedBytes = parseBytes(data.uploaded, "uploaded", host)
  const downloadedBytes = parseBytes(data.downloaded, "downloaded", host)
  if (typeof data.username !== "string" || data.username.trim() === "") {
    throw new Error(`Unexpected response from ${host}: missing username`)
  }

  return {
    username: data.username,
    group: className(data.class),
    uploadedBytes,
    downloadedBytes,
    ratio: computeRatio(uploadedBytes, downloadedBytes),
    bufferBytes: computeBufferBytes(uploadedBytes, downloadedBytes),
    seedingCount: count(data.seeding),
    leechingCount: null,
    seedbonus: points(data.bonus_points),
    hitAndRuns: count(data.hit_and_runs),
    requiredRatio: null,
    warned: null,
    freeleechTokens: count(data.fl_tokens),
    remoteUserId: count(data.user_id) ?? undefined,
    joinedDate:
      typeof data.join_date === "string" && Number.isFinite(Date.parse(data.join_date))
        ? data.join_date
        : undefined,
  }
}

export class SpeedAppAdapter implements TrackerAdapter {
  async fetchStats(
    baseUrl: string,
    apiToken: string,
    apiPath: string,
    options?: FetchOptions
  ): Promise<TrackerStats> {
    const token = validateHeaderToken(apiToken)
    const host = new URL(baseUrl).hostname
    const url = new URL(apiPath, baseUrl).toString()
    const body = await adapterFetch<unknown>(url, host, options, {
      Authorization: `Bearer ${token}`,
    })
    return parseStats(body, host)
  }

  async fetchRaw(
    baseUrl: string,
    apiToken: string,
    apiPath: string,
    options?: FetchOptions
  ): Promise<DebugApiCall[]> {
    const token = validateHeaderToken(apiToken)
    const host = new URL(baseUrl).hostname
    const url = new URL(apiPath, baseUrl).toString()
    try {
      const body = await adapterFetch<unknown>(url, host, options, {
        Authorization: `Bearer ${token}`,
      })
      return [
        {
          label: "User Stats",
          endpoint: apiPath,
          data: body,
          error: pollError(() => parseStats(body, host)),
        },
      ]
    } catch (err) {
      return [
        {
          label: "User Stats",
          endpoint: apiPath,
          data: null,
          error: err instanceof Error ? err.message : "Request failed",
        },
      ]
    }
  }
}
