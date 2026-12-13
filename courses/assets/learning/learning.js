/* BSLH learning interface. Original lesson engines remain authoritative for quiz results. */
(()=>{'use strict';
const script=document.currentScript, root=new URL(script.dataset.root,document.baseURI), page=script.dataset.page,path=script.dataset.path, cat=window.BSLH_CATALOGUE;
if(!cat)return;
const courses=cat.courses, all=courses.flatMap(c=>c.modules), current=all.find(m=>m.path===path), course=courses.find(c=>c.modules.includes(current)), subject=path.split('/')[0], prefix='bslh-learning-v1:';
const noticeMarkup="<aside class=\"lh-use-notice\" aria-label=\"About this educational initiative\"><p class=\"lh-notice-kicker\">ABOUT THIS LEARNING HUB</p><p class=\"lh-notice-credit\">Course developed by <strong>Rahat Alam</strong>, Associate Researcher, Tisch Cancer Institute, Icahn School of Medicine at Mount Sinai.</p><p>This is an independent, volunteer-led initiative created exclusively for educational purposes and made freely accessible for personal, non-commercial learning. No institutional endorsement or academic accreditation is implied. The materials are not medical advice or a substitute for supervised professional training.</p><p><strong>© 2026 Rahat Alam. All rights reserved for original BSLH materials.</strong> Commercial or business use is prohibited without prior written permission. Please do not copy, reproduce, redistribute, republish, or adapt the original materials without permission, except as permitted by law. Third-party resources remain subject to their respective owners’ rights and terms.</p><p><strong>Help improve BSLH.</strong> This platform is under active development. If you encounter a bug, error, scientific inaccuracy, or have a suggestion, please email <a href=\"mailto:rahatalam1643@gmail.com\">rahatalam1643@gmail.com</a>. Your feedback is welcome and appreciated.</p></aside>";
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const url=(p='index.html',hash='')=>new URL(p+hash,root).href;
const link=(text,href,cls='lh-link')=>{const a=el('a',cls,text);a.href=href;return a};
let canSave=true;try{localStorage.setItem(prefix+'test','1');localStorage.removeItem(prefix+'test')}catch{canSave=false}
const fallback={};const get=k=>{if(!k)return {};try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return fallback[k]||{}}};
function put(k,v){fallback[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{canSave=false}}
const unique=a=>Array.from(new Set(Array.isArray(a)?a:[]));
function progress(m){
 const old=get(m.key), local=get(prefix+m.id), visited=unique([...(Array.isArray(old.seen)?old.seen:[]),...(Array.isArray(old.visited)?old.visited:[]),...(Array.isArray(local.visited)?local.visited:[])]), count=m.reading.filter(id=>visited.includes(id)).length;
 const passed=!m.orientation&&!!(m.kind==='early'?old.quiz?.passed:old.passed), total=m.reading.length+(m.orientation?0:1), units=count+(passed?1:0), complete=total>0&&units===total, pct=total?Math.round(units/total*100):0;
 const last=m.sections.includes(local.last)?local.last:null, started=!!(last||count||passed||visited.includes('start')||old.quiz?.items?.length);
 const resume=complete?'start':last||m.reading.find(id=>!visited.includes(id))||(!m.orientation?'quiz':m.sections[0]);
 return {count,passed,total,units,complete,pct,started,last,resume,visited,updated:local.updated||0};
}
function summary(c){const graded=c.modules.filter(m=>!m.orientation), rows=graded.map(progress), done=rows.filter(s=>s.complete).length, started=rows.filter(s=>s.started&&!s.complete).length;return {done,started,released:graded.length,pct:graded.length?(done===graded.length?100:Math.min(99,Math.round(rows.reduce((n,r)=>n+r.units/r.total,0)/graded.length*100))):0,remaining:graded.length-done,planned:c.planned-1};}
function meter(pct){const bar=el('span','lh-meter');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Learning progress');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(pct));const fill=el('span','lh-fill');fill.style.width=pct+'%';bar.append(fill);return bar}
function stateLabel(s,m){return s.complete?'Completed':s.started?'In progress':'Not started'}
function nextStudy(c){const started=c.modules.filter(m=>{const s=progress(m);return s.started&&!s.complete}).sort((a,b)=>progress(b).updated-progress(a).updated);return started[0]||c.modules.find(m=>!progress(m).complete)||c.modules[0]}
function resumeLink(m,cls='lh-primary'){const s=progress(m);return link(s.complete?'Review module':s.started?'Resume learning':'Start learning',url(m.path,'#'+(s.started?s.resume:'start')),cls)}
function sectionLink(c){return url(c.subject+'/index.html',c.id==='onco101'?'#modules':'#'+c.id)}
function courseTile(c){const s=summary(c), box=el('article','lh-course-tile');const top=el('div','lh-tile-top');const pct=el('strong','lh-percent',s.pct+'%');pct.title='Average progress across released graded modules';top.append(link(c.label,sectionLink(c),'lh-code'),pct);box.append(top,el('h3','lh-course-name',c.title.replace(/^\w+\s+\d+\s*[·—–:]\s*/,'')),meter(s.pct),el('p','lh-stat',`${s.done} of ${s.released} released modules complete · ${s.remaining} remaining`));if(s.released<s.planned)box.append(el('p','lh-note',`${s.planned-s.released} more graded modules planned; orientation also planned.`));const row=el('div','lh-actions');row.append(resumeLink(nextStudy(c)),link('Syllabus',sectionLink(c),'lh-secondary'));box.append(row);return box}
function dashboard(list){const wrap=el('section','lh-dashboard');wrap.id='learning-progress';const head=el('div','lh-dash-head'), text=el('div');text.append(el('div','lh-eyebrow','YOUR LEARNING'),el('h2','lh-heading','My learning dashboard'),el('p','lh-description','Pick up where you left off. Follow your progress across released modules.'));head.append(text);const allStats=list.map(summary), n=allStats.reduce((a,s)=>a+s.released,0),done=allStats.reduce((a,s)=>a+s.done,0);const badge=el('div','lh-total');badge.append(el('strong','',`${done} / ${n}`),el('span','','graded modules complete'));head.append(badge);wrap.append(head);const grid=el('div','lh-dashboard-grid');list.forEach(c=>grid.append(courseTile(c)));wrap.append(grid,el('p','lh-note', 'Progress is saved in this browser on this website, not in a student account. Course percentages average progress across released graded modules. Completion means all tracked learning sections visited and the existing quiz passed. Orientation is ungraded and counted separately.'));if(!canSave)wrap.append(el('p','lh-warning','Browser storage is unavailable. Progress may not be retained.'));return wrap}
function tidyNav(){
 const clean=node=>{for(const child of Array.from(node.childNodes)){if(child.nodeType===3){child.textContent=child.textContent.replace(/^\s*[←→↗↑›]\s*/,'').replace(/\s*[→←↗↑›]\s*$/,'')}else if(child.nodeType===1&&child.tagName!=='SVG'){if(/^[←→↗↑›]$/.test(child.textContent.trim()))child.remove();else clean(child)}}};
 const targets=page==='module'?$$('body > header a, .pager button, a[href*="-module-"], .rail button'):$$('a,button');targets.forEach(clean);
 if(page==='catalogue')$$('.path-grid .arr').forEach(n=>n.remove());
}
function renderIndex(){
 document.body.classList.add('lh-index');tidyNav();
 const list=page==='catalogue'?courses:courses.filter(c=>c.subject===subject);
 const nav=el('nav','lh-site-nav');nav.setAttribute('aria-label','Learning hub');nav.append(link('BSLH / Learning Hub',url(),'lh-brand'));const links=el('div','lh-site-links');links.append(link('All courses',url('index.html','#courses')));if(list.length)links.append(link('My learning','#learning-progress'));nav.append(links);const first=document.body.firstElementChild;if(first)document.body.insertBefore(nav,first);else document.body.append(nav);
 if(list.length){const panel=dashboard(list);if(page==='catalogue'){const main=$('main');main.prepend(panel)}else{const header=$('body > header');header.after(panel)}}
 if(page==='catalogue'){
   for(const c of Object.keys(cat.subjects)){const a=$(`.course-body a[href="${c}/"]`);if(!a)continue;const list=courses.filter(x=>x.subject===c), stats=list.map(summary),total=stats.reduce((n,s)=>n+s.released,0),done=stats.reduce((n,s)=>n+s.done,0);const box=el('div','lh-card-progress');box.append(el('strong','',`Your progress · ${done}/${total}`),meter(total?Math.round(stats.reduce((n,s)=>n+s.pct*s.released,0)/total):0));a.before(box)}
 }else if(list.length){
  for(const a of $$('summary a[href]')){const target=new URL(a.href);const m=all.find(m=>url(m.path)===target.href.split('#')[0]);if(!m)continue;const s=progress(m), title=a.closest('summary').querySelector('.tt,.mtitle');if(!title)continue;const strip=el('span','lh-row-progress');strip.append(el('span','',`${stateLabel(s,m)} · ${s.pct}%${s.passed&&!s.complete?' · Quiz passed':''}`),meter(s.pct));title.append(strip);if(s.started&&!s.complete){a.textContent='Resume';a.href=url(m.path,'#'+s.resume)}else if(s.complete)a.textContent='Review'}
  const cross=el('section','lh-cross');cross.append(el('h2','lh-heading','Explore related courses'),el('p','lh-description','Continue your learning across the biomedical sciences.'));const row=el('div','lh-actions');Object.entries(cat.subjects).filter(([k])=>k!==subject).forEach(([k,v])=>row.append(link(v,url(k+'/index.html'),'lh-secondary')));row.append(link('All courses',url(),'lh-secondary'));cross.append(row);const foot=$('body > footer');if(foot)foot.before(cross);else document.body.append(cross);
 }
}
function renderModule(){
 document.body.classList.add('lh-module');tidyNav();
 const head=$('body > header'), rail=$('.rail'), pager=$('.pager'), sections=$$('section.lesson');if(!head||!rail||!pager||!sections.length)return;
 const lang=$('#bnt',head)||$('#bn',head), original=el('div','lh-original');original.hidden=true;
 const oldChildren=Array.from(head.childNodes);oldChildren.forEach(n=>original.append(n));head.append(original);head.classList.add('lh-header');
 const frame=el('div','lh-header-frame'), breadcrumbs=el('div','lh-breadcrumbs');breadcrumbs.append(link('All courses',url()),el('span','lh-separator','/'),link(course.label+' syllabus',sectionLink(course)));frame.append(breadcrumbs);
 const row=el('div','lh-header-row'), ident=el('div','lh-module-ident');ident.append(el('div','lh-eyebrow',`${course.label} / MODULE ${current.code}`),el('strong','lh-module-title',current.title));row.append(ident);
 const stats=el('div','lh-header-progress'), statLabel=el('div','lh-header-stat');stats.append(statLabel);row.append(stats);
 const actions=el('div','lh-header-actions');const select=el('select','lh-module-select');select.setAttribute('aria-label','Jump to a module');const place=el('option','','Modules');place.value='';place.disabled=true;place.selected=true;select.append(place);for(const m of course.modules){const s=progress(m);const o=el('option','',`${m.code} · ${m.title}${s.complete?' (complete)':''}`);o.value=m.id;select.append(o)}select.onchange=()=>{const m=course.modules.find(m=>m.id===select.value);if(m){if(m===current){select.value='';return}const s=progress(m);location.href=url(m.path,'#'+(s.started?s.resume:'start'))}};actions.append(select);
 for(const b of $$('button',original)){if(b!==lang&&!/motion/i.test((b.id||'')+' '+b.textContent)){b.classList.add('lh-head-control');actions.append(b)}}row.append(actions);frame.append(row);head.append(frame);
 const lessonMenu=el('div','lh-lesson-menu');const ls=el('select','lh-lesson-select');ls.setAttribute('aria-label','Jump to a lesson');sections.forEach((s,i)=>{const button=rail.querySelector(`[data-go="${s.id}"],a[href="#${s.id}"]`),title=s.dataset.t||button?.textContent.trim()||s.querySelector('h2,h1')?.textContent.trim()||s.id;const opt=el('option','',`${String(i+1).padStart(2,'0')} · ${title}`);opt.value=s.id;ls.append(opt)});ls.onchange=()=>{const a=rail.querySelector(`[data-go="${ls.value}"],a[href="#${ls.value}"]`);if(a)a.click()};lessonMenu.append(el('span','lh-eyebrow','LESSONS'),ls);rail.before(lessonMenu);
 // Keep the original Bangla toggle functional, but only offer it in the glossary/review.
 // Existing in-lesson glossary buttons are left untouched. Never put it at the top right.
 const glossary=sections.find(s=>s.id==='review'||/glossary/i.test(s.id))||sections.find(s=>s.querySelector('.bn,.bnc,[data-term]'));
 if(lang&&glossary&&!glossary.querySelector('#bn2')&&sections.some(s=>s.querySelector('.bn,.bnc,[data-term]'))){const languageRow=el('div','lh-language');lang.classList.add('lh-local-language');lang.textContent='বাংলা শব্দার্থ · Bangla glossary';lang.title='Show or hide available Bangla translations';languageRow.append(lang);const h=glossary.querySelector('h1,h2');if(h)h.after(languageRow);else glossary.prepend(languageRow)}
 const intro=sections.find(s=>s.id==='start')||sections[0];if(!intro.querySelector('.lh-use-notice'))intro.insertAdjacentHTML('beforeend',noticeMarkup);
 // New ONCO modules may still carry the older repeated attribution footer.
 if(course.id==='onco101')for(const f of $$('footer:not(.pager)'))if(f.textContent.includes('Developed by Rahat Alam')&&f.textContent.includes('ONCO 101'))f.remove();
 const courseNav=el('section','lh-module-nav');courseNav.setAttribute('aria-label','Module navigation');const navHeader=el('div','lh-module-nav-head'),navText=el('div');navText.append(el('div','lh-eyebrow','YOUR COURSE PATH'),el('h2','lh-heading','Continue your learning'));navHeader.append(navText);const status=el('div','lh-nav-status');navHeader.append(status);courseNav.append(navHeader);
 const navGrid=el('div','lh-module-nav-grid');const i=course.modules.indexOf(current),prev=course.modules[i-1],next=course.modules[i+1];const quickNext=next?link('Next module',url(next.path,'#'+(progress(next).started?progress(next).resume:'start')),'lh-header-next'):link('Course progress',sectionLink(course),'lh-header-next');quickNext.hidden=true;actions.append(quickNext);
 function moduleCard(m,label){const box=link('',url(m.path,'#'+(progress(m).started?progress(m).resume:'start')),'lh-module-card');box.append(el('span','lh-eyebrow',label+' · '+m.code),el('strong','',m.title),el('span','lh-note',stateLabel(progress(m),m)));return box}
 if(prev)navGrid.append(moduleCard(prev,'Previous module'));else navGrid.append(link('Course syllabus',sectionLink(course),'lh-module-card'));
 if(next){const nextCard=moduleCard(next,'Next module');nextCard.classList.add('lh-next-card');navGrid.append(nextCard)}else{const target=courses[courses.indexOf(course)+1];const box=el('div','lh-module-card');box.append(el('span','lh-eyebrow',course.id==='onco101'?'RELEASED MODULES':'NEXT STEP'),el('strong','',course.id==='onco101'?'More modules are planned':'End of this course'),link('View course progress',sectionLink(course),'lh-link'));if(target&&course.id!=='onco101')box.append(link('Explore '+target.label,sectionLink(target),'lh-link'));navGrid.append(box)}courseNav.append(navGrid,link('Return to course syllabus',sectionLink(course),'lh-link'));
 if(pager.tagName==='FOOTER'){const main=$('main');main.append(courseNav)}else pager.after(courseNav);
 let oldBar=null, lastSig='', lastVisible=null, wasComplete=progress(current).complete;
 const celebratedKey=prefix+'celebrated:'+current.id;
 function celebrate(){
  if(current.orientation||get(celebratedKey).shown)return;
  put(celebratedKey,{shown:true});
  const dialog=el('dialog','lh-celebration');dialog.setAttribute('aria-labelledby','lh-celebrate-title');dialog.setAttribute('aria-describedby','lh-celebrate-message');
  const confetti=el('div','lh-confetti');confetti.setAttribute('aria-hidden','true');
  for(let i=0;i<32;i++){const bit=el('i');bit.style.setProperty('--x',((i*37)%100)+'%');bit.style.setProperty('--delay',((i%8)*.075)+'s');bit.style.setProperty('--turn',((i%2?1:-1)*(130+i*23))+'deg');bit.style.setProperty('--drift',((i%7-3)*28)+'px');bit.style.setProperty('--confetti-color',['#2caa9b','#e59a60','#85b5d6','#e8c56b'][i%4]);confetti.append(bit)}
  const panel=el('div','lh-celebration-panel'), mark=el('div','lh-celebrate-mark','✓');mark.setAttribute('aria-hidden','true');
  const heading=el('h2','','Congratulations!');heading.id='lh-celebrate-title';const message=el('p','',`You completed ${course.label} · Module ${current.code}. All tracked learning sections are visited and your quiz is passed.`);message.id='lh-celebrate-message';
  const s=summary(course);panel.append(mark,el('p','lh-eyebrow','MODULE COMPLETED'),heading,el('strong','lh-celebrate-module',current.title),message,el('p','lh-celebrate-count',`${s.done} of ${s.released} released modules completed · ${s.remaining} remaining`),meter(s.pct));
  const controls=el('div','lh-actions'),close=el('button','lh-secondary','Keep reviewing');close.type='button';close.onclick=()=>dialog.close();controls.append(link(next?'Continue to next module':'View course progress',next?url(next.path,'#'+(progress(next).started?progress(next).resume:'start')):sectionLink(course),'lh-primary'),close);panel.append(controls);dialog.append(confetti,panel);document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();close.focus();
 }

 function refresh(){
  const visible=sections.find(s=>s.classList.contains('on'))||sections.find(s=>!s.hidden&&getComputedStyle(s).display!=='none');if(!visible)return;
  const id=visible.id, prior=get(prefix+current.id);if(lastVisible!==id){const visited=unique([...(Array.isArray(prior.visited)?prior.visited:[]),id]);put(prefix+current.id,{visited,last:id,updated:Date.now()});lastVisible=id;ls.value=id}
  const p=progress(current);if(p.complete&&!wasComplete&&!current.orientation)celebrate();wasComplete=p.complete;quickNext.hidden=!(p.complete||(current.orientation&&id===current.sections.at(-1)));const sig=[p.pct,p.complete,p.passed,p.count,p.started,canSave].join(':');if(sig===lastSig)return;lastSig=sig;
  statLabel.textContent=`${p.pct}% · ${p.complete?'Complete':current.orientation?'Ungraded':p.passed?'Quiz passed':'In progress'}`;if(oldBar)oldBar.remove();oldBar=meter(p.pct);stats.append(oldBar);stats.title=`${p.count}/${current.reading.length} learning sections visited${current.orientation?'':p.passed?'; quiz passed':'; quiz not yet passed'}`;
  status.replaceChildren(el('strong','',p.complete?'Module completed':`${p.count} / ${current.reading.length} sections visited`),el('span','lh-note',current.orientation?'Ungraded orientation':p.passed?'Quiz passed':'Quiz not yet passed'),meter(p.pct));
  if(!canSave)status.append(el('span','lh-warning','Storage unavailable'));
  const opt=Array.from(select.options).find(o=>o.value===current.id);if(opt)opt.textContent=`${current.code} · ${current.title}${p.complete?' (complete)':''}`;
 }
 let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh()})}
 sections.forEach(s=>new MutationObserver(schedule).observe(s,{attributes:true,attributeFilter:['hidden','class']}));const origP=$('#ptext',original);if(origP)new MutationObserver(schedule).observe(origP,{childList:true,subtree:true,characterData:true});document.addEventListener('click',schedule);window.addEventListener('hashchange',schedule);window.addEventListener('storage',schedule);window.addEventListener('pageshow',schedule);refresh();
 if(window.ResizeObserver)new ResizeObserver(()=>document.documentElement.style.setProperty('--lh-header-height',head.offsetHeight+'px')).observe(head);
}
function init(){if(page==='module'&&current)renderModule();else if(page!=='module')renderIndex()}
// The original module scripts execute before this script. Run after their DOM-ready handlers too.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
