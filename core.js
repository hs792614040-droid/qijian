(function(){
'use strict'
const $=s=>document.querySelector(s), app=$('#app'), layer=$('#pages'), routes={}, stack=[]
const G=window.G={app,$,s:null,calm:false}
G.id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)
G.esc=s=>String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))
G.icon=(k,w=24)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${window.ICONS[k]||window.ICONS.leaf}</svg>`
G.asset=k=>window.SPRITES[k]||''
G.pic=(k,w=56)=>`<img class="pic pic-${G.esc(k)}" src="${G.asset(k)}" draggable="false" alt="" width="${w}" height="${w}">`
let spriteMap
const getSpriteMap=()=>{
 if(!spriteMap){
  spriteMap=new Map()
  for(const [k,v] of Object.entries(window.SPRITES||{}))if(v)spriteMap.set(v,'sprite:'+k)
 }
 return spriteMap
}
G.compactImage=src=>typeof src==='string'?(getSpriteMap().get(src)||src):''
G.resolveImage=src=>{
 if(typeof src!=='string'||!src)return ''
 return src.startsWith('sprite:')?G.asset(src.slice(7)):src
}
let toastTimer,dispose,lastFocus=null
G.toast=(msg,ms=2450)=>{
 if(G.calm||app.hidden)return
 const t=$('#toast')
 clearTimeout(toastTimer); t.textContent=msg;t.hidden=false
 toastTimer=setTimeout(()=>t.hidden=true,ms)
}
G.log=text=>{
 G.s.events.unshift({text,createdAt:Date.now()})
 if(G.s.events.length>360)G.s.events.length=360
}
G.day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
G.defaults=()=>({version:1,farm:G.farm.fresh(),name:'阿禾',createdAt:Date.now(),clovers:6,trail:G.trail.fresh(),tutorial:'',lastDay:G.day(),inv:{waffle:1},trip:null,bag:{},notify:false,
 artworks:[],stories:[],events:[],exercises:{},plants:{},harvested:0,season:'auto',theme:'auto',vol:30,muted:true,ambience:'off',reduce:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,scale:100,decor:'',scene:'yard',loop:false})
let db,offline=false,legacySource=null,legacyInvalid=false
const storageKey='qijian-garden-v1'
const getDB=()=>new Promise((res,rej)=>{
 const r=indexedDB.open(storageKey,1)
 r.onupgradeneeded=()=>r.result.createObjectStore('garden')
 r.onsuccess=()=>res(r.result);r.onerror=rej
})
// Read artworks saved separately by 2.2. Migrate them on the next successful save without aborting on missing parts.
const migratedArt=new Set()
const transact=(write=false)=>new Promise((res,rej)=>{
 const tx=db.transaction('garden',write?'readwrite':'readonly'),store=tx.objectStore('garden')
 const r=write?store.put(G.s,'state'):store.get('state')
 if(write){
  for(const key of migratedArt)store.delete(key)
 }else r.onsuccess=()=>{
  for(const item of r.result?.artworks||[]){
   if(!item.mediaRef)continue
   const key='art:'+item.id,part=store.get(key)
   part.onsuccess=()=>{
    if(part.result){Object.assign(item,part.result);migratedArt.add(key)}
    delete item.mediaRef
   }
  }
 }
 tx.oncomplete=()=>{if(write)migratedArt.clear();res(r.result)}; tx.onabort=tx.onerror=()=>rej(tx.error)
})
let saveChain=Promise.resolve(true),savePending=false
const persistOnce=async()=>{
 try{
  if(G.accounts.name){await G.accounts.write({garden:G.s})}
  else if(window.isNativeGarden){
   const saved=await G.native({action:'save',data:JSON.stringify(G.s)})
   if(!saved.ok)throw Error('native')
  }else if(db){
   await transact(true)
   // Clear only the exact legacy value we successfully read and migrated.
   if(legacySource!==null)try{
    if(localStorage.getItem(storageKey)===legacySource)localStorage.removeItem(storageKey)
    legacySource=null
   }catch{}
  }else{
   if(legacyInvalid)throw Error('unreadable legacy data')
   localStorage.setItem(storageKey,JSON.stringify(G.s))
  }
  return true
 }catch(e){G.toast('这次没能存下，请在设置中导出备份并检查可用空间。',4800);return false}
}
G.save=(opts)=>{
 G.refreshHouseControls?.()
 if(!opts?.silent)G.refresh?.()
 if(savePending)return saveChain
 savePending=true
 saveChain=saveChain.then(()=>{savePending=false;return persistOnce()})
 return saveChain
}
G.load=async()=>{
 let data
 const account=await G.accounts.boot()
 if(account){G.initialHouse=account.house;data=account.garden}
 else if(window.isNativeGarden){
  const loaded=await G.native({action:'load'})
  if(!loaded.ok)throw Error('本机存档暂不可用，请解锁后重新打开')
  if(loaded.data)data=JSON.parse(loaded.data)
 }else{
  try{db=await getDB()}catch(e){db=null}
  if(db)data=await transact()
  if(!data)try{
   const source=localStorage.getItem(storageKey)
   if(source!==null){
    const candidate=JSON.parse(source)
    if(!candidate||typeof candidate!=='object'||Array.isArray(candidate))throw Error('invalid legacy data')
    data=candidate
    if(db)legacySource=source
   }
  }catch(e){offline=true;legacyInvalid=true}
 }
 G.s=G.upgrade(data)
 if(offline&&!db)G.toast('浏览器未允许本机存储，离开前请先导出备份。',4400)

}
// Keep the existing account, journey and artwork identifiers while compacting bundled sprite images.
G.upgrade=data=>{
 const s=Object.assign(G.defaults(),data||{})
 s.artworks=Array.isArray(s.artworks)?s.artworks:[]
 s.stories=Array.isArray(s.stories)?s.stories:[]
 s.events=Array.isArray(s.events)?s.events.slice(0,360):[]
 for(const item of s.artworks){
  const dest=/^art\/objects\/(sea|forest|town|hill)\.webp$/.exec(item.image||'')?.[1]
  if(dest)item.image='sprite:'+dest
  else if(item.image)item.image=G.compactImage(item.image)
 }
 if(!s.revision){
  for(const item of s.events){
   if(typeof item.text==='string')item.text=item.text.replaceAll('\u4e09\u53f6\u8349','紫色薰衣草').replaceAll('\u56db\u53f6\u8349','蓝色薰衣草')
  }
 }
 if(!G.farm.valid(s.farm))s.farm=G.farm.fresh()
 G.trail.migrate(s)
 s.revision=5
 const dests=G.destinations||{sea:1,forest:1,town:1,hill:1}
 s.songs=Array.isArray(s.songs)?s.songs.filter(x=>x&&typeof x.dest==='string'&&Object.hasOwn(dests,x.dest)):[]
 s.track=Number.isInteger(s.track)?Math.min(s.songs.length,Math.max(0,s.track)):0
 s.loop=!!s.loop
 return s
}
G.register=obj=>Object.assign(routes,obj)
G.current=()=>stack.at(-1)?.key
G.params=()=>stack.at(-1)?.params||{}
G.depth=()=>stack.length
function draw(){
 if(typeof dispose==='function')dispose()
 dispose=null
 const top=stack.at(-1)
 layer.replaceChildren()
 $('#scene').inert=!!top
 $('#intro').inert=!!top
 if(!top){
  G.refresh?.()
  if(lastFocus?.isConnected)try{lastFocus.focus({preventScroll:true})}catch{}
  lastFocus=null
  return
 }
 const root=document.createElement('section')
 root.className='page';root.dataset.page=top.key;root.tabIndex=-1
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','false')
 layer.append(root)
 dispose=routes[top.key](root,top.params)
 root.setAttribute("aria-label",root.querySelector("h1,h2,h3")?.textContent||"庭院")
 const sc=root.querySelector('.panel-body')
 if(top.scroll&&sc)sc.scrollTop=top.scroll
 if(!root.contains(document.activeElement))root.focus({preventScroll:true})
}
G.go=(key,params={})=>{
 if(G.calm)return
 if(!routes[key]){console.warn('Unknown page',key);return}
 if(!stack.length)lastFocus=document.activeElement
 else stack.at(-1).scroll=layer.querySelector('.panel-body')?.scrollTop||0
 stack.push({key,params});draw()
}
G.replace=(key,p={})=>{stack.pop();G.go(key,p)}
G.redraw=draw
G.back=()=>{stack.pop();draw()}
G.close=()=>{stack.length=0;draw()}
G.panel=(r,title,body,o={})=>{
 r.setAttribute('aria-label',title)
 r.innerHTML=`<div class="shade ${o.full?'full':''}"><article class="panel ${o.cls||''}"><header class="panel-head">
 ${stack.length>1?`<button class="circle" data-back aria-label="返回">${G.icon('chevron-left',22)}</button>`:'<span class="stub"></span>'}
 <h2>${G.esc(title)}</h2><button class="circle" data-close aria-label="关闭">${G.icon('x',21)}</button></header>
 <div class="panel-body">${body}</div></article></div>`
 return r.querySelector('.panel-body')
}
app.addEventListener('click',e=>{
 const target=e.target.closest('[data-go],[data-back],[data-close]')
 if(!target||e.defaultPrevented)return
 if(target.hasAttribute('data-go'))G.go(target.dataset.go)
 else if(target.hasAttribute('data-back'))G.back()
 else G.close()
})
layer.addEventListener('dblclick',e=>{if(e.target.matches('.shade,.page,.panel'))G.back()})
document.addEventListener('keydown',e=>{if(!app.hidden&&!document.querySelector('dialog[open]')&&e.key==='Escape'&&stack.length){if(document.activeElement?.matches('input,textarea'))document.activeElement.blur();else G.back()}})
G.native=async obj=>{try{return await window.webkit.messageHandlers.garden.postMessage(obj)}catch{return {ok:false}}}
// Serialize changes so a pending native schedule cannot overtake a pause.
let notification=Promise.resolve()
G.schedule=(silent=false)=>notification=notification.then(async()=>{
 if(!window.isNativeGarden)return
 const hour=new Date(G.s.trip?.at).getHours(), start=G.s.restFrom??22, end=G.s.restTo??8
 const quiet=start>end?(hour>=start||hour<end):(hour>=start&&hour<end)
 if(start!==end&&!quiet&&!G.calm&&!G.hush&&G.s.notify&&G.s.trip?.at>Date.now()){
  const ans=await G.native({action:'schedule',at:G.s.trip.at,title:'庭院来信',body:'明信片已放在信箱里，什么时候看都可以。'})
  if(!ans.ok&&!silent)G.toast('提醒没有开启，回到庭院也可以收信。')
 }else await G.native({action:'cancel'})
})
G.share=async(name,data)=>{
 if(window.isNativeGarden){const a=await G.native({action:'share',name,data});return !!a.ok}
 let blob
 if(data.startsWith('data:')){
  const [header,encoded]=data.split(','),bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  blob=new Blob([bytes],{type:header.split(/[:;]/)[1]})
 }else blob=new Blob([data],{type:name.endsWith('.txt')?'text/plain':'application/json'})
 const file=new File([blob],name,{type:blob.type})
 if(navigator.canShare?.({files:[file]})&&navigator.maxTouchPoints){
  try{await navigator.share({files:[file]});return true}catch(e){if(e.name==='AbortError')return false}
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);return true
}
// Tiny music-box phrases & natural soundscapes. All sound is synthesized locally after the first gesture.
let ac,bus,noise,interval,ambient='off',soundscape,previewRain=null
let sleepUntil=0,sleepTimer=null,sleepAtten=1
function tone(freq,t,len,power,kind='sine',output=bus){
 const n=ac.createOscillator(),g=ac.createGain()
 n.type=kind;n.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(power,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 n.connect(g);g.connect(output);n.start(t);n.stop(t+len+.03)
}
function sweep(f0,f1,t,len,power,kind='sine',output=bus){
 const n=ac.createOscillator(),g=ac.createGain()
 n.type=kind;n.frequency.setValueAtTime(f0,t);n.frequency.exponentialRampToValueAtTime(f1,t+len*.85)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(power,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 n.connect(g);g.connect(output);n.start(t);n.stop(t+len+.03)
}
function rustle(time,len,power,cut,output=bus){
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=cut;g.gain.value=.0001
 g.gain.exponentialRampToValueAtTime(power,time+.014);g.gain.exponentialRampToValueAtTime(.0001,time+len)
 n.connect(f);f.connect(g);g.connect(output);n.start(time);n.stop(time+len+.005)
}
G.sound=k=>{
 if(app.hidden||!ac||G.s.muted||document.hidden||(G.calm&&!['happy','pet'].includes(k)))return
 const t=ac.currentTime
 if(k==='pick'){rustle(t,.16,.18,3100);tone(740+Math.random()*170,t,.26,.115);return}
 if(k==='pond'){rustle(t,.08,.055,2500);sweep(520,1060,t,.13,.15,'sine');tone(1560,t+.04,.28,.045,'sine');return}
 if(k==='pet'){sweep(150,185,t,.24,.095,'triangle');tone(1318.5,t+.03,.32,.072,'sine');tone(2637,t+.03,.18,.024,'sine');return}
 if(k==='buy'){rustle(t,.12,.42,510);tone(335,t,.15,.48,'triangle');tone(520,t+.1,.2,.23);return}
 const notes={letter:[523,659,784,1047],travel:[392,523,659,784],start:[523,784,659],happy:[880,1047],tap:[620]}[k]||[587]
 notes.forEach((f,i)=>{tone(f,t+i*.16,.54,.205);tone(f*2,t+i*.16,.25,.04)})
}
let loops=[]
let track
G.stopShower=()=>{if(track){track.pause();track.removeAttribute('src');track.load();track=null}}
G.playShower=(volume,fail)=>{
 G.stopShower()
 const player=track=new Audio('art/shower.mp3')
 player.loop=true;player.volume=volume/100
 player.play().catch(()=>{if(track===player){G.stopShower();fail()}})
 return player
}
G.isRaining=()=>previewRain===null?G.s?.ambience==='rain':!!previewRain
// The temporary mix never touches the user's saved volume or ambience.
G.previewRain=on=>{
 if(on)wake()
 if(on&&(G.s.muted||!G.s.vol))return false
 if(!ac){
  if(on)G.playShower(G.s.vol,()=>{
   previewRain=false
   $('#calm-rain').setAttribute('aria-pressed','false')
   $('#calm-status').textContent='当前设备暂时无法播放雨声。'
   G.appearance()
  })
  else G.stopShower()
 }
 previewRain=on
 G.audio()
 G.appearance?.()
 return true
}
G.sleepLeft=()=>sleepUntil>Date.now()?Math.ceil((sleepUntil-Date.now())/60000):0
G.setSleep=mins=>{
 clearInterval(sleepTimer);sleepTimer=null
 sleepAtten=1
 if(!mins||mins<=0){sleepUntil=0;G.audio();return 0}
 wake()
 sleepUntil=Date.now()+mins*60000
 sleepTimer=setInterval(()=>{
  const rem=sleepUntil-Date.now()
  if(rem<=0){
   clearInterval(sleepTimer);sleepTimer=null;sleepUntil=0;sleepAtten=0
   G.musicPause?.()
   if(G.s&&G.s.ambience!=='off'){G.s.ambience='off';G.save({silent:true})}
   G.audio()
   setTimeout(()=>{sleepAtten=1;G.audio();G.appearance?.();G.onSleepEnd?.()},350)
   return
  }
  if(rem<6000){sleepAtten=Math.max(0,rem/6000);G.audio()}
 },500)
 G.audio()
 return mins
}
G.audio=()=>{
 if(G.s&&(G.s.muted||!G.s.vol||G.app.hidden||document.documentElement.classList.contains('shield')))G.kitten?.silence()
 else if(G.s)G.kitten?.volume(G.s.vol)
 if(track&&G.calm)track.volume=G.s.vol/100
 if(!ac||!G.s)return
 bus.gain.setTargetAtTime(app.hidden||!G.soundReady||document.documentElement.classList.contains("shield")||G.s.muted||document.hidden?0:(G.s.vol/100)*sleepAtten,ac.currentTime,.05)
 const a=previewRain===null?G.s.ambience:previewRain?'rain':'off'
 if(ambient===a)return
 ambient=a;clearInterval(interval)
 const now=ac.currentTime
 if(soundscape){
  soundscape.gain.setTargetAtTime(0,now,.09)
  loops.forEach(l=>l.stop(now+.55));loops=[];soundscape=null
 }
 G.appearance?.()
 if(a==='off')return
 soundscape=ac.createGain()
 soundscape.gain.value=0
 soundscape.gain.setTargetAtTime(1,now,previewRain ? .42 : .13)
 soundscape.connect(bus)
 const loop=(f,vol,type)=>{
  const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain()
  n.buffer=noise;n.loop=true;b.type=type;b.frequency.value=f;g.gain.value=vol;n.connect(b);b.connect(g);n.connect(soundscape);n.start();loops.push(n)
 }
 if(a==='rain'){loop(2400,.135,'bandpass');loop(540,.28,'lowpass')}
 if(a==='wood')loop(440,.26,'lowpass')
 if(a==='fire')loop(280,.41,'lowpass')
 interval=setInterval(()=>{
  if(document.hidden||G.s.muted)return
  const t=ac.currentTime,r=Math.random()
  if(a==='rain')rustle(t,.13,.065,2200+r*5000,soundscape)
  if(a==='fire'&&r>.4)rustle(t,.06+r*.16,.055+r*.15,1800*r,soundscape)
  if(a==='wood'&&r>.95){tone(1450+r*360,t,.18,.048,'sine',soundscape);tone(1940+r*250,t+.11,.23,.034,'sine',soundscape)}
 },a==='rain'?82:240)
}
function wake(){
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
   const buf=noise.getChannelData(0)
   for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
  if(G.s)G.audio()
 }catch{}
}
G.audioBus=()=>{allowAudio();return {ac,bus}}
const allowAudio=()=>{G.soundReady=true;wake()}
app.addEventListener('pointerdown',allowAudio,{passive:true})
app.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))allowAudio()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&track&&G.calm){G.previewRain(false);$('#calm-rain').setAttribute('aria-pressed','false')}
 if(ac&&!document.hidden)wake()
 else G.audio()
 if(!document.hidden&&G.s)G.tick?.()
})
if(location.protocol!=='file:'){
 const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)
 if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}),{once:true})
}
})();
