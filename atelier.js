/* 寄心庭院 · 本机手账
   所有照片先在本机缩小并重新编码。画布由可撤销的笔迹、贴纸和印章组成。 */
(() => {
  'use strict';
  const W=1080, H=1440;
  const inks=['#594236','#D36B58','#ED9B42','#F5CA64','#708D54','#549595','#577BA1','#9E778E'];
  const paper=['#FFFAE9','#DBECD2','#DCEAF1','#FCE4CF','#F6DED6','#FFF'];
  const moods=['轻快','安静','期待','想念','疲惫','低落','说不清'];
  const motifs={
    camera:'<rect x="5" y="17" width="54" height="36" rx="8" fill="#D0DEAD"/><path fill="#F8C166" d="M17 17v-5q0-3 4-3h13q3 0 3 3v5ZM45 17v-5h8v5"/><path d="M6 27h52v16H6" fill="#F2CA7F"/><circle cx="31" cy="35" r="14" fill="#FFF7E7"/><circle cx="31" cy="35" r="9" fill="#8FB6C9"/><path stroke="white" d="M26 35q1-4 4-4"/><rect x="46" y="21" width="7" height="4" rx="2" fill="#FCFCDE"/>',
    album:'<g transform="rotate(-10 28 31)"><rect x="6" y="12" width="42" height="43" rx="3" fill="#C5D6A6"/></g><g transform="rotate(8 33 32)"><rect x="14" y="9" width="42" height="46" rx="3" fill="#FFFCED"/><rect x="19" y="14" width="32" height="30" rx="2" fill="#A9D3DB"/><circle cx="42" cy="22" r="4" fill="#FFD26C"/><path d="M19 36q9-13 19 1l7-4q3-2 6 1v10H19Z" fill="#ABCA84"/><path d="M28 49h13"/></g><path fill="#D77868" d="M16 31C-5 16 10 9 16 17 22 8 38 18 16 31Z"/>',
    art:'<path fill="#F6D193" d="M31 7C11 6 3 19 4 31c1 14 14 24 25 23 11-1-7-15 9-14 33 3 21-30-7-33Z"/><ellipse cx="20" cy="37" rx="5" ry="6" fill="#FFF8E7"/><circle cx="14" cy="24" r="4" fill="#D57963"/><circle cx="25" cy="16" r="4" fill="#FFF9CB"/><circle cx="38" cy="18" r="4" fill="#91B575"/><circle cx="47" cy="28" r="4" fill="#8FB6C9"/><path d="M38 43 59 16q3-3 3 0L45 48Z" fill="#AFCE90"/><path d="M38 43q-8 0-7 10l-3 5q14 1 17-10Z" fill="#D77763"/><path d="m38 42 7 6 4-6-6-5Z" fill="#FFF8E7"/>',
    story:'<path d="m10 11 33-5q5 0 5 5l5 39q1 5-4 5l-33 4q-6 0-6-5L6 17q0-4 4-6Z" fill="#D1DC9F"/><path d="m49 46-30 4q-8 2-5 6t10 1l27-4Z" fill="#FFF8E7"/><path d="M14 11l4 39"/><g transform="rotate(-6 31 24)"><rect x="21" y="16" width="20" height="15" rx="2" fill="#FFF8E7"/><path d="M25 21h12m-11 5h8"/></g><path d="M34 49l1-10L54 9q4-3 8 4L42 44Z" fill="#EFB75C"/><path d="m35 39 7 5m10-31 7 5m-24 28 2 2"/>',
    frame:'<path d="M16 19 32 5l16 14" fill="none"/><circle cx="32" cy="5" r="3" fill="#DE7967"/><rect x="4" y="17" width="56" height="40" rx="3" fill="#DEAD7C"/><rect x="10" y="23" width="44" height="28" fill="#FFF9E9"/><path d="M17 46q2-20 12-11t14 0l5 11Z" fill="#AEC88E"/><circle cx="38" cy="30" r="4" fill="#E69B55"/>',
    date:'<rect x="8" y="11" width="48" height="45" rx="5" fill="#FFF8E7"/><path d="M8 24v-8q0-5 5-5h38q5 0 5 5v8Z" fill="#DF977C"/><path d="M21 6v11M43 6v11"/><path fill="#A8C686" d="M32 48C13 36 25 26 32 34 39 26 51 35 32 48Z"/>'
  };
  const motif=(name,size=48)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" stroke="#604939" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3">${motifs[name]}</svg>`;
  const paths={
    left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',plus:'M5 12h14M12 5v14',
    redo:'m14 4 6 5-6 5m6-5H9a6 6 0 0 0 0 12h2', undo:'M10 4 4 9l6 5M4 9h11a6 6 0 0 1 0 12h-2',
    edit:'m3 21 1-5L17 3q3-2 5 3L9 19Zm11-15 4 4', erase:'m3 16 12-13q1-1 2 0l5 5-12 13H7Zm5-6 7 6M9 21h12',
    text:'M4 8V4h16v4M12 4v16m-4 0h8', sticker:'M3 7q0-4 4-4h10q4 0 4 4v7l-7 7H7q-4 0-4-4Zm18 7h-4q-3 0-3 3v4M8 8v1m7-1v1m-6 3q2 2 4 0',
    photo:'M3 3h18v18H3Zm0 13 6-6 6 6 3-3 3 3M15 7h.1', paper:'M4 2h16v15l-5 5H4Zm16 15h-5v5M8 7h8M8 12h5',
    move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
    rotate:'M20 11a8 8 0 1 0-3 8M20 4v7h-7', trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
    check:'m4 12 5 5L20 6', download:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6', close:'m5 5 14 14M5 19 19 5',
    minus:'M5 12h14', copy:'M8 8h13v13H8ZM4 15H3V3h12v1',up:'M12 20V4m-7 7 7-7 7 7M4 21h16',
    search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 5 5'
  };
  const svg=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const board=(width=W,height=H)=>Object.assign(document.createElement('canvas'),{width,height});
  const fileImage=src=>new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
  });
  const today=()=>Date.now();
  const pad2=n=>String(n).padStart(2,'0');
  const dayKey=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
  const dotDate=t=>{const d=new Date(t);return `${d.getFullYear()}.${pad2(d.getMonth()+1)}.${pad2(d.getDate())}`};
  const dateText=(t,full=false)=>{const d=new Date(t);return (full?d.getFullYear()+' 年 ':'')+(d.getMonth()+1)+' 月 '+d.getDate()+' 日'};
  const identifier=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);

  const G=window.G;
  const esc=t=>G.esc(String(t??''));
  const resolveImg=src=>G.resolveImage?G.resolveImage(src):(src||'');
  const artworks=()=>G.s.artworks, stories=()=>G.s.stories;
  const latest=items=>items.slice().sort((a,b)=>b.createdAt-a.createdAt);
  const findArt=id=>artworks().find(a=>a.id===id);
  const findStory=id=>stories().find(a=>a.id===id);
  const types={moment:'此刻心情',photo:'照片',art:'手作',postcard:'旅途明信片',story:'故事'};
  const typeOf=item=>('artworkIds' in item || stories().includes(item))?'story':item.type;
  const kind=item=>types[typeOf(item)]||'手作';
  const open=item=>item&&G.go('detail',{id:item.id});
  const artForStory=item=>(item.artworkIds||[]).map(findArt).filter(Boolean);
  const titleFont='KuaiLe, "Yuanti SC", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif';
  function listen(root,actions) {
    const fn=e=>{
      const el=e.target.closest('[data-a]');
      if(el&&root.contains(el)&&!el.disabled)actions[el.dataset.a]?.(el.dataset.v,el,e);
    };
    root.addEventListener('click',fn);
    return ()=>root.removeEventListener('click',fn);
  }
  const cmd=(key,value='')=>`data-a="${key}" data-v="${esc(value)}"`;
  const toolButton=(key,label,ico,value='',extra='')=>`<button ${cmd(key,value)} aria-label="${label}" title="${label}" class="at-tool" ${extra}>${svg(ico)}</button>`;
  const thumb=(item,cls='')=>item?.image?`<img class="${cls}" alt="${esc(item.title)}" src="${esc(resolveImg(item.image))}" decoding="async" loading="lazy">`:'';
  const page=(root,title,content,full=true,cls='')=>G.panel(root,title,`<div class="at ${cls}">${content}</div>`,{full,cls:'at-panel'});
  const ready=(root,sel,fn)=>root.querySelector(sel)?.addEventListener('click',fn);
  function placeholder(name,words,action,label){
    const cat={album:'mailcat',story:'sleep',art:'cat'}[name]||'walk';
    return `<div class="at-empty"><div class="at-souvenir">${G.pic(cat,162)}${motif(name,59)}</div><p class="at-quote">${words}</p><button class="btn" ${action}>${label}</button></div>`;
  }
  function moodPicker(value=''){
    return `<div class="at-swatches" role="group" aria-label="此刻的心情">${moods.map((m,i)=>`<button ${cmd('mood',m)} aria-pressed="${value===m}"><span style="--sw:${[inks[3],inks[4],inks[2],inks[1],inks[6],inks[7],inks[5]][i]}"></span>${m}</button>`).join('')}</div>`;
  }
  function toggleMood(root,item,value){
    item.mood=value===item.mood?'':value;
    root.querySelectorAll('[data-a="mood"]').forEach(el=>el.setAttribute('aria-pressed',String(item.mood===el.dataset.v)));
  }
  function filePicker(root,camera,accept){
    const input=document.createElement('input');
    input.type='file';input.accept='image/*';
    if(camera)input.setAttribute('capture','environment');
    input.hidden=true;root.append(input);
    input.oncancel=()=>input.remove();
    input.onchange=async()=>{
      const file=input.files?.[0];
      if(!file){input.remove();return}
      input.value='';
      const src=URL.createObjectURL(file);
      try{
        if(file.type==='image/svg+xml')throw Error('svg');
        const img=await fileImage(src);
        const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
        const small=board(Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));
        const pen=small.getContext('2d');
        pen.fillStyle=paper[0];pen.fillRect(0,0,small.width,small.height);
        pen.drawImage(img,0,0,small.width,small.height);
        let data=small.toDataURL('image/webp',.86);
        if(!data.startsWith('data:image/webp'))data=small.toDataURL('image/jpeg',.88);
        small.width=1;small.height=1;
        if(!data.startsWith('data:image/'))throw Error('image');
        if(input.isConnected)accept(data);
      }catch{
        if(input.isConnected)G.toast('这张照片没能打开，换一张试试吧');
      }finally{URL.revokeObjectURL(src);input.remove()}
    };
    input.click();
  }
  function widgets(root) {
    const option=(name,desc,icon,action)=>`<button class="at-option" ${action}>${G.pic(icon,72)}<strong>${name}</strong><small>${desc}</small></button>`;
    page(root,'拍照记录',`<div class="at-actions">
      ${option('拍照','留住眼前的光','camera',cmd('camera'))}
      ${option('此刻心情','记下此刻心情','album','data-go="moment"')}
      ${option('手作画室','涂画、拼贴与印章','paint','data-go="studio"')}
      ${option('写故事','给回忆加一行字','journal','data-go="story"')}
    </div><button class="btn plain at-alone" ${cmd('import')}>${svg('photo',17)} 从相册选照片</button>`,false);
    const pick=camera=>filePicker(root,camera,image=>G.go('moment',{image,camera:true}));
    return listen(root,{camera:()=>pick(true),import:()=>pick(false)});
  }
  function saveEntry(item,existing){
    const list=typeOf(item)==='story'?stories():artworks();
    if(existing)Object.assign(existing,item);
    else list.unshift(item);
    if(!existing)G.practiceDone?.();
    const saved=G.save();
    if(existing)G.back();
    else G.replace('detail',{id:item.id});
    Promise.resolve(saved).then(ok=>{if(ok!==false)G.toast(existing?'改动已收好':typeOf(item)==='story'?'故事已装订':'已收入相册')});
  }
  const promptBox=txt=>txt?`<p class="at-prompt">${esc(txt)}</p>`:'';
  function moment(root,p={}){
    const old=findArt(p.id);
    const draft=p.draft??={image:p.image||old?.image||'',title:old?.title||'',mood:old?.mood||'',body:old?.body||''};
    const art=()=>draft.image?`<img alt="准备装订的照片" src="${esc(resolveImg(draft.image))}">`:`<span>${motif('album',78)}轻点这里，放一张照片</span>`;
    page(root,'此刻心情',`
      ${promptBox(p.prompt)}
      <div class="at-moment">
        <button class="at-moment-pic" ${cmd('photo')}>${art()}</button>
        <div class="at-row at-moment-meta"><span>${dateText(old?.createdAt||today(),true)}</span><div>
          <button ${cmd('camera')} aria-label="拍照">${motif('camera',29)}拍照</button>
          <button ${cmd('photo')} aria-label="选择照片">${svg('photo',16)}选图</button>
        </div></div>
        <input class="at-field" data-in="title" value="${esc(draft.title)}" placeholder="这个瞬间叫什么？" aria-label="瞬间标题" maxlength="36">
        <textarea class="at-field at-rule" data-in="body" rows="3" placeholder="想留下的一句话……" aria-label="瞬间记事" maxlength="360">${esc(draft.body)}</textarea>
      </div>
      <h3 class="at-cap">此刻的心情</h3>${moodPicker(draft.mood)}
      <button class="btn at-alone" ${cmd('save')}>${old?'保存改动':'收进相册'}</button>`);
    root.querySelectorAll('[data-in]').forEach(el=>{el.oninput=()=>draft[el.dataset.in]=el.value});
    const select=camera=>filePicker(root,camera,image=>{
      draft.image=image;root.querySelector('.at-moment-pic').innerHTML=art();
    });
    return listen(root,{
      camera:()=>select(true),photo:()=>select(false),mood:v=>toggleMood(root,draft,v),
      save:()=>{
        if(!draft.image&&!draft.body.trim()&&!draft.title.trim()&&!draft.mood)return G.toast('留一句话、一张照片或一份心情吧');
        const record={...old,id:old?.id||identifier(),type:p.camera&&!draft.body.trim()&&!draft.mood?'photo':'moment',
          ...draft,title:draft.title.trim()||draft.body.trim().slice(0,16)||(draft.mood?draft.mood+'的一刻':'此刻心情'),body:draft.body.trim(),createdAt:old?.createdAt||today()};
        saveEntry(record,old);
      }
    });
  }
  function story(root,p={}){
    const old=findStory(p.id);
    const draft=p.draft??={title:old?.title||'',body:old?.body||'',artworkIds:[...(old?.artworkIds||(p.artworkId?[p.artworkId]:[]))]};
    const available=latest(artworks());
    const choices=available.map((a,i)=>`<button ${cmd('add',i)} aria-pressed="${draft.artworkIds.includes(a.id)}">${a.image?thumb(a):motif('story',37)}<span>${esc(a.title)}</span><i>${svg('check',15)}</i></button>`).join('');
    page(root,old?'改写故事':'写故事',`
      ${promptBox(p.prompt)}
      <div class="at-sheet">
        <div class="at-row at-byline">${motif('story',45)}${dateText(old?.createdAt||today(),true)}</div>
        <input class="at-field" data-in="title" value="${esc(draft.title)}" placeholder="给故事起个名字" aria-label="故事标题" maxlength="48">
        <textarea class="at-field at-rule" data-in="body" rows="8" aria-label="故事正文" placeholder="那天，院子里……" maxlength="6000">${esc(draft.body)}</textarea>
      </div>
      <h3 class="at-cap">装订进故事的作品 <small>可多选</small></h3>
      ${available.length?`<div class="at-links">${choices}</div>`:`<div class="at-row"><button class="btn soft" data-go="studio">${svg('edit',17)} 画一幅插图</button><button class="btn soft" data-go="moment">${svg('photo',17)} 选一张照片</button></div>`}
      <button class="btn at-alone" ${cmd('save')}>装订故事</button>`);
    root.querySelectorAll('[data-in]').forEach(el=>{el.oninput=()=>draft[el.dataset.in]=el.value});
    return listen(root,{
      add:(i,el)=>{
        const id=available[i].id,inc=draft.artworkIds.includes(id);
        draft.artworkIds=inc?draft.artworkIds.filter(v=>v!==id):[...draft.artworkIds,id];
        el.setAttribute('aria-pressed',String(!inc));
      },
      save:()=>{
        if(!draft.body.trim()&&!draft.title.trim())return G.toast('写下一行字，就可以装订啦');
        saveEntry({...old,id:old?.id||identifier(),type:'story',title:draft.title.trim()||draft.body.trim().slice(0,16),body:draft.body.trim(),artworkIds:draft.artworkIds.filter(findArt),createdAt:old?.createdAt||today()},old);
      }
    });
  }

  const frameNames=['原木','松绿','樱桃'];
  const tile=(item,museum=false)=>`<button class="at-tile ${museum?'at-exhibit':''}" ${cmd('view',item.id)}>
    <div class="at-square" data-frame="${Number(item.frame)||0}">${item.image?thumb(item):`<div class="at-thought">${motif('story',45)}<em>${esc(item.body||item.title)}</em></div>`}</div>
    <b>${esc(item.title)}</b><small>${esc(museum?kind(item):dateText(item.createdAt))}${item.mood?' · '+esc(item.mood):''}</small>
  </button>`;
  function album(root,p={}){
    const filters=['全部','手作','瞬间','明信片'];
    const all=artworks();
    const showSearch=all.length>=4||!!p.q||!!p.mood;
    const activeMoods=moods.filter(m=>all.some(a=>a.mood===m));
    const render=()=>{
      const q=(p.q||'').trim().toLowerCase();
      const items=latest(artworks()).filter(a=>{
        if(p.filter&&![null,['art'],['photo','moment'],['postcard']][p.filter]?.includes(a.type))return false;
        if(p.mood&&a.mood!==p.mood)return false;
        if(q&&!`${a.title||''} ${a.body||''} ${a.mood||''}`.toLowerCase().includes(q))return false;
        return true;
      });
      const filtered=!!(q||p.mood);
      const empty=filtered?`<div class="at-empty"><p class="at-quote">没有找到匹配这一页的作品。</p><button class="btn soft" ${cmd('resetFilter')}>显示全部</button></div>`:
        p.filter===1?placeholder('art','想给这张纸添点什么颜色？','data-go="studio"','打开画室'):
        p.filter===3?placeholder('album',esc(G.s.name)+'旅行带回的明信片，会收在这里。','data-go="bag"','去收拾背包'):
        placeholder('album','把一小片日常，装进相册吧。','data-go="moment"','记下此刻心情');
      root.querySelector('.at-gallery').innerHTML=items.length?items.map(a=>tile(a)).join(''):empty;
      root.querySelector('.at-bar').hidden=!items.length&&!filtered;
      root.querySelectorAll('[data-a="filter"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.v)===(p.filter||0))));
      root.querySelectorAll('[data-a="moodFilter"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===(p.mood||''))));
    };
    const searchBar=showSearch?`<div class="at-filter-box">
      <label class="at-search">${svg('search',16)}<input type="search" value="${esc(p.q||'')}" placeholder="搜标题、心情或文字……" aria-label="搜索相册"></label>
      ${activeMoods.length?`<div class="at-mood-pills">${activeMoods.map(m=>`<button ${cmd('moodFilter',m)} aria-pressed="${p.mood===m}">${m}</button>`).join('')}</div>`:''}
    </div>`:'';
    page(root,'相册',`<div class="at-row at-tabbar">${filters.map((f,i)=>`<button ${cmd('filter',i)}>${f}</button>`).join('')}</div>
      ${searchBar}
      <div class="at-gallery"></div>
      <div class="at-row at-bar"><button class="btn soft" data-go="studio">${svg('edit',16)} 去画室</button><button class="btn" data-go="moment">${svg('plus',16)} 记一刻</button></div>`);
    const searchInput=root.querySelector('.at-search input');
    if(searchInput)searchInput.oninput=()=>{p.q=searchInput.value;render()};
    render();
    return listen(root,{
      view:id=>open(findArt(id)),
      filter:v=>{p.filter=Number(v);render()},
      moodFilter:v=>{p.mood=p.mood===v?'':v;render()},
      resetFilter:()=>{p.q='';p.mood='';if(searchInput)searchInput.value='';render()}
    });
  }
  function storyArchive(root,p={}){
    const all=latest(stories());
    const showSearch=all.length>=4||!!p.q;
    const renderList=()=>{
      const q=(p.q||'').trim().toLowerCase();
      const filtered=q?all.filter(s=>`${s.title||''} ${s.body||''}`.toLowerCase().includes(q)):all;
      const rows=filtered.map(item=>{
        const image=artForStory(item).find(a=>a.image);
        return `<button class="at-story" ${cmd('view',item.id)}><div><small>${dateText(item.createdAt,true)}</small><b>${esc(item.title)}</b><span>${esc(item.body)}</span></div>${image?thumb(image):motif('story',60)}</button>`;
      }).join('');
      const box=root.querySelector('.at-story-results');
      if(box)box.innerHTML=rows?`<div class="at-list">${rows}</div>`:`<div class="at-empty"><p class="at-quote">没有找到包含这段字迹的故事。</p></div>`;
    };
    if(!all.length){
      page(root,'故事',placeholder('story','第一张故事纸，还在等你的笔迹。','data-go="story"','写故事'));
      return;
    }
    page(root,'故事',`${showSearch?`<div class="at-filter-box"><label class="at-search">${svg('search',16)}<input type="search" value="${esc(p.q||'')}" placeholder="在故事里找找……" aria-label="搜索故事"></label></div>`:''}
      <div class="at-story-results"></div>
      <div class="at-bar"><button class="btn at-alone" data-go="story">${svg('edit',16)} 写故事</button></div>`);
    const searchInput=root.querySelector('.at-search input');
    if(searchInput)searchInput.oninput=()=>{p.q=searchInput.value;renderList()};
    renderList();
    return listen(root,{view:id=>open(findStory(id))});
  }
  function museum(root){
    const framed=latest([...artworks(),...stories()].filter(a=>a.framed));
    page(root,'博物馆',`<div class="at-museum-top">${motif('frame',58)}<div><b>我的私人展厅</b><small>把喜欢的作品装裱在这里</small></div></div>
      ${framed.length?`<div class="at-gallery at-museum">${framed.map(a=>tile(a,true)).join('')}</div><button class="btn soft at-alone" data-go="album">从相册挑选</button>`:placeholder('art','打开任意作品或故事，轻点「装裱」。',artworks().length?'data-go="album"':stories().length?'data-go="stories"':'data-go="studio"',artworks().length?'去相册':stories().length?'去故事集':'去画一幅画')}`);
    return listen(root,{view:id=>open(findArt(id)||findStory(id))});
  }
  function dialog(root,content){
    const layer=document.createElement('div');layer.className='at at-shade';
    layer.innerHTML=`<div class="at-box" role="dialog" aria-modal="true">${content}</div>`;
    const prior=document.activeElement;
    root.append(layer);
    const observer=new MutationObserver(()=>{if(!layer.isConnected){observer.disconnect();if(prior?.isConnected)prior.focus({preventScroll:true})}});
    observer.observe(root,{childList:true});
    (layer.querySelector('[data-dismiss]')||layer.querySelector('button'))?.focus();
    layer.addEventListener('click',e=>{if(e.target===layer||e.target.closest('[data-dismiss]'))layer.remove()});
    return layer;
  }
  function detail(root,p={}){
    const item=findArt(p.id)||findStory(p.id);
    if(!item){page(root,'小仓库',placeholder('album','这页已经轻轻取下了。','data-back','返回'));return}
    const isStory=typeOf(item)==='story',isArt=item.type==='art',isCard=item.type==='postcard';
    const linked=isStory?artForStory(item):stories().filter(s=>s.artworkIds?.includes(item.id));
    const image=item.image?`<div class="at-print" data-frame="${Number(item.frame)||0}" data-framed="${!!item.framed}">${thumb(item)}</div>`:'';
    const links=!linked.length?'':`<h3 class="at-cap">${isStory?'故事里的作品':'这件作品的故事'}</h3><div class="at-links">${linked.map(a=>`<button ${cmd('view',a.id)}>${a.image?thumb(a):motif('story',40)}<span>${esc(a.title)}</span></button>`).join('')}</div>`;
    page(root,kind(item),`<article class="at-sheet at-reading">${image}
      <div class="at-row at-byline">${dateText(item.createdAt,true)} ${item.mood?`<small>${esc(item.mood)}</small>`:''}</div>
      <h2>${esc(item.title)}</h2>
      ${item.body?`<p>${esc(item.body)}</p>`:''}
    </article>
    <div class="at-row at-detail-bar">
      <button ${cmd('frame')}>${motif('frame',34)}${item.framed?'换画框':'装裱'}</button>
      ${!isStory?`<button ${cmd('write')}>${motif('story',34)}写故事</button>`:''}
      ${item.image?`<button ${cmd('studio')}>${motif('art',34)}${item.design?'另画一张':'再创作'}</button>`:''}
      ${isStory||(!isArt&&!isCard)||item.design?`<button ${cmd('edit')}>${svg('edit')}编辑</button>`:''}
      <button ${cmd('share')}>${svg('download')}导出</button>
    </div>
    ${links}
    <button class="btn plain at-alone" ${cmd('remove')}>${svg('trash',15)} 删除这${isStory?'篇故事':'件作品'}</button>`);
    const refresh=()=>G.replace('detail',{id:item.id});
    return listen(root,{
      view:id=>open(findArt(id)||findStory(id)),
      write:()=>G.go('story',{artworkId:item.id}),
      studio:()=>G.go('studio',{image:resolveImg(item.image),mode:'craft'}),
      edit:()=>G.go(isStory?'story':isArt?'studio':'moment',{id:item.id}),
      frame:()=>{
        const box=dialog(root,`<h3>${item.framed?'换一只画框':'装裱进博物馆'}</h3><div class="at-row at-frames">${frameNames.map((n,i)=>`<button ${cmd('display',i)} aria-pressed="${!!item.framed&&item.frame===i}"><div data-frame="${i}">${item.image?thumb(item):motif('story',34)}</div>${n}</button>`).join('')}</div>${item.framed?`<button class="btn soft" ${cmd('unframe')}>从展厅取下</button>`:''}<button class="btn plain" data-dismiss>稍后再说</button>`);
        listen(box,{
          display:v=>{item.framed=true;item.frame=+v;G.save();refresh();G.toast('作品已装裱进博物馆')},
          unframe:()=>{item.framed=false;G.save();refresh();G.toast('已从展厅取下')}
        });
      },
      remove:()=>{
        const box=dialog(root,`<h3>删除这${isStory?'篇故事':'件作品'}？</h3>
          <p>删除后无法恢复。${!isStory&&linked.length?'关联故事会保留，里面的这件作品也会被取下。':''}</p>
          <div class="at-row"><button class="btn soft" data-dismiss>保留</button><button class="btn" ${cmd('confirm')}>确认删除</button></div>`);
        ready(box,'[data-a="confirm"]',()=>{
          const list=isStory?stories():artworks();const i=list.indexOf(item);
          if(i!==-1)list.splice(i,1);
          if(!isStory)linked.forEach(s=>s.artworkIds=(s.artworkIds||[]).filter(id=>id!==item.id));
          G.save();G.back();G.toast('已取下这一页');
        });
      },
      share:()=>exportItem(item)
    });
  }
  function drawStampGraphic(ctx,kind,w,h,dateStr){
    ctx.save();
    if(kind==='postmark'){
      const r=Math.min(w,h)*.45;
      ctx.strokeStyle=ctx.fillStyle='#B54A38';
      ctx.globalAlpha=.86;
      ctx.lineWidth=Math.max(3,r*.045);
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
      ctx.setLineDash([r*.11,r*.08]);
      ctx.lineWidth=Math.max(2,r*.028);
      ctx.beginPath();ctx.arc(0,0,r*.83,0,Math.PI*2);ctx.stroke();
      ctx.setLineDash([]);
      // Cute paw mark
      for(const [px,py,pr] of [[-r*.26,-r*.38,r*.075],[0,-r*.46,r*.08],[r*.26,-r*.38,r*.075],[0,-r*.2,r*.14]]){
        ctx.beginPath();ctx.arc(px,py,pr,0,Math.PI*2);ctx.fill();
      }
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`600 ${Math.round(r*.33)}px ${titleFont}`;
      ctx.fillText('寄心邮局',0,r*.15);
      ctx.font=`600 ${Math.round(r*.18)}px system-ui, sans-serif`;
      ctx.fillText(dateStr||dotDate(today()),0,r*.47);
    }else if(kind==='date'){
      const rw=w*.88,rh=h*.72;
      ctx.strokeStyle=ctx.fillStyle='#5A753C';
      ctx.globalAlpha=.86;
      ctx.lineWidth=Math.max(3,rh*.055);
      ctx.beginPath();ctx.roundRect(-rw/2,-rh/2,rw,rh,rh*.2);ctx.stroke();
      ctx.lineWidth=Math.max(1.8,rh*.028);
      ctx.beginPath();ctx.roundRect(-rw/2+9,-rh/2+9,rw-18,rh-18,rh*.14);ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`600 ${Math.round(rh*.27)}px ${titleFont}`;
      ctx.fillText('庭院手记',0,-rh*.17);
      ctx.font=`700 ${Math.round(rh*.23)}px system-ui, sans-serif`;
      ctx.fillText(dateStr||dotDate(today()),0,rh*.2);
    }else if(kind==='wax'){
      const r=Math.min(w,h)*.43;
      ctx.fillStyle='#C04E3B';
      ctx.beginPath();
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,rad=r*(1+(i%2?.055:-.035));
        const px=Math.cos(a)*rad,py=Math.sin(a)*rad;
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();ctx.fill();
      ctx.strokeStyle='#8E3323';ctx.lineWidth=Math.max(3,r*.06);
      ctx.beginPath();ctx.arc(0,0,r*.74,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#FFE8BC';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`${Math.round(r*.72)}px Georgia, serif`;
      ctx.fillText('♥',0,r*.05);
    }else if(kind==='motto'){
      const rw=w*.9,rh=h*.66;
      ctx.strokeStyle=ctx.fillStyle='#8A5A32';
      ctx.globalAlpha=.85;
      ctx.setLineDash([10,7]);ctx.lineWidth=Math.max(2.5,rh*.045);
      ctx.beginPath();ctx.roundRect(-rw/2,-rh/2,rw,rh,rh*.24);ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`600 ${Math.round(rh*.26)}px ${titleFont}`;
      ctx.fillText('把心事种下',0,-rh*.17);
      ctx.fillText('慢慢长出光',0,rh*.2);
    }
    ctx.restore();
  }
  async function exportPostcard(item,stem){
    const canvas=board(),pen=canvas.getContext('2d');
    pen.fillStyle='#FFF8E4';pen.fillRect(0,0,W,H);
    // Card paper frame
    pen.fillStyle='#FFFCF2';pen.strokeStyle='#C7A87D';pen.lineWidth=3;
    pen.beginPath();pen.roundRect(54,68,W-108,H-136,24);pen.fill();pen.stroke();
    // Washi tape on top
    pen.save();pen.translate(W/2,68);pen.rotate(-.04);
    pen.fillStyle='#EFC081CC';pen.fillRect(-135,-22,270,44);
    pen.restore();
    // Travel illustration
    const imgSrc=resolveImg(item.image);
    if(imgSrc){
      const img=await fileImage(imgSrc);
      const box=760,bx=(W-box)/2,by=118;
      pen.save();
      pen.beginPath();pen.roundRect(bx,by,box,box,14);pen.clip();
      const s=Math.max(box/img.naturalWidth,box/img.naturalHeight);
      pen.drawImage(img,bx+(box-img.naturalWidth*s)/2,by+(box-img.naturalHeight*s)/2,img.naturalWidth*s,img.naturalHeight*s);
      pen.restore();
      pen.strokeStyle='#D6BE96';pen.lineWidth=3;
      pen.beginPath();pen.roundRect(bx,by,box,box,14);pen.stroke();
      // Postmark seal on bottom-right corner of picture
      pen.save();pen.translate(bx+box-92,by+box-84);pen.rotate(.22);
      pen.fillStyle='#FFF5E0D9';pen.beginPath();pen.arc(0,0,78,0,Math.PI*2);pen.fill();
      drawStampGraphic(pen,'postmark',176,176,dotDate(item.createdAt));
      pen.restore();
    }
    // Header & ruled letter body
    pen.fillStyle='#594232';pen.font=`52px ${titleFont}`;
    pen.fillText(item.title,108,958,640);
    pen.fillStyle='#8F6C49';pen.font='30px system-ui, sans-serif';
    pen.textAlign='right';pen.fillText(dotDate(item.createdAt),W-108,954);pen.textAlign='left';
    const raw=(item.body||'').trim();
    const lines=splitText(pen,raw,W-216,36,'36px "PingFang SC", "Microsoft YaHei", sans-serif');
    pen.strokeStyle='#D5B08B59';pen.lineWidth=2;
    const baseY=1036,stepY=62;
    for(let i=0;i<Math.max(4,lines.length);i++){
      const ly=baseY+i*stepY+16;
      if(ly<H-105){pen.beginPath();pen.moveTo(108,ly);pen.lineTo(W-108,ly);pen.stroke()}
    }
    pen.fillStyle='#533B2B';pen.font='36px "PingFang SC", "Microsoft YaHei", sans-serif';
    lines.slice(0,6).forEach((str,i)=>pen.fillText(str,108,baseY+i*stepY,W-216));
    const result=canvas.toDataURL('image/png');
    canvas.width=canvas.height=1;
    return G.share(stem+'.png',result);
  }
  async function exportItem(item){
    const stem='寄心庭院-'+dayKey(item.createdAt);
    const imgSrc=resolveImg(item.image);
    try{
      if(item.type==='art'){
        if(item.design){
          try{
            const state=await unpackPaper(item.design);
            const c=board(),ctx=c.getContext('2d');
            drawBackground(ctx,state);
            for(const obj of state.objects)paintObject(ctx,obj,false);
            const ink=board(),ip=ink.getContext('2d');
            state.strokes.forEach(s=>drawStroke(ip,s));
            ctx.drawImage(ink,0,0);
            const png=c.toDataURL('image/png');
            c.width=c.height=ink.width=ink.height=1;
            return await G.share(stem+'.png',png);
          }catch{}
        }
        if(imgSrc.startsWith('data:image/png'))return await G.share(stem+'.png',imgSrc);
        if(imgSrc){
          const img=await fileImage(imgSrc),c=board(),ctx=c.getContext('2d');
          ctx.drawImage(img,0,0,W,H);
          const png=c.toDataURL('image/png');c.width=c.height=1;
          return await G.share(stem+'.png',png);
        }
      }
      if(item.type==='postcard')return await exportPostcard(item,stem);
      if(imgSrc&&!item.body&&!item.mood&&imgSrc.startsWith('data:image/')){
        const ext=(imgSrc.match(/^data:image\/([a-z]+)/)||[])[1]||'jpg';
        return await G.share(stem+'.'+(ext==='jpeg'?'jpg':ext),imgSrc);
      }
      if(typeOf(item)==='story'){
        const reader=new FileReader();
        const story=item.title+'\n'+dateText(item.createdAt,true)+'\n\n'+item.body;
        reader.onload=()=>G.share(stem+'.txt',reader.result);
        reader.readAsDataURL(new Blob(['\uFEFF'+story],{type:'text/plain'}));return;
      }
      const canvas=board(),pen=canvas.getContext('2d');
      pen.fillStyle=paper[0];pen.fillRect(0,0,W,H);
      const text=(item.body||'').replace(/\n{3,}/g,'\n\n');
      const lineSize=text.length>130?32:39;
      let lines=splitText(pen,text,960,lineSize);
      if(lines.length>18)lines=splitText(pen,text.replace(/\s*\n+\s*/g,'　'),960,lineSize);
      const ih=Math.max(270,1085-lines.length*lineSize*1.32);
      if(imgSrc){
        const img=await fileImage(imgSrc);
        const scale=Math.min(964/img.naturalWidth,ih/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
        pen.drawImage(img,(W-w)/2,52+(ih-h)/2,w,h);
      }
      const y=imgSrc?ih+123:210;
      pen.fillStyle='#677A47';pen.font='35px sans-serif';
      pen.fillText([dateText(item.createdAt,true),item.mood].filter(Boolean).join('   /   '),58,y);
      pen.font=`bold 58px ${titleFont}`;pen.fillStyle=inks[0];pen.fillText(item.title,58,y+100,964);
      pen.font=lineSize+'px sans-serif';
      lines.forEach((str,i)=>pen.fillText(str,58,y+168+i*lineSize*1.32,964));
      const result=canvas.toDataURL('image/png');
      canvas.width=1;canvas.height=1;
      await G.share(stem+'.png',result);
    }catch(e){G.toast('没能导出，可以再试一次')}
  }
  function splitText(ctx,text,width,size,fontSpec){
    ctx.font=fontSpec||(size+'px sans-serif');let line='';const result=[];
    for(const part of text){
      if(part==='\n'||ctx.measureText(line+part).width>width){result.push(line);line=''}
      if(part!=='\n')line+=part;
    }
    if(line)result.push(line);return result;
  }
  function calendar(root,p={}){
    p.date??=today();
    const byDay={};
    for(const e of latest([...artworks(),...stories(),...(G.s.events||[])])){
      const key=dayKey(e.createdAt);(byDay[key]??=[]).push(e);
    }
    page(root,'庭院日历',`<div class="at-calendar">
      <div class="at-row at-month">${toolButton('month','上个月','left',-1)}<strong></strong>${toolButton('month','下个月','right',1)}</div>
      <div class="at-week">${Array.from('一二三四五六日',v=>`<span>${v}</span>`).join('')}</div>
      <div class="at-days"></div>
      <div class="at-row at-key"><span class="at-month-stat"><i></i> 有记录的日子</span><button ${cmd('today')}>回到今天</button></div>
    </div><div class="at-selected"></div>`);
    const render=()=>{
      const d=new Date(p.date),year=d.getFullYear(),month=d.getMonth(),day=d.getDate();
      const start=(new Date(year,month,1).getDay()+6)%7;
      const count=new Date(year,month+1,0).getDate();
      root.querySelector('.at-month strong').textContent=year+' 年 '+(month+1)+' 月';
      let activeDays=0,monthWorks=0;
      root.querySelector('.at-days').innerHTML='<span></span>'.repeat(start)+Array.from({length:count},(_,i)=>{
        const time=new Date(year,month,i+1).getTime();
        const key=dayKey(time),entries=byDay[key];
        if(entries){
          activeDays++;
          monthWorks+=entries.filter(it=>artworks().includes(it)||stories().includes(it)).length;
        }
        return `<button ${cmd('day',time)} aria-label="${dateText(time)}${entries?' 有记录':''}" aria-pressed="${day===i+1}" class="${dayKey(today())===key?'at-today':''}">${i+1}${entries?'<i></i>':''}</button>`;
      }).join('');
      const statEl=root.querySelector('.at-month-stat');
      if(statEl)statEl.innerHTML=`<i></i> ${activeDays?`本月记录 ${activeDays} 天${monthWorks?` · ${monthWorks} 件手账`:''}`:'有记录的日子'}`;
      const items=byDay[dayKey(p.date)]||[];
      root.querySelector('.at-selected').innerHTML=`<h3 class="at-cap">${dateText(p.date)}的庭院</h3>`+(items.length?`<div class="at-list">${items.map(item=>{
        const linked=artworks().includes(item)||stories().includes(item);
        const tag=linked?'button':'div';
        return `<${tag} class="at-entry" ${linked?cmd('view',item.id):''}>
          ${item.image?thumb(item):motif(linked?'story':'date',37)}
          <div>${linked?`<small>${kind(item)}</small>`:''}${esc(item.title||item.text)}</div>${linked?svg('right',17):''}
        </${tag}>`;
      }).join('')}</div>`:`<p class="at-quiet">${dayKey(p.date)===dayKey(today())?'今天的这一页，想留点什么？':'留一页空白，听听风。'}</p>`)
        +(dayKey(p.date)===dayKey(today())?`<button class="btn soft at-alone" data-go="moment">${svg('plus',16)} 记录今天</button>`:'');
    };
    render();
    return listen(root,{
      month:v=>{
        const d=new Date(p.date),now=new Date(today());
        const target=new Date(d.getFullYear(),d.getMonth()+Number(v),1);
        p.date=(target.getFullYear()===now.getFullYear()&&target.getMonth()===now.getMonth())?today():target.getTime();
        render();
      },
      today:()=>{p.date=today();render()},day:v=>{p.date=Number(v);render()},
      view:id=>open(findArt(id)||findStory(id))
    });
  }

  const stickers=[
    ['橘猫',['cat','sleep','walk','mailcat']],
    ['草木',['clover','lucky','acorn','shell']],
    ['日常',['waffle','crepe','wrap','rice','tea','bell','camera','umbrella']],
    ['家具',['chair','lamp','plant','table','cushion','shelf']],
    ['纸物',['disc','gramophone','envelope','journal','book','backpack','cottage','map','paper','paint','pencil']],
    ['印章',['postmark','date','wax','motto']]
  ];
  const stampMeta={
    postmark:{label:'寄心邮戳',w:260,h:260,badge:'邮戳',color:'#B54A38'},
    date:{label:'今日日期章',w:310,h:175,badge:'日期',color:'#5A753C'},
    wax:{label:'火漆爱心印',w:210,h:210,badge:'火漆',color:'#C04E3B'},
    motto:{label:'庭院寄语章',w:330,h:185,badge:'寄语',color:'#8A5A32'}
  };
  const names={
    disc:'拾音唱片',gramophone:'花信留声机',cat:'橘猫',sleep:'小憩',walk:'出行',mailcat:'寄信',clover:'紫色薰衣草',lucky:'蓝色薰衣草',
    acorn:'橡果',shell:'贝壳',waffle:'华夫饼',crepe:'薄饼',wrap:'卷饼',rice:'饭团',
    tea:'茶',bell:'铃铛',camera:'相机',umbrella:'小伞',chair:'木椅',lamp:'灯',
    plant:'盆栽',table:'木桌',cushion:'靠垫',shelf:'书架',envelope:'信封',journal:'手账',
    book:'书本',backpack:'背包',cottage:'小屋',map:'地图',paper:'彩纸',paint:'颜料',pencil:'铅笔'
  };
  const studioTools=[['pen','画笔','edit'],['erase','橡皮','erase'],['sticker','贴纸','sticker'],['text','文字','text'],['photo','照片','photo'],['paper','纸张','paper'],['move','移动','move']];
  function drawStroke(ctx,s){
    const pts=s.points;
    ctx.save();
    ctx.globalCompositeOperation=s.erase?'destination-out':'source-over';
    ctx.strokeStyle=ctx.fillStyle=s.color;
    ctx.lineWidth=s.size;ctx.lineJoin=ctx.lineCap='round';
    ctx.beginPath();
    if(pts.length===1){
      ctx.arc(pts[0].x,pts[0].y,s.size/2,0,Math.PI*2);ctx.fill();
    }else{
      ctx.moveTo(pts[0].x,pts[0].y);
      for(let i=1;i<pts.length-1;i++){
        const a=pts[i],b=pts[i+1];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);
      }
      const end=pts[pts.length-1];
      ctx.lineTo(end.x,end.y);ctx.stroke();
    }
    ctx.restore();
  }
  function drawBackground(ctx,state){
    ctx.fillStyle=state.paper;ctx.fillRect(0,0,W,H);
    ctx.save();
    if(state.template==='room'){
      ctx.lineCap=ctx.lineJoin='round';
      ctx.fillStyle='#BE9F672B';
      for(let i=0;i<11;i++)for(let j=0;j<9;j++){
        const x=i*106+(j%2?52:0),y=j*102+50;
        ctx.beginPath();ctx.ellipse(x,y,4,9,-.6,0,Math.PI*2);ctx.ellipse(x+11,y+3,4,7,.6,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle='#F2D19D';
      ctx.fillRect(0,925,W,520);
      ctx.strokeStyle='#B89068';ctx.lineWidth=4;
      ctx.fillStyle='#E6B980';ctx.fillRect(0,882,W,45);
      ctx.beginPath();
      [882,928,996,1080,1185,1309].forEach(y=>{ctx.moveTo(0,y);ctx.lineTo(W,y)});
      for(let i=0;i<5;i++){
        const a=[928,996,1080,1185,1309,1440];
        for(let x=100+(i%2)*190;x<W;x+=475){ctx.moveTo(x,a[i]);ctx.lineTo(x,a[i+1])}
      }
      ctx.stroke();
      ctx.fillStyle='#C9E7ED';ctx.strokeStyle='#90674A';ctx.lineWidth=10;
      ctx.fillRect(640,162,320,422);
      ctx.fillStyle='#F5D67A';ctx.beginPath();ctx.arc(711,255,41,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#FFFCED';
      ctx.beginPath();ctx.moveTo(807,281);ctx.bezierCurveTo(803,250,828,236,853,247);
      ctx.bezierCurveTo(865,193,928,207,922,256);ctx.quadraticCurveTo(947,252,946,281);ctx.fill();
      ctx.fillStyle='#A9C88B';ctx.beginPath();ctx.moveTo(640,453);ctx.quadraticCurveTo(738,345,864,476);
      ctx.lineTo(960,581);ctx.lineTo(640,581);ctx.fill();
      ctx.fillStyle='#80A070';ctx.beginPath();ctx.moveTo(640,552);ctx.quadraticCurveTo(867,341,960,407);ctx.lineTo(960,582);ctx.lineTo(640,582);ctx.fill();
      ctx.fillStyle='#F8DA99';
      for(const [x,y] of [[852,464],[920,504],[885,486],[743,545]]){ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill()}
      ctx.strokeRect(640,162,320,422);
      ctx.beginPath();ctx.moveTo(800,162);ctx.lineTo(800,584);ctx.moveTo(640,355);ctx.lineTo(960,355);ctx.stroke();
      ctx.fillStyle='#F7D799';ctx.fillRect(600,582,400,28);ctx.strokeRect(600,582,400,28);
    }else if(state.template!=='none'){
      const grid=state.template==='grid';
      ctx.strokeStyle='#977E5D4D';ctx.lineWidth=2;
      ctx.beginPath();
      for(let y=grid?60:95;y<H;y+=grid?60:90){ctx.moveTo(0,y);ctx.lineTo(W,y)}
      if(grid)for(let x=60;x<W;x+=60){ctx.moveTo(x,0);ctx.lineTo(x,H)}
      ctx.stroke();
    }
    ctx.restore();
  }
  function paintObject(ctx,obj,active=false){
    const {x,y,w,h,angle}=obj;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    if(obj.text){
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${obj.size}px ${obj.font}`;ctx.fillStyle=obj.color;
      obj.lines.forEach((t,i)=>ctx.fillText(t,0,(i-(obj.lines.length-1)/2)*obj.size*1.35,w));
    }else if(obj.stamp){
      drawStampGraphic(ctx,obj.stamp,w,h,obj.stampDate);
    }else if(obj.tape){
      ctx.fillStyle=obj.tape;ctx.globalAlpha=.84;
      ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(w/2,-h/2);
      for(let j=1;j<=14;j++)ctx.lineTo(w/2-j%2*w*.02,-h/2+h*j/14);
      ctx.lineTo(-w/2,h/2);
      for(let j=1;j<=14;j++)ctx.lineTo(-w/2+j%2*w*.02,h/2-h*j/14);
      ctx.closePath();ctx.fill();ctx.fillStyle='#FFF9E7';
      for(let j=1;j<=7;j++){
        ctx.beginPath();ctx.arc(-w/2+w*j/8,0,h*.13,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    }else if(obj.img)ctx.drawImage(obj.img,-w/2,-h/2,w,h);
    if(active){
      ctx.strokeStyle='#5D7542';ctx.lineWidth=5;ctx.setLineDash([14,12]);
      ctx.strokeRect(-w/2-12,-h/2-12,w+24,h+24);
      ctx.setLineDash([]);ctx.fillStyle='#FFF8DE';
      for(const dx of [-1,1])for(const dy of [-1,1]){
        ctx.beginPath();ctx.arc(dx*(w/2+12),dy*(h/2+12),10,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
    }
    ctx.restore();
  }
  // Keep the editable paper separate from the flattened print. A repeated
  // photograph is stored once. Bundled illustrations need only their key.
  function packPaper(state){
    const sources=[];
    const objects=state.objects.map(({img,...rest})=>{
      if(!img)return rest;
      const compact=G.compactImage?G.compactImage(img.src):'';
      if(compact.startsWith('sprite:'))return {...rest,asset:compact.slice(7)};
      let slot=sources.indexOf(img.src);
      if(slot<0)slot=sources.push(img.src)-1;
      return {...rest,slot};
    });
    return {version:1,paper:state.paper,template:state.template,strokes:state.strokes,objects,sources};
  }
  async function unpackPaper(record){
    if(record.version!==1||!paper.includes(record.paper)||!Array.isArray(record.strokes)||!Array.isArray(record.objects))throw Error('design');
    const cache=new Map();
    const objects=await Promise.all(record.objects.map(async data=>{
      const {asset,slot,...layer}=data;
      if(![data.w,data.h,data.x,data.y,data.angle].every(Number.isFinite))throw Error('layer');
      if(data.text||data.tape||data.stamp)return layer;
      const source=asset?G.asset(asset):resolveImg(record.sources?.[slot]);
      if(!/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(source))throw Error('source');
      if(!cache.has(source))cache.set(source,fileImage(source));
      return {...layer,img:await cache.get(source)};
    }));
    return {paper:record.paper,template:record.template,strokes:record.strokes,objects};
  }
  function studio(root,p={}){
    const has=id=>(G.s.inv?.[id]||0)>0;
    const original=findArt(p.id);
    const title=original?'编辑画作':({furniture:'布置小屋',craft:'手作拼贴',note:'图文笔记',free:'手作画室'}[p.mode]||'手作画室');
    root.setAttribute('aria-label',title);
    const draft=p.work??={
      now:{paper:paper[0],template:p.mode==='furniture'?'room':'none',objects:[],strokes:[]},
      undo:[],redo:[],tool:['furniture','craft'].includes(p.mode)?'sticker':p.mode==='note'?'text':'pen',
      ink:inks[0],size:18,rubber:55,selected:null,shelf:p.mode==='furniture'?3:0,mood:original?.mood||'',title:original?.title||''
    };
    root.innerHTML=`<section class="at at-studio">
      <header class="at-row at-head">
        ${toolButton('exit','退出画室','left')}
        <strong>${title}</strong>
        ${toolButton('undo','撤销','undo')}${toolButton('redo','重做','redo')}
        <button class="btn" ${cmd('finish')}>收好</button>
      </header>
      ${p.prompt?`<button class="at-tip" ${cmd('hint')}>${esc(p.prompt)} ${svg('close',14)}</button>`:''}
      <div class="at-easel"><canvas width="${W}" height="${H}" aria-label="我的画纸"></canvas></div>
      <div class="at-toolbar">
        <div class="at-controls"></div>
        <nav>${studioTools.map(([key,label,ico])=>`<button ${cmd('tool',key)}>${svg(ico,21)}${label}</button>`).join('')}</nav>
      </div>
    </section>`;
    const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
    const controls=root.querySelector('.at-controls'),inkLayer=board(),pen=inkLayer.getContext('2d');
    const activeLayer=board(),activePen=activeLayer.getContext('2d');
    let drawing=null,drag=null,pinch=null,frame=0,alive=true,loading=false,lastStrokes=null;
    const pointers=new Map();
    const current=()=>draft.now.objects.find(obj=>obj.id===draft.selected);
    const modify=patch=>({...draft.now,objects:draft.now.objects.map(obj=>obj.id===draft.selected?{...obj,...patch}:obj)});
    function repaint(show=true){
      const state=draft.now;
      drawBackground(ctx,state);
      for(const obj of state.objects)paintObject(ctx,obj,show&&obj.id===draft.selected&&draft.tool==='move');
      if(lastStrokes!==state.strokes){
        pen.clearRect(0,0,W,H);
        state.strokes.forEach(s=>drawStroke(pen,s));
        lastStrokes=state.strokes;
      }
      if(drawing){
        activePen.clearRect(0,0,W,H);
        activePen.drawImage(inkLayer,0,0);drawStroke(activePen,drawing.stroke);ctx.drawImage(activeLayer,0,0);
      }else ctx.drawImage(inkLayer,0,0);
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(alive)repaint()})};
    const redraw=()=>{
      if(!current())draft.selected=null;
      root.querySelector('[data-a="undo"]').disabled=!draft.undo.length;
      root.querySelector('[data-a="redo"]').disabled=!draft.redo.length;
      root.querySelectorAll('[data-a="tool"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===draft.tool)));
      updateControls();schedule();
    };
    const commit=(state,previous=draft.now)=>{
      draft.undo.push(previous);if(draft.undo.length>70)draft.undo.shift();
      draft.redo=[];draft.now=state;redraw();
    };
    const history=key=>{
      if(!draft[key].length)return;
      draft[key==='undo'?'redo':'undo'].push(draft.now);draft.now=draft[key].pop();redraw();
    };
    const add=obj=>{
      const id=identifier();draft.selected=id;draft.tool='move';
      const newObj={id,x:W/2,y:H/2,angle:0,...obj};
      commit({...draft.now,objects:[...draft.now.objects,newObj]});
    };
    const addImage=async(src,width=370)=>{
      const resolved=resolveImg(src);
      if(!resolved||loading)return;loading=true;
      try{
        const img=await fileImage(resolved);
        const scale=Math.min(width/img.naturalWidth,1.24*width/img.naturalHeight);
        if(alive)add({img,w:img.naturalWidth*scale,h:img.naturalHeight*scale});
      }catch{G.toast('图片没能打开，换一张试试吧')}
      finally{loading=false}
    };
    const addText=(value,editing=false)=>{
      const text=value.trim();if(!text)return;
      const obj=editing?current():null;
      const size=obj?.size||68,font=getComputedStyle(root.querySelector('.at-head strong')).fontFamily;
      const fontSpec=`600 ${size}px ${font}`;
      const lines=splitText(ctx,text,962,size,fontSpec);ctx.font=fontSpec;
      const props={text,lines,size,font,color:draft.ink,w:Math.min(980,Math.max(44,...lines.map(t=>ctx.measureText(t).width))),h:lines.length*size*1.35};
      if(editing&&obj)commit(modify(props));else add(props);
    };
    function palette(colors,value,action){
      return `<div class="at-palette">${colors.map((color,i)=>`<button ${cmd(action,color)} aria-label="${action==='base'?'纸色':'画笔颜色'} ${i+1}" aria-pressed="${color===value}" style="--inkspot:${color}"><span></span></button>`).join('')}${action==='ink'&&has('paint')?`<label class="at-custom">${svg('plus',18)}<input aria-label="自选颜色" type="color" value="${esc(draft.ink)}"></label>`:''}</div>`;
    }
    function updateControls(){
      const selected=current();
      let html='';
      const swatch=palette(inks,draft.ink,'ink');
      if(draft.tool==='pen'||draft.tool==='erase'){
        const erasing=draft.tool==='erase';
        const sizes=erasing?[24,55,100,170]:[...(has('pencil')?[3]:[]),8,18,36,72];
        html=erasing?' <div class="at-help">橡皮轻轻擦去画笔的痕迹</div>':swatch;
        html+=`<div class="at-row at-sizes">${sizes.map((v,i)=>`<button aria-label="${erasing?'橡皮':'画笔'}粗细 ${v}" ${cmd('size',v)} aria-pressed="${v===(erasing?draft.rubber:draft.size)}"><i style="--dot:${v===3?3:Math.min(22,6+i*4)}px;--inkspot:${erasing?'#9F826E':draft.ink}"></i></button>`).join('')}${toolButton('clear','清空画纸','trash')}</div>`;
      }
      if(draft.tool==='sticker'){
        const sets=has('tape')?[...stickers,['胶带',inks]]:stickers;
        if(!sets[draft.shelf])draft.shelf=0;
        const [shelfName,choices]=sets[draft.shelf];
        html=`<div class="at-shelves">${sets.map(([n],i)=>`<button ${cmd('shelf',i)} aria-pressed="${i===draft.shelf}">${n}</button>`).join('')}</div>
          <div class="at-stickers">${choices.map(asset=>{
            if(shelfName==='胶带')return `<button aria-label="添加胶带" ${cmd('tape',asset)}><i style="--inkspot:${asset}"></i></button>`;
            if(shelfName==='印章'){
              const st=stampMeta[asset];
              return `<button aria-label="${st.label}" class="at-stamp-btn" ${cmd('stamp',asset)}><em style="--st:${st.color}">${st.badge}</em></button>`;
            }
            return `<button aria-label="${names[asset]}" ${cmd('sticker',asset)}>${G.pic(asset,47)}</button>`;
          }).join('')}</div>`;
      }
      if(draft.tool==='paper'){
        const templates=[['none','素纸'],['room','小屋'],...(has('paper')?[['lines','横纹'],['grid','方格']]:[])];
        html=palette(paper,draft.now.paper,'base')+`<div class="at-shelves">${templates.map(([key,n])=>`<button ${cmd('template',key)} aria-pressed="${key===draft.now.template}">${n}</button>`).join('')}</div>`;
      }
      if(draft.tool==='text'){
        html=swatch+`<button class="btn soft" ${cmd('newText')}>${svg('plus',16)} 添加文字</button>`;
      }
      if(draft.tool==='photo'){
        const sources=latest(artworks()).filter(a=>a.image);
        html=`<div class="at-row"><button class="btn soft" ${cmd('capture')}>${motif('camera',28)} 拍照</button><button class="btn soft" ${cmd('import')}>${svg('photo',16)} 导入照片</button></div>
          ${sources.length?`<div class="at-stickers">${sources.map(a=>`<button ${cmd('image',a.id)}>${thumb(a)}</button>`).join('')}</div>`:'<div class="at-help">也可以把相册里的作品贴上画纸</div>'}`;
      }
      if(draft.tool==='move'){
        html=`<div class="at-help">${selected?'拖动移位，拉四角或双指缩放旋转':'轻点画纸上的贴纸、印章、照片或文字'}</div>`;
        if(selected)html+=`<div class="at-row at-object-tools">
          ${toolButton('scale','缩小','minus',.85)}${toolButton('scale','放大','plus',1/.85)}${toolButton('rotate','旋转','rotate')}
          ${selected.text?toolButton('editText','编辑文字','edit'):''}
          ${toolButton('front','置顶','up')}${toolButton('duplicate','复制','copy')}${toolButton('trash','移除','trash')}
        </div>`;
      }
      controls.innerHTML=html;
      const custom=controls.querySelector('input[type=color]');
      if(custom)custom.onchange=()=>{draft.ink=custom.value;updateControls()};
    }

    function point(e){
      const r=canvas.getBoundingClientRect();
      return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
    }
    const clamp=(n,max)=>Math.max(0,Math.min(max,n));
    const hit=(o,pt,handle=false)=>{
      const dx=pt.x-o.x,dy=pt.y-o.y,c=Math.cos(o.angle),s=Math.sin(o.angle);
      const x=Math.abs(dx*c+dy*s),y=Math.abs(-dx*s+dy*c);
      if(handle)return Math.hypot(x-o.w/2-12,y-o.h/2-12)<Math.min(62,Math.min(o.w,o.h)*.34);
      return x<o.w/2+22&&y<o.h/2+22;
    };
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();canvas.setPointerCapture(e.pointerId);
      const pt=point(e);
      pointers.set(e.pointerId,pt);
      // Two-finger pinch-to-zoom & rotate on selected/topmost object
      if(pointers.size===2){
        const target=current()||draft.now.objects.at(-1);
        if(target){
          if(drawing)drawing=null;
          const baseState=drag?drag.state:draft.now;
          if(drag){draft.now=baseState;drag=null}
          draft.selected=target.id;draft.tool='move';
          const [p1,p2]=[...pointers.values()];
          const obj=baseState.objects.find(o=>o.id===target.id)||target;
          pinch={
            state:baseState,obj,
            dist:Math.max(12,Math.hypot(p2.x-p1.x,p2.y-p1.y)),
            ang:Math.atan2(p2.y-p1.y,p2.x-p1.x),
            mid:{x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2}
          };
          redraw();
        }
        return;
      }
      if(drag||drawing||pinch||!e.isPrimary)return;
      if(['pen','erase'].includes(draft.tool)){
        const erase=draft.tool==='erase';
        drawing={id:e.pointerId,stroke:{points:[pt],size:erase?draft.rubber:draft.size,color:draft.ink,erase}};
      }else{
        const transform=draft.tool==='move'&&current()&&hit(current(),pt,true);
        const obj=transform?current():[...draft.now.objects].reverse().find(o=>hit(o,pt));
        draft.selected=obj?.id||null;
        if(obj){
          draft.tool='move';
          drag={id:e.pointerId,state:draft.now,obj,pt,transform};
        }
        redraw();
      }
      schedule();
    });
    canvas.addEventListener('pointermove',e=>{
      if(pointers.has(e.pointerId))pointers.set(e.pointerId,point(e));
      if(pinch&&pointers.size>=2){
        const [p1,p2]=[...pointers.values()];
        const dist=Math.max(12,Math.hypot(p2.x-p1.x,p2.y-p1.y));
        const ang=Math.atan2(p2.y-p1.y,p2.x-p1.x);
        const mid={x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2};
        const {obj}=pinch;
        const scale=Math.max(80/Math.max(obj.w,obj.h),Math.min(W*2/obj.w,H*2/obj.h,dist/pinch.dist));
        draft.now=modify({
          w:obj.w*scale,h:obj.h*scale,
          angle:obj.angle+(ang-pinch.ang),
          x:clamp(obj.x+(mid.x-pinch.mid.x),W),
          y:clamp(obj.y+(mid.y-pinch.mid.y),H),
          size:obj.size?obj.size*scale:undefined
        });
        schedule();
        return;
      }
      if(e.pointerId!==drawing?.id&&e.pointerId!==drag?.id)return;
      const pt=point(e);
      if(drawing){
        const pts=drawing.stroke.points,last=pts[pts.length-1];
        if(Math.hypot(last.x-pt.x,last.y-pt.y)>1)pts.push(pt);
      }
      if(drag?.transform){
        const {obj,pt:start}=drag,dx=pt.x-obj.x,dy=pt.y-obj.y,ox=start.x-obj.x,oy=start.y-obj.y;
        const scale=Math.max(80/Math.max(obj.w,obj.h),Math.min(W*2/obj.w,H*2/obj.h,Math.hypot(dx,dy)/Math.hypot(ox,oy)));
        const angle=obj.angle+Math.atan2(dy,dx)-Math.atan2(oy,ox);
        draft.now=modify({w:obj.w*scale,h:obj.h*scale,angle,size:obj.size?obj.size*scale:undefined});
      }else if(drag)draft.now=modify({x:clamp(drag.obj.x+pt.x-drag.pt.x,W),y:clamp(drag.obj.y+pt.y-drag.pt.y,H)});
      schedule();
    });
    function endGesture(e){
      pointers.delete(e.pointerId);
      if(pinch&&pointers.size<2){
        if(draft.now!==pinch.state)commit(draft.now,pinch.state);
        pinch=null;
      }
      if(e.pointerId===drawing?.id){
        const {stroke}=drawing;drawing=null;
        commit({...draft.now,strokes:[...draft.now.strokes,stroke]});
      }
      if(e.pointerId===drag?.id){
        if(draft.now!==drag.state)commit(draft.now,drag.state);
        drag=null;
      }
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,endGesture));
    const onKey=e=>{
      if(G.app.hidden||G.calm||document.querySelector("dialog[open]"))return;
      if(document.activeElement?.matches('input,textarea')||root.querySelector('.at-shade')||drawing||drag||pinch)return;
      const mod=e.ctrlKey||e.metaKey;
      if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();history(e.shiftKey?'redo':'undo');return}
      if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();history('redo');return}
      const sel=current();
      if(!sel)return;
      if(e.key==='Delete'||e.key==='Backspace'){
        e.preventDefault();
        commit({...draft.now,objects:draft.now.objects.filter(obj=>obj!==sel)});
      }else if(e.key.startsWith('Arrow')){
        e.preventDefault();
        const step=e.shiftKey?24:8;
        const dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0;
        const dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;
        commit(modify({x:clamp(sel.x+dx,W),y:clamp(sel.y+dy,H)}));
      }
    };
    document.addEventListener('keydown',onKey);
    const question=(label,yes,fn)=>{
      const box=dialog(root,`<h3>${label}</h3><div class="at-row"><button class="btn soft" data-dismiss>继续创作</button><button class="btn" ${cmd('yes')}>${yes}</button></div>`);
      ready(box,'[data-a="yes"]',()=>{box.remove();fn()});
    };
    const clearDialog=()=>{
      const hasStrokes=draft.now.strokes.length>0,hasObjects=draft.now.objects.length>0;
      if(!hasStrokes&&!hasObjects)return G.toast('画纸已经是干净的啦');
      if(hasStrokes&&hasObjects){
        const box=dialog(root,`<h3>想怎么整理画纸？</h3>
          <div class="stack" style="width:100%">
            <button class="btn soft" ${cmd('inkOnly')}>只擦掉画笔痕迹</button>
            <button class="btn" ${cmd('all')}>换一张空白画纸</button>
            <button class="btn plain" data-dismiss>继续创作</button>
          </div>`);
        listen(box,{
          inkOnly:()=>{box.remove();commit({...draft.now,strokes:[]})},
          all:()=>{box.remove();commit({...draft.now,objects:[],strokes:[]})}
        });
        return;
      }
      question('要换一张空白画纸吗？','换张画纸',()=>commit({...draft.now,objects:[],strokes:[]}));
    };
    const textDialog=editing=>{
      const obj=editing?current():null;
      if(obj)draft.ink=obj.color;
      const box=dialog(root,`<h3>${editing?'编辑文字':'写在纸上'}</h3>
        <textarea maxlength="88" rows="3" class="at-field at-rule" aria-label="文字内容" placeholder="写下一行字……">${esc(obj?.text)}</textarea>
        ${palette(inks,draft.ink,'ink')}
        <div class="at-row"><button class="btn soft" data-dismiss>取消</button><button class="btn" ${cmd('apply')}>放上画纸</button></div>`);
      const field=box.querySelector('textarea');field.focus();
      const custom=box.querySelector('input[type=color]');
      if(custom)custom.onchange=()=>{draft.ink=custom.value;box.querySelectorAll('[data-a="ink"]').forEach(b=>b.setAttribute('aria-pressed','false'))};
      listen(box,{
        ink:v=>{draft.ink=v;box.querySelectorAll('[data-a="ink"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))},
        apply:()=>{if(!field.value.trim())return field.focus();addText(field.value,editing);box.remove()}
      });
    };
    function finish(){
      if(loading)return G.toast('正在晾干画纸，请稍等');
      if(!draft.now.objects.length&&!draft.now.strokes.some(s=>!s.erase))return G.toast('画一笔，或放一张贴纸吧');
      const box=dialog(root,`<h3>给作品一个名字</h3>
        <input class="at-field" maxlength="36" placeholder="${dateText(today())}的画" aria-label="作品名称" value="${esc(draft.title)}">
        ${moodPicker(draft.mood)}
        <div class="at-row"><button class="btn soft" data-dismiss>再画一会</button><button class="btn" ${cmd('save')}>${original?'保存改动':'收进相册'}</button></div>`);
      const field=box.querySelector('input');field.oninput=()=>draft.title=field.value;
      listen(box,{
        mood:v=>toggleMood(box,draft,v),
        save:(_,el)=>{
          el.disabled=true;
          try{
            repaint(false);
            let image=canvas.toDataURL('image/webp',.88);
            if(!image.startsWith('data:image/webp'))image=canvas.toDataURL('image/png');
            if(!image.startsWith('data:image/'))throw Error('img');
            const createdAt=original?.createdAt||today();
            const item={
              id:original?.id||identifier(),type:'art',title:draft.title.trim()||dateText(createdAt)+'的画',
              image,mood:draft.mood,createdAt,design:packPaper(draft.now)
            };
            saveEntry(item,original);
          }catch{el.disabled=false;G.toast('没能收好这张画，稍后再试试');schedule()}
        }
      });
    }
    const actions={
      exit:()=>draft.undo.length?question('离开后，未保存的改动会丢失。','离开画室',()=>G.back()):G.back(),
      hint:(_,el)=>el.remove(),
      undo:()=>history('undo'),redo:()=>history('redo'),finish,
      tool:v=>{draft.tool=v;redraw()},
      ink:v=>{draft.ink=v;updateControls()},
      size:v=>{draft[draft.tool==='erase'?'rubber':'size']=Number(v);updateControls()},
      shelf:v=>{draft.shelf=Number(v);updateControls()},
      sticker:v=>addImage(G.asset(v),draft.shelf===3?445:345),
      tape:v=>add({tape:v,w:420,h:87,angle:-.1}),
      stamp:v=>{const st=stampMeta[v];if(st)add({stamp:v,stampDate:dotDate(original?.createdAt||today()),w:st.w,h:st.h,angle:(v==='postmark'||v==='wax')?-.12:0})},
      newText:()=>textDialog(false),editText:()=>textDialog(true),
      base:color=>commit({...draft.now,paper:color}),template:v=>commit({...draft.now,template:v}),
      import:()=>filePicker(root,false,img=>addImage(img,875)),
      capture:()=>filePicker(root,true,img=>addImage(img,875)),
      image:id=>{const a=findArt(id);if(a?.image)addImage(a.image,875)},
      clear:clearDialog,
      scale:v=>{
        const obj=current(),f=Number(v);
        if(!obj||!f||obj.w*f>W*2||obj.h*f>H*2||Math.max(obj.w,obj.h)*f<84)return;
        commit(modify({w:obj.w*f,h:obj.h*f,size:obj.size?obj.size*f:undefined}));
      },
      rotate:()=>{if(current())commit(modify({angle:current().angle+Math.PI/12}))},
      front:()=>{if(current())commit({...draft.now,objects:[...draft.now.objects.filter(o=>o!==current()),current()]})},
      duplicate:()=>{
        if(!current())return;const {id,...props}=current();
        add({...props,x:clamp(props.x+70,W-50),y:clamp(props.y+70,H-50)});
      },
      trash:()=>commit({...draft.now,objects:draft.now.objects.filter(obj=>obj!==current())})
    };
    const detach=listen(root,Object.fromEntries(Object.entries(actions).map(([key,fn])=>[key,(v,el,e)=>{
      if(!el.closest('.at-shade')&&!drawing&&!drag&&!pinch)fn(v,el,e);
    }])));
    redraw();
    if(!draft.opened){
      draft.opened=true;
      if(original?.design){
        root.inert=true;
        unpackPaper(original.design).then(state=>{
          if(!alive)return;
          draft.now=state;
          draft.tool=state.objects.length?'move':'pen';
          root.inert=false;redraw();
        }).catch(()=>{
          if(!alive)return;
          root.inert=false;
          G.back();G.toast('没能还原图层，可以选择另画一张。');
        });
      }
      else if(p.image)addImage(p.image,1038);
      else if(p.asset)addImage(G.asset(p.asset));
    }
    return ()=>{
      alive=false;cancelAnimationFrame(frame);detach();
      document.removeEventListener('keydown',onKey);
      inkLayer.width=inkLayer.height=activeLayer.width=activeLayer.height=canvas.width=canvas.height=1;
    };
  }
  document.addEventListener('keydown',event=>{
    if(G.app.hidden||G.calm||document.querySelector('dialog[open]')||event.key!=='Escape'||document.activeElement?.matches('input,textarea'))return;
    const popup=document.querySelector('#pages .at-shade');
    const exit=document.querySelector('#pages .at-head [data-a="exit"]');
    if(!popup&&!exit)return;
    event.stopImmediatePropagation();event.preventDefault();
    if(popup)popup.remove();else exit.click();
  },true);
  G.register({widgets,studio,album,stories:storyArchive,museum,calendar,moment,story,detail});
})();
