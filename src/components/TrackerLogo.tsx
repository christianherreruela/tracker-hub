import Image from "next/image"
import type { TrackerRegistryEntry } from "@/data/tracker-registry"
import { hexToRgba } from "@/lib/color-utils"

/** Bundled icons only. Never contact private trackers to resolve a missing image. */
export function TrackerLogo({
  entry,
  name,
  size = 20,
}: {
  entry?: TrackerRegistryEntry
  name?: string
  size?: number
}) {
  if (entry?.logo?.startsWith("/tracker-logos/")) {
    return <Image src={entry.logo} alt="" width={size} height={size}
      className="shrink-0 rounded-sm object-contain" style={{ width: size, height: size }} />
  }
  const initials = (entry?.abbreviation || name || "?").slice(0, 4).toUpperCase()
  const color = entry?.color || "#64748b"
  return <span aria-hidden="true"
    className="shrink-0 inline-flex items-center justify-center rounded-sm font-sans font-bold leading-none"
    style={{ width: size, height: size, fontSize: size * (initials.length > 2 ? 0.32 : 0.48),
      color: "var(--color-primary)", backgroundColor: hexToRgba(color, 0.26),
      border: `1px solid ${hexToRgba(color, 0.65)}` }}>
    {initials}
  </span>
}
