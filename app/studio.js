'use strict'
const $=s=>document.querySelector(s),root=$('main'),nav=$('nav'),sheet=$('dialog')
const app='https://lehari1992.github.io/lehari-chat/',downloads='https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/'
const params=new URLSearchParams(location.search),storage='lehari.chat.pocket.v1'
const android=window.LeHariNative,ios=window.webkit?.messageHandlers?.lehari,native=!!(android||ios)
let tab=params.get('tab')||'chat',timer,installer,pauseReader=()=>{},state={}
try{state=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{}
let lang=params.get('lang')||state.lang||(/^(sr|bs|hr|me|cnr)\b/i.test(navigator.language)?'me':'en')
const t=(me,en)=>lang==='me'?me:en
for(const k of ['drafts','scripts','rules','history'])if(!Array.isArray(state[k]))state[k]=[]
function toast(s){clearTimeout(timer);$('aside').textContent=s;timer=setTimeout(()=>$('aside').textContent='',3200)}
function save(){
 try{state.lang=lang;localStorage.setItem(storage,JSON.stringify(state));return true}
 catch{toast(t('Nema mjesta. Podaci su samo u ovoj sesiji.','Storage unavailable. Data is in this session only.'));return false}
}
const paths={
 chat:'M4 4h16v13H9l-5 4V4Zm4 5h8m-8 4h4',drafts:'M4 5h16l2 10v5H2v-5L4 5Zm-2 9h6l1 3h6l1-3h6M8 9h8',
 scripts:'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 8h8m-8 4h8m-8 4h5',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M3 12h1m4 0h13M8 4h4v4H8zM4 10h4v4H4zm9 6h4v4h-4z',
 IG:'M4 4h16v16H4zM4 9h16M8 4l3 5m3-5 3 5m-7 3 5 2.5-5 2.5Z',
 Founder:'M3 20h18M5 16v-3m6 3V9m6 7V6M4 8l5-5 3 2 6-3',
 SEO:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 send:'M12 20V4M5 11l7-7 7 7'
}
function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;parent.append(n);return n
}
const row=(p,c='row')=>el(p,'div','',c),btn=(p,s,f,c)=>{const b=el(p,'button',s,c);b.type='button';b.onclick=f;return b}
function svg(p,id){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),d=document.createElementNS(ns,'path')
 s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');d.setAttribute('d',paths[id]);s.append(d);p.prepend(s)
}
function link(p,text,url,c='soft'){const a=el(p,'a',text,url&&c);a.href=url;a.target=native?'_self':'_blank';a.rel='noopener noreferrer';return a}
function field(p,label,value='',multi=false){
 const l=el(p,'label',label),a=el(l,multi?'textarea':'input');a.value=value;a.maxLength=multi?40000:120;return a
}
function modal(title){
 if(sheet.open)sheet.close()
 sheet.className='';sheet.replaceChildren()
 const bar=row(sheet,'top');el(bar,'h2',title);btn(bar,'×',()=>sheet.close(),'soft').setAttribute('aria-label',t('Zatvori','Close'))
 sheet.showModal()
}
function nativeAction(kind,text){if(ios)ios.postMessage({kind,text});else android.dispatch(kind,text)}
async function copy(text){
 try{if(native)nativeAction('copy',text);else await navigator.clipboard.writeText(text)
 toast(t('Kopirano','Copied'))}catch{modal(t('Kopiraj tekst','Copy text'));field(sheet,'',text,true).select()}
}
async function share(text){
 try{if(native)nativeAction('share',text);else if(navigator.share)await navigator.share({text});else await copy(text)}
 catch(err){if(err.name!=='AbortError')await copy(text)}
}
function actions(p,text){
 const r=row(p,'toolbar');btn(r,t('Kopiraj','Copy'),()=>copy(text),'soft')
 btn(r,t('Podijeli','Share'),()=>share(text),'soft')
 btn(r,'AI ↗',()=>ai(text),'soft')
}
function ai(text){
 modal(t('Doradi uz asistenta','Refine with an assistant'))
 el(sheet,'p',t('Pregledaj tekst i ukloni lične podatke. Kopiraj pa zalijepi u razgovor po izboru.','Review the text and remove personal details. Copy it, then paste in the chat you choose.'))
 const input=field(sheet,t('Upit','Prompt'),t('Doradi ovaj tekst da zvuči prirodno i jasno. Zadrži sve činjenice i linkove.\n\n','Make this sound natural and clear. Keep all facts and links intact.\n\n')+text,true)
 btn(sheet,t('Kopiraj upit','Copy prompt'),async e=>{const b=e.currentTarget;await copy(input.value);b.textContent=t('Kopirano ✓','Copied ✓')},'main')
 link(sheet,'ChatGPT ↗','https://chatgpt.com/');link(sheet,'Claude ↗','https://claude.ai/new')
}
const tools=['IG','Founder','SEO']
const normalize=s=>' '+s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '
function reply(s){
 const clean=normalize(s)
 if(['stop','odjava','unsubscribe','nemoj slati','ne šalji','ne salji','do not send'].some(k=>clean.includes(normalize(k))))return {stop:true}
 const r=state.rules.find(k=>clean.includes(normalize(k.word)))
 if(r)return {text:r.body,name:r.word}
 const name=tools.find(k=>clean.includes(normalize(k)))||(['reel','instagram'].some(k=>clean.includes(normalize(k)))?'IG':null)
 if(!name)return {}
 const url=app+'?lang='+lang+'&tool='+name.toLowerCase()
 return {name,url,text:t('Hvala na interesovanju! Ovdje možeš preuzeti LeHari ','Thanks for your interest! Get LeHari ')+name+t(' i vidjeti kako se koristi.',' and see how to use it.')+'\n\n'+url}
}
function answer(parent,s){
 el(parent,'div',s,'mine')
 const item=reply(s),b=row(parent,'bubble')
 if(item.stop)return el(b,'p',t('Prepoznata odjava. Nema nacrta.','Opt-out detected. No draft created.'))
 if(!item.text){
  el(b,'p',t('Prepoznajem IG, Founder, SEO i tvoje ključne riječi. Za ostalo mogu pripremiti upit za asistenta.','I match IG, Founder, SEO and your own keywords. For anything else, prepare a prompt for an assistant.'))
  btn(b,t('Pripremi upit','Prepare prompt'),()=>ai(s),'soft');return
 }
 el(b,'h3',item.name)
 el(b,'p',item.text.split(item.url?'\n\n':'\0')[0])
 if(item.url)link(b,t('Otvori alat i uputstvo ↗','Get the tool and guide ↗'),item.url,'main')
 actions(b,item.text)
 btn(b,t('Sačuvaj kao nacrt','Save as draft'),()=>addDraft(s,item.text),'soft')
}
function chat(){
 const hero=row(root,'hero');const img=el(hero,'img');img.src='hero.jpg';img.alt=''
 el(hero,'div',t('NA UREĐAJU','ON DEVICE'),'kicker')
 el(hero,'h1',t('Šta danas\npravimo?','What will\nyou create?'))
 const top=row(root,'top');el(top,'h3',t('Brzi početak','Quick start'))
 if(state.history.length)btn(top,t('Očisti chat','Clear chat'),()=>{if(confirm(t('Obriši istoriju ovog chata?','Clear this chat?'))){state.history=[];save();render()}},'ghost')
 else el(top,'small',t('3 alata','3 tools'))
 const grid=row(root,'grid')
 const feed=el(root,'div');feed.setAttribute('aria-live','polite')
 const form=el(root,'form','','compose'),input=el(form,'textarea')
 input.rows=1;input.maxLength=2000;input.placeholder=t('Upiši riječ ili zalijepi komentar…','Type a keyword or paste a comment…')
 input.setAttribute('aria-label',input.placeholder);input.value=state.input||''
 input.oninput=()=>{input.style.height='auto';input.style.height=input.scrollHeight+'px';state.input=input.value;save()}
 const send=el(form,'button','','main');svg(send,'send');send.setAttribute('aria-label',t('Pošalji','Send'))
 el(root,'small',t('Odgovori po ključnim riječima. Bez slanja na mreže.','Keyword replies. Nothing is sent to social accounts.'),'hint')
 const submit=s=>{if(!s.trim())return;state.history.push(s.trim());state.history=state.history.slice(-20);state.input='';save();render();requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}
 form.onsubmit=e=>{e.preventDefault();submit(input.value)}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit(input.value)}}
 tools.forEach((name,i)=>{const b=btn(grid,'',()=>submit(name));svg(el(b,'span'),name);el(b,'b',name);el(b,'small',[t('Plan za Reel','Plan a Reel'),t('Provjeri ideju','Test an idea'),t('Poboljšaj sajt','Grow a site')][i])})
 for(const s of state.history)answer(feed,s)
 if(!state.history.length){
  const card=row(root,'card');el(card,'h3',t('Imaš video za snimanje?','Ready to record?'))
  el(card,'small',t('Unesi skriptu i čitaj je svojim tempom.','Paste your script and read at your own pace.'))
  btn(card,t('Otvori teleprompter →','Open teleprompter →'),()=>go('scripts'))
 }
}
function addDraft(s,body){
 state.drafts.unshift({s,body,done:false});if(save())toast(t('Dodato u nacrte','Added to drafts'));go('drafts')
}
function remove(list,index){if(confirm(t('Obriši ovaj unos?','Delete this item?'))){list.splice(index,1);save();render()}}
function rule(index){
 const existing=state.rules[index]
 modal(t('Pravilo za nacrt','Draft rule'))
 const word=field(sheet,t('Ključna riječ ili izraz','Keyword or phrase'),existing?.word||''),body=field(sheet,t('Odgovor','Reply'),existing?.body||'',true)
 const error=el(sheet,'p')
 btn(sheet,t('Sačuvaj pravilo','Save rule'),()=>{
  const k=normalize(word.value)
  if(!k.trim()||!body.value.trim()||state.rules.some((r,i)=>index!==i&&normalize(r.word)===k)){error.textContent=t('Upiši jedinstvenu riječ i odgovor.','Enter a unique keyword and reply.');return}
  const next={word:word.value.trim(),body:body.value.trim()}
  if(existing)state.rules[index]=next;else state.rules.unshift(next)
  save();sheet.close();render()
 },'main')
}
function drafts(){
 el(root,'h1',t('Nacrti','Drafts'))
 const box=row(root,'card');el(box,'h3',t('Od komentara do odgovora','Turn a comment into a reply'))
 const text=field(box,t('Komentar','Comment'),state.comment||'',true);text.placeholder=t('Može Founder?','Can I get Founder?')
 text.oninput=()=>{state.comment=text.value;save()}
 btn(box,t('Pripremi odgovor','Draft a reply'),()=>{
  const s=text.value.trim(),r=reply(s)
  if(!s||r.stop)return toast(r.stop?t('Odjava. Nema nacrta.','Opt-out. No draft.'):t('Unesi komentar.','Enter a comment.'))
  state.comment='';addDraft(s,r.text||'')
 },'main')
 const bar=row(root,'top');el(bar,'h3',t('Moja pravila','My rules'));btn(bar,t('＋ Dodaj','＋ Add'),()=>rule(-1),'soft')
 el(root,'small',t('Ugrađeno • IG, Founder, SEO. Tvoja pravila imaju prednost.','Built in • IG, Founder, SEO. Your rules have priority.'))
 state.rules.forEach((r,i)=>{const b=row(root,'card');el(b,'h3',r.word);el(b,'p',r.body);const bar=row(b);btn(bar,t('Uredi','Edit'),()=>rule(i));btn(bar,t('Obriši','Delete'),()=>remove(state.rules,i))})
 el(row(root,'top'),'h3',t('Za pregled','For review')+' · '+state.drafts.filter(d=>!d.done).length)
 state.drafts.forEach((d,i)=>{
  const c=row(root,'card');el(c,'p',d.s)
  const body=field(c,t('Nacrt odgovora','Draft reply'),d.body,true)
  body.oninput=()=>{d.body=body.value;d.done=false;check.textContent=t('Pregledano?','Reviewed?');save()}
  const a=row(c,'toolbar')
  btn(a,t('Kopiraj','Copy'),()=>copy(d.body));btn(a,t('Podijeli','Share'),()=>share(d.body))
  btn(a,'AI ↗',()=>ai(d.body||d.s))
  const r=row(c),check=btn(r,d.done?t('✓ Pregledano','✓ Reviewed'):t('Označi pregledano','Mark reviewed'),()=>{d.done=!d.done;save();render()})
  btn(r,t('Obriši','Delete'),()=>remove(state.drafts,i))
 })
}
function scripts(){
 el(root,'h1',t('Moje skripte','My scripts'))
 const box=row(root,'card'),area=field(box,t('Tekst za snimanje','Recording script'),state.editor||'',true);area.rows=6
 area.placeholder=t('Zalijepi skriptu ili napiši prvu rečenicu…','Paste a script or write your first line…')
 const count=el(box,'small')
 const calc=()=>{const n=area.value.trim().split(/\s+/).filter(Boolean).length;count.textContent=n+t(' riječi',' words')+'  ·  ~'+Math.ceil(n*60/(state.wpm||140))+' s'}
 area.oninput=()=>{state.editor=area.value;calc();save()};calc()
 const buttons=row(box)
 function ok(){if(!area.value.trim()){area.focus();return false}return true}
 btn(buttons,t('Sačuvaj','Save'),()=>{if(!ok())return;state.scripts=[area.value,...state.scripts.filter(s=>s!==area.value)];if(save())toast(t('Sačuvano','Saved'));render()})
 btn(buttons,t('▶ Čitaj','▶ Read'),()=>{if(ok())reader(area.value)},'main')
 const more=row(box,'toolbar')
 if(ios)btn(more,t('Uvezi TXT','Import TXT'),()=>nativeAction('import',''))
 btn(more,t('Nova','New'),()=>{if(!area.value||state.scripts.includes(area.value)||confirm(t('Odbaci nesačuvane izmjene?','Discard unsaved changes?'))){state.editor='';save();render()}})
 btn(more,t('Podijeli','Share'),()=>{if(ok())share(area.value)})
 btn(more,'AI ↗',()=>{if(ok())ai(area.value)})
 el(row(root,'top'),'h3',t('Sačuvane skripte','Saved scripts')+' · '+state.scripts.length)
 state.scripts.forEach((s,i)=>{
  const c=row(root,'card');el(c,'p',s.slice(0,125)+(s.length>125?'…':''))
  const r=row(c);btn(r,t('Otvori','Open'),()=>{if(!area.value||state.scripts.includes(area.value)||confirm(t('Odbaci izmjene?','Discard changes?'))){state.editor=s;save();render();window.scrollTo(0,0)}})
  btn(r,t('Čitaj','Read'),()=>reader(s));btn(r,t('Obriši','Delete'),()=>remove(state.scripts,i))
 })
}
function reader(s){
 modal(t('Teleprompter','Teleprompter'));sheet.className='reader'
 const v=row(sheet,'viewport'),p=el(v,'div',s,'paper'),bar=row(sheet),speed=el(bar,'input')
 speed.type='range';speed.min=60;speed.max=260;speed.step=5;speed.value=state.wpm||140;speed.setAttribute('aria-label','WPM')
 const label=el(bar,'output'),n=s.trim().split(/\s+/).length
 speed.oninput=()=>{state.wpm=Number(speed.value);label.textContent=speed.value+' WPM';save()};speed.oninput()
 let frame,prev,pos=0,playing=false,wake
 const size=()=>{p.style.paddingTop=v.clientHeight*.35+'px';p.style.paddingBottom=v.clientHeight*.65+'px'}
 size();const obs=new ResizeObserver(size);obs.observe(v)
 const controls=row(sheet)
 const pause=()=>{if(native)nativeAction('awake','off');playing=false;play.textContent=t('▶ Počni','▶ Start');cancelAnimationFrame(frame);wake?.release?.();wake=null}
 function tick(time){
  if(!playing)return
  const max=v.scrollHeight-v.clientHeight
  pos+=Math.min(80,time-prev)*max*Number(speed.value)/(60000*n)
  v.scrollTop=pos;prev=time
  if(pos>=max)pause();else frame=requestAnimationFrame(tick)
 }
 const play=btn(controls,t('▶ Počni','▶ Start'),async()=>{
  if(playing)return pause()
  if(v.scrollTop>=v.scrollHeight-v.clientHeight-1)v.scrollTop=0
  pos=v.scrollTop;prev=performance.now();playing=true;if(native)nativeAction('awake','on');play.textContent=t('Ⅱ Pauza','Ⅱ Pause');frame=requestAnimationFrame(tick)
  try{wake=await navigator.wakeLock.request('screen');if(!playing)wake.release()}catch{}
 },'main')
 btn(controls,t('↺ Početak','↺ Reset'),()=>{pause();v.scrollTop=0})
 v.onpointerdown=pause;v.onwheel=pause;pauseReader=pause
 sheet.onclose=()=>{obs.disconnect();pause();pauseReader=()=>{};sheet.className='';sheet.onclose=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseReader()})
