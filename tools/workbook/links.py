from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree as ET
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit
if not __debug__:
    raise RuntimeError('Verification requires Python assertions. Run without -O.')
parser = argparse.ArgumentParser(description='Verify the published table or add links to a local draft.')
parser.add_argument('--build', action='store_true', help='Add links in generated/ and verify the new file')
args = parser.parse_args()
base = Path(__file__).resolve().parent
folder = base / 'generated' if args.build else base.parents[1] / 'data'
r = json.loads((folder / 'records.json').read_text(encoding='utf-8'))
dest = folder / 'ai-evolution-atlas.xlsx'
xl='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
rel='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
p='{http://schemas.openxmlformats.org/package/2006/relationships}'
sh='xl/worksheets/sheet1.xml'
rl='xl/worksheets/_rels/sheet1.xml.rels'
def read(f):
 with ZipFile(f) as z:
  assert not z.testzip()
  return {name:z.read(name) for name in z.namelist()}
if args.build:
 # Keep the original namespace declarations when re-serializing OOXML.
 from lxml import etree as writer
 a=read(folder / 'draft.xlsx')
 root=writer.fromstring(a[sh])
 relations=writer.fromstring(a[rl])
 links=writer.Element(xl+'hyperlinks',nsmap={'r':rel[1:-1]})
 root.insert(root.index(root.find(xl+'sheetData'))+1,links)
 for n,o in enumerate(r['data'],6):
  target=o['url']
  assert urlsplit(target).scheme=='https' and urlsplit(target).hostname
  addr='src'+str(n)
  writer.SubElement(relations,p+'Relationship',Id=addr,Type=rel[1:-1]+'/hyperlink',TargetMode='External',Target=target)
  writer.SubElement(links,xl+'hyperlink',{'ref':f'K{n}',rel+'id':addr,'tooltip':o['product']+'  '+urlsplit(target).netloc})
 for key,e in [(sh,root),(rl,relations)]:a[key]=writer.tostring(e,encoding='UTF-8',xml_declaration=True)
 with ZipFile(dest,'w',ZIP_DEFLATED) as z:
  for k,v in a.items():z.writestr(k,v)
a=read(dest)
root=ET.fromstring(a[sh])
rels={x.get('Id'):x.get('Target') for x in ET.fromstring(a[rl])}
links={x.get('ref'):rels[x.get(rel+'id')] for x in root.iter(xl+'hyperlink')}
table=ET.fromstring(a['xl/tables/table1.xml'])
expected='B5:Q'+str(5+len(r['data']))
assert table.get('ref')==table.find(xl+'autoFilter').get('ref')==expected
assert len(links)==len(r['data'])
assert len(r['data']) == len(r['matrix']) == r['stats']['total']
assert len(r['columns']) == 16
assert root.find('.//'+xl+'pane').get('topLeftCell')=='E6'
assert len(ET.fromstring(a['xl/workbook.xml']).find(xl+'sheets'))==1
assert not any(c.get('t')=='e' for c in root.iter(xl+'c'))
values={c.get('r'):c.findtext(xl+'v') for c in root.iter(xl+'c')}
dates=[]
for n,(o,vals) in enumerate(zip(r['data'],r['matrix']),6):
 assert len(vals) == len(r['columns'])
 assert urlsplit(o['url']).scheme == 'https' and urlsplit(o['url']).hostname
 assert links['K'+str(n)]==o['url']
 for col,val in zip('BCDEFGHIJKLMNOPQ',vals):
  vv=values.get(col+str(n))
  if col=='B':vv=int(float(vv));dates.append(vv)
  assert (vv or None)==val,(n,col,vv,val)
assert dates==sorted(dates)
for i,h in enumerate(r['columns']):assert values[chr(i+66)+'5']==h
assert len({x['focus'] for x in r['data'] if x['group']=='主线厂商'})==9
assert len({x['focus'] for x in r['data'] if x['group']=='代表产品'})==11
print('Verified: headers, dates, every value, links, filters, panes. Rows, links, unique URLs:',len(dates),len(links),len(set(links.values())))
