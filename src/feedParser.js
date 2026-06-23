const XML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' '
};

export function parseFeed(body, source) {
  if (!body || typeof body !== 'string') {
    return [];
  }

  if (source.format === 'json' || source.format === 'github-releases') {
    return parseJsonFeed(body, source.format);
  }

  if (source.format === 'atom') {
    return parseXmlEntries(body, 'entry');
  }

  if (source.format === 'html-links') {
    return parseHtmlLinks(body, source);
  }

  return parseXmlEntries(body, 'item');
}

function parseJsonFeed(body, format) {
  const parsed = JSON.parse(body);
  const items = Array.isArray(parsed) ? parsed : parsed.items ?? [];

  return items
    .map((item) => {
      const title = item.title ?? item.name;
      const link = item.url ?? item.external_url ?? item.html_url;
      const publishedAt = normalizeDate(
        item.date_published ?? item.date_modified ?? item.published_at ?? item.created_at
      );

      return { title, link, publishedAt };
    })
    .filter(isCompleteItem);
}

function parseXmlEntries(xml, tagName) {
  const blocks = getBlocks(xml, tagName);

  return blocks
    .map((block) => {
      const title = readTag(block, 'title');
      const link = readLink(block);
      const publishedAt = normalizeDate(
        readTag(block, 'pubDate') ||
          readTag(block, 'published') ||
          readTag(block, 'updated') ||
          readTag(block, 'dc:date')
      );

      return { title, link, publishedAt };
    })
    .filter(isCompleteItem);
}

function parseHtmlLinks(html, source) {
  const matches = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];

  return matches
    .map((match, index) => {
      const link = resolveLink(match[1], source.url);
      const anchorText = cleanText(match[2]);
      const nextStart = match.index + match[0].length;
      const nextEnd = matches[index + 1]?.index ?? Math.min(html.length, nextStart + 900);
      const nearbyText = cleanText(html.slice(nextStart, nextEnd));
      const dateText = findDateText(anchorText) || findDateText(nearbyText);
      const title = cleanHtmlTitle(anchorText, dateText);
      const publishedAt = normalizeDate(dateText);

      return { title, link, publishedAt };
    })
    .filter((item) => {
      const genericLabels = /^(learn more|featured|next|previous|blog|news|sign up|support)$/i;
      return isCompleteItem(item) && !genericLabels.test(item.title) && item.title.length > 12;
    });
}

function getBlocks(xml, tagName) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
  return [...xml.matchAll(pattern)].map((match) => match[1]);
}

function readTag(block, tagName) {
  const escapedTag = tagName.replace(':', '\\:');
  const pattern = new RegExp(`<${escapedTag}\\b[^>]*>([\\s\\S]*?)<\\/${escapedTag}>`, 'i');
  const match = block.match(pattern);

  if (!match) {
    return '';
  }

  return cleanText(match[1]);
}

function readLink(block) {
  const atomLink = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (atomLink) {
    return decodeEntities(atomLink[1].trim());
  }

  const rssLink = readTag(block, 'link');
  if (rssLink) {
    return rssLink;
  }

  return readTag(block, 'guid');
}

function resolveLink(link, baseUrl) {
  try {
    return new URL(decodeEntities(link.trim()), baseUrl).toString();
  } catch {
    return decodeEntities(link.trim());
  }
}

function findDateText(text) {
  const dateMatch = text.match(
    /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},\s+\d{4}\b/i
  );

  return dateMatch?.[0] ?? '';
}

function cleanHtmlTitle(anchorText, dateText) {
  let title = anchorText;

  if (dateText) {
    title = title.replace(dateText, ' ');
  }

  return title
    .replace(/\b(Announcements|Product|Research|Models|Science|Responsibility|Safety|Computer Vision|Open Source|Blog|Featured)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanText(value) {
  return decodeEntities(
    value
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function decodeEntities(value) {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (_, entity) => {
    if (entity.startsWith('#x')) {
      return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
    }

    if (entity.startsWith('#')) {
      return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
    }

    return XML_ENTITIES[entity] ?? `&${entity};`;
  });
}

function normalizeDate(value) {
  if (!value) {
    return '';
  }

  const dateOnly = parseEnglishDateOnly(value);
  if (dateOnly) {
    return dateOnly;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function parseEnglishDateOnly(value) {
  const match = value.match(
    /^\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),\s+(\d{4})\s*$/i
  );

  if (!match) {
    return '';
  }

  const monthIndex = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    sept: 8,
    oct: 9,
    nov: 10,
    dec: 11
  }[match[1].toLowerCase()];

  const date = new Date(Date.UTC(Number(match[3]), monthIndex, Number(match[2])));
  return date.toISOString();
}

function isCompleteItem(item) {
  return Boolean(item.title && item.link && item.publishedAt);
}
