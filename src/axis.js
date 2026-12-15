// Decorative linework is separate from the monthly dot plot.
function engrave() {
  let svg = '';
  for (let i = 0; i <= 47; i++) {
    const f = i / 47;
    let path = '';
    for (let x = 0; x <= 630; x += 2) {
      const t = x / 630;
      const height = 9 + 51 * Math.exp(-Math.pow((t - .62) * 3.3, 2));
      const y = 79 - height * Math.sin(8.7 * t + f * 3.85 - .6)
        + 9 * Math.cos(18 * t + f * 1.8) + 14 * (f - .5);
      path += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
    }
    svg += '<path d="' + path + '" stroke="' + (i >= 40 ? '#b44b27' : '#325958') +
      '" opacity="' + (.21 + .32 * f).toFixed(2) + '"/>';
  }
  el('etching').innerHTML = svg;
}
engrave();

const track = el('track'), pan = el('pan');
const start = Date.parse(data[0].date);
const end = Date.parse('2026-12-15');
const ratio = when => (Date.parse(when) - start) / (end - start);
const anchors = stops.map(s => ratio(data[s.id].date));
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let active = 0;
const pad = n => String(n).padStart(2, '0');
const totalByMonth = new Map();
for (const event of data) {
  const month = event.date.slice(0, 7);
  totalByMonth.set(month, (totalByMonth.get(month) || 0) + 1);
}

const pins = stops.map((stop, i) => {
  const button = document.createElement('button');
  const date = data[stop.id].date.replaceAll('-', '.');
  button.className = i % 2 ? 'node secondary' : 'node';
  button.dataset.i = i;
  button.setAttribute('aria-label', date + ' ' + stop.title);
  button.innerHTML = '<span class="note"><b>' + esc(stop.title) +
    '</b><small>' + date + '</small></span><span class="guide-line"></span><span class="pin"></span>';
  button.onclick = () => choose(i);
  el('nodes').append(button);
  return button;
});
const stages = stops.filter((s, i) => i % 2 === 0).map((s, i) => {
  const button = document.createElement('button');
  button.className = 'stage';
  button.innerHTML = '<i aria-hidden="true">' + roman[i] + '</i>' + esc(s.phase);
  button.onclick = () => choose(2 * i);
  el('phases').append(button);
  return button;
});

// Horizontal locations use elapsed time. The six dividers begin at primary pins.
function measure() {
  const w = track.clientWidth;
  const x = fraction => 12 + (w - 24) * fraction;
  const y = parseFloat(getComputedStyle(track).getPropertyValue('--y'));
  let marks = '', yearsHTML = '';
  for (const [month, n] of totalByMonth) {
    const midpoint = ratio(month + '-15');
    let col = x(Math.max(.004, Math.min(.997, midpoint)));
    // Keep a monthly stack clear of its nearest vertical annotation line.
    for (let j = 0; j < anchors.length; j += 2) {
      const gap = col - x(anchors[j]);
      if (Math.abs(gap) < 4) col = x(anchors[j]) + (gap < 0 ? -4 : 4);
    }
    marks += '<g><title>' + month + ' · ' + n + ' 条</title>';
    for (let i = 0; i < n; i++) {
      marks += '<circle class="sample" cx="' + col + '" cy="' + (y - 14 - i * 6.5) +
        '" r="2.05" fill="#78938a" opacity="' + (.61 + i * .022) + '"/>';
    }
    marks += '</g>';
  }
  marks += '<path d="M12 ' + y + 'H' + (w - 12) + '" stroke="#354c48" stroke-width="1.2"/>';
  for (let year = 2022; year <= 2026; year++) {
    for (let m = 1; m <= 12; m++) {
      const pos = ratio(year + '-' + pad(m) + '-01');
      if (pos < 0 || pos > 1) continue;
      const left = x(pos);
      const tick = m === 1 ? 15 : (m - 1) % 3 === 0 ? 9 : 5;
      marks += '<path stroke="' + (m === 1 ? '#465550' : '#a8b4aa') +
        '" stroke-width="1" d="M' + left + ' ' + (y + 1) + 'v' + tick + '"/>';
      if (m === 1) yearsHTML += '<span style="left:' + left + 'px">' + year + '</span>';
    }
  }
  el('ruler').innerHTML = marks;
  el('labels').innerHTML = yearsHTML;
  pins.forEach((p, i) => p.style.left = x(anchors[i]) + 'px');
  stages.forEach((b, i) => {
    const left = x(anchors[2 * i]);
    const right = x(anchors[2 * i + 2] ?? 1);
    b.style.left = left + 'px';
    b.style.width = (right - left - (i === 5 ? 0 : 6)) + 'px';
  });
}

function choose(i, scroll = true) {
  active = (i + stops.length) % stops.length;
  const event = stops[active], row = data[event.id];
  pins.forEach((p, j) => p.setAttribute('aria-pressed', j === active));
  stages.forEach((s, j) => s.setAttribute('aria-pressed', j === Math.floor(active / 2)));
  el('focusDate').textContent = row.date.replaceAll('-', '.');
  el('focusTitle').textContent = event.title;
  el('focusBody').textContent = event.summary;
  el('index').textContent = pad(active + 1) + ' / ' + stops.length;
  el('source').href = row.url;
  if (scroll && pan.scrollWidth > pan.clientWidth) {
    pan.scrollTo({left: pins[active].offsetLeft - pan.clientWidth * .38,
      behavior: motion.matches ? 'auto' : 'smooth'});
  }
}

el('prev').onclick = () => choose(active - 1);
el('next').onclick = () => choose(active + 1);
el('nodes').onkeydown = e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  choose(Number(e.target.dataset.i) + (e.key === 'ArrowLeft' ? -1 : 1));
  pins[active].focus({preventScroll: true});
};
el('about').onclick = () => el('info').showModal();
el('openRecord').onclick = () => {
  const id = 'record-' + stops[active].id;
  if (!el(id)) {
    clear();
    mode = false;
    draw();
  }
  const entry = el(id);
  entry.querySelector('details').open = true;
  entry.querySelector('summary').focus({preventScroll:true});
  entry.scrollIntoView({block:'start'});
};
measure();
choose(0, false);
new ResizeObserver(measure).observe(track);
