/* global Nest */
(function () {
  'use strict';
  const N = Nest, main = document.querySelector('main');
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const draftKey = 'buildmynest.draft.v2', savedKey = 'buildmynest.projects.v2';
  let brief = { ...N.defaults }, step = 0, tab = 'plan', optionId = 'family', completed = [], activeId = null;
  let storageAvailable = true, savedReadable = true, savedHomes = [], pendingDelete = null, pendingReset = null, toastTimer, installPrompt;
  const dimensions = ['width', 'depth', 'front', 'rear', 'left', 'right'];
  const featureNames = { parking: 'Car parking', pooja: 'Pooja space', utility: 'Utility', accessible: 'Wider circulation', stairs: 'Future stair zone', courtyard: 'Open courtyard' };
  const tabs = { plan: 'Floor plan', budget: 'Budget', vastu: 'Vaastu', journey: 'Next steps' };
  try {
    const raw = localStorage.getItem(draftKey);
    if (raw) {
      const draft = JSON.parse(raw);
      if (draft && !N.validate(draft.brief).length) {
        brief = N.cleanBrief(draft.brief);
        step = Number.isInteger(draft.step) && draft.step >= 0 && draft.step <= 3 ? draft.step : 0;
        optionId = ['family', 'privacy', 'court'].includes(draft.optionId) ? draft.optionId : 'family';
        completed = N.checklist.filter(c => Array.isArray(draft.completed) && draft.completed.includes(c.id)).map(c => c.id);
        activeId = safeId(draft.activeId) ? draft.activeId : null;
      }
    }
  } catch { storageAvailable = false; }
  try {
    const raw = localStorage.getItem(savedKey);
    if (raw) {
      const entries = JSON.parse(raw);
      if (!Array.isArray(entries) || entries.length > 50) throw new Error('Invalid saved collection');
      savedHomes = entries.map(entry => {
        const valid = N.importProject(JSON.stringify(entry));
        if (!safeId(entry.id)) throw new Error('Invalid saved ID');
        return { ...valid, id: entry.id, updatedAt: Number.isFinite(Date.parse(entry.updatedAt)) ? entry.updatedAt : valid.updatedAt };
      });
    }
  } catch { savedReadable = false; }
  function safeId(id) { return typeof id === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(id); }
  function icon(name) {
    const paths = {
      arrow: 'M5 12h14M13 6l6 6-6 6', check: 'm5 12 4 4L19 6',
      home: 'm3 10 9-7 9 7v11h-6v-8H9v8H3Z',
      leaf: 'M20 4C9 2 2 8 5 15s15 7 15-11ZM5 19l10-10',
      plan: 'M3 3h18v18H3ZM3 11h10V3M13 11v10',
      sun: 'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
      wallet: 'M3 6h17v15H3ZM3 6V3h14v3M16 11h5v5h-5Z',
      shield: 'm12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Zm-5 9 3 3 6-6'
    };
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.home}"/></svg>`;
  }
  function houseArt(style = 'kerala', hero = false) {
    const palette = N.styles.find(s => s.id === style).palette;
    const [wall, roof, green] = palette;
    const isModern = style === 'contemporary', isJaali = style === 'jaipur';
    return `<svg class="house-art ${hero ? 'hero-art' : ''}" viewBox="0 0 640 440" role="img" aria-label="${escape(N.styles.find(s => s.id === style).name)} architectural illustration, not a project render">
      <circle cx="476" cy="108" r="68" fill="#ead9b8"/>
      <path d="M0 340Q130 295 285 330t355-8v118H0Z" fill="#dce2d0"/>
      <path d="m110 354 320-36 151 55-330 48Z" fill="#c6cbb7"/>
      <path d="m142 231 224-42 150 62v116l-222 40-152-68Z" fill="${wall}"/>
      <path d="m366 189 150 62v116l-150-65Z" fill="#c2ac8c"/>
      ${isModern ? `<path d="m125 210 244-43 166 67v24l-244 45-166-69Z" fill="${roof}"/><path d="m170 151 154-29 96 40v71l-154 28-96-42Z" fill="#eee8db"/><path d="m163 145 163-30 103 42v15l-164 30-102-43Z" fill="${roof}"/><path d="m195 169 50-9v44l-50 9Z" fill="${green}"/>` : isJaali ? `<path d="m132 218 234-44 160 65v22l-234 43-160-64Z" fill="${roof}"/><path d="m154 178 208-39 140 57v39l-208 40-140-59Z" fill="${wall}"/><path d="m149 172 213-40 145 59v13l-213 40-145-59Z" fill="${roof}"/>` : `<path d="m112 227 131-139 157 51 139 107-249 48Z" fill="${roof}"/><path d="m243 88 157 51 139 107-176-65Z" fill="#723d31"/><path d="m112 227 178 67 249-48-8 14-243 48-182-69Z" fill="#713c2d"/><path d="m194 159 44-48 80 27-39 51Z" fill="#af6850"/>`}
      <path d="m162 259 127 47 213-40v70l-213 41-127-47Z" fill="#e8d8b9"/>
      <path d="m200 257 51 19v66l-51-20Z" fill="${green}"/><path d="m320 292 59-11v64l-59 12Z" fill="#554737"/>
      <path d="m397 278 69-13v46l-69 13Z" fill="${green}"/><path d="m430 272 0 46" stroke="#e8d8b9" stroke-width="5"/>
      ${[177, 285, 385, 488].map((x, i) => `<path d="m${x} ${i === 0 ? 255 : 303 - (x - 285) * .185}v77" stroke="#a1815e" stroke-width="7"/>`).join('')}
      <path d="m154 331 135 49 219-42v12l-219 43-135-50Z" fill="#a58e71"/>
      <path d="m229 377 60 22 65-12v12l-65 14-60-23Z" fill="#bda98c"/>
      ${isJaali ? [0, 1, 2, 3, 4].map(i => `<path d="m${201 + i * 17} ${194 + i * 6}v25m-5-19 10 4m-10 5 10 4" stroke="${roof}" stroke-width="4"/>`).join('') : ''}
      <path d="M85 353V206m0 48-25-32m25 6 23-30M558 354V243" stroke="#7a7c56" stroke-width="8" stroke-linecap="round"/>
      <g fill="${green}"><ellipse cx="70" cy="201" rx="36" ry="49"/><ellipse cx="103" cy="178" rx="35" ry="48"/><ellipse cx="49" cy="179" rx="28" ry="35"/><ellipse cx="557" cy="235" rx="27" ry="47"/></g>
      <g fill="#78916c"><circle cx="147" cy="349" r="18"/><circle cx="128" cy="345" r="15"/><circle cx="485" cy="367" r="18"/><circle cx="511" cy="361" r="14"/></g>
      <path d="m375 408 92-18m-303-6 32 12" stroke="#f6f1e7" stroke-width="5" stroke-linecap="round"/>
    </svg>`;
  }
  function notify(message) {
    clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').classList.add('visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 6500);
  }
  function persistDraft() {
    if (N.validate(brief).length) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ brief: N.cleanBrief(brief), step, optionId, completed, activeId }));
      storageAvailable = true;
    } catch { storageAvailable = false; }
    const status = $('#draft-status');
    if (status) status.textContent = storageAvailable ? 'Draft saved on this device' : 'Storage unavailable — download a backup before leaving';
  }
  function persistHomes(next) {
    if (!savedReadable) { notify('Existing saved data could not be read safely. It has not been changed. Export your current home as a backup.'); return false; }
    try { localStorage.setItem(savedKey, JSON.stringify(next)); savedHomes = next; return true; }
    catch { storageAvailable = false; notify('Could not save on this device. Download a JSON backup instead.'); return false; }
  }
  function setRoute(route) {
    if (location.hash === '#' + route) render();
    else location.hash = route;
  }
  function title(eyebrow, heading, text = '') {
    return `<div class="page-heading"><p class="eyebrow">${eyebrow}</p><h1>${heading}</h1>${text ? `<p class="lede">${text}</p>` : ''}</div>`;
  }
  function homePage() {
    return `<section class="hero">
      <div class="hero-copy"><p class="eyebrow"><span class="eyebrow-line"></span> A little closer to home</p>
      <h1>Not just a house.<br><em>Your kind of home.</em></h1>
      <p>From your first idea to a clearer plan. Shape a home around your family, your budget and the Indian way of living.</p>
      <div class="actions"><a class="button" href="#brief">Let’s plan my home ${icon('arrow')}</a><button class="text-button" data-action="sample">Explore a sample home ↗</button></div>
      <div class="hero-trust"><span>${icon('check')} No sign-up</span><span>${icon('check')} Private on your device</span><span>${icon('check')} Free to explore</span></div></div>
      <div class="hero-scene"><span class="scene-kicker">A home with Indian roots</span>${houseArt('kerala', true)}<div class="scene-note"><span class="note-icon">${icon('leaf')}</span><span>Space for your traditions.<br><strong>Room for your tomorrow.</strong></span></div><small class="art-disclaimer">Architectural illustration · not a generated project render</small></div>
    </section>
    <section class="promise-strip" aria-label="What you can plan">
      ${[['plan', 'Your family, first', 'Rooms for the way you actually live'], ['wallet', 'A clearer budget', 'Know the allowances and exclusions'], ['sun', 'Tradition, thoughtfully', 'Indian styles & optional Vaastu checks'], ['shield', 'A practical next step', 'Take a useful brief to your architect']].map(([i, h, p]) => `<div>${icon(i)}<span><strong>${h}</strong><small>${p}</small></span></div>`).join('')}
    </section>
    <section class="section"><div class="section-heading"><div><p class="eyebrow">Familiar at heart. Personal by design.</p><h2>Find your Indian expression</h2></div><span class="muted">Choose a feeling. Make it yours.</span></div>
    <div class="style-grid">${N.styles.map(s => `<button class="style-card" data-action="start-style" data-style="${s.id}"><div class="style-art style-${s.id}">${houseArt(s.id)}</div><span class="style-copy"><span class="style-title">${s.name} <span aria-hidden="true">↗</span></span><span class="muted">${s.region}</span></span></button>`).join('')}</div></section>
    <section class="how-section section"><div><p class="eyebrow">Less overwhelm. More clarity.</p><h2>A big dream.<br>Three simple beginnings.</h2><p>You do not need to know every construction term. We’ll help you ask the right questions.</p><a class="text-link" href="#brief">Start with what you know ${icon('arrow')}</a></div><ol class="how-list"><li><span>01</span><div><h3>Tell us about your life</h3><p>Your plot, family, traditions and must-haves.</p></div></li><li><span>02</span><div><h3>Explore what could work</h3><p>Compare concept layouts and an honest planning budget.</p></div></li><li><span>03</span><div><h3>Move forward, better prepared</h3><p>Save your ideas, share a brief and track the professional checks ahead.</p></div></li></ol></section>
    <section class="soft-callout"><div>${icon('home')}<h2>Your home starts with you.</h2><p>A 30 × 50 plot. A place for morning pooja. A kitchen that brings everyone together. Let’s start there.</p></div><a class="button" href="#brief">Create my home brief ${icon('arrow')}</a></section>
    ${footer()}`;
  }
  function footer() {
    return `<footer class="footer"><strong>BuildMyNest</strong><p>Made for the way India calls a place home.</p><p>Concept planning only. Not sanctioned drawings, a contractor quotation, structural engineering or a substitute for qualified local professionals.</p><div class="footer-links"><a href="#privacy">Privacy & app help</a><a href="reference-studio.html">Visual reference studio ↗</a></div></footer>`;
  }
  function numberField(key, label, help = '') {
    const measured = dimensions.includes(key), [min, max] = N.constraints[key];
    return `<label class="field" for="${key}"><span>${label}</span><input id="${key}" name="${key}" data-field="${key}" type="number" inputmode="decimal" step="${['bedrooms', 'bathrooms'].includes(key) ? '1' : 'any'}" min="${measured ? N.measure(min, brief.unit) : min}" max="${measured ? N.measure(max, brief.unit) : max}" value="${measured ? N.measure(brief[key], brief.unit) : brief[key]}" required ${help ? `aria-describedby="${key}-help"` : ''}>${help ? `<small id="${key}-help">${help}</small>` : ''}</label>`;
  }
  function selectField(key, label, choices, help = '') {
    return `<label class="field" for="${key}"><span>${label}</span><select id="${key}" name="${key}" data-field="${key}">${choices.map(choice => { const [value, name] = Array.isArray(choice) ? choice : [choice, choice]; return `<option value="${escape(value)}" ${brief[key] === value ? 'selected' : ''}>${escape(name)}</option>`; }).join('')}</select>${help ? `<small>${help}</small>` : ''}</label>`;
  }
  function checkField(key, label, help) {
    return `<label class="check-card"><input type="checkbox" data-field="${key}" ${brief[key] ? 'checked' : ''}><span><strong>${label}</strong><small>${help}</small></span><span class="check-mark" aria-hidden="true">✓</span></label>`;
  }
  function briefPage() {
    const names = ['Your plot', 'Your people', 'Your style', 'Your budget'];
    let content = '';
    if (step === 0) content = `<div class="section-heading"><div><span class="step-kicker">01 / THE STARTING POINT</span><h2>Tell us about your plot</h2><p>Start with approximate measurements. A survey comes before final design.</p></div>${icon('plan')}</div>
      <label class="field" for="name"><span>What shall we call your home?</span><input id="name" data-field="name" maxlength="80" value="${escape(brief.name)}" required autocomplete="off"></label>
      <div class="field-grid">${selectField('city', 'City / nearest city', Object.keys(N.cities), 'Changing city resets the starter rate. Review it on the budget step. Local building rules are not checked.')}${selectField('unit', 'Measurement unit', [['ft', 'Feet (ft)'], ['m', 'Metres (m)']])}</div>
      <div class="field-grid">${numberField('width', 'Plot width · ' + brief.unit, 'The edge along the road')}${numberField('depth', 'Plot depth · ' + brief.unit, 'From the road toward the rear')}</div>
      ${selectField('road', 'Which cardinal side has the road?', ['North', 'East', 'South', 'West'], 'Use a survey or compass. Diagonal / corner roads need a custom professional layout.')}
      <details class="form-details"><summary>Site gaps / setbacks <span>Review these before planning</span></summary><p class="notice">These are illustrative gaps, not legal defaults. Confirm required setbacks with your local architect / authority.</p><div class="field-grid">${numberField('front', 'Front · ' + brief.unit)}${numberField('rear', 'Rear · ' + brief.unit)}${numberField('left', 'Left, seen from road · ' + brief.unit)}${numberField('right', 'Right, seen from road · ' + brief.unit)}</div></details>
      <details class="form-details"><summary>Already have a short brief?</summary><label class="field" for="quick-brief"><span>Optional English brief</span><textarea id="quick-brief" maxlength="2000" placeholder="40 × 60 ft, 3 BHK, east facing, Kochi, budget 60 lakh, pooja, parking"></textarea></label><button class="button outline small" type="button" data-action="parse">Apply recognised details</button><p class="muted">A keyword helper, not AI. Unsupported requests are not designed automatically.</p></details>`;
    if (step === 1) content = `<span class="step-kicker">02 / SPACE FOR YOUR PEOPLE</span><h2>How does your family live?</h2><p>Choose what matters. We’ll tell you honestly if it does not fit.</p>
      <div class="field-grid">${numberField('bedrooms', 'Bedrooms', '1–4 on a single floor')}${numberField('bathrooms', 'Bathrooms', 'Common-access zones; attached layouts need custom design')}</div>
      <h3>The little things that make it home</h3><div class="check-grid">
      ${checkField('pooja', 'A place for pooja', 'A dedicated prayer-space zone')}
      ${checkField('utility', 'A practical utility', 'Laundry and everyday household needs')}
      ${checkField('parking', 'Space for one car', 'Uncovered 8.5 × 16 ft allowance at the front')}
      ${checkField('accessible', 'Plan for easier movement', 'Wider circulation; detailed accessibility review still needed')}
      ${checkField('stairs', 'Keep tomorrow in mind', 'Reserve a future stair zone, not an extra floor')}
      ${checkField('courtyard', 'An open aangan', 'Reserve an open-to-sky courtyard in every option')}</div>
      <label class="field" for="notes"><span>Anything else your architect should know?</span><textarea id="notes" data-field="notes" maxlength="2000" placeholder="Parents on the ground floor, a quiet work corner, a large kitchen…">${escape(brief.notes)}</textarea><small>These notes go in your brief. They are not automatically satisfied by the layout generator.</small></label>`;
    if (step === 2) content = `<span class="step-kicker">03 / ROOTED IN YOUR TASTE</span><h2>What feels like home?</h2><p>Indian character, interpreted for your family. These are style directions, not construction specifications.</p>
      <div class="style-grid brief-styles">${N.styles.map(s => `<button type="button" class="style-card ${brief.style === s.id ? 'chosen' : ''}" data-action="choose-style" data-style="${s.id}" aria-pressed="${brief.style === s.id}"><div class="style-art style-${s.id}">${houseArt(s.id)}</div><span class="style-copy"><span class="style-title">${s.name}<span aria-hidden="true">${brief.style === s.id ? '✓' : '+'}</span></span><span class="muted">${s.region}</span></span></button>`).join('')}</div>
      <div class="notice">${escape(N.styles.find(s => s.id === brief.style).note)}</div>
      ${selectField('vastu', 'How would you like to approach Vaastu?', [['off', 'Not a priority for me'], ['balanced', 'Consider it alongside practical needs'], ['priority', 'Prioritise directional matches']])}
      <p class="muted">Optional cultural preferences, not scientific, safety or approval checks. We assess only kitchen, primary-bedroom and requested pooja-zone directions. No guarantee of full Vaastu compliance.</p>`;
    if (step === 3) content = `<span class="step-kicker">04 / DREAM WITH YOUR EYES OPEN</span><h2>Let’s talk about the budget</h2><p>A useful range starts with a clear scope. Your land cost is separate.</p>
      <div class="budget-input">${numberField('budget', 'My project budget · ₹ lakh', 'For the selected single-floor scope, excluding land')}</div>
      ${selectField('quality', 'Specification level', [['standard', 'Thoughtful essentials · standard'], ['premium', 'An elevated everyday · premium (+20%)'], ['signature', 'More bespoke finishes · signature (+45%)']])}
      <div class="notice">City rates are illustrative starter assumptions, not surveyed or live market prices. Enter a recent local contractor rate below. Premium and style factors are applied separately.</div>
      ${numberField('baseRate', 'Base construction rate · ₹ / sq ft', 'Before style and quality adjustments; covers the construction categories shown in your budget')}
      ${checkField('interiors', 'Include basic interiors allowance', '₹450 / covered sq ft at standard level; appliances and loose furniture excluded')}
      <div class="field-grid">${numberField('contingency', 'Contingency · %', 'A buffer for uncertainty, not a guarantee')}${numberField('tax', 'User-set tax allowance · %', '0 means taxes NOT assessed. Confirm actual GST / tax treatment.')}</div>
      <div class="brief-recap"><strong>Your brief at a glance</strong><p>${escape(brief.city)} · ${N.measure(brief.width, brief.unit)} × ${N.measure(brief.depth, brief.unit)} ${brief.unit} · ${brief.bedrooms} bedrooms · ${brief.bathrooms} bathrooms</p><p>${Object.keys(featureNames).filter(k => brief[k]).map(k => featureNames[k]).join(' · ') || 'Essential rooms only'}</p></div>`;
    return `${title('Your home, one thoughtful choice at a time', 'Let’s make room for your life.')}
      <div class="brief-layout"><aside class="brief-sidebar"><ol class="step-list">${names.map((name, i) => `<li class="${step === i ? 'current' : step > i ? 'done' : ''}" ${step === i ? 'aria-current="step"' : ''}><span>${step > i ? '✓' : '0' + (i + 1)}</span><div><strong>${name}</strong><small>${['Where it all begins', 'Rooms for real life', 'Indian at heart', 'Clarity before commitment'][i]}</small></div></li>`).join('')}</ol><div class="sidebar-note">${icon('shield')}<p>Your details stay on this device. Download a backup to keep them safe.</p></div></aside>
      <form id="brief-form" class="panel brief-form"><div class="mobile-progress"><span>Step ${step + 1} of 4 · ${names[step]}</span><progress value="${step + 1}" max="4" aria-label="Home brief progress"></progress></div>${content}
      <div id="form-errors" class="form-errors" role="alert" tabindex="-1" hidden></div>
      <div class="form-actions">${step ? '<button type="button" class="button outline" data-action="back">← Back</button>' : '<a class="text-link" href="#home">← Discover</a>'}<button class="button" type="submit">${step === 3 ? 'Explore my home' : 'Continue'} ${icon('arrow')}</button></div>
      <small id="draft-status" class="draft-status">${storageAvailable ? 'Draft saved on this device' : 'Storage unavailable — download a backup before leaving'}</small></form></div>${footer()}`;
  }
  function captureForm() {
    main.querySelectorAll('[data-field]').forEach(el => {
      const key = el.dataset.field;
      if (key === 'unit') return;
      if (el.type === 'checkbox') brief[key] = el.checked;
      else if (el.type === 'number') {
        const number = el.value === '' ? NaN : Number(el.value);
        if (dimensions.includes(key)) {
          // Preserve exact canonical feet when re-reading rounded metre displays.
          if (number !== N.measure(brief[key], brief.unit)) {
            const [min, max] = N.constraints[key];
            brief[key] = number === N.measure(min, brief.unit) ? min : number === N.measure(max, brief.unit) ? max : number / (brief.unit === 'm' ? .3048 : 1);
          }
        } else brief[key] = number;
      } else brief[key] = el.value;
    });
  }
  function planSvg(model, b = brief, mini = false) {
    const { width: W, depth: D } = b, c = N.compass(b.road);
    const measure = value => N.measure(value, b.unit);
    const rooms = model.rooms.map(r => {
      const x = b.left + r.x, y = D - model.frontUsed - r.y - r.d;
      const cx = x + r.w / 2, cy = y + r.d / 2;
      const words = r.name === 'Primary bedroom' ? ['Primary', 'bedroom'] : r.name === 'Living + dining' ? ['Living +', 'dining'] : r.name === 'Future stair zone' ? ['Future', 'stair zone'] : [r.name];
      let furniture = '';
      if (r.type === 'bedroom') furniture = `<rect x="${cx - 2.5}" y="${y + .7}" width="5" height="6.3" rx=".25" fill="#ffffff88" stroke="#9d8276" stroke-width=".07"/><path d="M${cx - 2.5} ${y + 2.2}h5" stroke="#9d8276" stroke-width=".07"/>`;
      if (r.type === 'kitchen') furniture = `<path d="M${x + .5} ${y + r.d - .5}V${y + .5}h${r.w - 1}v1.8h-${r.w - 2.8}v${r.d - 2.8}Z" fill="#8aa18b55" stroke="#6e8b72" stroke-width=".07"/>`;
      if (r.type === 'court') furniture = `<circle cx="${cx}" cy="${cy - 1}" r="2" fill="#89ab78"/><circle cx="${cx + .8}" cy="${cy - 1.6}" r="1.3" fill="#719963"/>`;
      if (r.type === 'stairs') furniture = Array.from({ length: 9 }, (_, i) => `<path d="M${x + .6} ${y + .6 + i * .8}h${r.w - 1.2}" stroke="#a19bb4" stroke-width=".1"/>`).join('');
      const door = r.entry === 'left' || r.entry === 'right' ? `<path d="M${r.entry === 'left' ? x : x + r.w} ${cy - 1.4}v2.8" stroke="#f6f3eb" stroke-width=".5"/>` : r.entry === 'front' ? `<path d="M${cx - 1.4} ${y + r.d}h2.8" stroke="#f6f3eb" stroke-width=".5"/>` : '';
      return `<g><rect x="${x}" y="${y}" width="${r.w}" height="${r.d}" fill="${r.color}" stroke="#667266" stroke-width="${r.type === 'passage' ? '.08' : '.25'}"/>${!mini ? furniture + door : ''}${r.type !== 'passage' && !mini ? `<g text-anchor="middle" fill="#293e34" font-family="Arial,sans-serif" font-size="1.03">${words.map((word, i) => `<text x="${cx}" y="${cy + (i - (words.length - 1) / 2) * 1.13}">${escape(word)}</text>`).join('')}<text x="${cx}" y="${cy + (words.length === 2 ? 2 : 1.5)}" font-size=".82">${measure(r.w)} × ${measure(r.d)}</text></g>` : ''}</g>`;
    }).join('');
    return `<svg class="concept-plan" viewBox="-5 -6 ${W + 10} ${D + 15}" xmlns="http://www.w3.org/2000/svg" ${mini ? 'aria-hidden="true"' : 'role="img" aria-label="Concept site and floor plan. Road at bottom, cardinal directions labelled. Dimensions include wall allowances."'}><rect x="0" y="0" width="${W}" height="${D}" rx=".3" fill="#eaf0e3" stroke="#a6b199" stroke-width=".16" stroke-dasharray=".6 .4"/>${rooms}
      ${b.parking ? `<rect x="${b.left}" y="${D - 16}" width="8.5" height="16" rx=".5" fill="#deded4" stroke="#8d9685" stroke-width=".12"/><rect x="${b.left + 1}" y="${D - 14.2}" width="6.5" height="12" rx="1" fill="#faf8f0" stroke="#819181" stroke-width=".1"/>${!mini ? `<text x="${b.left + 4.25}" y="${D - 7}" text-anchor="middle" font-size="1">Parking</text>` : ''}` : ''}
      ${!mini ? `<g font-family="Arial,sans-serif" font-size="1.15" text-anchor="middle" fill="#345141"><text x="${W / 2}" y="-3.2">${measure(W)} ${b.unit} plot width · ${c.top}</text><text x="${W + 2.7}" y="${D / 2}">${c.right}</text><text x="-2.7" y="${D / 2}">${c.left}</text><text x="${W / 2}" y="${D + 2}">${b.road} road · ${c.bottom}</text><text x="${W / 2}" y="${D + 6}">${measure(D)} ${b.unit} plot depth · single floor</text></g><path d="M0 ${D + 3.7}h${W}" stroke="#c2c4b8" stroke-width=".2"/>` : ''}</svg>`;
  }
  function modelResult() {
    const result = N.plans(brief);
    const selected = result.options.find(o => o.id === optionId) || result.options[0];
    if (selected) optionId = selected.id;
    return { result, selected };
  }
  function budgetBadge(e) {
    return { within: ['within', 'Range within your budget'], close: ['close', 'Budget needs a closer look'], over: ['over', 'Range above your budget'] }[e.budgetStatus];
  }
  function summary(model) {
    const [cls, text] = budgetBadge(model.estimate);
    return `<div class="stat-grid"><div><small>Covered concept area</small><strong>${Math.round(model.coveredArea).toLocaleString('en-IN')} <span>sq ft</span></strong><small>${(model.coveredArea * .09290304).toFixed(1)} sq m · not carpet area</small></div><div><small>Selected-scope planning range</small><strong>${N.money(model.estimate.low, true)} <span>–</span> ${N.money(model.estimate.high, true)}</strong><small class="status-text ${cls}">${text}</small></div><div><small>Your project budget</small><strong>₹${brief.budget} <span>lakh</span></strong><small>Land excluded · ${brief.tax ? 'user-set tax allowance' : 'taxes not assessed'}</small></div></div>`;
  }
  function workspacePage() {
    const { result, selected: model } = modelResult();
    if (!model) return `${title('Let’s make space for the essentials', 'This brief needs a little rethinking.')}<section class="panel empty-state">${icon('plan')}<h2>We won’t squeeze your life into an unsuitable plan.</h2>${result.errors.map(error => `<p>${escape(error)}</p>`).join('')}<div class="actions"><button class="button" data-action="revise">Review rooms & plot ${icon('arrow')}</button><button class="button outline" data-action="export">Download my brief</button></div></section>${footer()}`;
    return `<div class="workspace-heading">${title('Your home, taking shape', escape(brief.name), `${escape(brief.city)} · ${N.measure(brief.width, brief.unit)} × ${N.measure(brief.depth, brief.unit)} ${brief.unit} · ${brief.bedrooms} bedrooms · ${N.styles.find(s => s.id === brief.style).name}`)}<button class="button outline small" data-action="edit">Edit brief ${icon('plan')}</button></div>
      <div class="concept-banner">${icon('leaf')}<span>A thoughtful starting point, not a construction-ready design. Your local architect will turn these zones into a safe, approved home.</span></div>
      ${summary(model)}
      <section class="option-section"><div class="section-heading"><div><h2>A few ways to call it home</h2><p>Every available option retains your selected room requirements.</p></div></div>
      ${result.notes.map(note => `<p class="notice">${escape(note)}</p>`).join('')}
      <div class="option-grid">${result.options.map(o => `<button class="option-card ${o.id === model.id ? 'chosen' : ''}" data-action="option" data-option="${o.id}" aria-pressed="${o.id === model.id}"><div class="mini-plan">${planSvg(o, brief, true)}</div><span><strong>${o.name}</strong><small>${o.tag}</small><span class="option-price">${N.money(o.estimate.low, true)}–${N.money(o.estimate.high, true)}</span><small>${o.vastu.enabled ? o.vastu.matched + '/' + o.vastu.total + ' directional preferences match' : 'Vaastu checks off'}</small></span><span class="option-check" aria-hidden="true">${o.id === model.id ? '✓' : '+'}</span></button>`).join('')}</div></section>
      <div class="workspace-layout"><section class="panel workspace-panel"><div class="workspace-tabs" role="group" aria-label="Project views">${Object.entries(tabs).map(([key, label]) => `<button data-action="tab" data-tab="${key}" class="${tab === key ? 'active' : ''}" aria-pressed="${tab === key}">${label}</button>`).join('')}</div><div id="workspace-content">${tab === 'plan' ? planPanel(model) : tab === 'budget' ? budgetPanel(model) : tab === 'vastu' ? vastuPanel(model) : journeyPanel()}</div></section>
      <aside class="workspace-aside"><div class="panel next-card"><p class="eyebrow">Your next good step</p><h3>Take your ideas further.</h3><p>Keep a copy, talk it through with family, then bring your brief to a local professional.</p><button class="button full" data-action="save">Save this home ${icon('check')}</button><a class="button outline full" href="#report">Architect brief / PDF ↗</a><button class="text-button" data-action="export">Download project backup ↓</button><a class="text-link" target="_blank" rel="noopener noreferrer" href="${shareLink(model)}">Share summary on WhatsApp ↗</a><small>You choose the recipient and review before sending. Notes and checklist details are not included.</small></div><div class="local-note">${icon('sun')}<h3>A note for ${escape(brief.city)}</h3><p>${escape(N.cities[brief.city].climate)}</p></div><a class="reference-link" href="reference-studio.html">Explore visual references ↗<small>Separate inspiration studio · not your exact plan</small></a></aside></div>${footer()}`;
  }
  function planPanel(model) {
    return `<div class="section-heading"><div><p class="eyebrow">Concept option · ${model.name}</p><h2>Room for your everyday.</h2></div><button class="text-button" data-action="zoom">Enlarge plan ↗</button></div><p>${model.description}</p>
      <div class="plan-scroll" id="plan-scroll" tabindex="0" role="region" aria-label="Concept plan, scroll when enlarged">${planSvg(model)}</div>
      <div class="plan-legend"><span><i style="--swatch:#ead9bb"></i>Living</span><span><i style="--swatch:#ead8cf"></i>Bedrooms</span><span><i style="--swatch:#d6e3d5"></i>Kitchen</span><span><i style="--swatch:#d9e7e7"></i>Services</span></div>
      <h3>Your space schedule</h3><p class="muted">Gross zone dimensions include wall allowances, not final clear room sizes. Pooja, courtyard and stair zones are allowances, not detailed designs.</p><div class="table-scroll"><table><caption class="sr-only">Room dimensions for ${model.name}</caption><thead><tr><th scope="col">Space</th><th scope="col">Zone dimensions · ${brief.unit}</th><th scope="col">Area · sq ft</th></tr></thead><tbody>${model.rooms.map(r => `<tr><th scope="row">${r.name}</th><td>${N.measure(r.w, brief.unit)} × ${N.measure(r.d, brief.unit)}</td><td>${Math.round(r.w * r.d)}</td></tr>`).join('')}</tbody></table></div>
      <details class="review-details"><summary>What still needs professional review</summary><ul>${model.warnings.map(w => `<li>${w}</li>`).join('')}</ul></details>`;
  }
  function budgetPanel(model) {
    const e = model.estimate, [cls, text] = budgetBadge(e);
    return `<p class="eyebrow">No mystery totals</p><h2>A budget you can talk through.</h2><div class="budget-range"><small>Indicative selected-scope range</small><strong>${N.money(e.low, true)} – ${N.money(e.high, true)}</strong><span class="badge ${cls}">${text}</span></div>
      <p>The working allowance is <strong>${N.money(e.total)}</strong>. The range is −15% to +25%, a planning buffer rather than a statistically validated confidence interval.</p>
      <div class="notice">Not a quotation. Base rate ₹${brief.baseRate.toLocaleString('en-IN')}/sq ft × ${brief.quality} factor × ${N.styles.find(s => s.id === brief.style).factor.toFixed(2)} style factor = <strong>₹${Math.round(e.rate).toLocaleString('en-IN')}/covered sq ft</strong>. City defaults and category splits are illustrative, not verified market data.</div>
      <div class="cost-lines">${e.lines.map(line => `<div><span>${line.name}</span><strong>${N.money(line.amount)}</strong></div>`).join('')}<div class="cost-total"><span>Selected-scope working allowance</span><strong>${N.money(e.total)}</strong></div></div>
      <h3>Outside this estimate</h3><ul class="clean-list">${e.exclusions.map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="muted">External works start at the greater of ₹60,000 or ₹45/plot sq ft; uncovered parking adds ₹550 × 136 sq ft when selected. Basic interiors use ₹450/covered sq ft × quality factor. Fees use 5% of construction. These are editable-scope assumptions, not quantity-surveyed costs.</p>
      <div class="actions"><button class="button outline" data-action="edit-budget">Adjust budget & rate ${icon('arrow')}</button></div>`;
  }
  function vastuPanel(model) {
    const review = model.vastu;
    if (!review.enabled) return `<div class="empty-state">${icon('sun')}<h2>A home on your terms.</h2><p>You chose not to prioritise Vaastu. No preference score is being applied.</p><button class="button outline" data-action="edit-style">Change my preference</button></div>`;
    return `<p class="eyebrow">Tradition with transparency</p><h2>Vaastu, without the guesswork.</h2><p><strong>${review.matched} of ${review.total}</strong> limited directional preferences match this concept. This is not a full Vaastu assessment or certification.</p>
      <div class="notice">Road: ${brief.road}. ${brief.vastu === 'priority' ? 'Options are ranked by directional matches.' : 'Directional matches help choose a mirrored / reordered variant.'} All directions use the labelled site compass—not a fixed screen position.</div>
      <div class="vastu-list">${review.checks.map(c => `<article class="vastu-check"><span class="result-symbol ${c.match ? 'match' : 'discuss'}" aria-hidden="true">${c.match ? '✓' : '↗'}</span><div><h3>${c.label}</h3><span class="badge ${c.match ? 'within' : 'close'}">${c.match ? 'Directional match' : 'Discuss an alternative'}</span><p>${c.reason}</p></div></article>`).join('')}</div>
      <p class="muted">These are optional cultural preferences. Traditions vary. No scientific, structural, health or approval claims are made. Entrance subdivisions, detailed toilet positions and other rules are not assessed. Prioritise safe access, daylight, ventilation and local requirements.</p><button class="button outline" data-action="edit-style">Adjust Vaastu preference</button>`;
  }
  function journeyPanel(print = false) {
    const percent = Math.round(completed.length / N.checklist.length * 100);
    return `<p class="eyebrow">From first idea to informed action</p><h2>Your home-building companion.</h2><p>One clear next step is better than a hundred unanswered questions.</p><div class="journey-progress"><strong>${completed.length} / ${N.checklist.length} marked complete</strong><progress max="100" value="${percent}" aria-label="Your self-reported checklist progress">${percent}%</progress><small>Your tracking only. Ticking a box does not verify a document, professional qualification or approval.</small></div>
      ${[...new Set(N.checklist.map(c => c.stage))].map(stage => `<section class="journey-stage"><h3>${stage}</h3>${N.checklist.filter(c => c.stage === stage).map(c => `<label class="journey-item"><input type="checkbox" data-check="${c.id}" ${completed.includes(c.id) ? 'checked' : ''} ${print ? 'disabled' : ''}><span><strong>${c.title}</strong><small>${c.detail}</small></span></label>`).join('')}</section>`).join('')}`;
  }
  function currentProject() {
    const p = N.project(brief, optionId, completed);
    if (activeId) p.id = activeId;
    return p;
  }
  function saveHome() {
    const p = currentProject(), next = [...savedHomes], index = next.findIndex(x => x.id === p.id);
    if (index >= 0) next[index] = p;
    else if (next.length >= 50) { notify('You have 50 saved homes. Export and remove a saved copy before adding another.'); return; }
    else next.unshift(p);
    if (persistHomes(next)) { activeId = p.id; persistDraft(); notify('Home saved on this device. Download a backup to keep it safe.'); }
  }
  function shareLink(model) {
    const text = `My BuildMyNest concept: ${brief.name}\n${brief.city} · ${N.measure(brief.width, brief.unit)} × ${N.measure(brief.depth, brief.unit)} ${brief.unit} · ${brief.bedrooms} bedrooms\nOption: ${model.name}\nPlanning range: ${N.money(model.estimate.low, true)}–${N.money(model.estimate.high, true)}. Land excluded; ${brief.tax ? 'user-set tax allowance only' : 'taxes not assessed'}.\nConcept only. Needs a local architect, engineering and approvals.`;
    return 'https://wa.me/?text=' + encodeURIComponent(text);
  }
  function exportHome(p = currentProject()) {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = 'BuildMyNest-' + p.brief.name.replace(/[^a-zA-Z0-9-]/g, '-').slice(0, 50) + '.json';
    link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function loadHome(p) {
    brief = N.cleanBrief(p.brief); completed = [...p.completed]; optionId = p.optionId; activeId = p.id; step = 0; tab = 'plan'; persistDraft(); setRoute('workspace');
  }
  function savedPage() {
    return `<div class="workspace-heading">${title('Ideas worth coming back to', 'A place for your possibilities.', 'Saved on this browser only. Keep a JSON backup to move between devices.')}<div class="actions"><button class="button outline small" data-action="import">Import backup ↑</button><button class="button small" data-action="new">New home +</button></div></div>
      ${!savedReadable ? '<p class="notice">Your saved data could not be read safely. Existing data has not been overwritten. You can still work on and export your current brief.</p>' : ''}
      ${savedHomes.length ? `<div class="saved-grid">${savedHomes.map(p => `<article class="panel saved-card"><div class="saved-art">${houseArt(p.brief.style)}</div><p class="eyebrow">${escape(p.brief.city)} · ${p.brief.bedrooms} bedrooms</p><h2>${escape(p.brief.name)}</h2><p>${N.measure(p.brief.width, p.brief.unit)} × ${N.measure(p.brief.depth, p.brief.unit)} ${p.brief.unit} · ${N.styles.find(s => s.id === p.brief.style).name}</p><small>Saved ${escape(new Date(p.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }))}</small><div class="actions"><button class="button small" data-action="open" data-id="${p.id}">Open home ${icon('arrow')}</button><button class="text-button" data-action="duplicate" data-id="${p.id}">Duplicate</button></div><div class="saved-tools"><button class="text-button" data-action="export-saved" data-id="${p.id}">Backup ↓</button><button class="text-button remove-button" data-action="delete" data-id="${p.id}">Remove</button></div></article>`).join('')}</div>` : `<section class="empty-state panel">${icon('home')}<h2>Your first home idea belongs here.</h2><p>Save a concept from My home, or import a BuildMyNest backup.</p><a class="button" href="#brief">Start my brief ${icon('arrow')}</a></section>`}
      <p class="notice">Have designs from the original version? They remain in the <a class="text-link" href="reference-studio.html#saved">reference studio’s saved section ↗</a> on the same browser and site origin.</p>${footer()}`;
  }
  function reportPage() {
    const { selected: model } = modelResult();
    if (!model) return workspacePage();
    return `<div class="report-actions actions"><button class="button" data-action="print">Print / Save PDF ↓</button><a class="button outline" href="#workspace">Back to my home</a><button class="text-button" data-action="export">Download editable backup</button></div>
      <article class="architect-report"><p class="eyebrow">BuildMyNest · Professional conversation starter</p><h1>${escape(brief.name)}</h1><p>Prepared ${new Date().toLocaleDateString('en-IN')} · ${escape(brief.city)} · Single-floor concept</p><div class="notice"><strong>NOT FOR CONSTRUCTION OR APPROVAL.</strong> Use this as a family brief for qualified local professionals. No site survey, bylaw verification, structural engineering or quantity survey has been performed.</div>
      <h2>Our family brief</h2><p>Plot: ${N.measure(brief.width, brief.unit)} × ${N.measure(brief.depth, brief.unit)} ${brief.unit} (${Math.round(brief.width * brief.depth)} sq ft / ${(brief.width * brief.depth / 9).toFixed(1)} sq yd). Road: ${brief.road}.</p><p>Entered gaps: front ${N.measure(brief.front, brief.unit)}, rear ${N.measure(brief.rear, brief.unit)}, left ${N.measure(brief.left, brief.unit)}, right ${N.measure(brief.right, brief.unit)} ${brief.unit}. Actual reserved front: ${N.measure(model.frontUsed, brief.unit)} ${brief.unit}${brief.parking ? ' including parking allowance' : ''}.</p><p>${brief.bedrooms} bedrooms · ${brief.bathrooms} common bathrooms · ${N.styles.find(s => s.id === brief.style).name} · ${brief.quality} specification.</p><p>Selected needs: ${Object.keys(featureNames).filter(k => brief[k]).map(k => featureNames[k]).join(', ') || 'Essential rooms'}.</p><h3>Family notes — not automatically designed</h3><p class="preserve-lines">${escape(brief.notes || 'No additional notes entered.')}</p>
      <h2>Selected option: ${model.name}</h2>${planPanel(model).replace('<details class="review-details">', '<details class="review-details" open>')}${budgetPanel(model)}${vastuPanel(model)}${journeyPanel(true)}
      <h2>Questions for our architect</h2><ul><li>Are the site measurements, north direction and legal development rights confirmed?</li><li>Which local setback, FAR/FSI, parking, ventilation and approval requirements apply?</li><li>How should clear room sizes, privacy, daylight, accessible access and bathroom arrangements change?</li><li>What do the soil investigation, structural design, service designs and future-floor requirements imply?</li><li>What scope, specifications, taxes and exclusions should we use to compare quotations?</li></ul><p class="muted">Local note: ${escape(N.cities[brief.city].climate)}</p></article>`;
  }
  function privacyPage() {
    return `${title('Good homes begin with trust', 'Your ideas. Your device.')}
      <section class="panel prose"><h2>How your information is handled</h2><p>This planner has no account, analytics SDK, payment flow or application backend. Your brief, saved homes and checklist are stored in this browser’s local storage. Anyone using this browser profile may be able to see them.</p><p>Clearing browser data, private browsing or changing device/site address can remove or hide your saves. Download a JSON backup and keep it somewhere safe. Importing a backup creates an independent editable copy.</p><h2>What leaves your browser?</h2><p>The hosting provider receives normal web requests. If you choose WhatsApp sharing, a summary is placed in a WhatsApp URL; WhatsApp receives it when opened. Review before sending. Project JSON/PDF downloads contain your brief and notes—share those only with people you trust.</p><h2>Use it like an app</h2><p>On supported Android browsers, use Install app when offered or the browser’s install menu. On iPhone/iPad, open in Safari and use Share → Add to Home Screen. Availability depends on browser and hosting. HTTPS is required outside localhost.</p><p>The planner shell works offline after one complete online visit. Installation is optional. Visual reference-studio assets are separate and are not cached for offline use.</p><h2>What this tool is not</h2><p>It is not a native Android/iOS build, surveyed price service, sanctioned design, structural design, professional Vaastu certification or nationwide building-rules checker. English is currently the supported interface language.</p><a class="button" href="#brief">Back to my brief ${icon('arrow')}</a></section>${footer()}`;
  }
  function render() {
    const route = location.hash.slice(1) || 'home';
    main.innerHTML = route === 'brief' ? briefPage() : route === 'workspace' ? workspacePage() : route === 'saved' ? savedPage() : route === 'report' ? reportPage() : route === 'privacy' ? privacyPage() : homePage();
    document.body.classList.toggle('report-page', route === 'report');
    document.querySelectorAll('[data-nav]').forEach(a => {
      const active = a.dataset.nav === (route === 'report' ? 'workspace' : route);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = `${route === 'workspace' || route === 'report' ? brief.name : route === 'brief' ? 'Your home brief' : route === 'saved' ? 'Saved homes' : 'A home that feels like you'} · BuildMyNest`;
    persistDraft();
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.focus({ preventScroll: true });
  }
  function resetDraft(action) {
    brief = { ...N.defaults }; step = 0; completed = []; activeId = null; optionId = 'family'; tab = 'plan';
    persistDraft(); setRoute(action === 'sample' ? 'workspace' : 'brief');
  }
  function requestReset(action) {
    if (JSON.stringify(brief) === JSON.stringify(N.defaults) && !completed.length) { resetDraft(action); return; }
    pendingDelete = null; pendingReset = action;
    $('#confirm-title').textContent = action === 'sample' ? 'Explore a fresh sample home?' : 'Start a fresh home brief?';
    $('#confirm-dialog p').textContent = 'Your current draft will be replaced. Saved homes are unchanged. Cancel and download a backup first if you need to keep unsaved changes.';
    $('[data-action="cancel-delete"]').textContent = 'Keep current draft';
    $('[data-action="confirm-delete"]').textContent = action === 'sample' ? 'Open sample home' : 'Start new home';
    $('#confirm-dialog').showModal();
  }
  main.addEventListener('submit', event => {
    if (event.target.id !== 'brief-form') return;
    event.preventDefault(); captureForm();
    const errors = N.validate(brief);
    if (errors.length) {
      const box = $('#form-errors'); box.hidden = false; box.innerHTML = errors.map(e => `<p>${escape(e)}</p>`).join(''); box.focus(); return;
    }
    if (step < 3) { step++; persistDraft(); render(); }
    else { tab = 'plan'; persistDraft(); setRoute('workspace'); }
  });
  main.addEventListener('input', event => {
    if (event.target.matches('[data-field]')) { captureForm(); persistDraft(); }
  });
  main.addEventListener('change', event => {
    const target = event.target;
    if (target.dataset.field === 'unit') { captureForm(); brief.unit = target.value; persistDraft(); render(); }
    else if (target.dataset.field === 'city') { captureForm(); brief.baseRate = N.cities[brief.city].rate; persistDraft(); render(); }
    else if (target.dataset.check) {
      const id = target.dataset.check;
      if (target.checked && !completed.includes(id)) completed.push(id);
      if (!target.checked) completed = completed.filter(c => c !== id);
      persistDraft();
      if (activeId && savedHomes.some(p => p.id === activeId)) {
        const p = currentProject(); persistHomes(savedHomes.map(x => x.id === activeId ? p : x));
      }
      const scroll = window.scrollY; render(); window.scrollTo(0, scroll);
      const input = main.querySelector(`[data-check="${id}"]`); if (input) input.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action, saved = savedHomes.find(p => p.id === button.dataset.id);
    try {
      if (action === 'back') { captureForm(); step = Math.max(0, step - 1); persistDraft(); render(); }
      if (action === 'edit' || action === 'revise') { step = action === 'revise' ? 0 : step; setRoute('brief'); }
      if (action === 'edit-budget' || action === 'edit-style') { step = action === 'edit-budget' ? 3 : 2; setRoute('brief'); }
      if (action === 'choose-style') { captureForm(); brief.style = button.dataset.style; persistDraft(); render(); }
      if (action === 'start-style') { brief.style = button.dataset.style; step = 0; persistDraft(); setRoute('brief'); }
      if (action === 'sample' || action === 'new') requestReset(action);
      if (action === 'tab') { tab = button.dataset.tab; const y = window.scrollY; render(); window.scrollTo(0, y); main.querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true }); }
      if (action === 'option') { optionId = button.dataset.option; const y = window.scrollY; persistDraft(); render(); window.scrollTo(0, y); main.querySelector(`[data-option="${optionId}"]`).focus({ preventScroll: true }); }
      if (action === 'zoom') { const scroll = $('#plan-scroll'); const zoomed = scroll.classList.toggle('zoomed'); button.textContent = zoomed ? 'Fit to screen ↙' : 'Enlarge plan ↗'; scroll.focus({ preventScroll: true }); }
      if (action === 'save') saveHome();
      if (action === 'export') exportHome();
      if (action === 'export-saved' && saved) exportHome(saved);
      if (action === 'open' && saved) loadHome(saved);
      if (action === 'duplicate' && saved) { const copy = N.project({ ...saved.brief, name: saved.brief.name.slice(0, 70) + ' · copy' }, saved.optionId, saved.completed); loadHome(copy); activeId = null; persistDraft(); notify('Independent copy created. Save it to keep both homes.'); }
      if (action === 'delete' && saved) {
        pendingReset = null; pendingDelete = saved.id;
        $('#confirm-title').textContent = 'Remove this saved home?';
        $('#confirm-dialog p').textContent = 'This removes the saved copy on this device. Download a backup first if you need it.';
        $('[data-action="cancel-delete"]').textContent = 'Keep home';
        $('[data-action="confirm-delete"]').textContent = 'Remove saved home';
        $('#confirm-dialog').showModal();
      }
      if (action === 'cancel-delete') { pendingDelete = pendingReset = null; $('#confirm-dialog').close(); }
      if (action === 'confirm-delete') {
        if (pendingReset) {
          const target = pendingReset; pendingReset = null; $('#confirm-dialog').close(); resetDraft(target); return;
        }
        if (pendingDelete && persistHomes(savedHomes.filter(p => p.id !== pendingDelete))) {
          if (activeId === pendingDelete) activeId = null;
          persistDraft(); pendingDelete = null; $('#confirm-dialog').close(); render(); notify('Saved copy removed. Your current draft is unchanged.');
        }
      }
      if (action === 'import') $('#import-file').click();
      if (action === 'print') window.print();
      if (action === 'parse') {
        captureForm();
        const parsed = N.parseBrief($('#quick-brief').value);
        const next = { ...brief, ...parsed.patch };
        const errors = N.validate(next);
        if (errors.length) { notify('Nothing applied. ' + errors.join(' ')); return; }
        brief = next; persistDraft(); render();
        const box = $('#form-errors'); box.hidden = false; box.classList.add('parser-feedback'); box.innerHTML = `<strong>Applied: ${Object.keys(parsed.patch).filter(k => k !== 'baseRate').map(escape).join(', ') || 'no recognised fields'}.</strong>${parsed.warnings.map(w => `<p>${escape(w)}</p>`).join('')}`; box.focus();
      }
    } catch (error) { notify(error.message || 'Something could not be completed. Your existing saved homes are unchanged.'); }
  });
  $('#import-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 100000) throw new Error('Choose a BuildMyNest JSON file smaller than 100 KB.');
      const p = N.importProject(await file.text());
      loadHome(p); activeId = null; persistDraft(); notify('Backup imported as a new draft. Save it to keep a separate copy on this device.');
    } catch (error) { notify(error.message); }
    event.target.value = '';
  });
  function connectionStatus() {
    $('#connection').textContent = navigator.onLine ? 'Private by design' : 'Offline · on your device';
  }
  window.addEventListener('online', connectionStatus); window.addEventListener('offline', connectionStatus);
  window.addEventListener('hashchange', render);
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; $('#install-app').hidden = false; });
  $('#install-app').addEventListener('click', async () => {
    if (!installPrompt) return;
    try { await installPrompt.prompt(); }
    catch { notify('Installation was not completed. You can keep using the planner in your browser.'); }
    finally { installPrompt = null; $('#install-app').hidden = true; }
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* Core planning still works without offline support. */ });
  }
  connectionStatus(); render();
})();
