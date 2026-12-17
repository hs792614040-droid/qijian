(()=>{
'use strict'
const {icon:I,esc:E,$}=G,home=$('#house'),bar=$('#projectbar'),sheet=$('#sheet'),lock=$('#screenlock')
const key='qijian-house-v1',empty=()=>({notes:[],stars:[],hearts:[],recent:false,last:'',pin:null})
const projects={
 garden:{name:'寄心庭院',art:'postcat',line:'种花、装便当、收来信',about:'给小猫装一份便当。回来的路上，它也许会带个朋友来串门。',tags:'自由探索 · 可静音',detail:'手绘庭院与轻动效，可留下相片、故事和画作。来信是预先写好的故事，与私人记录无关。'},
 rain:{name:'一窗听雨',art:'rain',line:'听一场落在山湖的雨',about:'打开雨声。窗上起雾时，试着用手指写下自己的名字。',tags:'窗上涂鸦 · 可静音',detail:'一幅水彩画和可选的雨声。可设置定时停止，窗上的涂鸦不会保存。'},
 stars:{name:'星夜寄语',art:'stars',line:'给未来的自己写张星笺',about:'选一颗星，写下此刻的话。点亮十颗，收进星瓶。',tags:'私密书写 · 无声',detail:'点亮的星星会连成星座。星笺只留在本机，可以随时重读、删除或备份。'}
}
const tabs={today:['sun','今天'],shelf:['book-open','去处'],support:['heart-handshake','支持'],space:['house','我的空间'],yard:['sprout','寄心庭院'],journal:['notebook-pen','心情手记'],atlas:['image','诗和远方'],board:['heart','心灵寄语']}
const primary=['today','shelf','support','space']
const parentTab=k=>primary.includes(k)?k:k==='yard'?'shelf':'today'
const button=(a,t,k='',cls='',attrs='')=>`<button type="button" class="${cls}" data-q="${a}" ${attrs}>${k?I(k,19):''}${t}</button>`
const small=(a,t,k)=>button(a,'',k,'orb',`aria-label="${t}" title="${t}"`)
const row=(a,t,k)=>button(a,`<span>${t}</span>${I('chevron-right',18)}`,k,'qrow')
const logo=`<svg class="qijian-mark" width="48" height="48" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <g class="qi-moon" fill="#cc8532">
  <path d="M74 6C39 13 18 43 29 76c12 37 70 45 94-8-3 34-33 57-67 53C23 117 1 89 5 57 9 24 42 0 74 6Z"/>
  <path d="M36 92C4 63 21 22 51 13 18 31 15 68 36 92Z" fill="#ffdea1"/>
 </g>
 <g class="qi-cat" fill="currentColor">
  <path d="M80 44C110 44 120 72 100 89c-12 10-29 10-46 3 17 0 30-8 31-20 1-10-6-11-5-28Z"/>
  <path fill-rule="evenodd" d="M35 40Q35 36 39 38L53 47Q59 45 64 46L74 35Q78 31 78 37L78 57C87 70 77 86 61 87 44 89 31 78 33 63Q34 58 37 55ZM40 44 48 49 41 52ZM74 41 73 51 68 48ZM40 63Q46 70 52 62 48 76 40 63ZM60 61Q67 67 73 59 69 73 60 61ZM53 71Q56 69 60 70L57 74Z"/>
  <path d="M52 86c-1 8-18 1-15-4 2-3 7 2 15 4Z"/>
 </g>
 <g class="qi-light" fill="#e4a347">
  <path d="M109 63c15 26-22 50-55 36-9-4-3-11 4-9 20 7 46-3 51-27Z"/>
  <path d="M89 46q12 6 10 17l4-8q-5-7-14-9M85 53q7 5 8 13l2-7q-4-5-10-6"/>
  <path d="M52 47l5 10 1-11ZM61 46l2 8 3-9Z"/>
 </g>
 <g class="qi-star" fill="#d99437">
  <path d="M93 4C95 19 98 22 113 24 98 26 95 30 93 44 91 30 88 26 73 24 88 22 91 19 93 4Z"/>
  <path d="M113 33Q114 40 122 41Q114 42 113 50Q112 42 104 41Q112 40 113 33M60 19Q61 25 68 26Q61 27 60 34Q59 27 52 26Q59 25 60 19"/>
 </g>
</svg><strong>栖间</strong>`
let state,failed=false,page='',editor,selected='',lastFocus,restore,locked=false,first=true,draft=null
const timestamp=t=>new Date(t).toLocaleString('zh-CN',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})
const night=()=>document.documentElement.classList.contains('night')
function status(t){
 let area=document.querySelector('dialog[open]:last-of-type .msg')||sheet.open&&sheet.querySelector('.msg')||$('#notice')
 if(area)area.textContent=t
}
async function persist(next){
 if(failed){status("本机记录不可读取，未覆盖原文件。");return false}
 try{
  if(G.accounts.name)await G.accounts.write({house:next})
  else localStorage.setItem(key,JSON.stringify(next))
  state=next;return true
 }
 catch{status('未能保存在本机。请先备份，再检查存储权限和剩余空间。');return false}
}
function modal(title,html,focus=''){
 if(!sheet.open)lastFocus=document.activeElement
 sheet.innerHTML=`<div class="qhead"><h2 id="sheet-title">${title}</h2>${small('close','关闭','x')}</div><div class="qbody">${html}<p class="msg" role="status"></p></div>`
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 sheet.querySelector(focus||'[data-q="close"]').focus({preventScroll:true})
}
function close(){
 if(G.accounts.cancel())return
 restore=null
 if(sheet.open)sheet.close()
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
 lastFocus=null
}
sheet.oncancel=e=>{e.preventDefault();close()}
function favourite(k){
 const on=state.hearts.includes(k)
 return button('heart:'+k,'','heart','fav',`aria-label="收藏${projects[k].name}" aria-pressed="${on}"`)
}

const vistas=[
 ['evening','湖畔暮色','风铃响了。小猫还坐在老地方。'],
 ['rain','山雨初至','山那边落了雨，湖上多了一圈圈年轮。'],
 ['stars','星河入梦','等一颗流星，陪小猫晚一点睡。']
]
let vista=0
const sprig=`<svg class="twig" width="44" height="31" viewBox="0 0 52 34" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 28Q21 26 42 7M18 23Q25 14 23 7M24 19q11 1 17-3"/></g><path fill="currentColor" d="M21 19Q12 10 22 2Q27 12 21 19M32 15Q34 3 49 4Q45 12 32 15M12 26Q21 19 31 28Q21 32 12 26Z"/><circle cx="40" cy="23" r="2.5" fill="#d99453"/></svg>`
function card(k,full=false){
 const p=projects[k],icon={garden:'paw-print',rain:'cloud-rain',stars:'sparkles'}[k]
 const info=`<span class="post-text"><strong>${p.name}</strong><span>${p.line}</span></span><i>${I('arrow-right',20)}</i>`
 return `<article class="post ${"post-"+k}">
 <div class="post-frame"><img src="art/${p.art}.webp" alt=""><span class="sealmark">${I(icon,22)}</span>
 ${button(k,info,'','post-link',`aria-label="进入${p.name}"`)}${favourite(k)}</div>
 ${full?`<div class="post-info"><div class="post-tags">${p.tags.split(" · ").map(t=>`<small>${t}</small>`).join("")}</div><p>${p.about}</p>
 <div class="actions">${button(k,({garden:G.depth()?'继续庭院':'进入庭院',rain:'去听雨',stars:'写星笺'})[k],'arrow-right','solid')}
 ${k==='garden'?button('yard','管理庭院','sprout','sub')+button('calm','先坐一会儿','leaf','sub'):''}</div></div>`:''}</article>`
}
const cards=(full=false,keys=Object.keys(projects))=>`<div class="postcards ${full?'detailed':''}">${keys.map(k=>card(k,full)).join('')}</div>`
const heading=(a,b='')=>`<div class="qhead"><h2>${a}${sprig}</h2>${b}</div>`
const intro=(a,b)=>`<div class="qintro"><h1 tabindex="-1">${a}</h1><p>${b}</p></div>`
// The cover only reads local state. A letter is opened explicitly in the garden.
let stampDay='',stampText=''
function dayStamp(date){
 const today=G.day(date)
 if(today===stampDay)return stampText
 const weekdays='日一二三四五六'
 let lunar=''
 try{
  const parts=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'long',day:'numeric'}).formatToParts(date)
  const month=parts.find(p=>p.type==='month')?.value
  const d=parseInt(parts.find(p=>p.type==='day')?.value)
  if(month&&d>=1&&d<=30){
   const n=d===10?'初十':d===20?'二十':d===30?'三十':['初','十','廿'][Math.floor(d/10)]+'一二三四五六七八九'[d%10-1]
   lunar=month+n
  }
 }catch{}
 stampDay=today
 stampText=[date.getMonth()+1+' 月 '+date.getDate()+' 日','星期'+weekdays[date.getDay()],lunar?'农历'+lunar:''].filter(Boolean).join('　')
 return stampText
}
function yardNews(){
 const {name,trip,trail,bag}=G.s
 const t=G.trail,visitors=t.waiters(),guest=t.guest()
 const dest=trip?G.destinations[trip.dest].name:''
 const due=trip&&(trip.arrived||trip.at<=Date.now())
 const bloom=t.fieldState()
 const arrival=trip&&new Date(trip.at)
 const hour=trip?[arrival.getHours(),arrival.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':'):''
 const at=trip&&sameDate(arrival)!==sameDate(new Date())?'明天 '+hour:hour
 const farm=G.farm.headline()
 const headline=due?name+'回来了':trip?name+'出门了':name+'的院子'
 const line=due?'信箱里有一张从'+dest+'寄来的明信片。':trip?name+'去'+dest+'了，预计 '+at+' 到家。':visitors?t.pals[guest][1]+'来做客了。家里有什么好吃的？':bloom==='ready'?'薰衣草开了，今天可以收花。':farm.ready?farm.text+'，去摘一点做便当吧。':night()?'月亮升起来了。'+name+'在窗边看河灯。':G.seven.light(false)[2]
 return {headline,line,items:[
 ['farm',farm.img,'晴坡菜园',farm.text,farm.art],
 ['flowerField',t.paint('flora',80),'薰衣草花圃',bloom==='ready'?'花开了，去采收':bloom==='grow'?t.fieldLabel().split(' · ')[1]+'后开花':trail.seeds?trail.seeds+' 颗种子可播种':'去旅行找种子'],
 ['travelNow',due?'envelope':trip?'walk':'backpack',due?'庭院来信':trip?'旅途消息':'小猫出行',due?'拆开明信片':trip?at+' 到家':bag.food?'已装好'+G.items[bag.food].name:'给'+name+'带份便当'],
 ['visitNow',t.paint(t.pals[guest>=0?guest:trail.recent>=0?trail.recent:0][0],80),'旅途朋友',visitors?visitors+' 位等你招待':trail.recent<0?'跟小猫去认识朋友':'已结识 '+trail.book.filter(p=>p.met).length+' 位朋友']
 ]}
}
function yardStrip(){
 const report=yardNews()
 return `<section class="yard-page qwrap" aria-label="院子近况">
 <div class="yard-chapters">${report.items.map(([a,img,title,line])=>button(a,`<span class="yard-ill">${a==='travelNow'?G.pic(img,84):img}</span><span class="yard-brief"><b>${title}</b><small>${E(line)}</small></span>${I('chevron-right',16)}`,'','yard-place')).join('')}</div></section>`
}
function refreshCover(){
 if(!['today','yard','space'].includes(page)||document.hidden||!G.s||locked)return
 const el=home.querySelector(':scope > main[data-tab="'+page+'"]')
 if(!el)return
 const {headline,line,items}=yardNews()
 const write=(node,value)=>{if(node&&node.textContent!==value)node.textContent=value}
 if(page==='yard'||page==='space'){
  write(el.querySelector('.v-yard b'),headline)
  write(el.querySelector('.v-yard small'),line)
  write(el.querySelector('.v-head button span'),G.seven.skyLabel())
  el.querySelector('.v-yard')?.style.setProperty('--view',G.seven.view())
 }else{
 const room=el.querySelector('.panorama')
 const light=night()?'night':'day'
 const [art,name]=G.seven.light(night())
 if(room.dataset.light!==light||room.dataset.art!==art){
  room.dataset.art=art
  if(!night())room.querySelector('img[data-i="0"]').src='art/'+art+'.webp'
  room.dataset.light=light
  const moon=night()
  const label=name
  const firstScene=room.querySelector('.pan-dots button')
  firstScene.setAttribute('aria-label',label)
  firstScene.title=label
  firstScene.querySelector('img').src='art/'+art+'.webp'
  write(home.querySelector('.v-path'),vista?vistas[vista][1]:name)
  if(!vista)write(room.querySelector('.selector span'),label)
  const t=home.querySelector('[data-q="theme"]')
  if(t){t.innerHTML=lightLabel();t.title=moon?'切换到白昼':'切换到夜间';t.setAttribute('aria-label',t.title)}
 }
 write(el.querySelector('.almanac time'),dayStamp(new Date()))
 write(el.querySelector('.cover-name'),vista?vistas[vista][1]:headline)
 write(el.querySelector('.pan-words p'),vista?vistas[vista][2]:line)

 }
 el.querySelectorAll('.yard-place').forEach((b,i)=>{
  const [id,img,title,text,key]=items[i]
  write(b.querySelector('b'),title)
  write(b.querySelector('small'),text)
  const art=b.querySelector('.yard-ill')
  if(art.dataset.key!==(key||img)){
   art.dataset.key=key||img;art.innerHTML=id==='travelNow'?G.pic(img,84):img
  }
 })
}
setInterval(refreshCover,1000)
document.addEventListener('visibilitychange',refreshCover)
function today(){
 vistas[0]=G.seven.light(false)
 return `<section class="panorama" data-vista="${vista}" aria-label="窗外风景" aria-roledescription="轮播">
 <div class="pan-scene"><img class="landscape light-lake" src="art/lanterns.webp" alt="" fetchpriority="${night()?'high':'low'}">${vistas.map(([k],i)=>`<img class="landscape" src="art/${i?'window-'+k:k}.webp" alt="" data-i="${i}" fetchpriority="${i===vista?'high':'low'}">`).join('')}
 <canvas class="weather" aria-hidden="true"></canvas></div>
 ${button('pictureSize',I('image',17)+'看原图','','picture-size','aria-pressed="false"')}
 <div class="pan-words qwrap">
 <div class="almanac"><time>${dayStamp(new Date())}</time></div>
 <h1 tabindex="-1"><span class="cover-name"></span><i class="name-seal" aria-hidden="true">栖<br>间</i></h1>
 <p></p>

 </div>
 <div class="pan-foot qwrap"><div class="selector" role="group" aria-label="切换风景">${small('prev','上一幅风景','chevron-left')}
 <span aria-live="polite">${vistas[vista][1]}</span>
 <div class="pan-dots">${vistas.map(([id,label],i)=>button('vista:'+i,`<img alt="" src="art/${i?'window-':''}${id}.webp">`,'','',`aria-label="${label}" title="${label}" aria-pressed="${vista===i}"`)).join('')}</div>
 ${small('next','下一幅风景','chevron-right')}</div>
 ${button('expand','看全景','scan','expand')}</div>
 </section>
 ${G.letters.home()}
 <div class="after-yard qwrap"><section class="window-shelf">${heading('窗边',button('shelf','全部去处 '+I('chevron-right',16),'','more'))}${cards(false)}</section>${G.letters.luck()}</div>`
}
function scenery(i){
 const old=vista
 vista=(i+vistas.length)%vistas.length
 const root=home.querySelector(':scope > main .panorama')
 root.dataset.vista=vista
 home.querySelector('.v-path').textContent=vista?vistas[vista][1]:G.seven.light(night())[1]
 refreshCover()
 root.querySelector('.selector span').textContent=!vista?G.seven.light(night())[1]:vistas[vista][1]
 root.querySelectorAll('.pan-dots button').forEach((b,i)=>b.setAttribute('aria-pressed',i===vista))
 const art=root.querySelector('.pan-scene')
 art.setAttribute('role','img')
 art.setAttribute('aria-label',vista===2?'一只橘猫背对窗台，望着湖面上方的星河和流星。':vista===1?'细雨落在湖面，远山藏进薄雾里。':G.seven.light(night())[1])
 if(old!==vista&&motionOK())glide(root.querySelector('.pan-words'),[
  {opacity:.24,transform:'translateY(7px)'},{opacity:1,transform:'none'}
 ],410)
 G.climate(root.querySelector('canvas'),vista?vistas[vista][0]:'veranda')
}
let sweep
home.addEventListener('pointerdown',e=>{
 sweep=e.isPrimary&&e.pointerType==='touch'&&e.target.closest('.panorama')&&!e.target.closest('button')?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
},{passive:true})
home.addEventListener('pointerup',e=>{
 if(!sweep||sweep.id!==e.pointerId||page!=='today')return
 const x=e.clientX-sweep.x,y=e.clientY-sweep.y
 sweep=null
 if(Math.abs(x)>58&&Math.abs(x)>Math.abs(y)*1.8)scenery(vista+(x<0?1:-1))
})
home.addEventListener('pointercancel',()=>sweep=null)
function pictureSize(fit){
 const room=home.querySelector(':scope > main .panorama')
 room.classList.toggle('fit-picture',fit)
 const b=room.querySelector('.picture-size')
 b.setAttribute('aria-pressed',fit)
 b.innerHTML=I(fit?'scan':'image',17)+(fit?'铺满屏幕':'看原图')
}
function expand(on){
 pictureSize(false)
 home.classList.toggle('immersed',on)
 home.scrollTop=0
 const b=home.querySelector(':scope > main .expand')
 b.innerHTML=I(on?'x':'scan',19)+(on?'退出赏景':'看全景')
 b.setAttribute('aria-pressed',on);b.focus({preventScroll:true})
}
const wave=`<span class="wavebars" aria-hidden="true">${[6,13,21,11,17,7].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*.32}s"></i>`).join('')}</span>`
// A timer starts only on playback. The selection lasts for the current visit.
let soundMinutes=0,until=0,clockId=0
function timerRow(){
 return `<div class="stop-time"><label>定时停止<select data-sleep aria-label="定时停止">${[0,5,10,15,30,60].map(v=>`<option value="${v}" ${v===soundMinutes?'selected':''}>${v?v+' 分钟':'不定时'}</option>`).join('')}</select></label><span class="time-left" role="timer"></span></div>`
}
function remaining(){
 const seconds=Math.ceil((until-Date.now())/1000)
 return seconds>0?'余 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):''
}
function drawTime(){
 document.querySelectorAll('.time-left').forEach(n=>n.textContent=remaining())
}
function scheduleStop(reset=false){
 const running=G.mix.on||rainPlayer||rainSource
 if(!running||!soundMinutes||reset){
  clearInterval(clockId);clockId=until=0
  if(running){
   G.mix.level(1)
   if(rainPlayer)rainPlayer.volume=rainVolume/100
   if(rainSource)rainGain.gain.setTargetAtTime(rainVolume*.004,ctx.currentTime,.2)
  }
 }
 if(running&&soundMinutes&&!until){
  until=Date.now()+soundMinutes*60000
  clockId=setInterval(()=>{
   const left=until-Date.now()
   if(left<=0){
    clearInterval(clockId);clockId=until=0
    if(G.mix.on){G.mix.stop();updateMixer()}
    if(rainSource||rainPlayer){stopRain();if(page==='rain')refreshRain()}
   }else if(left<5500){
    const factor=left/5500
    G.mix.level(factor)
    if(rainPlayer)rainPlayer.volume=rainVolume/100*factor
    if(rainSource)rainGain.gain.setTargetAtTime(rainVolume*.004*factor,ctx.currentTime,.36)
   }
   drawTime()
  },500)
 }
 drawTime()
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-sleep]'))return
 soundMinutes=Number(e.target.value)
 scheduleStop(true)
})
function mixer(){
 modal('山间声景',`<p>把喜欢的声音叠在一起。离开主屋或切到后台会自动停下。</p>
 <div class="soundbox">${['林间风','窗边雨','玻璃风铃','湖边钢琴'].map((t,i)=>`<label>${I(['wind','cloud-rain','bell','music-2'][i],22)}<span>${t}</span><input type="range" min="0" max="100" step="1" data-gain="${i}" value="${G.mix.levels[i]}"><output>${G.mix.levels[i]}</output></label>`).join('')}</div>
 ${timerRow()}
 <div class="actions">${button('mixplay',wave+(G.mix.on?'暂停声景':G.s.muted?'仅这次播放':'播放声景'),'','solid') }${button('mixreset','还原音量','refresh-cw','sub')}</div>`)
 drawTime()
 sheet.querySelectorAll('[data-gain]').forEach(input=>input.oninput=()=>{input.nextElementSibling.textContent=input.value;G.mix.set(+input.dataset.gain,+input.value)})
}
function updateMixer(){
 scheduleStop()
 document.documentElement.classList.toggle('playing',!!G.mix.on)
 const b=sheet.querySelector('[data-q="mixplay"]')
 if(b)b.innerHTML=wave+(G.mix.on?'暂停声景':G.s.muted?'仅这次播放':'播放声景')
}


let pendingSky='',savingSky=false
const {charts,flask,fill}=G.nightSky
const capacity=charts[0].length
const groupOf=n=>n.group??0
function nightIndex(list){
 // Older saves have a group number per note but no next-sky counter.
 const top=list.reduce((m,n)=>Math.max(m,groupOf(n)),state.skyIndex||0)
 return top+Number(new Set(list.filter(n=>groupOf(n)===top).map(n=>n.slot)).size===capacity)
}
function sky(index=nightIndex(state.stars||[]),fresh=false){
 const list=state.stars||[],entries=list.filter(n=>groupOf(n)===index)
 const count=list.length-entries.length,chart=index%charts.length,points=charts[chart]
 const trace=entries.map(n=>points[n.slot].join(',')).join(' ')
 home.innerHTML=`<main class="skyroom${fresh?' unfolded':''}" data-chart="${chart}"><canvas class="weather" aria-hidden="true"></canvas>
 <div class="skymap" role="group" aria-label="选择星星写下或重读寄语"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${trace}" vector-effect="non-scaling-stroke"/></svg>
 ${points.map(([x,y],i)=>{
  const n=entries.find(a=>a.slot===i)
  return button(n?'readstar:'+n.id:'newstar:'+i,'<i></i>','',n?'spark lit':'spark',`style="left:${x}%;top:${y}%;--lag:-${i*.718}s;--order:${i}" aria-label="${n?'重读 '+timestamp(n.time):'在第'+(i+1)+'颗星上写寄语'}"`)
 }).join('')}</div>
 <div class="skycopy"><h1 tabindex="-1">星夜寄语</h1><p>点亮十颗星，把这一夜收进瓶里。</p>
 <div class="actions">${button('compose','写给星空','feather','solid')}${button('archive','我的星笺','mail','outline')}</div></div>
 ${button('starjar',flask(count)+`<span>星瓶 · ${count} 颗</span>`,'','starjar',`aria-label="打开星瓶，已收 ${count} 颗。当前星空点亮 ${entries.length} 颗，共十颗"`)}
 <span id="notice" role="status"></span></main>`
 home.scrollTop=0
 G.climate(home.querySelector('canvas'),'stars')
 if(!sheet.open&&!locked)home.querySelector('h1').focus({preventScroll:true})
 if(fresh)home.querySelector('#notice').textContent='十颗星已收进星瓶，新星空已展开。'
}
function compose(slot){
 const list=state.stars||[],index=nightIndex(list)
 const current=list.filter(n=>groupOf(n)===index)
 if(slot==null)slot=charts[0].findIndex((_,i)=>!current.some(n=>n.slot===i))
 modal('写给星空',`<p>这张星笺只留在你的设备上，不会发送给任何人。</p>
 <textarea id="stardraft" rows="5" maxlength="1200" aria-label="星笺内容" placeholder="此刻，想对星空说……">${E(pendingSky)}</textarea>
 <div class="actions">${button('light:'+slot,'点亮这颗星','sparkles','solid') }${button('close','再想想','','sub')}</div>`,'#stardraft')
 $('#stardraft').oninput=e=>pendingSky=e.target.value
}
function jarList(list,index){
 const saved=list.filter(n=>groupOf(n)<index),groups=new Map()
 for(const n of saved){
  if(!groups.has(groupOf(n)))groups.set(groupOf(n),[])
  groups.get(groupOf(n)).push(n)
 }
 const active=list.length-saved.length
 modal('星瓶',`<p>瓶里有 ${saved.length} 颗星。眼前这片星空还差 ${capacity-active} 颗。</p>`+
  (saved.length?[...groups].sort(([a],[b])=>b-a).map(([id,batch])=>
   `<details class="starnight"><summary>第 ${id+1} 片星空 · ${batch.length} 颗</summary>${batch.map(n=>starRow(n,'bottled')).join('')}</details>`).join(''):
   '<p>写下第十张星笺时，星星就会落进来。</p>'+button('compose','写给星空','feather','solid')))
}
function showCard(id,isStar){
 const n=(isStar?state.stars:state.notes)?.find(row=>row.id===id)
 if(!n)return
 modal('做成明信片',`<div class="post-office">
  <img alt="正在排版" width="1080" height="1350">
  <div class="print-pager" hidden>${small('','上一页','chevron-left')}<output></output>${small('','下一页','chevron-right')}</div>
  <div class="card-bottom"><select aria-label="选择画面" disabled></select>${button('','保存图片','download','solid print-card','disabled')}</div>
  <small role="status" class="card-info">正在排版…</small>
 </div>`)
 G.postcard(sheet.querySelector('.post-office'),n,isStar)
}
const starRow=(n,action)=>{
 const preview=Array.from(n.text)
 return row(action+':'+n.id,E(preview.slice(0,24).join(''))+(preview.length>24?'…':'')+'<small>'+timestamp(n.time)+'</small>','sparkles')
}
function archive(list){
 if(!list.length)return modal('我的星笺','<p>这里还没有星笺。可以只看星星。</p>'+button('compose','写给星空','feather','solid'))
 modal('我的星笺',`<input type="search" id="star-query" aria-label="搜索星笺" autocomplete="off" placeholder="搜索星笺里的文字" maxlength="120"><small class="star-matches" role="status"></small><div class="star-pages"></div>`)
 const input=$('#star-query'),results=sheet.querySelector('.star-pages')
 let found=[],limit=0
 function more(){
  const limitBefore=limit
  limit+=40
  results.querySelector('.more')?.remove()
  results.insertAdjacentHTML('beforeend',found.slice(limitBefore,limit).map(n=>starRow(n,'readstar')).join(''))
  if(found.length>limit){
   results.insertAdjacentHTML('beforeend',button('','再看 40 张','chevron-right','more'))
   results.querySelector('.more').onclick=more
  }
  if(limitBefore)results.children[limitBefore]?.focus({preventScroll:true})
 }
 function search(){
  const term=input.value.trim().toLocaleLowerCase()
  found=term?list.filter(n=>n.text.toLocaleLowerCase().includes(term)):list
  sheet.querySelector('.star-matches').textContent=found.length?'共 '+found.length+' 张':'没有找到相符的星笺'
  results.replaceChildren();limit=0;more()
 }
 input.oninput=search
 search()
}
async function starAction(a,k){
 const list=state.stars||[],n=list.find(x=>x.id===k),index=nightIndex(list)
 if(savingSky)return
 switch(a){
 case 'newstar':compose(+k);break
 case 'compose':compose();break
 case 'starjar':jarList(list,index);break
 case 'light':{
  const field=$('#stardraft'),text=field.value.trim()
  if(!text)return status('先写下想留给这颗星的话。')
  if(list.some(n=>groupOf(n)===index&&n.slot===+k))return compose()
  const next=[{id:G.id(),time:Date.now(),text,slot:+k,group:index},...list]
  const nextIndex=nightIndex(next)
  savingSky=true
  const saved=await persist({...state,stars:next,skyIndex:nextIndex})
  savingSky=false
  if(!saved)return
  if(pendingSky.trim()===text)pendingSky=''
  if(!field.isConnected||!sheet.open)return
  close()
  if(page==='space'){render(false);restoreControl('archive');return}
  if(page!=='stars')return
  sky(index)
  const active=home.querySelector('.lit[data-q="readstar:'+next[0].id+'"]')
  if(nextIndex!==index){
   fill(home.querySelector('.skyroom'),()=>{if(page==='stars')sky(nextIndex,true)})
  }else{
   active?.focus({preventScroll:true});active?.classList.add('born')
  }
  break
 }
 case 'bottled':case 'readstar':
  if(n)modal('星笺',`<small>${timestamp(n.time)}</small><p class="quote readstar">${E(n.text)}</p>
  <div class="actions">${a==='bottled'?button('starjar','回到星瓶','sparkles','solid'):button('close','读完了','sparkles','solid')}${button('starcard:'+k,'做成明信片','image','sub')}${button('delstar:'+k,'删除','trash-2','danger')}</div>`)
  break
 case 'archive':
  archive(list);break
 case 'delstar':confirmBox('删除这张星笺？',n&&groupOf(n)<index?'星瓶里会少一颗星。':'这颗星会重新空出来。','loststar:'+k,'确认删除');break
 case 'loststar':if(await persist({...state,skyIndex:index,stars:list.filter(n=>n.id!==k)})){close();if(page==='space'){render(false);restoreControl('archive')}else sky()}break
 }
}

let month=new Date(),dayFilter='',calendarOpen=false
const sameDate=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),start=(new Date(y,m,1).getDay()+6)%7
 const entries=new Map()
 for(const n of state.notes){const day=sameDate(new Date(n.time));if(!entries.has(day))entries.set(day,n)}
 const days=Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>{
  const d=new Date(y,m,i+1),key=sameDate(d)
  const match=entries.get(key)
  const tone=moods.indexOf(match?.mood)
  return button('day:'+key,String(i+1),'',(match?'recorded ':'')+(key===sameDate(new Date())?'today-date':''),`style="--tone:${tones[tone]||'#93aa90'}" aria-pressed="${dayFilter===key}" aria-label="${m+1}月${i+1}日${match?'有记录':''}" ${match?'':'disabled'}`)
 }).join('')
 return `<section class="block diary" id="entry-calendar"><div class="qline">${small('prevmonth','上个月','chevron-left')}<h3>${y} 年 ${m+1} 月</h3>${small('nextmonth','下个月','chevron-right')}</div>
 <div class="dates">${Array.from('一二三四五六日',t=>'<span>'+t+'</span>').join('')}${'<span></span>'.repeat(start)}${days}</div>
 ${button('allnotes',dayFilter?'查看所有记录':'回到本月','calendar-days','more')}</section>`
}
function flipMonth(a,k){
 if(a==='day'){dayFilter=dayFilter===k?'':k;calendarOpen=false}
 else{
  dayFilter=''
  month=a==='allnotes'?new Date():new Date(month.getFullYear(),month.getMonth()+(a==='prevmonth'?-1:1),1)
 }
 render(false)
 const target=home.querySelector('[data-q="'+a+(k?':'+k:'')+'"]')
 ;(target?.offsetWidth?target:home.querySelector('.date-toggle'))?.focus({preventScroll:true})
}

G.accountPrivacy=privacy
let accountUI
const setupAccess=()=>G.accounts.setup({modal,close,logo,guest:enterGuest,canCopy:()=>!failed&&(!state.pin||guestUnlocked),getHouse:()=>state,empty,hasDraft:()=>!!(draft||pendingSky||G.depth())})
G.farm.setup({modal,close,navigate})
G.letters.init({modal,close,navigate,status,read:()=>state,persist,locked:()=>locked,current:()=>page})
G.seven.init({bed(){navigate('rain');soundMinutes=15;home.querySelector('[data-sleep]').value='15';home.querySelector('.window').classList.add('v-bed');home.querySelector('h1').textContent='睡前陪伴';home.querySelector('.window p').textContent='想听雨时点播放，15 分钟后慢慢安静下来。'},modal,close,navigate,status,read:()=>state,persist,nightIndex,confirmBox,render,yardNews,yardStrip,locked:()=>locked})
const helpRow=()=>row('help','心理援助热线','heart-handshake')
const utilities=()=>`<div class="tool-grid">${[
 ['privacy','shield-check','隐私与备份','导出或恢复本机记录'],
 ['prefs','settings-2','偏好设置','外观、声音与提醒'],
 ['pin','lock-keyhole','应用锁','管理六位数字锁码']
].map(([k,i,t,d])=>button(k,`<span><strong>${t}</strong><small>${d}</small></span>${I('chevron-right',17)}`,i,'tool-tile')).join('')}</div>`

const tones=['#a98c76','#8291bd','#a98dbb','#d47a53','#bf9f44','#619b8a','#d59047','#c88396']
function moodFace(index){
 const lips=['M16 26q2-2 4 0t4 0','M16 28q4-5 8 0','M17 26h6','M17 27q3-3 6 0','M17 27q3-3 6 0','M16 25q4 4 8 0','M15 24q5 8 10 0','M16 25q4 5 8 0']
 const eyes=['M13 19v2m14-2v2','M11 20l4 1m10 0l4-1','M11 21h4m10 0h4','M11 17l5 3m8 0l5-3M14 21v1m12-1v1','M11 17l4-2m10 0l4 2M14 20v1m12-1v1','M11 19q2 3 5 0m8 0q3 3 5 0','M11 21q2-5 5 0m8 0q3-5 5 0','M13 19v2m14-2v2']
 return `<svg aria-hidden="true" width="42" height="42" viewBox="0 0 40 40" style="--tone:${tones[index]}">
 <circle cx="20" cy="21" r="17" fill="color-mix(in srgb,var(--tone) 47%,#fff4da)" stroke="var(--tone)" stroke-opacity=".45"/>
 <path fill="none" stroke="#483e37" stroke-linecap="round" d="${eyes[index]}${lips[index]}"/>
 <path stroke="#c06953" stroke-opacity=".35" stroke-linecap="round" style="stroke-width:3" d="M9 24h2m18 0h2"/>
 <path fill="var(--tone)" d="M20 6Q10 7 11 1Q19 0 20 6Q24 0 30 2Q27 8 20 6"/></svg>`
}
function moodButtons(){return moods.map((m,i)=>button('feel:'+i,moodFace(i)+'<span>'+m+'</span>','','',`aria-label="记下心情，${m}"`)).join('')}
function checkIn(){
 const items=moodButtons()
 return `<section class="moment"><div><h2>今天过得怎么样？</h2></div><div class="faces">${items}</div></section>`
}
function journal(){
 const filtered=state.notes.filter(n=>!dayFilter||sameDate(new Date(n.time))===dayFilter)
 const finder=filtered.length?`<div class="journal-tools"><input type="search" id="notes-query" placeholder="搜索手记" aria-label="搜索手记" autocomplete="off" maxlength="100"><select id="notes-mood" aria-label="按心情查找"><option value="">全部心情</option>${[...moods,'随笔'].map(m=>`<option>${m}</option>`).join('')}</select></div>
 <div class="journal-count"><small role="status" data-found>共 ${filtered.length} 篇</small>${button('resetFind','清除筛选','','reset-find','hidden')}</div>`:''
 const entries=filtered.map(n=>`<article class="qnote" data-mood="${E(n.mood||'随笔')}"><div class="note-head">${n.mood&&moods.includes(n.mood)?moodFace(moods.indexOf(n.mood)):I('pen-line',22)}<h3>${E(n.mood||'随笔')}</h3><time>${E(timestamp(n.time))}</time></div>
 <p>${E(n.text)}</p><div class="actions">${button('notecard:'+n.id,'做成明信片','image','make-card')}${button('edit:'+n.id,'编辑','pencil-line') }${button('delete:'+n.id,'删除','trash-2')}</div></article>`).join('')
 return `${G.letters.back()}<section class="qintro journal-cover paper-hero"><h1 tabindex="-1">心情手记</h1>
 ${button('note',draft?'继续写':'写手记','pencil-line','solid')}</section>
 ${checkIn()}${G.seven.links('journal')}<div class="diary-layout">${button('toggleDates','按日期查看'+I('chevron-down',17),'calendar-days','date-toggle',`aria-expanded="${calendarOpen}" aria-controls="entry-calendar"`)}${calendar()}<div class="block record-list">
 ${dayFilter?button('allnotes',E(dayFilter)+' · 清除日期','chevron-left','more'):''}
 ${finder}${entries||`<div class="blank"><p>第一篇手记会留在这里。</p></div>`}</div></div>`
}
function space(){
 const links=[['archive','sparkles','我的星笺',(state.stars?.length||0)+' 张','star-tray'],['my-hearts','heart','我的收藏',state.hearts.length+' 项','heart-tray']]
 return `<section class="qintro"><h1 tabindex="-1">我的空间</h1>${G.accounts.card()}</section>
 ${heading('庭院近况',button('yard','管理庭院 '+I('chevron-right',16),'','more'))}${yardStrip()}
 ${heading('我的记录')}<div class="space-links">${links.map(([a,i,title,n,c])=>button(a,'<span>'+title+'<small>'+n+'</small></span>'+I('chevron-right',18),i,c)).join('')}</div>
 ${G.seven.links('space')}${heading('设置与安全')}${utilities()}`
}
function filterNotes(clear=false){
 const panel=home.querySelector(':scope > main[data-tab="journal"] .record-list')
 if(!panel)return
 const input=panel.querySelector('#notes-query'),choice=panel.querySelector('#notes-mood')
 if(!input||!choice)return
 if(clear){input.value=choice.value='';input.focus()}
 const value=input.value.trim().toLocaleLowerCase()
 let n=0
 panel.querySelectorAll('.qnote').forEach(el=>{
  const mood=el.dataset.mood
  el.hidden=!!(choice.value&&choice.value!==mood)||!(mood+' '+el.querySelector('p').textContent).toLocaleLowerCase().includes(value)
  if(!el.hidden)n++
 })
 panel.querySelector('[data-found]').textContent=n?'共 '+n+' 篇':'没找到相符的手记'
 panel.querySelector('.reset-find').hidden=!choice.value&&!input.value
}
home.addEventListener('input',e=>{if(e.target.matches('#notes-query,#notes-mood'))filterNotes()})
function support(){
 return `<div class="qintro"><h1 tabindex="-1">心理支持</h1><p>想和人说说话时，可以直接拨打心理援助热线。</p>
 ${button('help','心理援助热线','heart-handshake','solid')}</div>
 <section class="contact"><div><h2>找信任的人聊一聊</h2><p>${message}</p></div>${button('copy:msg','复制这句话','book-open','outline')}</section>
 ${G.letters.animals()}
 <p class="service-note">栖间提供日常记录与陪伴，不提供诊断、治疗或实时危机干预。没有人在线查看你的记录。</p>`
}
let onlyHearts=false
function shelf(){
 const keys=onlyHearts?state.hearts:Object.keys(projects)
 const filters=`<div class="shelf-controls"><div role="group" aria-label="筛选去处">${button('show:all','全部','book-open','',`aria-pressed="${!onlyHearts}"`)}${button('show:hearts','我的收藏 <span>'+state.hearts.length+'</span>','heart','',`aria-pressed="${onlyHearts}"`)}</div>
 ${state.recent&&state.last?button(state.last,'继续 · '+projects[state.last].name,'footprints','more'):''}</div>`
 return intro('去处','去院子里看看，或是在窗边歇一会儿。')+G.seven.links('shelf')+filters+
 (keys.length?cards(true,keys):`<div class="empty-shelf block">${I('heart',31)}<h2>还没有收藏</h2><p>点画面右上角的心形，就能把喜欢的活动收在这里。</p>${button('show:all','查看全部','book-open','sub')}</div>`)
}
function restoreControl(key){
 const el=[...home.querySelectorAll('[data-q]')].find(b=>b.dataset.q===key)
 el?.focus({preventScroll:true})
}
// A single live header and one noninteractive outgoing view, even during rapid taps.
// The other two banner images are already decoded for the Today view.
const spaceArt=new Image()
spaceArt.decoding='async'
spaceArt.fetchPriority='low'
spaceArt.src='art/hero.webp'
spaceArt.decode?.().catch(()=>{})
const preferStill=matchMedia('(prefers-reduced-motion: reduce)')
let leaving=null
const motionOK=()=>!G.s.reduce&&!preferStill.matches&&!document.hidden&&!!Element.prototype.animate
function clearMotion(){
 leaving?.remove()
 leaving=null
 for(const a of home.getAnimations?.({subtree:true})||[]){
  if(a.id==='house-motion')a.cancel()
 }
}
function glide(node,frames,duration,delay=0,easing='cubic-bezier(.22,.74,.22,1)'){
 if(!node)return
 return node.animate(frames,{duration,delay,easing,fill:node.closest('.tab-departure')?'both':'backwards',id:'house-motion'})
}
function captureTab(target){
 const main=home.querySelector(':scope > main[data-tab]'),from=main?.dataset.tab
 if(!main||!primary.includes(from)||!primary.includes(target)||from===target||!Object.hasOwn(tabs,target)||!Object.hasOwn(tabs,page)||!motionOK()){
  clearMotion();return null
 }
 const marker=home.querySelector('.qtop [aria-current] i')
 const start=marker.getBoundingClientRect()
 const color=getComputedStyle(marker).backgroundColor
 const bounds=main.getBoundingClientRect()
 const direction=Math.sign(Object.keys(tabs).indexOf(target)-Object.keys(tabs).indexOf(from))
 clearMotion()
 return {main,top:bounds.top,start,color,direction}
}
function switchTab(previous,main){
 const {start,color,top,direction}=previous
 const pill=home.querySelector('.qtop [aria-current] i')
 const next=pill.getBoundingClientRect()
 const dx=start.left+start.width/2-next.left-next.width/2
 const stretch=start.width/next.width
 const narrow=home.clientWidth<=850
 const distance=direction*(narrow?12:Math.min(38,home.clientWidth*.034))
 const duration=narrow?390:465
 if(Math.abs(next.top-start.top)>5&&innerWidth>=1050){glide(pill,[{transform:'translateY('+(start.top-next.top)+'px)'},{transform:'none'}],duration)}else if(Math.abs(next.top-start.top)<100&&next.width>0){
  glide(pill,[
   {transform:`translateX(${dx}px) scaleX(${stretch})`,backgroundColor:color},
   {transform:`translateX(${dx*.39}px) scaleX(${Math.max(1,stretch)*1.075})`,offset:.53},
   {transform:'none'}
  ],duration,0,'cubic-bezier(.24,.68,.22,1)')
  glide(pill.parentElement.querySelector('svg'),[
   {transform:'scale(.92)'},{transform:'translateY(-1px) scale(1.11)',offset:.58},{transform:'none'}
  ],330,65)
 }
 // Keep the actual illustration and its canvas intact until the incoming view covers them.
 const layer=document.createElement('div')
 layer.className='tab-departure'
 layer.inert=true;layer.setAttribute('aria-hidden','true')
 layer.style.width=home.clientWidth+'px'
 const old=previous.main
 old.classList.add('tab-moving')
 old.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
 old.querySelectorAll('[data-grow]').forEach(el=>el.removeAttribute('data-grow'))
 old.querySelectorAll('[data-q]').forEach(el=>el.removeAttribute('data-q'))
 old.style.cssText=`position:absolute;top:${top}px;left:0;right:0;margin-block:0;`
 layer.append(old);home.append(layer);leaving=layer
 const fade=glide(layer,[{opacity:1},{opacity:0}],narrow?260:310,0,'cubic-bezier(.35,.02,.28,1)')
 const departingTitle=old.querySelector('.pan-words,.qintro,.farm-head')
 if(departingTitle){
  for(const el of departingTitle.children)glide(el,[{opacity:1,transform:'none'},{opacity:0,transform:`translate3d(${-distance*.5}px,-5px,0)`}],170,0,'ease-in-out')
 }
 if(old.dataset.tab!=='today')glide(old,[{transform:'none'},{transform:`translate3d(${-distance*.45}px,0,0)`}],330)
 fade.onfinish=()=>{
  layer.remove()
  if(leaving===layer)leaving=null
 }
 main.classList.add('tab-moving')
 const hero=main.querySelector('.panorama,.qintro,.farm-head')
 const ease='cubic-bezier(.18,.76,.22,1)'
 if(page!=='today')glide(hero,[{transform:`translate3d(${distance*.45}px,0,0)`},{transform:'none'}],duration+80,0,ease)
 const title=hero.querySelector('.pan-words')||hero
 Array.from(title.children).forEach((el,i)=>glide(el,[
  {opacity:0,transform:`translate3d(${distance*.62}px,9px,0)`},
  {opacity:1,transform:'none'}
 ],duration,88+i*30,ease))
 const rows=Array.from((main.querySelector('.farm')||main).children).filter(el=>el!==hero&&el.id!=='notice')
 const limit=home.clientHeight+70
 const visible=rows.filter(el=>el.getBoundingClientRect().top<limit)
 visible.forEach((row,i)=>{
  const children=row.matches('.postcards,.breaks,.tool-grid,.space-links')?[...row.children]:[row]
  children.forEach((item,j)=>{
   const order=direction>0?j:children.length-1-j
   glide(item,[{opacity:.24,transform:`translate3d(${distance*.58}px,15px,0)`},{opacity:1,transform:'none'}],
    duration,Math.min(170,42+i*32+order*32),ease)
  })
 })
}
preferStill.addEventListener?.('change',clearMotion)
window.addEventListener('resize',()=>{if(leaving)clearMotion()})
home.addEventListener('keydown',event=>{
 if(page==='today'&&event.target.closest('.panorama')&&['ArrowLeft','ArrowRight'].includes(event.key)&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
  event.preventDefault()
  scenery(vista+(event.key==='ArrowLeft'?-1:1))
  if(event.target.closest('.pan-dots'))home.querySelector('.pan-dots [aria-pressed="true"]').focus({preventScroll:true})
  return
 }
 const item=event.target.closest('.qtop nav button')
 if(!item||event.altKey||event.ctrlKey||event.metaKey)return
 const keys=primary,i=keys.indexOf(item.dataset.q)
 const next={ArrowUp:(i+keys.length-1)%keys.length,ArrowDown:(i+1)%keys.length,ArrowLeft:(i+keys.length-1)%keys.length,ArrowRight:(i+1)%keys.length,Home:0,End:keys.length-1}[event.key]
 if(next===undefined)return
 event.preventDefault()
 home.querySelector('.qtop nav [data-q="'+keys[next]+'"]')?.focus({preventScroll:true})
})
home.addEventListener('scroll',()=>home.classList.toggle('scrolled',home.scrollTop>20),{passive:true})
const lightLabel=()=>I(night()?'sun':'moon',18)+'<span>'+(night()?'白昼':'夜间')+'</span>'
function render(reset=true,previous=null){
 home.dataset.page=page
 const prev=home.scrollTop
 document.title='栖间 · '+tabs[page][1]
 if(!previous){
  clearMotion()
  const nav=Object.entries(tabs).filter(([id])=>primary.includes(id)).map(([id,[icon,title]])=>button(id,'<i aria-hidden="true"></i><span>'+title+'</span>',icon,'',id===parentTab(page)?'aria-current="page"':'')).join('')
  home.innerHTML=`<header class="qtop"><div class="qwrap qline">${button('today',logo,'','brand','aria-label="栖间今天"')}<nav aria-label="主导航">${nav}</nav><div class="v-side"></div><div class="v-path"></div><div class="tools">
  ${button('mixer',wave+'<span>声景</span>','','mixbutton','aria-label="山间声景"')}
  ${button('theme',lightLabel(),'','light-key')}
  ${button('help','求助','heart-handshake','aid-key','aria-label="心理援助热线"')}
  </div></div></header>`
 }else{
  const nav=home.querySelector('.qtop nav')
  nav.querySelector('[aria-current]').removeAttribute('aria-current')
  nav.querySelector('[data-q="'+page+'"]').setAttribute('aria-current','page')
  previous.main.remove()
 }
 const side=home.querySelector('.v-side')
 const shortcut=page==='space'?'journal':'tree'
 if(side.dataset.link!==shortcut){
  side.dataset.link=shortcut
  side.innerHTML=G.seven.side(shortcut)
 }
 home.querySelector('.v-path').innerHTML=page==='today'?G.seven.light(night())[1]:tabs[page][1]
 const main=document.createElement('main')
 main.className=['space','support','journal','atlas','board'].includes(page)?'qwrap thin':'qwrap'
 main.dataset.tab=page
 main.innerHTML=`${({today,yard:G.seven.yard,atlas:G.letters.atlas,board:G.letters.board,shelf,journal,space,support})[page]()}
 <div id="notice" role="status">${failed?'暂时无法读取本机数据，请检查浏览器存储权限。':''}</div>
 <footer>${page==='support'?'':button('help','心理援助热线','heart-handshake')}</footer>`
 home.append(main)
 if(page==='today')scenery(vista)
 home.scrollTop=reset?0:prev
 home.classList.toggle('scrolled',home.scrollTop>20)
 if(previous)switchTab(previous,main)
 if(reset&&!first)main.querySelector('h1').focus({preventScroll:true})
}
const moods=['说不清','低落','疲惫','生气','担心','平静','轻快','想念']
function record(n){
 editor=n?.id||'';selected=n?.mood||''
 modal(editor?'编辑记录':'记下此刻',`<p>心情和文字，填一项就能保存。</p>
 <div class="chips" role="group" aria-label="此刻的心情">${moods.map(m=>button('mood:'+m,m,'','chip',`aria-pressed="${m===selected}"`)).join('')}</div>
 <textarea id="words" aria-label="想写的话，可留空" maxlength="3000" rows="5" placeholder="今天发生了什么？">${E(n?.text||'')}</textarea>
 <small>${editor?'关闭后放弃本次改动，原记录保留。':'仅留在本机。关闭后，草稿会留到本次退出。'}</small>
 <div class="actions">${button('save','保存','check','solid') }${button('calm','先坐一会儿','leaf','sub')}</div>`)
 $('#words').oninput=remember
}
function remember(){if(!editor)draft={mood:selected,text:$('#words').value}}
let savingNote=false
async function saveNote(){
 const text=$('#words').value.trim()
 if(!text&&!selected)return status('选一个心情，或留下一句话就可以保存。')
 if(savingNote)return
 savingNote=true
 const field=$('#words'),wasEditing=!!editor,mo=selected
 const notes=editor?state.notes.map(n=>n.id===editor?{...n,text,mood:selected}:n):[{id:G.id(),text,mood:selected,time:Date.now()},...state.notes]
 const ok=await persist({...state,notes})
 savingNote=false
 if(!ok)return
 if(!wasEditing&&draft&&(draft.text||'').trim()===text&&draft.mood===mo)draft=null
 if(!field.isConnected||!sheet.open)return
 if(!wasEditing)month=new Date()
 dayFilter=''
 modal('手记已保存',`<p>在「心情手记」里，可以按日期或心情找回这篇记录。</p><div class="actions">${button('close','完成','','solid') }${button('journal','查看手记','book-open','sub')}</div>`)
 const id=lastFocus?.dataset.q;render(false)
 lastFocus=[...home.querySelectorAll('[data-q]')].find(b=>b.dataset.q===id)
}
const message='我现在有点难熬。你方便陪我待一会儿，或和我通个电话吗？'
const supportNumber='12356'
const phoneIcon=`<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3H4a2 2 0 0 0-2 2.2A19 19 0 0 0 18.8 22a2 2 0 0 0 2.2-2v-2.6a2 2 0 0 0-1.6-2l-3.2-.8a2 2 0 0 0-1.9.5l-1.4 1.4a15 15 0 0 1-5.4-5.4l1.4-1.4a2 2 0 0 0 .5-1.9l-.9-3.3A2 2 0 0 0 6.5 3Z"/><path d="M14 6a5 5 0 0 1 4 4m-4-8a9 9 0 0 1 8 8"/></svg>`
function help(){
 modal('心理援助',`<section class="aid-card">
 <h3>中国大陆 · 全国统一心理援助热线</h3>
 <div class="aid-actions"><a href="tel:${supportNumber}" aria-label="拨打心理援助热线 ${supportNumber}">${phoneIcon}<b>${supportNumber}</b></a>
 ${button('copy:'+supportNumber,'复制号码','','sub','aria-label="复制号码 '+supportNumber+'"')}</div>
 <p>有心事想找人聊聊时，可以拨打这个号码，寻求心理咨询和情绪支持。</p>
 <small>在支持通话的设备上，点号码打开拨号界面。</small>
 </section>
 <h3>想请人陪一会儿</h3><p class="quote">${message}</p>${button('copy:msg','复制这句话','book-open','outline')}
 <small>不会自动发送消息，也不记录你在这里的点击。</small>
 <small>如果正面临人身危险，请先到安全的地方，联系身边可信任的人和当地紧急服务。</small>`)
}
const toggle=(k,t,on)=>button('toggle:'+k,`<span>${t}</span><i></i>`,'','qrow sw',`role="switch" aria-checked="${!!on}"`)
const chooser=(name,title,items,v)=>`<div><label for="set-${name}">${title}</label><select id="set-${name}" data-pref="${name}">${Object.entries(items).map(([k,t])=>`<option value="${k}" ${String(v)===k?'selected':''}>${t}</option>`).join('')}</select></div>`
function prefs(){
 const s=G.s,hours=Object.fromEntries(Array.from({length:24},(_,i)=>[i,String(i).padStart(2,'0')+':00']))
 modal('偏好设置',`${row('account',G.accounts.name?'管理账号 · '+E(G.accounts.name):'登录或注册本机账号','lock-keyhole')}<div class="set">${chooser('theme','光线',{auto:'随时间',day:'白昼',night:'夜间'},s.theme)}
 ${chooser('scale','文字大小',{100:'标准',115:'较大',130:'大字'},s.scale)}
 ${toggle('reduce','减弱动态',s.reduce)}${toggle('muted','全局静音',s.muted)}
 <div><label for="qvol">声音音量</label><input type="range" id="qvol" min="0" max="100" data-pref="vol" value="${s.vol}"></div>
 ${toggle('recent','在「去处」显示上次打开的地方',state.recent)}</div>
 <small>只记录上次去过的地方。关掉后会清除这条记录。</small>
 ${button('reduceSit','减弱动态，先坐一会儿','leaf','outline')}
 <h3>来信提醒</h3>${window.isNativeGarden?toggle('notify','允许庭院提醒',s.notify):'<p>网页版不发送系统通知。来信会安静地留在庭院。</p>'}
 <div class="set">${chooser('restFrom','安静时段开始',hours,s.restFrom??22)}${chooser('restTo','安静时段结束',hours,s.restTo??8)}</div>
 <small>安静时段内不提醒，过后不补发。起止相同表示全天安静。</small>
 ${row('privacy','隐私与备份','shield-check')}${row('pin','应用锁','lock-keyhole')}${helpRow()}`)
}
function sync(){
 if(G.s.reduce)clearMotion()
 G.refreshHouseControls()
 G.save({silent:true});G.appearance();G.audio();G.schedule(true)
 if(!G.app.hidden&&G.calm){
  const b=$('#calm-rain');b.disabled=G.s.muted||!G.s.vol
  b.querySelector('span').textContent=b.disabled?'雨声已静':'听一会儿雨'
  if(b.disabled){G.previewRain(null);b.setAttribute('aria-pressed','false')}
 }
 if(page==='rain'){refreshRain()}
 if(page==='today'||page==='yard'||page==='space')refreshCover()
 if(tabs[page]){
  const t=home.querySelector('[data-q="theme"]')
  t.innerHTML=lightLabel();t.title=night()?'切换到白昼':'切换到夜间';t.setAttribute('aria-label',t.title)
 }
}
sheet.onchange=e=>{
 const k=e.target.dataset.pref
 if(!k)return
 if(page==='rain'&&k==='vol')rainVolume=Number(e.target.value)
 G.s[k]=k==='theme'?e.target.value:Number(e.target.value)
 sync()
}


