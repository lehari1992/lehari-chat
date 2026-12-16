'use strict'
// Language belongs to the interface, separate from document text and speech input.
const languageKey='lehari.studio.language'
function savedLanguage(){
 const param=new URLSearchParams(location.search).get('lang')
 if(param==='en'||param==='me')return param
 try{return localStorage.getItem(languageKey)||'me'}catch{return 'me'}
}
let en=savedLanguage()==='en'
const tr=value=>en && Object.hasOwn(labels,value)?labels[value]:value
function locale(){
 document.documentElement.lang=en?'en':'sr-Latn'
 const switcher=document.getElementById('language')
 switcher.textContent=en?'ME':'EN'
 switcher.lang=en?'sr-Latn':'en'
 switcher.title=en?'Crnogorski':'English'
 switcher.setAttribute('aria-label',switcher.title)
}
function toggleLanguage(){
 en=!en
 const lang=en?'en':'me'
 try{localStorage.setItem(languageKey,lang)}catch{}
 const url=new URL(location.href)
 if(url.searchParams.has('lang')){
   url.searchParams.delete('lang')
   try{history.replaceState(null,'',url)}catch{}
 }
 locale()
}

const labels={
 "ALATI": "TOOLS",
 "LeHari alati": "LeHari tools",
 "RADNI PROSTOR": "WORKSPACE",
 "Samo ovaj Mac": "This Mac only",
 "Lokalni studio": "Local studio",
 "Ovaj uređaj": "This device",
 "Povezivanje": "Connecting",
 "＋ Novo pravilo": "＋ New rule",
 "Pregled": "Overview",
 "Pravila": "Rules",
 "Kontakti": "Contacts",
 "Prodaja": "Sales",
 "Analitika": "Analytics",
 "Kanali": "Channels",
 "Novi": "New",
 "Razgovor": "Conversation",
 "Ponuda": "Proposal",
 "Kupac": "Customer",
 "Cijela riječ ili fraza": "Whole word or phrase",
 "Tačan tekst": "Exact text",
 "Sadrži tekst": "Contains",
 "Počinje sa": "Starts with",
 "Završava sa": "Ends with",
 "Sličan tekst (80%)": "Similar text (80%)",
 "Komentar ili DM": "Comment or DM",
 "Komentar": "Comment",
 "Privatna poruka": "Direct message",
 "Zatvori": "Close",
 "Ulazne poruke": "Incoming messages",
 "Za pregled": "To review",
 "Pregledano": "Reviewed",
 " kanala": " channels",
 "Lokalno": "Local",
 "Pauza": "Paused",
 "Uredi": "Edit",
 " Otvori": " Open",
 "zasebna Meta pravila": "separate Meta rules",
 "provjeri poslovni pristup": "check business access",
 "ručni pregled": "manual review",
 "Lokalni primjer javnog chata": "Local copy of the public chat",
 "Ručni unos komentara": "Manual comment entry",
 "Ručni unos poruka": "Manual message entry",
 "Ručni pregled": "Manual review",
 "Lokalna kopija javnog chata": "Local copy of the public chat",
 "Otvori ↗": "Open ↗",
 "Ručni unos": "Manual entry",
 "Unos": "Add",
 "Aktivnost": "Activity",
 "Lokalni dnevnik": "Local history",
 "Kontakti, poruke i nacrti na ovom računaru.": "Contacts, messages and drafts on this device.",
 "Uvezi JSON": "Import JSON",
 "＋ Unesi poruku": "＋ Add message",
 "Od komentara": "From comment",
 "do nacrta.": "to draft.",
 " Isprobaj pravilo": " Test rule",
 "Snimanje ↗": "Record ↗",
 "Sva pravila →": "All rules →",
 "Poruke po kanalu": "Messages by channel",
 "Detalji →": "Details →",
 "KREIRANJE VIDEA": "VIDEO CREATION",
 "Moje skripte": "My scripts",
 "Uvezi tekst, odaberi kadar i čitaj uz praćenje glasa.": "Import a script, frame your shot and read at your own pace.",
 "Otvori editor ↗": "Open editor ↗",
 "01 · Ulaz": "01 · Trigger",
 "02 · Uslov": "02 · Condition",
 " ili ": " or ",
 "03 · Nacrt": "03 · Draft",
 "04 · Kontakt": "04 · Contact",
 "Preuzmi ručno": "Take over",
 "U inbox za pregled": "Inbox for review",
 "05 · Poslije pregleda · ": "05 · After review · ",
 "Uredi pravilo": "Edit rule",
 "Novo pravilo": "New rule",
 "Čuvanje uvijek pauzira pravilo. Probni prikaz ne upisuje podatke.": "Saving pauses the rule. The preview does not save any data.",
 "Nazad": "Back",
 "Verzije · ": "Versions · ",
 "Postavke": "Settings",
 "Lokalna obrada": "Local processing",
 "Pauzirano": "Paused",
 "Naziv": "Name",
 "Događaj": "Trigger",
 "Podudaranje": "Match type",
 "Fraze odvojene zarezom": "Phrases separated by commas",
 "Izuzmi fraze": "Exclude phrases",
 "ID objave ili * za sve": "Post ID or * for all posts",
 "Oznaka kontakta": "Contact tag",
 "Odgovor · {{ime}}, {{mreža}}, {{objava}}": "Reply · {{name}}, {{channel}}, {{post}}",
 "Napredne opcije · A/B, uslov i nastavak": "Advanced options · A/B, conditions and follow-up",
 "Potrebna prethodna oznaka (opciono)": "Required tag (optional)",
 "Varijanta B · prazno za jednu poruku": "Version B · leave blank for one reply",
 "A/B dijeli kontakte približno 50/50 po mreži, ID-u kontakta i nazivu pravila. Preimenovanje mijenja raspodjelu.": "A/B splits contacts roughly 50/50 by channel, contact ID and rule name. Renaming the rule changes the split.",
 "Odloženi nacrt · opciono": "Follow-up draft · optional",
 "Minuta poslije pregleda": "Minutes after review",
 "Novi odgovor kontakta, ručno preuzimanje, pauza ili izmjena pravila otkazuju čekanje. Nema automatskog slanja.": "A new reply, manual takeover, pausing or editing the rule cancels the wait. Messages are never sent automatically.",
 "Jednom po osobi i objavi, za DM jednom po razgovoru": "Once per person per post, or once per DM conversation",
 "Poslije nacrta pauziraj bot za tog korisnika": "Pause rules for this contact after drafting",
 "Sačuvaj nacrt": "Save draft",
 "Pauziraj obradu": "Pause processing",
 "Uključi samo lokalno": "Enable locally",
 "Lokalna obrada važi za buduće ručne unose i uvoz. Ne mijenja postavke društvenih mreža.": "Applies to future manual entries and imports only. Social account settings stay unchanged.",
 "Tok odgovora": "Reply flow",
 "Simulacija": "Simulation",
 "Mreža": "Channel",
 "Ulaz": "Input",
 "Probni ID": "Test ID",
 "Probne oznake": "Test tags",
 "Probni tekst": "Test message",
 " Testiraj": " Run test",
 "Probni kontakt je Ana. Test provjerava uslove pravila bez obzira na pauzu i istoriju kontakta.": "Ana is the test contact. The preview checks the rule conditions regardless of pause status and contact history.",
 "Upiši komentar ili poruku sa svog naloga. Pokreću se samo uključena lokalna pravila.": "Enter a comment or message from your account. Only enabled local rules will run.",
 "Ime": "Name",
 "ID ili jedinstveni @profil": "ID or unique @handle",
 "Objava (obavezno za komentar)": "Post ID (required for comments)",
 "ID događaja (opciono)": "Event ID (optional)",
 "Tekst": "Message",
 "Obradi na Macu": "Process locally",
 "Lokalni razgovori i nacrti. Pošalji ručno iz odgovarajuće aplikacije.": "Local conversations and drafts. Send replies manually in the relevant app.",
 "＋ Unos": "＋ Add",
 "Pretraži": "Search",
 "Ime, mreža, oznaka…": "Name, channel, tag…",
 "Vrati lokalnim pravilima": "Resume local rules",
 "Ručna obrada": "Manual handling",
 "Prati lokalna pravila": "Using local rules",
 "Kontakt": "Contact",
 "Komentar · ": "Comment · ",
 "Nacrt": "Draft",
 "Ručno": "Manual",
 "Kopiraj": "Copy",
 "Sačuvaj": "Save",
 "Vrati u nacrte": "Return to drafts",
 "Ručni nacrt": "Manual draft",
 "Napiši odgovor…": "Write a reply…",
 "Dodaj nacrt": "Add draft",
 "Izaberi kontakt ili unesi prvu poruku.": "Choose a contact or add your first message.",
 "Nema kontakata.": "No contacts found.",
 "Isti profil na dvije mreže vodi se odvojeno.": "Profiles on different channels are tracked separately.",
 "Izvezi kontakte": "Export contacts",
 "＋ Ručni unos": "＋ Manual entry",
 "Unesi komentar ili uvezi poruke da nastane prvi kontakt.": "Add a comment or import messages to create your first contact.",
 "Faza": "Stage",
 "Oznake odvojene zarezom": "Tags separated by commas",
 "Privatna bilješka": "Private note",
 "Prevuci karticu u drugu fazu ili klikni na nju za izmjene.": "Drag a card to another stage or click it to edit.",
 "Nema kontakata": "No contacts",
 "Zakazani nacrti": "Scheduled drafts",
 "Otkaži": "Cancel",
 "Nema nacrta na čekanju.": "No drafts scheduled.",
 "Samo ručno uneseni i uvezeni događaji. Pregledan nacrt ne potvrđuje dostavu.": "Only manual entries and imports are counted. A reviewed draft does not confirm delivery.",
 "Poruke i komentari": "Messages and comments",
 "A/B · lokalni nacrti": "A/B · local drafts",
 "Još nema varijanti za poređenje.": "No versions to compare yet.",
 "Lokalne kopije su nezavisne od Meta Business Suite pravila.": "Local rules are independent of Meta Business Suite.",
 "Izvezi pravila": "Export rules",
 "Lokalna obrada bez posrednika. Nema automatskog čitanja ili slanja.": "Processed on this device. No automatic reading or sending.",
 "Izvori": "Sources",
 "Javni chat i lokalna baza rade odvojeno. Poruke posjetilaca sa GitHub Pages ne pojavljuju se u lokalnom inboxu.": "Public chat and local storage are separate. Messages from GitHub Pages do not appear in this inbox.",
 "Javni chat ↗": "Public chat ↗",
 "Lokalno · bez slanja": "Local · no sending",
 "Prvo sačuvaj izmjene.": "Save your changes first.",
 "Uključeno samo za lokalni unos.": "Enabled for local entries only.",
 "Pauzirano.": "Paused.",
 "Istorija pravila": "Rule history",
 "Učitaj u editor": "Load in editor",
 "Učitano. Sačuvaj kao novu verziju.": "Loaded. Save as a new version.",
 "Uvoz događaja": "Import events",
 "Do 200 redova u JSON nizu. Koristi samo podatke svojih naloga. Isti sourceId za isti kontakt, mrežu, objavu i vrstu unosa obrađuje se jednom.": "Import up to 200 events as a JSON array. Use only your own account data. Each sourceId is processed once for the same contact, channel, post and event type.",
 "Uvezi lokalno": "Import locally",
 "Kopirano. Poruka nije poslata.": "Copied. No message was sent.",
 "Pritisni ⌘C": "Press ⌘C",
 "Fajl je prevelik.": "File too large.",
 "Sačuvano kao v": "Saved as v",
 " · pauzirano": " · paused",
 "Potreban je JSON niz sa sourceId za svaki red.": "Provide a JSON array with a sourceId for each event.",
 "Događaj je već unesen.": "Event already recorded.",
 "Provjeri server": "Check server",
 "Pravilo #": "Rule #",
 "Neispravni podaci.": "Invalid data.",
 "Provjeri obavezna polja i dužinu teksta.": "Check required fields and text length.",
 "Nepoznata opcija.": "Unknown option.",
 "Provjeri broj ključnih riječi ili mreža.": "Check the number of keywords or channels.",
 "Prazna riječ.": "Empty keyword.",
 "Kašnjenje mora biti 1–43200 minuta.": "Delay must be between 1 and 43,200 minutes.",
 "Mreža nije izabrana": "Channel not selected",
 "Druga vrsta događaja": "Different event type",
 "Druga objava": "Different post",
 "Izuzeta fraza": "Excluded phrase",
 "Kontakt nema traženu oznaku": "Missing required tag",
 "Nema podudaranja": "No match",
 "Uslovi ispunjeni": "Conditions met",
 "Nacrt je izmijenjen. Osvježi prikaz.": "This draft has changed. Reload the view.",
 "Bez aktivnog lokalnog pravila": "No active local rule",
 "Duplikat": "Duplicate",
 "Osvježi prikaz.": "Refresh the view.",
 "Uvezi od 1 do 200 događaja.": "Import 1 to 200 events.",
 "Nepoznata akcija.": "Unknown action.",
 "Osvježi stranicu.": "Reload the page.",
 "Maksimalno 1,5 MB.": "Maximum size is 1.5 MB.",
 "Neispravan unos.": "Invalid input.",
 "Lokalni nacrt · pregledan": "Local draft · reviewed",
 "Lokalni nacrt · sačuvan": "Local draft · saved"
}
function reasonLabel(value){
 if(!en||!value)return value
 return tr(value).replace(/^(\d+) nacrt\(a\)$/,(_,n)=>n+(n==='1'?' draft':' drafts'))
}
function logLabel(value){
 if(!en)return value
 const delim=value.lastIndexOf(' · ')
 if(delim<0)return value.replace(/^Nastavak · lokalni nacrt za kontakt #/,'Follow-up · local draft for contact #')
 if(/^Kontakt · .* · ažuriran$/.test(value))return 'Contact · '+value.slice('Kontakt · '.length,-' · ažuriran'.length)+' · updated'
 if(/^Pravilo #\d+ · /.test(value))return value.replace(/^Pravilo #/,'Rule #').replace('lokalna obrada uključena','enabled locally').replace('pauzirano','paused')
 if(value.startsWith('Nastavak · lokalni nacrt za kontakt #'))return value.replace('Nastavak · lokalni nacrt za kontakt #','Follow-up · local draft for contact #')
 if(value.startsWith('Lokalni nacrt · '))return tr(value)
 return value.slice(0,delim+3)+reasonLabel(value.slice(delim+3)).replace(/^sačuvan nacrt v/,'saved draft v')
}
function initLanguage(){
 // Only the header and sidebar are static. User text and editable values never pass through the label catalogue.
 const fixed=[]
 for(const root of document.querySelectorAll('header,aside')){
   const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   while(walk.nextNode()){
     const node=walk.currentNode,source=node.nodeValue,k=source.trim()
     if(Object.hasOwn(labels,k)&&node.parentElement.id!=='health')fixed.push(()=>{node.nodeValue=source.replace(k,tr(k))})
   }
 }
 function header(){
   locale();fixed.forEach(fn=>fn())
   document.querySelector('.extras a[href^="/resources"]').href='/resources?lang='+(en?'en':'me')
 }
 async function switchView(){
   // Preserve drafts, unsaved rule fields, filters and panel positions when changing the UI.
   const fields=()=>[...document.querySelectorAll('#view input,#view select,#view textarea,#view details')]
   const values=fields().map(n=>({value:n.value,checked:n.checked,open:n.open}))
   const scroll=document.querySelector('.thread')?.scrollTop
   const hadPreview=!!$('outcome')?.textContent
   const offline=['Check server','Provjeri server'].includes($('health').textContent)
   toggleLanguage();header()
   $('health').textContent=tr(offline?'Provjeri server':'Lokalno · bez slanja')
   await render()
   fields().forEach((n,i)=>{
     const old=values[i]
     if(!old)return
     if(n.tagName==='DETAILS')n.open=old.open
     else if(n.type==='checkbox')n.checked=old.checked
     else if(n.type!=='file')n.value=old.value
   })
   if(scroll!=null&&document.querySelector('.thread'))document.querySelector('.thread').scrollTop=scroll
   if($('editor')){
     $('canvas').innerHTML=diagram(readRule())
     if(hadPreview)await preview()
   }
 }
 header()
 $('language').onclick=()=>switchView().catch(fail)
}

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
const date=n=>new Date(n).toLocaleString(en?'en-GB':'sr-Latn',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
const chip=(s,c='')=>`<span class="pill ${c}">${esc(s)}</span>`
const btn=(a,t,c='',id='')=>`<button type="button" class="${c}" data-act="${a}" data-id="${id}">${t}</button>`
const options=(arr,v)=>Object.entries(arr).map(([k,l])=>`<option value="${esc(k)}" ${String(v)===k?'selected':''}>${esc(tr(l))}</option>`).join('')
const opts=(arr,v)=>options(Object.fromEntries(arr.map(x=>[x,x])),v)
const split=s=>s.split(',').map(v=>v.trim()).filter(Boolean)
const empty=s=>`<div class="empty">${esc(s)}</div>`
const pageTop=(t,d,a='')=>`<div class="between top"><div><h1>${esc(tr(t))}</h1><p>${esc(d)}</p></div><div class="row">${a}</div></div>`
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
const closeBtn=()=>btn('close',tr('Zatvori'),'flat')
function nav(){
 $('nav').innerHTML=pages.map(n=>btn('go',icon(n)+tr(n)+(n==='Inbox'&&pending()?`<em>${pending()}</em>`:''),n===page?'current':'',n)).join('')
 $('title').textContent=tr(page)
}
function numbers(){
 const data=[['Kontakti','Kontakti',state.people.length],['Inbox',tr('Ulazne poruke'),state.stats.reduce((n,s)=>n+s.total,0)],['Pravila',tr('Za pregled'),pending()],['Prodaja',tr('Pregledano'),state.totals.reviewed||0]]
 return `<div class="stats">${data.map(([i,k,v])=>`<div class="stat"><i class="icon">${icon(i)}</i><small>${tr(k)}</small><b>${v}</b></div>`).join('')}</div>`
}
function ruleList(full=false){
 return state.rules.map(r=>`<div class="line"><i class="icon">${icon('Pravila')}</i><div><b>${esc(r.name)}</b><small>${esc(r.words.join(' · '))} · v${r.version}${full?' · '+r.channels.length+tr(' kanala'):''}</small></div>${chip(r.enabled?tr('Lokalno'):tr('Pauza'),r.enabled?'green':'')}${btn('edit',full?tr('Uredi'):icon('arrow')+tr(' Otvori'),'flat',r.id)}</div>`).join('')
}
function channels(full=false){
 const notes=['Ručni unos komentara','Ručni unos komentara','Ručni unos poruka','Ručni pregled','Lokalna kopija javnog chata']
 return networks.map((n,i)=>`<div class="line">${net(n)}<div><b>${n}</b><small>${notes[i].split(' · ').map(tr).join(' · ')}</small></div>${i===4?`<a class="btn" href="/resources?lang=${en?'en':'me'}" target="_blank" rel="noopener">${tr('Otvori ↗')}</a>`:chip(tr('Ručni unos')) }${full?btn('input',tr('Unos'),'flat',n):''}</div>`).join('')
}
const historyPanel=()=>`<div class="card"><div class="between"><h2>${tr('Aktivnost')}</h2>${chip(tr('Lokalni dnevnik'),'blue')}</div><div class="log">${state.log.map(l=>`<div class="line"><i class="dot"></i><div>${esc(logLabel(l.body))}</div><small>${date(l.stamp)}</small></div>`).join('')}</div></div>`
function overview(){
 const suggested=state.rules.find(rule=>rule.enabled)||state.rules[0]
 const count=state.stats.reduce((n,x)=>n+x.total,0)
 const distribution=networks.map(n=>{
  const v=state.stats.find(x=>x.channel===n)?.total||0
  return `<div class="breakdown">${net(n)}<div><div class="between"><b>${n}</b><strong>${v}</strong></div><div class="track"><div style="width:${count?100*v/count:0}%"></div></div></div></div>`
 }).join('')
 return pageTop('Pregled',tr('Kontakti, poruke i nacrti na ovom računaru.'),btn('import',tr('Uvezi JSON'))+btn('input',tr('＋ Unesi poruku')))+numbers()+`<div class="grid home">
 <div class="stack">
 <div class="card spotlight"><div class="eyebrow">STUDIO &nbsp; / &nbsp; 01</div><h2>${tr('Od komentara')}<br>${tr('do nacrta.')}</h2><p>${en?'Try “':'Isprobaj „'}${esc(suggested.words[0])}${en?'” to preview the reply before sending.':'“ i pogledaj odgovor prije nego što ga pošalješ.'}</p>
 <div class="row">${btn('edit',icon('play',15)+tr(' Isprobaj pravilo'),'primary',suggested.id)}<a href="/founder-reel" class="btn" target="_blank" rel="noopener">${tr('Snimanje ↗')}</a></div></div>
 <div class="card"><div class="between"><h2>${tr('Pravila')}</h2>${btn('go',tr('Sva pravila →'),'flat','Pravila')}</div>${ruleList()}</div></div>
 <div class="stack"><div class="card"><div class="between"><h2>${tr('Poruke po kanalu')}</h2>${btn('go',tr('Detalji →'),'flat','Analitika')}</div><p class="sub">${en?'Manual entries and imports · total ':'Ručni unos i uvoz · ukupno '}${count}</p>${distribution}</div>
 <div class="card launch"><div class="eyebrow">${tr('KREIRANJE VIDEA')}</div><h2>${tr('Moje skripte')}</h2><p>${tr('Uvezi tekst, odaberi kadar i čitaj uz praćenje glasa.')}</p><a href="/founder-reel#scripts" class="btn" target="_blank" rel="noopener">${tr('Otvori editor ↗')}</a></div></div>
 </div><div class="mt">${historyPanel()}</div>`

}
function starterReply(rule){
 // Existing drafts keep their language. Switching language never edits a rule.
 const tool=['IG','Founder','SEO'][rule.id-1]
 if(!tool||rule.name!=='LeHari '+tool)return ''
 const link='https://lehari1992.github.io/lehari-chat/?lang=en&tool='+tool.toLowerCase()
 return 'Hi {{name}}, thanks for your interest! You can download LeHari '+tool+' and find setup instructions here.\n\n'+link
}
function readRule(){
 const f=new FormData($('editor'))
 return {...editor,replyB:f.get('replyB'),requiredTag:f.get('requiredTag'),after:+f.get('after'),follow:f.get('follow'),name:f.get('name'),words:split(f.get('words')),exclude:split(f.get('exclude')),channels:f.getAll('channel'),mode:f.get('mode'),trigger:f.get('trigger'),post:f.get('post')||'*',tag:f.get('tag'),once:f.has('once'),handoff:f.has('handoff'),reply:f.get('reply')}
}
function diagram(r,res){
 const blocks=[[tr('01 · Ulaz'),r.channels.join(' · ')+' / '+tr(kinds[r.trigger])],[tr('02 · Uslov'),tr(modes[r.mode])+' · '+r.words.join(tr(' ili '))],[tr('03 · Nacrt')+(r.replyB?' · '+(res?.variant||'A/B'):''),res?.matched?res.reply:r.reply],[tr('04 · Kontakt'),(r.tag?'#'+r.tag+' · ':'')+(r.handoff?tr('Preuzmi ručno'):tr('U inbox za pregled'))]]
 if(r.follow)blocks.push([tr('05 · Poslije pregleda · ')+r.after+' min',res?.follow||r.follow])
 const stop=res?.matched?blocks.length:res?.step<3?0:1
 return blocks.map(([t,d],i)=>`<div class="block ${!res?'':i<stop?'ok':i===stop?'fail':''}"><b>${t}</b><small>${esc(i===stop&&res&&!res.matched?tr(res.reason):d)}</small></div>`).join('<div class="connector"></div>')
}
const field=(label,k,v,len=80,more='')=>`<label>${label}<input name="${k}" maxlength="${len}" value="${esc(v)}" ${more}></label>`
function editorView(){
 const r=editor
 return pageTop(r.id?tr('Uredi pravilo'):tr('Novo pravilo'),tr('Čuvanje uvijek pauzira pravilo. Probni prikaz ne upisuje podatke.'),btn('go',tr('Nazad'),'', 'Pravila')+(r.id?btn('versions',tr('Verzije · ')+r.version):''))+`<div class="grid"><form id="editor" class="card stack"><div class="between"><h2>${tr('Postavke')}</h2>${chip(r.enabled?tr('Lokalna obrada'):tr('Pauzirano'),r.enabled?'green':'')}</div>
 ${field(tr('Naziv'),'name',r.name,80,'required')}<div class="row chips">${networks.map(n=>`<label><input type="checkbox" name="channel" value="${n}" ${r.channels.includes(n)?'checked':''}>${n}</label>`).join('')}</div>
 <div class="fields"><label>${tr('Događaj')}<select name="trigger">${options(kinds,r.trigger)}</select></label><label>${tr('Podudaranje')}<select name="mode">${options(modes,r.mode)}</select></label>
 ${field(tr('Fraze odvojene zarezom'),'words',r.words.join(', '),1200,'required')}${field(tr('Izuzmi fraze'),'exclude',r.exclude.join(', '),1200)}
 ${field(tr('ID objave ili * za sve'),'post',r.post,250)}${field(tr('Oznaka kontakta'),'tag',r.tag,40)}</div>
 <label>${tr('Odgovor · {{ime}}, {{mreža}}, {{objava}}')}<textarea name="reply" rows="5" maxlength="1600" required>${esc(r.reply)}</textarea></label>
 ${en&&starterReply(r)?'<div class="row">'+btn('englishReply','Use English example','flat')+'</div>':''}
 <details><summary>${tr('Napredne opcije · A/B, uslov i nastavak')}</summary><div class="stack mt">
 ${field(tr('Potrebna prethodna oznaka (opciono)'),'requiredTag',r.requiredTag,40)}
 <label>${tr('Varijanta B · prazno za jednu poruku')}<textarea name="replyB" maxlength="1600">${esc(r.replyB)}</textarea></label>
 <small>${tr('A/B dijeli kontakte približno 50/50 po mreži, ID-u kontakta i nazivu pravila. Preimenovanje mijenja raspodjelu.')}</small>
 <label>${tr('Odloženi nacrt · opciono')}<textarea name="follow" maxlength="1600">${esc(r.follow)}</textarea></label>
 ${field(tr('Minuta poslije pregleda'),'after',r.after||60,5,'type="number" min="1" max="43200" required')}
 <small>${tr('Novi odgovor kontakta, ručno preuzimanje, pauza ili izmjena pravila otkazuju čekanje. Nema automatskog slanja.')}</small></div></details>
 <div><label class="check"><input name="once" type="checkbox" ${r.once?'checked':''}>${tr('Jednom po osobi i objavi, za DM jednom po razgovoru')}</label>
 <label class="check"><input name="handoff" type="checkbox" ${r.handoff?'checked':''}>${tr('Poslije nacrta pauziraj bot za tog korisnika')}</label></div>
 <div class="between"><button class="primary">${tr('Sačuvaj nacrt')}</button>${r.id?btn('toggle',r.enabled?tr('Pauziraj obradu'):tr('Uključi samo lokalno')):''}</div><small>${tr('Lokalna obrada važi za buduće ručne unose i uvoz. Ne mijenja postavke društvenih mreža.')}</small></form>
 <div class="stack"><div class="card"><div class="between"><h2>${tr('Tok odgovora')}</h2>${chip(tr('Simulacija'),'blue')}</div><div id="canvas" class="canvas">${diagram(r)}</div>
 <div class="fields mt"><label>${tr('Mreža')}<select id="testNet">${opts(networks,r.channels[0])}</select></label><label>${tr('Ulaz')}<select id="testType">${options({comment:tr('Komentar'),dm:'DM'},r.trigger==='dm'?'dm':'comment')}</select></label></div>
 <div class="fields">${field(tr('Probni ID'),'sampleActor','preview',90,'id="sampleActor"')}${field(tr('Probne oznake'),'sampleTags','',250,'id="sampleTags"')}</div><label>${tr('Probni tekst')}<input id="testText" value="${esc(r.words[0]||'')}" maxlength="2500"></label>
 <div class="row mt">${btn('preview',icon('play',15)+tr(' Testiraj'),'primary')}<span id="outcome" role="status"></span></div><p>${tr('Probni kontakt je Ana. Test provjerava uslove pravila bez obzira na pauzu i istoriju kontakta.')}</p></div></div></div>`
}
async function preview(){
 const i=++previewSeq,r=readRule()
 const e={name:'Ana',actor:$('sampleActor').value,channel:$('testNet').value,type:$('testType').value,text:$('testText').value,post:r.post==='*'?(en?'example':'primjer'):r.post}
 const v=await api('preview',{rule:r,event:e,tags:split($('sampleTags').value)})
 if(i!==previewSeq||!$('canvas'))return
 $('canvas').innerHTML=diagram(r,v);$('outcome').innerHTML=chip(tr(v.reason),v.matched?'green':'orange')
}
function openInput(n='Instagram'){
 show(`<form id="manual" class="stack"><div class="between"><h2>${tr('Ručni unos')}</h2>${closeBtn()}</div><p>${tr('Upiši komentar ili poruku sa svog naloga. Pokreću se samo uključena lokalna pravila.')}</p>
 <div class="fields"><label>${tr('Mreža')}<select name="channel">${opts(networks,n)}</select></label><label>${tr('Ulaz')}<select name="type">${options({comment:tr('Komentar'),dm:'DM'},'comment')}</select></label>
 ${field(tr('Ime'),'name','',90,'required')}${field(tr('ID ili jedinstveni @profil'),'actor','',180,'required')}${field(tr('Objava (obavezno za komentar)'),'post','',250)}${field(tr('ID događaja (opciono)'),'sourceId','',180)}</div>
 <label>${tr('Tekst')}<textarea name="text" maxlength="2500" required></textarea></label>
 <button class="primary">${tr('Obradi na Macu')}</button><small class="error" role="alert"></small></form>`)
}
function inbox(){
 const p=byId(selected)
 return pageTop('Inbox',tr('Lokalni razgovori i nacrti. Pošalji ručno iz odgovarajuće aplikacije.'),btn('import',tr('Uvezi JSON'))+btn('input',tr('＋ Unos'),'primary'))+
 `<div class="split"><div class="card contacts"><input aria-label="${tr('Pretraži')}" id="search" placeholder="${tr('Ime, mreža, oznaka…')}" value="${esc(filter)}"><div id="people">${entries()}</div></div>
 <div class="card">${p&&thread?`<div class="between"><div class="identity">${net(p.channel)}<div><h2>${esc(p.name)}</h2><small class="wrap">${esc(p.actor)} · ${p.channel}</small></div></div>${btn('human',p.human?tr('Vrati lokalnim pravilima'):tr('Preuzmi ručno'),'',p.id)}</div>
 <div class="row">${chip(p.human?tr('Ručna obrada'):tr('Prati lokalna pravila'),p.human?'orange':'blue')}${p.tags.map(t=>chip(t)).join('')}${btn('profile',tr('Kontakt'),'flat',p.id)}</div>
 <div class="thread mt">${[...thread.events.map(e=>({...e,incoming:true})),...thread.drafts].sort((a,b)=>a.stamp-b.stamp).map(x=>x.incoming?
 `<div class="bubble"><small>${esc(x.kind==='dm'?'DM':tr('Komentar · ')+x.post)} · ${date(x.stamp)}</small><div>${esc(x.body)}</div></div>`:
 `<div class="draft"><div class="between">${chip(x.status==='pending'?tr('Nacrt'):tr('Pregledano'),x.status==='pending'?'orange':'green')}<small>${x.flow?'#'+x.flow+' · v'+x.version+(x.variant?' · '+x.variant:''):tr('Ručno')} · ${date(x.stamp)}</small></div><textarea aria-label="${tr('Nacrt')} ${x.id}" id="d${x.id}" rows="4" maxlength="3000">${esc(x.body)}</textarea><div class="row">${btn('copy',tr('Kopiraj'),'',x.id)}${btn('store',tr('Sačuvaj'),'',x.id)}${btn('review',x.status==='pending'?tr('Pregledano'):tr('Vrati u nacrte'),'flat',x.id)}</div></div>`).join('')}</div>
 <form id="reply" class="mt"><label>${tr('Ručni nacrt')}<textarea name="body" required maxlength="3000" placeholder="${tr('Napiši odgovor…')}"></textarea></label><button class="primary">${tr('Dodaj nacrt')}</button></form>`:empty(tr('Izaberi kontakt ili unesi prvu poruku.'))}</div></div>`
}
function entries(){
 return state.people.filter(p=>[p.name,p.actor,p.channel,...p.tags].join(' ').toLowerCase().includes(filter.toLowerCase())).map(p=>btn('thread',`<i class="avatar">${initial(p.name)}</i><div><b>${esc(p.name)}</b><small>${esc(p.channel+' · '+p.actor)}</small></div>${pending(p.id)?chip(pending(p.id),'blue'):''}`,'entry '+(p.id===selected?'chosen':''),p.id)).join('')||empty(tr('Nema kontakata.'))
}
function contacts(){
 return pageTop('Kontakti',tr('Isti profil na dvije mreže vodi se odvojeno.'),btn('export',tr('Izvezi kontakte'))+btn('input',tr('＋ Ručni unos')))+`<div class="card">${state.people.map(p=>`<div class="line"><i class="avatar">${initial(p.name)}</i><div><b>${esc(p.name)}</b><small>${esc(p.channel+' · '+p.actor)}</small></div><div class="row">${p.tags.map(t=>chip(t)).join('')}</div>${chip(tr(p.stage),'blue')}${btn('thread','Inbox','flat',p.id)}${btn('profile',tr('Uredi'),'',p.id)}</div>`).join('')||empty(tr('Unesi komentar ili uvezi poruke da nastane prvi kontakt.'))}</div>`
}
function profile(id){
 const p=byId(id)
 show(`<form class="stack" id="contact" data-id="${id}"><div class="between"><h2>${esc(p.name)}</h2>${closeBtn()}</div><small>${esc(p.channel+' · '+p.actor)}</small>
 <label>${tr('Faza')}<select name="stage">${opts(stages,p.stage)}</select></label>${field(tr('Oznake odvojene zarezom'),'tags',p.tags.join(', '),8100)}
 <label>${tr('Privatna bilješka')}<textarea rows="4" name="note" maxlength="2000">${esc(p.note)}</textarea></label><button class="primary">${tr('Sačuvaj')}</button><small class="error"></small></form>`)
}
function board(){
 return pageTop('Prodaja',tr('Prevuci karticu u drugu fazu ili klikni na nju za izmjene.'))+`<div class="board">${stages.map(s=>{
 const ps=state.people.filter(p=>p.stage===s)
 return `<div class="column" data-stage="${s}"><div class="between"><h3>${tr(s)}</h3>${chip(ps.length,'blue')}</div>${ps.map(p=>`<button class="entry" draggable="true" data-act="profile" data-id="${p.id}"><b>${esc(p.name)}</b><small>${p.channel}</small><div class="row mt">${p.tags.map(t=>chip(t)).join('')}</div></button>`).join('')||empty(tr('Nema kontakata'))}</div>`}).join('')}</div>`
}
function followups(){return `<div class="card mt"><h2>${tr('Zakazani nacrti')}</h2>${state.queue.map(q=>`<div class="line"><div>${esc(byId(q.person)?.name)} · ${date(q.due)}<small>${esc(q.body)}</small></div>${btn('cancel',tr('Otkaži'),'',q.parent)}</div>`).join('')||empty(tr('Nema nacrta na čekanju.'))}</div>`}
function analytics(){
 const max=Math.max(1,...state.stats.map(s=>s.total))
 return pageTop('Analitika',tr('Samo ručno uneseni i uvezeni događaji. Pregledan nacrt ne potvrđuje dostavu.'))+numbers()+`<div class="grid"><div class="card"><h2>${tr('Poruke i komentari')}</h2>${networks.map(n=>{const t=state.stats.find(s=>s.channel===n)?.total||0;return `<div class="line">${net(n)}<div><div class="between">${n}<b>${t}</b></div><div class="bar"><span style="width:${100*t/max}%"></span></div></div></div>`}).join('')}</div>${historyPanel()}</div>${followups()}<div class="card mt"><h2>${tr('A/B · lokalni nacrti')}</h2>${state.ab.map(b=>`<div class="line"><div>${tr('Pravilo #')}${b.flow} · v${b.version} · ${b.variant}</div><b>${tr('Pregledano')} ${b.reviewed} / ${b.n}</b></div>`).join('')||empty(tr('Još nema varijanti za poređenje.'))}</div>`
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
 const templates={Pregled:overview,Pravila:()=>editor?editorView():pageTop('Pravila',tr('Lokalne kopije su nezavisne od Meta Business Suite pravila.'),btn('rulesOut',tr('Izvezi pravila')))+'<div class="card">'+ruleList(true)+'</div>',
 Inbox:inbox,Kontakti:contacts,Prodaja:board,Analitika:analytics,Kanali:()=>pageTop('Kanali',tr('Lokalna obrada bez posrednika. Nema automatskog čitanja ili slanja.'))+`<div class="card"><h2>${tr('Izvori')}</h2>${channels(true)}</div><div class="card mt"><h2>LeHari Chat</h2><p>${tr('Javni chat i lokalna baza rade odvojeno. Poruke posjetilaca sa GitHub Pages ne pojavljuju se u lokalnom inboxu.')}</p><a class="btn mt" href="https://lehari1992.github.io/lehari-chat/?lang=${en?'en':'me'}" target="_blank" rel="noopener noreferrer">${tr('Javni chat ↗')}</a></div>`}
 $('view').innerHTML=templates[page]()
 for(const a of document.querySelectorAll('a[href^="/founder-reel"]')){
   const link=new URL(a.href)
   link.searchParams.set('lang',en?'en':'me')
   a.href=link.pathname+link.search+link.hash
 }
 const list=document.querySelector('.thread');if(list)list.scrollTop=list.scrollHeight
}
async function refresh(){state=await api('state');$('health').textContent=tr('Lokalno · bez slanja');await render()}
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
  editor=r?structuredClone(r):{name:'',channels:networks,mode:'containsWholeWord',trigger:'both',post:'*',words:[],exclude:en?['stop','unsubscribe']:['stop','odjava'],tag:'',reply:'',once:true,handoff:false}
  page='Pravila';await render();window.scrollTo(0,0);return
 case 'englishReply':{
   const target=$('editor').elements.reply,example=starterReply(editor)
   if(example&&(!target.value||confirm('Replace the reply in this editor with the English example? Your saved rule stays unchanged until you save.'))){
      target.value=example;target.dispatchEvent(new Event('input',{bubbles:true}))
   }
   return
 }
 case 'preview':return preview()
 case 'toggle':{
   const form=readRule()
   if(JSON.stringify(form)!==JSON.stringify(editor))throw Error(tr('Prvo sačuvaj izmjene.'))
   await api('toggle',{id:editor.id,version:editor.version,enabled:!editor.enabled})
   editor.enabled=!editor.enabled;await refresh();notify(editor.enabled?tr('Uključeno samo za lokalni unos.'):tr('Pauzirano.'));return
 }
 case 'versions':{
   const versions=await api('versions',{id:editor.id})
   show(`<div class="between"><h2>${tr('Istorija pravila')}</h2>${closeBtn()}</div>${versions.map(v=>`<div class="line"><div><b>v${v.version} · ${esc(v.name)}</b><small>${date(v.stamp)} · ${esc(v.words.join(', '))}</small></div>${btn('restore',tr('Učitaj u editor'),'',v.version)}</div>`).join('')}`);return
 }
 case 'restore':{
   const {stamp,version,...saved}=(await api('versions',{id:editor.id})).find(v=>v.version===id)
   editor={...editor,replyB:'',after:60,follow:'',requiredTag:'',...saved};$('modal').close();await render();notify(tr('Učitano. Sačuvaj kao novu verziju.'));return
 }
 case 'input':return openInput(raw||'Instagram')
 case 'import':return show(`<form id="batch" class="stack"><div class="between"><h2>${tr('Uvoz događaja')}</h2>${closeBtn()}</div><p>${tr('Do 200 redova u JSON nizu. Koristi samo podatke svojih naloga. Isti sourceId za isti kontakt, mrežu, objavu i vrstu unosa obrađuje se jednom.')}</p><input type="file" id="file" accept=".json"><textarea rows="9" required name="rows" aria-label="JSON" placeholder='[{"sourceId":"1","channel":"Instagram","actor":"123","name":"Ana","post":"42","type":"comment","text":"LEHARI IG"}]'></textarea><button class="primary">${tr('Uvezi lokalno')}</button><small class="error"></small></form>`)
 case 'thread':selected=id;return go('Inbox')
 case 'profile':return profile(id)
 case 'human':await api('person',{id,human:!byId(id).human});return refresh()
 case 'copy':try{await navigator.clipboard.writeText($('d'+id).value);notify(tr('Kopirano. Poruka nije poslata.'))}catch{$('d'+id).select();notify(tr('Pritisni ⌘C'))}return
 case 'review':case 'store':{
   let status=thread.drafts.find(x=>x.id===id).status
   if(a==='review')status=status==='pending'?'reviewed':'pending'
   await api('draft',{id,status,body:$('d'+id).value});return refresh()
 }
 case 'cancel':await api('cancel',{id});return refresh()
 case 'export':return download(en?'LeHari-contacts':'LeHari-kontakti',state.people)
 case 'rulesOut':return download(en?'LeHari-rules':'LeHari-pravila',state.rules)
 }
}
function fail(e){
 if($('modal').open&&document.querySelector('.error'))document.querySelector('.error').textContent=tr(e.message)
 else notify(tr(e.message))
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)perform(b.dataset.act,Number(b.dataset.id),b.dataset.id).catch(fail)})
document.addEventListener('input',e=>{
 if(e.target.id==='search'){filter=e.target.value;$('people').innerHTML=entries()}
 if($('editor')&&e.target.closest('#view')){previewSeq++;$('canvas').innerHTML=diagram(readRule());$('outcome').textContent=''}
})
document.addEventListener('change',async e=>{if(e.target.id==='file'&&e.target.files.length){const f=e.target.files[0];if(f.size>1500000)return fail(Error(tr('Fajl je prevelik.')));$('batch').elements.rows.value=await f.text()}})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 try{
 const a=Object.fromEntries(new FormData(e.target))
 if(e.target.id==='editor'){
   const saved=await api('save',readRule());state=await api('state');editor=state.rules.find(x=>x.id===saved.id);await render();notify(tr('Sačuvano kao v')+saved.version+tr(' · pauzirano'));return
 }
 if(e.target.id==='manual'||e.target.id==='batch'){
   const events=a.rows?JSON.parse(a.rows):[a]
   if(!Array.isArray(events)||a.rows&&events.some(x=>!x.sourceId?.trim()))throw Error(tr('Potreban je JSON niz sa sourceId za svaki red.'))
   const results=await api('import',{events})
   const last=results.filter(r=>r.person).pop()
   if(last)selected=last.person
   page='Inbox';editor=null;filter=''
   notify(a.rows?`${en?'Imported':'Uvezeno'} · ${results.filter(r=>!r.duplicate).length} · ${en?'duplicates':'duplikata'} ${results.filter(r=>r.duplicate).length} · ${en?'drafts':'nacrta'} ${results.reduce((n,r)=>n+r.count,0)}`:reasonLabel(last?.reason)||tr('Događaj je već unesen.'))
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
initLanguage()
const events=new EventSource('/updates')
events.onmessage=()=>{if(!editor&&!$('modal').open&&['Pregled','Analitika','Pravila','Kontakti'].includes(page))refresh().catch(fail)}
events.onerror=()=>{$('health').textContent=tr('Provjeri server')}
events.onopen=()=>{$('health').textContent=tr('Lokalno · bez slanja')}
refresh().catch(fail)
