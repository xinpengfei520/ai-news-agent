import { parseFeed } from './feedParser.js';
import { SOURCES } from './sources.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function refreshSources({
  sources = SOURCES,
  now = new Date(),
  fetchText = defaultFetchText
} = {}) {
  const since = new Date(now.getTime() - ONE_DAY_MS);
  const items = [];
  const statuses = [];

  await Promise.all(
    sources.map(async (source) => {
      try {
        const body = await fetchText(source.url, source);
        const parsedItems = parseFeed(body, source)
          .map((item) => ({
            ...item,
            sourceId: source.id,
            source: source.name,
            company: source.company,
            sourceType: source.type
          }))
          .filter((item) => isWithinWindow(item.publishedAt, since, now));

        items.push(...parsedItems);
        statuses.push({
          id: source.id,
          name: source.name,
          company: source.company,
          ok: true,
          itemCount: parsedItems.length,
          checkedAt: now.toISOString()
        });
      } catch (error) {
        statuses.push({
          id: source.id,
          name: source.name,
          company: source.company,
          ok: false,
          itemCount: 0,
          checkedAt: now.toISOString(),
          error: error.message
        });
      }
    })
  );

  items.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  statuses.sort((a, b) => a.name.localeCompare(b.name));

  return {
    refreshedAt: now.toISOString(),
    windowHours: 24,
    itemCount: items.length,
    items,
    statuses
  };
}

async function defaultFetchText(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/rss+xml, application/atom+xml, application/feed+json, application/json, text/xml;q=0.9, */*;q=0.8',
      'User-Agent': 'ai-news-agent-mvp/0.1'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  return response.text();
}

function isWithinWindow(publishedAt, since, now) {
  const publishedTime = new Date(publishedAt).getTime();
  return publishedTime >= since.getTime() && publishedTime <= now.getTime();
}

