/* Demo dashboard: properties and requests. There is no sign-in, because without a
   server a password here would protect nothing. */
(function () {
  const _ = App._, e = App.esc, L = App.L;
  const el = s => document.querySelector(s);
  const STATUS = () => [['new', _('جديد', 'New')], ['contacted', _('تم التواصل', 'Contacted')], ['closed', _('مغلق', 'Closed')]];

  const shell = (tab, body) => {
    const fresh = App.db.requests.filter(r => r.status === 'new').length;
    const link = (k, href, label) => `<a href="${href}"${tab === k ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<div class="wrap page admin">
      <p class="demo-note">${_('لوحة تجريبية: التعديلات محفوظة في هذا المتصفح فقط، ولا يوجد تسجيل دخول.', 'Demo dashboard: changes stay in this browser only, and there is no sign-in.')}</p>
      <nav class="tabs" aria-label="${_('لوحة التحكم', 'Dashboard')}">
        ${link('list', '#/admin', _('العقارات', 'Properties'))}
        ${link('requests', '#/admin/requests', _('الطلبات', 'Requests') + (fresh ? ` <b class="badge">${App.num(fresh)}<span class="sr"> ${_('جديد', 'new')}</span></b>` : ''))}
        <button type="button" class="linkish" id="reset">${_('استعادة البيانات التجريبية', 'Restore demo data')}</button>
      </nav>${body}</div>`;
  };
  const bindShell = () => el('#reset').addEventListener('click', async () => {
    if (await App.confirm(_('ستُحذف كل العقارات والطلبات التي أضفتها، وتعود البيانات الأصلية.', 'Everything you added will be deleted and the original data restored.'), _('استعادة', 'Restore'))) {
      App.reset(); App.render(); App.toast(_('استُعيدت البيانات التجريبية', 'Demo data restored'));
    }
  });

  App.pages.admin = (params, sub, id) => {
    if (sub === 'requests') return requests();
    if (sub === 'new') return editor(null);
    if (sub === 'edit') { const p = App.db.properties.find(x => x.id === id); return p ? editor(p) : App.pages.missing(); }
    return list();
  };

  function list() {
    const all = App.db.properties;
    const row = p => `<tr data-id="${e(p.id)}">
      <td><div class="mini">${App.cover(p)}</div></td>
      <th scope="row"><a href="#/admin/edit/${e(p.id)}">${e(L(p.title))}</a><small>${e(App.place(p))}</small></th>
      <td>${App.dealName(p.deal)}</td><td class="num">${e(App.price(p))}</td>
      <td><label class="switch"><input type="checkbox" data-do="featured"${p.featured ? ' checked' : ''}><span>${_('مميز', 'Featured')}</span></label></td>
      <td><label class="switch"><input type="checkbox" data-do="published"${p.status === 'published' ? ' checked' : ''}><span>${_('منشور', 'Published')}</span></label></td>
      <td><button type="button" class="linkish danger-t" data-do="delete">${_('حذف', 'Delete')}</button></td></tr>`;
    return {
      title: _('إدارة العقارات', 'Manage properties'),
      html: shell('list', `<div class="head"><h1>${_('العقارات', 'Properties')}</h1><a class="btn" href="#/admin/new">${_('أضف عقارًا', 'Add property')}</a></div>
        <p>${App.nProps(all.length)}</p>
        ${all.length ? `<div class="scroll"><table><thead><tr><th><span class="sr">${_('صورة', 'Picture')}</span></th><th>${_('العقار', 'Property')}</th><th>${_('الغرض', 'Purpose')}</th><th>${_('السعر', 'Price')}</th><th>${_('الترشيح', 'Featured')}</th><th>${_('النشر', 'Visibility')}</th><th><span class="sr">${_('حذف', 'Delete')}</span></th></tr></thead><tbody>${all.map(row).join('')}</tbody></table></div>`
          : `<div class="empty"><p>${_('أضف أول عقار ليظهر في الموقع.', 'Add your first property to show it on the site.')}</p></div>`}`),
      mount() {
        bindShell();
        const body = el('tbody'); if (!body) return;
        const pid = ev => ev.target.closest('tr').dataset.id;
        body.addEventListener('change', ev => {
          const k = ev.target.dataset.do, on = ev.target.checked, id = pid(ev);
          const ok = App.commit(db => { const p = db.properties.find(x => x.id === id); if (k === 'featured') p.featured = on; else p.status = on ? 'published' : 'hidden'; });
          if (!ok) ev.target.checked = !on;
        });
        body.addEventListener('click', async ev => {
          if (ev.target.dataset.do !== 'delete') return;
          const id = pid(ev), p = App.db.properties.find(x => x.id === id);
          if (!await App.confirm(_(`حذف «${L(p.title)}» نهائيًا؟`, `Delete “${L(p.title)}” for good?`), _('حذف', 'Delete'))) return;
          if (App.commit(db => { db.properties = db.properties.filter(x => x.id !== id); })) { App.render(); App.toast(_('حُذف العقار', 'Property deleted')); }
        });
      }
    };
  }

  function requests() {
    const all = App.db.requests;
    const row = r => {
      const p = App.db.properties.find(x => x.id === r.propertyId);
      return `<li data-id="${e(r.id)}" class="${e(r.status)}"><div>
        <h2>${e(r.name)}</h2><p><a href="tel:${e(r.phone.replace(/[^\d+]/g, ''))}"><bdi dir="ltr">${e(r.phone)}</bdi></a></p>
        <p>${r.kind === 'viewing' ? _('طلب معاينة: ', 'Viewing: ') + (p ? `<a href="#/admin/edit/${e(p.id)}">${e(L(p.title))}</a>` : _('عقار محذوف', 'deleted property')) : _('رسالة عامة', 'General message')}</p>
        ${r.date ? `<p>${_('الموعد المفضل: ', 'Preferred date: ')}${e(App.date(r.date + 'T12:00:00'))}</p>` : ''}
        ${r.message ? `<blockquote>${e(r.message)}</blockquote>` : ''}</div>
        <div class="side"><time>${e(App.date(r.created))}</time>
        <label class="field"><span>${_('الحالة', 'Status')}</span><select>${App.options(STATUS(), r.status)}</select></label>
        <button type="button" class="linkish danger-t">${_('حذف', 'Delete')}</button></div></li>`;
    };
    return {
      title: _('طلبات العملاء', 'Requests'),
      html: shell('requests', `<h1>${_('طلبات العملاء', 'Requests')}</h1>${all.length ? `<ul class="reqs">${all.map(row).join('')}</ul>` : `<div class="empty"><p>${_('لا طلبات بعد. ستظهر هنا طلبات المعاينة والرسائل.', 'No requests yet. Viewings and messages will appear here.')}</p></div>`}`),
      mount() {
        bindShell();
        const box = el('.reqs'); if (!box) return;
        const rid = ev => ev.target.closest('li').dataset.id;
        box.addEventListener('change', ev => { const id = rid(ev), v = ev.target.value; App.commit(db => { db.requests.find(r => r.id === id).status = v; }); App.render(true); });
        box.addEventListener('click', async ev => {
          if (!ev.target.matches('button')) return;
          const id = rid(ev);
          if (await App.confirm(_('حذف هذا الطلب نهائيًا؟', 'Delete this request for good?'), _('حذف', 'Delete')) && App.commit(db => { db.requests = db.requests.filter(r => r.id !== id); })) App.render(true);
        });
      }
    };
  }

  /* Shrink photos before storing them: the browser only keeps about 5 MB. */
  const shrink = file => new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error(file.name)); };
    img.src = url;
  });

  function editor(p) {
    const isNew = !p, first = App.db.cities[0];
    p = p ? JSON.parse(JSON.stringify(p)) : { id: App.uid('p'), deal: 'sale', type: App.db.types[0].id, city: first.id, area: first.areas[0].id, price: '', size: '', beds: 0, baths: 1, lat: null, lng: null,
      created: new Date().toISOString(), featured: false, title: { ar: '', en: '' }, address: { ar: '', en: '' }, desc: { ar: '', en: '' }, features: [], images: [], video: '', status: 'published' };
    const f = (label, name, val, attrs = '') => `<label class="field"><span>${label}</span><input name="${name}" value="${e(val ?? '')}" ${attrs}></label>`;
    const areas = c => App.options((App.city(c)?.areas || []).map(a => [a.id, L(a.name)]), p.area);
    return {
      title: isNew ? _('عقار جديد', 'New property') : _('تعديل العقار', 'Edit property'),
      html: shell('list', `<h1>${isNew ? _('عقار جديد', 'New property') : e(L(p.title))}</h1>
      <form id="ed" class="editor" novalidate>
        <fieldset><legend>${_('الأساسيات', 'Basics')}</legend><div class="cols">
          ${f(_('العنوان بالعربية', 'Title in Arabic'), 'title.ar', p.title.ar, 'dir="rtl" maxlength="120"')}${f(_('العنوان بالإنجليزية (اختياري)', 'Title in English (optional)'), 'title.en', p.title.en, 'dir="ltr" maxlength="120"')}
          <label class="field"><span>${_('الغرض', 'Purpose')}</span><select name="deal">${App.options([['sale', _('للبيع', 'For sale')], ['rent', _('للإيجار', 'For rent')]], p.deal)}</select></label>
          <label class="field"><span>${_('النوع', 'Type')}</span><select name="type">${App.options(App.db.types.map(t => [t.id, L(t.name)]), p.type)}</select></label>
          ${f(_('السعر بالجنيه', 'Price in EGP'), 'price', p.price, 'type="number" min="1" inputmode="numeric"')}${f(_('المساحة بالمتر المربع', 'Area in m²'), 'size', p.size, 'type="number" min="1" inputmode="numeric"')}
          ${f(_('غرف النوم', 'Bedrooms'), 'beds', p.beds, 'type="number" min="0" max="20"')}${f(_('الحمامات', 'Bathrooms'), 'baths', p.baths, 'type="number" min="0" max="20"')}</div></fieldset>
        <fieldset><legend>${_('الموقع', 'Location')}</legend><div class="cols">
          <label class="field"><span>${_('المدينة', 'City')}</span><select name="city">${App.options(App.db.cities.map(c => [c.id, L(c.name)]), p.city)}</select></label>
          <label class="field"><span>${_('المنطقة', 'Area')}</span><select name="area">${areas(p.city)}</select></label>
          ${f(_('العنوان التفصيلي بالعربية', 'Address in Arabic'), 'address.ar', p.address.ar, 'dir="rtl"')}${f(_('العنوان التفصيلي بالإنجليزية (اختياري)', 'Address in English (optional)'), 'address.en', p.address.en, 'dir="ltr"')}
          ${f(_('خط العرض (اختياري)', 'Latitude (optional)'), 'lat', p.lat, 'type="number" step="any" min="-90" max="90" dir="ltr"')}${f(_('خط الطول (اختياري)', 'Longitude (optional)'), 'lng', p.lng, 'type="number" step="any" min="-180" max="180" dir="ltr"')}</div></fieldset>
        <fieldset><legend>${_('الوصف والمميزات', 'Description and features')}</legend><div class="cols">
          <label class="field"><span>${_('الوصف بالعربية', 'Description in Arabic')}</span><textarea name="desc.ar" rows="5" dir="rtl">${e(p.desc.ar)}</textarea></label>
          <label class="field"><span>${_('الوصف بالإنجليزية (اختياري)', 'Description in English (optional)')}</span><textarea name="desc.en" rows="5" dir="ltr">${e(p.desc.en)}</textarea></label></div>
          <div class="checks">${Object.entries(App.features).map(([k, v]) => `<label class="switch"><input type="checkbox" name="features" value="${k}"${p.features.includes(k) ? ' checked' : ''}><span>${_(...v)}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>${_('الصور والفيديو', 'Photos and video')}</legend>
          <label class="field"><span>${_('أضف صورًا. الأولى هي الغلاف، وبدون صور يظهر رسم توضيحي.', 'Add photos. The first is the cover; without photos an illustration is shown.')}</span><input type="file" id="files" accept="image/*" multiple></label>
          <div class="shots" id="shots"></div>
          ${f(_('رابط الفيديو (اختياري)', 'Video link (optional)'), 'video', p.video, 'type="url" dir="ltr" placeholder="https://"')}</fieldset>
        <div class="checks"><label class="switch"><input type="checkbox" name="featured"${p.featured ? ' checked' : ''}><span>${_('عقار مميز', 'Featured')}</span></label>
          <label class="switch"><input type="checkbox" name="published"${p.status === 'published' ? ' checked' : ''}><span>${_('منشور في الموقع', 'Published on the site')}</span></label></div>
        <div class="row"><button class="btn">${_('احفظ العقار', 'Save property')}</button><a class="btn plain" href="#/admin">${_('إلغاء', 'Cancel')}</a></div>
      </form>`),
      mount() {
        bindShell();
        const form = el('#ed'), shots = el('#shots');
        const draw = () => { shots.innerHTML = p.images.map((s, i) => `<div><img src="${e(s)}" alt="${_('صورة', 'Photo')} ${App.num(i + 1)}"><button type="button" class="linkish danger-t" data-i="${i}">${_('إزالة', 'Remove')}</button></div>`).join(''); };
        draw();
        shots.addEventListener('click', ev => { if (ev.target.dataset.i != null) { p.images.splice(+ev.target.dataset.i, 1); draw(); } });
        el('#files').addEventListener('change', async ev => {
          const files = [...ev.target.files]; ev.target.value = '';
          for (const file of files) {
            try { p.images.push(await shrink(file)); }
            catch { App.toast(_(`تعذر فتح ${file.name}. استخدم صورة JPG أو PNG.`, `Could not open ${file.name}. Use a JPG or PNG image.`), true); }
          }
          draw();
        });
        form.city.addEventListener('change', () => { p.area = ''; form.area.innerHTML = areas(form.city.value); });
        form.addEventListener('submit', ev => {
          ev.preventDefault();
          const g = n => form.elements[n].value.trim(), num = n => g(n) === '' ? null : Number(g(n)), bad = {};
          if (!g('title.ar')) bad['title.ar'] = _('اكتب عنوانًا للعقار.', 'Enter a title.');
          if (!(num('price') > 0)) bad.price = _('اكتب سعرًا أكبر من صفر.', 'Enter a price above zero.');
          if (!(num('size') > 0)) bad.size = _('اكتب مساحة أكبر من صفر.', 'Enter an area above zero.');
          ['beds', 'baths'].forEach(k => { if (!Number.isInteger(num(k) ?? 0) || num(k) < 0 || num(k) > 20) bad[k] = _('اكتب عددًا صحيحًا من 0 إلى 20.', 'Enter a whole number from 0 to 20.'); });
          if ((num('lat') == null) !== (num('lng') == null)) bad[num('lat') == null ? 'lat' : 'lng'] = _('أدخل الإحداثيين معًا أو اتركهما فارغين.', 'Enter both coordinates or leave both empty.');
          if (Math.abs(num('lat') ?? 0) > 90) bad.lat = _('خط العرض بين -90 و90.', 'Latitude is between -90 and 90.');
          if (Math.abs(num('lng') ?? 0) > 180) bad.lng = _('خط الطول بين -180 و180.', 'Longitude is between -180 and 180.');
          if (g('video') && !App.url(g('video'))) bad.video = _('يجب أن يبدأ الرابط بـ https://', 'The link must start with https://');
          form.querySelectorAll('.err').forEach(x => x.remove());
          form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
          Object.entries(bad).forEach(([k, m]) => { form.elements[k].setAttribute('aria-invalid', 'true'); form.elements[k].insertAdjacentHTML('afterend', `<span class="err">${e(m)}</span>`); });
          const firstBad = Object.keys(bad)[0];
          if (firstBad) return form.elements[firstBad].focus();
          const pair = n => ({ ar: g(n + '.ar'), en: g(n + '.en') });
          Object.assign(p, { title: pair('title'), address: pair('address'), desc: pair('desc'), deal: g('deal'), type: g('type'), city: g('city'), area: g('area'),
            price: num('price'), size: num('size'), beds: num('beds') || 0, baths: num('baths') || 0, lat: num('lat'), lng: num('lng'), video: g('video'),
            features: [...form.querySelectorAll('[name=features]:checked')].map(x => x.value), featured: form.elements.featured.checked, status: form.elements.published.checked ? 'published' : 'hidden' });
          const ok = App.commit(db => { const i = db.properties.findIndex(x => x.id === p.id); if (i < 0) db.properties.unshift(p); else db.properties[i] = p; });
          if (ok) { location.hash = '#/admin'; App.toast(_('حُفظ العقار', 'Property saved')); }
        });
      }
    };
  }
})();