function snapshot(){return JSON.stringify({format:'qijian-1',house:{...state,pin:null},garden:G.s})}
function excerpt(){
 return ['栖间 · 此刻记录',...state.notes.map(n=>timestamp(n.time)+'  '+n.mood+'\n'+n.text),'星夜寄语',...(state.stars||[]).map(n=>timestamp(n.time)+'\n'+n.text),'寄心庭院 · 文字摘录',
 ...[...G.s.artworks,...G.s.stories].map(n=>[timestamp(n.createdAt),n.title,n.mood,n.body,n.text,n.letter,n.note].filter(Boolean).join('\n'))].join('\n\n')
}
function size(s){const bytes=new Blob([s]).size;return bytes>1048576?(bytes/1048576).toFixed(2)+' MB':Math.ceil(bytes/1024)+' KB'}
function privacy(){
 modal('隐私与本机备份',`<p>${G.accounts.name?'当前账号「'+E(G.accounts.name)+'」的记录在本机加密保存。':'当前是访客空间。记录仅保存在本机，未加密。'}不上传，不分析。清除站点数据或更换浏览器可能丢失记录。</p>
 <h3>完整备份 · ${size(snapshot())}</h3>
 <p>包含 ${state.notes.length} 条记录、${(state.stars||[]).length} 张星笺、${(state.letters||[]).length} 封未来信、${(state.posts||[]).length} 条心灵寄语、${state.hearts.length} 个收藏、偏好与上次去处，以及庭院的 ${G.s.artworks.length} 件作品、${G.s.stories.length} 篇故事、照片、旅程和物品。不含登录凭据、恢复码、应用锁码或未保存的草稿。</p>
 <small>完整备份含未到期信件，文字摘录不含未来信。两者均为明文，请妥善保管。恢复后需重新允许通知。</small>
 <div class="actions">${button('backup','导出完整备份','download','solid') }${button('text','文字摘录 · '+size(excerpt()),'book-open','outline')}</div>
 <input id="loadfile" hidden type="file" accept=".json,application/json">
 ${row('load','恢复栖间或旧庭院备份','upload') }${row('pin','应用锁','lock-keyhole') }
 ${button('erase','清空当前空间的数据','trash-2','danger')}`)
 $('#loadfile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  try{
   if(f.size>100*1024*1024)throw Error()
   const obj=JSON.parse(await f.text(),(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k))throw Error()
    return v
   })
   if(!e.target.isConnected||!sheet.open||locked)return
   const old=obj.format==='manman-garden-1'
   if(!old&&(obj.format!=='qijian-1'||!validHouse(obj.house)))throw Error()
   if(!G.validGarden(obj.garden))throw Error()
   restore={garden:G.upgrade(obj.garden),house:old?state:{...obj.house,pin:state.pin}}
   confirmBox('恢复备份？',(old?'仅替换本机庭院，保留主屋记录。':'将替换本机庭院和主屋，载入 '+restore.house.notes.length+' 条记录。')+'含 '+restore.garden.artworks.length+' 件作品。未保存的草稿会丢失。','apply','确认替换')
  }catch{status('无法读取。请选用完整的栖间或庭院 JSON 备份（不超过 100 MB）。')}
 }
}
function validHouse(h){
 if(!G.letters.valid(h)||!G.seven.validLetters(h?.letters))return false
 if(!h||!Array.isArray(h.notes)||new Set(h.notes.map(n=>n?.id)).size!==h.notes.length)return false
 if(Array.isArray(h.stars)){
  const ids=new Set(),slots=new Set()
  for(const n of h.stars){
   if(!n||typeof n.id!=='string')return false
   const slot=String(groupOf(n))+':'+n.slot
   if(ids.has(n.id)||slots.has(slot))return false
   ids.add(n.id);slots.add(slot)
  }
 }
 if(h?.skyIndex!=null&&(!Number.isSafeInteger(h.skyIndex)||h.skyIndex<0||h.skyIndex>=Number.MAX_SAFE_INTEGER))return false
 if(h?.stars!==undefined&&(!Array.isArray(h.stars)||!h.stars.every(n=>n&&Number.isSafeInteger(n.group??0)&&(n.group??0)>=0&&(n.group??0)<Number.MAX_SAFE_INTEGER&&Number.isInteger(n.slot)&&n.slot>=0&&n.slot<capacity&&typeof n.text==='string'&&Number.isFinite(n.time)&&Math.abs(n.time)<8e15&&/^[a-z0-9_-]+$/i.test(n.id))))return false
 return h&&Array.isArray(h.notes)&&h.notes.every(n=>n&&/^[a-z0-9_-]+$/i.test(n.id)&&Number.isFinite(n.time)&&Math.abs(n.time)<8e15&&typeof n.text==='string'&&(!n.mood||moods.includes(n.mood)))&&Array.isArray(h.hearts)&&h.hearts.every(k=>Object.hasOwn(projects,k))&&(!h.last||Object.hasOwn(projects,h.last))
}
function confirmBox(title,detail,action,label){
 modal(title,`<p>${E(detail)}此操作无法撤销。</p><div class="actions">${button('close','先保留','','solid') }${button(action,label,'','danger')}</div>`,'[data-q="close"].solid')
}
async function replaceAllData(next){
 if(G.accounts.name){
  try{
   const garden={...next.garden,notify:false}
   await G.accounts.write({house:next.house,garden})
   G.s=garden;state=next.house;await G.schedule(true)
   history.replaceState(null,'','#today');location.reload()
  }catch{status('未能保存，原记录已保留。请检查本机空间。')}
  return
 }
 const prev=G.s,old=state
 if(!await persist(next.house))return
 G.s=next.garden;G.s.notify=false
 if(!await G.save({silent:true})){G.s=prev;await persist(old);status('本机空间不足，原记录已保留。');return}
 await G.schedule(true)
 history.replaceState(null,'','#today')
 location.reload()
}
const hash=async(pin,salt)=>{
 const enc=new TextEncoder(),material=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:200000,hash:'SHA-256'},material,256)
 return Array.from(new Uint8Array(bits)).join('.')
}
function pinPanel(){
 if(!crypto.subtle)return modal('应用锁','<p>当前连接不支持安全校验。请使用本机文件、localhost 或 HTTPS。</p>')
 const on=!!state.pin
 modal('应用锁',`<p>重新打开或切回栖间时需要六位数字。应用锁仅遮挡界面。${G.accounts.name?'忘记锁码时，可退出账号，再用恢复码重设密码并解除应用锁。':'访客记录和备份未加密。请保管好锁码，访客锁码无法找回。'}</p>
 <form id="setpin"><input aria-label="六位数字" required type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="${on?'输入当前锁码':'设置六位数字'}">
 ${on?'':'<input required type="password" inputmode="numeric" aria-label="再次输入" maxlength="6" placeholder="再次输入">'}
 <button class="solid">${on?'关闭应用锁':'启用应用锁'}</button></form>`)
 $('#setpin').onsubmit=async e=>{
  e.preventDefault();const form=e.target,code=form[0].value
  if(!on&&code!==form[1].value)return status('两次输入不一致。')
  const salt=state.pin?.salt||crypto.getRandomValues(new Uint32Array(4)).join('.'),digest=await hash(code,salt)
  if(!form.isConnected||!sheet.open||locked)return
  if(on&&digest!==state.pin.digest)return status('锁码不匹配。')
  if(await persist({...state,pin:on?null:{digest,salt}}))modal(on?'应用锁已关闭':'应用锁已开启',button('close','知道了','','solid'))
 }
}
function shield(){
 if(!state?.pin||locked||(!guestUnlocked&&!$('#entry').hidden))return
 locked=true;document.documentElement.classList.add('shield')
 lock.innerHTML=`<form><h2>栖间已锁定</h2><input type="password" required pattern="[0-9]{6}" maxlength="6" inputmode="numeric" aria-label="输入锁码" placeholder="六位数字"><button class="solid">解锁</button><div role="status"></div><small>中国大陆 · 心理援助热线　<a href="tel:${supportNumber}" aria-label="拨打心理援助热线 ${supportNumber}">${phoneIcon} ${supportNumber}</a></small></form>`
 if(G.accounts.name){
  const leave=document.createElement('button')
  leave.type='button';leave.textContent='退出账号，返回登录页';leave.onclick=async()=>{try{await G.accounts.leave(false)}catch{lock.querySelector('[role=status]').textContent='无法退出，请重新打开页面。'}}
  lock.querySelector('form').appendChild(leave)
 }else if(!page){
  const back=document.createElement('button')
  back.type='button';back.textContent='返回登录页'
  back.onclick=()=>{
   locked=false;lock.close();lock.replaceChildren();document.documentElement.classList.remove('shield')
   navigate('login')
  }
  lock.querySelector('form').appendChild(back)
 }
 lock.oncancel=e=>e.preventDefault()
 lock.showModal()
 lock.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const f=e.target
  if(await hash(f[0].value,state.pin.salt)!==state.pin.digest){f[0].value='';f.querySelector('div').textContent='锁码不匹配。';return}
  guestUnlocked=true;locked=false;lock.close();lock.replaceChildren();document.documentElement.classList.remove('shield')
  if(!page)navigate(location.hash.slice(1)||'today')
  else G.audio()
 }
}
let ctx,rainGain,rainSource,rainPlayer,rainVolume
function stopRain(){
 if(rainPlayer){G.stopShower();rainPlayer=null}
 if(rainSource){rainGain.gain.setTargetAtTime(0,ctx.currentTime,.045);rainSource.stop(ctx.currentTime+.25);rainSource=null}
}
async function sound(){
 if(rainSource||rainPlayer){stopRain();refreshRain();return}
 if(!rainVolume)rainVolume=25
 if(!(window.AudioContext||window.webkitAudioContext)){
  rainPlayer=G.playShower(rainVolume,()=>{rainPlayer=null;refreshRain();status('此设备暂时无法开启声音。')})
  refreshRain();return
 }
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  await ctx.resume()
  if(page!=='rain'||document.hidden||locked||rainSource)return
  const buf=ctx.createBuffer(2,ctx.sampleRate*7,ctx.sampleRate)
  for(let c=0;c<2;c++){
   const b=buf.getChannelData(c);let wet=0,drip=0
   for(let i=0;i<b.length;i++){
    if(Math.random()<.0018)drip=Math.random()*.7
    drip*=.994
    const v=Math.random()*2-1;wet=.955*wet+.045*v
    b[i]=(wet*2+v*(.12+drip))*(.9+.08*Math.sin(2*Math.PI*i/b.length))
   }
  }
  rainSource=ctx.createBufferSource();rainSource.buffer=buf;rainSource.loop=true
  rainGain=ctx.createGain();rainGain.gain.value=0;rainSource.connect(rainGain).connect(ctx.destination);rainSource.start()
  refreshRain()
 }catch{status('此设备暂时无法开启声音。')}
}
function refreshRain(){
 if(!rainVolume)stopRain()
 if(rainPlayer)rainPlayer.volume=rainVolume/100
 if(rainSource)rainGain.gain.setTargetAtTime(rainVolume*.004,ctx.currentTime,.25)
 const b=$('#listen')
 const active=!!(rainSource||rainPlayer)
 b.innerHTML=I(active?'volume-x':'volume-2',20)+(active?'停下雨声':G.s.muted||!rainVolume?'仅这次打开雨声':'听一会儿雨')
 b.setAttribute('aria-pressed',active)
 $('#rain-volume').value=rainVolume
 scheduleStop()
}
function windowView(){
 rainVolume=G.s.vol
 home.innerHTML=`<main class="window"><canvas class="weather" aria-hidden="true"></canvas><canvas class="mist" aria-label="用手指或鼠标在玻璃上画画"></canvas>
 <section><h1 tabindex="-1">一窗听雨</h1><p>划过玻璃，擦开一小片雾。</p><div class="fogtools">${button("fog","擦净窗雾","wind","sub") }${button("hideplayer","收起面板","eye-off","sub")}</div>
 <button id="listen" class="solid" data-q="sound"></button><label>音量<input type="range" id="rain-volume" min="0" max="100"></label>${timerRow()}
 <span id="notice" role="status"></span></section>${button("hideplayer","展开面板","cloud-rain","showplayer","hidden")}</main>`
 $('#rain-volume').oninput=e=>{rainVolume=Number(e.target.value);refreshRain()}

 G.mist($(".mist"))
 refreshRain()
 home.querySelector('h1').focus({preventScroll:true})
}

