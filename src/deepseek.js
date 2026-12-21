// Editorial notes accompany the source records without changing the workbook.
const dsRecords = data.filter(x => x.vendor === 'DeepSeek');
const dsDates = new Map();
for (const row of dsRecords) {
  if (!dsDates.has(row.date)) dsDates.set(row.date, []);
  dsDates.get(row.date).push(row);
}
const dsYears = new Map();
for (const [date, rows] of [...dsDates].reverse()) {
  const year = date.slice(0, 4);
  if (!dsYears.has(year)) dsYears.set(year, []);
  dsYears.get(year).push({date, rows});
}

function dsEvent(date, rows, latest = false) {
  const note = dsNotes[date];
  const names = rows.map(r => r.product).join(' · ');
  const change = note?.change || rows.map(r => r.event).join(' ');
  const detail = note?.detail || rows.map(r => r.impact).join(' ');
  const url = note?.url || rows[0].url;
  return '<article class="ds-event' + (latest ? ' latest' : '') + '">' +
    '<time datetime="' + date + '">' + date.replaceAll('-', '.') + '</time>' +
    '<div class="ds-event-body"><h3>' + esc(names) + '</h3><p>' + esc(change) + '</p>' +
    '<p class="ds-detail">' + esc(detail) + '</p><a href="' + esc(url) +
    '" target="_blank" rel="noopener noreferrer">查看来源 ↗</a></div></article>';
}
const dsRecent = dsYears.get('2026') || [];
if (dsRecent.length) {
  const first = dsRecent[0];
  el('dsLatest').innerHTML = dsEvent(first.date, first.rows, true);
}
const dsHistory = el('dsHistory');
for (const [year, events] of dsYears) {
  const rest = year === '2026' ? events.slice(1) : events;
  if (!rest.length) continue;
  const group = document.createElement('details');
  group.className = 'ds-year';
  const n = rest.reduce((sum, item) => sum + item.rows.length, 0);
  group.innerHTML = '<summary><strong>' + year + '</strong><span>' + n +
    ' 条记录</span><i aria-hidden="true">＋</i></summary><div class="ds-events">' +
    rest.map(item => dsEvent(item.date, item.rows)).join('') + '</div>';
  // The latest year opens with the page so recent changes stay visible.
  group.open = year === '2026';
  dsHistory.append(group);
}
el('dsAll').textContent = '查看全部 ' + dsRecords.length + ' 条 ↓';
el('dsAll').onclick = () => {
  viewMode(false);
  picks = ['DeepSeek'];
  reverse = true;
  draw();
  el('list').scrollIntoView({block: 'start'});
};
