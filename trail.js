// 旅途相遇、花圃与回礼。蓝花只在收完一整片花圃时结算。
(()=>{
'use strict'
const {pic}=G
const pals=[
 ['bun','棉团','白兔','我在路牌旁等了好久，终于等到一只愿意一起慢慢走的猫。'],
 ['fox','松火','赤狐','天黑之前，我们轮流提着小灯笼，数了好多棵松树。'],
 ['hedge','栗球','刺猬','我背着一颗苹果赶路，半路上分给小猫一半。'],
 ['bear','麦芽','小熊','我教小猫听蜜蜂的声音。它听着听着，就在花下睡着了。'],
 ['otter','涟涟','水獭','我和小猫把贝壳贴在耳朵上，听到了同一片海。'],
 ['squirrel','榛子','松鼠','那棵橡树的第七根枝丫，是我和小猫约好下次见面的地方。'],
 ['owl','墨点','猫头鹰','我替小猫看了看地图，又把有星星的小路圈了出来。'],
 ['panda','竹青','熊猫','我们坐在竹林里，把风吹过的声音听到天黑。']
]
const art=[...pals.map(p=>p[0]),'chime','jade','paw','moonlet','seeds','honey','dew','flora']
for(const k of art)window.SPRITES['pal_'+k]='art/pal-'+k+'.webp'
const paint=(k,w=56)=>pic('pal_'+k,w)
const count=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9
const idx=n=>Number.isInteger(n)&&n>=0&&n<pals.length
const interval=()=>2+Math.floor(Math.random()*2)
const fresh=()=>({seeds:3,blue:0,waves:0,until:interval(),at:0,dew:0,
 book:pals.map(()=>({met:0,waiting:0,hosted:0})),recent:-1})
function valid(t){
 return !!t&&[t.seeds,t.blue,t.waves,t.dew].every(count)&&[1,2,3].includes(t.until)&&
 Number.isSafeInteger(t.at)&&t.at>=0&&t.at<8.64e15&&(t.recent===-1||idx(t.recent))&&
 Array.isArray(t.book)&&t.book.length===pals.length&&t.book.every(p=>p&&(p.first==null||Number.isSafeInteger(p.first)&&p.first>=0&&p.first<8e15)&&[p.met,p.waiting,p.hosted].every(count)&&p.waiting+p.hosted<=p.met)
}
const encounterOK=e=>e&&idx(e.i)&&typeof e.visit==='boolean'
function migrate(s){
 if(!valid(s.trail))s.trail=fresh()
 if(count(s.inv.lucky))s.trail.blue+=s.inv.lucky
 delete s.inv.lucky
 if(s.bag.charm==='lucky')delete s.bag.charm
 if(s.trip?.kit?.charm==='lucky')s.trip.kit.charm='chime'
 if(s.discovered?.lucky)delete s.discovered.lucky
 if(s.tutorial==='lucky')s.tutorial='harvest'
 if(s.revision<5||!s.revision){
  s.plants={}
  for(const e of [...s.events,...s.stories])for(const k of ['text','body'])if(typeof e[k]==='string')e[k]=e[k].replaceAll('四叶草','薰衣草')
 }
 if(s.trip&&!encounterOK(s.trip.encounter))s.trip.encounter=roll(s.trip,s.trail)
}
const trail=()=>G.s.trail
const waiters=()=>trail().book.reduce((n,x)=>n+x.waiting,0)
const guest=()=>trail().book.findIndex(x=>x.waiting)
const tier=duration=>duration>=14400?3:duration>=7200?2:duration>=1800?1:0
const seedsFor=({duration,kit})=>[1,3,6,10][tier(duration)]+(kit.prop==='umbrella'?1:0)+(kit.charm==='jade'?2:0)
const chance=({duration,kit})=>Math.min(100,40+tier(duration)*10+(kit.charm==='paw'?35:0)+(kit.food==='honey'?20:0))
function roll(trip,t){
 const unseen=t.book.flatMap((p,i)=>p.met?[]:[i])
 const pool=unseen.length&&Math.random()<.7?unseen:pals.map((_,i)=>i)
 return {i:pool[Math.floor(Math.random()*pool.length)],visit:Math.random()*100<chance(trip)}
}
function encounterCard(trip){
 const {i,visit}=trip.encounter,[k,name,animal]=pals[i]
 return `<div class="meet-card">${paint(k,65)}<div><b>${animal} · ${name}</b><small>${visit?'跟着小猫回来了，收信后可以招待它。':'在路上相识，收信后记入朋友册。'}</small></div></div>`
}
function welcome(trip){
 const f=trail(),{i,visit}=trip.encounter,p=f.book[i]
 f.seeds+=seedsFor(trip)
 f.recent=i;if(!p.met)p.first=Date.now();p.met++
 if(visit)p.waiting++
 G.log('带回 '+seedsFor(trip)+' 颗薰衣草种子，'+(visit?'和'+pals[i][1]+'一起回到庭院':'在途中遇见了'+pals[i][1]))
 return '我遇见了'+pals[i][2]+pals[i][1]+'。'+(visit?'我们一起回来了，想在院子里坐一会儿。':'我们约好了下次再见。')
}
const seconds=()=>trail().waves?90:30
const left=()=>Math.max(0,Math.ceil((trail().at-Date.now())/1000))
const fieldState=()=>!trail().at?'empty':left()?'grow':'ready'
const fieldLabel=()=>!trail().at?'薰衣草 · 去播种':left()?'薰衣草 · '+left()+' 秒':'薰衣草 · 可采收'
const balance=(k,n,name)=>`<div aria-label="${n} ${k==='seeds'?'颗薰衣草种子':'株'+name}">${k==='seeds'?paint(k,36):pic(k,36)}<span>${name}<b>${n} ${k==="seeds"?"颗":"株"}</b></span></div>`
let busy=false
async function commit(root,mutate,after){
 if(busy||!root.isConnected||G.calm)return
 busy=true
 const s=G.s,old=structuredClone({trail:s.trail,clovers:s.clovers,harvested:s.harvested,tutorial:s.tutorial,inv:s.inv,bag:s.bag,events:s.events,discovered:s.discovered})
 try{
  mutate()
  if(!await G.save()){
   Object.assign(s,old);G.refresh();if(root.isConnected&&s===G.s)G.redraw();G.toast('没有保存成功，本次操作已撤回。');return
  }
  if(root.isConnected&&s===G.s)after()
 }finally{busy=false}
}
function field(root){
 const t=trail(),state=fieldState(),empty=state==='empty',ready=state==='ready'
 const herbs=empty?`<i>${paint('seeds',105)}</i>`:Array.from({length:12},(_,i)=>`<i style="--n:${i%3}">${pic('clover',85)}</i>`).join('')+(ready&&t.until===1?`<i class="bonus">${pic('lucky',88)}</i>`:'')
 const b=G.panel(root,'薰衣草花圃',`<div class="lav-stock">${balance('seeds',t.seeds,'种子') +balance('clover',G.s.clovers,'紫色薰衣草')+balance('lucky',t.blue,'蓝色薰衣草')}</div>
 <div class="lav-field ${state}"><strong>第 ${t.waves+1} 片花圃</strong><div class="lav-herbs">${herbs}</div>
 <span data-left>${empty?'一颗种子，种满整片花圃':ready?'花开了，可以采收了':'生长中 · '+left()+' 秒'}</span></div>
 <div class="lav-track"><div style="width:${empty?0:(1-left()/seconds())*100}%"></div></div>
 <div class="lav-rule">${pic('lucky',47)}<div><b>${t.until===1?'这片花圃会多开一株蓝花':'再收 '+t.until+' 片就会有蓝花'}</b><small>每收 2 或 3 片，额外获得 1 株蓝色薰衣草，可换一枚护身符。</small></div></div>
 <p class="lav-info">${empty?'每片收获 12 株紫色薰衣草。播种后 '+seconds()+' 秒开花。':ready?'采收后整片清空，需要重新播种。':'关掉页面也会继续长，开花后一直等你来采。'}</p>
 ${empty&&!t.seeds?'<button class="btn" data-go="trip">种子用完了，去旅行</button><small class="lav-info">没有便当时，去菜园种免费生菜，卖出收成就能买华夫饼。</small>':`<button class="btn" data-lav="${state}" ${!empty&&!ready?'disabled':''}>${empty?'播种 · 1 颗种子':ready?'采收整片 · 12 株紫花'+(t.until===1?' + 1 株蓝花':''):'正在生长'}</button>`}
 ${state==='grow'&&t.dew?`<button class="btn plain" data-lav="dew">${paint('dew',32)}用一滴晨露立即开花 · 余 ${t.dew}</button>`:''}
 <div class="lav-links">${empty&&!t.seeds?'<button data-q="farm">'+G.icon('sprout',22)+'去菜园</button>':'<button data-go="trip">'+paint('seeds',32)+'旅行找种子</button>'}<button data-lav="shop">${paint('chime',32)}护身符商店</button></div>
 <small class="lav-info">散步、短途、远行、漫游分别带回 1、3、6、10 颗种子。晨露来自朋友的回礼，现有 ${t.dew} 滴。</small>`,{cls:'trail-panel'})
 b.onclick=e=>{
  const a=e.target.closest('[data-lav]')?.dataset.lav
  if(!a||t!==trail())return
  if(a==='shop')return G.go('shop',{tab:'charm'})
  if(a==='dew'&&(fieldState()!=='grow'||!t.dew))return
  if(a!=='dew'&&(a!==fieldState()||a==='grow'||a==='empty'&&!t.seeds))return
  let msg=''
  commit(root,()=>{
   if(a==='dew'){t.dew--;t.at=Date.now();msg='晨露落下，薰衣草开花了。'}
   if(a==='empty'){
    t.seeds--;t.at=Date.now()+seconds()*1000;msg='种下了一片薰衣草'
    if(['harvest','lucky'].includes(G.s.tutorial))G.s.tutorial='home'
   }
   if(a==='ready'){
    t.at=0;t.waves++;G.s.clovers+=12;G.s.harvested+=12
    msg='收获 12 株紫色薰衣草'
    if(--t.until===0){t.blue++;t.until=interval();msg+='和 1 株蓝色薰衣草'}
   }
   G.log(msg)
  },()=>{G.sound('pick');G.redraw();G.toast(msg)})
 }
 if(state!=='grow')return
 const timer=setInterval(()=>{
  if(!root.isConnected||trail()!==t)return clearInterval(timer)
  if(!left()){clearInterval(timer);G.redraw();return}
  b.querySelector('[data-left]').textContent='生长中 · '+left()+' 秒'
  b.querySelector('.lav-track div').style.width=(1-left()/seconds())*100+'%'
 },400)
 return ()=>clearInterval(timer)
}

function friends(root,opts={}){
 const t=trail(),first=guest(),i=idx(opts.i)?opts.i:first!==-1?first:t.recent
 const known=t.book.filter(x=>x.met).length
 const p=t.book[i],who=pals[i],visiting=p?.waiting>0
 const key=opts.reward
 const hero=who?`<div class="pal-hero">${paint(who[0],136)}<div>
 <small>${who[2]} · ${p.hosted>=3?'挚友':p.hosted?'熟客':'初识'} · 相遇 ${p.met} 次</small><h3>${who[1]}</h3>
 <p>${visiting?'来庭院做客啦！':p.hosted?'已经招待过 '+p.hosted+' 次':'在旅途中认识的朋友'}</p></div></div>
 <p class="pal-says">「${p.hosted?G.seven.story[i]:who[3]}」</p>`:
 `<div class="pal-hero">${pic('walk',125)}<div><h3>第一位朋友</h3><p>和小猫一起出发，看看路上会遇见谁。</p></div></div>`
 const reward=key?`<div class="meet-card">${paint(key,58)}<div><b>${who[1]}送你${opts.bonus?'一颗薰衣草种子和':''}${key==='dew'?'一滴晨露':'一瓶花蜜'}</b>
 <small>${key==='dew'?'在花圃使用，让薰衣草立即开花。':'可当作旅行便当，朋友来访概率提高 20 个百分点。'}</small></div></div>`:''
 const buttons=visiting?`<div class="host-actions"><button class="btn" data-host="food">请吃东西</button><button class="btn plain" data-host="gift">赠送物品</button></div><small class="lav-info">每次来访可招待一次，朋友会送你晨露或花蜜。</small>`:
 `<button class="btn" data-go="trip">${G.s.trip?'查看旅途':'去旅行结识朋友'}</button>`
 const list=pals.map(([k,name,animal],j)=>{
  const a=t.book[j]
  return `<button data-pal="${j}" ${a.met?'':'disabled'} aria-pressed="${j===i}" aria-label="${a.met?animal+name+(a.waiting?'，来访'+a.waiting+'次':''):'尚未相遇'}">${paint(k,66)}<span>${a.met?name:'未相遇'}</span>${a.waiting?`<i>来访${a.waiting>1?' ×'+a.waiting:''}</i>`:''}</button>`
 }).join('')
 const b=G.panel(root,'旅途朋友',`${hero}${reward}${buttons}
 <div class="pal-title"><b>朋友册 · ${known} / 8</b><span>待招待 ${waiters()} 次</span></div>
 <div class="pal-index">${list}</div>
 <p class="lav-info">每次旅行会认识或重逢一位朋友，有机会一起回来。来访的朋友会留在这里，随时可以招待。</p>
 <div class="lav-links"><button data-go="purse">${paint('dew',35)}晨露 × ${t.dew}</button><button data-go="bag">${paint('honey',35)}花蜜 × ${G.s.inv.honey||0}</button></div>`,{cls:'trail-panel'})
 b.onclick=e=>{
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  if(el.dataset.pal!==undefined)G.replace('friends',{i:Number(el.dataset.pal)})
  if(el.dataset.host&&visiting)G.go('host',{i,kind:el.dataset.host})
 }
}
const likes=['wrap','chowder','crepe','honey','rice','acorn','tea','waffle']
function host(root,{i,kind,choice}){
 const t=trail(),p=t.book[i]
 if(!p?.waiting)return G.back()
 const food=kind==='food'
 const options=Object.values(G.items).filter(x=>G.s.inv[x.key]>0&&(food?x.kind==='food':x.kind==='gift'||x.kind==='charm'))
 const selected=options.find(x=>x.key===choice)
 const name=pals[i][1]
 const b=G.panel(root,food?'请'+name+'吃东西':'送给'+name+'的礼物',`<div class="pal-offer">${paint(pals[i][0],96)}${selected?pic(selected.key,68):G.icon('heart',34)}</div>
 <p class="lav-info">${food?'可挑选一份便当或花蜜。':'可以送一份旅行特产，或一个护身符。'}${name}最喜欢${G.items[likes[i]].name}，送对了会多得一颗薰衣草种子。确认后扣除一份。</p>
 <div class="pal-options">${options.map(x=>`<button data-choice="${x.key}" aria-pressed="${choice===x.key}">${pic(x.key,46)}<span>${x.name}${G.s.bag[x.kind]===x.key?' · 背包中':''}</span><b>× ${G.s.inv[x.key]}</b></button>`).join('')}</div>
 ${options.length?`<button class="btn" data-give ${selected?'':'disabled'}>${selected?'送出一份'+selected.name:'先选一份吧'}</button>`:`<button class="btn" ${food?'data-kitchen':'data-go="trip"'}>${food?'还没有食物，去做便当':'还没有礼物，去旅行'}</button>`}`,{cls:'trail-panel'})
 b.onclick=e=>{
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  if(el.hasAttribute('data-kitchen'))return G.openKitchen()
  if(el.dataset.choice){G.replace('host',{i,kind,choice:el.dataset.choice});return}
  if(!el.hasAttribute('data-give')||!selected||!p.waiting||!G.s.inv[choice]||trail()!==t)return
  const reward=Math.random()<.5?'dew':'honey'
  commit(root,()=>{
   const s=G.s
   if(!--s.inv[choice]&&s.bag[selected.kind]===choice)delete s.bag[selected.kind]
   p.waiting--;p.hosted++;if(choice===likes[i])t.seeds++
   if(reward==='dew')t.dew++
   else{s.inv.honey=(s.inv.honey||0)+1;s.discovered||={};s.discovered.honey=true}
   G.log('送给'+name+'一份'+selected.name+'，收到'+(reward==='dew'?'晨露':'花蜜'))
  },()=>{G.sound('happy');G.back();G.replace('friends',{i,reward,bonus:choice===likes[i]})})
 }
}
G.trail={fresh,valid,migrate,encounterOK,field,fieldState,fieldLabel,seedsFor,chance,encounterCard,roll,welcome,waiters,guest,pals,paint}
G.register({friends,host})
})()
