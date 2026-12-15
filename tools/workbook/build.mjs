import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

// Resolve paths relative to this file so a check works from any directory.
const here = path => fileURLToPath(new URL(path, import.meta.url));
const get = name => JSON.parse(fs.readFileSync(here('source/' + name + '.json'), 'utf8'));
const option = process.argv[2];
if (process.argv.length > 3 || ![undefined, '--json', '--workbook'].includes(option)) {
  throw new Error('Usage: node build.mjs [--json | --workbook]');
}
const {groups,labels}=get('map'),compare=get('compare');
const data=[];
for (const [k,v] of Object.entries(groups)){
 const a=get(k),t=v.replaceAll(' ','');
 assert.equal(t.length,a.length);
 if(k==='china'){
   Object.assign(a[14],{date:'2025-01-20',url:'https://developer.volcengine.com/articles/7598410725888098342',source:'TRAE 团队',note:'据上线一周年的回顾公告。'});
   Object.assign(a[22],{date:'2025-03-03',url:'https://forum.trae.cn/t/topic/177750',note:'日期据 TRAE 官方社区回顾。',event:'在国内推出中文编程环境，可选择豆包和 DeepSeek 系列模型。',impact:'开发者可以在编辑器中切换不同的代码助手。'});
   for(const i of [10,16,17,21,25,29]) a[i].type='技术披露';
   a[39].url='https://www.kimi.com/help/agent/agent-swarm';
   a[50].url='https://www.kimi.com/news/kimi-k3';
   a[21].note='研究披露，不能直接推断哪些线上产品采用了该方案。';
   a[1].note='8 月 18 日确认已在邀测。具体首日未核实，按月记录。';
 }
 if(k==='core'){
   a[60].tech='自适应思考与多智能体协作';
   a[77].impact='标志着公司股票开始在公开市场交易。';
   a[104].product='DeepSeek-V4-Flash'+'-0731';
   a[107].event='发布 V4.1 系列轻量型号，原生支持视觉理解。';
   a[0].tech='监督微调与人类反馈强化学习';
   a[0].event='以研究预览形式开放多轮对话，训练结合人工示范和人类反馈强化学习（RLHF）。';
   a[22].tech='自动选择回答路径';
   a[3].impact='应用可先检查模型提供的参数，再执行查询或操作。';
   a[110].note='11 月 13 日进一步开放语音等应用接口。';
   a[48].tech='统一的数据和工具连接协议';
   a[30].impact='可按响应速度、任务复杂度和调用预算选择不同档位。';
   a[90].tech='稀疏混合专家（MoE）';
   a[39].note='取预印本首次提交日，早于 Claude 产品发布。';
   a[67].impact='已获得资格的用户也暂时无法使用这两个模型。';
   a[103].note='取预印本页面标注的提交日期。';
   a[80].source='深圳市罗湖区政府网站';
   a[87].tech='JSON 输出与函数调用';
   a[10].product='ChatGPT Canvas';
 }
 for(const [i,r] of a.entries()){
  const tag=t[i];r.route=labels[tag];
  r.layer='训架长多推'.includes(tag)?'模型与训练':'开'.includes(tag)?'模型分发':'事'.includes(tag)?'非技术事件':'系统与应用';
  if(k==='china'&&i===10||k==='core'&&[4,88].includes(i)||k==='openextra'&&[2,4].includes(i)||k==='overseas'&&[21,22,34,47,53,60].includes(i))r.layer='系统与应用';
  r.precision=r.date.length===7?'月':'日';
  r.iso=r.date+(r.precision==='月'?'-01':'');
  r.group=k==='extras'?'代表产品':'主线厂商';
  r.focus=r.line||r.vendor;
  r.compare=compare[k][i]||'';
  r.product=r.product.replaceAll(' → ',' 更名为 ');
  for(const f of ['event','tech','impact','note','compare','product'])r[f]=(r[f]||'').replace(/\btoken\b/gi,'Token').replaceAll('；','。').trim();
  const h=new URL(r.url).hostname;
  r.evidence=/arxiv/.test(h)?'研究论文':/news\.cn|36kr|iimedia|nbd\.com|techcrunch|ithome|bjd\.com|bjnews|bjnews|bjbusiness|news\.bj|takefoto|bjnews|xinhuanet/.test(h)||/北京商报|北京日报|新华网/.test(r.source)?'媒体报道':/gov\.cn/.test(h)?'政府资料':/github\.com|huggingface/.test(h)?'项目仓库':/\/updates\/|release-notes|changelog|release_notes/.test(r.url)?'更新日志':'机构发布';
  if(r.date==='2025-07-11'&&r.vendor==='月之暗面')r.event='开放 K2 模型，总参数 1 万亿，每个 Token 激活约 320 亿参数。';
  for (let j of ['route','tech','product','type','source','event','impact','vendor','focus','url']) assert.ok(r[j],k+' '+i+j);
  assert(r.iso>='2022-11-30'&&r.iso<='2026-12-15'&&new Date(r.iso).toISOString().startsWith(r.iso));
  assert(!/SECRET|utm_|^http:/.test(r.url));
  data.push(r);
 }
}
data.sort((a,b)=>a.iso.localeCompare(b.iso)||a.focus.localeCompare(b.focus,'zh-CN'));
const tally=(field,arr=data)=>arr.reduce((z,r)=>({...z,[r[field]]:(z[r[field]]||0)+1}),{});
assert.equal(new Set(data.map(o=>[o.date,o.focus,o.product,o.type].join('/'))).size,data.length);
assert.equal(Object.keys(tally('focus')).length,20);
const stats={total:data.length,days:tally('precision'),sources:tally('evidence'),compare:data.filter(o=>o.compare).length,lines:tally('focus'),types:tally('type'),layers:tally('layer'),routes:tally('route'),groups:tally('group'),uniqueURLs:new Set(data.map(o=>o.url)).size};
const columns=['日期','追踪对象','产品或版本','公开事件','技术路线','技术或功能变化','实际用途与影响','演进对照（选读）','事件类型','来源（可点击）','范围与日期说明','所属机构','收录范围','来源类型','日期精度','技术层面'];
const widths=[120,154,221,317,159,242,304,350,109,178,267,144,107,109,100,136];
const matrix=data.map(r=>[Date.parse(r.iso+'T00:00:00Z')/86400000+25569,r.focus,r.product,r.event,r.route,r.tech,r.impact,r.compare||null,r.type,r.source,r.note||null,r.vendor,r.group,r.evidence,r.precision,r.layer]);
const snapshot = {data,matrix,columns,stats};
if (!option) {
  const published = JSON.parse(fs.readFileSync(here('../../data/records.json'), 'utf8'));
  assert.deepEqual(snapshot, published);
  console.log('Verified source data, matrix, columns and statistics for',data.length,'events.');
  process.exit(0);
}
const output = name => here('generated/' + name);
fs.mkdirSync(output(''), {recursive:true});
fs.writeFileSync(output('records.json'), JSON.stringify(snapshot,null,1));
console.log('Generated records.json for',data.length,'events.');
if (option === '--json') process.exit(0);

