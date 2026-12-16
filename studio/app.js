'use strict'
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const icons={
  Pregled:'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
  Pravila:'M3 3h8v6H3z M13 15h8v6h-8z M7 9v9h6 M11 6h6v9',
  Inbox:'M3 5h18v13h-9l-6 4v-4H3z M7 10h10 M7 14h6',
  Kontakti:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21v-2q0-5 8-5t8 5v2 M18 5q6 3 0 6 M20 15q3 1 3 5',
  Prodaja:'M3 4h18v16H3z M9 4v16 M15 4v16 M5 8h2 M11 8h2 M17 8h2',
  Analitika:'M4 20V10 M10 20V4 M16 20v-7 M22 20V7',
  Kanali:'M9 14l6-6 M8 10l-3 3a4 4 0 0 0 6 6l3-3 M16 14l3-3a4 4 0 0 0-6-6l-3 3',
  play:'M6 4l14 8-14 8z', arrow:'M4 12h15 M13 6l6 6-6 6'
}
const icon=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const pages=Object.keys(icons).slice(0,7), networks=['Instagram','Facebook','TikTok','LinkedIn','Webchat'], stages=['Novi','Razgovor','Ponuda','Kupac']
const modes={containsWholeWord:'Cijela riječ ili fraza',is:'Tačan tekst',contains:'Sadrži tekst',beginsWith:'Počinje sa',endsWith:'Završava sa',similarTo:'Sličan tekst (80%)'}
const kinds={both:'Komentar ili DM',comment:'Komentar',dm:'Privatna poruka'}
const initial=n=>esc(n.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())
const date=n=>new Date(n).toLocaleString('sr-Latn',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
const chip=(s,c='')=>`<span class="pill ${c}">${esc(s)}</span>`
const btn=(a,t,c='',id='')=>`<button type="button" class="${c}" data-act="${a}" data-id="${id}">${t}</button>`
const options=(arr,v)=>Object.entries(arr).map(([k,l])=>`<option value="${esc(k)}" ${String(v)===k?'selected':''}>${esc(l)}</option>`).join('')
const opts=(arr,v)=>options(Object.fromEntries(arr.map(x=>[x,x])),v)
const split=s=>s.split(',').map(v=>v.trim()).filter(Boolean)
const empty=s=>`<div class="empty">${esc(s)}</div>`
const pageTop=(t,d,a='')=>`<div class="between top"><div><h1>${esc(t)}</h1><p>${esc(d)}</p></div><div class="row">${a}</div></div>`
const net=n=>{const i=networks.indexOf(n);return `<i class="icon ${['ig','fb','tt','li','wc'][i]}">${['IG','f','♪','in','W'][i]}</i>`}
let state,page='Pregled',timer,selected=0,editor=null,filter='',thread,serial=0,dragId,previewSeq=0
const pending=id=>state.drafts.filter(d=>d.status==='pending'&&(!id||d.person===id)).length
const byId=id=>state.people.find(p=>p.id===id)
function notify(s){clearTimeout(timer);$('toast').textContent=s;$('toast').className='show';timer=setTimeout(()=>$('toast').className='',4000)}
async function api(op,data={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Studio':document.querySelector('meta[name=studio]').content},body:JSON.stringify({op,data})})
 const v=await r.json();if(!r.ok)throw Error(v.error);return v
}
function show(html){$('modal').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
const closeBtn=()=>btn('close','Zatvori','flat')
function nav(){
 $('nav').innerHTML=pages.map(n=>btn('go',icon(n)+n+(n==='Inbox'&&pending()?`<em>${pending()}</em>`:''),n===page?'current':'',n)).join('')
 $('title').textContent=page
}
function numbers(){
 const data=[['Kontakti','Kontakti',state.people.length],['Inbox','Ulazne poruke',state.stats.reduce((n,s)=>n+s.total,0)],['Pravila','Za pregled',pending()],['Prodaja','Pregledano',state.totals.reviewed||0]]
 return `<div class="stats">${data.map(([i,k,v])=>`<div class="stat"><i class="icon">${icon(i)}</i><small>${k}</small><b>${v}</b></div>`).join('')}</div>`
}
function ruleList(full=false){
 return state.rules.map(r=>`<div class="line"><i class="icon">${icon('Pravila')}</i><div><b>${esc(r.name)}</b><small>${esc(r.words.join(' · '))} · v${r.version}${full?' · '+r.channels.length+' kanala':''}</small></div>${chip(r.enabled?'Lokalno':'Pauza',r.enabled?'green':'')}${btn('edit',full?'Uredi':icon('arrow')+' Otvori','flat',r.id)}</div>`).join('')
}
function channels(full=false){
 const notes=['Ručni unos komentara','Ručni unos komentara','Ručni unos poruka','Ručni pregled','Lokalna kopija javnog chata']
 return networks.map((n,i)=>`<div class="line">${net(n)}<div><b>${n}</b><small>${notes[i]}</small></div>${i===4?'<a class="btn" href="/resources" target="_blank" rel="noopener">Otvori ↗</a>':chip('Ručni unos') }${full?btn('input','Unos','flat',n):''}</div>`).join('')
}
const historyPanel=()=>`<div class="card"><div class="between"><h2>Aktivnost</h2>${chip('Lokalni dnevnik','blue')}</div><div class="log">${state.log.map(l=>`<div class="line"><i class="dot"></i><div>${esc(l.body)}</div><small>${date(l.stamp)}</small></div>`).join('')}</div></div>`
function overview(){
 const suggested=state.rules.find(rule=>rule.enabled)||state.rules[0]
 const count=state.stats.reduce((n,x)=>n+x.total,0)
 const distribution=networks.map(n=>{
  const v=state.stats.find(x=>x.channel===n)?.total||0
  return `<div class="breakdown">${net(n)}<div><div class="between"><b>${n}</b><strong>${v}</strong></div><div class="track"><div style="width:${count?100*v/count:0}%"></div></div></div></div>`
 }).join('')
 return pageTop('Pregled','Kontakti, poruke i nacrti na ovom računaru.',btn('import','Uvezi JSON')+btn('input','＋ Unesi poruku'))+numbers()+`<div class="grid home">
 <div class="stack">
 <div class="card spotlight"><div class="eyebrow">STUDIO &nbsp; / &nbsp; 01</div><h2>Od komentara<br>do nacrta.</h2><p>Isprobaj „${esc(suggested.words[0])}“ i pogledaj odgovor prije nego što ga pošalješ.</p>
 <div class="row">${btn('edit',icon('play',15)+' Isprobaj pravilo','primary',suggested.id)}<a href="/founder-reel" class="btn" target="_blank" rel="noopener">Snimanje ↗</a></div></div>
 <div class="card"><div class="between"><h2>Pravila</h2>${btn('go','Sva pravila →','flat','Pravila')}</div>${ruleList()}</div></div>
 <div class="stack"><div class="card"><div class="between"><h2>Poruke po kanalu</h2>${btn('go','Detalji →','flat','Analitika')}</div><p class="sub">Ručni unos i uvoz · ukupno ${count}</p>${distribution}</div>
 <div class="card launch"><div class="eyebrow">KREIRANJE VIDEA</div><h2>Moje skripte</h2><p>Uvezi tekst, odaberi kadar i čitaj uz praćenje glasa.</p><a href="/founder-reel#scripts" class="btn" target="_blank" rel="noopener">Otvori editor ↗</a></div></div>
 </div><div class="mt">${historyPanel()}</div>`

}
function readRule(){
 const f=new FormData($('editor'))
 return {...editor,replyB:f.get('replyB'),requiredTag:f.get('requiredTag'),after:+f.get('after'),follow:f.get('follow'),name:f.get('name'),words:split(f.get('words')),exclude:split(f.get('exclude')),channels:f.getAll('channel'),mode:f.get('mode'),trigger:f.get('trigger'),post:f.get('post')||'*',tag:f.get('tag'),once:f.has('once'),handoff:f.has('handoff'),reply:f.get('reply')}
}
function diagram(r,res){
 const blocks=[['01 · Ulaz',r.channels.join(' · ')+' / '+kinds[r.trigger]],['02 · Uslov',modes[r.mode]+' · '+r.words.join(' ili ')],['03 · Nacrt'+(r.replyB?' · '+(res?.variant||'A/B'):''),res?.matched?res.reply:r.reply],['04 · Kontakt',(r.tag?'#'+r.tag+' · ':'')+(r.handoff?'Preuzmi ručno':'U inbox za pregled')]]
 if(r.follow)blocks.push(['05 · Poslije pregleda · '+r.after+' min',res?.follow||r.follow])
 const stop=res?.matched?blocks.length:res?.step<3?0:1
 return blocks.map(([t,d],i)=>`<div class="block ${!res?'':i<stop?'ok':i===stop?'fail':''}"><b>${t}</b><small>${esc(i===stop&&res&&!res.matched?res.reason:d)}</small></div>`).join('<div class="connector"></div>')
}
const field=(label,k,v,len=80,more='')=>`<label>${label}<input name="${k}" maxlength="${len}" value="${esc(v)}" ${more}></label>`
function editorView(){
 const r=editor
 return pageTop(r.id?'Uredi pravilo':'Novo pravilo','Čuvanje uvijek pauzira pravilo. Probni prikaz ne upisuje podatke.',btn('go','Nazad','', 'Pravila')+(r.id?btn('versions','Verzije · '+r.version):''))+`<div class="grid"><form id="editor" class="card stack"><div class="between"><h2>Postavke</h2>${chip(r.enabled?'Lokalna obrada':'Pauzirano',r.enabled?'green':'')}</div>
 ${field('Naziv','name',r.name,80,'required')}<div class="row chips">${networks.map(n=>`<label><input type="checkbox" name="channel" value="${n}" ${r.channels.includes(n)?'checked':''}>${n}</label>`).join('')}</div>
 <div class="fields"><label>Događaj<select name="trigger">${options(kinds,r.trigger)}</select></label><label>Podudaranje<select name="mode">${options(modes,r.mode)}</select></label>
 ${field('Fraze odvojene zarezom','words',r.words.join(', '),1200,'required')}${field('Izuzmi fraze','exclude',r.exclude.join(', '),1200)}
 ${field('ID objave ili * za sve','post',r.post,250)}${field('Oznaka kontakta','tag',r.tag,40)}</div>
 <label>Odgovor · {{ime}}, {{mreža}}, {{objava}}<textarea name="reply" rows="5" maxlength="1600" required>${esc(r.reply)}</textarea></label>
 <details><summary>Napredne opcije · A/B, uslov i nastavak</summary><div class="stack mt">
 ${field('Potrebna prethodna oznaka (opciono)','requiredTag',r.requiredTag,40)}
 <label>Varijanta B · prazno za jednu poruku<textarea name="replyB" maxlength="1600">${esc(r.replyB)}</textarea></label>
 <small>A/B dijeli kontakte približno 50/50 po mreži, ID-u kontakta i nazivu pravila. Preimenovanje mijenja raspodjelu.</small>
 <label>Odloženi nacrt · opciono<textarea name="follow" maxlength="1600">${esc(r.follow)}</textarea></label>
 ${field('Minuta poslije pregleda','after',r.after||60,5,'type="number" min="1" max="43200" required')}
 <small>Novi odgovor kontakta, ručno preuzimanje, pauza ili izmjena pravila otkazuju čekanje. Nema automatskog slanja.</small></div></details>
 <div><label class="check"><input name="once" type="checkbox" ${r.once?'checked':''}>Jednom po osobi i objavi, za DM jednom po razgovoru</label>
 <label class="check"><input name="handoff" type="checkbox" ${r.handoff?'checked':''}>Poslije nacrta pauziraj bot za tog korisnika</label></div>
 <div class="between"><button class="primary">Sačuvaj nacrt</button>${r.id?btn('toggle',r.enabled?'Pauziraj obradu':'Uključi samo lokalno'):''}</div><small>Lokalna obrada važi za buduće ručne unose i uvoz. Ne mijenja postavke društvenih mreža.</small></form>
 <div class="stack"><div class="card"><div class="between"><h2>Tok odgovora</h2>${chip('Simulacija','blue')}</div><div id="canvas" class="canvas">${diagram(r)}</div>
 <div class="fields mt"><label>Mreža<select id="testNet">${opts(networks,r.channels[0])}</select></label><label>Ulaz<select id="testType">${options({comment:'Komentar',dm:'DM'},r.trigger==='dm'?'dm':'comment')}</select></label></div>
 <div class="fields">${field('Probni ID','sampleActor','preview',90,'id="sampleActor"')}${field('Probne oznake','sampleTags','',250,'id="sampleTags"')}</div><label>Probni tekst<input id="testText" value="${esc(r.words[0]||'')}" maxlength="2500"></label>
 <div class="row mt">${btn('preview',icon('play',15)+' Testiraj','primary')}<span id="outcome" role="status"></span></div><p>Probni kontakt je Ana. Test provjerava uslove pravila bez obzira na pauzu i istoriju kontakta.</p></div></div></div>`
}
async function preview(){
 const i=++previewSeq,r=readRule()
 const e={name:'Ana',actor:$('sampleActor').value,channel:$('testNet').value,type:$('testType').value,text:$('testText').value,post:r.post==='*'?'primjer':r.post}
 const v=await api('preview',{rule:r,event:e,tags:split($('sampleTags').value)})
 if(i!==previewSeq||!$('canvas'))return
 $('canvas').innerHTML=diagram(r,v);$('outcome').innerHTML=chip(v.reason,v.matched?'green':'orange')
}
function openInput(n='Instagram'){
 show(`<form id="manual" class="stack"><div class="between"><h2>Ručni unos</h2>${closeBtn()}</div><p>Upiši komentar ili poruku sa svog naloga. Pokreću se samo uključena lokalna pravila.</p>
 <div class="fields"><label>Mreža<select name="channel">${opts(networks,n)}</select></label><label>Ulaz<select name="type">${options({comment:'Komentar',dm:'DM'},'comment')}</select></label>
 ${field('Ime','name','',90,'required')}${field('ID ili jedinstveni @profil','actor','',180,'required')}${field('Objava (obavezno za komentar)','post','',250)}${field('ID događaja (opciono)','sourceId','',180)}</div>
 <label>Tekst<textarea name="text" maxlength="2500" required></textarea></label>
 <button class="primary">Obradi na Macu</button><small class="error" role="alert"></small></form>`)
}
function inbox(){
 const p=byId(selected)
 return pageTop('Inbox','Lokalni razgovori i nacrti. Pošalji ručno iz odgovarajuće aplikacije.',btn('import','Uvezi JSON')+btn('input','＋ Unos','primary'))+
 `<div class="split"><div class="card contacts"><input aria-label="Pretraži" id="search" placeholder="Ime, mreža, oznaka…" value="${esc(filter)}"><div id="people">${entries()}</div></div>
 <div class="card">${p&&thread?`<div class="between"><div class="identity">${net(p.channel)}<div><h2>${esc(p.name)}</h2><small class="wrap">${esc(p.actor)} · ${p.channel}</small></div></div>${btn('human',p.human?'Vrati lokalnim pravilima':'Preuzmi ručno','',p.id)}</div>
 <div class="row">${chip(p.human?'Ručna obrada':'Prati lokalna pravila',p.human?'orange':'blue')}${p.tags.map(t=>chip(t)).join('')}${btn('profile','Kontakt','flat',p.id)}</div>
 <div class="thread mt">${[...thread.events.map(e=>({...e,incoming:true})),...thread.drafts].sort((a,b)=>a.stamp-b.stamp).map(x=>x.incoming?
 `<div class="bubble"><small>${esc(x.kind==='dm'?'DM':'Komentar · '+x.post)} · ${date(x.stamp)}</small><div>${esc(x.body)}</div></div>`:
 `<div class="draft"><div class="between">${chip(x.status==='pending'?'Nacrt':'Pregledano',x.status==='pending'?'orange':'green')}<small>${x.flow?'#'+x.flow+' · v'+x.version+(x.variant?' · '+x.variant:''):'Ručno'} · ${date(x.stamp)}</small></div><textarea aria-label="Nacrt ${x.id}" id="d${x.id}" rows="4" maxlength="3000">${esc(x.body)}</textarea><div class="row">${btn('copy','Kopiraj','',x.id)}${btn('store','Sačuvaj','',x.id)}${btn('review',x.status==='pending'?'Pregledano':'Vrati u nacrte','flat',x.id)}</div></div>`).join('')}</div>
 <form id="reply" class="mt"><label>Ručni nacrt<textarea name="body" required maxlength="3000" placeholder="Napiši odgovor…"></textarea></label><button class="primary">Dodaj nacrt</button></form>`:empty('Izaberi kontakt ili unesi prvu poruku.')}</div></div>`
}
function entries(){
 return state.people.filter(p=>[p.name,p.actor,p.channel,...p.tags].join(' ').toLowerCase().includes(filter.toLowerCase())).map(p=>btn('thread',`<i class="avatar">${initial(p.name)}</i><div><b>${esc(p.name)}</b><small>${esc(p.channel+' · '+p.actor)}</small></div>${pending(p.id)?chip(pending(p.id),'blue'):''}`,'entry '+(p.id===selected?'chosen':''),p.id)).join('')||empty('Nema kontakata.')
}
function contacts(){
 return pageTop('Kontakti','Isti profil na dvije mreže vodi se odvojeno.',btn('export','Izvezi kontakte')+btn('input','＋ Ručni unos'))+`<div class="card">${state.people.map(p=>`<div class="line"><i class="avatar">${initial(p.name)}</i><div><b>${esc(p.name)}</b><small>${esc(p.channel+' · '+p.actor)}</small></div><div class="row">${p.tags.map(t=>chip(t)).join('')}</div>${chip(p.stage,'blue')}${btn('thread','Inbox','flat',p.id)}${btn('profile','Uredi','',p.id)}</div>`).join('')||empty('Unesi komentar ili uvezi poruke da nastane prvi kontakt.')}</div>`
}
function profile(id){
 const p=byId(id)
 show(`<form class="stack" id="contact" data-id="${id}"><div class="between"><h2>${esc(p.name)}</h2>${closeBtn()}</div><small>${esc(p.channel+' · '+p.actor)}</small>
 <label>Faza<select name="stage">${opts(stages,p.stage)}</select></label>${field('Oznake odvojene zarezom','tags',p.tags.join(', '),8100)}
 <label>Privatna bilješka<textarea rows="4" name="note" maxlength="2000">${esc(p.note)}</textarea></label><button class="primary">Sačuvaj</button><small class="error"></small></form>`)
}
function board(){
 return pageTop('Prodaja','Prevuci karticu u drugu fazu ili klikni na nju za izmjene.')+`<div class="board">${stages.map(s=>{
 const ps=state.people.filter(p=>p.stage===s)
 return `<div class="column" data-stage="${s}"><div class="between"><h3>${s}</h3>${chip(ps.length,'blue')}</div>${ps.map(p=>`<button class="entry" draggable="true" data-act="profile" data-id="${p.id}"><b>${esc(p.name)}</b><small>${p.channel}</small><div class="row mt">${p.tags.map(t=>chip(t)).join('')}</div></button>`).join('')||empty('Nema kontakata')}</div>`}).join('')}</div>`
}
function followups(){return `<div class="card mt"><h2>Zakazani nacrti</h2>${state.queue.map(q=>`<div class="line"><div>${esc(byId(q.person)?.name)} · ${date(q.due)}<small>${esc(q.body)}</small></div>${btn('cancel','Otkaži','',q.parent)}</div>`).join('')||empty('Nema nacrta na čekanju.')}</div>`}
function analytics(){
 const max=Math.max(1,...state.stats.map(s=>s.total))
 return pageTop('Analitika','Samo ručno uneseni i uvezeni događaji. Pregledan nacrt ne potvrđuje dostavu.')+numbers()+`<div class="grid"><div class="card"><h2>Poruke i komentari</h2>${networks.map(n=>{const t=state.stats.find(s=>s.channel===n)?.total||0;return `<div class="line">${net(n)}<div><div class="between">${n}<b>${t}</b></div><div class="bar"><span style="width:${100*t/max}%"></span></div></div></div>`}).join('')}</div>${historyPanel()}</div>${followups()}<div class="card mt"><h2>A/B · lokalni nacrti</h2>${state.ab.map(b=>`<div class="line"><div>Pravilo #${b.flow} · v${b.version} · ${b.variant}</div><b>Pregledano ${b.reviewed} / ${b.n}</b></div>`).join('')||empty('Još nema varijanti za poređenje.')}</div>`
}
async function render(){
 const key=++serial
 nav()
 if(page==='Inbox'){
  if(!byId(selected))selected=state.people[0]?.id||0
  const t=selected?await api('thread',{id:selected}):null
  if(key!==serial)return
  thread=t
 }
 const templates={Pregled:overview,Pravila:()=>editor?editorView():pageTop('Pravila','Lokalne kopije su nezavisne od Meta Business Suite pravila.',btn('rulesOut','Izvezi pravila'))+'<div class="card">'+ruleList(true)+'</div>',
 Inbox:inbox,Kontakti:contacts,Prodaja:board,Analitika:analytics,Kanali:()=>pageTop('Kanali','Lokalna obrada bez posrednika. Nema automatskog čitanja ili slanja.')+'<div class="card"><h2>Izvori</h2>'+channels(true)+'</div><div class="card mt"><h2>LeHari Chat</h2><p>Javni chat i lokalna baza rade odvojeno. Poruke posjetilaca sa GitHub Pages ne pojavljuju se u lokalnom inboxu.</p><a class="btn mt" href="https://lehari1992.github.io/lehari-chat/?lang=me" target="_blank" rel="noopener noreferrer">Javni chat ↗</a></div>'}
 $('view').innerHTML=templates[page]()
 const list=document.querySelector('.thread');if(list)list.scrollTop=list.scrollHeight
}
async function refresh(){state=await api('state');$('health').textContent='Lokalno · bez slanja';await render()}
async function go(name){page=name;editor=null;filter='';await render();window.scrollTo(0,0)}
function download(name,data){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
async function perform(a,id,raw){
 const r=state.rules.find(x=>x.id===id)
 switch(a){
 case 'go':return go(raw)
 case 'close':return $('modal').close()
 case 'edit':case 'new':
  editor=r?structuredClone(r):{name:'',channels:networks,mode:'containsWholeWord',trigger:'both',post:'*',words:[],exclude:['stop','odjava'],tag:'',reply:'',once:true,handoff:false}
  page='Pravila';await render();window.scrollTo(0,0);return
 case 'preview':return preview()
 case 'toggle':{
   const form=readRule()
   if(JSON.stringify(form)!==JSON.stringify(editor))throw Error('Prvo sačuvaj izmjene.')
   await api('toggle',{id:editor.id,version:editor.version,enabled:!editor.enabled})
   editor.enabled=!editor.enabled;await refresh();notify(editor.enabled?'Uključeno samo za lokalni unos.':'Pauzirano.');return
 }
 case 'versions':{
   const versions=await api('versions',{id:editor.id})
   show(`<div class="between"><h2>Istorija pravila</h2>${closeBtn()}</div>${versions.map(v=>`<div class="line"><div><b>v${v.version} · ${esc(v.name)}</b><small>${date(v.stamp)} · ${esc(v.words.join(', '))}</small></div>${btn('restore','Učitaj u editor','',v.version)}</div>`).join('')}`);return
 }
 case 'restore':{
   const {stamp,version,...saved}=(await api('versions',{id:editor.id})).find(v=>v.version===id)
   editor={...editor,replyB:'',after:60,follow:'',requiredTag:'',...saved};$('modal').close();await render();notify('Učitano. Sačuvaj kao novu verziju.');return
 }
 case 'input':return openInput(raw||'Instagram')
 case 'import':return show(`<form id="batch" class="stack"><div class="between"><h2>Uvoz događaja</h2>${closeBtn()}</div><p>Do 200 redova u JSON nizu. Koristi samo podatke svojih naloga. Isti sourceId za isti kontakt, mrežu, objavu i vrstu unosa obrađuje se jednom.</p><input type="file" id="file" accept=".json"><textarea rows="9" required name="rows" aria-label="JSON" placeholder='[{"sourceId":"1","channel":"Instagram","actor":"123","name":"Ana","post":"42","type":"comment","text":"LEHARI IG"}]'></textarea><button class="primary">Uvezi lokalno</button><small class="error"></small></form>`)
 case 'thread':selected=id;return go('Inbox')
 case 'profile':return profile(id)
 case 'human':await api('person',{id,human:!byId(id).human});return refresh()
 case 'copy':try{await navigator.clipboard.writeText($('d'+id).value);notify('Kopirano. Poruka nije poslata.')}catch{$('d'+id).select();notify('Pritisni ⌘C')}return
 case 'review':case 'store':{
   let status=thread.drafts.find(x=>x.id===id).status
   if(a==='review')status=status==='pending'?'reviewed':'pending'
   await api('draft',{id,status,body:$('d'+id).value});return refresh()
 }
 case 'cancel':await api('cancel',{id});return refresh()
 case 'export':return download('LeHari-kontakti',state.people)
 case 'rulesOut':return download('LeHari-pravila',state.rules)
 }
}
function fail(e){
 if($('modal').open&&document.querySelector('.error'))document.querySelector('.error').textContent=e.message
 else notify(e.message)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)perform(b.dataset.act,Number(b.dataset.id),b.dataset.id).catch(fail)})
document.addEventListener('input',e=>{
 if(e.target.id==='search'){filter=e.target.value;$('people').innerHTML=entries()}
 if($('editor')&&e.target.closest('#view')){previewSeq++;$('canvas').innerHTML=diagram(readRule());$('outcome').textContent=''}
})
document.addEventListener('change',async e=>{if(e.target.id==='file'&&e.target.files.length){const f=e.target.files[0];if(f.size>1500000)return fail(Error('Fajl je prevelik.'));$('batch').elements.rows.value=await f.text()}})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 try{
 const a=Object.fromEntries(new FormData(e.target))
 if(e.target.id==='editor'){
   const saved=await api('save',readRule());state=await api('state');editor=state.rules.find(x=>x.id===saved.id);await render();notify('Sačuvano kao v'+saved.version+' · pauzirano');return
 }
 if(e.target.id==='manual'||e.target.id==='batch'){
   const events=a.rows?JSON.parse(a.rows):[a]
   if(!Array.isArray(events)||a.rows&&events.some(x=>!x.sourceId?.trim()))throw Error('Potreban je JSON niz sa sourceId za svaki red.')
   const results=await api('import',{events})
   const last=results.filter(r=>r.person).pop()
   if(last)selected=last.person
   page='Inbox';editor=null;filter=''
   notify(a.rows?`Uvezeno: ${results.filter(r=>!r.duplicate).length} · duplikata: ${results.filter(r=>r.duplicate).length} · nacrta: ${results.reduce((n,r)=>n+r.count,0)}`:last?.reason||'Događaj je već unesen.')
 }
 if(e.target.id==='contact')await api('person',{...a,id:+e.target.dataset.id,tags:split(a.tags)})
 if(e.target.id==='reply')await api('draft',{person:selected,body:a.body})
 $('modal').close();await refresh()
 }catch(err){fail(err)}
})
document.addEventListener('dragstart',e=>{dragId=Number(e.target.closest('[draggable]')?.dataset.id);e.dataTransfer.setData('text/plain',String(dragId))})
document.addEventListener('dragover',e=>{const c=e.target.closest('.column');if(c&&dragId){e.preventDefault();c.classList.add('over')}})
document.addEventListener('dragleave',e=>e.target.closest('.column')?.classList.remove('over'))
document.addEventListener('dragend',()=>{dragId=0;document.querySelectorAll('.over').forEach(c=>c.classList.remove('over'))})
document.addEventListener('drop',e=>{const c=e.target.closest('.column');if(c&&dragId){e.preventDefault();api('person',{id:dragId,stage:c.dataset.stage}).then(refresh).catch(fail)}})
const events=new EventSource('/updates')
events.onmessage=()=>{if(!editor&&!$('modal').open&&['Pregled','Analitika','Pravila','Kontakti'].includes(page))refresh().catch(fail)}
events.onerror=()=>{$('health').textContent='Provjeri server'}
events.onopen=()=>{$('health').textContent='Lokalno · bez slanja'}
refresh().catch(fail)
