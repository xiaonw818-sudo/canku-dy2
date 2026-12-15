(() => {
  'use strict';
  const $ = (q,root=document)=>root.querySelector(q);
  const $$ = (q,root=document)=>[...root.querySelectorAll(q)];
  const esc = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const main=$('#main'), mast=$('#mast'), pop=$('#dialog'), notice=$('#notice'), promo=$('#promo');
  const sites=window.CATALOG, apps=window.DASHBOARDS, all=sites.concat(apps);
  const byId = id=>all.find(x=>x.id===id);
  const clipIds=new Set('yacht rally honey casebook deep matcha shoes tower winter protein burger mint plum hive scoopa pastry redtile cherry'.split(' '));
  const fileName=i=>i.id==='cherry'?'berrybell':i.id;
  const poster=i=>i.id==='sky'?'assets/plate_custom.jpg':i.id==='app4'?'assets/app4.png':'assets/'+fileName(i)+'.webp';
  const movie=i=>'assets/'+fileName(i)+'.mp4';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const icons={
    search:'<circle cx="10.5" cy="10.5" r="8.1"/><path d="m17 17 5 5"/>',
    copy:'<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M16 4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2"/>',
    heart:'<path d="M20.7 5.4a5.6 5.6 0 0 0-8 0l-.7.7-.7-.7a5.66 5.66 0 0 0-8 8l.7.7 8 7.4 8-7.4.7-.7a5.66 5.66 0 0 0 0-8Z"/>',
    crown:'<path fill="currentColor" stroke="none" d="M2 7.8 8 12l4-7 4 7 6-4.2-2.7 11H4.7z"/>',
    down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',back:'<path d="M20 12H4m7 7-7-7 7-7"/>',
    up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',close:'<path d="M6 6 18 18M18 6 6 18"/>',
    check:'<path d="m4 12 5 5L20 6"/>',menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
    download:'<path d="M3 15v4c0 1 1 2 2 2h14c1 0 2-1 2-2v-4M12 3v12m-5-5 5 5 5-5"/>',
    edit:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="16" cy="8" r="1"/>',
    expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
    spark:'<path fill="currentColor" stroke="none" d="M10 1q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9Zm9 12q.7 4.5 5 5-4.3.5-5 5-.7-4.5-5-5 4.3-.5 5-5ZM3 1Q3.5 3.5 6 4q-2.5.5-3 3Q2.5 4.5 0 4q2.5-.5 3-3"/>',
    claude:'<path stroke="#d8774f" stroke-width="2.6" d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19M8 3l8 18M3 16l18-8M3 8l18 8M8 21l8-18"/>',
    manus:'<path d="M7 9 5 6a1.4 1.4 0 0 1 2-2l4 4-2-4c-1-2 2-3 3-1l2 5c3-2 4-1 5 1l2 5-4 7-4 1-4-4-5-2c-2-1-1-4 1-3l5 1-2-3a2 2 0 0 1 3-2l3 3M2 7h1m13-7v3m4 0-2 2"/>',
    ai:'<g fill="none" stroke-width="6"><path stroke="#3188fa" d="M6 6h12l-12 12"/><path stroke="#00bc74" d="M6 6h7"/><path stroke="#ffb50f" d="M12 18h6"/><path stroke="#f74361" d="M6 18h5"/></g>'
  };
  const svg=(name,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[name]}</svg>`;
  const temp={};
  function read(key,def=null) {
    try {return JSON.parse(localStorage.getItem('lumora.'+key))??temp[key]??def} catch {return temp[key]??def}
  }
  function write(key,v) {
    temp[key]=v;
    try {localStorage.setItem('lumora.'+key,JSON.stringify(v))} catch {}
  }
  const signedIn=()=>read('demo',false);
  const vip=()=>signedIn()&&read('plus',false);
  const saved=()=>read('saved',[]);
  const routes=()=>location.hash.slice(1)||'sites';
  const homeHref='index.html';
  function go(route,replace=false) {
    if(pop.open)pop.close();
    hidePanels();
    if(routes()===route) {scrollTo(0,0);render();return}
    if(replace)location.replace('#'+route);
    else location.hash=route;
  }
  let toastTimer,returnRoute='sites',editorURL='',filterState={},detailParent='',lastScroll=0;
  let activePopup='';
  function toast(message,more='') {
    clearTimeout(toastTimer);
    notice.className=more?'gate':'';
    notice.innerHTML=more?`<strong>${esc(message)}</strong><p>${esc(more)}</p>`:svg('check',20)+esc(message);
    toastTimer=setTimeout(()=>notice.replaceChildren(),more?5700:3000);
  }
  function signIn() {
    write('demo',true);
    go(returnRoute,true);
    toast('本机演示登录成功');
  }
  async function copy(value) {
    try{await navigator.clipboard.writeText(value);return true}
    catch{
      const ta=document.createElement('textarea');
      ta.value=value;ta.style.cssText='position:fixed;left:0;bottom:0;opacity:0';ta.readOnly=true;
      const focus=document.activeElement;
      (pop.open?pop:document.body).append(ta);ta.focus();ta.select();
      let done=false;
      try{done=document.execCommand('copy')}catch{}
      ta.remove();focus?.focus({preventScroll:true});return done;
    }
  }
  window.App={go,signIn,signedIn,toast,copy,poster};
  function dialog(title,body,mode='') {
    if(pop.open)pop.close();
    pop.className=mode;
    pop.innerHTML=`<div class="modal-head"><h2 id="dialogTitle">${esc(title)}</h2><button class="icon" data-action="close" aria-label="关闭弹窗">${svg('close')}</button></div>${body}`;
    pop.setAttribute('aria-labelledby','dialogTitle');pop.showModal();
  }
  pop.addEventListener('close',()=>{if(!pop.open)pop.replaceChildren()});
  pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}});
  const navItems=[['sites','网站'],['dashboards','仪表盘'],['mcp','MCP','返回顶部'],['backgrounds','背景','返回顶部'],['studio','工作室','新的'],['contact','联系我们']];
  const navLink=([path,title,tag])=>`<a class="top-link ${routes().split('/')[0]===path?'active':''}" href="#${path}">${title}${tag?`<small>${tag}</small>`:''}</a>`;
  function header(route) {
    const showSwitch=['sites','dashboards','favorites','history','design','backgrounds'].includes(route);
    const sections=navItems.slice(2);
    const signed=signedIn();
    mast.innerHTML=`<div class="mast-inner">
      <a class="logo-link" href="${homeHref}" aria-label="设计超能力，返回卡通首页"><img src="assets/power-mark.svg" alt=""><span>设计超能力</span></a>
      ${showSwitch?`<nav class="nav-switch" aria-label="作品分区">${navItems.slice(0,2).map(navLink).join('')}</nav>`:''}
      <nav class="nav-main" aria-label="网站导航">${sections.map(navLink).join('')}</nav>
      <div class="nav-actions">
        <a class="home-return" href="${homeHref}" aria-label="返回首页" title="返回首页">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.2a2 2 0 0 1 .75-1.56l6.5-5.2a2 2 0 0 1 2.5 0l6.5 5.2a2 2 0 0 1 .75 1.56V19a2 2 0 0 1-2 2H15v-6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6H5.5a2 2 0 0 1-2-2Z"/></svg>
          <span>返回首页</span>
        </a>
        <button class="icon" data-action="search" aria-label="搜索">${svg('search',24)}</button>
        ${signed?`<a class="btn dark plus-top" href="#unlimited">${vip()?'无限体验':'畅享无限'}</a><button class="avatar" aria-expanded="false" aria-controls="accountPanel" data-panel="accountPanel" aria-label="账户菜单">16</button>`:
        `<a class="btn dark" href="#auth">注册</a>`}
        <button class="icon mobile-toggle" aria-label="展开导航" data-panel="mobilePanel" aria-controls="mobilePanel" aria-expanded="false">${svg('menu',25)}</button>
      </div>
      <nav class="nav-panel" id="mobilePanel" hidden>${navItems.map(([k,l])=>`<a href="#${k}">${l}</a>`).join('')}<a href="#unlimited">畅享无限</a><a href="${homeHref}">返回卡通首页</a></nav>
      <nav class="nav-panel" id="accountPanel" hidden><p>本机演示账户</p><a href="#favorites">我的收藏</a><a href="#history">复制记录</a><a href="#unlimited">我的方案</a><hr><a href="${homeHref}">返回首页</a><button data-action="logout">退出登录</button></nav>
    </div>`;
    const onDetail=route==='design';
    if (onDetail) $('.nav-switch a:nth-child('+(apps.includes(byId(routes().split('/')[1]))?2:1)+')')?.classList.add('active');
    $('#foot').innerHTML=`<span>Lumora · 本地交互演示　设计参考 MotionSites</span><nav><a href="${homeHref}">返回首页</a><a href="#sites">作品库</a><a href="#contact">联系我们</a></nav>`;
    promo.hidden=read('dismissed',false)||['auth','signup','forgot','studio','unlimited'].includes(route);
    if(!promo.hidden) updatePromo();
  }
  let ends=read('offerEnd');
  if(!ends){ends=Date.now()+86400000;write('offerEnd',ends)}
  function updatePromo(){
    if(promo.hidden)return;
    if(!promo.childElementCount)promo.innerHTML=`<div class="timer"><b>优惠截止于</b><span></span></div><a href="#unlimited" class="promo-text"><b>黑色星期五五折优惠</b> 终身使用权。所有设计 · 所有背景</a><div class="promo-controls"><a class="btn" href="#unlimited">立享 五折 优惠 →</a><button class="icon" data-action="dismiss" aria-label="关闭优惠栏">${svg('close',18)}</button></div>`;
    const n=Math.max(0,Math.floor((ends-Date.now())/1000));
    if(n===0){promo.hidden=true;return}
    $('.timer span').textContent=`${Math.floor(n/3600)}小时 ${String(Math.floor(n/60)%60).padStart(2,'0')}分 ${String(n%60).padStart(2,'0')}秒`;
  }
  setInterval(updatePromo,1000);
  function hidePanels() {
    if(!activePopup)return;
    const panel=document.getElementById(activePopup);
    if(panel)panel.hidden=true;
    $('[data-panel="'+activePopup+'"]')?.setAttribute('aria-expanded','false');
    activePopup='';
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target:v} of entries) {
      if(isIntersecting && !motion.matches && v.isConnected){
        if(!v.getAttribute('src'))v.src=v.dataset.movie;
        v.play().catch(()=>{});
      } else v.pause();
    }
  },{threshold:.06});
  function startVideos(root=main){
    $$('video[data-movie]',root).forEach(v=>{
      v.muted=true;
      v.onplaying=()=>v.classList.add('loaded');
      v.onerror=()=>v.classList.remove('loaded');
      observer.observe(v);
    });
  }
  motion.addEventListener('change',()=>{observer.disconnect();startVideos();if(pop.open)startVideos(pop)});
  function visual(i,eager=false) {
    return `<img class="cover" src="${poster(i)}" alt="${esc(i.title)}" decoding="async" loading="${eager?'eager':'lazy'}">${clipIds.has(i.id)?`<video class="cover" muted loop playsinline disablepictureinpicture preload="none" data-movie="${movie(i)}" aria-hidden="true"></video>`:''}`;
  }
  const like=i=>`<button type="button" class="like" aria-label="收藏${esc(i.title)}" aria-pressed="${saved().includes(i.id)}" data-like="${i.id}"><span>${i.likes+Number(saved().includes(i.id))}</span>${svg('heart',24)}</button>`;
  function card(i,k) {
    const gate=i.pro&&!vip(),title=esc(i.title);
    return `<article class="card">
      <a href="#design/${i.id}" class="media" aria-label="预览${title}">${visual(i,k<6)}</a>
      ${like(i)}
      <div class="card-meta"><h3><a href="#design/${i.id}">${title}</a></h3><small>${esc(i.category)}</small>
      <button class="card-action" data-copy="${i.id}" title="${gate?'查看高级方案':'复制提示词'}" aria-label="${gate?'解锁':'复制'}${title}提示词">${svg(gate?'crown':'copy',23)}</button></div>
    </article>`;
  }
  const grid=items=>`<div class="results">${items.length?items.map(card).join(''):`<div class="empty"><h2>这里还没有作品</h2><p>试试其他分类，或返回作品库查看全部设计。</p><button class="btn" data-action="reset">查看全部</button></div>`}</div>`;
  const groups={
    '全部':[], '房地产':['房地产'],'食品和饮料':['食品和饮料'],'作品集':['作品集'],'3D 和交互式':['3D 和交互式','游戏'],'商店和时尚':['商店和时尚','电子商务','珠宝'],'汽车和工业':['汽车'],'代理机构':['代理机构'],'建筑':['建筑'],'旅行和酒店':['酒店业'],'游戏':['游戏'],'电子商务':['电子商务']
  };
  const sorts=['精选','热门','最近的'];
  const choices=['全部价格','免费','高级'];
  const initial=()=>({category:'全部',sort:'最近的',price:'全部价格',offset:0});
  function gallery(route){
    const dash=route==='dashboards',list=dash?apps:sites;
    const f=filterState[route]??=initial();
    const cats=dash?['全部',...new Set(apps.map(i=>i.category))]:Object.keys(groups);
    const pill=(name,key)=>`<button class="cat ${f[key]===name?'active':''}" data-filter="${key}" data-value="${esc(name)}" aria-pressed="${f[key]===name}">${esc(name)}</button>`;
    main.innerHTML=`<div class="container">
      <div class="lead ${dash?'':'power-lead'}">
        ${dash?`<span class="eyetag">每日新鲜滴落</span>
        <h1><span>发现你的人工智能</span><span>仪表盘<b class="aura" data-copy="灵感">灵感</b></span></h1>
        <p>别再从零开始猜测提示语了。使用我们提供的复制粘贴式设计，<br>几分钟即可创建获奖级别的仪表盘。</p>`:
        `<span class="power-label">网站设计灵感库</span>
        <h1 class="power-title"><span class="power-intro">站在顶级设计师的肩膀</span><span class="power-punch">拥有自己的<em>设计超能力</em></span></h1>
        <p>选一个喜欢的设计，复制提示词，做出自己的网页。</p>`}
        <a href="#unlimited" class="btn cta">畅享无限 ${svg('arrow',23)}</a>
      </div>
      <div class="filters">
        <div class="tabs" role="group" aria-label="排序">${sorts.map(s=>pill(s,'sort')).join('')}</div>
        <div class="cat-wrap"><nav class="cat-rail" aria-label="分类">${cats.map(s=>pill(s,'category')).join('')}</nav>
          <button class="icon cat-arrow prev" aria-label="向左滚动分类" data-scroll="-1" hidden>${svg('left',18)}</button><button class="icon cat-arrow next" aria-label="向右滚动分类" data-scroll="1">${svg('right',18)}</button></div>
        <div class="price-area"><button class="price" data-panel="pricingPanel" aria-controls="pricingPanel" aria-expanded="false"><span>${f.price==='全部价格'?'定价':f.price}</span>${svg('down',15)}</button><div class="nav-panel" id="pricingPanel" hidden>
        ${choices.map(p=>`<button data-filter="price" data-value="${p}" aria-pressed="${f.price===p}">${p}</button>`).join('')}</div></div>
      </div>
      <section id="tiles" aria-label="设计作品"></section>
    </div>`;
    const rail=$('.cat-rail');
    rail.scrollLeft=f.offset;
    rail.onscroll=()=>{f.offset=rail.scrollLeft;checkRail()};
    checkRail();paintGrid(route);
  }
  function checkRail(){
    const rail=$('.cat-rail');
    if(!rail)return;
    $('.prev').hidden=rail.scrollLeft<2;
    $('.next').hidden=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
  }
  window.addEventListener('resize',checkRail);
  function paintGrid(route) {
    const dash=route==='dashboards', f=filterState[route];
    let list=(dash?apps:sites).filter(i=>(f.price==='全部价格'||(f.price==='高级')===i.pro)&&(f.category==='全部'||(dash?i.category===f.category:groups[f.category].includes(i.category))));
    if(f.sort==='热门')list.sort((a,b)=>b.likes-a.likes);
    if(f.sort==='精选')list.sort((a,b)=>Number(b.id==='honey')-Number(a.id==='honey')||((b.likes*13)%29)-((a.likes*13)%29));
    $$('[data-filter]').forEach(el=>{
      const on=f[el.dataset.filter]===el.dataset.value;
      el.setAttribute('aria-pressed',String(on));
      el.classList.toggle('active',on);
    });
    $('.price span').textContent=f.price==='全部价格'?'定价':f.price;
    observer.disconnect();$('#tiles').innerHTML=grid(list);startVideos();
  }

  const hintList='plum hive protein mint burger scoopa pastry redtile cherry'.split(' ');
  const related=i=>{
    const group=apps.includes(i)?apps:sites;
    const top=i.id==='honey'?hintList.map(byId):[];
    return [...new Set([...top,...group.filter(x=>x.category===i.category),...group])].filter(x=>x!==i).slice(0,18);
  };
  function detail(i) {
    const paid=i.pro&&!vip();
    const tools=[['code','download','代码','1 个免费'],['claude','claude','克劳德',''],['manus','manus','手稿','广告'],['ai','ai','AI工作室','广告']];
    main.innerHTML=`<section class="container">
      <div class="detail">
        <div class="detail-preview">${visual(i,true)}
          <button class="open-big" data-action="zoom" aria-label="放大预览${esc(i.title)}"></button>
          <button class="round-back" data-action="back" aria-label="返回作品列表">${svg('back',24)}</button>
          ${signedIn()?like(i):''}
          <button class="expand" data-action="zoom" aria-label="全屏查看">${svg('expand',19)}</button>
        </div>
        <div class="detail-copy">
          <h1>${esc(i.title)}</h1><p class="category">${esc(i.category)}</p>
          ${signedIn()?`<p class="description">${esc(i.desc)}</p>`:''}
          <button class="btn copy-btn" data-copy="${i.id}">${svg(paid?'crown':'copy',21)}${paid?'解锁提示词':'复制提示'}</button>
          <div class="tool-row">${tools.map(([act,image,name,tip])=>`<button class="tool-btn ${act}" data-action="${act}" aria-label="${act==='code'?'下载 HTML 代码':name}">${svg(image,20)}${tip?`<i>${tip}</i>`:''}<span>${name}</span></button>`).join('')}</div>
          <form class="editor-bar" id="editor" autocomplete="off">
            <strong>${svg('spark',22)}使用 AI 编辑</strong><input aria-label="参考网站链接" placeholder="粘贴您的网站链接" name="link" type="text" maxlength="800">
            <button class="icon" type="submit" aria-label="在工作室编辑">${svg('up',20)}</button>
          </form>
        </div>
      </div>
      <section aria-label="相似作品">${grid(related(i))}</section>
    </section>`;
    $('#editor').onsubmit=e=>{
      e.preventDefault();editorURL=e.currentTarget.elements.link.value.trim();
      go('studio/'+i.id);
    };
    startVideos();
  }
  function offerEdit(i,mode='edit') {
    const box=$('.detail-preview');
    if(!box)return;
    $('.edit-fly',box)?.remove();
    const isEdit=mode==='edit';
    box.insertAdjacentHTML('beforeend',`<div class="edit-fly">
      <button class="icon exit" data-action="restore" aria-label="关闭编辑建议">${svg('close')}</button>
      <div class="fly-inner">
        <div class="segment"><button data-mode="remix" class="${isEdit?'':'active'}">${svg('spark',14)}AI 混搭</button><button data-mode="edit" class="${isEdit?'active':''}">${svg('edit',14)}编辑</button></div>
        <div class="fly-content"><img src="${poster(i)}" alt="${esc(i.title)}">
          <h3>${isEdit?'编辑设计':'灵感混搭'}</h3><p>${isEdit?'自定义设计配色、标题和内容。':'将此作品与另一种设计风格合并成提示词。'}</p>
          <div class="fly-choices"><button class="btn" data-action="${isEdit?'edit':'remix'}">${isEdit?'在工作室中试用':'选择搭配作品'} →</button><button data-action="read" class="read">查看提示词</button></div>
        </div>
      </div>
    </div>`);
    const v=$('video',box);if(v)v.pause();
  }
  function promptDialog(title,text) {
    dialog(title,`<textarea class="text-area" aria-label="完整提示词" spellcheck="false">${esc(text)}</textarea><div class="dialog-actions"><button class="btn dark" data-action="select-all">全选</button><button class="btn" data-action="copy-text">${svg('copy',19)}复制提示词</button></div>`);
  }
  function remix(i) {
    const pool=all.filter(x=>x!==i&&(!x.pro||vip()));
    dialog('选择搭配作品',`<p class="dialog-body">保留「${esc(i.title)}」的内容，借用以下作品的视觉风格。</p><div class="search-list">${pool.map(x=>`<a href="#design/${x.id}" data-remix="${x.id}"><img src="${poster(x)}" alt=""><span>${esc(x.title)}<small>${esc(x.category)}</small></span></a>`).join('')}</div>`);
  }
  function openSearch() {
    dialog('搜索作品',`<input class="search-field" type="search" aria-label="搜索作品" placeholder="搜索网站、仪表盘或分类" autocomplete="off"><div class="search-list"></div>`);
    const input=$('.search-field',pop), list=$('.search-list',pop);
    function update(){
      const query=input.value.trim().toLowerCase();
      const matches=all.filter(i=>[i.title,i.en,i.desc,i.category].join(' ').toLowerCase().includes(query));
      list.innerHTML=matches.length?matches.map(i=>`<a href="#design/${i.id}"><img loading="lazy" src="${poster(i)}" alt=""><span>${esc(i.title)}<small>${esc(i.en)} · ${esc(i.category)}</small></span></a>`).join(''):'<p class="empty muted">未找到匹配的作品，请尝试其他关键词。</p>';
      list.scrollTop=0;
    }
    input.oninput=update;
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('a',list)?.click()};
    update();input.focus();
  }
  let unlockReturn='sites';
  function unlock(i) {
    unlockReturn=routes();
    dialog('解锁高级作品',`<div class="dialog-body">「${esc(i.title)}」属于高级作品。切换到本机无限体验方案后，可以复制为此案例编写的中文提示词。这里不会产生扣款。</div><div class="dialog-actions"><button class="btn dark" data-action="close">继续浏览</button><a class="btn" href="#unlimited">查看方案 →</a></div>`);
  }
  function pricing() {
    main.innerHTML=`<section class="info-page">
      <h1>解锁更多<b class="aura" data-copy="创意">创意</b></h1>
      <p>本机方案体验。优惠和会员状态用于展示页面效果，无需付款。</p>
      <div class="plans">
        <article><h2>免费版</h2><ul><li>浏览网站和仪表盘设计</li><li>复制免费作品的中文提示词</li><li>收藏作品并导出展示页</li></ul><button class="btn dark" data-action="free">使用免费版</button></article>
        <article class="premium"><h2>畅享无限</h2><ul><li>查看全部高级案例</li><li>复制本机全部设计提示词</li><li>在工作室混搭设计与调整配色</li></ul><button class="btn" data-action="plus">${vip()?'已开启 · 返回作品':'开启无限体验 →'}</button></article>
      </div><a class="muted" href="#sites">返回作品库</a></section>`;
  }
  function collection(route) {
    let items,title,blurb;
    if(route==='favorites') {
      items=saved().map(byId).filter(Boolean);title='我的收藏';blurb='点按爱心，随时收藏喜欢的设计。';
    } else if(route==='history') {
      items=read('copies',[]).map(byId).filter(Boolean);title='复制记录';blurb='最近复制的作品保存在当前浏览器中。';
    } else {
      items=sites.filter(i=>clipIds.has(i.id));title='动态背景';blurb='选择画面，预览对应作品的动态效果。';
    }
    main.innerHTML=`<section class="container"><div class="grid-heading"><div><h1>${title}</h1><p>${blurb}</p></div><a href="#sites" class="btn dark">作品库</a></div>${grid(items)}</section>`;
    startVideos();
  }
  function mcpPage(){
    main.innerHTML=`<section class="info-page"><h1>MotionSites <b class="aura" data-copy="MCP">MCP</b></h1>
      <p>将设计参考带进你的编程工具。浏览作品、预览交互，再把选好的设计提示词复制到自己的项目中。</p>
      <div class="plans"><article><h2>使用本地作品库</h2><ul><li>按行业或关键词寻找参考</li><li>查看动态预览与设计说明</li><li>复制提示词或导出展示页</li></ul><a class="btn dark" href="#sites">浏览设计 →</a></article>
      <article class="premium"><h2>连接 MCP</h2><ul><li>前往官方连接页面查看设置</li><li>选择支持 MCP 的客户端</li><li>自行管理连接和授权</li></ul><a class="btn" href="https://motionsites.ai/mcp" target="_blank" rel="noopener noreferrer">打开官方说明 ↗</a></article></div>
      <p>当前为本机演示。此页面不会自动连接外部服务。</p></section>`;
  }
  function login(message,more) {
    returnRoute=routes();
    go('auth');
    if(message)toast(message,more);
  }
  function toolTransfer(name,i) {
    if(i.pro&&!vip())return unlock(i);
    const links={claude:['Claude','https://claude.ai/'],manus:['Manus','https://manus.im/'],ai:['Google AI Studio','https://aistudio.google.com/']};
    const [label,url]=links[name];
    dialog('使用 '+label,`<div class="dialog-body">请先复制「${esc(i.title)}」的提示词，再自行粘贴到 ${label}。本页不会发送任何内容。</div><div class="dialog-actions"><button class="btn dark" data-copy="${i.id}">${svg('copy',19)}复制提示词</button><a class="btn" href="${url}" target="_blank" rel="noreferrer">打开 ${label} ↗</a></div>`);
  }
  async function copyWork(i,btn) {
    if(i.pro&&!vip())return unlock(i);
    const ok=await copy(i.prompt);
    if(!ok)return promptDialog('请手动复制提示词',i.prompt);
    write('copies',[i.id,...read('copies',[]).filter(id=>id!==i.id)]);
    if(!btn.isConnected)return;
    const large=btn.classList.contains('copy-btn');
    if(!btn.dataset.orig)btn.dataset.orig=btn.innerHTML;
    btn.innerHTML=svg('check',21)+(large||pop.contains(btn)?'已复制':'');
    btn.classList.add('copied');
    if(large)offerEdit(i);
    if(btn.classList.contains('card-action'))toast('已复制「'+i.title+'」的提示词');
    clearTimeout(btn.revert);
    btn.revert=setTimeout(()=>{btn.innerHTML=btn.dataset.orig;btn.classList.remove('copied')},2400);
  }
  function likeWork(i) {
    if(!signedIn())return login('登录后即可收藏','使用本机演示账户登录后，将返回当前页面。');
    const before=saved(),added=!before.includes(i.id);
    write('saved',added?[i.id,...before]:before.filter(x=>x!==i.id));
    if(routes()==='favorites')render();
    else $$('[data-like="'+i.id+'"]').forEach(b=>{b.setAttribute('aria-pressed',String(added));$('span',b).textContent=i.likes+Number(added)});
    toast(added?'已添加至我的收藏':'已取消收藏');
  }
  document.addEventListener('click',async event=>{
    const el=event.target.closest('button,a');
    if(!el){hidePanels();return}
    const data=el.dataset, route=routes().split('/')[0],item=byId(routes().split('/')[1]);
    if(data.panel) {
      const show=activePopup!==data.panel;
      hidePanels();
      if(show){activePopup=data.panel;document.getElementById(activePopup).hidden=false;el.setAttribute('aria-expanded','true')}
      return;
    }
    hidePanels();
    if(data.remix) {
      event.preventDefault();
      const other=byId(data.remix);
      return promptDialog('混搭提示词',`请保留「${item.title}」的内容、用户操作与信息层级，改用「${other.title}」的字体、色彩和构图。不要混用两个品牌的文案。\n\n主体设计\n${item.prompt}\n\n视觉参考\n${other.prompt}`);
    }
    if(el.matches('a[href^="#"]')){
      const next=el.getAttribute('href').slice(1);
      if(pop.open)pop.close();
      if(next==='auth'&&!['auth','signup','forgot'].includes(route))returnRoute=routes();
      if(next==='unlimited'&&route!=='unlimited')unlockReturn=routes();
      if(next.startsWith('design/')&&route!=='design'){detailParent=routes();lastScroll=window.scrollY}
      if(next===routes()){event.preventDefault();scrollTo(0,0)}
      return;
    }
    if(data.filter) {
      filterState[route][data.filter]=data.value;
      if(data.filter==='category')el.scrollIntoView({block:'nearest',inline:'center'});
      return paintGrid(route);
    }
    if(data.scroll)return $('.cat-rail').scrollBy({left:Number(data.scroll)*$('.cat-rail').clientWidth*.75,behavior:'smooth'});
    if(data.copy)return copyWork(byId(data.copy),el);
    if(data.like)return likeWork(byId(data.like));
    if(data.mode)return offerEdit(item,data.mode);
    switch(data.action){
      case 'search':openSearch();break;
      case 'close':pop.close();break;
      case 'logout':write('demo',false);write('plus',false);go('sites');toast('已退出登录');break;
      case 'dismiss':write('dismissed',true);promo.hidden=true;break;
      case 'back':go(detailParent||(apps.includes(item)?'dashboards':'sites'));break;
      case 'reset':filterState[route]=initial();go(route==='dashboards'?route:'sites');break;
      case 'zoom':dialog(item.title,`<div class="large-art">${visual(item,true)}</div>`,'zoom');startVideos(pop);break;
      case 'code':
        if(!signedIn())return login('注册即可下载代码','免费账户每天可以下载一个免费设计的代码。');
        if(item.pro&&!vip())return unlock(item);
        {
          const day=new Date().toLocaleDateString('sv-SE'),key='download-'+day;
          if(!vip()&&read(key)&&read(key)!==item.id)return unlock(item);
          if(await window.downloadDesign(item))write(key,item.id);
        }
        break;
      case 'claude':case 'ai':case 'manus':toolTransfer(data.action,item);break;
      case 'restore':$('.edit-fly')?.remove();startVideos($('.detail-preview'));break;
      case 'read':promptDialog(item.title+' · 设计提示词',item.prompt);break;
      case 'edit':$('#editor').requestSubmit();break;
      case 'remix':remix(item);break;
      case 'plus':
        if(!signedIn())return login('开启无限体验','先登录演示账户，然后在方案页确认开启。');
        write('plus',true);go(unlockReturn==='unlimited'?'sites':unlockReturn);toast('已开启本机无限体验');break;
      case 'free':write('plus',false);go('sites');break;
      case 'select-all':$('.text-area',pop).select();break;
      case 'copy-text':
        if(await copy($('.text-area',pop).value)){pop.close();toast('已复制提示词')}
        else{$('.text-area',pop).select();el.textContent='请按 Ctrl+C'}
        break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&activePopup){const btn=$('[data-panel="'+activePopup+'"]');hidePanels();btn?.focus()}
    if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)&&!pop.open){e.preventDefault();openSearch()}
  });
  let oldRoute='';
  function render(){
    const [route,id]=routes().split('/');
    const last=oldRoute;
    oldRoute=route;observer.disconnect();hidePanels();
    if(pop.open)pop.close();
    header(route);
    scrollTo(0,0);
    if(route==='sites'||route==='dashboards'){
      gallery(route);
    }else if(route==='design'&&byId(id))detail(byId(id));
    else if(['auth','signup','forgot','contact'].includes(route))window.formPage(route,main);
    else if(route==='studio'){window.studioPage(main,byId(id)||byId('honey'),id?editorURL:'');editorURL=''}
    else if(route==='unlimited')pricing();
    else if(['favorites','history','backgrounds'].includes(route))collection(route);
    else if(route==='mcp')mcpPage();
    else return go('sites',true);
    document.title=(route==='sites'?'网站作品库':$('#main h1')?.textContent||'网站工作室')+' · 设计超能力';
    if(last==='design'&&route===detailParent)scrollTo(0,lastScroll);
  }
  history.scrollRestoration='manual';
  window.addEventListener('hashchange',render);
  render();
})();
