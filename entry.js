// Full-page access routes share the same offline origin as the encrypted notebooks.
G.entry=logo=>{
 const root=G.$('#entry')
 const scenes=[
  G.seven.light(document.documentElement.classList.contains('night')),
  ['window-rain','山雨初至','湖面起了雾。'],
  ['window-stars','星河入梦','对岸亮灯了。']
 ]
 const cat=`<svg class="book-cat" aria-hidden="true" viewBox="0 0 155 91" fill="none" stroke="#815533" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="81" cy="81" rx="67" ry="4.5" fill="#ae7846" opacity=".13" stroke="none"/>
 <path d="M26 68Q46 66 74 72Q108 67 129 67L129 78Q96 77 74 81Q46 77 24 78Z" fill="#a5b49a" stroke="#516b50"/>
 <path d="M26 65Q44 61 74 70Q108 61 128 65L128 74Q98 73 74 79Q45 72 26 74Z" fill="#fff2cf"/>
 <path d="M30 69L57 71M100 72L122 69M74 71V78" stroke="#cb9d60"/>
 <path d="M71 52C76 18 121 15 125 47Q129 65 104 65H62" fill="#e9a95a"/>
 <path d="M92 30q3 1 4 9M104 29q4 3 5 8M116 35q2 2 2 6" stroke="#b66d32" style="stroke-width:4"/>
 <path d="M124 48C131 66 109 72 89 63S70 70 79 71" stroke="#815533" style="stroke-width:12"/>
 <path d="M124 48C131 66 109 72 89 63S70 70 79 71" stroke="#e8a355" style="stroke-width:9"/>
 <path d="M110 61l1 7M100 61l-1 6M119 57l4 6" stroke="#b66d32" style="stroke-width:3"/>
 <path d="M36 49L33 28Q34 26 48 35Q58 32 65 35L78 26L77 46C90 73 23 76 36 49Z" fill="#f2bb72"/>
 <path d="M44 54Q53 50 55 48Q57 53 65 54C82 63 37 70 44 54" fill="#fff2d8" stroke="none"/>
 <path d="M50 36l1 6M56 35v6M62 36l-2 6" stroke="#c67e39" style="stroke-width:3"/>
 <path d="M41 50q4 5 8 0M61 50q4 5 8 0M53 54h4l-2 2ZM55 56q-1 4-4 1M55 56q1 4 4 1M39 56l-11 -1M39 59l-10 2M70 55l11 -2M70 58l10 2"/>
 <path d="M29 68Q9 60 9 38Q26 49 23 63M21 62Q16 49 27 43Q30 56 21 62M20 63Q6 65 3 55Q14 54 20 63M131 74Q149 59 145 44M138 66Q130 53 136 49Q142 56 138 66M141 62Q143 52 153 53Q151 61 141 62" stroke="#547557" fill="#90ab7c"/>
 <path d="M46 14l7-2-5 9 7-2M62 3h9l-8 10h10" stroke="#647859"/>
 <path d="M116 9q0 8-6 8q6 0 6 7q0-7 6-7q-6 0-6-8M18 19v9M14 23h8" stroke="#c38d38" fill="#fbc665"/>
 </svg>`
 const arrow=`<svg aria-hidden="true" width="21" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round"><path d="M4 12H20M14 6l6 6-6 6"/></svg>`
 root.innerHTML=`<section class="entry-view" aria-label="栖间风景">
 <div class="entry-art" aria-hidden="true"></div>
 <canvas class="sparks" aria-hidden="true"></canvas>
 <div class="entry-brand">${logo}</div>
 <button class="replay" type="button" aria-label="重播开屏动画">${G.icon('play',17)}<span>重播开场</span></button>
 <div class="verse"><p></p><div class="scenes">${scenes.map((s,i)=>`<button type="button" aria-label="${s[1]}" aria-pressed="false" data-scene="${i}"><i></i></button>`).join('')}<span></span></div></div>
 </section>
 <section class="entry-paper"><div id="access"></div></section>
 <section id="overture" hidden aria-label="栖间开场动画">
 <div class="film-sky"></div><canvas aria-hidden="true"></canvas>
 <div class="signature" aria-hidden="true">${logo}<div><i></i>湖 畔 手 记<i></i></div></div>
 <button type="button" id="skip-opening">跳过 ${G.icon('chevron-right',16)}</button>
 </section>`
 const find=s=>root.querySelector(s),host=find('#access'),film=find('#overture'),photo=find('.entry-view'),paper=find('.entry-paper'),skip=find('#skip-opening'),replay=find('.replay')
 let first=history.state?.skipOpening!==true,current='login',scene=-1,frame=0,start=0,replaying=false
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const reduced=()=>G.s.reduce||media.matches
 const paintScene=n=>{
  if(n===scene)return
  scene=n
  const [id,label,verse]=scenes[n]
  photo.dataset.scene=id.replace('window-','')
  const art=find('.entry-art'),img=new Image()
  img.alt='';img.src='art/'+id+'.webp'
  img.onload=()=>{
   if(scene!==n)return
   art.replaceChildren(img)
  }
  find('.verse p').textContent=verse
  find('.scenes span').textContent=label
  for(const btn of root.querySelectorAll('[data-scene] button[data-scene]'))btn.setAttribute('aria-pressed',String(+btn.dataset.scene===n))
 }
 find('.scenes').onclick=e=>{const b=e.target.closest('button');if(b)paintScene(+b.dataset.scene)}
 const sparkle=find('.sparks'),sky=film.querySelector('canvas')
 const rand=(a,b)=>a+Math.random()*(b-a)
 const motes=Array.from({length:135},()=>({x:Math.random(),y:Math.random(),r:rand(.45,2),phase:rand(0,6.28),speed:rand(.25,1)}))
 const TAU=Math.PI*2
 function size(canvas){
  const {clientWidth:w,clientHeight:h}=canvas
  if(!w||!h)return
  const scale=Math.min(devicePixelRatio||1,1.6)
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  canvas.getContext('2d').setTransform(scale,0,0,scale,0,0)
  canvas.bounds={w,h}
 }
 const observer=new ResizeObserver(entries=>{for(const entry of entries)size(entry.target)})
 observer.observe(sky);observer.observe(sparkle)
 // Prerender the warm halo once so the ambient motes cost only one draw each.
 const dot=document.createElement('canvas')
 dot.width=dot.height=56
 const dc=dot.getContext('2d'),glow=dc.createRadialGradient(28,28,0,28,28,28)
 ;['#fffde9','#ffefa4','#ffba4666','#ff9b2000'].forEach((color,i)=>glow.addColorStop([0,.115,.28,1][i],color))
 dc.fillStyle=glow;dc.fillRect(0,0,56,56)
 function draw(canvas,t,opening){
  if(!canvas.bounds)return
  const c=canvas.getContext('2d'),{w,h}=canvas.bounds,small=Math.min(w,h)
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  function light(x,y,r,a=1){
   c.globalAlpha=Math.min(1,Math.max(0,a))
   c.drawImage(dot,x-r,y-r,r*2,r*2)
  }
  const count=opening?135:Math.min(55,Math.ceil(w*h/14000))
  for(let i=0;i<count;i++){
   const m=motes[i],phase=m.phase+t*m.speed
   const x=w*m.x+Math.cos(phase)*14,y=(h*(1+m.y)-t*m.speed*(opening?13:7))%h
   light(x,y,m.r*(opening?7:5),.48+.42*Math.sin(phase*2.1))
  }
  if(opening){
   // Two arcs orbit the rising mark. The projected lower arc mirrors the light on the lake.
   const orbit=(u,side)=>{
    const a=3.65*u+.1+side*Math.PI,rad=1.22-.99*Math.min(u,1)
    return [w*.5+small*rad*Math.cos(a),h*.465+small*rad*.41*Math.sin(a-.42)]
   }
   for(let side=0;side<2;side++){
    const progress=Math.min(1.32,t/1.65)
    for(let j=0;j<=100;j++){
     const u=progress-j*.0032
     if(u<0)break
     const [x,y]=orbit(u,side),alpha=(1-j/100)*Math.max(0,Math.min(1,(1-u)*6))
     if(alpha<=0)continue
     light(x,y,j===0?36:10,alpha*(j===0?1:.46))
     if(j%2===0)light(x+Math.cos(j*34)*j*.24,y+Math.sin(j*18)*j*.23,4,alpha)
    }
   }
   for(let k=0;k<3;k++){
    const a=t*1.3-k*.64-.12
    if(a<0||a>1)continue
    const x=w*(.85-k*.22)-a*small*.36,y=h*(.04+k*.03)+a*small*.19
    const gradient=c.createLinearGradient(x,y,x+small*.17,y-small*.09)
    gradient.addColorStop(0,'#fff8cc');gradient.addColorStop(1,'#ffd99300')
    c.globalAlpha=Math.sin(a*Math.PI);c.strokeStyle=gradient;c.lineWidth=1.3
    c.beginPath();c.moveTo(x,y);c.lineTo(x+small*.17,y-small*.09);c.stroke()
    light(x,y,9,Math.sin(a*Math.PI))
   }
   for(let j=0;j<64;j++){
    const m=motes[j],y=h*(.78+m.y*.22),x=w/2+Math.sin(j*16+t)*small*m.y*.18
    c.globalAlpha=(.18+.14*Math.cos(j+t*5))*Math.min(t,1)
    c.fillStyle='#ffda8d';c.fillRect(x,y,small*m.r*.012,1.2)
   }
  }
  c.globalAlpha=1
 }
 let lastGlow=0
 function animate(now){
  frame=0
  if(root.hidden||document.hidden||reduced())return
  if(!film.hidden)draw(sky,(now-start)/1000,true)
  else if(now-lastGlow>=40){draw(sparkle,now/1000,false);lastGlow=now}
  frame=requestAnimationFrame(animate)
 }
 function wake(){cancelAnimationFrame(frame);animate(performance.now())}
 document.addEventListener('visibilitychange',wake)
 function end(){
  if(film.hidden)return
  film.hidden=true;photo.inert=paper.inert=false
  root.classList.remove('playing-film')
  if(replaying)replay.focus({preventScroll:true})
  else find('#entry-title')?.focus({preventScroll:true})
 }
 function play(manual=false){
  if(reduced())return
  if(manual)root.scrollTop=0
  replaying=manual;photo.inert=paper.inert=true
  root.classList.add('playing-film')
  film.hidden=false;start=performance.now();size(sky)
  skip.focus({preventScroll:true});wake()
 }
 film.addEventListener('animationcancel',e=>{if(e.target===film)end()})
 film.addEventListener('animationend',e=>{if(e.target===film)end()})
 media.addEventListener?.('change',()=>{
  if(root.hidden)return
  replay.hidden=reduced()
  if(reduced())end()
  wake()
 })
 skip.onclick=end;replay.onclick=()=>play(true)
 document.addEventListener('keydown',e=>{
  if(!film.hidden&&e.key==='Escape'){e.preventDefault();end()}
 })
 const restore=()=>history.replaceState(null,'','#'+current)
 return {host,restore,
  route(mode,fromHistory){
   current=mode
   if(location.hash==='#'+mode){if(history.state?.skipOpening)restore();return}
   if(fromHistory||mode==='login')restore()
   else history.pushState(null,'','#'+mode)
  },
  render(mode,title,content){
   if(mode==='receipt'){restore();end()}
   const initial=root.hidden
   root.hidden=false
   root.dataset.access=mode
   document.title='栖间 · '+(mode==='login'?'登录':title)
   host.innerHTML=`<header><h1 tabindex="-1" id="entry-title">${title}</h1>${cat}</header>
    <div id="account" data-view="${mode}">${content}</div><p class="msg" role="alert"></p>`
   const submit=host.querySelector('button[type=submit]')
   if(submit)submit.insertAdjacentHTML('beforeend',arrow)
   root.scrollTop=paper.scrollTop=0
   if(initial){
    paintScene(0);size(sparkle);replay.hidden=reduced()
    if(first&&mode==='login'&&!reduced())play()
    else wake()
    first=false
   }
   if(film.hidden)find('#entry-title').focus({preventScroll:true})
  },
  hide(){
   end();root.hidden=true;cancelAnimationFrame(frame)
  }
 }
}
