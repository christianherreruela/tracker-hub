![CI](https://github.com/jordanlambrecht/tracker-tracker/actions/workflows/ci.yml/badge.svg)
![Version](https://img.shields.io/github/package-json/v/jordanlambrecht/tracker-tracker)
![Self-Hosted](https://img.shields.io/badge/self--hosted-Docker-2496ed)
![Docker Pulls](https://img.shields.io/docker/pulls/jordyjordy/tracker-tracker)

[![Documentation](https://img.shields.io/badge/Documentation-→-00d4ff)](https://jordanlambrecht.github.io/tracker-tracker/)

<p align="center">
  <img src="https://raw.githubusercontent.com/jordanlambrecht/tracker-tracker/main/public/img/trackerTracker_logo.svg" alt="Tracker Tracker" width="400" />
</p>

Self-hosted dashboard for monitoring private tracker stats over time. Track upload, download, ratio, buffer, seedbonus, and rank across all your trackers from one place.

## Features

- Per-tracker and fleet-wide stats with 30+ charts
- UNIT3D, Gazelle, GGn, Nebulance, MAM, and AvistaZ network support out of the box
- qBittorrent and Transmission integration, with cross-seed tracking, activity heatmaps, and speed history ([download clients](https://jordanlambrecht.github.io/tracker-tracker/features/download-clients/))
- Prowlarr integration that shows each tracker's indexer status and stats from one or more Prowlarr instances
- Everything stays on your machine. No telemetry, no phoning home.

## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/jordanlambrecht/tracker-tracker/main/docs/trackerTracker_screenshot_dashboard.png" alt="Tracker Tracker Dashboard" width="1080" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/jordanlambrecht/tracker-tracker/main/docs/trackerTracker_screenshot_trackerPage_v2.png" alt="Tracker Tracker tracker page" width="1080" />
</p>

More screenshots are in the [docs folder](https://github.com/jordanlambrecht/tracker-tracker/tree/main/docs).

## Supported trackers

Verified (tested against a live account): Aither, AnimeZ, Anthelion, AvistaZ, Blutopia, C411, CinemaZ, Concertos, DarkPeers, DigitalCore.Club, FearNoPeer, FileList, GazelleGames, HAWKE-UNO, IPTorrents, LST, MyAnonaMouse, Nebulance, OldToons, OnlyEncodes, Orpheus, Phoenix Project, Racing4Everyone, REDacted, ReelFliX, RetroToon World, seedpool, SkipTheCommercials, TorrentLeech, Upload.cx, Yu-Scene.

Unverified (the adapter exists but has not been tested against a live account): AlphaRatio, AnimeBytes, BroadcasTheNet, Cathode-Ray.Tube, DreadVault, Empornium, ExoticaZ, Great Poster Wall, InfinityHD, Luminarr, MoreThanTV, PassThePopcorn, PrivateHD, Retro Movies Club, RocketHD, SeedCore, TR4KER, Zenith.

Profile-only opt-in previews (live account not tested): 720pier, HappyFappy, SportsCult. Automatic polls are limited to once every 24 hours. Use only if authorized by tracker staff.

Not supported yet: AB Torrents, AsianCinema, BeyondHD, Bibliotik, Cinemageddon, HDBits, HD-Torrents, Portugas, Secret Cinema, TV-Vault, UHDBits.

## Quick Start

```bash
mkdir tracker-tracker && cd tracker-tracker
```

1. Download the compose file and example env:

   ```bash
   curl -LO https://raw.githubusercontent.com/jordanlambrecht/tracker-tracker/main/docker-compose.yml
   curl -L https://raw.githubusercontent.com/jordanlambrecht/tracker-tracker/main/.env.example -o .env
   ```

2. Generate secrets and paste them into `.env`:

   ```bash
   # Run these, then copy the output into .env
   openssl rand -base64 24   # → POSTGRES_PASSWORD
   openssl rand -base64 48   # → SESSION_SECRET
   ```

   Keep `SESSION_SECRET` safe and never change it, because it wraps your encryption key.

3. Start the stack:

   ```bash
   docker compose up -d
   ```

4. Visit `http://localhost:3000` to set your master password and start adding trackers.

To update:

```bash
docker compose pull && docker compose up -d
```

The database schema is synced automatically on startup.

Environment variables, volumes, ports, and reverse proxy examples are in [Docker Configuration](https://jordanlambrecht.github.io/tracker-tracker/getting-started/docker-config/). To use an existing Postgres, see [Using an external database](https://jordanlambrecht.github.io/tracker-tracker/getting-started/installation/#using-an-external-database).

## Locked out?

There is no "forgot password" email. The app container ships a recovery command instead:

```bash
docker exec -it tracker-tracker-app tt-recover --check    # can I recover? writes nothing
```

Do not edit `password_hash` by hand. Every stored secret is encrypted with a key derived from your master password, so a hand edit orphans all of them permanently. The full walkthrough is in [Lost Master Password](https://jordanlambrecht.github.io/tracker-tracker/reference/password-recovery/).

## Documentation

Full documentation is at **[jordanlambrecht.github.io/tracker-tracker](https://jordanlambrecht.github.io/tracker-tracker/)**.

- [Installation](https://jordanlambrecht.github.io/tracker-tracker/getting-started/installation/)
- [Adding a tracker](https://jordanlambrecht.github.io/tracker-tracker/trackers/adding-a-tracker/)
- [Troubleshooting](https://jordanlambrecht.github.io/tracker-tracker/troubleshooting/)

## Contributing

PRs welcome. To run the app from source, see [Local Development](https://jordanlambrecht.github.io/tracker-tracker/contributing/local-development/). [Adding a tracker](https://jordanlambrecht.github.io/tracker-tracker/contributing/adding-a-tracker/) has the full guide for new trackers. Start from [`_template.ts`](https://github.com/jordanlambrecht/tracker-tracker/blob/main/src/data/trackers/_template.ts). Partial entries are fine if you set `draft: true`.

Other places help is useful:

- Download client adapters for Deluge and rTorrent. See [`src/lib/download-clients/`](https://github.com/jordanlambrecht/tracker-tracker/tree/main/src/lib/download-clients) for the pattern: an adapter under `adapters/`, its transport in a sibling folder, and one `case` in `factory.ts`.
- Adapters for trackers that do not run a supported platform (see the [adapter standard](https://jordanlambrecht.github.io/tracker-tracker/contributing/adapter-standard/))
- Verifying a tracker from the unverified list above against a live account
- Security review (see [SECURITY.md](https://github.com/jordanlambrecht/tracker-tracker/blob/main/SECURITY.md))
- Feedback on other screen sizes, since I only have a 16" MBP to test on
- Charts and data visualization

Tracker Tracker is free and independently maintained. [GitHub Sponsors](https://github.com/sponsors/jordanlambrecht) for recurring support, [Buy Me a Coffee](https://buymeacoffee.com/jordyjordy) for a one-off.

## Built with

Next.js 16 (App Router), PostgreSQL with Drizzle ORM, ECharts, node-cron, Argon2, and jose.

## License

[GPL-3.0](https://github.com/jordanlambrecht/tracker-tracker/blob/main/LICENSE)

### Local-only tracker statistics (Tracker Hub)

Torrentland and Boxing Torrents can be added without tracker credentials.
Select the tracker and open its detail page. Enter the official upload and download
totals and, optionally, rank, bonus, seeding/leeching and hit-and-run counts.
Choose **Manual only** or **Hybrid (local client estimates)**. This feature never
polls the tracker website or uses RSS, API tokens, cookies or automated login.
It does not change any torrent or initiate transfers.

Hybrid mode uses the existing Transmission and qBittorrent client polling interval
and matches torrents by a unique announce host or explicit client tag/label.
Conflicting matches are skipped. The first successful sample after calibration
establishes the counter baseline (some traffic before this sample may be missed).
Only subsequent deltas and genuinely new local torrents are included. Removed or
reset counters do not subtract totals; imports and ambiguous data may be missed.
Freeleech, upload multipliers, traffic from other clients and tracker-specific
accounting make the estimates different from official credit. Enter new official
totals to recalibrate. A backup restore or stats reset requires recalibration.
