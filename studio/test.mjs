import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {openStore,channels,evaluate} from './engine.mjs'
import {match} from './match.mjs'
const sample={channel:'Instagram',actor:'@ana',name:'Ana Ilić',post:'P001',text:'LeHari IG!',sourceId:'a',type:'comment'}
function init(){
 const store=openStore(':memory:'),a=store.action
 const rule=a('state').rules[0]
 return {store,a,rule,add:(over={})=>a('import',{events:[{...sample,...over}]})[0],on:()=>a('toggle',{id:1,version:1,enabled:true})}
}
test('Šest načina podudaranja',()=>{
 for(const [m,s,q] of [['containsWholeWord','Šalji mi LEHARI-IG!','lehari ig'],['contains','naruči','aru'],['is',' Đak ','dak'],['similarTo','founder','faunder'],['beginsWith','Želim ovo','zelim'],['endsWith','hoću još','jos']])assert(match(m,s,q))
 assert(!match('containsWholeWord','signal','ig'))
})
test('Nema slanja. Preview ne upisuje ništa. Pravila su pauzirana.',()=>{
 const {a,add,rule}=init()
 assert(a('state').rules.every(x=>!x.enabled))
 assert(a('preview',{rule,event:sample}).reply.startsWith('Ćao Ana,'))
 assert.equal(a('state').people.length,0)
 assert.equal(add().count,0)
 assert.equal(a('state').drafts.length,0)
})
test('Kanali i opseg, negativni filter',()=>{
 const {rule}=init()
 for(const channel of channels)assert(evaluate(rule,{...sample,channel}).matched)
 for(const r of [{channels:['Facebook']},{post:'X'},{trigger:'dm'},{exclude:['ig']}])assert(!evaluate({...rule,...r},sample).matched)
 assert(!evaluate(rule,{...sample,text:'LEHARI IG ne salji'}).matched)
})
test('Duplikati, jedinstveni kontakti, preuzimanje razgovora',()=>{
 const {a,on,add}=init();on()
 assert.equal(add().count,1)
 assert(add().duplicate)
 assert.equal(add({sourceId:'b'}).count,0)
 assert.equal(add({post:'P002'}).count,1)
 assert.equal(add({channel:'LinkedIn'}).count,1)
 assert.equal(a('state').people.length,2)
 a('person',{id:1,human:true,stage:'Ponuda'})
 assert.equal(add({post:'P003'}).count,0)
 assert.equal(a('state').people.find(p=>p.id===1).stage,'Ponuda')
 assert.equal(a('thread',{id:1}).drafts.length,2)
})
test('Transakcije i verzije',()=>{
 const {a,rule,on}=init();on()
 assert.throws(()=>a('import',{events:[sample,{}]}))
 assert.equal(a('state').events.length,0)
 a('save',{...rule,reply:'V2'})
 assert.throws(()=>a('save',rule))
 assert(!a('state').rules[0].enabled)
 assert.equal(a('versions',{id:1}).length,2)
})
test('Sačuvani nacrti i bilješke ostaju poslije restarta',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lehari-test-')),file=join(dir,'db')
 try{
 const s=openStore(file)
 s.action('toggle',{id:1,version:1,enabled:true})
 s.action('import',{events:[sample]})
 s.action('person',{id:1,tags:['IG'],note:'Test'})
 s.action('draft',{id:1,body:'Nacrt',status:'reviewed'})
 s.close()
 const s2=openStore(file),state=s2.action('state')
 assert.equal(state.people[0].note,'Test');assert.equal(state.drafts[0].status,'reviewed');s2.close()
 }finally{rmSync(dir,{recursive:true})}
})
test('Handoff i DM po razgovoru',()=>{
 const {a,rule,add}=init()
 a('save',{...rule,handoff:true});a('toggle',{id:1,enabled:true,version:2})
 assert.equal(add({type:'dm'}).count,1)
 assert(a('state').people[0].human)
 assert.equal(add({post:'q'}).count,0)
 a('person',{id:1,human:false})
 assert.equal(add({type:'dm',sourceId:'x'}).count,0)
})
test('A/B stabilna raspodjela i filter oznake',()=>{
 const {rule}=init()
 const f={...rule,requiredTag:'biz',replyB:'B'}
 assert(!evaluate(f,sample).matched)
 let branches=new Set()
 for(let i=0;i<100;i++){
  const data={...sample,actor:String(i)}
  const res=evaluate(f,data,['biz'])
  assert.equal(res.variant,evaluate(f,data,['biz']).variant)
  branches.add(res.variant)
 }
 assert.equal(branches.size,2)
})
test('Odloženi nacrt samo jednom i otkazivanje kad stigne odgovor',()=>{
 const {a,add,rule,store}=init()
 a('save',{...rule,replyB:'Druga',after:1,follow:'Kako ide, {{ime}}?'})
 a('toggle',{id:1,version:2,enabled:true})
 add();add({actor:'b'})
 const review=id=>a('draft',{id,status:'reviewed',body:'OK'})
 review(1);review(2)
 assert.equal(a('state').queue.length,2)
 add({actor:'b',sourceId:'next',text:'uspjelo'})
 assert.equal(a('state').queue.length,1)
 const t=Date.now
 try{Date.now=()=>t()+61000;assert(store.tick());assert(!store.tick())}
 finally{Date.now=t}
 const state=a('state')
 assert.equal(state.drafts[0].body,'Kako ide, Ana?')
 assert.equal(state.drafts.length,3)
 assert.equal(state.ab.reduce((n,r)=>n+r.reviewed,0),2)
})
test('Izmjena pravila otkazuje zakazani nastavak',()=>{
 const {a,rule,add}=init()
 const f={...rule,follow:'Test'}
 a('save',f);a('toggle',{id:1,version:2,enabled:true});add()
 a('draft',{id:1,status:'reviewed',body:'Test'})
 assert.equal(a('state').queue.length,1)
 a('save',{...f,version:2})
 assert.equal(a('state').queue.length,0)
})
test('Founder · lokalni nacrt, pravi paket i odjava',()=>{
 const {a,add,store}=init()
 try{
  a('toggle',{id:2,version:1,enabled:true})
  assert.equal(add({text:'Founder'}).count,0)
  assert.equal(add({text:'ne šalji LEHARI FOUNDER',sourceId:'x'}).count,0)
  assert.equal(add({text:'Može lehari founder?',sourceId:'y'}).count,1)
  assert.equal(add({text:'LEHARI FOUNDER',sourceId:'z'}).count,0)
  const drafts=a('state').drafts
  assert.equal(drafts.length,1)
  assert.equal(drafts[0].status,'pending')
  assert.match(drafts[0].body,/lehari-founder-v1\.0\.0\.tar\.gz/)
  assert.match(drafts[0].body,/releases\/tag\/v1\.0\.0/)
 }finally{store.close()}
})
test('English and Montenegrin reply placeholders can be mixed without changing the rule',()=>{
 const {store,rule}=init()
 try{
  rule.reply='Hi {{name}}, {{ime}}. {{channel}} / {{mreža}}, {{post}} / {{objava}}.'
  const result=evaluate(rule,sample)
  assert.equal(result.reply,'Hi Ana, Ana. Instagram / Instagram, P001 / P001.')
  assert.ok(rule.reply.includes('{{name}}'))
 }finally{store.close()}
})
