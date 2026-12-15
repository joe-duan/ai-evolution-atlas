const el=id=>document.getElementById(id);
const [prod,tech,route,guide,guideTitle,guideText,q,years,best,all,picker,kind,reset,count,order,list,filters,checks,apply,up]= 'prod tech route guide guideTitle guideText q years best all picker kind reset count order list filters checks apply up'.split(' ').map(el);
const selected = new Set(featured);
const guides={
'多智能体协作':['如何把一个问题拆给多个助手？','从主智能体分派研究子题，到并行处理代码和资料，关键在于拆分独立任务、共享必要信息并汇总核验。'],
'工具调用与接口':['从生成参数到调用工具','函数调用描述要做的操作，结构化输出约束数据格式。MCP 统一工具连接，技能则封装可复用的工作步骤。'],
'电脑与手机操作':['从读懂界面到实际操作','模型根据截图或网页元素决定下一步。外部执行环境在授权范围内执行动作，再把新画面交回模型。'],
'推理与计算分配':['同一个问题，要思考多久？','从专用推理模型到混合模式与自动路由，重点是根据问题难度分配时间与算力。有的模型还会同时尝试多条思路。'],
'架构与计算效率':['更大的模型怎样减少计算开销？','稀疏专家让一次计算只用到部分参数。压缩注意力和复用缓存则减少长输入带来的计算和存储压力。'],
'训练与对齐':['模型怎样学会按要求回答？','初期对话训练大量依靠人工示范和偏好。后续研究引入原则、自我评价和可验证的任务结果，训练模型改进解题过程。'],
'长上下文':['一轮能处理多少资料？','从长文档到百万 Token 窗口，还要考虑重复内容的缓存成本和能否准确定位细节。汉字数与 Token 数不能直接等同。'],
'多模态':['从看图问答到实时音视频','早期语音对话可拆成识别、文本处理和语音合成。原生多模态模型进一步联合处理声音、画面与文字。'],
'检索与研究':['从找到网页到交叉查证','搜索用于补充外部信息。深度研究会根据中间结果调整检索计划，再把多份证据组织成可追溯的报告。'],
'编程与开发':['从补全代码到独立运行测试','编程助手逐步获得读取仓库、修改文件、运行命令和检查改动的能力，执行环境也从编辑器扩展到云端。'],
'任务规划与执行':['怎样连续完成一项工作？','智能体把目标拆成步骤，根据工具反馈调整计划。长时间运行还需要保存状态、管理权限和检查结果。'],
'办公与跨应用':['从文档内辅助到跨应用办事','助手先在一个编辑区内支持修改，随后借助授权的数据和工具，开始在文件、邮件、表格及其他服务之间协作。'],
'对话与个性化':['从回答问题到延续用户偏好','多轮对话利用当前上下文，记忆功能可以在后续会话中继续使用已保存的信息。'],
'模型开放与部署':['哪些模型可以自行部署？','开放模型权重给本地推理和再训练带来选择。实际能否商用或修改，还要看对应版本的授权范围。'],
'服务与公司动态':['哪些变化影响服务可用性？','这一组单列暂停、恢复访问与公司事件，方便与模型发布区分。']};
const titles=['对话助手进入公众视野','模型开放与工具接入','多模态与深度推理','从检索、编程到任务执行','跨应用工作与多智能体协作'];
const colors=['#00806a','#a44d2c','#305bcc','#286baa','#1264b6','#37455a','#6846c3','#126b95','#374eac'];
const brands=['OpenAI','Anthropic','DeepSeek','Google','Meta','xAI','阿里巴巴','字节跳动','月之暗面'];
const short=['O','A','DS','G','M','x','千','豆','K'];
const chevron='<svg class="arr" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

let mode = false, hi = true, yr = '', picks = [], reverse = false;
const norm = s => s.toLowerCase().replace(/[\s.·-]/g, '');
data.forEach((x, i) => {
  x.id = i;
  x.year = x.date.slice(0, 4);
  x.str = norm([x.product, x.vendor, x.focus, x.event, x.tech, x.route,
    x.impact, x.compare, x.type, x.date].join(' '));
});
for (const t in guides) route.add(new Option(t, t));
for (const t of new Set(data.map(x => x.type))) kind.add(new Option(t, t));

function drawYears(pool) {
  const bins = titles.map(() => Array(12).fill(0));
  for (const x of pool) bins[x.year - 2022][Number(x.date.slice(5, 7)) - 1]++;
  const peak = Math.max(1, ...bins.flat());
  years.innerHTML = ['', ...bins.map((_, i) => String(2022 + i))].map((y, i) => {
    const n = y ? bins[i - 1].reduce((a, b) => a + b) : pool.length;
    const heading = '<b>' + (y || '全时段') + '</b><span>' + n + ' 条</span>';
    const bars = y && bins[i - 1].map((num, j) =>
      '<i title="' + (j + 1) + ' 月 · ' + num + ' 条" style="height:' +
      Math.max(2, 24 * num / peak) + 'px;opacity:' + (num ? 1 : .21) + '"></i>').join('');
    return '<button aria-pressed="' + (yr === y) + '" data-year="' + y +
      '" class="year ' + (yr === y ? 'on' : '') + '">' +
      (y ? '<div class="row">' + heading + '</div><div class="bars">' + bars + '</div>' : heading) +
      '</button>';
  }).join('');
}

