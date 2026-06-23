import test from 'node:test';
import assert from 'node:assert/strict';

import { refreshSources } from '../src/agent.js';

test('refreshSources keeps only last 24 hours and sorts newest first', async () => {
  const now = new Date('2026-05-20T12:00:00Z');
  const sources = [
    {
      id: 'openai',
      name: 'OpenAI News',
      company: 'OpenAI',
      type: 'official',
      url: 'https://example.com/openai.xml',
      format: 'rss'
    },
    {
      id: 'anthropic',
      name: 'Anthropic News',
      company: 'Anthropic',
      type: 'official',
      url: 'https://example.com/anthropic.xml',
      format: 'rss'
    }
  ];

  const bodies = new Map([
    [
      'https://example.com/openai.xml',
      `<rss><channel>
        <item><title>Old item</title><link>https://example.com/old</link><pubDate>Tue, 19 May 2026 10:00:00 GMT</pubDate></item>
        <item><title>Newer item</title><link>https://example.com/newer</link><pubDate>Wed, 20 May 2026 11:00:00 GMT</pubDate></item>
      </channel></rss>`
    ],
    [
      'https://example.com/anthropic.xml',
      `<rss><channel>
        <item><title>Newest item</title><link>https://example.com/newest</link><pubDate>Wed, 20 May 2026 11:30:00 GMT</pubDate></item>
      </channel></rss>`
    ]
  ]);

  const result = await refreshSources({
    sources,
    now,
    fetchText: async (url) => bodies.get(url)
  });

  assert.deepEqual(
    result.items.map((item) => item.title),
    ['Newest item', 'Newer item']
  );
  assert.equal(result.statuses.length, 2);
  assert.equal(result.statuses.every((status) => status.ok), true);
});

test('refreshSources reports a failed source without failing the full refresh', async () => {
  const now = new Date('2026-05-20T12:00:00Z');
  const sources = [
    {
      id: 'ok-source',
      name: 'OK Source',
      company: 'OpenAI',
      type: 'official',
      url: 'https://example.com/ok.xml',
      format: 'rss'
    },
    {
      id: 'broken-source',
      name: 'Broken Source',
      company: 'Meta AI',
      type: 'official',
      url: 'https://example.com/broken.xml',
      format: 'rss'
    }
  ];

  const result = await refreshSources({
    sources,
    now,
    fetchText: async (url) => {
      if (url.includes('broken')) {
        throw new Error('network failed');
      }

      return `<rss><channel>
        <item><title>Working item</title><link>https://example.com/working</link><pubDate>Wed, 20 May 2026 11:00:00 GMT</pubDate></item>
      </channel></rss>`;
    }
  });

  assert.equal(result.items.length, 1);
  assert.equal(result.statuses.length, 2);
  assert.equal(result.statuses.find((status) => status.id === 'broken-source').ok, false);
  assert.match(result.statuses.find((status) => status.id === 'broken-source').error, /network failed/);
});

