(()=>{
'use strict'
const { $,icon:I }=G
// Each page has one particle field. Position and velocity are measured in CSS pixels.
let frame,resize,observer,active,kind,running=false
const garden=$('#garden-sky')
const wide=matchMedia('(min-width: 500px) and (min-aspect-ratio: 6/5)')
const floor=$('#scene')
const rand=Math.random,tau=2*Math.PI
const fire=document.createElement('canvas')
fire.width=fire.height=64
const light=fire.getContext('2d'),glow=light.createRadialGradient(32,32,0,32,32,32)
for(const [d,c] of [[0,'#ffffef'],[.09,'#fffac3'],[.16,'#ffdf77aa'],[.42,'#ffb83136'],[1,'#ffae1800']])glow.addColorStop(d,c)
light.fillStyle=glow;light.fillRect(0,0,64,64)
let cursor=null
document.addEventListener('pointermove',e=>{cursor={x:e.clientX,y:e.clientY,t:performance.now()}},{passive:true})
G.climate=(canvas,mode)=>{
 cancelAnimationFrame(frame);resize?.disconnect();observer?.disconnect()
 active=canvas;kind=mode;running=false
 if(!canvas)return
 const c=canvas.getContext('2d')
 if(!c)return
 c.clearRect(0,0,canvas.width,canvas.height)
 if(G.s.reduce||document.hidden)return
 let w=1,h=1,drops=[],last=0,seen=false,litAt=null
 const shower=mode==='rain',sky=mode==='stars',flake=mode==='winter',petal=['spring','fall'].includes(mode)
 const setup=()=>{
  const d=Math.min(devicePixelRatio||1,1.5)
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
  const number=Math.round(Math.min(1.4,Math.max(.48,(w*h)/830000))*(shower?205:sky?105:flake?125:petal?33:47))
  drops=Array.from({length:number},()=>({x:rand()*w,y:rand()*h,r:rand(),p:rand()*tau,v:rand(),dx:0,dy:0}))
 }
 function loop(now){
  if(!running)return
  frame=requestAnimationFrame(loop)
  if(now-last<30)return
  const dt=Math.min(.06,(now-last)/1000),t=now/1000;last=now
  c.clearRect(0,0,w,h)
  const box=canvas.getBoundingClientRect(),track=cursor&&now-cursor.t<1300&&mode!=='stars'
  for(const p of drops){
   const a=p.p+t*(.6+p.v)
   if(track&&!shower){
    const x=p.x+box.left-cursor.x,y=p.y+box.top-cursor.y,d=x*x+y*y
    if(d<17000){p.dx+=x*dt*4;p.dy+=y*dt*4}
   }
   p.dx*=.92;p.dy*=.92
   const drift=shower?-(44+75*p.v):sky?0:Math.sin(a)*9+(petal||flake?18:0)
   const fall=shower?290+510*p.v:sky?0:petal||flake?21+p.v*53:Math.cos(a)*6-3
   p.x+=(drift+p.dx)*dt;p.y+=(fall+p.dy)*dt
   if(p.y>h+24){p.y=-24;p.x=rand()*w}
   if(p.y< -25)p.y=h+20
   if(p.x>w+20)p.x=-20
   if(p.x< -20)p.x=w+20
   if(shower){
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-3*p.v,p.y+21*p.v)
    c.strokeStyle='#f6fcff';c.lineWidth=.45+p.r;c.globalAlpha=.12+p.r*.25;c.stroke()
   }else if(petal||flake){
    c.beginPath();c.globalAlpha=.4+p.r*.56
    c.fillStyle=flake?'#fff':mode==='fall'?(p.r>.45?'#dc722e':'#ffc654'):(p.r>.6?'#ffafbe':'#ffecf2')
    c.ellipse(p.x,p.y,(flake?1:3)*(1+p.r),flake?1+p.r*1.8:.55+Math.abs(Math.sin(a))*2.8,a,0,tau);c.fill()
   }else{
    const sz=(sky?5:9)+p.r**3*(sky?19:25)
    c.globalAlpha=(.55+.44*Math.sin(a))*(mode==='stars'?.95:.8)
    c.drawImage(fire,p.x-sz/2,p.y-sz/2,sz,sz)
   }
  }
  if(sky||(mode==='veranda'&&document.documentElement.classList.contains('night'))){
   if(litAt===null)litAt=t
   const k=((t-litAt+11.35)%13)/1.4
   if(k<1){
    const x=w*(.65-.31*k),y=h*(.07+.29*k)
    c.globalAlpha=Math.sin(k*Math.PI);c.beginPath();c.moveTo(x,y)
    const g=c.createLinearGradient(x,y,x+w*.09,y-h*.085)
    g.addColorStop(0,'#fff8c9');g.addColorStop(1,'#fff0d000')
    c.lineTo(x+w*.09,y-h*.085);c.lineWidth=1.4;c.strokeStyle=g;c.stroke()
    c.drawImage(fire,x-10,y-10,20,20)
   }
  }
  if(canvas===garden&&mode!=='inside'&&wide.matches){
   for(let i=0;i<4;i++){
    const p=(t*.53+i*.25)%1
    c.globalAlpha=(1-p)*.63;c.beginPath();c.strokeStyle='white';c.lineWidth=1
    c.ellipse(w*.245,h*.572,3+w*.043*p,2+h*.017*p,0,0,tau);c.stroke()
   }
  }
  c.globalAlpha=1
 }
 function resume(){
  running=seen&&!document.hidden&&!G.s.reduce&&!document.documentElement.classList.contains('shield')
  cancelAnimationFrame(frame);if(running)frame=requestAnimationFrame(loop)
 }
 resize=new ResizeObserver(setup);resize.observe(canvas);setup()
 observer=new IntersectionObserver(entries=>{if(canvas!==active)return;seen=entries[0].isIntersecting;resume()});observer.observe(canvas)
}
function gardenScene(){
 if(G.app.hidden)return
 const place=floor.dataset.where,season=floor.dataset.season
 const inside=place==='home',dark=document.documentElement.classList.contains('night')
 const name=inside?(dark?'lamplit':'loft'):dark?'dusk':({winter:'frost',fall:'maple',summer:'midsummer',spring:'courtyard'})[season]
 const activeSeason=G.s.theme==='auto'&&G.s.season==='auto'?'auto':dark?'night':season
 document.querySelectorAll('.season-strip button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q==='season:'+activeSeason))
 const art='art/'+name+'.webp'
 if($('#wide-view').getAttribute('srcset')!==art)$('#wide-view').srcset=art
 const mode=inside?'inside':floor.classList.contains('raining')?'rain':floor.dataset.sky==='snow'?'winter':dark?'night':season==='winter'?'summer':season
 if(kind!==mode||active!==garden)G.climate(garden,mode)
}
G.landscape=gardenScene
new MutationObserver(gardenScene).observe(floor,{attributes:true,attributeFilter:['class','data-season','data-sky','data-where','hidden']})
new MutationObserver(gardenScene).observe(G.app,{attributes:true,attributeFilter:['hidden']})
new MutationObserver(()=>{
 if(!G.s)return
 if(!G.app.hidden)gardenScene()
 if(active)G.climate(active,kind)
}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',()=>{if(active)G.climate(active,kind)})
// Local ambient mix. Independent channels and short gain ramps avoid sudden changes.
const init=[25,16,24,44]
let ac,master,channels=[],timers=[],tick=0
G.mix={
 levels:[...init],on:false,
 level(k){if(this.on&&ac)master.gain.setTargetAtTime(.65*k,ac.currentTime,.24)},
 set(i,v){this.levels[i]=v;channels[i]?.gain.setTargetAtTime(v/100,ac.currentTime,.07)},
 reset(){init.forEach((v,i)=>this.set(i,v))},
 stop(){
  timers.forEach(clearInterval);timers=[];this.on=false
  if(!ac)return
  const old=ac;master.gain.setTargetAtTime(0,ac.currentTime,.035)
  channels=[];ac=null;setTimeout(()=>old.close().catch(()=>{}),230)
 },
 async play(){
  if(ac)return
  const context=ac=new (window.AudioContext||window.webkitAudioContext)()
  master=ac.createGain();master.gain.value=0;master.connect(ac.destination)
  await context.resume();if(context!==ac)return
  this.on=true
  channels=this.levels.map(v=>{const g=ac.createGain();g.gain.value=v/100;g.connect(master);return g})
  master.gain.setTargetAtTime(.65,ac.currentTime,.35)
  for(let i=0;i<2;i++){
   const buf=ac.createBuffer(2,ac.sampleRate*6,ac.sampleRate)
   for(let j=0;j<2;j++){const a=buf.getChannelData(j);for(let k=0;k<a.length;k++)a[k]=rand()*2-1}
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter()
   filter.type=i?'bandpass':'lowpass';filter.frequency.value=i?1460:430
   source.buffer=buf;source.loop=true;source.connect(filter).connect(channels[i]);source.start()
   const breeze=ac.createOscillator(),amount=ac.createGain()
   breeze.frequency.value=i?.22:.07;amount.gain.value=i?260:175
   breeze.connect(amount).connect(filter.frequency);breeze.start()
  }
  const tone=(f,bell,lag=0)=>{
   const at=ac.currentTime+lag
   const pan=ac.createStereoPanner();pan.pan.value=rand()*.8-.4;pan.connect(channels[bell?2:3])
   const partials=bell?[1,2.74,4.12]:[1,2.001,3.012,4.02]
   partials.forEach((ratio,j)=>{
    const osc=ac.createOscillator(),en=ac.createGain()
    osc.frequency.value=f*ratio
    en.gain.setValueAtTime(.00001,at);en.gain.exponentialRampToValueAtTime((bell?.067:.155)*.28**j,at+(bell?.012:.04))
    en.gain.exponentialRampToValueAtTime(.00001,at+4.8/(1+j*.45))
    osc.connect(en).connect(pan);osc.start(at);osc.stop(at+5)
   })
  }
  tick=0
  const notes=[62,66,69,76,73,69,66,64,59,62,66,73,69,66,62,57,55,62,67,71,74,71,69,66,57,64,69,73,76,73,69,64]
  const play=()=>{
   const n=notes[tick%notes.length]
   if(tick%8!==7)tone(440*2**((n-69)/12),false)
   if(tick%8===0)tone(220*2**((n-69)/12),false,.07)
   tick++
  }
  const ring=()=>{tone([880,1108.73,1318.51,1479.98][Math.floor(rand()*4)],true);tone(987.77,true,.43)}
  play();ring()
  timers.push(setInterval(play,850),setInterval(ring,10700))
 }
}
})()


// Draw the condensation into its own low-resolution layer, keeping the landscape untouched.
G.mist=canvas=>{
 const c=canvas.getContext('2d'),img=new Image()
 let pointer=null,prev,clear=false
 const paint=()=>{
  const w=canvas.width,h=canvas.height
  c.clearRect(0,0,w,h)
  if(clear)return
  c.save()
  if(img.naturalWidth){
   const s=Math.max(w/img.width,h/img.height),dw=img.width*s,dh=img.height*s
   c.filter='blur(5px)';c.globalAlpha=.49
   c.drawImage(img,(w-dw)*(w/h<.95?.1:0),(h-dh)/2,dw,dh)
  }
  c.restore()
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#d8edf144');g.addColorStop(.6,'#eaf6f21a');g.addColorStop(1,'#8bbacc25')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 const ro=new ResizeObserver(()=>{
  canvas.width=Math.round(canvas.clientWidth*.6)
  canvas.height=Math.round(canvas.clientHeight*.6);paint()
 })
 img.onload=paint;img.src='art/rain.webp';ro.observe(canvas)
 G.stopMist=()=>{ro.disconnect();img.onload=null;G.stopMist=G.fogToggle=null}
 G.fogToggle=b=>{
  clear=!clear;paint()
  b.innerHTML=G.icon('wind',19)+(clear?'重新起雾':'擦净窗雾')
 }
 const draw=e=>{
  if(pointer!==e.pointerId||clear)return
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*.6,y=(e.clientY-r.top)*.6
  const dist=prev?Math.hypot(prev.x-x,prev.y-y):0
  c.save();c.globalCompositeOperation='destination-out'
  for(let i=0;i<=Math.ceil(dist/5);i++){
   const k=dist?Math.min(1,i*5/dist):0,a=x+((prev?.x??x)-x)*k,b=y+((prev?.y??y)-y)*k
   const g=c.createRadialGradient(a,b,0,a,b,19)
   g.addColorStop(0,'#000');g.addColorStop(.52,'#000b');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(a-20,b-20,40,40)
  }
  c.restore();prev={x,y}
 }
 canvas.onpointerdown=e=>{if(e.isPrimary&&e.button===0){canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;prev=null;draw(e)}}
 canvas.onpointermove=draw
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>pointer=null
}