const skies=[['auto','随时令','sun-moon'],['spring','春花','flower-2'],['summer','盛夏','sun'],['fall','秋枫','leaf'],['winter','冬雪','snowflake'],['night','月夜','moon']]
function seasons(){
 return `<div class="v-scene-actions"><button data-v="tree">${I('sprout',20)}时光树</button><button data-v="layout">${I('pencil-line',19)}布置庭院</button></div><div class="season-strip" role="group" aria-label="庭院光线与四季">${skies.map(([id,t,i])=>button('season:'+id,t,i,'',`title="${t}"`)).join('')}</div>`
}
function changeSeason(k){
 if(G.calm||G.depth()||G.app.hidden)return
 const draw=()=>{
  G.s.theme=k==='auto'?'auto':k==='night'?'night':'day'
  if(k!=='night')G.s.season=k
  G.appearance();G.landscape();G.save({silent:true})
 }
 if(!G.s.reduce&&document.startViewTransition&&!$('#scene').hidden){
  document.startViewTransition(async()=>{draw();await $('#view').decode().catch(()=>{})})
 }else draw()
}


let guestUnlocked=false,guestPage='today'
const accessPages=['login','signup','recover']
function enterGuest(){
 if(locked||G.accounts.cancel())return
 if(!guestUnlocked&&state.pin){
  page='';history.replaceState(null,'','#'+guestPage)
  shield();return
 }
 guestUnlocked=true
 navigate(guestPage)
}
let returnTab='today',returnScroll=0,returnControl=''
function backToTab(){
 const origin=returnTab
 navigate(origin)
 if(page!==origin)return
 home.scrollTop=returnScroll
 if(returnControl)restoreControl(returnControl)
}
function navigate(target){
 if(locked||!state)return
 if(target==='farm'){
  if(page!=='garden')navigate('garden')
  if(!G.app.hidden){close();G.farm.show()}
  return
 }
 if(!G.accounts.name&&accessPages.includes(target)&&!$('#entry').hidden){
  return accountUI(target,true)
 }
 if(G.accounts.cancel())return
 const access=!G.accounts.name&&accessPages.includes(target)
 if(!access&&!Object.hasOwn(tabs,target)&&!['garden','rain','stars','calm','garden/calm'].includes(target))target='today'
 if(Object.hasOwn(tabs,page)&&['garden','rain','stars','calm','garden/calm'].includes(target)){
  returnTab=page;returnScroll=home.scrollTop
  returnControl=document.activeElement?.dataset.q||''
 }
 const directWalk=target==='garden'&&Object.hasOwn(tabs,page)
 const previous=captureTab(target)
 soundMinutes=0
 close();G.stopMist?.();stopRain();G.mix.stop();updateMixer();G.climate(null)
 home.classList.remove('immersed')
 if(page==='garden'&&!G.app.hidden){
  if(G.current()==='gardenFarm')G.close()
  if(!$('#prologue').hidden)$('#skip-film').click()
  G.kitten.silence();G.app.hidden=true;G.soundReady=false;G.musicPause();G.audio()
  if(G.calm)$('#calm-exit').click()
  $('#toast').hidden=true
 }
 if(access){
  if(page&&!accessPages.includes(page))guestPage=page
  page=target;document.body.dataset.route='entry'
  bar.hidden=home.hidden=true;G.hush=true
  return accountUI(target,true)
 }
 const calm=target==='calm'||target==='garden/calm'
 page=calm?'garden':target
 home.dataset.page=page;document.body.dataset.route=page
 const inside=['garden','rain','stars'].includes(page)
 bar.hidden=!inside;home.hidden=page==='garden'
 G.hush=page==='rain'||page==='stars'||calm
 G.schedule(true)
 if(inside){
  if(state.recent)persist({...state,last:page})
  document.title=projects[page].name+' · 栖间'
  const backLabel=returnTab==='support'?'求助':tabs[returnTab][1]
  bar.innerHTML=button('returnTab',backLabel,'arrow-left','back-tab',`aria-label="返回${backLabel}"`)+`<strong class="place-name">${projects[page].name}</strong><div class="tools">
   ${page==='garden'?small('mute',G.s.muted?'取消全局静音':'全局静音',G.s.muted?'volume-x':'volume-2'):''}
   ${button('help','求助','heart-handshake','quick-help') }${small('prefs','偏好设置','settings-2')}</div>`
  if(page==='stars'){sky()}
  else if(page==='rain'){windowView();home.scrollTop=0;G.climate(home.querySelector('canvas'),'rain')}
  else{
   G.app.hidden=false;G.landscape()
   if(directWalk)G.walkIn()
   if(!calm&&G.s.scene==='yard'&&!$('#scene').hidden)G.kitten.greet()
   if(['shop','inventory','bag','trip','travelItem','friends','host','purse','menu'].includes(G.current()))G.redraw()
   if(calm){
    $('#skip-film').click();G.enterStill()
   }else{
    G.tick()
    if(!$('#intro').hidden&&!G.depth()){$('#start').focus({preventScroll:true})}
    else ($('#pages .page')||$('#sit')).focus({preventScroll:true})
   }
   G.audio()
  }
 }else render(true,previous)
 first=false
 try{history.replaceState(null,'','#'+(calm?'garden/calm':page))}catch{}
}