function entryHTML(x) {
  const c = brands.indexOf(x.vendor);
  const color = colors[c] || '#576689';
  const date = x.date.length === 7 ? x.date.slice(5) + ' 月' : x.date.slice(5).replace('-', ' / ');
  const intro = mode ? '<strong>' + esc(x.product) + '</strong>　' + esc(x.compare || x.event) : esc(x.event);
  const pair = (title, value) => value ? '<label>' + title + '</label><p>' + value + '</p>' : '';
  const detail = [
    pair('公开事件', mode && x.compare ? esc(x.event) : ''),
    pair('技术路线', '<button data-go="' + x.id + '">' + esc(x.route) + ' ↗</button>'),
    pair('技术变化', mode ? '' : esc(x.tech)),
    pair('实际用途', esc(x.impact)),
    pair('演进对照', !mode && x.compare ? '<span style="color:#006a64">' + esc(x.compare) + '</span>' : ''),
    pair('范围说明', esc(x.note || '')),
    pair('资料来源', '<a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' +
      esc(x.source) + ' ↗</a>　' + esc(x.evidence) + '　' + x.date)
  ].join('');
  return '<div id="record-' + x.id + '" class="entry ' + (selected.has(x.id) ? 'key' : '') + '" style="--c:' + color + '">' +
    '<time datetime="' + x.date + '">' + date + '</time><div class="axis"></div><details><summary>' +
    '<span class="badge">' + esc(short[c] || x.focus.slice(0, 2)) + '</span>' +
    '<div class="desc"><div class="meta"><em>' + esc(x.focus) + '</em><small>' + esc(x.type) +
    '</small><b>' + esc(mode ? x.tech : x.product) + '</b></div><p>' + intro + '</p></div>' +
    '<span class="chip">' + esc(mode ? x.layer : x.route) + '</span>' + chevron + '</summary>' +
    '<div class="more"><section>' + detail + '</section></div></details></div>';
}

function draw() {
  prod.classList.toggle('on', !mode);
  tech.classList.toggle('on', mode);
  guide.hidden = !mode;
  best.classList.toggle('on', hi);
  all.classList.toggle('on', !hi);
  for (const b of [prod, tech, best, all]) b.setAttribute('aria-pressed', b.classList.contains('on'));
  [guideTitle.textContent, guideText.textContent] = guides[route.value];
  picker.innerHTML = (picks.length === 1 ? esc(picks[0]) : picks.length ? '已选 ' + picks.length + ' 项' : '厂商与产品') + chevron;
  order.textContent = reverse ? '↓ 从新到旧' : '↑ 从早到晚';
  const terms = q.value.trim().split(/\s+/).map(norm);
  // The year controls always show the pool before applying the year selection.
  const pool = data.filter(x =>
    (!mode || x.route === route.value) && (!hi || selected.has(x.id)) &&
    (!picks.length || picks.includes(x.focus)) && (!kind.value || kind.value === x.type) &&
    terms.every(s => x.str.includes(s)));
  drawYears(pool);
  const rows = pool.filter(x => !yr || x.year === yr);
  if (reverse) rows.reverse();
  count.textContent = '当前 ' + rows.length + ' 条';
  let previous = '', html = '';
  for (const x of rows) {
    if (previous !== x.year) {
      previous = x.year;
      const title = mode ? route.value : titles[x.year - 2022];
      const size = rows.filter(o => o.year === x.year).length;
      html += '<div class="head"><b>' + x.year + '</b><strong>' + esc(title) +
        '</strong><small>' + size + ' 条</small></div>';
    }
    html += entryHTML(x);
  }
  list.innerHTML = html || '<div class="empty">当前组合没有匹配的事件。<button data-clear>清除筛选，查看全部</button></div>';
}

function refresh() {
  draw();
  if (scrollY > el('mast').offsetHeight) scrollTo(0, el('mast').offsetHeight);
}
function clear() {
  yr = q.value = kind.value = '';
  picks = [];
  hi = reverse = false;
}
function viewMode(technical, featuredOnly = false) {
  clear();
  mode = technical;
  hi = featuredOnly;
  refresh();
}
prod.onclick = () => { if (mode) viewMode(false, true); };
tech.onclick = () => { if (!mode) viewMode(true); };
route.onchange = q.oninput = kind.onchange = () => { hi = false; yr = ''; refresh(); };
years.onclick = e => {
  const b = e.target.closest('button');
  if (b) { yr = b.dataset.year; refresh(); }
};
reset.onclick = () => viewMode(false);
best.onclick = () => { hi = true; refresh(); };
all.onclick = () => { hi = false; refresh(); };
order.onclick = () => { reverse = !reverse; refresh(); };
list.onclick = e => {
  if (e.target.hasAttribute('data-clear')) return viewMode(false);
  const i = e.target.dataset.go;
  if (i != null) {
    route.value = data[i].route;
    viewMode(true);
    scrollTo(0, el('mast').offsetHeight);
  }
};
picker.onclick = () => {
  const products = [...new Set(data.filter(x => x.group === '代表产品').map(x => x.focus))];
  checks.innerHTML = [['主线厂商', brands], ['代表产品', products]].map(([group, items]) =>
    '<h3>' + group + '</h3><div class="checks">' + items.map(t =>
      '<label><input type="checkbox" value="' + esc(t) + '" ' + (picks.includes(t) ? 'checked' : '') +
      '>' + esc(t) + '</label>').join('') + '</div>').join('');
  filters.showModal();
};
apply.onclick = () => {
  picks = [...checks.querySelectorAll(':checked')].map(b => b.value);
  filters.close();
  yr = '';
  hi = false;
  refresh();
};
window.onscroll = () => up.hidden = scrollY < 420;
draw();
