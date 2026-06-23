import test from 'node:test';
import assert from 'node:assert/strict';

import { parseFeed } from '../src/feedParser.js';

test('parseFeed extracts RSS items with title, link, and published time', () => {
  const xml = `<?xml version="1.0"?>
  <rss version="2.0">
    <channel>
      <title>Example Feed</title>
      <item>
        <title>New model release</title>
        <link>https://example.com/model</link>
        <pubDate>Wed, 20 May 2026 08:30:00 GMT</pubDate>
      </item>
    </channel>
  </rss>`;

  const items = parseFeed(xml, { format: 'rss' });

  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'New model release');
  assert.equal(items[0].link, 'https://example.com/model');
  assert.equal(items[0].publishedAt, '2026-05-20T08:30:00.000Z');
});

test('parseFeed extracts Atom entries with href links', () => {
  const xml = `<?xml version="1.0"?>
  <feed xmlns="http://www.w3.org/2005/Atom">
    <entry>
      <title>API update</title>
      <link href="https://example.com/api-update" />
      <updated>2026-05-20T09:00:00Z</updated>
    </entry>
  </feed>`;

  const items = parseFeed(xml, { format: 'atom' });

  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'API update');
  assert.equal(items[0].link, 'https://example.com/api-update');
  assert.equal(items[0].publishedAt, '2026-05-20T09:00:00.000Z');
});

test('parseFeed extracts JSON feed items', () => {
  const body = JSON.stringify({
    items: [
      {
        title: 'DeepSeek release',
        url: 'https://example.com/deepseek',
        date_published: '2026-05-20T10:00:00Z'
      }
    ]
  });

  const items = parseFeed(body, { format: 'json' });

  assert.deepEqual(items, [
    {
      title: 'DeepSeek release',
      link: 'https://example.com/deepseek',
      publishedAt: '2026-05-20T10:00:00.000Z'
    }
  ]);
});

test('parseFeed extracts dated links from official HTML pages', () => {
  const html = `
    <main>
      <a href="/news/frontier-ai">May 19, 2026 Announcements Widening the conversation on frontier AI</a>
      <a href="/support">Support</a>
      <a href="/news/claude-design">Introducing Claude Design by Anthropic Labs</a>
      <span>Apr 17, 2026</span>
    </main>`;

  const items = parseFeed(html, {
    format: 'html-links',
    url: 'https://www.anthropic.com/news'
  });

  assert.equal(items.length, 2);
  assert.deepEqual(items[0], {
    title: 'Widening the conversation on frontier AI',
    link: 'https://www.anthropic.com/news/frontier-ai',
    publishedAt: '2026-05-19T00:00:00.000Z'
  });
  assert.deepEqual(items[1], {
    title: 'Introducing Claude Design by Anthropic Labs',
    link: 'https://www.anthropic.com/news/claude-design',
    publishedAt: '2026-04-17T00:00:00.000Z'
  });
});
