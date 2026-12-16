import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {join} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'

export function createSpeech(){
  // Serialized calls, at most one inference and one short-lived model per Mac.
  let worker, response, idle, busy=false
  function dispose(){
    const proc=worker
    worker=null
    clearTimeout(idle)
    if(proc) proc.kill()
    response?.reject(new Error('Model za prepoznavanje govora nije dostupan.'))
  }
  function read(timeout){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(dispose,timeout)
      const finish=fn=>v=>{clearTimeout(timer);response=null;fn(v)}
      response={resolve:finish(resolve),reject:finish(reject)}
    })
  }
  async function open(){
    const python=process.env.LEHARI_PYTHON||join(homedir(),'Library/Application Support/VoiceStudio/runtime/project/.venv/bin/python')
    const proc=worker=spawn(python,['-I','-B','-u',fileURLToPath(new URL('./speech.py',import.meta.url))],{
      env:{HOME:homedir(),LEHARI_MODEL:process.env.LEHARI_MODEL||'',PATH:'/usr/bin:/bin',HF_HUB_OFFLINE:'1',HF_HUB_DISABLE_TELEMETRY:'1',
        TRANSFORMERS_OFFLINE:'1',TOKENIZERS_PARALLELISM:'false',OPENBLAS_NUM_THREADS:'1'},
      stdio:['pipe','pipe','ignore']
    })
    const fail=()=>{if(worker===proc)dispose()}
    proc.on('error',fail);proc.on('exit',fail);proc.stdin.on('error',fail)
    createInterface({input:proc.stdout}).on('line',line=>{
      if(worker!==proc || !response)return
      try{response.resolve(JSON.parse(line))}catch{fail()}
    })
    if(!(await read(30000)).ready)throw Error('Model nije spreman.')
  }
  async function recognize(buf,language='hr'){
    if(busy)return {busy:true}
    busy=true
    clearTimeout(idle)
    try{
      if(!worker)await open()
      if(!buf.length)return {ready:true}
      const n=Buffer.alloc(5);n.writeUInt32LE(buf.length);n[4]=language==='en'?1:0
      const pending=read(10000)
      worker.stdin.write(n)
      worker.stdin.write(buf)
      const answer=await pending
      if(typeof answer.text!=='string')throw Error('Neispravan odgovor.')
      return {text:answer.text.slice(0,500)}
    }catch(err){dispose();throw err}
    finally{busy=false;idle=setTimeout(dispose,60000);idle.unref()}
  }
  return {recognize,dispose}
}
