# AI News Agent

A local web-based AI news source finder for daily model and product updates.

The app checks a fixed set of trusted AI information sources, keeps items from the last 24 hours, and displays them as a dark, timeline-style local dashboard.

## What It Does

- Fetches AI model and product updates from configured sources.
- Supports RSS, Atom, JSON feed-like responses, GitHub release Atom feeds, and simple official HTML pages.
- Filters updates to the latest 24 hours.
- Sorts updates newest first.
- Groups updates by date in a timeline layout.
- Shows source health status for each configured source.
- Loads data automatically when the page opens.

## Current Scope

Initial company/source coverage focuses on:

- OpenAI
- Anthropic
- Google DeepMind
- Meta AI
- DeepSeek
- A small set of high-signal secondary sources

This MVP intentionally does not include summaries, ranking, deduplication, scheduled jobs, user login, or push notifications.

## Requirements

- Node.js 20 or newer
- Network access to the configured source URLs

No external npm dependencies are required.

## Run Locally

```bash
npm run dev
```

By default the app starts at:

```text
http://127.0.0.1:3000
```

If port 3000 is already in use, choose another port:

```bash
PORT=3001 npm run dev
```

Then open the local URL in a browser. The page automatically checks sources when it loads. To refresh the data, refresh the browser page.

## Test

```bash
npm test
```

The tests cover:

- RSS parsing
- Atom parsing
- JSON feed parsing
- Simple dated HTML link parsing
- 24-hour filtering and newest-first sorting
- Per-source failure isolation

## Project Structure

```text
public/
  index.html      Local dashboard shell
  styles.css      Dark AI timeline UI
  app.js          Browser rendering and automatic refresh

src/
  agent.js        Source refresh orchestration
  feedParser.js   RSS, Atom, JSON, and HTML parsing
  server.js       Local HTTP server and API routes
  sources.js      Fixed source list

tests/
  agent.test.js
  feedParser.test.js
```

## API

### `GET /api/refresh`

Fetches configured sources and returns recent items plus source statuses.

Response shape:

```json
{
  "refreshedAt": "2026-06-23T08:01:05.128Z",
  "windowHours": 24,
  "itemCount": 20,
  "items": [],
  "statuses": []
}
```

### `GET /api/sources`

Returns the configured source list.

## Source Configuration

Sources are defined in `src/sources.js`.

Each source includes:

- `id`
- `name`
- `company`
- `type`
- `url`
- `format`

Supported formats:

- `rss`
- `atom`
- `json`
- `github-releases`
- `html-links`

## Notes

Some official AI company pages do not expose stable RSS feeds. For those sources, the MVP uses simple dated HTML link parsing. This is intentionally lightweight and may need future tuning if a source changes page structure.

