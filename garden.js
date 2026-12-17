(function(){
'use strict'
const {$,pic,icon,esc}=G, intro=$('#intro'),scene=$('#scene'),objects=$('#objects'),patch=$('#patch'),hud=$('#hud'),coach=$('#coach')
let last='',oldStep=null,weather='',sleep=false,quiet=false,ready=false
const calmPanel=$('#calm'),sit=$('#sit'),resume=$('#resume-intro'),rain=$('#calm-rain'),breatheBtn=$('#calm-breathe'),halo=$('#calm-halo'),haloCue=$('#calm-cue')
let deferred=false
const where=()=>G.calm?'yard':G.s.scene
const tutorial=()=>deferred?'':G.s.tutorial
const plants=[[23,18],[38,13],[52,12],[66,16],[79,24],[12,36],[26,40],[42,34],[56,35],[70,41],[83,44],[8,56],[21,60],[36,57],[50,53],[64,59],[78,63],[17,76],[31,78],[45,74],[58,79],[70,82],[43,92]]
const dot=(x,y)=>`left:${x}%;top:${y}%`
function motes(n,kind){
 return Array.from({length:n},(_,i)=>`<i class="mote ${kind}" style="${dot((i*29+7)%99,(i*43+2)%104)};--spin:${i%2?1:-1};--d:${7+(i*13%7)}s;animation-delay:-${i*1.2}s;--sz:${(i*7%6)+4}px"></i>`).join('')
}
function raindrops(n){
 return Array.from({length:n},(_,i)=>`<i class="raindrop" style="left:${(i*37+5)%102}%;top:${(i*19)%35-25}%;--rd:${.85+(i%5)*.14}s;animation-delay:-${(i*.23)%1.6}s;--rh:${16+(i*7%14)}px"></i>`).join('')
}
$('#breeze').innerHTML=motes(14,'goldpetal')
$('#entry-settings').innerHTML=icon('settings',23)
$('#paw').innerHTML=icon('paw-print',26)
for(const [selector,symbol] of Object.entries({'#sit-first':'leaf','#sit':'eye-off','#calm-cat':'cat','#calm-rain':'cloud-rain','#calm-breathe':'wind','#calm-flowers':'flower-2','#calm-exit':'arrow-left'})){
 $(selector)?.insertAdjacentHTML('afterbegin',icon(symbol,selector.startsWith('#sit')?18:20))
}
const season=()=>G.s.season==='auto'?['winter','spring','summer','fall'][Math.floor((new Date().getMonth()+1)%12/3)]:G.s.season
const night=()=>G.s.theme==='night'||(G.s.theme==='auto'&&(new Date().getHours()>=19||new Date().getHours()<6))
function apply(){
 if(!G.s)return
 G.seven.furnish()
 const sky=G.seven.sky()
 const s=G.s, n=night(), sea=season(), place=where(), raining=G.calm?!!G.isRaining?.():sky==='rain', code=[n,sea,place,s.reduce,s.scale,raining,sky].join('/')
 if(weather===code)return
 weather=code
 const h=document.documentElement
 document.querySelector('meta[name="theme-color"]').content=n?'#182321':'#f9f8f1'
 h.classList.toggle('night',n);h.classList.toggle('reduce',s.reduce);h.style.fontSize=(s.scale||100)+'%'
 scene.dataset.season=sea;scene.dataset.where=place;scene.dataset.sky=sky
 scene.classList.toggle('raining',raining&&place==='yard')
 scene.setAttribute('aria-label',place==='home'?'小屋':'庭院')
 const backdrop=place==='home'?(n?'lampnight':'home'):n?'moon':({winter:'snow',spring:'blossom',fall:'autumn',summer:'yard'}[sea]||'yard')
 const src='art/'+backdrop+'.webp'
 if($('#view').getAttribute('data-backdrop')!==backdrop){
  $('#view').setAttribute('data-backdrop',backdrop)
  $('#view').src=window.gardenArt?.[backdrop]||src
 }
 if(s.reduce)$('#air').innerHTML=''
 else if(place==='home')$('#air').innerHTML=motes(7,'dust')+(n?'<i class="lantern-glow"></i>':'')
 else $('#air').innerHTML=(raining?raindrops(24):motes(sea==='winter'?25:13,sea))+(n?motes(raining?8:14,'glow'):'')
}
G.appearance=apply
G.scene=key=>{
 if(key!==G.s.scene){if(key==='yard'&&!G.s.trip)G.kitten.change();G.s.scene=key;$('#world').animate?.([{opacity:.36},{opacity:1}],{duration:G.s.reduce?100:550})}
 sleep=false;quiet=false
 if(key==='home'&&tutorial())G.s.tutorial='pack'
 if(key==='yard'&&tutorial()==='pack')G.s.tutorial=''
 G.close();G.save()
}
const action=(a)=>a.startsWith('@')?`data-act="${a.slice(1)}"`:`data-go="${a}"`
function tile(key,label,art,cls=''){
 return `<button ${action(key)} class="tile ${cls}" aria-label="${label}">${art.startsWith('#')?icon(art.slice(1),26):pic(art,37)}<span>${label}</span></button>`
}
function refreshHud(){
 const s=G.s,indoor=where()==='home',trip=s.trip,arrived=!!trip?.arrived
 if(!arrived)scene.classList.remove('still-mail')
 const key=[where(),s.name,!!trip,arrived,G.calm,quiet,sleep,s.decor,!!s.bag.food,s.trail.blue,G.trail.waiters(),G.trail.guest()].join('-')
 if(last===key){
  const num=$('#amount')
  if(num){num.textContent=s.clovers;num.parentNode.setAttribute('aria-label',`薰衣草花圃，紫花 ${s.clovers} 株，蓝花 ${s.trail.blue} 株`)}
  return
 }
 last=key
 const coming=arrived&&trip.encounter?.visit
 const visitor=coming?trip.encounter.i:G.trail.guest()
 const cat=G.calm&&trip?'walk':trip?arrived?'mailcat':'':sleep?'sleep':'cat'
 const outdoors=!indoor&&cat==='cat'
 const pet=`<button ${outdoors?'data-pose="'+G.kitten.pose+'"':''} class="pet ${sleep?'doze':''}" aria-label="${esc(s.name)+(outdoors?'，'+G.kitten.action:'')}" data-act="pet">${outdoors?G.kitten.picture():pic(cat||'walk',124)}${sleep?'<b>z z Z</b>':''}</button>`
 objects.innerHTML=(indoor?
 `<button class="spot inside-door" data-act="yard" aria-label="从门回到庭院"></button><button class="spot loft" data-act="nap" aria-label="到阁楼休息"></button>
 <button class="gram-object" data-go="music" aria-label="花信留声机">${pic('gramophone',77)}<span>♫</span></button><button class="spot desk" data-go="studio" aria-label="书桌创作"></button><button class="spot cabinet" data-go="storehouse" aria-label="打开小仓库"></button>
 ${!trip?`<button class="bag-object" aria-label="收拾背包" data-act="pack">${pic('backpack',74)}<b>背包</b></button>`:''}`:
 `<button class="spot door" data-act="home" aria-label="推门进小屋"></button>
 <button class="spot mailbox" aria-label="${arrived?'信箱里有来信':'信箱'}" data-go="${trip?'trip':'news'}">${arrived?`<b>${pic('envelope',44)}</b>`:''}</button>
 <button class="spot pond" aria-label="池塘" data-act="pond"></button>`)+
 (s.decor?`<button class="decor" data-act="decorate" aria-label="布置摆件">${pic(s.decor,69)}</button>`:'')+
 (cat?pet:'')+
 (!G.calm&&visitor>=0?`<button class="yard-visitor" data-go="${coming?'trip':'friends'}">${G.trail.paint(G.trail.pals[visitor][0],91)}<b>${coming?'一起回来了':'招待朋友'}</b></button>`:'')
 hud.innerHTML=`<div class="topbar"><div class="purse"><button data-go="purse" aria-label="薰衣草花圃，紫花 ${s.clovers} 株，蓝花 ${s.trail.blue} 株">${pic('clover',32)}<b id="amount">${s.clovers}</b>${pic('lucky',32)}<b>${s.trail.blue}</b></button></div>
 ${tile('storehouse','小仓库','chest','chest')}
 <span class="stretch"></span>${tile('menu','菜单','#menu')}</div>
 ${indoor?'':`<button class="ghost-eye scene-settings" data-q="weather" aria-label="庭院景色">${icon('sun-moon',18)}景色</button>`}
 <div class="siderail">${indoor?tile('@pack','背包','backpack')+tile('trip',arrived?'回信':trip?'旅途':'出行',arrived?'envelope':'walk'):(arrived?'':tile(trip?'trip':'friends',trip?'旅途':'朋友',trip?'envelope':'pal_bun'))}
 <button class="tile garden-farm" data-q="farm"><img src="art/grow-carrot.webp" alt=""><span>菜园</span></button>${tile('shop','商店','store')}${tile(indoor?'@yard':'@home',indoor?'庭院':'小屋',indoor?'plant':'cottage','switch')}</div>
 <div class="yard-sign"><button data-go="${indoor?'inventory':'studio'}">${pic(indoor?'backpack':'paint',39)}<span>${indoor?'物品栏':'去创作'}</span></button></div>
 ${trip&&!arrived?`<button class="travel-tag" data-go="trip">${pic(arrived?'mailcat':'walk',49)}<span>${arrived?'拆开回信':esc(s.name)+'在路上'}</span></button>`:''}`
}
function updatePatch(){
 const t=G.trail,state=t.fieldState(),calm=G.calm
 const id=calm?'calm':state+(G.s.trail.until===1?'blue':'')
 if(patch.dataset.state!==id){
  patch.dataset.state=id
  patch.innerHTML=plants.map(([x,y],i)=>{
   const blue=!calm&&state==='ready'&&i===14&&G.s.trail.until===1
   return `<span aria-hidden="true" class="plant ${blue?'lucky':''}" style="${dot(x,y)};--angle:${(i*17%34-12)+(i%5)*4}deg;--size:${90+i*13%22}%">${pic(blue?'lucky':'clover',54)}</span>`
  }).join('')+(calm?'':`<button class="patch-open" data-act="harvest"><span></span></button>`)
 }
 const text=patch.querySelector('.patch-open span')
 if(text&&text.textContent!==t.fieldLabel())text.textContent=t.fieldLabel()
}
function plant(){updatePatch()}
function popAt(el,txt){
 const r=el.getBoundingClientRect(),o=scene.getBoundingClientRect()
 const a=document.createElement('b');a.className='floatup';a.textContent=txt
 a.style.left=(r.x+r.width*.5-o.x)+'px';a.style.top=(r.y-o.y)+'px'
 scene.append(a);setTimeout(()=>a.remove(),940)
}
function rippleAt(el,e){
 if(G.s.reduce)return
 const r=el.getBoundingClientRect(),o=scene.getBoundingClientRect()
 const x=(e?.clientX?e.clientX:r.x+r.width*.52)-o.x
 const y=(e?.clientY?e.clientY:r.y+r.height*.62)-o.y
 const ring=document.createElement('i');ring.className='pond-ripple'
 ring.style.left=x+'px';ring.style.top=y+'px'
 scene.append(ring);setTimeout(()=>ring.remove(),1250)
}
function step(key){G.s.tutorial=key;G.save()}
function updateCoach(){
 let t=tutorial()
 if(G.s.trip&&t)G.s.tutorial=t=''
 if(t===oldStep)return
 oldStep=t
 scene.dataset.step=t
 if(!t){coach.replaceChildren();return}
 const [title,caption,a]={
  discover:['咦，院子里有只小橘猫','轻轻点它，打声招呼吧','pet'],
  harvest:['种一片薰衣草吧','点花圃播种，一颗种子就能种满整片','harvest'],
  home:['去小屋收拾行李吧','推开绿门，给小猫带一份便当','home'],
  pack:['背包就放在柜子边','带一份便当，去旅行找种子和朋友','pack']
 }[t]||[]
 if(!title)return
 coach.innerHTML=`<button class="skip" data-act="skip">跳过引导 ${icon('chevron-right',14)}</button>
 <div class="hint"><button class="bubble" data-act="${a}"><strong>${title}</strong><span>${caption}</span></button>
 <svg viewBox="0 0 100 100" class="arrow" aria-hidden="true"><path d="M17 6Q92 14 69 83" stroke-dasharray="6 9"/><path d="m50 65 16 22 23-15"/></svg></div>`
}
G.refresh=()=>{
 if(!G.s)return
 apply();if(!ready)return
 if(G.s.trip)deferred=false
 scene.classList.toggle('quiet',quiet)
 sit.hidden=quiet||G.calm
 resume.hidden=quiet||G.calm||!deferred
 refreshHud();updatePatch()
 if(!G.calm)updateCoach()
}
const finishIntro=()=>{
 deferred=false
 intro.hidden=true;scene.hidden=false;scene.inert=false;ready=true
 G.checkTrip();G.refresh();plant()
 G.save()
}
G.walkIn=()=>{if(!ready&&!G.app.hidden)finishIntro()}
G.visitPlace=key=>{
 if(G.calm||G.app.hidden)return
 if(!ready)finishIntro()
 if(G.current()===key)return G.redraw()
 G.go(key)
}
G.tick=()=>{
 if(G.app.hidden||document.hidden)return
 if(!ready)return
 if(!G.calm){G.checkTrip()}
 apply();updatePatch()
}
G.quiet=()=>{quiet=true;G.refresh()}
let flowerTimer,heartTimer,breatheTimer
function stopBreathe(){
 clearTimeout(breatheTimer);breatheTimer=null
 if(breatheBtn)breatheBtn.setAttribute('aria-pressed','false')
 if(halo){halo.hidden=true;halo.dataset.phase=''}
}
function runBreathe(){
 if(!G.calm||breatheBtn?.getAttribute('aria-pressed')!=='true')return
 const phases=[['in','吸气……',4000],['hold','停一停……',2000],['out','慢慢呼气……',6000]]
 let idx=0
 const next=()=>{
  if(!G.calm||breatheBtn.getAttribute('aria-pressed')!=='true')return
  const [phase,label,ms]=phases[idx++%phases.length]
  halo.dataset.phase=phase
  haloCue.textContent=label
  $('#calm-status').textContent=label
  breatheTimer=setTimeout(next,ms)
 }
 halo.hidden=false
 next()
}
function respondToCat(voice){
 const pet=$('.pet')
 if(!pet)return
 if(!G.s.trip&&!G.calm)G.kitten.greet()
 if(G.calm){
  clearTimeout(heartTimer)
  pet.classList.add('affection')
  heartTimer=setTimeout(()=>pet.classList.remove('affection'),1900)
  $('#calm-status').textContent=G.s.name+(voice||'蹭了蹭你的手。')
 }else popAt(pet,'♥')
 if(!G.s.reduce)pet.animate?.([{translate:'0 0'},{translate:'0 -8px'},{translate:'0 0'}],{duration:G.calm?950:390})
}
function watchFlowers(){
 clearTimeout(flowerTimer)
 patch.classList.remove('bloom')
 void patch.offsetWidth
 patch.classList.add('bloom')
 flowerTimer=setTimeout(()=>patch.classList.remove('bloom'),4500)
 $('#calm-status').textContent='花瓣在微风里轻轻舒展。'
}
function catLines(){
 const s=G.s,indoor=where()==='home',n=night(),sea=season(),raining=G.calm?!!G.isRaining?.():G.seven.sky()==='rain'
 const lines=[
  `${s.name}把头靠在了你的手心。`,
  '脖子上的小铃铛晃了两下。',
  '“刚才有片叶子落在我鼻尖上。”',
  '“今天也留一点时间晒太阳吧。”'
 ]
 if(indoor){
  lines.push(n?'“屋里的灯暖暖的，很适合写两行字再睡。”':'“地毯软软的，坐下来歇一会儿吧。”')
  if(s.inv?.disc)lines.push('“留声机就放在阁楼书桌上，要不要听一首曲子？”')
 }else{
  if(raining)lines.push('“屋檐下听雨，连尾巴尖都安静下来了。”')
  else if(n)lines.push('“你看，夜风里有小小的萤火在闪。”')
  else lines.push({
   spring:'“风里有花瓣的味道，胡须上也沾了一点。”',
   summer:'“竹林那边有风吹过来，凉丝丝的刚刚好。”',
   fall:'“踩在落叶上沙沙响，像在拆一封信。”',
   winter:'“下雪天毛茸茸的，抱一下就不冷啦。”'
  }[sea]||'“院子里的薰衣草开得正好呢。”')
 }
 const decorLine={
  lamp:'“这盏小台灯亮起来的时候，像多了一颗小星星。”',
  cushion:'“这个靠垫软乎乎的，我刚刚替你试过啦。”',
  chair:'“木椅摆在这里，正好可以坐着吹吹风。”',
  plant:'“这盆小绿植好像又冒出了一片嫩叶子。”',
  table:'“小圆桌擦得干干净净，放一杯热茶刚刚好。”',
  shelf:'“书架上的故事书，晚上我们再翻一页吧。”'
 }[s.decor]
 if(decorLine)lines.push(decorLine)
 if(s.stories?.length)lines.push('“下次出门，我还要替你捎新的故事回来。”')
 return lines
}
let pondTurn=0
function pondLine(){
 const sea=season(),n=night(),raining=G.calm?!!G.isRaining?.():G.seven.sky()==='rain'
 const list=['竹筒滴下一滴水，涟漪慢慢散开。']
 if(raining)list.push('细雨落在池塘里，圈出大大小小的圆。')
 if(n)list.push('水面浮着一小片月光，轻轻晃了晃。')
 list.push({
  spring:'一片花瓣落在水面上，像一只小小的粉船。',
  summer:'青苔石边游过一道小鱼影，又藏进荷叶下了。',
  fall:'金黄的竹叶漂过水面，带起一圈细纹。',
  winter:'池水清亮亮的，石灯笼上落着白雪。'
 }[sea])
 return list[pondTurn++%list.length]
}
function enterCalm(fromCover){
 if(G.calm)return
 if(G.depth()){
  $('#pages').hidden=true;scene.inert=false
 }
 if(!fromCover)G.kitten.greet()
 G.calm=true
 G.musicCalm?.(true)
 if(fromCover){
  deferred=!!G.s.tutorial
  intro.hidden=true;scene.hidden=false;ready=true;plant()
 }
 $('#toast').hidden=true
 scene.querySelectorAll('.floatup,.pond-ripple').forEach(el=>el.remove())
 scene.classList.add('calm')
 $('#world').inert=true
 $('#world').setAttribute('aria-hidden','true')
 hud.hidden=coach.hidden=true
 const silent=G.s.muted||!G.s.vol
 rain.querySelector('span').textContent=silent?'雨声已静':'听一会儿雨'
 rain.disabled=silent
 rain.setAttribute('aria-pressed',!silent&&G.s.ambience==='rain')
 stopBreathe()
 $('#calm-status').textContent=''
 calmPanel.hidden=false
 G.refresh()
 $('#calm-cat').focus({preventScroll:true})
 if(G.s.notify&&G.s.trip&&!G.s.trip.arrived)G.schedule(true)
}
function exitCalm(){
 if(!G.calm)return
 clearTimeout(flowerTimer);clearTimeout(heartTimer);stopBreathe()
 patch.classList.remove('bloom')
 G.previewRain(null)
 // Process elapsed time while notifications are still suppressed.
 G.checkTrip()
 scene.classList.toggle('still-mail',!!G.s.trip?.arrived)
 G.calm=false;G.hush=false
 if(!G.app.hidden&&G.s.scene==='yard')G.kitten.greet()
 if(!G.app.hidden)try{history.replaceState(null,"","#garden")}catch{}
 breatheBtn.hidden=true;calmPanel.hidden=true
 scene.classList.remove('calm')
 $('#world').inert=false
 $('#world').removeAttribute('aria-hidden')
 hud.hidden=coach.hidden=false
 G.musicCalm?.(false)
 G.save()
 if(G.s.notify&&G.s.trip&&!G.s.trip.arrived)G.schedule(true)
 if(G.depth()){
  $('#pages').hidden=false;scene.inert=true
  $('#pages .page')?.focus({preventScroll:true})
 }else sit.focus({preventScroll:true})
}
G.enterStill=()=>{if(!ready&&!intro.hidden)enterCalm(true);else{quiet=false;scene.inert=false;enterCalm(false)}}
$('#sit-first').onclick=()=>enterCalm(true)
$('#calm-exit').onclick=exitCalm
$('#calm-cat').onclick=()=>respondToCat(G.kitten.call())
$('#calm-flowers').onclick=watchFlowers
if(breatheBtn)breatheBtn.onclick=()=>{
 const on=breatheBtn.getAttribute('aria-pressed')!=='true'
 if(!on)return stopBreathe()
 breatheBtn.setAttribute('aria-pressed','true')
 runBreathe()
}
rain.onclick=()=>{
 const on=rain.getAttribute('aria-pressed')!=='true'
 if(G.previewRain(on))rain.setAttribute('aria-pressed',on)
 else {
  rain.querySelector('span').textContent='雨声不可用'
  $('#calm-status').textContent='雨声暂时无法播放。'
 }
}
document.addEventListener('keydown',e=>{
 if(!G.calm||G.app.hidden||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'){e.preventDefault();exitCalm()}
})
function resumeIntro(){
 deferred=false
 const target=G.s.tutorial==='pack'?'home':'yard'
 if(G.s.scene!==target)G.scene(target)
 else G.refresh()
 $('#coach .bubble')?.focus()
}
let pat=0
scene.addEventListener('click',e=>{
 if(G.calm||calmPanel.contains(e.target))return
 const btn=e.target.closest('[data-act]'),a=btn?.dataset.act,s=G.s
 if(quiet){quiet=false;G.refresh();e.stopPropagation();return}
 switch(a){
 case 'calm':enterCalm(false);break
 case 'resume':resumeIntro();break
 case 'pet':{
  const voice=G.kitten.call()
  if(deferred){resumeIntro();if(s.tutorial!=='discover')break}
  if(s.tutorial==='discover'){G.go('name');break}
  if(s.trip)return G.go('trip')
  if(sleep){sleep=false;G.refresh();G.toast('伸个懒腰，醒来啦。');break}
  respondToCat(voice)
  {const list=catLines();G.toast(list[pat++%list.length])}
  break
 }
 case 'nap':
  if(s.trip)return G.go('trip')
  sleep=!sleep;G.refresh();G.toast(sleep?`${s.name}睡着了，做个甜甜的梦。`:'午休结束，伸个懒腰。');break
 case 'pond':
  rippleAt(btn,e)
  G.sound('pond')
  G.toast(pondLine())
  break
 case 'skip':step('');break
 case 'quiet':G.quiet();break
 case 'home':case 'yard': G.scene(a);break
 case 'decorate': G.go('tools',{tab:2});break
 case 'pack':if(tutorial())step('');G.go('bag');break
 case 'harvest':case 'lucky':G.go('purse');break
 }
})
G.register({
 name(root){
  const first=tutorial()==='discover'
  const area=G.panel(root,first?'给小橘猫取个名字':'小猫的名字',`<form class="stack name-form">${pic('cat',122)}<input type="text" maxlength="10" autocomplete="off" aria-label="小猫的名字" placeholder="最多五个字" value="${esc(G.s.name)}"><p class="muted">最多五个字，以后还可以改哦。</p><button type="submit" class="btn">${first?'你好呀，小橘猫':'记住新名字'}</button></form>`)
  const input=area.querySelector('input')
  input.onfocus=()=>input.select()
  input.oninput=e=>{if(!e.isComposing)input.value=Array.from(input.value).slice(0,5).join('')}
  area.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const n=Array.from(input.value.trim()).slice(0,5).join('')
   if(!n)return G.toast('留个名字吧，比如“阿禾”。')
   G.s.name=n;G.log('小橘猫有了名字，叫'+n);if(first)G.s.tutorial='harvest'
   G.sound('happy');G.save();G.close();if(G.s.notify)G.schedule()
  }
 }
})
G.startOver=(replay=false)=>{quiet=false;sleep=false;last=weather='';oldStep=null;ready=false;coach.replaceChildren();scene.hidden=true;intro.hidden=false;intro.classList.remove('leaving');$('#start').disabled=false;$('#start b').textContent='走进庭院';apply();G.openLetter(replay)}
G.reloadGarden=()=>{deferred=false;last=weather='';plant();G.refresh()}
G.ready=G.load().then(()=>{
 apply()
 $('#entry-settings').disabled=false;$('#skip-film').click()
 $('#sit-first').disabled=false
 if(G.s.notify&&G.s.trip?.at>Date.now())G.schedule(true)
 const start=$('#start')
 start.disabled=false;start.querySelector('b').textContent='走进庭院'
 start.onclick=()=>{
  if(start.disabled)return
  start.disabled=true;intro.inert=true;scene.inert=true;scene.hidden=false
  G.sound('start');intro.classList.add('leaving')
  setTimeout(()=>{if(!ready&&!G.calm)finishIntro()},G.s.reduce?10:470)
 }
 setInterval(G.tick,1300)
}).catch(err=>{console.error(err);G.toast('未能读取本机存档，请重新打开庭院。',30000)})
})();
