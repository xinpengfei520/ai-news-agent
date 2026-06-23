# AI Daily News Agent MVP Requirements

## 1. Current Slice

Build a local web-based AI model and product update source finder.

The first version covers the front of the workflow: checking a fixed set of trusted AI information sources and showing recent updates in one place.

Initial company coverage:

- OpenAI
- Anthropic
- Google DeepMind
- Meta AI
- DeepSeek

## 2. Core Problem

The MVP solves the problem of not knowing where to look every day for AI model and product updates.

It should save time by replacing the manual routine of opening many official blogs, product pages, release notes, and high-signal secondary sources.

The first version is not a deep analysis agent. Its job is to answer:

- Which trusted sources should I check?
- Did any of them publish something in the last 24 hours?
- Where can I click through to read the original item?

## 3. Required Capabilities

The MVP needs these capabilities:

- Maintain a fixed source list in code.
- Fetch latest items from each source.
- Parse RSS, Atom, and simple JSON feed-like responses where supported.
- Keep only items published in the last 24 hours.
- Extract title, source name, published time, original link, company, and source type.
- Sort all items by published time descending.
- Return per-source refresh status so failures are visible.
- Render the results in a local browser page.
- Support manual refresh from the page.

## 4. Input

The system input is a fixed source list.

Source types:

- Official company blogs
- Product announcements
- Developer updates
- Release notes
- A small number of high-signal secondary sources

The user input for the MVP is only:

- Open the local page.
- Click Refresh.

## 5. Output

The output is a recent AI update list for the last 24 hours.

Each update shows:

- Title
- Source
- Published time
- Link

The internal API may also include company and source type for display and later extension.

Display order:

- Time descending
- Newest first

## 6. Result Destination

The result first lands on a local web page served by the app.

The MVP does not send results to email, Feishu, WeCom, Slack, Notion, or other platforms.

## 7. Out of Scope

The MVP does not include:

- Automatic summaries
- Importance ranking
- Deduplication or story clustering
- Personalized recommendations
- Multi-topic subscriptions
- Scheduled jobs
- Push notifications
- Email digests
- Feishu, WeCom, Slack, Notion, or Obsidian integrations
- User accounts or login
- Historical news database
- Admin UI for source management
- Complex multi-agent workflows

## Success Standard

When the user opens the local page and clicks Refresh, the app checks the configured sources for OpenAI, Anthropic, Google DeepMind, Meta AI, and DeepSeek, then shows any items from the last 24 hours as title, source, time, and link.

