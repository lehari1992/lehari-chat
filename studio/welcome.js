const host=document.createElement('div')
document.body.append(host)
const root=host.attachShadow({mode:'open'}), dialog=document.createElement('dialog')
const style=document.createElement('style')
style.textContent='*{box-sizing:border-box}dialog{width:min(510px,94vw);max-height:92dvh;overflow:auto;border:none;border-radius:28px;padding:0 0 22px;color:#111f3b;box-shadow:0 28px 100px #09182c30;font:15px/1.45 system-ui}dialog::backdrop{background:#04153070;backdrop-filter:blur(5px)}header{padding:23px 26px 28px;background:#eff4ff;position:relative;overflow:hidden}header:before{content:"";position:absolute;width:260px;height:260px;background:repeating-radial-gradient(circle,#9cc6ff66 0 1px,transparent 2px 14px);top:-130px;right:-68px;animation:drift 8s ease-in-out infinite alternate;pointer-events:none}@keyframes drift{to{transform:translateY(60px)}}@media(prefers-reduced-motion:reduce){header:before{animation:none}}h1{letter-spacing:-1.3px;font-size:31px;margin:20px 0 6px;line-height:1.12;position:relative}section{padding:18px 26px 0}p{color:#505e78;margin:8px 0 16px}button,a{font:600 14px system-ui;text-decoration:none;cursor:pointer;display:block;border:1px solid #d8dfed;border-radius:14px;color:#1c3262;background:white;padding:13px 15px;margin:7px 0;text-align:left;width:100%}button:hover,a:hover{border-color:#3057e7;color:#1d41ce}.main{color:white!important;background:#244cfa;border-color:#244cfa;text-align:center}.plain{border:none;text-align:center;color:#485978}header button{float:right;position:relative;width:auto;margin:0 0 0 8px;padding:9px 12px}b{font-weight:800;color:#2345c9;letter-spacing:1px;font-size:12px;display:inline-block;margin-top:9px}small{font-size:13px;color:#536583;display:block;margin-top:4px;font-weight:400}img{width:156px;display:block;margin:auto}textarea{width:100%;font:inherit;min-height:115px;border-radius:14px;padding:13px;border:1px solid #c0d2f8}output{display:block;color:#1a499f}'
root.append(style,dialog)
const t=(a,b)=>document.documentElement.lang==='en'?b:a, key='lehari.welcome.23'
function add(parent,tag,label,action,cls=''){
 const el=document.createElement(tag);el.textContent=label;el.className=cls;parent.append(el)
 if(tag==='a'){el.href=action;el.target='_blank';el.rel='noopener noreferrer'}
 else if(action)el.onclick=action
 return el
}
const send=async action=>{
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Studio':document.querySelector('meta[name=studio]').content},body:JSON.stringify({op:'setup',data:{action}})})
 if(!r.ok)throw Error('Setup')
 return r.json()
}
function close(){dialog.close();try{localStorage.setItem(key,'1')}catch{}}
function page(step=0,provider=''){
 dialog.replaceChildren()
 const top=add(dialog,'header','')
 add(top,'button','×',close).setAttribute('aria-label',t('Zatvori','Close'))
 add(top,'button',t('EN','ME'),()=>{
   document.querySelector('#language').click()
   requestAnimationFrame(()=>page(step,provider))
 })
 add(top,'b','LEHARI   /   STUDIO  2.3')
 const titles=[t('Kako želiš da počneš?','Where shall we start?'),t('Odaberi asistenta','Pick an assistant'),provider,t('Studio u džepu','Studio in your pocket'),t('Tvoja instalacija','Your installation')]
 add(top,'h1',titles[step])
 const box=add(dialog,'section','')
 const btn=(label,fn,cls)=>add(box,'button',label,fn,cls)
 const item=(s,d,fn)=>add(btn(s,fn),'small',d)
 const note=s=>add(box,'p',s)
 const link=(s,url)=>add(box,'a',s,url)
 const back=()=>btn(t('← Nazad','← Back'),()=>page(step===2?1:0),'plain')
 if(step===0){
  note(t('Svi nacrti i skripte ostaju na ovom računaru. Ti odlučuješ šta ćeš podijeliti.','Drafts and scripts stay on this computer. You decide what to share.'))
  item(t('01    Podesi asistenta','01    Set up an assistant'),'ChatGPT  ·  Codex  ·  Claude  ·  Claude Code',()=>page(1))
  item(t('02    Dodaj na telefon','02    Add to your phone'),t('Skeniraj QR za iPhone ili Android','Scan a QR code for iPhone or Android'),()=>page(3))
  item(t('03    Provjeri instalaciju','03    Check installation'),t('Lokalni server i ažuriranja','Local server and updates'),()=>page(4))
  btn(t('Otvori lokalni Studio  →','Open local Studio  →'),close,'main')
 }else if(step===1){
  for(const name of ['ChatGPT','Codex','Claude','Claude Code'])item(name,['Codex','Claude Code'].includes(name)?t('Instaliraj lokalnu vještinu','Install local skill'):t('Kopiraj upit i otvori web aplikaciju','Copy a prompt and open the web app'),()=>page(2,name))
  back()
 }else if(step===2){
  if(['Codex','Claude Code'].includes(provider)){
   const target=provider==='Codex'?'codex':'claude'
   note(t('Kopira samo LeHari Chat u tvoj folder za vještine. Postojeće izmjene ostaju sačuvane.','Copies just LeHari Chat into your skills folder. Existing edits are preserved.'))
   const out=add(box,'output','')
   btn(t('Instaliraj za ','Install for ')+provider,async()=>{
    try{const v=await send(target)
    out.textContent=v.status==='installed'?t('Spremno. U novom razgovoru upiši ','Ready. Start a new chat and type ')+(target==='codex'?'$lehari-chat':'/lehari-chat'):t('Već imaš drugačiju verziju. Zadržao sam je.','A different copy exists. Kept your version.')}
    catch{out.textContent=t('Provjeri dozvole i ponovo otvori Studio.','Check permissions and reopen Studio.')}
   },'main')
  }else{
   note(t('Pregledaj tekst, kopiraj ga i zalijepi u novi razgovor. Studio se ne prijavljuje na nalog.','Review the prompt, copy it and paste it in a new chat. Studio does not sign in to your account.'))
   const area=add(box,'textarea',t('LeHari Chat, predloži kratki odgovor za komentar „Može Founder?“ i dodaj link https://lehari1992.github.io/lehari-chat/?lang=me&tool=founder u poseban red.','LeHari Chat, draft a short reply to “Can I get Founder?” and put https://lehari1992.github.io/lehari-chat/?lang=en&tool=founder on a separate line.'))
   area.setAttribute('aria-label',t('Upit','Prompt'))
   btn(t('Kopiraj upit','Copy prompt'),async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(area.value);b.textContent=t('Kopirano ✓','Copied ✓')}catch{area.select();b.textContent='Ctrl / ⌘ + C'}},'main')
   link(t('Otvori ','Open ')+provider+' ↗',provider==='ChatGPT'?'https://chatgpt.com/':'https://claude.ai/new')
   if(provider==='ChatGPT')link(t('Preuzmi ZIP za Skills → Add → Upload','Download ZIP for Skills → Add → Upload'),'https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/LeHari-Chat-Skill.zip')
  }
  back()
 }else if(step===3){
  const qr=add(box,'img','');qr.src='/phone.png';qr.alt='LeHari Chat QR'
  note(t('Skeniraj kod kamerom. Na telefonu dodaj aplikaciju na početni ekran. Podaci su odvojeni na svakom uređaju.','Scan with your camera and add the app to your home screen. Each device has its own data.'))
  link(t('Otvori mobilnu aplikaciju ↗','Open mobile app ↗'),'https://lehari1992.github.io/lehari-chat/app/?lang='+t('me','en'));back()
 }else{
  note(t('✓ Lokalni server radi. Nema automatskog slanja.','✓ Local server is running. No automatic sending.'))
  const out=add(box,'output','…')
  send('status').then(({update,launcher})=>{
   out.textContent=({current:t('Studio je ažuran.','Studio is up to date.'),offline:t('Provjera nije dostupna.','Update check unavailable.'),invalid:t('Potpis nije ispravan. Zadržana je trenutna verzija.','Signature rejected. Current build retained.'),manual:t('Ručni start. Za ažuriranja koristi aplikaciju.','Manual launch. Use the desktop app for updates.'),checking:t('Provjera u toku…','Checking…')})[update]||t('Spremno za sljedeće pokretanje ','Ready for next start ')+update.slice(6)
   if(launcher)btn(t('Zaustavi lokalni server','Stop local server'),async()=>{if(confirm(t('Zatvori Studio na ovom računaru? Sačuvaj nezavršeni rad.','Stop Studio on this computer? Save unfinished work first.'))){await send('stop');location.replace('about:blank')}})
  }).catch(()=>out.textContent=t('Osvježi stranicu.','Reload this page.'))
  back()
 }
 dialog.scrollTop=0
 if(!dialog.open)dialog.showModal()
}
dialog.oncancel=close
document.querySelector('#setupStudio').onclick=()=>page()
try{if(!localStorage.getItem(key))page()}catch{}
