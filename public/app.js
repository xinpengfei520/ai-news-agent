const refreshedAt = document.querySelector('#refreshedAt');
const itemCount = document.querySelector('#itemCount');
const message = document.querySelector('#message');
const items = document.querySelector('#items');
const statusStrip = document.querySelector('#statusStrip');

refreshNews();

async function refreshNews() {
  setLoading(true);
  setMessage('正在检查来源...', '');

  try {
    const response = await fetch('/api/refresh');
    if (!response.ok) {
      throw new Error(`刷新失败：HTTP ${response.status}`);
    }

    const data = await response.json();
    render(data);
  } catch (error) {
    setMessage(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

function render(data) {
  refreshedAt.textContent = formatDateTime(data.refreshedAt);
  itemCount.textContent = `${data.itemCount} 条`;
  renderStatuses(data.statuses);
  renderItems(data.items);

  if (data.items.length === 0) {
    setMessage('最近 24 小时没有抓到新内容。可以查看来源状态确认是否有抓取失败。', '');
  } else {
    setMessage('', '');
  }
}

function renderStatuses(statuses) {
  statusStrip.replaceChildren(
    ...statuses.map((status) => {
      const pill = document.createElement('span');
      pill.className = 'status-pill';
      pill.dataset.ok = String(status.ok);
      pill.title = status.ok ? `${status.itemCount} 条` : status.error;
      pill.textContent = `${status.name}: ${status.ok ? status.itemCount : '失败'}`;
      return pill;
    })
  );
}

function renderItems(newsItems) {
  const groups = groupItemsByDate(newsItems);

  items.replaceChildren(
    ...groups.map((group) => {
      const section = document.createElement('section');
      section.className = 'timeline-group';
      section.setAttribute('aria-labelledby', `date-${group.key}`);

      const heading = document.createElement('h3');
      heading.className = 'timeline-date';
      heading.id = `date-${group.key}`;
      heading.textContent = `${group.label} (${group.items.length}篇)`;

      const list = document.createElement('ol');
      list.className = 'timeline-list';

      list.replaceChildren(...group.items.map(createTimelineItem));
      section.append(heading, list);
      return section;
    })
  );
}

function createTimelineItem(item) {
  const row = document.createElement('li');
  row.className = 'timeline-item';

  const marker = document.createElement('span');
  marker.className = 'timeline-marker';
  marker.setAttribute('aria-hidden', 'true');

  const content = document.createElement('article');
  content.className = 'timeline-card';

  const time = document.createElement('time');
  time.className = 'news-time';
  time.dateTime = item.publishedAt;
  time.textContent = formatTime(item.publishedAt);

  const link = document.createElement('a');
  link.className = 'news-title';
  link.href = item.link;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = item.title;

  const meta = document.createElement('div');
  meta.className = 'news-meta';
  meta.append(createChip(item.company), createChip(item.source), createChip(item.sourceType));

  content.append(time, link, meta);
  row.append(marker, content);
  return row;
}

function groupItemsByDate(newsItems) {
  const groups = new Map();

  newsItems.forEach((item) => {
    const key = formatDateKey(item.publishedAt);
    const label = formatDateLabel(item.publishedAt);

    if (!groups.has(key)) {
      groups.set(key, { key, label, items: [] });
    }

    groups.get(key).items.push(item);
  });

  return [...groups.values()];
}

function createChip(text) {
  const chip = document.createElement('span');
  chip.className = 'meta-chip';
  chip.textContent = text;
  return chip;
}

function setLoading(isLoading) {
  document.body.dataset.loading = String(isLoading);
}

function setMessage(text, state) {
  message.textContent = text;
  message.hidden = text.length === 0;
  message.dataset.state = state;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function formatTime(value) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function formatDateLabel(value) {
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'full'
  }).format(new Date(value));
}

function formatDateKey(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
