from pathlib import Path
from bs4 import BeautifulSoup as B
import json,re,os,html,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parent.parent/'courses').resolve(); asset=root/'assets'/'learning';asset.mkdir(parents=True,exist_ok=True)
subjects={'molecular-biology':'Molecular Biology','cell-biology':'Cell Biology','cancer-biology':'Cancer Biology'}
names={'mbio101':'MBIO 101','mbio201':'MBIO 201','cbio101':'CBIO 101','cbio201':'CBIO 201','onco101':'ONCO 101'}
manifest={'subjects':subjects,'courses':[]}
for subject in subjects:
 index=B((root/subject/'index.html').read_text(),'html.parser')
 for d in sorted((root/subject).iterdir()):
  if d.name not in names:continue
  course={'id':d.name,'label':names[d.name],'subject':subject,'title': (index.select_one('#'+d.name+' h2').get_text(' ',strip=True) if index.select_one('#'+d.name+' h2') else 'ONCO 101 · Cancer Biology'),'planned':len(index.select('#'+d.name+' details')) if d.name!='onco101' else len(index.select('details.mod')),'modules':[]}
  for p in sorted(d.glob('*.html')):
   s=B(p.read_text(),'html.parser');j='\n'.join(x.text for x in s.find_all('script'));number=int(p.stem[-2:]);orientation=number==0;sections=s.select('section.lesson'); ids=[x['id'] for x in sections]; title=s.select_one('#start h1').get_text(' ',strip=True) if s.select_one('#start h1') else s.title.get_text(' ',strip=True)
   # Prefer syllabus's canonical module title, not marketing headline in start lesson.
   a=index.select_one(f'summary a[href="{d.name}/{p.name}"]'); t=a.parent.select_one('.tt,.mtitle') if a else None
   if t:
    if t.select_one('.mmeta'):t.select_one('.mmeta').extract()
    title=t.get_text(' ',strip=True)
   if "const KEY='mbio'+CODE" in j:
    key='mbio'+re.search(r'const CODE="([\d.]+)"',j).group(1).replace('.','-')+'-studio-v2';kind='studio';reading=[x['id'] for x in sections if x.get('data-reading')=='1']
   elif re.search(r"const KEY='mbio101-\d+-v1'",j):
    key=re.search(r"const KEY='([^']+)'",j).group(1);kind='early' if number<6 else 'middle';reading= [x for x in ids if x not in ['start','quiz','finish']] if kind=='early' else ids[1:(10 if number==6 else 9)]
   elif orientation:
    key=None;kind='orientation';reading=ids
   else:
    key=re.search(r"const key='([^']+)'",j).group(1);kind='cell';reading=[x for x in ids if x!='quiz']
   if orientation:reading=[x for x in ids if x!='start']
   course['modules'].append({'id':p.stem,'number':number,'code':names[d.name].split()[1]+f'.{number:02d}','path':p.relative_to(root).as_posix(),'title':title,'key':key,'kind':kind,'reading':reading,'sections':ids,'orientation':orientation})
  manifest['courses'].append(course)
(asset/'catalogue.js').write_text('window.BSLH_CATALOGUE = '+json.dumps(manifest,ensure_ascii=False,indent=2)+';\n')
for p in root.rglob('*.html'):
 data=p.read_text();
 if '<!-- BSLH shared learning interface -->' in data:continue
 rel=os.path.relpath(asset,p.parent).replace(os.sep,'/'); typ='module' if '-module-' in p.name else ('catalogue' if p.parent==root else 'subject');
 head=f'\n<!-- BSLH shared learning interface -->\n<link rel="stylesheet" href="{rel}/learning.css">\n'
 end=f'\n<!-- BSLH shared learning interface -->\n<script src="{rel}/catalogue.js"></script>\n<script src="{rel}/learning.js" data-root="{os.path.relpath(root,p.parent).replace(os.sep,"/")}/" data-page="{typ}" data-path="{p.relative_to(root).as_posix()}"></script>\n'
 assert re.search('</head>',data,re.I) and re.search('</body>',data,re.I),p
 # Preserve all existing source bytes (including content and original script). Insert only shared assets.
 data=re.sub('</head>',lambda m:head+m.group(),data,count=1,flags=re.I);data=re.sub('</body>',lambda m:end+m.group(),data,count=1,flags=re.I);p.write_text(data)
print([(c['id'],len(c['modules']),c['planned'],c['modules'][0]['title']) for c in manifest['courses']]); print('pages',len(list(root.rglob('*.html'))))
