(() => {
  'use strict';

  // 此页面只演示登录后的界面，没有邮箱或密码输入框。
  const googleMark = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.74h3.56c2.08-1.92 3.28-4.74 3.28-8.07Z"/>
    <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.68l-3.56-2.74c-.98.66-2.23 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.17v2.84A11 11 0 0 0 12 23Z"/>
    <path fill="#fbbc05" d="M5.84 14.1a6.61 6.61 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88z"/>
    <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.6 10.6 0 0 0 12 1a11 11 0 0 0-9.83 6.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38Z"/>
  </svg>`;

  function account(route, root) {
    const register = route === 'signup';
    const recovery = route === 'forgot';
    const action = register ? '注册' : '登录';
    root.innerHTML = `<section class="lf-page lf-auth" aria-labelledby="lf-title">
      <div class="lf-card">
        <h1 id="lf-title">${recovery ? '忘记密码？' : register ? '创建账户' : '欢迎回来'}</h1>
        ${recovery ? `
          <p class="lf-sub">本机演示账户</p>
          <p class="lf-info">体验账户没有密码，也不会发送重置邮件。回到登录页，点击「登录」就能继续浏览。</p>
          <button type="button" class="lf-pill lf-gradient" data-lf-go="auth">返回登录</button>
        ` : `
          <p class="lf-sub">${register ? '注册您的账户' : '登录您的账户'} · 本机演示</p>
          <button type="button" class="lf-pill lf-google">${googleMark}继续使用 Google</button>
          <div class="lf-or">或</div>
          <div class="lf-sample" aria-label="示例邮箱">demo@example.com</div>
          <div class="lf-sample"><span aria-hidden="true">••••••••••</span><span class="lf-reader">演示账户无需密码</span></div>
          <button type="button" class="lf-pill lf-gradient" aria-label="${action}，本机演示">${action}</button>
          ${register ? '' : '<button type="button" class="lf-link lf-forgot" data-lf-go="forgot">忘记密码？</button>'}
          <p class="lf-alt">${register ? '已有账号？' : '还没有账号？'}
            <button type="button" class="lf-link" data-lf-go="${register ? 'auth' : 'signup'}">${register ? '登录' : '注册'}</button>
          </p>
        `}
      </div>
    </section>`;
    root.querySelectorAll('[data-lf-go]').forEach(button => {
      button.onclick = () => window.App.go(button.dataset.lfGo);
    });
    if (!recovery) {
      root.querySelector('.lf-google').onclick = () => window.App.toast('本机演示未连接 Google，请用下方体验账户继续。');
      root.querySelector('.lf-gradient').onclick = () => window.App.signIn();
    }
  }

  const storageKey = 'lumora.contact.draft.v1';
  function contact(root) {
    root.innerHTML = `<section class="lf-page lf-contact" aria-labelledby="lf-title">
      <div class="lf-card">
        <h1 id="lf-title">联系我们的团队</h1>
        <p class="lf-sub">有任何问题或反馈意见吗？我们非常乐意倾听您的意见。</p>
        <form novalidate>
          <label>名称<input name="visitor" placeholder="你的名字" maxlength="80" required></label>
          <label>电子邮件<input name="email" type="email" placeholder="your@email.com" maxlength="254" required></label>
          <label>消息<textarea name="message" placeholder="有什么可以帮助您的吗？" maxlength="5000" required></textarea></label>
          <button class="lf-pill lf-submit" type="submit" aria-describedby="lf-notice">发送消息</button>
          <div class="lf-tools">
            <span id="lf-notice">本机演示，点击发送仅预览消息。</span>
            <button type="button" class="lf-link lf-save">保存草稿</button>
            <button type="button" class="lf-link lf-download">下载文本</button>
            <button type="button" class="lf-link lf-clear" hidden>移除草稿</button>
          </div>
          <p class="lf-status" role="status"></p>
          <div class="lf-preview" hidden>
            <strong>消息预览</strong>
            <p></p>
          </div>
        </form>
      </div>
    </section>`;
    const form = root.querySelector('.lf-contact form');
    const field = key => form.elements.namedItem(key);
    const keys = ['visitor', 'email', 'message'];
    const values = () => Object.fromEntries(keys.map(key => [key, field(key).value.trim()]));
    const status = form.querySelector('.lf-status');
    const preview = form.querySelector('.lf-preview');
    const clear = form.querySelector('.lf-clear');
    const report = message => { status.textContent = message; };
    const asText = data => [data.visitor, data.email, '', data.message].join('\n');

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && keys.every(key => typeof saved[key] === 'string')) {
        keys.forEach(key => { field(key).value = saved[key]; });
        clear.hidden = false;
        report('已恢复本机草稿。');
      }
    } catch { /* 浏览器禁用存储时仍可编辑和下载。 */ }

    form.oninput = event => {
      event.target.removeAttribute('aria-invalid');
      preview.hidden = true;
      report('');
    };
    form.onsubmit = event => {
      event.preventDefault();
      const data = values();
      const messages = ['请填写你的名字。', '请填写有效的电子邮件地址。', '请填写消息内容。'];
      for (const [index, key] of keys.entries()) {
        const input = field(key);
        if (!data[key] || !input.validity.valid) {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          report(messages[index]);
          window.App.toast(messages[index]);
          return;
        }
      }
      preview.querySelector('p').textContent = asText(data);
      preview.hidden = false;
      report('消息已整理，尚未发送。可下载为文本。');
      preview.scrollIntoView({block: 'nearest'});
    };
    form.querySelector('.lf-save').onclick = () => {
      const data = values();
      if (!Object.values(data).some(Boolean)) return report('请先填写草稿内容。');
      try {
        localStorage.setItem(storageKey, JSON.stringify(data));
        clear.hidden = false;
        report('草稿已保存在当前浏览器。');
      } catch {
        report('当前浏览器无法保存草稿，请下载文本。');
      }
    };
    clear.onclick = () => {
      try {
        localStorage.removeItem(storageKey);
        clear.hidden = true;
        report('已移除本机草稿，当前填写内容仍在页面上。');
      } catch {
        report('当前浏览器无法移除草稿。');
      }
    };
    form.querySelector('.lf-download').onclick = () => {
      const text = asText(values()).trim();
      if (!text) return report('请先填写消息内容。');
      const url = URL.createObjectURL(new Blob(['\ufeff', text], {type:'text/plain;charset=utf-8'}));
      const link = document.createElement('a');
      link.download = '联系团队-消息草稿.txt';
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      report('已请求下载文本，消息未对外发送。');
    };
  }

  window.formPage = (route, root) => route === 'contact' ? contact(root) : account(route, root);
})();
