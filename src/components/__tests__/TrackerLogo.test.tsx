import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { TrackerLogo } from "@/components/TrackerLogo"
import { getTrackerBySlug } from "@/data/tracker-registry"

describe("TrackerLogo", () => {
  it("uses a bundled tracker logo when available", () => {
    const { container } = render(<TrackerLogo entry={getTrackerBySlug("torrentleech")} />)
    const src = container.querySelector("img")?.getAttribute("src")
    expect(decodeURIComponent(src ?? "")).toContain("/tracker-logos/torrentleech_logo.png")
  })

  it("renders a local monogram instead of fetching a remote icon", () => {
    const { container } = render(<TrackerLogo entry={getTrackerBySlug("hd-olimpo")} />)
    expect(screen.getByText("HDO")).toHaveAttribute("aria-hidden", "true")
    expect(container.querySelector("img")).toBeNull()
  })
})
