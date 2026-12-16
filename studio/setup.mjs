import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
export function setup(action,home=homedir()){
 const launcher=process.env.LEHARI_LAUNCHER
 if(action==='status'){
  let update=launcher?'checking':'manual'
  if(launcher)try{
    const v=readFileSync(join(launcher,'update-status.txt'),'utf8').trim()
    if(/^(current|offline|invalid|ready [0-9.]+)$/.test(v))update=v
  }catch{}
  return {update,launcher:!!launcher}
 }
 if(action!=='codex'&&action!=='claude')throw Error('Invalid assistant')
 const folder=join(home,action==='codex'?'.agents':'.claude','skills','lehari-chat')
 const file=join(folder,'SKILL.md')
 const source=readFileSync(new URL('./lehari-chat/SKILL.md',import.meta.url))
 mkdirSync(folder,{recursive:true,mode:0o700})
 try{writeFileSync(file,source,{flag:'wx',mode:0o600})}
 catch(err){
   if(err.code!=='EEXIST')throw err
   if(!readFileSync(file).equals(source))return {status:'conflict'}
 }
 return {status:'installed'}
}
