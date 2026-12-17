// 今天的三个入口。手记、发帖和回应沿用当前账号的存储边界。
(()=>{
'use strict'
const {esc:E,icon:I,$}=G
let api,category=0,region='全部',busy=false,animalTopic=0
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-ink="${a}" ${extra}>${t}</button>`
const art=(name,alt='')=>`<img src="art/${name}.webp" alt="${E(alt)}" draggable="false">`
const pick=(a,last=-1)=>{let i=Math.floor(Math.random()*a.length);return i===last?(i+1)%a.length:i}
const stamp=t=>new Date(t).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})
const back=()=>`<button class="ink-back" data-q="today">${I('chevron-left',17)}今天</button>`
const home=()=>`<div class="qwrap ink-doors">${[
 ['journal','smiling','心情手记','记下此刻的心情'],
 ['atlas','camera','诗和远方','去世界各地走走'],
 ['board','hearty','心灵寄语','留一句心里话']
].map(([key,img,title,desc])=>`<button data-q="${key}">${art(img)}<span><b>${title}</b><small>${desc}</small></span>${I('chevron-right',17)}</button>`).join('')}</div>`
const slips=[
 ['晴日签','云开见晴','今天，留一点空档给自己。也许刚好够看一朵云飘过屋顶。'],
 ['顺意签','诸事渐顺','手里的事，一件一件来。做完最小的那件，也值得给自己一句夸奖。'],
 ['花开签','好事有期','你照料过的日子，都在悄悄扎根。今天慢一点，花期也不会错过。'],
 ['安睡签','长夜好眠','把明天的事写在纸上，合起本子。愿你今晚的梦轻得像一片羽毛。'],
 ['相逢签','温暖相逢','愿今天有人接住你没说完的话。也可以先给想念的人发一句问候。'],
 ['自在签','心有余闲','去做一件没有用处却让你喜欢的小事。快乐本身就值得留出时间。'],
 ['新芽签','万物生长','今天适合重新开始。翻开新的一页，先写上自己的名字。'],
 ['微风签','轻装前行','把一句“我应该”换成“我愿意试试”。愿你听见自己真正的愿望。'],
 ['丰收签','小有所得','数一数最近学会的三件小事。你走过的路，比记忆里的长。'],
 ['圆满签','此刻正好','愿你今晚回想这一天，能记得一口热饭、一阵好风，还有一次真心的笑。']
]
let slip=-1
function luck(){
 return `<section class="ink-luck"><div class="qhead"><h2>今日好签</h2></div><div class="ink-luck-art">
 <div class="ink-tube" aria-hidden="true">${[-24,-14,-3,9,22].map(d=>'<i style="rotate:'+d+'deg"></i>').join('')}<b>吉</b></div>
 <div><strong>${slip<0?'好事，慢慢来':slips[slip][1]}</strong>${btn('draw',slip<0?'抽一支签':'再抽一支','solid')}</div></div></section>`
}
function draw(){
 slip=pick(slips,slip)
 const [title,headline,line]=slips[slip]
 const node=$('#house main[data-tab=today] .ink-luck-art strong')
 if(node){node.textContent=headline;node.nextElementSibling.textContent='再抽一支'}
 api.modal('今日好签',`<div class="ink-slip"><span>${title}</span><h3>${headline}</h3><p>${line}</p><div class="actions">${btn('draw','换一支','sub')}<button class="solid" data-q="close">收下祝福</button></div></div>`)
}
// 景点分类面向阅读。配图为原创插画。
const sights=[
 ['长城','中国','亚洲','烽火台沿山脊一座座远去。清晨的雾把石阶藏了起来，只有近处这几步，清清楚楚。'],
 ['佩特拉古城','约旦','亚洲','走过狭长的蛇道，玫瑰色的山岩忽然让出一线光。卡兹尼神殿的柱子就藏在这条缝隙背后。'],
 ['吉萨金字塔群','埃及','非洲','沙地上，金字塔的影子随着太阳转动。站在很长的时间里，今天的着急也轻了些。'],
 ['雅典卫城','希腊','欧洲','帕特农神庙的石柱间，留着一格一格的蓝天。风从爱琴海吹过来，带一点咸味。'],
 ['马丘比丘','秘鲁','南美洲','安第斯山的云雾散开，石墙和梯田一层层露出来。山那么陡，也容得下一小块平地。'],
 ['吴哥窟','柬埔寨','亚洲','莲花般的塔尖映在池里。水波把清晨揉碎，片刻之后，又把天空拼了回来。'],
 ['九寨沟','中国','亚洲','彩林在高山湖泊里又长了一遍。想挑一种蓝色带走，沿着栈道走了一路，也没能决定。'],
 ['多洛米蒂山','意大利','欧洲','岩峰从草甸后升起。等光线变暖，冷灰色的山会慢慢染上一点粉。'],
 ['塞伦盖蒂','坦桑尼亚','非洲','草原上的金合欢撑开一把伞。远处的长颈鹿缓缓迈步，夕阳也放慢了脚步。'],
 ['大堡礁','澳大利亚','大洋洲','从高处看，珊瑚礁和浅滩在海面画出浅青色的弧。每一笔都用了很长的时间。'],
 ['黄石国家公园','美国','北美洲','大棱镜温泉的蓝色深处升起白雾，橘色沿岸边铺开，像大地睁开一只眼睛。'],
 ['伊瓜苏瀑布','巴西与阿根廷','南美洲','水从森林尽头跌下去，化成白雾。太阳恰好经过的时候，雾里会架起一座虹桥。']
]
const kinds=['全部','名胜古迹','自然景观','想去的地方']
const saved=i=>(api.read().wish||[]).includes(i)
function gallery(){
 const list=sights.map((x,i)=>i).filter(i=>(region==='全部'||region===sights[i][2])&&[true,i<6,i>=6,saved(i)][category])
 return `<div class="ink-world"><div class="ink-tabs">${kinds.map((n,i)=>btn('cat:'+i,n,'','aria-pressed="'+(category===i)+'"')).join('')}</div>
 <div class="ink-region"><span role="status">${list.length} 处风景</span><select id="ink-region" aria-label="按大洲筛选">${['全部',...new Set(sights.map(s=>s[2]))].map(c=>`<option value="${c}" ${c===region?'selected':''}>${c==='全部'?'所有大洲':c}</option>`).join('')}</select></div>
 <div class="ink-gallery">${list.map(i=>btn('place:'+i,art('place'+i)+'<span><strong>'+sights[i][0]+'</strong><small>'+sights[i][1]+' · '+kinds[i<6?1:2]+'</small></span>'+(saved(i)?'<i>'+I('heart',17)+'</i>':''))).join('')}</div>
 ${list.length?'':'<p class="ink-empty">'+(category===3?'点开喜欢的风景，选择「想去这里」就能收藏。':'这个分类里暂时没有相符的风景。')+'</p>'}
 <small class="ink-caption">风景为手绘风格插画 · 地名参考 <a href="https://whc.unesco.org/en/list/" target="_blank" rel="noopener noreferrer">世界遗产名录</a></small></div>`
}
function atlas(){
 return back()+`<section class="qintro paper-hero ink-atlas"><h1 tabindex="-1">诗和远方</h1>${btn('random','随心去一处','solid')}</section>`+gallery()
}
function place(i){
 const [name,country,area,verse]=sights[i]
 api.modal(name,`<div class="ink-postcard">${art('place'+i,name+'风景插画')}<small>${area} · ${country}　${kinds[i<6?1:2]}</small><p>${verse}</p>
 <div class="actions">${btn('wish:'+i,I('heart',18)+(saved(i)?'取消想去':'想去这里'),'solid','aria-pressed="'+saved(i)+'"')}${btn('random:'+i,'再看一处','sub')}</div></div>`)
}
function refreshAtlas(){
 const galleryNode=$('#house main[data-tab=atlas] .ink-world')
 if(galleryNode)galleryNode.outerHTML=gallery()
}
const topics=['学习','生活','事业']
const wishes=[
 ['有时候我读了三遍才懂一行。第四遍，那一行突然成了我自己的话。','哪怕今天只弄懂了一个问题，也比昨天多了一把钥匙。','我把练习本的最后一页留给小进步。第一页只写了“今天打开了书”。','愿你考试前的晚上，也能安心睡个好觉。'],
 ['我把晚饭摆在了最喜欢的盘子里。一个人吃，也用得上好看的东西。','愿你回家时，刚好遇见一盏为你亮起的灯。','有些话想不清楚，就先搁在窗台上吹一晚风吧。','今天路过花店，我替你多看了两眼刚开的花。'],
 ['走得稳也算本事。你可以按自己的步子来。','有一阵我把每次返工都当成失败。后来翻了翻旧稿，原来我一直在进步。','别人的升职日，不是你的截止日。今晚留点时间做自己喜欢的事。','希望你遇到愿意和你一起解决问题的同伴。']
]
const allPosts=()=>api.read().posts||[]
function feed(){
 const posts=allPosts()
 return `<section class="ink-feed"><h2>匿名留言墙</h2><small>只在当前本机空间可见。匿名寄语为预写内容，没有其他用户在线。</small>
 ${posts.map(p=>`<article><header><b>匿名 · 我</b><small>${topics[p.topic]} · ${stamp(p.time)}</small>${btn('erase:'+p.id,'删除')}</header>
 <p>${E(p.text)}</p><div class="ink-comments">
 ${[p.seed,(p.seed+1)%4].map((k,j)=>`<p><b>匿名${j?'远方':'微光'}</b>${wishes[p.topic][k]}</p>`).join('')}
 ${p.replies.map((r,i)=>`<p><b>我</b>${E(r)} ${btn('drop:'+p.id+':'+i,'删除回复')}</p>`).join('')}
 ${btn('reply:'+p.id,'写回复','sub')}</div></article>`).join('')}
 <article class="ink-starter"><header><b>匿名来信</b><small>摘自栖间寄语集</small></header><p>最近，你在哪一刻觉得自己松了口气？</p>
 <div class="ink-comments"><p><b>匿名小满</b>傍晚错过了公交车，索性走回家。第一次发现路边的栀子花开了。</p><p><b>匿名山雀</b>关上电脑，闻到厨房里烤红薯的味道。</p></div></article></section>`
}
function board(){
 return back()+`<section class="qintro paper-hero ink-board"><h1 tabindex="-1">心灵寄语</h1>${btn('post',I('pencil-line',17)+'写寄语','solid')}</section>`+feed()
}
function compose(id){
 api.modal(id?'写回复':'写一条心灵寄语',`<form id="ink-form"><label>想说的话<textarea id="ink-text" rows="6" maxlength="1200" required placeholder="今天，有什么想说的？"></textarea></label>
 ${id?'':'<label>话题 <select id="ink-topic">'+topics.map((n,i)=>'<option value="'+i+'" '+(i===1?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'}
 <small>匿名显示，只保存在当前本机空间。</small><button type="submit" class="solid">${id?'保存回复':'匿名发布'}</button></form>`,'#ink-text')
 $('#ink-form').onsubmit=e=>{
  e.preventDefault()
  if(busy||api.locked())return
  const text=$('#ink-text').value.trim()
  if(!text)return api.status('写点内容再发布吧。')
  const posts=id?allPosts().map(p=>p.id===id?{...p,replies:[...p.replies,text]}:p):[{id:G.id(),time:Date.now(),text,topic:+$('#ink-topic').value,seed:pick(wishes[0]),replies:[]},...allPosts()]
  updatePosts(posts)
 }
}


const mail=[
 ['我背单词时，总把最难的那个写在胡萝卜袋上。每天碰几次面，后来就熟了。你也可以把最难的一页分成几小口。','今天我把约好的散步往后推了一天。朋友说，雨后的草地更好闻。累的时候，告诉别人你想歇歇吧。','面试结束那天，我一路都在想哪句话说得不好。回家才发现，自己竟忘了夸一夸那个敢走进门的我。'],
 ['遇到解不开的题，我会去松林里绕一圈。回来把条件重新抄一遍，有时就能发现漏掉的那行字。','我也会猜，朋友没回信，是不是我说错了话。后来才知道，它趴在窗边睡着了。别急着替沉默填上答案。','上次交出去的地图，有一条路画错了。我重新量了那段路，寄去修订版。要修的是地图，不必把自己也一并擦掉。'],
 ['错题本里我只留两行，一行写卡在哪里，一行写下次怎么试。责怪自己的那些字，就让橡皮带走吧。','今天我把刺收起来，靠着一棵老树晒太阳。一直绷紧很费力，愿你也有一个能靠一靠的地方。','第一次说“这周接不下了”，我的声音都在抖。没想到大家真的坐下来，把先后顺序重新排了一遍。'],
 ['我在书里夹了片叶子，读到这里就休息。你也给今天的学习留个停下来的地方吧。','锅里的汤要慢慢炖。趁这会儿空闲，我给自己切了片面包。照顾别人的时候，记得给自己留一份。','今天只有三件事要紧，我先圈出最小的一件。做完以后，桌上那摞纸看起来也没那么高了。'],
 ['我学游泳时喝过好多口水。现在想起来，最有用的是愿意再试一下，也知道什么时候该上岸。','今天浪很大，我就趴着漂了一小会儿。你也可以暂时不想办法，只说一句“今天确实挺难的”。','开完会，我把能做的事写成一行，把需要别人确认的事另写一行。终于不用整夜把两行都背在身上了。'],
 ['别人攒满了一树洞松果，我才找到三颗。可这三颗我都认得，第二天还找得到。记得牢也很了不起。','有一颗藏起来的松果找不到了。我翻遍了落叶，最后决定回家吃饭。今天找不到的答案，明天再来吧。','我在本子上记下帮过同伴的小事。翻开才发现，没被表扬的日子里，我也做了好多有用的事。'],
 ['合上书，试着把刚才那页讲给我听。讲到一半忘了也没关系，我们就从那里再读一小段。','夜里想起白天说过的话，常觉得哪句都不妥。我给自己定了条小规矩，天亮以前不审判自己。','我喜欢在夜里画图，邻居喜欢一早动工。我们约好中午碰头。合适的节奏，有时是商量出来的。'],
 ['考试只占日历上的一格。它前面那些安静坐下来读书的日子，也都是你认真走过的路。','我坐在竹林里听雨，什么也没做。起身时，才发现肩膀已经放松了。愿你也有这样一小段空白。','今天路过两条小径，我先沿其中一条走到溪边看看。选方向之前，允许自己先试一小段吧。']
]
function animals(){
 return `<section class="ink-animals"><h2>动物寄语</h2><p>选一个话题，拆开一封小动物写给你的信。</p>
 <div class="ink-tabs">${topics.map((t,i)=>btn('topic:'+i,t,'','aria-pressed="'+(animalTopic===i)+'"')).join('')}</div>
 <div class="ink-pals">${G.trail.pals.map(([key,name,kind],i)=>btn('animal:'+i,G.trail.paint(key,85)+'<span><b>'+name+'</b><small>'+kind+'来信</small></span>')).join('')}</div></section>`
}
function letter(i){
 const [key,name,kind]=G.trail.pals[i]
 api.modal(name+'的来信',`<article class="ink-envelope">${G.trail.paint(key,96)}<small>写给你 · ${topics[animalTopic]}</small><p>${mail[i][animalTopic]}</p><b>来自${kind} · ${name}</b></article>${btn('animal:'+((i+1)%mail.length),'下一封 '+I('arrow-right',18),'sub')}`)
}
const textOK=t=>typeof t==='string'&&t.length>0&&t.length<=1200
function valid(s){
 const a=s?.posts||[],w=s?.wish||[]
 return Array.isArray(a)&&a.every(p=>p&&typeof p.id==='string'&&/^[a-z0-9_-]+$/i.test(p.id)&&Number.isSafeInteger(p.time)&&p.time>0&&p.time<8e15&&textOK(p.text)&&Array.isArray(p.replies)&&p.replies.every(textOK)&&Number.isInteger(p.topic)&&p.topic>=0&&p.topic<3&&Number.isInteger(p.seed)&&p.seed>=0&&p.seed<4)&&new Set(a.map(p=>p.id)).size===a.length&&Array.isArray(w)&&w.every(i=>Number.isInteger(i)&&i>=0&&i<sights.length)&&new Set(w).size===w.length
}
async function save(delta,after){
 if(busy)return
 busy=true
 const modalHead=$('#sheet-title'),route=api.current()
 try{
  if(await api.persist({...api.read(),...delta})&&route===api.current()&&!api.locked())after($('#sheet').open&&modalHead===$('#sheet-title'))
 }finally{busy=false}
}
function updatePosts(posts){
 save({posts},same=>{
  if(same)api.close()
  const list=$('#house main[data-tab=board] .ink-feed')
  if(list)list.outerHTML=feed()
 })
}
function init(h){
 api=h
 document.addEventListener('change',e=>{
  if(e.target.id==='ink-region'){region=e.target.value;refreshAtlas();$('#ink-region')?.focus({preventScroll:true})}
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ink]')
  if(!b||b.disabled||busy||api.locked())return
  const [a,k,j]=b.dataset.ink.split(':'),i=Number(k)
  switch(a){
   case 'draw':return draw()
   case 'cat':category=i;refreshAtlas();$('#house main[data-tab=atlas] [data-ink="cat:'+i+'"]')?.focus({preventScroll:true});return
   case 'place':return place(i)
   case 'random':return place(pick(sights,i))
   case 'wish':{
    const before=api.read().wish||[]
    return save({wish:saved(i)?before.filter(n=>n!==i):[...before,i]},same=>{refreshAtlas();if(same)place(i)})
   }
   case 'post':return compose()
   case 'reply':return compose(k)
   case 'erase':case 'drop':return api.modal(a==='erase'?'删除这条寄语和全部回复？':'删除这条回复？',`<div class="actions"><button data-q="close" class="sub">保留</button>${btn('remove:'+k+(j==null?'':':'+j),'确认删除','solid')}</div>`)
   case 'remove':return updatePosts(j==null?allPosts().filter(p=>p.id!==k):allPosts().map(p=>p.id===k?{...p,replies:p.replies.filter((r,n)=>n!==+j)}:p))
   case 'topic':animalTopic=i;b.parentNode.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b));return
   case 'animal':return letter(i)
  }
 })
}
G.letters={home,init,board,luck,atlas,animals,valid,back}
})()