// Only re-creating the formatted workbook needs this optional dependency.
const {Workbook, SpreadsheetFile} = await import('@oai/artifact-tool');
const wb=Workbook.create(),name='事件底表',sh=wb.worksheets.add(name),n=matrix.length+5;
const range=a=>sh.getRange(a);
const navy='#233B50',teal='#336B87',ft={name:'Helvetica Neue',size:10,color:'#1F3645'};
sh.showGridLines=false;
range('A1:Q'+n).format.font=ft;
range('A1:Q'+n).format.verticalAlignment='center';
range('A1:A'+n).format.columnWidth=2.83203125;
for(let j=0;j<widths.length;j++)sh.getRangeByIndexes(0,j+1,n,1).format.columnWidthPx=widths[j];
range('B2').values=[['全球 AI 产品与技术演进']];
range('B2:Q2').format.font={...ft,size:14,bold:true,color:navy};
range('B2:Q2').format.rowHeight=25;
range('B2:Q2').format.borders={bottom:{style:'thin',color:'#B0C8D2'}};
range('B3').values=[[name]];
range('B3').format.font={...ft,bold:true,color:teal};
range('C3').values=[['2022.11.30 至 2026.12.15']];
range('E3').values=[['按发布方日期排序。仅核到月份的事件不标日。']];
range('G3').values=[['筛选技术路线可比较同类能力的变化。']];
range('I3').values=[['演进对照为跨节点归纳，不代表技术传承。']];
range('K3').values=[['点击来源查看原文。']];
for(let c of 'CEGIK')range(c+'3').format.font={...ft,italic:true,color:'#49687A'};
range('B3:Q3').format.rowHeight=17;
range('A4').format.rowHeight=7;
range('B5:Q5').values=[columns];
range('B6:Q'+n).values=matrix;
const tbl=sh.tables.add('B5:Q'+n,true,'AIMilestones');tbl.style='TableStyleLight1';tbl.showFilterButton=true;
range('B5:Q5').format={fill:navy,font:{...ft,bold:true,color:'#FFFFFF'},verticalAlignment:'center',horizontalAlignment:'center',rowHeight:14};
range('B5:Q5').format.borders={insideVertical:{style:'thin',color:'#FFFFFF'}};
range('B6:Q'+n).format.wrapText=true;
range('B6:B'+n).setNumberFormat('yyyy-mm-dd');
range('B6:B'+n).format.horizontalAlignment='center';
range('C6:D'+n).format.font={...ft,bold:true,color:navy};
range('F6:F'+n).format.font={...ft,bold:true,color:teal};
range('I6:I'+n).format.font={...ft,color:'#245E66'};
range('L6:L'+n).format.font={...ft,color:'#465C6A'};
range('K6:K'+n).format.font={...ft,color:'#115E95',underline:'single'};
for(const c of 'JNOPQ')range(c+'6:'+c+n).format.horizontalAlignment='center';
const fit=(x,w)=>{
 let max=w*0.89-10,now=0,lines=1;
 for(let c of String(x||'')){let dx=c.charCodeAt(0)>255?14.35:/[A-Z0-9]/.test(c)?9.2:/[ijl., ]/.test(c)?4.5:7.6;
 if(now+dx>max){now=0;lines++}now+=dx;}
 return lines;
}
for(const [i,r] of data.entries()){
 const j=i+6,row=range('B'+j+':Q'+j);
 row.format.fill=i%2?'#F2F6F9':'#FFFFFF';
 if(r.compare)range('I'+j).format.fill='#E6F3F2';
 if(i===0||r.iso.slice(0,4)!==data[i-1].iso.slice(0,4))row.format.borders={top:{style:'thin',color:'#7EA5B9'}};
 if(r.precision==='月'){range('B'+j).setNumberFormat('yyyy-mm');range('L'+j).format.fill='#FEF0D8'}
 const lines=Math.max(...matrix[i].map((x,k)=>fit(x,widths[k])));
 row.format.rowHeight=lines===1?14:lines*15+3;
}
sh.freezePanes.freezeRows(5);sh.freezePanes.freezeColumns(4);
wb.recalculate();
console.log((await wb.inspect({kind:'table',range:name+'!B5:H7',include:'values,formulas',tableMaxRows:3,tableMaxCols:7,maxChars:540})).ndjson);
console.log((await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:6},maxChars:200})).ndjson);
const out=await SpreadsheetFile.exportXlsx(wb);
await out.save(output('draft.xlsx'));
