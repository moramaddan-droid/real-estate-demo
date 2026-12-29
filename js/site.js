/* Public pages. Each returns { title, html, mount? }. */
(function () {
  const _ = App._, e = App.esc, L = App.L;
  const el = s => document.querySelector(s);

  const facts = p => [`${App.num(p.size)} ${_('م²', 'm²')}`, p.beds ? App.nBeds(p.beds) : '', p.baths ? App.nBaths(p.baths) : ''].filter(Boolean);
  const priceTag = p => `<span class="price">${e(App.price(p))}${App.per(p) ? ` <small>${App.per(p)}</small>` : ''}</span>`;

  const card = (p, cls = '') => `
    <article class="card ${cls}">
      <a href="#/property/${e(p.id)}">
        <div class="frame">${App.cover(p)}<span class="deal ${p.deal}">${App.dealName(p.deal)}</span></div>
        <div class="body">${priceTag(p)}<h3>${e(L(p.title))}</h3><p class="where">${e(App.place(p))}</p>
          <ul class="facts">${facts(p).map(f => `<li>${e(f)}</li>`).join('')}</ul></div>
      </a>
    </article>`;

  const field = (label, control) => `<label class="field"><span>${label}</span>${control}</label>`;
  const typeOpts = sel => App.options(App.db.types.map(t => [t.id, L(t.name)]), sel, _('كل الأنواع', 'Any type'));
  const cityOpts = sel => App.options(App.db.cities.map(c => [c.id, L(c.name)]), sel, _('كل المدن', 'Any city'));
  const areaOpts = (city, sel) => App.options((App.city(city)?.areas || []).map(a => [a.id, L(a.name)]), sel, _('كل المناطق', 'Any area'));
  const dealOpts = sel => App.options([['sale', _('شراء', 'Buy')], ['rent', _('إيجار', 'Rent')]], sel, _('شراء أو إيجار', 'Buy or rent'));
  const plus = (sel, blank) => App.options([1, 2, 3, 4, 5].map(n => [n, _(`${App.num(n)} أو أكثر`, `${n} or more`)]), sel, blank);
  const values = form => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
  const query = f => { const q = new URLSearchParams(f).toString(); return '#/properties' + (q ? '?' + q : ''); };

  App.pages = {};

  App.pages.home = () => {
    const all = App.published().sort((a, b) => b.created.localeCompare(a.created));
    const street = all.slice(0, 12), feat = all.filter(p => p.featured).slice(0, 4);
    const pg = App.db.pages, n = d => all.filter(p => p.deal === d).length;
    return {
      title: '',
      html: `
      <section class="hero">
        <div class="wrap hero-top">
          <div><h1>${e(L(pg.hero.title))}</h1><p>${e(L(pg.hero.text))}</p></div>
          <form id="finder" class="finder">
            ${field(_('الغرض', 'Purpose'), `<select name="deal">${dealOpts()}</select>`)}
            ${field(_('المدينة', 'City'), `<select name="city">${cityOpts()}</select>`)}
            ${field(_('نوع العقار', 'Type'), `<select name="type">${typeOpts()}</select>`)}
            ${field(_('غرف النوم', 'Bedrooms'), `<select name="beds">${plus('', _('أي عدد', 'Any'))}</select>`)}
            <button class="btn lamp" id="go" type="submit"></button>
          </form>
        </div>
        <div class="street" tabindex="0" role="group" aria-label="${_('شارع العقارات', 'Street of properties')}">
          <div class="row-b">${street.map(p => {
            const b = App.art.building(p);
            return `<a class="bld" data-id="${e(p.id)}" href="#/property/${e(p.id)}" aria-label="${e(L(p.title))}، ${e(App.price(p))}">
              <span class="tip"><b>${e(App.price(p))}</b>${e(App.areaName(p))}</span>${b.svg}</a>`;
          }).join('')}</div>
        </div>
      </section>

      <section class="wrap sec">
        <div class="head"><h2>${_('عقارات نرشحها لك', 'Properties we recommend')}</h2><a href="#/properties">${_('كل العقارات', 'All properties')}</a></div>
        <div class="featured">${feat.map((p, i) => card(p, i ? '' : 'big')).join('') || `<p>${_('لا عقارات مميزة حاليًا.', 'Nothing featured right now.')}</p>`}</div>
      </section>

      <section class="wrap doors">
        <a href="${query({ deal: 'sale' })}"><strong>${_('عقارات للبيع', 'Homes to buy')}</strong><span>${App.nProps(n('sale'))}</span></a>
        <a href="${query({ deal: 'rent' })}"><strong>${_('عقارات للإيجار', 'Homes to rent')}</strong><span>${App.nProps(n('rent'))}</span></a>
      </section>

      <section class="wrap sec">
        <div class="head"><h2>${_('أضيفت حديثًا', 'Recently added')}</h2></div>
        <div class="grid">${all.slice(0, 3).map(p => card(p)).join('')}</div>
      </section>

      <section class="band"><div class="wrap split">
        <div><h2>${_('عن الشركة', 'About us')}</h2>${App.text(L(pg.about))}<a class="btn" href="#/about">${_('اعرف أكثر عنا', 'More about us')}</a></div>
        <dl class="services">${pg.services.map(s => `<div><dt>${e(L(s.title))}</dt><dd>${e(L(s.text))}</dd></div>`).join('')}</dl>
      </div></section>

      <section class="wrap sec">
        <h2>${_('آراء العملاء', 'What clients say')}</h2>
        <p class="note">${_('آراء نموذجية للعرض في النسخة التجريبية.', 'Sample reviews, shown for the demo.')}</p>
        <div class="quotes">${pg.reviews.map(r => `<figure><blockquote>${e(L(r.text))}</blockquote><figcaption>${e(L(r.title))}</figcaption></figure>`).join('')}</div>
      </section>
      ${ask()}`,
      mount() {
        const form = el('#finder'), go = el('#go');
        const sync = () => {
          const f = values(form), hits = new Set(App.filter(street, f).map(p => p.id));
          const row = el('.row-b'), blds = [...row.children];
          blds.forEach(b => b.classList.toggle('lit', hits.has(b.dataset.id)));
          /* Matches move to the start of the street so none is lit off screen. */
          const pos = b => (hits.has(b.dataset.id) ? 0 : 100) + street.findIndex(p => p.id === b.dataset.id);
          row.append(...blds.sort((a, b) => pos(a) - pos(b)));
          el('.street').scrollLeft = 0;
          const total = App.filter(all, f).length;
          go.textContent = total ? App.showProps(total) : _('لا مطابق، عدّل البحث', 'No match, change the search');
          go.disabled = !total;
        };
        form.addEventListener('change', sync);
        form.addEventListener('submit', ev => { ev.preventDefault(); location.hash = query(values(form)); });
        sync();
      }
    };
  };

  const ask = () => `<section class="ask-band"><div class="wrap">
    <h2>${_('لم تجد ما تبحث عنه؟', 'Not seeing the right one?')}</h2>
    <p>${_('اكتب لنا مواصفاتك وسنبحث نيابة عنك.', 'Tell us what you need and we will look for you.')}</p>
    <div class="row"><a class="btn lamp" href="${e(App.wa(_('مرحبًا، أبحث عن عقار بالمواصفات التالية: ', 'Hello, I am looking for a property with: ')))}" target="_blank" rel="noopener">${_('راسلنا على واتساب', 'Message us on WhatsApp')}</a>
    <a class="btn ghost" href="#/contact">${_('أرسل رسالة', 'Send a message')}</a></div></div></section>`;

  App.pages.properties = params => {
    const f = Object.fromEntries(params);
    return {
      title: _('العقارات', 'Properties'),
      html: `<div class="wrap page"><h1>${_('العقارات', 'Properties')}</h1>
        <div class="browse">
          <details class="filters" id="fbox"><summary>${_('تصفية النتائج', 'Filter results')}</summary>
          <form id="filters">
            ${field(_('الغرض', 'Purpose'), `<select name="deal">${dealOpts(f.deal)}</select>`)}
            ${field(_('المدينة', 'City'), `<select name="city">${cityOpts(f.city)}</select>`)}
            ${field(_('المنطقة', 'Area'), `<select name="area" ${f.city ? '' : 'disabled'}>${areaOpts(f.city, f.area)}</select>`)}
            ${field(_('نوع العقار', 'Type'), `<select name="type">${typeOpts(f.type)}</select>`)}
            <div class="pair">${field(_('السعر من', 'Price from'), `<input name="min" type="number" min="0" inputmode="numeric" value="${e(f.min)}">`)}
            ${field(_('إلى', 'To'), `<input name="max" type="number" min="0" inputmode="numeric" value="${e(f.max)}">`)}</div>
            <div class="pair">${field(_('غرف النوم', 'Bedrooms'), `<select name="beds">${plus(f.beds, _('أي عدد', 'Any'))}</select>`)}
            ${field(_('الحمامات', 'Bathrooms'), `<select name="baths">${plus(f.baths, _('أي عدد', 'Any'))}</select>`)}</div>
            <button type="button" class="btn plain" id="clear">${_('مسح التصفية', 'Clear filters')}</button>
          </form></details>
          <div>
            <div class="bar"><p id="total" role="status"></p><label class="inline"><span>${_('الترتيب', 'Sort by')}</span>
              <select id="sort">${App.options([['new', _('الأحدث', 'Newest')], ['low', _('الأقل سعرًا', 'Lowest price')], ['high', _('الأعلى سعرًا', 'Highest price')]], f.sort || 'new')}</select></label></div>
            <div class="grid two" id="results"></div>
          </div>
        </div></div>`,
      mount() {
        const form = el('#filters'), sort = el('#sort'), box = el('#fbox');
        box.open = matchMedia('(min-width: 900px)').matches;
        const draw = push => {
          const v = values(form); if (sort.value !== 'new') v.sort = sort.value;
          const list = App.filter(App.published(), v);
          el('#total').textContent = App.nProps(list.length);
          el('#results').innerHTML = list.map(p => card(p)).join('') ||
            `<div class="empty"><h2>${_('لا يوجد عقار بهذه المواصفات', 'Nothing matches these filters')}</h2><p>${_('وسّع نطاق السعر أو اختر مدينة أخرى، أو اطلب منا البحث نيابة عنك.', 'Widen the price range, try another city, or ask us to search for you.')}</p><a class="btn" href="#/contact">${_('اطلب البحث', 'Ask us to search')}</a></div>`;
          if (push) history.replaceState(null, '', query(v));
        };
        form.addEventListener('submit', ev => ev.preventDefault());
        form.addEventListener('input', ev => {
          if (ev.target.name === 'city') { form.area.innerHTML = areaOpts(form.city.value); form.area.disabled = !form.city.value; }
          draw(true);
        });
        sort.addEventListener('change', () => draw(true));
        el('#clear').addEventListener('click', () => {
          form.querySelectorAll('select,input').forEach(c => { c.value = ''; });
          form.area.innerHTML = areaOpts(''); form.area.disabled = true; draw(true);
        });
        draw(false);
      }
    };
  };

  const video = src => {
    const u = App.url(src); if (!u) return '';
    const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
    const h = `<h2>${_('فيديو العقار', 'Video tour')}</h2>`;
    if (yt) return `${h}<iframe class="embed" src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${_('فيديو العقار', 'Video tour')}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    if (/\.(mp4|webm)(\?|$)/i.test(u)) return `${h}<video class="embed" src="${e(u)}" controls preload="metadata"></video>`;
    return `${h}<p><a href="${e(u)}" target="_blank" rel="noopener">${_('شاهد الفيديو', 'Watch the video')}</a></p>`;
  };
  const map = p => {
    if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return '';
    const d = .012, box = [p.lng - d, p.lat - d * .7, p.lng + d, p.lat + d * .7].map(n => n.toFixed(5)).join('%2C');
    return `<h2>${_('الموقع', 'Location')}</h2><p>${e(L(p.address))}. ${_('العلامة على الخريطة تقريبية.', 'The map pin is approximate.')}</p>
      <iframe class="embed" loading="lazy" title="${_('خريطة الموقع', 'Location map')}" src="https://www.openstreetmap.org/export/embed.html?bbox=${box}&amp;layer=mapnik&amp;marker=${p.lat}%2C${p.lng}"></iframe>
      <p><a href="https://www.google.com/maps/search/?api=1&amp;query=${p.lat},${p.lng}" target="_blank" rel="noopener">${_('افتح في خرائط جوجل', 'Open in Google Maps')}</a></p>`;
  };

  App.pages.property = (params, id) => {
    const p = App.published().find(x => x.id === id);
    if (!p) return App.pages.missing();
    const slides = p.images.length
      ? p.images.map((s, i) => [`<img class="pic" src="${e(s)}" alt="${e(L(p.title))}، ${_('صورة', 'photo')} ${App.num(i + 1)}">`, `${_('صورة', 'Photo')} ${App.num(i + 1)}`])
      : [[App.art.scene(p), _('الواجهة نهارًا', 'By day')], [App.art.scene(p, true), _('الواجهة ليلًا', 'By night')], [App.art.plan(p), _('مخطط توضيحي', 'Schematic plan')]];
    const like = App.published().filter(x => x.id !== p.id)
      .map(x => [x, (x.deal === p.deal ? 2 : 0) + (x.type === p.type ? 2 : 0) + (x.city === p.city ? 1 : 0)])
      .sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    const msg = _('مرحبًا، أستفسر عن: ', 'Hello, I am asking about: ') + L(p.title);
    return {
      title: L(p.title),
      html: `<div class="wrap page">
        <p class="crumb"><a href="#/properties">${_('العقارات', 'Properties')}</a> / <a href="${query({ city: p.city })}">${e(L(App.city(p.city)?.name))}</a></p>
        <div class="detail">
          <div class="gallery">
            <div class="stage" id="stage">${slides[0][0]}</div>
            <div class="thumbs">${slides.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"><span aria-hidden="true">${s[0]}</span>${e(s[1])}</button>`).join('')}</div>
            ${p.images.length ? '' : `<p class="note">${_('رسوم توضيحية وليست صورًا للعقار.', 'Illustrations, not photos of the property.')}</p>`}
          </div>
          <aside class="summary">
            <span class="deal ${p.deal}">${App.dealName(p.deal)}</span>
            <h1>${e(L(p.title))}</h1><p class="where">${e(App.place(p))}</p>
            ${priceTag(p)}
            <dl class="spec">
              <div><dt>${_('النوع', 'Type')}</dt><dd>${e(App.typeName(p.type))}</dd></div>
              <div><dt>${_('المساحة', 'Area')}</dt><dd>${App.num(p.size)} ${_('م²', 'm²')}</dd></div>
              ${p.beds ? `<div><dt>${_('غرف النوم', 'Bedrooms')}</dt><dd>${App.num(p.beds)}</dd></div>` : ''}
              ${p.baths ? `<div><dt>${_('الحمامات', 'Bathrooms')}</dt><dd>${App.num(p.baths)}</dd></div>` : ''}
            </dl>
            <div class="row"><a class="btn" href="${e(App.wa(msg))}" target="_blank" rel="noopener">${_('واتساب', 'WhatsApp')}</a>
            <a class="btn plain" href="${e(App.tel())}">${_('اتصل', 'Call')} <bdi dir="ltr">${e(App.db.settings.phone)}</bdi></a></div>
          </aside>
          <div class="long">
            <h2>${_('الوصف', 'Description')}</h2>${App.text(L(p.desc))}
            ${p.features.length ? `<h2>${_('المميزات والخدمات', 'Features')}</h2><ul class="ticks">${p.features.filter(k => App.features[k]).map(k => `<li>${_(...App.features[k])}</li>`).join('')}</ul>` : ''}
            ${video(p.video)}${map(p)}
          </div>
          <div class="book"><h2>${_('اطلب معاينة', 'Book a viewing')}</h2>${reqForm('viewing', p.id)}</div>
        </div>
        <section class="sec"><h2>${_('عقارات مشابهة', 'Similar properties')}</h2><div class="grid">${like.map(x => card(x)).join('')}</div></section>
      </div>`,
      mount() {
        document.querySelector('.thumbs').addEventListener('click', ev => {
          const b = ev.target.closest('button'); if (!b) return;
          el('#stage').innerHTML = slides[b.dataset.i][0];
          document.querySelectorAll('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b));
        });
        bindReq();
      }
    };
  };

  const reqForm = (kind, pid = '') => `<form id="req" class="stack" novalidate data-kind="${kind}" data-pid="${e(pid)}">
    ${field(_('الاسم', 'Name'), '<input name="name" autocomplete="name" maxlength="80">')}
    ${field(_('رقم الهاتف', 'Phone'), '<input name="phone" type="tel" autocomplete="tel" dir="ltr" maxlength="20">')}
    ${kind === 'viewing' ? field(_('الموعد المفضل (اختياري)', 'Preferred date (optional)'), `<input name="date" type="date" min="${App.today()}">`) : ''}
    ${field(kind === 'viewing' ? _('ملاحظات (اختياري)', 'Notes (optional)') : _('رسالتك', 'Your message'), '<textarea name="message" rows="4" maxlength="1000"></textarea>')}
    <button class="btn">${kind === 'viewing' ? _('اطلب المعاينة', 'Request viewing') : _('أرسل الرسالة', 'Send message')}</button></form>`;

  function bindReq() {
    const form = el('#req');
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const kind = form.dataset.kind, v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, String(x).trim()]));
      v.phone = App.digits(v.phone);
      const bad = {};
      if (v.name.length < 2) bad.name = _('اكتب اسمك لنعرف من نخاطب.', 'Enter your name so we know who to ask for.');
      if (v.phone.replace(/\D/g, '').length < 8 || /[^\d+\s()-]/.test(v.phone)) bad.phone = _('اكتب رقم هاتف صحيحًا، مثل 01000000000.', 'Enter a valid phone number, such as 01000000000.');
      if (v.date && v.date < App.today()) bad.date = _('اختر موعدًا من اليوم فصاعدًا.', 'Choose today or a later date.');
      if (kind === 'contact' && !v.message) bad.message = _('اكتب رسالتك.', 'Write your message.');
      form.querySelectorAll('.err').forEach(x => x.remove());
      form.querySelectorAll('[aria-invalid]').forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
      Object.entries(bad).forEach(([k, m]) => {
        const c = form.elements[k];
        c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', 'err-' + k);
        c.insertAdjacentHTML('afterend', `<span class="err" id="err-${k}">${e(m)}</span>`);
      });
      const first = Object.keys(bad)[0];
      if (first) return form.elements[first].focus();
      const ok = App.commit(db => db.requests.unshift({ id: App.uid('r'), kind, propertyId: form.dataset.pid, name: v.name, phone: v.phone, date: v.date || '', message: v.message, status: 'new', created: new Date().toISOString() }));
      if (!ok) return;
      form.outerHTML = `<div class="done" role="status" tabindex="-1" id="done"><h3>${_('سُجّل طلبك', 'Your request is saved')}</h3><p>${_('في هذه النسخة التجريبية يظهر الطلب في لوحة التحكم على هذا الجهاز فقط، ولن يتصل بك أحد.', 'In this demo the request only appears in the dashboard on this device; nobody will call you.')}</p><a href="#/admin/requests">${_('شاهده في لوحة التحكم', 'See it in the dashboard')}</a></div>`;
      el('#done').focus();
    });
  }

  App.pages.about = () => ({
    title: _('من نحن', 'About us'),
    html: `<div class="wrap page read"><h1>${_('من نحن', 'About us')}</h1>${App.text(L(App.db.pages.about))}</div>${ask()}`
  });
  App.pages.services = () => ({
    title: _('خدماتنا', 'Services'),
    html: `<div class="wrap page read"><h1>${_('خدماتنا', 'Services')}</h1><dl class="services">${App.db.pages.services.map(s => `<div><dt>${e(L(s.title))}</dt><dd>${e(L(s.text))}</dd></div>`).join('')}</dl></div>${ask()}`
  });
  App.pages.faq = () => ({
    title: _('الأسئلة الشائعة', 'Questions'),
    html: `<div class="wrap page read"><h1>${_('الأسئلة الشائعة', 'Common questions')}</h1>${App.db.pages.faq.map(q => `<details class="qa"><summary>${e(L(q.title))}</summary><p>${e(L(q.text))}</p></details>`).join('')}</div>${ask()}`
  });
  App.pages.privacy = () => ({
    title: _('سياسة الخصوصية', 'Privacy'),
    html: `<div class="wrap page read"><h1>${_('سياسة الخصوصية', 'Privacy')}</h1>${App.text(L(App.db.pages.privacy))}</div>`
  });
  App.pages.contact = () => {
    const s = App.db.settings;
    return {
      title: _('تواصل معنا', 'Contact'),
      html: `<div class="wrap page"><h1>${_('تواصل معنا', 'Contact us')}</h1><div class="split">
        <div>${reqForm('contact')}</div>
        <dl class="services"><div><dt>${_('الهاتف', 'Phone')}</dt><dd><a href="${e(App.tel())}"><bdi dir="ltr">${e(s.phone)}</bdi></a></dd></div>
        <div><dt>${_('واتساب', 'WhatsApp')}</dt><dd><a href="${e(App.wa(''))}" target="_blank" rel="noopener">${_('ابدأ محادثة', 'Start a chat')}</a></dd></div>
        <div><dt>${_('البريد الإلكتروني', 'Email')}</dt><dd><a href="mailto:${e(s.email)}">${e(s.email)}</a></dd></div>
        <div><dt>${_('المكتب', 'Office')}</dt><dd>${e(L(s.address))}<br>${e(L(s.hours))}</dd></div></dl>
      </div></div>`,
      mount: bindReq
    };
  };
  App.pages.missing = () => ({
    title: _('الصفحة غير موجودة', 'Page not found'),
    html: `<div class="wrap page read"><h1>${_('هذه الصفحة غير موجودة', 'This page does not exist')}</h1><p>${_('ربما بيع العقار أو أُزيل من العرض.', 'The property may have been sold or taken down.')}</p><a class="btn" href="#/properties">${_('تصفح العقارات المتاحة', 'Browse available properties')}</a></div>`
  });
})();
