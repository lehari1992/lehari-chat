import {setup} from './setup.mjs'
import {openScripts} from './scripts.mjs'
import {createSpeech} from './speech.mjs'
import {openStore} from './engine.mjs'
import {createServer} from 'node:http'
import {mkdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'
import { randomBytes } from 'node:crypto'
process.umask(0o077)
const folder=process.env.LEHARI_DATA||join(homedir(),'.lehari-chat')
mkdirSync(folder,{recursive:true,mode:0o700})
const store=openStore(join(folder,'studio.sqlite'))
const [cmd,op='state']=process.argv.slice(2)
if(cmd==='cli'){
  try{console.log(JSON.stringify(store.action(op,process.stdin.isTTY||op==='state'?{}:JSON.parse(readFileSync(0,'utf8'))),null,2))}
  catch(err){console.error(err.message);process.exitCode=1}
  finally{store.close()}
}else{
const port=Number(process.env.LEHARI_PORT||48372)
const site='http://127.0.0.1:'+port
const token=randomBytes(24).toString('hex')
const page=name=>readFileSync(fileURLToPath(new URL(name,import.meta.url)))
const clients=new Set()
const speech=createSpeech()
const scripts=openScripts(join(folder,'scripts.sqlite'))
process.on('exit',scripts.close)
const voiceToken=randomBytes(24).toString('hex')
process.on('exit',speech.dispose)
const server=createServer(async(req,res)=>{
  const end=(n,data,type='application/json')=>{res.writeHead(n,{'Content-Type':type+'; charset=utf-8'});res.end(type==='application/json'?JSON.stringify(data):data)}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  if(req.headers.host!=='127.0.0.1:'+port||req.headers.origin&&req.headers.origin!==site)return end(403,{error:'Samo lokalni pristup.'})
  try{
    const url=req.url.split('?')[0]
    if(req.method==='GET'){
      if(url==='/')return end(200,page('index.html').toString().replace('@@SESSION@@',token),'text/html')
      if(url==='/assets/brand.jpg'){
        res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'private, max-age=86400'})
        return res.end(page('assets/brand.jpg'))
      }
      if(url==='/welcome.js')return end(200,page('welcome.js'),'text/javascript')
      if(url==='/phone.png'){res.writeHead(200,{'Content-Type':'image/png'});return res.end(page('phone.png'))}
      if(url==='/app.js')return end(200,page('app.js'),'text/javascript')
      if(url==='/style.css')return end(200,page('style.css'),'text/css')
      if(url==='/founder-reel')return end(200,page('LeHari-Founder-Reel.html').toString().replace('@@VOICE@@',voiceToken),'text/html')
      if(url==='/mic-worklet.js')return end(200,page('mic-worklet.js'),'text/javascript')
      if(url==='/resources')return end(200,page('resources.html'),'text/html')
      if(url==='/health')return end(200,{service:'LeHari-Chat-Studio',version:'2.3-local',speech:'offline',scripts:true})
      if(url==='/updates'&&req.headers['sec-fetch-site']==='same-origin'){
        res.writeHead(200,{'Content-Type':'text/event-stream'})
        res.write(': local\n\n'); clients.add(res);res.on('close',()=>clients.delete(res));return
      }
      return end(404,{error:'Nema stranice.'})
    }
    if(req.method==='POST' && url==='/speech'){
      if(req.headers.origin!==site || req.headers['x-voice']!==voiceToken ||
         req.headers['content-type']!=='application/octet-stream')return end(403,{error:'Osvježi teleprompter.'})
      let len=0
      const chunks=[]
      for await(const b of req){
        len+=b.length
        if(len>160000)return end(413,{error:'Predug odsječak.'})
        chunks.push(b)
      }
      if(len%2!==0)return end(400,{error:'Pogrešan format zvuka.'})
      try{return end(200,await speech.recognize(Buffer.concat(chunks),req.headers['x-speech-language']))}
      catch{return end(503,{error:'Lokalni model nije dostupan. Provjeri VoiceStudio i Whisper large-v3-turbo.'})}
    }
    if(req.method==='POST' && url==='/scripts'){
      if(req.headers.origin!==site || req.headers['x-voice']!==voiceToken ||
         req.headers['content-type']!=='application/json')return end(403,{error:'Osvježi teleprompter.'})
      let count=0
      const parts=[]
      for await(const chunk of req){
        count+=chunk.length
        if(count>256000)return end(413,{error:'Skripta je preduga.'})
        parts.push(chunk)
      }
      return end(200,scripts.action(JSON.parse(Buffer.concat(parts).toString())))
    }
    if(req.method!=='POST'||url!=='/api'||req.headers['x-studio']!==token||req.headers['content-type']!=='application/json')return end(403,{error:'Osvježi stranicu.'})
    let size=0,parts=[]
    for await(const b of req){size+=b.length;if(size>1500000)return end(413,{error:'Maksimalno 1,5 MB.'});parts.push(b)}
    const {op,data}=JSON.parse(Buffer.concat(parts).toString())
    if(op==='setup'){
      if(req.headers.origin!==site)return end(403,{error:'Local only'})
      if(data?.action==='stop'&&process.env.LEHARI_LAUNCHER){end(200,{ok:true});setTimeout(()=>process.exit(0),200);return}
      return end(200,setup(data?.action))
    }
    const result=store.action(op,data)
    end(200,result)
    if(!['preview','versions','thread','state'].includes(op))for(const peer of clients)peer.write('data: refresh\n\n')
  }catch(e){end(400,{error:e.code?'Neispravan unos.':e.message.slice(0,120)})}
})
setInterval(()=>{try{if(store.tick())for(const peer of clients)peer.write('data: refresh\n\n')}catch{console.error('Provjeri lokalnu bazu.')}},10000).unref()
server.on('error',err=>{console.error(err.message);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>console.log(site))
}
