/* Draws each property as a street elevation, so the demo needs no stock photos.
   Windows use the CSS variable --win, which is how the hero lights them up. */
(function () {
  const WALLS = ['#DCD6C4', '#D9AFA2', '#A9C8B8', '#DDB46A', '#93B7C7', '#C9C3D6'];
  const SHUTTER = ['#17594F', '#2F6E8A', '#7A4B3A', '#3E6B45'];

  function rng(str) {
    let h = 2166136261;
    for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }
  const R = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
  const WIN = 'var(--win,#33616E)';

  function win(x, y, w, h, arch, shut) {
    const pane = arch
      ? `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z" fill="${WIN}"/>`
      : R(x, y, w, h, WIN);
    const bars = `<path d="M${x + w / 2} ${y + 1}V${y + h}M${x} ${y + h * .55}h${w}" stroke="#fff" stroke-opacity=".55" fill="none"/>`;
    const sh = shut ? R(x - 5, y + (arch ? w / 2 : 0), 5, h - (arch ? w / 2 : 0), shut) + R(x + w, y + (arch ? w / 2 : 0), 5, h - (arch ? w / 2 : 0), shut) : '';
    return pane + bars + sh + R(x - 3, y + h, w + 6, 2.5, '#fff', 'opacity=".75"');
  }
  const rail = (x, y, w) => {
    let d = `M${x} ${y}h${w}M${x} ${y + 10}h${w}`;
    for (let i = x; i <= x + w; i += 4) d += `M${i} ${y}v10`;
    return `<path d="${d}" stroke="#17323A" stroke-width="1" fill="none"/>`;
  };
  const palm = (x, base, h) => {
    const t = base - h;
    return `<path d="M${x} ${base}Q${x + 4} ${base - h / 2} ${x} ${t}" stroke="#6E5A45" stroke-width="4" fill="none"/>` +
      `<path d="M${x} ${t}q-14 -12 -24 4M${x} ${t}q14 -12 24 4M${x} ${t}q-10 -18 -20 -12M${x} ${t}q10 -18 20 -12M${x} ${t}q-3 -14 2 -20" stroke="#2F7A5B" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  };
  const tank = (x, y) => R(x, y - 13, 16, 9, '#7C98A0', 'rx="3"') + `<path d="M${x + 3} ${y}v-5M${x + 13} ${y}v-5" stroke="#53686B" stroke-width="2"/>`;
  const dish = (x, y) => `<path d="M${x} ${y}v-7M${x - 6} ${y - 14}a8 8 0 0 0 11 9z" stroke="#53686B" stroke-width="1.5" fill="#E7ECEA"/>`;

  function build(p) {
    const r = rng(p.id), wall = WALLS[Math.floor(r() * WALLS.length)], shut = SHUTTER[Math.floor(r() * SHUTTER.length)];
    const arch = r() > .5;
    let w, h, s = '';
    if (p.type === 'villa' || p.type === 'chalet') {
      const chalet = p.type === 'chalet', bw = chalet ? 132 : 164, bh = chalet ? 78 : 104, x = 30, top = 40;
      w = bw + 60; h = top + bh;
      s += palm(14, h, chalet ? 92 : 104);
      if (chalet) {
        s += R(x, top, bw, bh, '#F3F5F2') + `<path d="M${x + 14} ${top}a24 24 0 0 1 48 0z" fill="#2F6E8A"/>` + R(x - 4, top - 3, bw + 8, 5, '#fff');
        s += win(x + 14, top + 24, 22, 34, true, null) + win(x + 50, top + 24, 22, 34, true, null);
        s += R(x + 84, top + 26, 40, bh - 26, WIN) + `<path d="M${x + 104} ${top + 26}v${bh - 26}" stroke="#fff"/>` + `<path d="M${x + 78} ${top + 24}h54l6 10h-66z" fill="#2F6E8A"/>`;
      } else {
        s += R(x, top + 48, bw, bh - 48, wall) + R(x + 16, top, bw - 50, 48, wall) + R(x + 12, top - 4, bw - 42, 5, '#fff') + R(x - 3, top + 45, bw + 6, 5, '#fff');
        s += win(x + 32, top + 13, 18, 24, arch, shut) + win(x + 74, top + 13, 18, 24, arch, shut) + rail(x + bw - 34, top + 35, 34);
        s += win(x + 14, top + 64, 22, 28, arch, shut) + win(x + bw - 40, top + 62, 26, 30, false, null);
        s += R(x + 66, top + 60, 26, 44, shut, 'rx="1"') + `<circle cx="${x + 87}" cy="${top + 84}" r="1.6" fill="#F5BF3C"/>`;
      }
      s += `<path d="M${x + bw - 2} ${h}q4 -18 16 -14q14 -4 14 14z" fill="#2F7A5B"/>`;
    } else if (p.type === 'shop') {
      w = 150; h = 118;
      s += R(0, 14, w, h - 14, wall) + R(-3, 11, w + 6, 5, '#fff');
      [16, 64, 112].forEach(x => { s += win(x, 24, 20, 24, arch, shut); });
      s += R(8, 72, 84, 46, WIN) + R(102, 72, 36, 46, WIN) + `<path d="M50 72v46M120 72v46" stroke="#fff"/>`;
      for (let i = 0; i < 9; i++) s += `<path d="M${3 + i * 16} 60h16l2 14h-16z" fill="${i % 2 ? '#fff' : shut}"/>`;
    } else if (p.type === 'office') {
      const f = 7, fh = 26; w = 118; h = f * fh + 42;
      s += R(0, 10, w, h - 10, '#7FA3AF') + R(-2, 7, w + 4, 5, '#fff') + tank(16, 7);
      for (let i = 0; i < f; i++) for (let c = 0; c < 4; c++) s += R(6 + c * 27, 18 + i * fh, 25, 18, WIN);
      s += R(38, h - 30, 42, 30, '#17323A') + R(41, h - 27, 17, 27, WIN) + R(60, h - 27, 17, 27, WIN);
    } else {
      const f = 5 + Math.floor(r() * 4), cols = 3 + Math.floor(r() * 2), cw = 34, fh = 31;
      w = cols * cw + 14; h = f * fh + 26;
      s += tank(8, 20) + dish(w - 20, 20) + R(0, 20, w, h - 20, wall) + R(-3, 17, w + 6, 5, '#fff');
      const balc = Math.floor(r() * cols), door = (balc + 1) % cols;
      for (let i = 0; i < f; i++) for (let c = 0; c < cols; c++) {
        const x = 7 + c * cw + 9, y = 28 + i * fh;
        if (i === f - 1) {
          s += c === door ? R(x - 4, h - 26, 24, 26, shut) + `<circle cx="${x + 15}" cy="${h - 12}" r="1.4" fill="#F5BF3C"/>` : win(x, y + 1, 16, 15, false, shut);
        } else {
          s += win(x, y, 16, 20, arch, c === balc ? null : shut);
          if (c === balc) s += rail(x - 7, y + 12, 30) + R(x - 9, y + 22, 34, 3, '#fff');
          else if (r() > .82) s += R(x + 3, y + 23, 11, 6, '#EEF1EE') + `<path d="M${x + 5} ${y + 26}h7" stroke="#53686B"/>`;
        }
      }
    }
    return { w, h, s };
  }

  App.art = {
    building(p) {
      const b = build(p);
      return { w: b.w, h: b.h, svg: `<svg viewBox="-4 0 ${b.w + 8} ${b.h}" width="${b.w + 8}" height="${b.h}" aria-hidden="true" focusable="false">${b.s}</svg>` };
    },
    scene(p, night) {
      const b = build(p), k = Math.min(208 / b.h, 300 / b.w), x = (400 - b.w * k) / 2, y = 262 - b.h * k;
      const r = rng(p.id + 's'), skyDay = ['#CFE4EC', '#DDEBE4', '#E3E6F0'][Math.floor(r() * 3)];
      const sea = p.type === 'chalet' ? R(0, 214, 400, 48, night ? '#17424F' : '#7DB6C9') : '';
      const orb = night ? '<circle cx="330" cy="52" r="16" fill="#F6E7B4"/>' : '';
      const back = `<path d="M0 262V190h40v-26h46v40h38v-58h34v74h96v-50h42v24h38v-44h36v112z" fill="${night ? '#173F4C' : '#fff'}" opacity="${night ? 1 : .45}"/>`;
      return `<svg class="pic" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" style="--win:${night ? '#F5BF3C' : '#3F7382'}">` +
        R(0, 0, 400, 300, night ? '#1D4B5A' : skyDay) + orb + (sea || back) + R(0, 262, 400, 38, night ? '#12343E' : '#B9C5BF') + R(0, 262, 400, 4, night ? '#2C5F6D' : '#fff') +
        `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})"${night ? ' style="filter:brightness(.82)"' : ''}>${b.s}</g></svg>`;
    },
    /* Schematic only: right number of rooms, not real dimensions. */
    plan(p) {
      const _ = App._, X = 40, Y = 34, W = 320, H = 232, out = [];
      const room = (x, y, w, h, label, fill) => out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#17323A" stroke-width="4"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="11" fill="#17323A">${App.esc(label)}</text>`);
      const baths = Math.min(Math.max(p.baths, 1), 5), beds = Math.min(p.beds, 6), bw = Math.min(baths * 44, 160);
      room(X, Y, W - bw - 70, 104, beds ? _('معيشة', 'Living') : _('مساحة مفتوحة', 'Open space'), '#fff');
      room(X + W - bw - 70, Y, 70, 104, _('مطبخ', 'Kitchen'), '#E3ECE7');
      for (let i = 0; i < baths; i++) room(X + W - bw + i * bw / baths, Y, bw / baths, 104, _('حمام', 'Bath'), '#CFE4EC');
      room(X, Y + 104, W, 26, '', '#F7F9F7');
      const n = beds || 2;
      for (let i = 0; i < n; i++) room(X + i * W / n, Y + 130, W / n, H - 130, beds ? _('نوم', 'Bed') : _('غرفة', 'Room'), '#FBF1D4');
      return `<svg class="pic" viewBox="0 0 400 300" role="img" aria-label="${_('مخطط توضيحي', 'Schematic plan')}">${R(0, 0, 400, 300, '#EDF0EC')}${out.join('')}</svg>`;
    }
  };

  App.cover = p => p.images[0]
    ? `<img class="pic" src="${App.esc(p.images[0])}" alt="${App.esc(App.L(p.title))}" loading="lazy" decoding="async">`
    : App.art.scene(p);
})();