document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-q]')
 if(!b||locked)return
 const [a,k]=b.dataset.q.split(':')
 if(a===page&&b.closest('.qtop')&&Object.hasOwn(tabs,a)){
  home.scrollTo({top:0,behavior:G.s.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return
 }
 if(a==='farm')return navigate('farm')
 if(a==='shelf'&&page!=='shelf')onlyHearts=false
 if(a==='journal'&&page!=='journal'){dayFilter='';calendarOpen=false;month=new Date()}
 if(b.closest('.qtop nav')&&e.detail===0){navigate(a);home.querySelector('.qtop nav [aria-current]')?.focus({preventScroll:true});return}
 if(Object.hasOwn(tabs,a)||['calm','rain','garden','stars'].includes(a))return navigate(a)
 switch(a){
 case 'toggleDates':calendarOpen=!calendarOpen;b.setAttribute('aria-expanded',calendarOpen);break
 case 'returnTab':backToTab();break
 case 'flowerField':case 'visitNow':case 'travelNow':
  if(page!=='garden')navigate('garden');G.visitPlace(a==='flowerField'?'purse':a==='visitNow'?'friends':'trip');break
 case 'account':G.accounts.name?accountUI():navigate('login');break
 case 'signup':if(!G.accounts.name)navigate('signup');break
 case 'weather':modal('庭院景色',seasons());G.landscape();break
 case 'season':close();changeSeason(k);break
 case 'expand':expand(!home.classList.contains('immersed'));break
 case 'pictureSize':pictureSize(b.getAttribute('aria-pressed')!=='true');break
 case 'next':case 'prev':case 'vista':scenery(a==='vista'?Number(k):vista+(a==='next'?1:-1));break
 case 'mixer':mixer();break
 case 'mixplay':
  try{if(G.mix.on)G.mix.stop();else await G.mix.play();updateMixer()}catch{G.mix.stop();updateMixer();status('此浏览器暂不支持多轨声景。可以在「一窗听雨」单独播放雨声。')}break
 case 'mixreset':G.mix.reset();mixer();break
 case 'day':case 'allnotes':case 'prevmonth':case 'nextmonth':flipMonth(a,k);break
 case 'newstar':case 'compose':case 'light':case 'archive':case 'delstar':case 'readstar':case 'loststar':case 'starjar':case 'bottled':starAction(a,k);break
 case 'mute':G.s.muted=!G.s.muted;sync();break
 case 'theme':G.s.theme=night()?'day':'night';sync();break
 case 'prefs':prefs();break
 case 'toggle':{
  if(k==='recent'){
   if(!await persist({...state,recent:!state.recent,last:''}))return
   if(page==='shelf')render(false)
   b.setAttribute('aria-checked',state.recent);break
  }
  if(k==='notify'&&!G.s.notify&&!(await G.native({action:'authorize'})).ok)return status('系统尚未允许庭院发送提醒。')
  G.s[k]=!G.s[k];if(k==='muted'){stopRain();G.mix.stop();updateMixer()}sync();b.setAttribute('aria-checked',G.s[k]);break
 }
 case 'reduceSit':G.s.reduce=true;sync();if(G.calm)close();else navigate('calm');break
 case 'close':close();break
 case 'show':
  onlyHearts=k==='hearts';render(false);restoreControl('show:'+k);break
 case 'my-hearts':onlyHearts=true;navigate('shelf');break
 case 'feel':record({...draft,mood:moods[+k]});remember();break
 case 'heart':{
  const on=!state.hearts.includes(k)
  if(await persist({...state,hearts:on?[...state.hearts,k]:state.hearts.filter(x=>x!==k)})){
   b.setAttribute('aria-pressed',on)
   if(page==='shelf'){
    if(onlyHearts){render(false);restoreControl('show:hearts')}
    else home.querySelector('.shelf-controls [data-q="show:hearts"] span').textContent=state.hearts.length
   }
  }
  break
 }
 case 'help':help();break
 case 'privacy':privacy();break
 case 'resetFind':filterNotes(true);break
 case 'starcard':case 'notecard':showCard(k,a==='starcard');break
 case 'note':record(draft);break
 case 'edit':record(state.notes.find(n=>n.id===k));break
 case 'mood':
  selected=selected===k?'':k;remember()
  sheet.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x.textContent===selected));break
 case 'save':saveNote();break
 case 'delete':confirmBox('删除这条记录？','仅删除这条记录。','remove:'+k,'确认删除');break
 case 'remove':dayFilter='';if(await persist({...state,notes:state.notes.filter(n=>n.id!==k)})){close();render(false)}break
 case 'copy':{
  const text=k==='msg'?message:k
  try{await navigator.clipboard.writeText(text)
   if(!sheet.open&&page==='support'){
    b.innerHTML=I('check',18)+'已复制';b.setAttribute('aria-live','polite')
    setTimeout(()=>{b.innerHTML=I('book-open',19)+'复制这句话';b.removeAttribute('aria-live')},2000)
   }else if(k===supportNumber){b.textContent='已复制';status('号码已复制。');setTimeout(()=>{b.textContent='复制号码'},2000)}else status('已复制。')}
  catch{
    const source=k===supportNumber?sheet.querySelector('.aid-actions b'):sheet.open?sheet.querySelector('.quote'):home.querySelector('.contact p')
    if(source){
     const range=document.createRange();range.selectNodeContents(source)
     getSelection().removeAllRanges();getSelection().addRange(range)
     b.textContent='请手动复制'
    }
    status('请长按文字或号码，选择复制。')
   }break
 }
 case 'fog':G.fogToggle(b);break
 case 'hideplayer':{
  const player=$('.window section')
  player.hidden=!player.hidden
  $('.showplayer').hidden=!player.hidden
  ;(player.hidden?$('.showplayer'):$('#listen')).focus({preventScroll:true});break
 }
 case 'sound':sound();break
 case 'pin':pinPanel();break
 case 'text':case 'backup':{
  const txt=a==='text'
  try{await G.share('栖间-'+G.day()+(txt?'.txt':'.json'),txt?excerpt():snapshot())}catch{status('导出中断，请检查可用空间。')}break
 }
 case 'load':$('#loadfile').click();break
 case 'apply':b.disabled=true;await replaceAllData(restore);b.disabled=false;break
 case 'erase':confirmBox('清空当前空间？','仅删除当前空间的主屋记录、星笺、收藏、偏好、应用锁和栖间内的庭院存档。登录账号、其他空间和已导出的文件会保留。','clear','确认清空');break
 case 'clear':b.disabled=true;await replaceAllData({garden:G.defaults(),house:empty()});b.disabled=false;break
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!locked&&!sheet.open&&home.classList.contains('immersed')){expand(false);return}
 if(e.key==='Escape'&&!locked&&!sheet.open&&(page==='stars'||page==='rain'||page==='garden'&&!G.calm&&!G.depth()&&$('#prologue').hidden)){
  e.preventDefault();e.stopImmediatePropagation();backToTab();return
 }
 if(e.key!=='Tab')return
 const popup=lock.open?lock:sheet.open?sheet:null
 const inner=G.app.hidden?null:G.calm?$('#calm'):$('#pages .at-shade')||$('#pages .page')
 if(!popup&&!inner)return
 const focusables=[...(popup?[popup]:[bar,inner])].flatMap(r=>[...r.querySelectorAll('button,input,a[href],textarea,select,[tabindex="0"]')]).filter(b=>b.tabIndex>=0&&!b.disabled&&b.getClientRects().length&&!b.closest('[inert]'))
 const cur=focusables.indexOf(document.activeElement)
 if(cur<0||cur===(e.shiftKey?0:focusables.length-1)){
  e.preventDefault();focusables.at(e.shiftKey?-1:0)?.focus()
 }
},true)
function suspend(){
 clearMotion()
 G.mix.stop();updateMixer()
 stopRain();if(page==='rain')refreshRain()
 shield();G.audio()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else G.appearance()})
