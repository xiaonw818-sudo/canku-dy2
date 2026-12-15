(() => {
  'use strict';

  const colors = {
    yacht:'#90bafe', rally:'#ff9c68', honey:'#ffae55', casebook:'#ffc58a', deep:'#86c9e7',
    matcha:'#b5c97b', shoes:'#f79860', tower:'#94b0ef', winter:'#c6e1ff', protein:'#dea3ee',
    burger:'#ffc665', mint:'#ffadbc', plum:'#e5b9d5', hive:'#efb65e', scoopa:'#ff8494',
    pastry:'#ffc084', redtile:'#ff847b', cherry:'#f6bcdf', sky:'#9fcdff', novu:'#e39565',
    citrus:'#ffd150', lens:'#c9b5fc', form:'#c7efa1', atelier:'#d6bc9c'
  };
  const palette = ['#ff9066','#ffe485','#abd983','#88dcca','#82b5ff','#bca5ff','#ffaac5'];
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const defaults = item => ({title:item.title, desc:item.desc, tint:colors[item.id] || '#c5c9fb', size:82});
  const notice = message => window.App.toast(message);
  const validData = /^data:image\/(?:webp|jpeg|png|gif|avif);base64,[\w+/=]+$/i;
  function posterSource(item) {
    const path = window.App.poster(item);
    if (!path || validData.test(path)) return path || '';
    const url = new URL(path, document.baseURI);
    if (url.protocol !== location.protocol || url.origin !== location.origin ||
        !['file:', 'http:', 'https:'].includes(url.protocol)) return '';
    return url.href;
  }
  function ink(hex) {
    const [r,g,b] = hex.slice(1).match(/../g).map(x => {
      const value = parseInt(x,16) / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055)/1.055)**2.4;
    });
    return .2126*r + .7152*g + .0722*b > .18 ? '#111' : '#fff';
  }
  function newPrompt(item, state, reference) {
    return [
      '按以下设置调整网页，保留原有构图、核心交互和移动端适配。标题、介绍、主题色、字号以本段为准。',
      '主标题用「' + state.title + '」，桌面字号 ' + state.size + 'px，手机端随宽度缩小，避免裁字。',
      '介绍文案用「' + state.desc + '」。',
      '强调色为 ' + state.tint.toUpperCase() + '，用于关键操作和导航选中态，保证文字对比度。',
      reference ? '参考网址（仅作文字备注） ' + reference : '',
      '\n原始设计说明\n' + item.prompt
    ].filter(Boolean).join('\n');
  }

  // 工作室预览和下载文件共用同一套 HTML、CSS 与交互。
  const pageCSS = `
    :root{color-scheme:dark;--tint:#ffae55;--ink:#101010;--size:82px}
    *{box-sizing:border-box}
    body{margin:0;background:#111110;color:#f8f7f3;font:16px/1.6 Arial,"Microsoft YaHei",sans-serif}
    button,a{font:inherit;cursor:pointer;color:inherit;text-decoration:none}
    button{padding:0;border:0;background:none}
    :focus-visible{outline:3px solid var(--tint);outline-offset:5px}
    .page{width:min(1440px,92%);margin:auto}
    header,nav,.brand,.actions,footer{display:flex;align-items:center}
    header,footer{justify-content:space-between;gap:24px}
    header{padding:28px 0;border-bottom:1px solid #ffffff25}
    .brand{gap:12px;font-size:21px;line-height:1.15;letter-spacing:-.035em;font-weight:700;overflow-wrap:anywhere}
    .brand i{background:var(--tint);width:18px;height:18px;border-radius:50%;flex:none}
    nav{gap:30px;font-size:15px;white-space:nowrap;color:#ccc}
    nav a:hover,footer a:hover{color:var(--tint)}
    main{display:grid;grid-template-columns:minmax(0,.79fr) minmax(0,1.21fr);align-items:center;gap:5%;padding:64px 0;min-height:calc(100svh - 207px)}
    article{overflow-wrap:anywhere}
    .tag{font-size:15px;color:var(--tint);letter-spacing:.06em}
    h1{font-size:min(var(--size),8.5vw);line-height:1.08;letter-spacing:-.055em;margin:24px 0;text-wrap:balance}
    p{margin:0;color:#bdbdb9;font-size:18px;line-height:1.8;white-space:pre-wrap}
    .actions{gap:12px;margin-top:34px;flex-wrap:wrap}
    .actions button,dialog button{font-size:17px;border-radius:100px;min-height:52px;padding:10px 24px}
    .open,dialog button{color:var(--ink);background:var(--tint);font-weight:650}
    .actions button:hover{filter:brightness(1.12)}
    .like{border:1px solid #ffffff48}
    .like[aria-pressed=true]{border-color:var(--tint);color:var(--tint)}
    .art{position:relative;display:block;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:24px;background:#292827;color:var(--tint);font-size:clamp(32px,4vw,68px);line-height:1.08;letter-spacing:-.045em;overflow-wrap:anywhere;font-weight:800}
    .art::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 80% 10%,var(--tint),transparent 75%);opacity:.24}
    .art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .55s}
    .art:hover img{transform:scale(1.035)}
    footer{padding:26px 0 32px;border-top:1px solid #ffffff25;color:#aaa;font-size:14px}
    footer a{white-space:nowrap}
    dialog{padding:0;background:#111;border:0;border-radius:20px;width:min(95vw,1500px);max-width:95vw;overflow:hidden}
    dialog::backdrop{background:#000c}
    dialog img{display:block;width:100%;max-height:85svh;object-fit:contain}
    dialog button{position:absolute;right:14px;top:14px;padding:8px 20px;min-height:44px}
    @media(max-width:800px){
      .page{width:89%}header{padding:22px 0;gap:12px}.brand{font-size:16px;gap:7px}.brand i{width:12px;height:12px}
      nav{font-size:13px;gap:14px}nav a:first-child{display:none}
      main{grid-template-columns:1fr;gap:28px;min-height:0;padding:38px 0}
      h1{font-size:min(calc(var(--size)*.66),13vw);margin:16px 0;line-height:1.1}
      .tag{font-size:13px}p{font-size:16px}.actions{margin-top:24px}
      .actions button{font-size:15px;padding:8px 19px;min-height:46px}.art{border-radius:17px}
      footer{align-items:flex-start;font-size:12px;gap:14px;padding-top:20px}
    }
    @media(prefers-reduced-motion:reduce){.art img{transition:none}.art:hover img{transform:none}}
  `;
  function wirePage(doc) {
    const get = selector => doc.querySelector(selector);
    const image = get('.art img');
    const modal = get('dialog');
    const label = get('.open');
    const like = get('.like');
    const fallback = () => {
      if (image) image.hidden = true;
      get('.art').disabled = true;
      label.textContent = '查看说明 ↓';
    };
    if (!image || image.complete && !image.naturalWidth) fallback();
    else image.addEventListener('error', fallback);
    function open() {
      if (!image || image.hidden) {
        get('footer').scrollIntoView({block:'nearest'});
        return;
      }
      get('dialog img').src = image.src;
      modal.showModal();
    }
    get('.art').onclick = label.onclick = open;
    get('dialog button').onclick = () => modal.close();
    modal.onclick = event => { if (event.target === modal) modal.close(); };
    like.onclick = () => {
      const saved = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', String(saved));
      like.textContent = saved ? '♥ 已收藏' : '♡ 收藏';
    };
    doc.querySelectorAll('a[href^="#"]').forEach(link => {
      link.onclick = event => {
        event.preventDefault();
        const target = get(link.getAttribute('href'));
        target.focus({preventScroll:true});
        doc.defaultView.scrollTo({top:target.offsetTop});
      };
    });
  }
  function pageHTML(item, state, picture, exported) {
    const title = escape(state.title);
    const brand = escape(item.en || item.title);
    return `<!doctype html>
<html lang="zh-CN" style="--tint:${state.tint};--ink:${ink(state.tint)};--size:${state.size}px">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · 本机展示原型</title>
<style>${pageCSS}</style>
</head>
<body>
<div class="page">
  <header id="start" tabindex="-1">
    <a class="brand" href="#start"><i></i>${brand}</a>
    <nav aria-label="站内导航"><a href="#intro">介绍</a><a href="#gallery">画面</a><a href="#about">关于</a></nav>
  </header>
  <main>
    <article id="intro" tabindex="-1">
      <div class="tag">${escape(item.category)}</div>
      <h1>${title}</h1>
      <p>${escape(state.desc)}</p>
      <div class="actions">
        <button class="open">查看大图 ↗</button>
        <button class="like" aria-pressed="false">♡ 收藏</button>
      </div>
    </article>
    <button id="gallery" class="art" aria-label="放大作品预览"><span>${brand}</span>
      ${picture ? `<img src="${escape(picture)}" alt="${brand} 的设计预览">` : ''}
    </button>
  </main>
  <footer id="about" tabindex="-1">
    <span>本机制作的展示原型，仅供预览，不包含原站源码。</span>
    <a href="#start">回到顶部 ↑</a>
  </footer>
</div>
<dialog aria-label="作品大图"><img alt="${brand} 的设计预览"><button>关闭</button></dialog>
${exported ? `<script>(${wirePage.toString()})(document);<\/script>` : ''}
</body>
</html>`;
  }

  function asDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => validData.test(reader.result) ? resolve(reader.result) : reject(new Error('图片类型不支持'));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function readPoster(item) {
    const src = posterSource(item);
    if (validData.test(src)) return src;
    if (!src || location.protocol === 'file:') throw new Error('本地浏览器无法直接嵌入该图片');
    const response = await fetch(src, {mode:'same-origin',redirect:'error'});
    if (!response.ok) throw new Error('读取预览图失败');
    const blob = await response.blob();
    const type = src.split(/[?#]/)[0].match(/\.(webp|png|jpeg|jpg|gif|avif)$/i)?.[1]?.toLowerCase();
    const image = !blob.type.startsWith('image/') && type
      ? new Blob([blob], {type:'image/' + (type === 'jpg' ? 'jpeg' : type)}) : blob;
    return asDataURL(image);
  }

  function chooseFallback(item) {
    return new Promise(resolve => {
      const modal = document.createElement('dialog');
      modal.className = 'ls-fallback';
      modal.setAttribute('aria-label','导出图片选项');
      modal.innerHTML = `<h2>选择要嵌入的预览图</h2>
        <p>浏览器无法直接读取「${escape(item.title)}」的图片。请选择本机图片，或导出纯文字配色版。</p>
        <label>预览图<input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif"></label>
        <p class="ls-error" role="status"></p>
        <div><button type="button" data-cancel>取消</button><button type="button" data-text>导出文字版</button></div>`;
      document.body.append(modal);
      let result = null;
      modal.onclose = () => { modal.remove(); resolve(result); };
      modal.querySelector('[data-cancel]').onclick = () => modal.close();
      modal.querySelector('[data-text]').onclick = () => { result = ''; modal.close(); };
      modal.querySelector('input').onchange = async event => {
        const image = event.target.files[0];
        if (!image) return;
        try {
          result = await asDataURL(image);
          modal.close();
        } catch { modal.querySelector('.ls-error').textContent = '图片无法读取，请尝试 PNG、JPEG 或 WebP。'; }
      };
      modal.showModal();
    });
  }

  async function download(item, state) {
    let image;
    try { image = await readPoster(item); }
    catch { image = await chooseFallback(item); }
    if (image === null) return false;
    const html = pageHTML(item, state, image, true);
    const url = URL.createObjectURL(new Blob([html], {type:'text/html;charset=utf-8'}));
    const anchor = document.createElement('a');
    const file = state.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').trim().slice(0,55) || '作品';
    anchor.href = url;
    anchor.download = file + '-展示原型.html';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return true;
  }
  window.downloadDesign = item => download(item, defaults(item));

  const icons = {
    desktop:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 19h2"/>',
    save:'<path d="M12 3v13m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>',
    reset:'<path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.7 8"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>'
  };
  function icon(key) {
    return `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  }

  window.studioPage = function studioPage(root, item, link = '') {
    if (!item) return window.App.go('sites');
    const initial = defaults(item);
    root.innerHTML = `<section class="ls-studio" aria-labelledby="ls-title">
      <div class="ls-bar">
        <button class="ls-icon" data-ls-back title="返回作品详情" aria-label="返回作品详情">${icon('back')}</button>
        <h1 id="ls-title">工作室</h1>
        <span class="ls-original">${escape(item.title)}</span>
        <button class="ls-link" data-ls-sites>切换作品 ↗</button>
      </div>
      <div class="ls-layout">
        <div class="ls-stage">
          <div class="ls-device">
            <div class="ls-modes" role="group" aria-label="预览尺寸">
              <button data-device="desktop" aria-pressed="true">${icon('desktop')}桌面</button>
              <button data-device="phone" aria-pressed="false">${icon('phone')}手机</button>
            </div>
            <span class="ls-res"></span>
          </div>
          <div class="ls-board"><div class="ls-boundary">
            <iframe title="当前作品的交互预览"></iframe>
          </div></div>
          <p class="ls-caption">本机展示原型，支持页面导航、放大图片和收藏。导出文件不包含原站源码。</p>
        </div>
        <aside class="ls-panel" aria-label="编辑作品">
          <div class="ls-head"><h2>调整设计</h2><button data-reset>${icon('reset')}重置</button></div>
          <label>主标题<input class="ls-title" type="text" maxlength="85"></label>
          <label>介绍<textarea class="ls-desc" rows="3" maxlength="360"></textarea></label>
          <div class="ls-control">
            <div class="ls-row"><label for="ls-tint">主题色</label><output class="ls-hex"></output></div>
            <div class="ls-chips">
              ${[initial.tint,...palette].map(color=>`<button style="--chip:${color}" data-color="${color}" aria-label="使用主题色 ${color}"></button>`).join('')}
              <input id="ls-tint" type="color" aria-label="自定义主题色">
            </div>
          </div>
          <div class="ls-control">
            <div class="ls-row"><label for="ls-size">标题字号</label><output class="ls-size-label"></output></div>
            <input id="ls-size" type="range" min="38" max="106" step="2">
          </div>
          <label>参考网址 <small>仅保留文字</small><input class="ls-ref" type="text" inputmode="url" maxlength="2000" placeholder="可选，写入修改版提示词"></label>
          <div class="ls-buttons">
            <button class="ls-export">${icon('save')}导出 HTML</button>
            <button class="ls-copy">${icon('copy')}复制修改版提示词</button>
          </div>
        </aside>
      </div>
    </section>`;
    const find = selector => root.querySelector(selector);
    const title = find('.ls-title'), desc = find('.ls-desc'), tint = find('#ls-tint');
    const size = find('#ls-size'), reference = find('.ls-ref'), frame = find('.ls-boundary iframe');
    const box = find('.ls-boundary');
    const chips = root.querySelectorAll('[data-color]');
    const modes = root.querySelectorAll('.ls-modes button');
    const save = find('.ls-export');
    let phone = window.matchMedia?.('(max-width: 640px)').matches ?? false;
    const values = () => ({
      title:title.value.trim() || initial.title, desc:desc.value.trim(),
      tint:tint.value, size:Number(size.value)
    });
    function apply() {
      const state = values();
      find('.ls-hex').textContent = state.tint.toUpperCase();
      find('.ls-size-label').textContent = state.size + ' px';
      chips.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.color === state.tint)));
      const doc = frame.contentDocument;
      if (!doc?.querySelector('h1')) return;
      doc.querySelector('h1').textContent = state.title;
      doc.querySelector('article p').textContent = state.desc;
      const style = doc.documentElement.style;
      style.setProperty('--size', state.size + 'px');
      style.setProperty('--tint', state.tint);
      style.setProperty('--ink', ink(state.tint));
    }
    function reset() {
      title.value = initial.title;
      desc.value = initial.desc;
      tint.value = initial.tint;
      size.value = initial.size;
      reference.value = link || '';
      apply();
    }
    function fit() {
      const width = phone ? 390 : 1280, height = phone ? 844 : 820;
      const scale = Math.min(box.clientWidth / width, box.clientHeight / height);
      frame.width = width;
      frame.height = height;
      frame.style.setProperty('--zoom', String(scale || 1));
      find('.ls-res').textContent = width + ' × ' + height;
      modes.forEach(btn => btn.setAttribute('aria-pressed', String(phone === (btn.dataset.device === 'phone'))));
    }
    frame.onload = () => {
      if (!frame.contentDocument?.querySelector('.art')) return;
      wirePage(frame.contentDocument);
      apply();
    };
    frame.srcdoc = pageHTML(item, initial, posterSource(item), false);
    [title,desc,size,tint].forEach(input => { input.oninput = apply; });
    chips.forEach(btn => { btn.onclick = () => { tint.value = btn.dataset.color; apply(); }; });
    modes.forEach(btn => { btn.onclick = () => { phone = btn.dataset.device === 'phone'; fit(); }; });
    find('[data-ls-back]').onclick = () => window.App.go('design/' + item.id);
    find('[data-ls-sites]').onclick = () => window.App.go('sites');
    find('[data-reset]').onclick = reset;
    save.onclick = async () => {
      save.disabled = true;
      try {
        if (await download(item, values())) notice('已请求下载独立 HTML 展示原型。');
      } catch { notice('导出遇到问题，请重试。'); }
      finally { save.disabled = false; }
    };
    find('.ls-copy').onclick = async () => {
      try {
        const copied = await window.App.copy(newPrompt(item, values(), reference.value.trim()));
        notice(copied ? '已复制修改版提示词。' : '未能复制，请检查剪贴板权限。');
      } catch { notice('未能复制，请检查剪贴板权限。'); }
    };
    const observer = new ResizeObserver(() => {
      if (box.isConnected) fit();
      else observer.disconnect();
    });
    observer.observe(box);
    reset();
    fit();
  };
})();
