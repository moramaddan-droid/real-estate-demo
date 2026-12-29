/* Header, footer and routing. */
(function () {
  const _ = App._, e = App.esc, L = App.L;
  const main = document.getElementById('main');

  const route = () => {
    const [path, q = ''] = location.hash.replace(/^#\/?/, '').split('?');
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(q) };
  };

  function chrome(page) {
    const s = App.db.settings;
    const nav = [['properties', _('العقارات', 'Properties')], ['services', _('خدماتنا', 'Services')], ['about', _('من نحن', 'About')], ['contact', _('تواصل معنا', 'Contact')]];
    const a = ([k, l]) => `<a href="#/${k}"${k === page ? ' aria-current="page"' : ''}>${l}</a>`;
    document.getElementById('top').innerHTML = `<div class="wrap">
      <a class="logo" href="#/"><svg viewBox="0 0 30 34" width="26" height="30" aria-hidden="true"><path d="M2 34V15a13 13 0 0 1 26 0v19z" fill="#17594F"/><path d="M9 34V16a6 6 0 0 1 12 0v18z" fill="#F5BF3C"/></svg>${e(L(s.name))}</a>
      <button class="menu" id="menu" aria-expanded="false" aria-controls="nav">${_('القائمة', 'Menu')}</button>
      <nav id="nav" aria-label="${_('الرئيسية', 'Main')}">${nav.map(a).join('')}
        <button type="button" class="linkish" id="lang" lang="${_('en', 'ar')}">${_('English', 'العربية')}</button></nav></div>`;
    document.getElementById('foot').innerHTML = `<div class="wrap">
      <div><strong>${e(L(s.name))}</strong><p>${e(L(s.address))}</p><p><a href="${e(App.tel())}"><bdi dir="ltr">${e(s.phone)}</bdi></a></p></div>
      <nav aria-label="${_('روابط إضافية', 'More links')}"><a href="#/faq">${_('الأسئلة الشائعة', 'Common questions')}</a><a href="#/privacy">${_('سياسة الخصوصية', 'Privacy')}</a><a href="#/admin">${_('لوحة التحكم', 'Dashboard')}</a></nav>
      <nav aria-label="${_('وسائل التواصل', 'Social')}"><a href="${e(App.wa(''))}" target="_blank" rel="noopener">${_('واتساب', 'WhatsApp')}</a><a href="${e(App.url(s.facebook))}" target="_blank" rel="noopener">${_('فيسبوك', 'Facebook')}</a><a href="${e(App.url(s.instagram))}" target="_blank" rel="noopener">${_('إنستغرام', 'Instagram')}</a></nav>
      <p class="demo">${_('نسخة تجريبية: العقارات والأسعار والآراء بيانات للعرض فقط.', 'Demo: properties, prices and reviews are sample data.')}</p></div>`;
    const menu = document.getElementById('menu'), n = document.getElementById('nav');
    menu.addEventListener('click', () => menu.setAttribute('aria-expanded', n.classList.toggle('open')));
    document.getElementById('lang').addEventListener('click', () => { App.setLang(_('en', 'ar')); App.render(true); });
  }

  App.render = keep => {
    const { parts, params } = route(), name = parts[0] || 'home';
    document.documentElement.lang = App.lang;
    document.documentElement.dir = _('rtl', 'ltr');
    const y = scrollY, page = (Object.hasOwn(App.pages, name) ? App.pages[name] : App.pages.missing)(params, parts[1], parts[2]);
    chrome(name);
    main.innerHTML = page.html;
    document.title = (page.title ? page.title + ' | ' : '') + L(App.db.settings.name);
    page.mount?.();
    scrollTo(0, keep === true ? y : 0);
  };

  addEventListener('hashchange', () => { App.render(); main.focus({ preventScroll: true }); });
  document.querySelector('.skip').addEventListener('click', ev => { ev.preventDefault(); main.focus(); });
  App.render();
})();
