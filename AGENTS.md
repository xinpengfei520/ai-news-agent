# Agents Guide

This file gives coding agents the local project rules and context.

## Project Goal

This project is an MVP AI news source finder. It should help the user avoid manually checking many AI model and product update sources every day.

The app is a local web page. It automatically fetches recent source updates on page load and displays them in a dark timeline UI grouped by date.

## Important Behavior

- The page should auto-refresh data on load.
- Do not reintroduce a page-level refresh button unless the user explicitly asks for it.
- Users refresh data by refreshing the browser page.
- Keep the time window at the latest 24 hours unless the user asks to change it.
- Keep the output simple: title, source, time, link, company, and source type.
- Preserve per-source status display so source failures are visible.

## Architecture

- `src/server.js`: local HTTP server.
- `src/agent.js`: refresh orchestration, source status handling, 24-hour filtering, sorting.
- `src/feedParser.js`: parsing for RSS, Atom, JSON, and simple dated HTML pages.
- `src/sources.js`: fixed source list.
- `public/app.js`: frontend rendering and automatic API refresh.
- `public/styles.css`: dark AI timeline interface.
- `public/index.html`: page shell.
- `tests/`: Node test runner tests.

## Development Commands

```bash
npm run dev
npm test
```

Use another port if needed:

```bash
PORT=3001 npm run dev
```

## Coding Constraints

- Use Node.js built-ins where practical. The current project has no external dependencies.
- Keep changes small and focused.
- Prefer adding tests for parser or agent behavior changes.
- Do not hide source failures; return them in `statuses`.
- Do not add summaries, rankings, storage, scheduled jobs, auth, or push integrations unless requested.
- Keep source parsing resilient but simple. This is an MVP, not a crawler framework.

## UI Direction

The current UI direction is dark AI technology, but restrained:

- Dark background with subtle grid and scanline atmosphere.
- Date-grouped timeline.
- Thin, low-glow timeline line.
- Small, soft timeline dots.
- Article titles should be readable, not aggressively bold.
- Avoid over-bright neon, heavy glow, and oversized typography.

## Verification

Before claiming completion:

```bash
npm test
```

For UI changes, also run the local server and inspect the page manually or with browser automation.

