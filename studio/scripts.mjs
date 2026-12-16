import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'

export function openScripts(filename){
 const db=new DatabaseSync(filename)
 db.exec(`CREATE TABLE IF NOT EXISTS scripts(
  id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL,
  rev INTEGER NOT NULL, updated INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0)`)
 const load=db.prepare('SELECT * FROM scripts WHERE id=?')
 const list=db.prepare('SELECT id,title,rev,updated,archived,length(body) AS chars FROM scripts ORDER BY updated DESC, rowid DESC')
 const conflict='Skripta je promijenjena u drugom prozoru. Otvori je ponovo ili sačuvaj kopiju.'
 function action(data){
  if(!data||typeof data!=='object')throw Error('Neispravan zahtjev.')
  const {op,id,rev}=data
  if(op==='list')return list.all()
  if(op==='get'){
   const doc=load.get(id)
   if(!doc)throw Error('Skripta nije pronađena.')
   return doc
  }
  if(op==='save'){
   if(typeof data.body!=='string'||typeof data.title!=='string')throw Error('Provjeri tekst i naslov.')
   const title=data.title.trim(), body=data.body.trim()
   if(!body||body.length>40000||!title||title.length>120)throw Error('Provjeri dužinu naslova i teksta.')
   if(id){
    if(!db.prepare('UPDATE scripts SET body=?, title=?, updated=?, rev=rev+1 WHERE id=? AND rev=? AND archived=0').run(body,title,Date.now(),id,rev).changes)throw Error(conflict)
    return load.get(id)
   }
   const uid=randomUUID()
   db.prepare('INSERT INTO scripts(id,title,body,rev,updated) VALUES(?,?,?,1,?)').run(uid,title,body,Date.now())
   return load.get(uid)
  }
  if(op==='archive'||op==='restore'){
   if(!db.prepare('UPDATE scripts SET archived=?, rev=rev+1, updated=? WHERE id=? AND rev=?').run(op==='archive'?1:0,Date.now(),id,rev).changes)throw Error(conflict)
   return load.get(id)
  }
  throw Error('Nepoznata komanda.')
 }
 return {action, close:()=>db.close()}
}
