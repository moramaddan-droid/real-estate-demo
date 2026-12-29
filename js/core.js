/* Storage, language and small helpers shared by the site and the dashboard. */
(function () {
  const DB_KEY = 'ataba.db.v1', LANG_KEY = 'ataba.lang';
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };

  function load() {
    try {
      const saved = JSON.parse(read(DB_KEY));
      if (saved && saved.version === 1 && Array.isArray(saved.properties)) return saved;
    } catch { /* unreadable data falls back to the demo set */ }
    return App.seed();
  }

  App.db = load();
  App.save = () => write(DB_KEY, JSON.stringify(App.db));
  /* Apply a change; undo it if the browser has no room left to store it. */
  App.commit = change => {
    const before = JSON.stringify(App.db);
    change(App.db);
    if (App.save()) return true;
    App.db = JSON.parse(before);
    App.toast(App._('لم يُحفظ التغيير: مساحة المتصفح ممتلئة. احذف بعض الصور ثم حاول مجددًا.', 'Not saved: browser storage is full. Remove some photos and try again.'), true);
    return false;
  };
  App.reset = () => { App.db = App.seed(); App.save(); };

  App.lang = read(LANG_KEY) === 'en' ? 'en' : 'ar';
  App.setLang = l => { App.lang = l; write(LANG_KEY, l); };
  App._ = (ar, en) => App.lang === 'ar' ? ar : en;
  App.L = o => o ? (o[App.lang] || o.ar || o.en || '') : '';

  App.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  App.text = s => String(s ?? '').split(/\n{2,}/).map(x => `<p>${App.esc(x).replace(/\n/g, '<br>')}</p>`).join('');
  App.url = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  App.uid = pre => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const locale = () => App.lang === 'ar' ? 'ar-EG' : 'en-GB';
  App.num = n => new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(n || 0);
  App.date = d => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));
  App.price = p => `${App.num(p.price)} ${App._('ج.م', 'EGP')}`;
  App.per = p => p.deal === 'rent' ? App._('شهريًا', 'per month') : '';
  /* Arabic needs singular, dual, few and many forms. */
  App.count = (n, one, two, few, many, enOne, enMany) => {
    if (App.lang === 'en') return `${App.num(n)} ${n === 1 ? enOne : enMany}`;
    const h = n % 100;
    if (n === 1) return one;
    if (n === 2) return two;
    return `${App.num(n)} ${h >= 3 && h <= 10 ? few : many}`;
  };
  App.nProps = n => n === 0 ? App._('لا عقارات', 'No properties')
    : App.count(n, 'عقار واحد', 'عقاران', 'عقارات', 'عقارًا', 'property', 'properties');
  /* Object case, for text after a verb such as «اعرض». */
  App.showProps = n => App.lang === 'en' ? 'Show ' + App.nProps(n)
    : 'اعرض ' + (n === 1 ? 'عقارًا واحدًا' : n === 2 ? 'عقارين' : App.nProps(n));
  App.nBeds = n => App.count(n, 'غرفة نوم', 'غرفتا نوم', 'غرف نوم', 'غرفة نوم', 'bedroom', 'bedrooms');
  App.nBaths = n => App.count(n, 'حمام', 'حمامان', 'حمامات', 'حمامًا', 'bathroom', 'bathrooms');

  App.digits = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  App.typeName = id => App.L(App.db.types.find(t => t.id === id)?.name);
  App.city = id => App.db.cities.find(c => c.id === id);
  App.areaName = p => App.L(App.city(p.city)?.areas.find(a => a.id === p.area)?.name);
  App.place = p => [App.areaName(p), App.L(App.city(p.city)?.name)].filter(Boolean).join(App._('، ', ', '));
  App.dealName = d => d === 'rent' ? App._('للإيجار', 'For rent') : App._('للبيع', 'For sale');
  App.published = () => App.db.properties.filter(p => p.status === 'published');
  App.wa = msg => `https://wa.me/${App.digits(App.db.settings.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(msg || '')}`;
  App.tel = () => 'tel:' + App.digits(App.db.settings.phone).replace(/[^\d+]/g, '');

  const localDay = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  App.today = () => localDay(new Date());

  App.filter = (list, f) => {
    const n = v => v === '' || v == null ? null : Number(v);
    const out = list.filter(p =>
      (!f.deal || p.deal === f.deal) && (!f.type || p.type === f.type) && (!f.city || p.city === f.city) &&
      (!f.area || p.area === f.area) && (n(f.min) == null || p.price >= n(f.min)) && (n(f.max) == null || p.price <= n(f.max)) &&
      (n(f.beds) == null || p.beds >= n(f.beds)) && (n(f.baths) == null || p.baths >= n(f.baths)));
    const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price };
    return out.sort(by[f.sort] || ((a, b) => b.created.localeCompare(a.created)));
  };

  App.options = (items, sel, blank) => (blank != null ? `<option value="">${App.esc(blank)}</option>` : '') +
    items.map(([v, l]) => `<option value="${App.esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${App.esc(l)}</option>`).join('');

  let timer;
  App.toast = (msg, bad) => {
    const el = document.getElementById('toast');
    el.textContent = msg; el.className = 'toast show' + (bad ? ' bad' : '');
    clearTimeout(timer); timer = setTimeout(() => { el.className = 'toast'; }, bad ? 7000 : 3500);
  };
  App.confirm = (msg, yes) => new Promise(done => {
    const d = document.createElement('dialog');
    d.className = 'ask';
    d.innerHTML = `<form method="dialog"><p>${App.esc(msg)}</p><div class="row"><button class="btn danger" value="yes">${App.esc(yes)}</button><button class="btn plain" value="no">${App._('إلغاء', 'Cancel')}</button></div></form>`;
    document.body.append(d);
    /* Answer from the click itself: the dialog's close event can arrive late or not at all. */
    const end = ok => { d.close(); d.remove(); done(ok); };
    d.addEventListener('submit', ev => { ev.preventDefault(); end(ev.submitter?.value === 'yes'); });
    d.addEventListener('cancel', ev => { ev.preventDefault(); end(false); });
    d.showModal();
  });
})();
