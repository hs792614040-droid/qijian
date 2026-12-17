/* 寄心庭院 · 铜铃杂货铺、旅行背包和邮路 */
(() => {
  'use strict';
  const G = window.G;
  const state = () => G.s;
  window.SPRITES.chowder='art/chowder.webp';
  const T=G.trail;
  for(const k of ['chime','jade','paw','moonlet','honey'])window.SPRITES[k]=window.SPRITES['pal_'+k];
  const giftCountFor = kit => 1 + Number(kit.charm==='chime') + Number(kit.food==='chowder');
  const homemade = k => Object.hasOwn(G.farm.meals,k);
  const label = { food: '便当', prop: '道具', charm: '护身符', gift: '特产', material: '材料', exchange: '兑换' };
  const goods = {
    waffle: ['奶油华夫饼', 'food', 10, '格子里藏着甜甜的奶油。', '用蜡纸包好，慢慢吃就不沾爪。'],
    crepe: ['草莓可丽饼', 'food', 0, '把新鲜草莓卷进柔软的薄饼。', '一口咬下去，春天就到了。'],
    wrap: ['田园蔬菜卷', 'food', 0, '薄饼裹着清脆的时蔬。', '走累了，在树荫下就着风吃。'],
    rice: ['番茄蛋包饭', 'food', 0, '金黄的蛋皮盖住一小座饭山。', '山顶挤上番茄酱，刚好画一颗心。'],
    chowder: ['南瓜玉米汤', 'food', 0, '用自种的南瓜和甜玉米熬一碗浓汤。', '旅途中能多带回一份特产。'],
    chime: ['丰收铃','charm',1,'多带回一份特产。','可与南瓜玉米汤叠加。'],
    jade: ['青叶符','charm',1,'多带回两颗薰衣草种子。','可与散步小伞叠加。'],
    paw: ['结缘结','charm',1,'朋友来访概率提高 35 个百分点。','可与花蜜叠加。'],
    moonlet: ['月光坠','charm',1,'旅行用时缩短 25%。','种子和来访概率按原时长算。'],
    honey: ['百花蜜','food',0,'朋友的回礼，可以作为便当。','来访概率提高 20 个百分点。'],
    disc: ['拾音唱片', 'prop', 20, '每次旅行归来，带回一首新曲。', '买一次就好，不用装进背包。'],
    camera: ['口袋相机', 'prop', 50, '给沿途的风景再拍一张特写。', '随身带上，相册里会多一张纪念照。可反复使用。'],
    umbrella: ['散步小伞', 'prop', 80, '晴天遮太阳，雨天收集水珠。', '每次旅行多带回一颗薰衣草种子。可反复使用。'],
    tape: ['花纹胶带', 'material', 10, '把风景贴在喜欢的角落。', '在创作台永久解锁胶带贴纸。'],
    paper: ['手账纸', 'material', 30, '把心事轻轻放在格子里。', '在创作台永久解锁方格与横纹纸。'],
    pencil: ['绘图铅笔', 'material', 50, '顺着一片叶子的轮廓，慢慢画。', '在创作台永久解锁细线铅笔。'],
    paint: ['随心颜料', 'material', 80, '为今天调一种独有的颜色。', '在创作台永久解锁自选色板。'],
    shell: ['潮汐贝壳', 'gift', 0, '海风把这只小耳朵留在沙滩上。', '来自听潮湾，也可以在商店换些旅途补给。'],
    acorn: ['橡树果实', 'gift', 0, '森林里掉下来的小小礼物。', '来自橡果林，也可以在商店换些旅途补给。'],
    bell: ['屋檐风铃', 'gift', 0, '巷子里的风有清脆的声音。', '来自铃声小镇，也可以在商店换些旅途补给。'],
    tea: ['山间茶叶', 'gift', 0, '一片小叶子，把一整座山捎回家。', '来自云雾山，也可以在商店换些旅途补给。']
  };
  const items = G.items = Object.fromEntries(Object.entries(goods).map(([key, [name, kind, price, line1, line2]]) =>
    [key, { key, name, kind, price, line1, line2, desc: line1 + line2, lasting: ['prop', 'material'].includes(kind) }]));
  const places = G.destinations = {
    sea: { name: '听潮湾', gift: 'shell', desc: '沿着浪花散步', notes: [
      '我在沙滩上留了两行爪印。等我转身，海浪已经替我擦掉了。于是我又跑了一遍。',
      '海水退去时，沙子里露出一颗小贝壳。我把它放在耳边，听了好久好久。',
      '浪花一朵朵跑来找我。我没躲开，湿了两只前爪，刚好踩出两朵小花。',
      '白色灯塔下面有一截晒得暖暖的木阶梯。我坐在那儿数远处的白帆，数到第三艘就打了个哈欠。',
      '礁石水洼里住着一只很小的寄居蟹。我们隔着水面看了看彼此，它举起钳子，我摇了摇尾巴。',
      '海风吹过来的时候，咸咸的，像刚烤好的苏打饼干。我替你装了一小袋海风在信封里。',
      '傍晚的海面变成了橘子汽水的颜色。有一根白色的海鸥羽毛落在脚边，轻得像没发出声音。',
      '老码头的木栈桥走起来咚咚响。我在尽头坐了一会儿，听见远处浮标摇着慢悠悠的铃铛。',
      '我在浅滩捡到一小块被浪花磨圆的玻璃，像颗薄荷糖。对着太阳看，整片海都变成了浅绿色。'
    ] },
    forest: { name: '橡果林', gift: 'acorn', desc: '听树叶讲故事', notes: [
      '我在树荫底下坐了好一会儿，阳光慢慢从耳朵尖挪到了尾巴上。回来时，连胡须都是暖的。',
      '有一颗橡果骨碌碌滚到脚边。我跟着它拐了个弯，发现一条从没走过的小路。',
      '风一吹，满树的叶子都在说话。我听不懂，就轻轻地喵了一声。',
      '小溪上有一座窄窄的木桥。我趴在桥边往下看，水里的那只小橘猫也在看我，耳朵边还飘过一只蓝蝴蝶。',
      '半路下了一阵太阳雨，我钻进一截长满青苔的空树桩里避雨。雨停的时候，整座林子都香香的。',
      '树枝上蹲着一只抱松果的小松鼠。我把背包往旁边挪了挪，和它一起安静地听了一会儿风声。',
      '蕨叶上的露珠圆滚滚的。我凑近闻了闻，一不小心蹭在鼻尖上，凉丝丝的。',
      '林间深处铺着厚厚的松针，踩上去软绵绵的，像走在家里的绿地毯上。',
      '快出树林时，天色暗了一点，草丛里亮起两三点小小的荧光，一路送我走到了路口。'
    ] },
    town: { name: '铃声小镇', gift: 'bell', desc: '钻进安静的小巷', notes: [
      '绕过巷子口，一串风铃叮当响。我走一步，它响一下，像有个小伙伴一直陪我回家。',
      '今天拐进一条小街，闻见面包刚出炉的香味。我在门口坐了一阵，带回了满口袋的香气。',
      '我在一扇小窗前停了脚。玻璃上有朵云，还有一只橘猫。我们互相眨了眨眼。',
      '石拱桥下有小船慢慢摇过去，水面上映着红灯笼的影子，一晃一晃像好多颗小柿子。',
      '旧书店门口趴着一只打瞌睡的三花猫。我轻手轻脚走过去，没有吵醒它，只借了一小块阳光坐下。',
      '街角新刷了一只红色的邮筒，油漆亮亮的。我踮起脚看了看，把写给你的明信片第一张投了进去。',
      '花店老板在给门口的白色雏菊喷水，细细的水雾飘过来，在太阳底下闪出一小道彩虹。',
      '青石板路在午后晒得温温的。不知道是谁在河边吹口琴，曲子很慢，我跟着节奏走了好远。',
      '小巷尽头的屋檐下挂着一排铜铃，晚风一吹就轻轻合唱。我挑了一只声音最清脆的捎给你。'
    ] },
    hill: { name: '云雾山', gift: 'tea', desc: '去山坡上等一朵云', notes: [
      '我没走到山顶。半山腰有块石头，坐着正好能看见云一朵一朵飘过去。那就是我今天的目的地了。',
      '刚才有一朵云和我一起爬山。它走得比我慢，我就在山坡上等了等它。',
      '下山时，风把茶香装进了背包。打开它的时候，记得先闻一闻。',
      '茶园一垄一垄像绿色的波浪。矮墙上放着一顶竹编草帽，我在帽檐的阴凉里歇了歇脚。',
      '山道边开满了小小的黄花，风吹过的时候整片山坡都在点头。我也认真地朝它们点了点头。',
      '岩石缝里淌出一股很清的山泉。我掬了一点洗洗爪子，冰冰凉凉，一下子就精神了。',
      '大片云影从对面的山坡上滑过去，一会儿亮、一会儿暗，像有人在给群山轻轻盖毯子。',
      '半山的小亭子里没有人，石桌上落着两枚松针。我把便当摆在那儿，边吃边看远处的鸟飞过山谷。',
      '下山的时候正好赶上日落，白雾被染成了杏子牛奶的颜色。我走慢了一点，想多看一会儿。'
    ] }
  };
  window.SPRITES.lake='art/dawn.webp';
  places.lake={name:'朝雾湖',gift:'tea',desc:'沿着湖岸找蜜橙树',notes:[
    '雾没散，先闻到了橙子皮的香味。摆渡人用一张旧船票包了颗种子，塞进我的背包。',
    '我坐在最靠水的石阶上。一条鱼碰了碰我的倒影，胡子一下子变成了好几圈。',
    '湖心有个小岛，岛上只长了一棵树。等太阳升起来，我才看清，那是一棵挂满蜜橙的树。'
  ]};
  const routes = Object.keys(places);
  G.lakeOpen=()=>routes.filter(k=>k!=='lake'&&state().visits?.[k]>0).length>=2||state().visits?.lake>0;
  const lunchNotes = {
    chowder: '浓汤很甜，南瓜和玉米都是我们种的。我多挑了一份特产给你。',
    honey: '拧开花蜜瓶盖，甜香一路飘到了朋友身边。',
    waffle: '华夫饼上的奶油沾到了胡须上，我用爪子擦了好久。',
    crepe: '可丽饼里最甜的那颗草莓，被我留到了最后一口。',
    wrap: '吃蔬菜卷时，咔嚓咔嚓的声音把一只小鸟也引来了。',
    rice: '打开饭盒，蛋包饭还是暖的。我认出了你画的那颗番茄爱心。'
  };
  const propNotes = {
    camera: '走过最喜欢的那处风景时，我举起口袋相机，替你多留了一张特写。',
    umbrella: '回来的路上，伞尖还勾住了一颗薰衣草种子。'
  };
  const timers = [[20, '散步', '20 秒'], [1800, '短途', '半小时'], [7200, '远行', '2 小时'], [14400, '漫游', '4 小时']];
  const slots = ['food', 'charm', 'prop'];
  const shopTabs = ['food', 'charm', 'prop', 'material', 'exchange'];
  const invTabs = ['food', 'prop', 'charm', 'gift'];
  const offerings = { waffle: 1 };
  const keysByKind = kind => Object.keys(items).filter(k => items[k].kind === kind);
  const qty = key => Number(state().inv[key]) || 0;
  const collected = key => Boolean(qty(key) || state().discovered?.[key]);
  const validBag = () => Object.fromEntries(slots.map(k => [k, state().bag[k]]).filter(([kind, k]) => items[k]?.kind === kind && qty(k) > 0));
  const esc = value => G.esc(String(value ?? ''));
  const img = (key, cls = 't-art') => `<img class="${cls}" alt="" draggable="false" src="${esc(G.asset(key))}">`;
  const ico = (key, size = 17) => G.icon(key, size);
  const cash = n => `<span class="t-cash" aria-label="${n} 株紫色薰衣草">${G.pic('clover', 22)}${n}</span>`;
  const sceneName = () => esc(state().name);
  const existing = key => items[key].lasting && qty(key) > 0;
  const setQty = (key, amount) => {
    const s = state();
    s.discovered ||= {};
    if (amount > 0 || qty(key)) s.discovered[key] = true;
    s.inv[key] = Math.max(0, qty(key) + amount);
  };
  const countTrade = () => keysByKind('gift').reduce((acc, k) => acc + qty(k), 0);
  const action = (id, text, cls = '') => `<button type="button" class="btn ${cls}" data-tv="${id}">${text}</button>`;
  const tabs = (list, which) => `<div class="t-tabs">${list.map(k => `<button type="button" data-tv="tab:${k}" aria-pressed="${k === which}">${label[k]}</button>`).join('')}</div>`;
  const slimBtn = (id, text) => `<button type="button" class="t-link" data-tv="${id}">${text} ${ico('chevron-right', 15)}</button>`;
  const view = (root, title, html, full, name) => {
    const content = `<div class="t-wrap ${name}">${html}</div>`;
    const body = root.querySelector('.panel-body');
    if (body && root.getAttribute('aria-label') === title) {
      // 原地更新选择，让货架保持静止，也保留滚动位置。
      const top = body.scrollTop;
      const focus=body.contains(document.activeElement)?document.activeElement.dataset.tv:null;
      body.innerHTML = content;
      body.scrollTop = top;
      if(focus){
        const target=Array.from(body.querySelectorAll('[data-tv]')).find(b=>b.dataset.tv===focus&&!b.disabled);
        (target||body.querySelector('[aria-pressed=true]')||root).focus({preventScroll:true});
      }
    } else G.panel(root, title, content, { full, cls: 't-panel' });
  };
  function bind(root, handlers) {
    const wrap = root.querySelector('.t-wrap');
    let hold;
    const cancel = () => clearTimeout(hold);
    wrap.addEventListener('pointerdown', e => {
      const key = e.target.closest('.t-good,.t-thumb')?.dataset.tv?.split(':')[1];
      if (key && items[key]) hold = setTimeout(() => {
        if (wrap.isConnected) showItem(key, 'long');
      }, 600);
    });
    for (const name of ['pointerup','pointermove','pointercancel','pointerleave']) wrap.addEventListener(name,cancel);
    wrap.addEventListener('click', e => {
      const btn = e.target.closest('[data-tv]');
      if (!btn || btn.disabled) return;
      const [actionName, data] = btn.dataset.tv.split(':');
      handlers[actionName]?.(data, btn);
    });
  }
  function showItem(key, mode) {
    G.go('travelItem', { key, mode });
  }
  const blue=n=>`<span class="t-cash" aria-label="${n} 株蓝色薰衣草">${G.pic('lucky',27)}${n}</span>`;
  function store(root, opts = {}) {
    const tab = shopTabs.includes(opts.tab) ? opts.tab : 'food';
    const exchange = tab === 'exchange';
    const keys = exchange ? Object.keys(offerings) : keysByKind(tab).filter(k=>k!=='chowder'&&k!=='honey');
    const key = keys.includes(opts.key) ? opts.key : keys[0];
    const item = items[key];
    const costTag = k => tab==='charm'?blue(1):homemade(k)?'<span class="t-cash">自种</span>':exchange ? `<span class="t-cash">特产 × ${offerings[k]}</span>` : existing(k) ? `<span class="t-cash">${ico('check')} 已得</span>` : cash(items[k].price);
    const display = `<div class="t-store"><div aria-hidden="true" class="t-awning">${'<i></i>'.repeat(11)}</div>
      <div class="t-plank">
        ${keys.map(k => `<button type="button" class="t-good" aria-pressed="${key === k}" data-tv="select:${k}">
          <span class="t-good-plate">${img(k)}<span class="t-price">${costTag(k)}</span></span>
          <span class="t-good-name">${items[k].name}</span></button>`).join('')}
        <i class="t-shelf" aria-hidden="true"></i>${keys.length > 2 ? '<i class="t-shelf" aria-hidden="true"></i>' : ''}
      </div></div>`;
    const bottomTitle = homemade(key)?'去菜园做':key==='disc'&&existing(key)?'听唱片':existing(key) ? (tab === 'material' ? '已解锁' : '装进背包') : exchange ? '兑换' : '购买';
    const canPack = key!=='disc'&&!state().trip && !existing(key) && qty(key) > 0 && state().bag[item.kind] !== key;
    const subaction = key==='disc'&&!existing(key)?action('listen','留声机','soft'):tab === 'material' ? action('tools', '去创作', 'soft') : action('bag', ico('backpack') + (canPack ? ' 装进背包' : ' 背包'), 'soft');
    const count = existing(key) ? '可反复使用' : `持有 ${qty(key)} 份`;
    view(root, '庭院商店', `<div class="t-head">${tab==='charm'?blue(state().trail.blue)+'<small>蓝色薰衣草</small>':cash(state().clovers)}
        ${exchange ? `<small>可兑换的特产 · ${countTrade()} 份</small>` : slimBtn('inv', '我的物品')}</div>
      ${tabs(shopTabs, tab)}${display}
      <div class="t-shop-note"><div class="t-slip" aria-live="polite">
        <div class="t-row"><b>${item.name}</b><small>${count}</small></div>
        <p>${item.line1}</p><p>${tab==='charm'?'1 株蓝色薰衣草 · 出发消耗一枚':homemade(key)?'用菜园收成在厨房制作，不出售。':item.line2}</p>
      </div>${img(tab === 'material' ? 'guide2' : exchange ? 'mailcat' : tab === 'prop' ? 'walk' : 'cat', 't-shop-cat')}</div>
      <div class="t-bottom">${subaction}${existing(key) && tab === 'material' ? `<span class="t-own">${ico('check')} ${bottomTitle}</span>` : action('buy', bottomTitle)}</div>`, true, 't-shop');
    const update = (nextTab, nextKey) => {
      opts.tab = nextTab;
      opts.key = nextKey;
      store(root, opts);
    };
    bind(root, {
      select: k => update(tab, k),
      tab: k => update(k),
      listen:()=>G.go('music'),
      buy: () => {
        if(homemade(key))return G.openKitchen();
        if(key==='disc'&&existing(key))return G.go('music');
        if (existing(key)) {
          if (tab === 'prop') equip(key);
          return;
        }
        G.go('purchase', { key, exchange });
      },
      inv: () => G.go('inventory', { tab: invTabs.includes(tab) ? tab : (exchange ? 'gift' : 'food') }),
      bag: () => canPack ? equip(key) : G.go('bag', { tab: item.kind }),
      tools: () => G.go('studio')
    });
  }

  function purchase(root, opts) {
    const { key, exchange } = opts;
    const item = items[key];
    if (!item || homemade(key) || !(exchange ? offerings[key] : item.price)) return G.back();
    const s = state();
    const giftCount = offerings[key];
    const charm=item.kind==='charm', currency=charm?blue:cash, balance=charm?s.trail.blue:s.clovers;
    const short = exchange ? giftCount - countTrade() : item.price - balance;
    const actionTitle = exchange ? '兑换' : '购买';
    let selected = {};
    if (exchange) {
      if (opts.choice) selected = opts.choice;
      else {
        let missing = giftCount;
        for (const id of keysByKind('gift')) {
          if (missing && qty(id)) {
            selected[id] = Math.min(qty(id), missing);
            missing -= selected[id];
          }
        }
      }
    }
    const used = Object.values(selected).reduce((a, b) => a + b, 0);
    const heading = exchange ? `用 ${giftCount} 份特产换一份${item.name}` : item.name;
    const pickTrade = exchange && short <= 0 ? `<div class="t-trade">
      ${keysByKind('gift').filter(k => qty(k) > 0).map(k => `<div class="t-row">
        <div class="t-row">${G.pic(k, 34)}<span>${items[k].name} <small>×${qty(k)}</small></span></div>
        <div class="t-step">
          <button type="button" aria-label="少用一份${items[k].name}" data-tv="less:${k}" ${selected[k] ? '' : 'disabled'}>−</button>
          <b>${selected[k] || 0}</b>
          <button type="button" aria-label="多用一份${items[k].name}" data-tv="more:${k}" ${used >= giftCount || (selected[k] || 0) >= qty(k) ? 'disabled' : ''}>+</button>
        </div></div>`).join('')}
      </div>` : '';
    const bill = exchange ? pickTrade : `<div class="t-bill"><span>${charm?"蓝色薰衣草":"价格"} ${currency(item.price)}</span><span>${short > 0 ? '现有' : '买后余'} ${currency(short > 0 ? balance : -short)}</span></div>`;
    const condition = short > 0 ? `<p class="t-note">还差 ${short} ${exchange?'份特产，旅行回来就有了。':charm?'株蓝色薰衣草。再收 '+s.trail.until+' 片花圃就会有蓝花。':'株紫色薰衣草。采花或卖菜都能攒到。'}</p>` : '';
    view(root, `确认${actionTitle}`, `${img(key, 't-buypic')}
      <h3>${heading}</h3>
      <p class="t-note">${item.desc}</p>
      <small>${existing(key) ? '已经收下了' : `已持有 ${qty(key)} 份`}</small>
      ${bill}${condition}
      <div class="t-bottom">${action('cancel', '再看看', 'soft')}${short > 0 ? action('moreItems', exchange ? '去旅行' : '去种花') : action('confirm', '确认' + actionTitle)}</div>`, false, 't-center');
    const adjust = (k, inc) => {
      const n = (selected[k] || 0) + inc;
      if (n < 0 || n > qty(k) || used + inc > giftCount) return;
      opts.choice = { ...selected, [k]: n };
      purchase(root, opts);
    };
    bind(root, {
      cancel: () => G.back(),
      moreItems: () => exchange ? G.go('trip') : G.go('purse'),
      less: k => adjust(k, -1),
      more: k => adjust(k, 1),
      confirm: async (_, btn) => {
        if (state() !== s || existing(key)) return G.back();
        const before={...beforeTrade(s),blue:s.trail.blue};
        if (exchange) {
          if (used !== giftCount) return G.toast(`再选 ${giftCount - used} 份特产吧`);
          if (Object.keys(selected).some(k => items[k]?.kind !== 'gift' || selected[k] > qty(k))) return G.back();
          for (const k of Object.keys(selected)) setQty(k, -selected[k]);
        } else {
          if (charm){
            if(s.trail.blue<item.price)return G.back();
            s.trail.blue-=item.price;
          }else{
            if (s.clovers < item.price) return G.back();
            s.clovers -= item.price;
          }
        }
        btn.disabled = true;
        setQty(key, 1);
        if(key==='disc')s.discSince=Date.now();
        G.log(exchange ? `用 ${giftCount} 份特产换回了${item.name}` : `花了 ${item.price} 株${charm?"蓝色":"紫色"}薰衣草，买下${item.name}`);
        if(!await saved(root,s,before)||!root.isConnected||G.app.hidden)return;
        G.sound('buy');
        G.back();
        if(key==='disc'){G.toast('拾音唱片已放好，旅行回来就有新曲。');return}
        G.toast(`${item.name}${item.kind === 'material' ? '已在创作台解锁' : '已收到物品栏'}`);
      }
    });
  }

  // Only copy the collections touched by this action. Existing pictures and stories stay shared.
  function beforeTrade(s) {
    return { inv:{...s.inv},discovered:{...s.discovered},events:s.events.slice(),clovers:s.clovers,discSince:s.discSince };
  }
  async function saved(root,s,before) {
    const ok=await G.save({silent:true});
    if(s!==state())return false;
    if(!ok){
      const {blue, ...previous}=before;
      Object.assign(s,previous);
      if(blue!==undefined)s.trail.blue=blue;
      if(root.isConnected)G.redraw();
      G.toast('没能保存，这次操作已撤回。请检查本机空间后重试。',4400);
    }
    G.refresh();
    return ok;
  }

  const itemThumb = (k, mode, selected = false) => {
    const it = items[k], unseen = mode === 'catalog' && !collected(k);
    return `<button type="button" class="t-thumb ${unseen ? 't-undiscovered' : ''}" data-tv="item:${k}" ${mode === 'bag' ? `aria-pressed="${selected}"` : ''}>
      ${img(k)}<span>${it.name}</span>${mode !== 'catalog' ? `<small>${selected ? ico('check',15) : it.lasting ? '常用' : '×' + qty(k)}</small>` : unseen ? '<small>?</small>' : ''}
    </button>`;
  };
  const where = {
    food: ['厨房能用收成做便当，商店也有现成的华夫饼。', '去商店'],
    charm: ['在商店用 1 株蓝色薰衣草换一枚护身符，出发时使用。', '去商店'],
    prop: ['下次出门，可以带上一件小道具。', '去商店'],
    gift: ['让旅行捎一份当地的小礼物回来。', '去旅行'],
    material: ['去商店看看新的手账材料吧。', '去商店']
  };
  function source(kind) {

    if (kind === 'gift') return G.go('trip');
    G.go('shop', { tab: kind });
  }
  function inventory(root, opts = {}) {
    const tab = invTabs.includes(opts.tab) ? opts.tab : 'food';
    const owned = keysByKind(tab).filter(k => qty(k));
    const [empty, btn] = where[tab];
    const list = owned.length ? `<div class="t-thumbs">${owned.map(k => itemThumb(k, 'inventory')).join('')}</div>` :
      `<div class="t-empty">${img(keysByKind(tab)[0])}<p>${empty}</p>${tab==='food'?action('kitchen','去厨房'):''}${action('source', btn, 'soft')}</div>`;
    view(root, '物品栏', `${tabs(invTabs, tab)}
      ${list}
      <div class="t-bottom">${slimBtn('catalog', '收藏图鉴')}${owned.length ? slimBtn('next', tab === 'gift' ? '去兑换' : '整理背包') : ''}</div>`, false, 't-inventory');
    bind(root, {
      tab: k => { opts.tab = k; inventory(root, opts); },
      item: k => showItem(k, 'inventory'),
      kitchen: () => G.openKitchen(),
      source: () => source(tab),
      catalog: () => G.go('catalog'),
      next: () => tab === 'gift' ? G.go('shop', { tab: 'exchange' }) : G.go('bag', { tab })
    });
  }

  function catalog(root) {
    const list = ['gift', 'charm', 'food', 'prop', 'material'];
    const total = list.reduce((sum, g) => sum + keysByKind(g).length, 0);
    const found = list.reduce((sum, g) => sum + keysByKind(g).filter(collected).length, 0);
    view(root, '收藏图鉴', `<p class="t-note t-center">带回家的每件小东西，都会在这里留下颜色（已点亮 ${found} / ${total}）。</p>
      ${list.map(group => `<h4 class="t-kicker">${label[group]}</h4><div class="t-thumbs">${keysByKind(group).map(key => itemThumb(key, 'catalog')).join('')}</div>`).join('')}`, true, 't-catalog');
    bind(root, { item: k => showItem(k, 'catalog') });
  }
  function equip(key) {
    if (state().trip) return G.go('trip');
    const type = items[key]?.kind;
    if (key==='disc' || !qty(key) || !slots.includes(type)) return;
    state().bag[type] = key;
    G.save();
    G.go('bag', { tab: type });
  }
  function itemDetail(root, opts) {
    const it = items[opts.key];
    if (!it) return G.back();
    const owned = qty(it.key);
    const dest = routes.find(k => places[k].gift === it.key);
    const goLabel = !owned&&it.key==='honey'?'看朋友':!owned&&homemade(it.key)?'去菜园做':owned&&it.key==='disc'?'打开留声机':!owned ? where[it.kind][1] : it.kind === 'material' ? '去创作' : it.kind === 'gift' ? '去兑换' : state().trip ? '看看旅途' : state().bag[it.kind] === it.key ? '查看背包' : '放入背包';
    view(root, label[it.kind], `${img(it.key, 't-buypic')}
      <h3>${it.name}</h3>
      <small>${collected(it.key) ? (owned && it.lasting ? '已解锁' : `持有 ${owned} 份`) : '等你发现'}</small>
      <p>${it.desc}</p>
      <div class="t-bottom">${action('back', '收起', 'soft')}${action('go', goLabel)}</div>`, false, 't-center');
    bind(root, {
      back: () => G.back(),
      go: () => {
        if (!owned) {
          if(homemade(it.key))return G.openKitchen();
          if (dest) return G.go('trip', { dest });
          if(it.key==='honey')return G.go('friends');
          return G.go('shop', { tab: it.kind, key: it.key });
        }
        if (it.key==='disc')return G.go('music');
        if (it.kind === 'material') return G.go('studio');
        if (it.kind === 'gift') return G.go('shop', { tab: 'exchange' });
        if (opts.mode === 'bag') return G.back();
        equip(it.key);
      }
    });
  }

  function bag(root, opts = {}) {
    if (state().trip) return journey(root, opts);
    const kit = validBag();
    const tab = slots.includes(opts.tab) ? opts.tab : 'food';
    const stock = keysByKind(tab).filter(k => k!=='disc'&&qty(k));
    const current = kit[tab];
    const [empty, btn] = where[tab];
    const slot = k => `<button type="button" class="t-slot" data-tv="slot:${k}" aria-pressed="${k === tab}">
      <b>${label[k]}</b>
      <span class="t-pocket ${kit[k] ? '' : 't-unused'}">${kit[k] ? img(kit[k]) : ico('plus', 24)}</span>
      <span>${kit[k] ? items[kit[k]].name : (k === 'food' ? '选一份' : '可选')}</span>
    </button>`;
    view(root, '旅行背包', `<div class="t-bag">${slots.map(slot).join('')}</div>
      <div class="t-row"><b>${current ? `已装入${label[tab]}` : `挑选${label[tab]}`}</b>
        ${current ? slimBtn('take', '取出') : stock.length ? slimBtn('source', '逛商店') : ''}
      </div>
      ${stock.length ? `<div class="t-thumbs">${stock.map(k => itemThumb(k, 'bag', k === current)).join('')}</div>
        <p class="t-note">${current ? items[current].desc : (tab === 'food' ? '轻点便当就能收进行囊。' : '选一件装进背包，也可以空着。')}</p>` :
        `<div class="t-empty compact"><p>${empty}</p>${tab==='food'?action('kitchen','去厨房做便当','soft'):action('source', btn, 'soft')}</div>`}
      <div class="t-bottom">${action('done', kit.food ? '收好' : '合上', 'soft')}${kit.food ? action('trip', '准备出行') : action('food', qtyFood() ? (tab === 'food' ? '装入便当' : '选便当') : '买便当')}</div>`, false, 't-backpack');
    const switchTo = k => { opts.tab = k; bag(root, opts); };
    bind(root, {
      slot: switchTo,
      kitchen: () => G.openKitchen(),
      source: () => source(tab),
      take: () => { delete state().bag[tab]; G.save(); switchTo(tab); },
      item: k => {
        if (!qty(k) || state().trip) return;
        if (k === current) { showItem(k, 'bag'); return; }
        state().bag[tab] = k;
        G.sound('pick');
        G.save();
        switchTo(tab);
      },
      food: () => {
        if (!qtyFood()) return source('food');
        if (tab !== 'food') return switchTo('food');
        state().bag.food = keysByKind('food').find(k => qty(k));
        G.save(); switchTo('food');
      },
      done: () => { G.close(); if (kit.food) G.toast(`${state().name}的背包收好啦`); },
      trip: () => opts.dest ? G.back() : G.go('trip')
    });
  }
  const qtyFood = () => keysByKind('food').reduce((total, key) => total + qty(key), 0);
  const pad = n => String(n).padStart(2, '0');
  const clock = time => {
    const d = new Date(time), now = new Date();
    const prefix = d.toDateString() === now.toDateString() ? '' : `${d.getMonth()+1} 月 ${d.getDate()} 日 `;
    return `${prefix}${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  function prepare(root, opts = {}) {
    const kit = validBag();
    const available=routes.filter(k=>k!=='lake'||G.lakeOpen());
    const dest = available.includes(opts.dest) ? opts.dest : available[(state().traveled || 0) % available.length];
    const duration = timers.some(([n]) => n === opts.duration) ? opts.duration : timers[0][0];
    const place = places[dest];
    const visits = state().visits || {};
    const actual=kit.charm==='moonlet'?duration*.75:duration;
    const forecast={duration,kit};
    view(root, '准备出行', `<div class="t-head">
        <b>${sceneName()}要去哪里？</b>${slimBtn('pack', kit.food ? '调整背包' : '收拾背包')}
      </div>
      <div class="t-places">${available.map(k => `<button type="button" aria-pressed="${k === dest}" data-tv="dest:${k}">
        ${img(k,'t-landscape')}<span>${places[k].name}</span><small class="t-visit">${visits[k] ? `去过 ${visits[k]} 次` : k==='lake'?'带回一颗蜜橙种子':'初次探访'}</small>${k === dest ? `<i>${ico('check',15)}</i>` : ''}
      </button>`).join('')}</div>
      <h4 class="t-kicker">旅途时光</h4>
      <div class="t-durations">${timers.map(([time,name,sub]) => `<button type="button" data-tv="time:${time}" aria-pressed="${time === duration}"><b>${name}</b><small>${sub}</small></button>`).join('')}</div>
      <div class="t-forecast">${img('guide0','t-mapcat')}<div class="t-plan">
        ${kit.food ? `<div class="t-row"><span>这次带上</span><div class="t-row">${Object.values(kit).map(k => G.pic(k, 37)).join('')}</div></div>` : '<b>先给小猫装一份便当吧。</b>'}
        <p class="t-note">${place.desc}，回来捎一张明信片和${['一份','两份','三份'][giftCountFor(kit)-1]}${items[place.gift].name}。${kit.prop === 'camera' ? '还会多拍一张特写。' : ''}</p><p class="t-note"><b>种子 × ${T.seedsFor(forecast)} · 朋友来访 ${T.chance(forecast)}%</b>${actual===duration?'':' · 实际 '+(actual>=60?actual/60+' 分钟':actual+' 秒')}</p>
      </div></div>
      <div class="t-bottom">${action('go', kit.food ? '出发去' + place.name + ' ' + ico('arrow-right') : '去装便当')}</div>`, true, 't-prepare');
    const update = changes => { Object.assign(opts, { dest, duration }, changes); prepare(root, opts); };
    bind(root, {
      dest: k => update({ dest: k }),
      time: t => update({ duration: Number(t) }),
      pack: () => G.go('bag', { dest, duration }),
      go: async (_, button) => {
        if (!validBag().food) return G.go('bag', { tab: 'food', dest, duration });
        if (state().trip) return G.replace('trip');
        button.disabled = true;
        const s = state(), now = Date.now();
        const before={...beforeTrade(s),trip:s.trip,bag:s.bag};
        const index = s.visits?.[dest] || 0;
        s.trip = {
          id: G.id(), from: now, at: now + actual * 1000, dest, duration, kit, name: s.name, last: now,
          letter: place.notes[index % place.notes.length], arrived: false
        };
        s.trip.encounter=T.roll(s.trip,s.trail);
        setQty(kit.food, -1);
        if (kit.charm) setQty(kit.charm, -1);
        s.bag = {};
        G.log(`${s.name}带着${items[kit.food].name}去了${place.name}`);
        if(!await saved(root,s,before))return;
        G.schedule();
        if(!root.isConnected||G.app.hidden)return;
        G.sound('travel');
        // 旅程一旦出发，行囊和出发确认页就不再是有效的返回目标。
        G.close();
        G.go('trip');
      }
    });
  }

  // 始终以实时时间戳结算，切到后台或关机无需让定时器常驻。
  G.checkTrip = () => {
    const trip = state()?.trip;
    if (!trip) return false;
    if (trip.arrived) return true;
    const now = Date.now();
    if (now < trip.last - 600_000) return false;
    if (now < trip.at) {
      if (now > (trip.last || trip.from) + 600_000) { trip.last = now; G.save(); }
      return false;
    }
    trip.arrived = true;
    G.unlockSong(trip);
    G.log(`${state().name}从${places[trip.dest].name}回来了`);
    G.save();

    return true;
  };
  function onRoad(root, trip) {
    const { dest, from, at, kit } = trip;
    const place = places[dest];
    const timeText = trip.duration === 20 ? '散步约 '+Math.round((at-from)/1000)+' 秒' : `预计 ${clock(at)} 左右到家`;
    const plan = `<div class="t-plan">
      <div class="t-row"><span>${clock(from)} 出门</span><div class="t-row">${Object.values(kit).map(k => G.pic(k, 32)).join('')}</div></div>
      <p class="t-note">旅途中可以离开庭院。来信会留在信箱里，随时都能读。</p>
    </div>`;
    view(root, '在路上', `<div class="t-picture">${img(dest, 't-landscape')}<span>${ico('map-pin')} ${place.name}</span></div>
      <h3>${sceneName()}去${place.desc}了</h3>
      <div class="t-road" aria-hidden="true">${ico('map-pin')}<div><i>${img('walk','t-walking')}</i></div>${ico('mail')}</div>
      <div class="row t-when">${ico('clock')} ${timeText}</div><div class="t-remaining" role="timer"></div>
      ${plan}<div class="t-bottom">${action('stay', '慢慢走吧')}</div>`, false, 't-center t-away');
    bind(root, {stay: () => G.close()});
    const marker = root.querySelector('.t-road i');
    const remaining = root.querySelector('.t-remaining');
    const tick = (check = true) => {
      if (G.calm || G.app.hidden || document.hidden) return;
      const now = Date.now();
      marker.style.left = Math.max(0, Math.min(100, (now - from) * 100 / (at - from))) + '%';
      const when = root.querySelector('.t-when');
      const sec=Math.max(0,Math.ceil((at-now)/1000));
      const hh=Math.floor(sec/3600),mm=Math.floor(sec/60)%60;
      remaining.textContent=now<(trip.last||from)-600_000?'':sec?'还有 '+(hh?hh+' 小时 ':'')+(hh||mm?pad(mm)+' 分 ':'')+pad(sec%60)+' 秒到家':'到家了';
      if (now < (trip.last || from) - 600_000) when.textContent = '设备时间调回后，旅行会继续。';
      else if (!when.querySelector('svg')) when.innerHTML = ico('clock') + timeText;
      if (check && G.checkTrip()) G.redraw();
    };
    const timer = setInterval(tick, 1000);
    tick(false);
    return () => clearInterval(timer);
  }

  const receivedStamp = timestamp => {
    const d = new Date(timestamp);
    return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`;
  };
  function postcard(root, trip) {
    const { dest, kit } = trip;
    const place = places[dest];
    const nr = giftCountFor(kit);
    const header = `<div class="t-picture">
      ${img(dest, 't-landscape')}
      <span>${ico('map-pin')} ${place.name}<small>${receivedStamp(trip.at)}</small></span>
      <div class="t-postmark" aria-hidden="true">${ico('paw-print', 22)}<b>寄心邮局</b></div>
    </div>`;
    view(root, '一封回信', `<article class="t-card">
      ${header}
      <div class="t-letter"><p>${esc(trip.letter)}</p><span>—— ${sceneName()}</span></div></article>
      <div class="t-gifts">
        <span>${G.pic(place.gift,42)}${items[place.gift].name} × ${nr}</span>
        <span>${T.paint('seeds',38)}薰衣草种子 × ${T.seedsFor(trip)}</span>
        ${kit.prop === 'camera' ? `<span>${G.pic('camera',38)}纪念照 × 1</span>` : ''}
      </div>
      ${T.encounterCard(trip)}
      ${trip.song?'<button class="arrival-music" data-go="music">'+G.pic('disc',32)+'<span>新曲 · '+G.trackTitle(trip.song)+'</span>'+ico('chevron-right')+'</button>':''}
      <p class="t-note t-center">收下后，可以在相册和故事里重温旅途。</p>
      <div class="t-bottom">${action('receive', '收下明信片和礼物')}</div>`, false, 't-post');
    bind(root, { receive: (_, btn) => receive(root, trip, btn) });
  }

  function extraPhoto(root, trip) {
    const art = root.querySelector('.t-landscape');
    if (!art?.naturalWidth) return 'sprite:' + trip.dest;
    const c = document.createElement('canvas');
    c.width = 680; c.height = 825;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff9e6';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#e4cfa7'; ctx.lineWidth = 2.5;
    ctx.strokeRect(15, 15, c.width - 30, c.height - 30);
    const turn = (state().visits?.[trip.dest] || 0) % 3;
    const ratio = turn === 0 ? .88 : .76;
    const side = Math.min(art.naturalWidth, art.naturalHeight) * ratio;
    const bias = [[.5, .5], [.22, .25], [.78, .68]][turn];
    const x = (art.naturalWidth - side) * bias[0], y = (art.naturalHeight - side) * bias[1];
    ctx.drawImage(art, x, y, side, side, 38, 38, 604, 604);
    ctx.strokeStyle = '#d6bc92'; ctx.lineWidth = 2;
    ctx.strokeRect(38, 38, 604, 604);
    const gift = root.querySelector('.t-gifts img');
    if (gift?.naturalWidth) {
      ctx.save(); ctx.translate(554, 662); ctx.rotate(.15);
      ctx.fillStyle = '#fff3cc'; ctx.strokeStyle = '#d9b075'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.drawImage(gift, -55, -55, 110, 110);
      ctx.restore();
    }
    const titleFont = 'KuaiLe, "Yuanti SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#58412f'; ctx.font = `38px ${titleFont}`;
    const captions = ['的一角', '的午后', '的留影'];
    ctx.fillText(places[trip.dest].name + captions[turn], 46, 722, 410);
    ctx.fillStyle = '#926843'; ctx.font = '25px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    ctx.fillText(receivedStamp(trip.at) + '   ·   ' + state().name + ' 拍下', 46, 768, 430);
    let url = c.toDataURL('image/webp', .82);
    if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', .84);
    c.width = c.height = 1;
    return url;
  }
  async function receive(root, trip, button) {
    const s = state();
    if (s.trip !== trip || !trip.arrived) return;
    button.disabled = true;
    const before={...beforeTrade(s),trip,artworks:s.artworks.slice(),stories:s.stories.slice(),visits:{...s.visits},traveled:s.traveled,trail:structuredClone(s.trail)};
    const { dest, kit, at } = trip;
    const place = places[dest];
    const title = `来自${place.name}的明信片`;
    const body = trip.letter + '\n\n—— ' + s.name;
    const main = { id:G.id(), type:'postcard', image:'sprite:'+dest, title, mood:'', createdAt:at, body };
    const related = [main.id];
    if (kit.prop === 'camera') {
      const turn = (s.visits?.[dest] || 0) % 3;
      const extra = { id:G.id(), type:'photo', title:place.name+['的一角','的午后','的留影'][turn], mood:'', createdAt:at };
      try { extra.image = extraPhoto(root, trip); } catch { extra.image = 'sprite:'+dest; }
      s.artworks.unshift(extra);
      related.push(extra.id);
    }
    s.artworks.unshift(main);
    const extras = [];
    if(dest==='lake')extras.push('我给温室带回了一颗蜜橙种子。');
    if (lunchNotes[kit.food]) extras.push(lunchNotes[kit.food]);
    extras.push(T.welcome(trip));
    if(kit.charm)extras.push('我带上了'+items[kit.charm].name+'。'+items[kit.charm].line1);
    if (propNotes[kit.prop]) extras.push(propNotes[kit.prop]);
    const story = [trip.letter, ...extras, '—— ' + s.name].join('\n\n');
    s.stories.unshift({ id:G.id(), title:`${s.name}在${place.name}`, body:story, artworkIds:related, createdAt:at });
    setQty(place.gift, giftCountFor(kit));

    s.visits ||= {};
    s.visits[dest] = (s.visits[dest] || 0) + 1;
    s.traveled = (s.traveled || 0) + 1;
    s.trip = null;
    G.log(`收下一封回信和${items[place.gift].name}`);
    if(!await saved(root,s,before))return;
    G.schedule();
    if(!root.isConnected||G.app.hidden)return;
    G.sound('buy');
    G.close();
    if(trip.encounter.visit)G.go('friends',{i:trip.encounter.i});
    else{G.go('album');G.go('detail',{id:main.id})}
    G.toast('种子 +'+T.seedsFor(trip)+' · '+T.pals[trip.encounter.i][1]+(trip.encounter.visit?'来做客了':'已记入朋友册'),1800);
  }
  function journey(root, opts = {}) {
    if (!state().trip) return prepare(root, opts);
    if (G.checkTrip()) return postcard(root, state().trip);
    return onRoad(root, state().trip);
  }
  G.register({ shop:store, purchase, inventory, catalog, travelItem:itemDetail, bag, trip:journey });
})();