function installs(){
 modal(t('Instaliraj LeHari Chat','Install LeHari Chat'))
 if(!native){
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)el(sheet,'p',t('Aplikacija je već otvorena sa početnog ekrana.','Already running as a home screen app.'))
 else{
 if(installer)btn(sheet,t('Instaliraj na ovom uređaju','Install on this device'),async()=>{const event=installer;installer=null;await event.prompt();await event.userChoice;sheet.close()},'main')
 el(sheet,'p',t('iPhone · Otvori u Safariju, izaberi Dijeli pa Dodaj na početni ekran. Uključi opciju otvaranja kao web aplikacije.','iPhone · In Safari choose Share, then Add to Home Screen. Enable Open as Web App.'))
 el(sheet,'p',t('Android · U Chrome meniju ⋮ izaberi Dodaj na početni ekran pa Instaliraj.','Android · In Chrome choose ⋮, Add to Home screen, then Install.'))
 }
 }
 el(sheet,'h3',t('Aplikacija za računar','Desktop app'))
 el(sheet,'p',t('Raspakuj ZIP i otvori LeHari Chat. Prvi put može trebati internet za Node.js. Ovo su probna izdanja bez verifikovanog izdavača.','Extract the ZIP and open LeHari Chat. First launch may need internet for Node.js. These are preview builds without a verified publisher.'))
 for(const os of ['Mac','Windows'])link(sheet,os+'  ↓',downloads+'LeHari-Chat-'+os+'.zip')
 link(sheet,t('Uputstvo za instalaciju ↗','Setup instructions ↗'),'https://github.com/lehari1992/lehari-chat#studio')
}
function settings(){
 el(root,'h1',t('Podešavanja','Settings'))
 const box=row(root,'card')
 el(box,'h3','LeHari Chat  •  2.3')
 el(box,'p',t('Chat koristi ključne riječi. Nacrti, istorija i skripte čuvaju se u ovoj aplikaciji na ovom uređaju. Brisanje podataka aplikacije ili pregledača može ih ukloniti.','Chat uses keywords. Drafts, history and scripts live in this app on this device. Clearing app or browser data may delete them.'))
 el(box,'p',t('Nema automatske sinhronizacije s računarom ili društvenim mrežama. Podijeli pojedinačnu skriptu ili nacrt kad želiš.','There is no automatic sync with your computer or social accounts. Share an individual script or draft when you choose.'))
 btn(box,t('Promijeni jezik • English','Language • Crnogorski'),toggle)
 btn(box,t('Instalacija i preuzimanja','Install and download'),installs,'main')
 const cloud=row(root,'card');el(cloud,'h3',t('Asistenti','Assistants'))
 el(cloud,'p',t('Kopiraj odabrani tekst preko dugmeta AI i zalijepi ga u ChatGPT ili Claude. Codex i Claude Code možeš podesiti u desktop Studiju.','Use the AI button to copy selected text into ChatGPT or Claude. Set up Codex or Claude Code in desktop Studio.'))
 link(cloud,'LeHari Chat  ·  Skill ZIP ↓',downloads+'LeHari-Chat-Skill.zip')
 const privacy=row(root,'card')
 link(privacy,t('Privatnost i podrška','Privacy and support'),app+'app/privacy.html')
 btn(privacy,t('Obriši podatke sa ovog uređaja','Clear data on this device'),()=>{
 if(confirm(t('Trajno obriši sve lokalne skripte, nacrte, pravila i chat?','Permanently delete all local scripts, drafts, rules and chat?'))){
 try{localStorage.removeItem(storage)}catch{}
 state={scripts:[],drafts:[],rules:[],history:[]};go('chat')
 }
 })
}
function go(id){tab=id;render();window.scrollTo(0,0)}
function toggle(){lang=lang==='en'?'me':'en';save();try{history.replaceState(null,'',location.pathname)}catch{}render()}
function render(){
 document.documentElement.lang=t('sr-Latn','en')
 $('#lang').textContent=t('EN','ME');$('#lang').onclick=toggle
 $('#install').textContent=native?t('Studio','Studio'):t('Instaliraj','Install')
 $('#install').className='ink';$('#install').onclick=installs
 root.replaceChildren();nav.replaceChildren()
 const views={chat,drafts,scripts,settings}
 if(!Object.hasOwn(views,tab))tab='chat'
 Object.keys(views).forEach((k,i)=>{
 const b=btn(nav,['Chat',t('Nacrti','Drafts'),t('Skripte','Scripts'),t('Postavke','Settings')][i],()=>go(k));svg(b,k)
 if(k===tab)b.setAttribute('aria-current','page')
 })
 views[tab]()
}
window.receiveLeHariText=text=>{
 if(typeof text!=='string'||!text.trim())return
 if(sheet.open)sheet.close()
 const s=text.slice(0,40000)
 if(!state.scripts.includes(s))state.scripts.unshift(s)
 if(!state.editor||state.scripts.includes(state.editor))state.editor=s
 save();go('scripts');toast(t('Dodato u skripte','Added to scripts'))
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e})
window.addEventListener('appinstalled',()=>{installer=null;toast(t('Instalirano','Installed'))})
if(!native&&'serviceWorker'in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
 const notify=()=>toast(t('Nova verzija je spremna. Zatvori i ponovo otvori aplikaciju.','Update ready. Close and reopen the app.'))
 if(reg.waiting)notify()
 reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)notify()})})
 }).catch(()=>toast(t('Za sada je potrebna veza.','Offline mode unavailable.')))
}
save();render()