window.addEventListener('pagehide',suspend)
G.refreshHouseControls=()=>{
 const b=bar.querySelector('[data-q="mute"]')
 if(!b)return
 b.innerHTML=I(G.s.muted?'volume-x':'volume-2',19)
 b.title=G.s.muted?'取消全局静音':'全局静音'
 b.setAttribute('aria-label',b.title)
}
window.addEventListener('hashchange',()=>{
 const target=location.hash.slice(1)
 if(!$('#entry').hidden&&!accessPages.includes(target))return enterGuest()
 navigate(target)
})
G.ready.then(()=>{
 accountUI=setupAccess()
 document.getElementById('q-arrival')?.remove()
 if(!G.s){
  home.innerHTML='<div class="qwrap"><p>本机存档暂不可用，请解锁设备或检查存储权限。</p><button class="solid">重新打开</button><button class="sub">返回访客</button></div>'
  home.querySelector('.solid').onclick=()=>location.reload()
  home.querySelector('.sub').onclick=()=>{try{sessionStorage.removeItem('qijian-tab-v1')}catch{}location.reload()}
  return
 }
 try{state=G.initialHouse||JSON.parse(localStorage.getItem(key))||empty();delete G.initialHouse;if(!validHouse(state))throw Error()}
 catch{failed=true;state=empty()}
 const target=location.hash.slice(1)
 if(!G.accounts.name){
  if(target&&!accessPages.includes(target))guestPage=target
  navigate(accessPages.includes(target)?target:'login')
  return
 }
 shield()
 if(!locked)navigate(target||'today')
})
})()

