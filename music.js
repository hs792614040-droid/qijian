(function(){
'use strict'
const {pic,icon}=G
// Opening sequence. Unfold the paper, reveal the cat, then let the cover take over.
const film=G.$('#prologue'),intro=G.$('#intro')
let endFilm
function reveal(){
 clearTimeout(endFilm)
 document.documentElement.classList.toggle('reduce',!!G.s?.reduce)
 film.hidden=true;intro.inert=false
 intro.classList.remove('behind')
}
G.openLetter=(replay=false)=>{
 film.querySelector('.postcard i').innerHTML=pic('mailcat',120)
 if(G.s.reduce&&!replay)return reveal()
 if(replay)document.documentElement.classList.remove('reduce')
 intro.classList.add('behind');intro.inert=true
 film.hidden=false
 film.classList.remove('running');void film.offsetHeight;film.classList.add('running')
 clearTimeout(endFilm);endFilm=setTimeout(reveal,2650)
}
G.$('#skip-film').onclick=reveal
document.addEventListener('keydown',e=>{
 if(!G.app.hidden&&!document.querySelector('dialog[open]')&&!film.hidden&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();reveal()}
})

const songNames={
 sea:['听潮来信','白帆向南','贝壳里的夜','午后退潮','海盐风筝','蓝色灯塔'],
 forest:['松针落雨','林间慢步','橡果摇篮','鹿与苔藓','风吹蕨叶','月下的树洞'],
 town:['黄昏风铃','灯火石桥','猫的圆舞曲','窗台上的月亮','纸船靠岸','邮差的口琴'],
 hill:['半山云影','雾里采茶','云的边界','远山听风','茶盏微凉','星落山谷'],
 lake:['朝雾初散','旧船票','橙花渡口','一圈涟漪','湖心小岛','玻璃温室']
}
const metaFor=i=>G.s.songs[i-1]
G.trackTitle=i=>{
 const d=metaFor(i)
 if(!d)return '薰衣草序曲'
 const list=songNames[d.dest],idx=G.s.songs.slice(0,i-1).filter(x=>x.dest===d.dest).length
 return list[idx%list.length]+(idx>=list.length?' · 变奏 '+Math.floor(idx/list.length):'')
}
G.unlockSong=trip=>{
 const s=G.s
 if(!s.inv.disc||s.discSince>trip.at||trip.song||s.songs.some(x=>x.id===trip.id))return
 trip.song=s.songs.push({dest:trip.dest,id:trip.id,at:trip.at})
 G.log('花信留声机收录了《'+G.trackTitle(trip.song)+'》')
 if(!playing){s.track=trip.song;elapsed=0}
 if(G.current()==='music')G.redraw()
}

// The score is generated deterministically by destination and record number.
// Chord tones on accented beats, with separate upper melody, bass and broken chords.
const patterns=[
 [0,2,4,7,4,2,4,2],[0,4,7,9,7,4,2,4],[0,2,4,2,7,4,2,4],[0,4,2,4,7,9,7,4]
]
const progressions=[[0,4,5,2,3,0,3,4],[0,2,3,0,5,2,3,4],[5,3,0,4,5,3,4,0],[0,5,1,4,2,5,3,4],[3,4,2,5,1,4,0,0]]
const motifs=[
 [4,7,8,7,4,2,1,2],[7,8,11,8,7,4,2,1],[2,4,5,4,7,5,4,2],[4,2,0,2,4,7,4,2],
 [7,4,2,1,0,2,4,7],[0,2,4,7,9,7,8,7],[8,7,4,2,4,2,0,1],[0,4,7,8,7,2,4,1]
]
function score(i){
 const d=metaFor(i),place=d?Object.keys(songNames).indexOf(d.dest)+1:0
 let seed=(i+1)*13007+place*7133
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const base=[60,62,57,65,58,63,55][(i+place*2)%7]
 const beat=60/([70,79,64,85,73,68][place]+i%7-3)
 const scale=[0,2,4,5,7,9,11]
 const deg=v=>base+12*Math.floor(v/7)+scale[(v%7+7)%7]
 const bank=Array.from({length:4},(_,j)=>motifs[(Math.floor(rnd()*8)+j)%8])
 const events=[]
 const add=(t,key,amp,dur,kind)=>events.push({t:t*beat,f:440*2**((deg(key)-69)/12),amp:amp*(.9+rnd()*.15),dur:beat*dur,kind})
 for(let bar=0;bar<24;bar++){
  const phrase=bar>>3,t=bar*4
  const c=bar===23?0:progressions[(place+phrase+i)%5][bar%8]
  const shape=patterns[(i+place+phrase)%4]
  const part=bank[[0,1,0,2,3,1,0,2][bar%8]]
  add(t,c-14,.145,3.8,0)
  if(bar!==23)add(t+2,c-10,.078,1.95,0)
  for(let j=0;j<8;j++){
   const offset=t+j*.5
   if(bar===23&&j>3)break
   if(j%2||phrase===1)add(offset+.018,c+shape[j]-7,.064,1.6,1)
   if(bar===23)continue
   if(j===0||j===3||j===4||j===6||(phrase===1&&j===1)){
    if(j===6&&bar%4===3)continue
    let key=j===0||j===4?c+([0,2,4][(bar+j+phrase+i)%3]):part[j]
    if(j===3&&rnd()>.65)key=part[1]
    if(key<3)key+=7
    add(offset,key,.135,j===0?1.85:1.25,2)
    if(phrase===1&&j===0)add(offset+.02,key+7,.025,2.2,2)
   }
  }
  if(bar===23){add(t,7,.13,3.8,2);add(t+.14,4,.07,3.5,1)}
 }
 return {events:events.sort((a,b)=>a.t-b.t),length:beat*96,timbre:(place+i)%3}
}
let playing=false,elapsed=0,start=0,clock=null,ac=null,output=null,current=null,cursor=0,active=null,calmPaused=false
const duration=()=>current?.length||0
const position=()=>playing?Math.max(0,ac.currentTime-start):elapsed
function hit(note,at,style){
 const voice=ac.createGain()
 voice.connect(output)
 const {f,dur,amp,kind}=note
 const atk=kind===0?.065:.016
 voice.gain.setValueAtTime(0,at)
 voice.gain.linearRampToValueAtTime(amp,at+atk)
 voice.gain.exponentialRampToValueAtTime(amp*.33,at+dur*.39)
 voice.gain.exponentialRampToValueAtTime(.0001,at+dur)
 const partials=kind===0?[1,.14]:kind===1?[1,.19,.045]:[[1,.28,.09],[1,.1,.04,.025],[1,.22,.16]][style]
 partials.forEach((power,k)=>{
  const osc=ac.createOscillator(),weight=ac.createGain()
  osc.type='sine';osc.frequency.value=f*(1+k)*(k===2?1.001:1)
  weight.gain.value=power;osc.connect(weight);weight.connect(voice)
  osc.start(at);osc.stop(at+dur+.02)
 })
}
function stop(){
 if(playing)elapsed=position()
 playing=false
 clearInterval(clock)
 if(output&&ac){
  const old=output
  old.gain.setTargetAtTime(0,ac.currentTime,.015)
  setTimeout(()=>old.disconnect(),120);output=null
 }
 active?.()
}
function pump(){
 if(G.s.muted||!G.s.vol){stop();return}
 const now=position()
 if(now>=duration()){
  if(document.hidden){stop();elapsed=0;return}
  const next=G.s.loop?G.s.track:(G.s.track+1)%(G.s.songs.length+1)
  choose(next,true);return
 }
 while(cursor<current.events.length&&current.events[cursor].t<now+.32){
  const ev=current.events[cursor++]
  if(ev.t>=now-.05)hit(ev,Math.max(ac.currentTime+.005,start+ev.t),current.timbre)
 }
 active?.()
}
function play(silent=false){
 const audio=G.audioBus()
 ac=audio.ac
 if(!ac||!audio.bus){if(!silent)G.toast('声音没有打开，请再轻点一次。');return}
 if(G.s.muted||!G.s.vol){if(!silent)G.toast('请先开启音量。');return}
 current=score(G.s.track)
 if(elapsed>=duration())elapsed=0
 output=ac.createGain();output.gain.value=.82;output.connect(audio.bus)
 start=ac.currentTime-elapsed+.035
 cursor=0;playing=true;clock=setInterval(pump,100);pump()
}
function choose(i,silent=false){
 stop();G.s.track=i;elapsed=0;current=score(i);G.save({silent});play(silent);active?.()
}
G.musicReset=()=>{calmPaused=false;stop();elapsed=0;current=null}
G.musicPause=()=>{calmPaused=false;stop()}
G.musicCalm=on=>{
 if(on){if(playing){calmPaused=true;stop()}else calmPaused=false}
 else if(calmPaused){calmPaused=false;if(!G.s.muted&&G.s.vol)play(true)}
}
G.onSleepEnd=()=>active?.()
const mark=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const sym=(s)=>`<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true"><path d="${{start:'M6 3 L21 12 6 21Z',pause:'M5 4h5v16H5zm9 0h5v16h-5z',next:'M4 4L16 12 4 20ZM17 4h3v16h-3Z',prev:'M20 4L8 12 20 20ZM4 4h3v16H4Z'}[s]}"/></svg>`
const sleepSteps=[0,15,30,45]
let chosenSleep=0
function music(root){
 const s=G.s,n=s.songs.length+1
 if(!playing)current=score(s.track)
 const owned=!!s.inv.disc
 if(!G.sleepLeft?.())chosenSleep=0
 const body=G.panel(root,'花信留声机',`<div class="music-room">
 <div class="turntable"><div class="grooves"></div><div class="wax">${pic('disc',182)}</div><div class="tonearm"><i></i></div><div class="brass">花 信</div></div>
 <h3 class="songname"></h3><p class="origin"></p>
 <div class="timebar"><time></time><input type="range" min="0" step=".1" aria-label="歌曲进度"><time></time></div>
 <div class="transport"><button aria-label="上一首" data-song="prev" ${n===1?'disabled':''}>${sym('prev')}</button><button class="playbtn" data-song="play"></button><button aria-label="下一首" data-song="next" ${n===1?'disabled':''}>${sym('next')}</button></div>
 <div class="record-vol"><button data-song="sound" aria-label="切换静音"></button><input aria-label="音量" type="range" min="0" max="100" value="${s.vol}"><b></b></div>
 <div class="phonograph-opts">
  <button class="chip" data-song="loop" aria-pressed="${!!s.loop}">${icon('repeat-2',16)}<span>${s.loop?'单曲循环':'列表循环'}</span></button>
  <button class="chip" data-song="sleep" aria-pressed="${!!G.sleepLeft?.()}">${icon('moon',16)}<span class="sleep-label"></span></button>
 </div>
 <div class="library-title"><h3>我的唱片</h3><span>${n} 首</span></div>
 ${!owned?`<button class="buy-disc" data-song="buy">${pic('disc',47)}<span>拾音唱片<small>买一次，每次旅行回来多一首歌</small></span><b>去商店 ${icon('chevron-right',15)}</b></button>`:
 `<button class="buy-disc" data-go="trip">${pic('walk',46)}<span>拾音唱片已放好<small>无需装包，小猫会替你收集旋律。</small></span><b>${s.trip?'看旅途':'去旅行'} ${icon('chevron-right',15)}</b></button>`}
 ${Array.from({length:n},(_,i)=>`<button class="song-row" data-index="${i}">${pic(i?metaFor(i).dest:'clover',40)}<span>${G.trackTitle(i)}</span><small>${i?G.destinations[metaFor(i).dest].name:'庭院'}</small><i></i></button>`).join('')}</div>`,{full:true,cls:'phonograph'})
 const $=sel=>body.querySelector(sel),range=$('.timebar input'),vol=$('.record-vol input')
 let seeking=false,prevState
 const draw=()=>{
  const sl=G.sleepLeft?.()||0
  const key=[s.track,playing,s.vol,s.muted,!!s.loop,sl].join()
  if(key!==prevState){
   prevState=key
   $('.songname').textContent=G.trackTitle(s.track)
   $('.origin').textContent=(s.track?G.destinations[metaFor(s.track).dest].name+' · 旅途拾音':'庭院 · 初遇')+'　'+(s.track+1)+' / '+n
   $('.playbtn').innerHTML=sym(playing?'pause':'start')
   $('.playbtn').setAttribute('aria-label',playing?'暂停':'播放')
   $('.turntable').classList.toggle('playing',playing)
   $('.record-vol button').innerHTML=icon(s.muted||!s.vol?'volume-x':'volume-2',20)
   $('.record-vol b').textContent=s.muted?'静音':s.vol+'%'
   vol.value=s.vol
   const loopBtn=$('[data-song="loop"]'),sleepBtn=$('[data-song="sleep"]')
   loopBtn.setAttribute('aria-pressed',!!s.loop)
   loopBtn.querySelector('span').textContent=s.loop?'单曲循环':'列表循环'
   sleepBtn.setAttribute('aria-pressed',sl>0)
   sleepBtn.querySelector('.sleep-label').textContent=sl>0?`伴眠 · ${sl} 分`:'伴眠定时'
   const d=duration();range.max=d;$('.timebar time:last-child').textContent=mark(d)
   body.querySelectorAll('.song-row').forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===s.track)
    b.querySelector('i').innerHTML=sym(i===s.track&&playing?'pause':'start')
   })
  }
  if(!seeking)range.value=position()
  $('.timebar time').textContent=mark(+range.value)
 }
 active=draw;draw()
 const sleepClock=setInterval(()=>{if(G.sleepLeft?.())draw()},15000)
 range.oninput=()=>{seeking=true;draw()}
 range.onchange=()=>{const pos=+range.value,was=playing;seeking=false;stop();elapsed=pos;if(was)play();draw()}
 range.onpointercancel=()=>{seeking=false}
 vol.oninput=()=>{s.vol=+vol.value;s.muted=false;G.audio();draw()}
 vol.onchange=()=>G.save()
 body.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(b.hasAttribute('data-index')){
   if(+b.dataset.index===s.track)playing?stop():play()
   else choose(+b.dataset.index)
  }
  switch(b.dataset.song){
   case 'buy':G.go('shop',{tab:'prop',key:'disc'});break
   case 'prev':case 'next':choose((s.track+n+(b.dataset.song==='prev'?-1:1))%n);break
   case 'play':playing?stop():play();break
   case 'sound':s.muted=!s.muted;G.audio();G.save();draw();break
   case 'loop':s.loop=!s.loop;G.save({silent:true});draw();G.toast(s.loop?'已切换为单曲循环':'已切换为列表循环',1500);break
   case 'sleep':{
    const cur=G.sleepLeft?.()?chosenSleep:0
    const next=sleepSteps[(sleepSteps.indexOf(cur)+1)%sleepSteps.length]
    chosenSleep=next;G.setSleep(next);draw()
    G.toast(next?`${next} 分钟后声音会轻轻隐去`:'已关闭伴眠定时',1800)
    break
   }
  }
 }
 return ()=>{active=null;clearInterval(sleepClock)}
}
G.register({music})
})();
