# AI News Source Finder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local web demo that manually refreshes trusted AI model and product update sources and displays recent items.

**Architecture:** A small Node.js HTTP server serves static frontend files and exposes `/api/refresh`. Core source fetching, parsing, filtering, and sorting live in focused modules under `src/` so they can be tested without browser automation.

**Tech Stack:** Node.js built-in HTTP server, Node test runner, browser HTML/CSS/JavaScript, no external package dependencies.

---

### File Structure

- `REQUIREMENTS.md`: root requirements document.
- `package.json`: scripts and project metadata.
- `src/sources.js`: fixed MVP source list.
- `src/feedParser.js`: RSS, Atom, and JSON item parsing helpers.
- `src/agent.js`: refresh orchestration, 24-hour filtering, sorting, and source status handling.
- `src/server.js`: local HTTP server and API route.
- `public/index.html`: browser UI shell.
- `public/styles.css`: polished local dashboard styling.
- `public/app.js`: manual refresh behavior and result rendering.
- `tests/feedParser.test.js`: feed parsing tests.
- `tests/agent.test.js`: filtering, sorting, and failure isolation tests.

### Tasks

- [x] Create the root requirements document from the user-approved MVP scope.
- [x] Add tests for parser and agent behavior.
- [x] Implement feed parsing and refresh orchestration.
- [x] Build the local server and browser UI.
- [x] Run automated tests.
- [x] Start the local dev server for the user.

