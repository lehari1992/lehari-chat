import {test} from 'node:test'
import assert from 'node:assert/strict'
import {openScripts} from './scripts.mjs'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
test('Skripte · izmjene, kopije, zaštita od prepisivanja i arhiva',()=>{
 const s=openScripts(':memory:'),a=s.action
 try{
  const first=a({op:'save',title:'Moja',body:'Čitam na svom jeziku.'})
  const two=a({...first,op:'save',body:'Ћирилица!'})
  assert.throws(()=>a({...first,op:'save',body:'Stara promjena'}))
  const copy=a({...two,id:null,op:'save'})
  assert.notEqual(copy.id,first.id)
  assert.equal(a({op:'list'}).length,2)
  assert.equal(a({op:'list'})[0].body,undefined)
  const arch=a({...two,op:'archive'})
  assert.equal(arch.archived,1)
  assert.equal(a({...arch,op:'restore'}).body,'Ћирилица!')
  for(const body of ['',null,'x'.repeat(40001)])assert.throws(()=>a({op:'save',title:'Test',body}))
 }finally{s.close()}
})
test('Skripte · čuvanje na disku poslije ponovnog otvaranja',()=>{
 const dir=mkdtempSync(join(tmpdir(),'scripts-')),file=join(dir,'db')
 try{
  const x=openScripts(file), d=x.action({op:'save',title:'A',body:'Ne briši razmake.\n\nNovi pasus.'})
  x.close()
  const y=openScripts(file)
  assert.equal(y.action({op:'get',id:d.id}).body,d.body);y.close()
 }finally{rmSync(dir,{recursive:true,force:true})}
})
