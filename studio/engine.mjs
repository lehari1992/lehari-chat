import { DatabaseSync } from 'node:sqlite'
import { randomUUID,createHash } from 'node:crypto'
import {match,normalizeForMatch} from './match.mjs'

export const channels=['Instagram','Facebook','TikTok','LinkedIn','Webchat']
export const modes=['containsWholeWord','is','contains','beginsWith','endsWith','similarTo']
export const stages=['Novi','Razgovor','Ponuda','Kupac']
const templates=['IG','Founder','SEO'].map((tool,i)=>({
  id:i+1, name:'LeHari '+tool, channels, trigger:'both', mode:'containsWholeWord',
  words:['LEHARI '+tool.toUpperCase()], exclude:['ne šalji','stop','odjava','nemoj slati'],
  once:true,post:'*', tag:tool, handoff:false,
  reply:tool==='Founder'?'Ćao {{ime}}, evo LeHari Foundera za Codex. Otvori link i pod Assets preuzmi lehari-founder-v1.0.0.tar.gz.\n\nhttps://github.com/lehari1992/lehari-founder/releases/tag/v1.0.0\n\nUputstvo za instalaciju je ovdje.\nhttps://github.com/lehari1992/lehari-founder#install':'Ćao {{ime}}, hvala na interesovanju! Ovdje možeš preuzeti LeHari '+tool+' i vidjeti kako se koristi.\n\nhttps://lehari1992.github.io/lehari-chat/?tool='+tool.toLowerCase()+'&lang=me'
}))
const check=(test,error='Neispravni podaci.')=>{if(!test) throw new Error(error)}
const str=(v,max=120,min=1)=>{
  check(typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max,'Provjeri obavezna polja i dužinu teksta.')
  return v.trim()
}
const one=(v,options)=>{check(options.includes(v),'Nepoznata opcija.');return v}
const list=(arr,max=15,min=0)=>{
  check(Array.isArray(arr)&&arr.length>=min&&arr.length<=max,'Provjeri broj ključnih riječi ili mreža.')
  return [...new Set(arr.map(x=>str(x,80)))]
}
export function validRule(r){
  check(r && typeof r.once==='boolean'&&typeof r.handoff==='boolean')
  const words=list(r.words,15,1)
  check(words.every(x=>normalizeForMatch(x).trim()),'Prazna riječ.')
  const after=Number(r.after||60)
  check(Number.isInteger(after)&&after>0&&after<=43200,'Kašnjenje mora biti 1–43200 minuta.')
  return {replyB:str(r.replyB??'',1600,0),requiredTag:str(r.requiredTag??'',40,0),follow:str(r.follow??'',1600,0),after,name:str(r.name,80),channels:list(r.channels,5,1).map(c=>one(c,channels)),trigger:one(r.trigger,['comment','dm','both']),
    mode:one(r.mode,modes),words,exclude:list(r.exclude),once:r.once,post:str(r.post,250),tag:str(r.tag,40,0),handoff:r.handoff,reply:str(r.reply,1600)}
}
function event(e){
  return {channel:one(e.channel,channels),type:one(e.type,['comment','dm']),actor:str(e.actor,180),name:str(e.name,90),
    post:e.type==='dm'?'DM':str(e.post,250),text:str(e.text,2500),sourceId:str(e.sourceId||randomUUID(),180)}
}
export function evaluate(r,raw,tags=[]){
  const e=event(raw)
  const tests=[
    [r.channels.includes(e.channel),'Mreža nije izabrana'],
    [r.trigger==='both'||r.trigger===e.type,'Druga vrsta događaja'],
    [e.type==='dm'||r.post==='*'||r.post===e.post,'Druga objava'],
    [!r.exclude.some(w=>match('containsWholeWord',e.text,w)),'Izuzeta fraza'],
    [!r.requiredTag||tags.includes(r.requiredTag),'Kontakt nema traženu oznaku'],
    [r.words.some(w=>match(r.mode,e.text,w)),'Nema podudaranja']
  ]
  const fail=tests.findIndex(t=>!t[0])
  const variant=r.replyB?(createHash('sha256').update(JSON.stringify([e.channel,e.actor,r.name])).digest()[0]<128?'A':'B'):''
  const compose=text=>text.replace(/\{\{(ime|mreža|objava|name|channel|post)\}\}/gu,(_,k)=>({name:e.name.split(/\s/)[0],channel:e.channel,post:e.post,ime:e.name.split(/\s/)[0],mreža:e.channel,objava:e.post})[k])
  return {matched:fail<0,step:fail<0?6:fail,variant,follow:fail<0?compose(r.follow||''):'',reason:fail<0?'Uslovi ispunjeni':tests[fail][1],
    reply:fail<0?compose(variant==='B'?r.replyB:r.reply):''}
}
export function openStore(file){
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS flows (id INTEGER PRIMARY KEY,version INT, data TEXT,enabled INT DEFAULT 0);
  CREATE TABLE IF NOT EXISTS history(flow INT,version INT,data TEXT,stamp INT,PRIMARY KEY(flow,version));
  CREATE TABLE IF NOT EXISTS people(id INTEGER PRIMARY KEY,channel TEXT,actor TEXT,name TEXT,tags TEXT DEFAULT '[]',stage TEXT DEFAULT 'Novi',note TEXT DEFAULT '',human INT DEFAULT 0,UNIQUE(channel,actor));
  CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,source TEXT UNIQUE,person INT REFERENCES people(id),kind TEXT,post TEXT,body TEXT,stamp INT);
  CREATE TABLE IF NOT EXISTS drafts(id INTEGER PRIMARY KEY,event INT REFERENCES events(id),person INT REFERENCES people(id),flow INT,version INT,post TEXT,body TEXT,status TEXT DEFAULT 'pending',stamp INT);
  CREATE INDEX IF NOT EXISTS dup ON drafts(person,flow,post);
  CREATE TABLE IF NOT EXISTS branches(draft INTEGER PRIMARY KEY,variant TEXT, follow TEXT,mins INT);
  CREATE TABLE IF NOT EXISTS queue(parent INTEGER PRIMARY KEY,person INT,flow INT,version INT,due INT,body TEXT);
  CREATE TABLE IF NOT EXISTS log(id INTEGER PRIMARY KEY,stamp INT,body TEXT);`)
  const run=(q,...v)=>db.prepare(q).run(...v), get=(q,...v)=>db.prepare(q).get(...v), all=(q,...v)=>db.prepare(q).all(...v)
  function record(t){run('INSERT INTO log(stamp,body) VALUES(?,?)',Date.now(),t)}
  function write(task){
    db.exec('BEGIN IMMEDIATE')
    try{const value=task();db.exec('COMMIT');return value}catch(err){db.exec('ROLLBACK');throw err}
  }
  function save(r){
    const data=JSON.stringify(validRule(r))
    const old=r.id?get('SELECT * FROM flows WHERE id=?',r.id):null
    check(!r.id||old&&old.version===r.version,'Nacrt je izmijenjen. Osvježi prikaz.')
    const version=(old?.version||0)+1
    const id=old?.id??run('INSERT INTO flows(version,data) VALUES(?,?)',version,data).lastInsertRowid
    if(old)run('DELETE FROM queue WHERE flow=?',id)
    if(old)run('UPDATE flows SET version=?,data=?,enabled=0 WHERE id=?',version,data,id)
    run('INSERT INTO history VALUES(?,?,?,?)',id,version,data,Date.now())
    record(r.name+' · sačuvan nacrt v'+version)
    return {id,version}
  }
  write(()=>{if(!get('SELECT id FROM flows LIMIT 1'))for(const {id,...r} of templates)save(r)})
  function due(){
    const now=Date.now()
    for(const q of all('SELECT * FROM queue WHERE due<=?',now)){
      run('DELETE FROM queue WHERE parent=?',q.parent)
      if(!get('SELECT id FROM people WHERE id=? AND human=0',q.person)||!get('SELECT id FROM flows WHERE id=? AND version=? AND enabled=1',q.flow,q.version))continue
      run('UPDATE branches SET follow=? WHERE draft=?','',q.parent)
      run('INSERT INTO drafts(person,flow,version,body,stamp) VALUES(?,?,?,?,?)',q.person,q.flow,q.version,q.body,now)
      record('Nastavak · lokalni nacrt za kontakt #'+q.person)
    }
  }
  const rules=()=>all('SELECT * FROM flows ORDER BY id').map(r=>({...validRule(JSON.parse(r.data)),id:r.id,version:r.version,enabled:!!r.enabled}))
  function ingest(input){
    const e=event(input)
    const src=JSON.stringify([e.channel,e.type,e.post,e.actor,e.sourceId])
    if(get('SELECT id FROM events WHERE source=?',src))return {duplicate:true,count:0}
    run('INSERT INTO people(channel,actor,name) VALUES(?,?,?) ON CONFLICT(channel,actor) DO UPDATE SET name=excluded.name',e.channel,e.actor,e.name)
    const p=get('SELECT * FROM people WHERE channel=? AND actor=?',e.channel,e.actor)
    run('DELETE FROM queue WHERE person=?',p.id)
    const now=Date.now(), tags=new Set(JSON.parse(p.tags))
    const id=run('INSERT INTO events(source,person,kind,post,body,stamp) VALUES(?,?,?,?,?,?)',src,p.id,e.type,e.post,e.text,now).lastInsertRowid
    let count=0, reason=p.human?'Ručna obrada':'Bez aktivnog lokalnog pravila',human=p.human
    if(!p.human)for(const f of rules().filter(r=>r.enabled)){
      const res=evaluate(f,e,JSON.parse(p.tags))
      if(!res.matched){if(!count&&reason!=='Duplikat')reason=res.reason;continue}
      if(f.once&&get('SELECT id FROM drafts WHERE person=? AND flow=? AND post=?',p.id,f.id,e.post)){reason='Duplikat';continue}
      const did=run('INSERT INTO drafts(event,person,flow,version,post,body,stamp) VALUES(?,?,?,?,?,?,?)',id,p.id,f.id,f.version,e.post,res.reply,now).lastInsertRowid
      run("INSERT INTO branches VALUES(?,?,?,?)",did,res.variant,res.follow,f.after)
      if(f.tag)tags.add(f.tag)
      count++
      if(f.handoff){human=1;break}
    }
    run('UPDATE people SET tags=?,human=? WHERE id=?',JSON.stringify([...tags]),human,p.id)
    if(count)reason=count+' nacrt(a)'
    record(e.channel+' · '+e.name+' · '+reason)
    return {id,person:p.id,count,reason}
  }
  function snapshot(){
    write(due)
    return {queue:all('SELECT * FROM queue ORDER BY due'),ab:all("SELECT flow,version,variant,count(*) AS n, sum(status='reviewed') AS reviewed FROM drafts JOIN branches ON drafts.id=branches.draft WHERE variant!='' GROUP BY flow,version,variant"),rules:rules(),people:all('SELECT * FROM people ORDER BY id DESC').map(p=>({...p,tags:JSON.parse(p.tags)})),
      events:all('SELECT id,person,kind,post,body,stamp FROM events ORDER BY id DESC LIMIT 500'),
      drafts:all('SELECT * FROM drafts WHERE status=? OR id IN (SELECT id FROM drafts ORDER BY id DESC LIMIT 500) ORDER BY id DESC','pending'),
      stats:all('SELECT channel, count(*) AS total FROM events JOIN people ON people.id=person GROUP BY channel'),
      totals:get("SELECT count(*) AS drafts, sum(status='reviewed') AS reviewed FROM drafts"),
      log:all('SELECT * FROM log ORDER BY id DESC LIMIT 50')}
  }
  function action(op,a={}){
    if(op==='state')return snapshot()
    if(op==='preview')return evaluate(validRule(a.rule),a.event,list(a.tags||[]))
    if(op==='versions')return all('SELECT * FROM history WHERE flow=? ORDER BY version DESC',a.id).map(v=>({...JSON.parse(v.data),version:v.version,stamp:v.stamp}))
    if(op==='thread')return {events:all('SELECT id,person,kind,post,body,stamp FROM events WHERE person=? ORDER BY id',a.id),drafts:all('SELECT drafts.*,branches.variant FROM drafts LEFT JOIN branches ON branches.draft=drafts.id WHERE person=? ORDER BY id',a.id)}
    return write(()=>{
      switch(op){
        case 'save': return save(a)
        case 'toggle':{
          check(typeof a.enabled==='boolean')
          check(run('UPDATE flows SET enabled=? WHERE id=? AND version=?',+a.enabled,a.id,a.version).changes,'Osvježi prikaz.')
          if(!a.enabled)run('DELETE FROM queue WHERE flow=?',a.id)
          record('Pravilo #'+a.id+(a.enabled?' · lokalna obrada uključena':' · pauzirano'));return {ok:true}
        }
        case 'import':{
          check(Array.isArray(a.events)&&a.events.length&&a.events.length<=200,'Uvezi od 1 do 200 događaja.')
          return a.events.map(ingest)
        }
        case 'person':{
          const p=get('SELECT * FROM people WHERE id=?',a.id);check(p)
          if(a.stage!==undefined)run('UPDATE people SET stage=? WHERE id=?',one(a.stage,stages),a.id)
          if(a.note!==undefined)run('UPDATE people SET note=?,tags=? WHERE id=?',str(a.note,2000,0),JSON.stringify(list(a.tags,100)),a.id)
          if(typeof a.human==='boolean')run('UPDATE people SET human=? WHERE id=?',+a.human,a.id)
          if(a.human)run('DELETE FROM queue WHERE person=?',a.id)
          record('Kontakt · '+p.name+' · ažuriran');return {ok:true}
        }
        case 'cancel':run('DELETE FROM queue WHERE parent=?',a.id);return {ok:true}
        case 'draft':{
          if(a.id){
            const d=get('SELECT d.*,b.mins,b.follow FROM drafts d INNER JOIN branches b ON b.draft=d.id JOIN people p ON p.id=d.person JOIN flows f ON f.id=d.flow WHERE d.id=? AND p.human=0 AND f.enabled=1 AND f.version=d.version AND NOT EXISTS (SELECT 1 FROM events WHERE person=d.person AND id>d.event)',a.id)
            if(a.status==='pending')run('DELETE FROM queue WHERE parent=?',a.id)
            if(d?.follow&&d.status==='pending'&&a.status==='reviewed'&&!get('SELECT parent FROM queue WHERE parent=?',a.id)){
              run('INSERT INTO queue VALUES(?,?,?,?,?,?)',a.id,d.person,d.flow,d.version,Date.now()+60000*d.mins,d.follow)
            }
          }
          const body=str(a.body,3000)
          if(a.id)check(run('UPDATE drafts SET body=?,status=? WHERE id=?',body,one(a.status,['pending','reviewed']),a.id).changes)
          else {check(get('SELECT id FROM people WHERE id=?',a.person));run('INSERT INTO drafts(person,body,stamp) VALUES(?,?,?)',a.person,body,Date.now())}
          record('Lokalni nacrt · '+(a.status==='reviewed'?'pregledan':'sačuvan'));return {ok:true}
        }
        default:throw Error('Nepoznata akcija.')
      }
    })
  }
  return {action,tick:()=>{if(get('SELECT parent FROM queue WHERE due<=?',Date.now())){write(due);return true}return false},close:()=>db.close()}
}
