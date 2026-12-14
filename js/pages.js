/* Simple two-tab UI: Learn and Test. Settings (sync, text size, save code) behind the gear. */
(function () {
  'use strict';
  const AP = window.AP, { $, $$, esc, shuffle, sample, LESSONS, TICKETS } = AP;
  const main = $('#main');
  const S = () => AP.S();
  const GEAR = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
  const BOOK = '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/></svg>';
  const CHECKSQ = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/></svg>';

  /* ---------- shell ---------- */
  function shell(tab) {
    $('#tabs').innerHTML = `<a href="#/learn" class="${tab === 'learn' ? 'on' : ''}">${BOOK}<span>Learn</span></a><a href="#/test" class="${tab === 'test' ? 'on' : ''}">${CHECKSQ}<span>Test</span></a>`;
  }
  function setTop(title, back) {
    $('#top-title').textContent = title;
    const b = $('#back'); b.hidden = !back; b.onclick = () => { location.hash = back; };
    const c = AP.cloud.get(), cs = AP.cloud.status();
    $('#top-right').innerHTML = `<a href="#/settings" class="icon-btn" aria-label="Settings"><span class="sync-dot ${c ? (cs.err ? 'err' : 'on') : ''}"></span>${GEAR}</a>`;
    document.title = title + ' · A+ Prep';
  }
  AP.onSync = () => { const d = $('#top-right .sync-dot'); if (d) { const c = AP.cloud.get(), cs = AP.cloud.status(); d.className = 'sync-dot ' + (c ? (cs.err ? 'err' : 'on') : ''); } };
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') AP.closeModal(); });

  /* ---------- concept markup ---------- */
  function renderConcept(h) {
    h = h.replace(/<tb>([\s\S]*?)<\/tb>/g, (_, body) => {
      const rows = body.trim().split('\n').map((r) => r.split(';'));
      return `<div class="tbl-wrap"><table><thead><tr>${rows[0].map((c) => `<th>${c.trim()}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c.trim()}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    });
    h = h.replace(/<f>([\s\S]*?)<\/f>/g, '<code>$1</code>');
    h = h.replace(/<n>([\s\S]*?)<\/n>/g, '<div class="note tip">$1</div>').replace(/<t>([\s\S]*?)<\/t>/g, '<div class="note trap">$1</div>').replace(/<k>([\s\S]*?)<\/k>/g, '<div class="note key">$1</div>');
    return h;
  }
  function renderMap(m) {
    const node = (n) => { const [label, small, kids] = n; return `<li><b>${esc(label)}</b>${small ? ` <span class="dim">${esc(small)}</span>` : ''}${kids && kids.length ? `<ul>${kids.map(node).join('')}</ul>` : ''}</li>`; };
    return `<ul class="tree">${node(m)}</ul>`;
  }
  const isDone = (d) => { const r = S().les[d]; return !!(r && (r.done || (r.done !== false && r.best >= 80))); };
  const nextDay = () => { const L = LESSONS.find((l) => !isDone(l.day)); return L ? L.day : null; };
  const dueCards = () => AP.allDecks().reduce((a, k) => a + AP.deckStats(k).due, 0);
  const learnedPool = () => { const done = LESSONS.filter((l) => isDone(l.day)).map((l) => l.day); const days = done.length ? done : [nextDay() || 1]; return Object.values(AP.EX).filter((e) => e.src.lesson && days.includes(e.src.lesson)); };

  /* ======================= LEARN ======================= */
  function pageLearn() {
    setTop('Learn'); const nd = nextDay(), dc = dueCards(), doneN = LESSONS.filter((l) => isDone(l.day)).length;
    const row = (l) => { const r = S().les[l.day], d = isDone(l.day); return `<a class="day-row ${d ? 'done' : ''} ${l.day === nd ? 'next' : ''}" href="#/learn/${l.day}"><span class="num">${d ? '✓' : l.day}</span><span class="grow"><span class="t">${esc(l.title)}</span><span class="s">Day ${l.day}${r && r.tries ? ' · best ' + r.best + '%' : ''}</span></span><span class="chev">›</span></a>`; };
    main.innerHTML = `
      ${nd ? `<a class="hero-card" href="#/learn/${nd}"><span class="k">${doneN ? 'Continue' : 'Start here'} · Day ${nd} of 28</span><span class="t">${esc(AP.lesson(nd).title)}</span><span class="btn pri block">Open lesson</span></a>` : '<div class="hero-card"><span class="k">All 28 days done</span><span class="t">Now take the mock exams in Test.</span></div>'}
      <a class="list-btn" href="#/cards/${dc ? 'all' : AP.lesson(nd || 28).deck}"><span class="grow"><b>Flashcards</b><span class="s">${dc ? dc + ' cards due for review' : 'Today\'s deck: Day ' + (nd || 28)}</span></span><span class="chev">›</span></a>
      <div class="progress-line"><span>${doneN} of 28 days done</span><div class="progress ok"><i style="width:${Math.round((doneN / 28) * 100)}%"></i></div></div>
      <h2>Core 1 · 220-1201</h2><div class="list">${LESSONS.filter((l) => l.exam === 1).map(row).join('')}</div>
      <h2>Core 2 · 220-1202</h2><div class="list">${LESSONS.filter((l) => l.exam === 2).map(row).join('')}</div>
      <h2>Extra decks</h2><div class="list">${AP.allDecks().filter((k) => !k.day).map((k) => { const st = AP.deckStats(k); return `<a class="day-row" href="#/cards/${k.id}?cram=1"><span class="num sm">≡</span><span class="grow"><span class="t">${esc(k.name)}</span><span class="s">${k.cards.length} cards${st.due ? ' · ' + st.due + ' due' : ''}</span></span><span class="chev">›</span></a>`; }).join('')}</div>`;
  }
  function pageLesson(day) {
    const L = AP.lesson(day); if (!L) return notFound();
    setTop('Day ' + L.day, '#/learn'); const r = AP.lesRec(L.day);
    if (!r.seen) { r.seen = Date.now(); AP.save(); }
    const dk = AP.deck(L.deck), nx = AP.lesson(L.day + 1);
    main.innerHTML = `<div class="eyebrow">Day ${L.day} · Core ${L.exam}</div><h1>${esc(L.title)}</h1>
      <div class="card"><b>You will be able to</b><ul>${L.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>
      <div class="concept">${renderConcept(L.concept)}</div>
      <details class="card"><summary>Key terms (${dk.cards.length})</summary>${dk.cards.map((c) => `<div class="term"><b>${esc(c.f)}</b><span>${esc(c.b)}</span></div>`).join('')}</details>
      <details class="card"><summary>Summary map</summary>${renderMap(L.map)}</details>
      <div class="stack">
        <button class="btn ${isDone(L.day) ? '' : 'pri'} block" id="done">${isDone(L.day) ? '✓ Marked as done' : 'Mark Day ' + L.day + ' as done'}</button>
        <a class="btn block" href="#/test/day/${L.day}">Test Day ${L.day} (${AP.lessonEx(L.day).length} questions)</a>
        <a class="btn block" href="#/cards/${dk.id}">Flashcards for Day ${L.day}</a>
        ${nx ? `<a class="btn ghost block" href="#/learn/${nx.day}">Next: Day ${nx.day} ›</a>` : ''}
      </div>`;
    $('#done').onclick = () => { const rr = AP.lesRec(L.day); rr.done = !isDone(L.day); AP.save(true); AP.toast(rr.done ? 'Day ' + L.day + ' done.' : 'Unmarked.', rr.done ? 'ok' : ''); pageLesson(day); };
  }
  function pageDeck(id, q) {
    const back = '#/learn';
    if (id === 'all') { const cards = []; AP.allDecks().forEach((k) => k.cards.forEach((c) => { if (S().srs[c.id] && S().srs[c.id].due <= Date.now()) cards.push(c); })); setTop('Flashcards', back); return AP.runCards({ el: main, deck: { id: 'all', name: 'All due cards', cards }, newMax: 0, onQuit: () => { location.hash = back; } }); }
    const k = AP.deck(id); if (!k) return notFound();
    setTop('Flashcards', back); AP.runCards({ el: main, deck: k, cram: !!q.cram, onQuit: () => { location.hash = back; } });
  }

  /* ======================= TEST ======================= */
  const MOCKS = {
    c1check: { title: 'Core 1 checkpoint', desc: '40 questions · 40 min · Days 1–7', exam: 1, days: [1, 7], n: 40, min: 40, pass: 675 },
    c1: { title: 'Core 1 full mock', desc: '90 questions · 90 min · like 220-1201', exam: 1, days: [1, 14], n: 90, min: 90, pass: 675, weighted: true },
    c2check: { title: 'Core 2 checkpoint', desc: '40 questions · 40 min · Days 15–21', exam: 2, days: [15, 21], n: 40, min: 40, pass: 700 },
    c2: { title: 'Core 2 full mock', desc: '90 questions · 90 min · like 220-1202', exam: 2, days: [15, 28], n: 90, min: 90, pass: 700, weighted: true }
  };
  AP.MOCKS = MOCKS;
  const domName = (exam, code) => { const d = AP.DOMAINS[exam].find((x) => x[0] === code); return d ? d[0] + ' ' + d[1] : code; };
  function pageTest() {
    setTop('Test'); const mist = S().mist.filter((id) => AP.EX[id]).length;
    const btn = (h, t, s, right) => `<a class="list-btn" href="${h}"><span class="grow"><b>${t}</b><span class="s">${s}</span></span>${right || '<span class="chev">›</span>'}</a>`;
    main.innerHTML = `
      <div class="ready"><div><b>${AP.readiness(1)}%</b><span>Core 1 ready</span></div><div><b>${AP.readiness(2)}%</b><span>Core 2 ready</span></div></div>
      <h2>Practice</h2>
      ${btn('#/test/quick', 'Quick test', '20 questions from the days you have done')}
      ${btn('#/test/mistakes', 'Fix my mistakes', mist ? mist + ' questions to get right' : 'Nothing saved yet', mist ? `<span class="badge">${mist}</span>` : '')}
      <div class="list-btn"><span class="grow"><b>Test one day</b><select id="daypick"><option value="">Choose a day…</option>${LESSONS.map((l) => `<option value="${l.day}">Day ${l.day} · ${esc(l.title)}</option>`).join('')}</select></span></div>
      ${btn('#/test/tickets', 'Help-desk tickets', TICKETS.length + ' real-world scenarios')}
      <h2>Mock exams</h2>
      ${Object.entries(MOCKS).map(([k, M]) => { const r = S().mocks[k]; return btn('#/mock/' + k, M.title, M.desc, r ? `<span class="badge ${r.best >= M.pass ? 'ok' : 'bad'}">${r.best}</span>` : ''); }).join('')}
      <p class="dim small">Mock scores are estimated on the 100–900 scale. Pass: Core 1 = 675, Core 2 = 700. Book the real exam after two mocks above 750.</p>`;
    $('#daypick').onchange = (e) => { if (e.target.value) location.hash = '#/test/day/' + e.target.value; };
  }
  function runQuiz(items, title, back, onResult) {
    if (!items.length) { setTop(title, back); main.innerHTML = `<div class="empty"><p>No questions here yet.</p><a class="btn" href="${back}">Back</a></div>`; return; }
    setTop(title, back);
    AP.runSet({ el: main, items: shuffle(items), title, onResult, onQuit: () => { location.hash = back; } });
  }
  function pageQuick() { runQuiz(AP.pickWeighted(learnedPool(), 20), 'Quick test', '#/test'); }
  function pageMistakes() { runQuiz(S().mist.map((id) => AP.EX[id]).filter(Boolean).slice(0, 25).map((e) => Object.assign({}, e, { _review: true })), 'Fix my mistakes', '#/test'); }
  function pageDayTest(day) {
    const L = AP.lesson(day); if (!L) return notFound();
    runQuiz(AP.lessonEx(L.day), 'Day ' + L.day + ' test', '#/test', (r) => { if (!r.quit || r.n >= 5) AP.lessonResult(L.day, r.pct); });
  }
  function pageTickets() {
    setTop('Tickets', '#/test');
    main.innerHTML = `<p class="dim">Read the ticket like a tech: what changed, who is affected, what to do first.</p><div class="list">${TICKETS.map((t) => { const r = S().tk[t.id]; return `<a class="day-row ${r >= 80 ? 'done' : ''}" href="#/ticket/${t.id}"><span class="num sm">${r >= 80 ? '✓' : 'C' + t.exam}</span><span class="grow"><span class="t">${esc(t.title)}</span><span class="s">${t.q.length} questions${r != null ? ' · best ' + r + '%' : ''}</span></span><span class="chev">›</span></a>`; }).join('')}</div>`;
  }
  function pageTicket(id) {
    const t = AP.ticket(id); if (!t) return notFound();
    runQuiz(AP.ticketEx(id).map((e) => Object.assign({}, e, { ctx: id })), t.title, '#/test/tickets', (r) => { S().tk[id] = Math.max(S().tk[id] || 0, r.pct); AP.save(true); });
  }
  function buildMock(M) {
    const inRange = (d) => d >= M.days[0] && d <= M.days[1];
    const pool = Object.values(AP.EX).filter((e) => e.src.exam === M.exam && ((e.src.lesson && inRange(e.src.lesson)) || (e.src.ticket && inRange(AP.ticket(e.src.ticket).day))));
    let items = [];
    if (M.weighted) { AP.DOMAINS[M.exam].forEach(([code, , w]) => { items = items.concat(sample(pool.filter((e) => e.src.dom === code), Math.round((M.n * w) / 100))); }); if (items.length < M.n) items = items.concat(sample(pool.filter((e) => !items.includes(e)), M.n - items.length)); items = items.slice(0, M.n); }
    else items = sample(pool, M.n);
    items = shuffle(items); items.sort((a, b) => ((b.t === 'seq' || b.t === 'match') ? 1 : 0) - ((a.t === 'seq' || a.t === 'match') ? 1 : 0));
    return items.map((e) => Object.assign({}, e, { sec: domName(M.exam, e.src.dom) }));
  }
  function pageMock(id) {
    const M = MOCKS[id]; if (!M) return notFound();
    setTop(M.title, '#/test'); const prev = S().mocks[id], pool = buildMock(M);
    main.innerHTML = `<h1>${esc(M.title)}</h1>
      <div class="card"><ul><li>${pool.length} questions, ${M.min} minutes.</li><li>No answers shown until the end.</li><li>Blank answers score zero, so always guess.</li><li>Pass mark: <b>${M.pass}</b> on the 100–900 scale.</li></ul>${prev ? `<p>Best so far: <b>${prev.best}</b> (${prev.n} attempt${prev.n > 1 ? 's' : ''})</p>` : ''}</div>
      <button class="btn pri block" id="go">Start the timer</button>`;
    $('#go').onclick = () => {
      AP.runSet({ el: main, items: pool, title: M.title, mode: 'mock', timer: M.min * 60, exam: { pass: M.pass },
        onResult: (r) => { if (r.quit && r.res.length < pool.length / 3) return; const sc = AP.scaled(r.pct), m = (S().mocks[id] = S().mocks[id] || { best: 0, n: 0, hist: [] }); m.best = Math.max(m.best, sc); m.last = sc; m.n++; m.hist = (m.hist || []).concat([[AP.todayKey(), sc]]).slice(-20); AP.save(true); },
        onQuit: () => { location.hash = '#/test'; } });
    };
  }

  /* ======================= SETTINGS ======================= */
  function authForm() {
    return `<div class="seg" id="am"><button data-m="login" class="on">Sign in</button><button data-m="register">Create account</button></div>
      <input type="text" id="an" placeholder="Name (3–20 letters or numbers)" maxlength="20" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false">
      <input type="password" id="ap" placeholder="Password (6+ characters)" maxlength="72" autocomplete="current-password">
      <button class="btn pri block" id="ago">Sign in</button>
      <p class="dim small" id="amsg">Use the same name on your phone and laptop. There is no password reset, so pick one you will remember.</p>`;
  }
  function bindAuth(after) {
    if (!$('#am')) return; let mode = 'login';
    $$('#am button').forEach((b) => (b.onclick = () => { mode = b.dataset.m; $$('#am button').forEach((x) => x.classList.toggle('on', x === b)); $('#ago').textContent = mode === 'login' ? 'Sign in' : 'Create account'; $('#ap').autocomplete = mode === 'login' ? 'current-password' : 'new-password'; }));
    const go = async () => {
      const msg = $('#amsg'); msg.style.color = ''; msg.textContent = 'Connecting…';
      const r = await AP.cloud.auth(mode, $('#an').value, $('#ap').value);
      if (!r.ok) { msg.style.color = 'var(--bad)'; msg.textContent = r.msg; return; }
      const st = S(); st.welcomed = true;
      if (mode === 'login' && r.data) {
        if (AP.isFresh(st)) { AP.setState(Object.assign(r.data, { welcomed: true })); AP.toast('Welcome back. Progress loaded.', 'ok'); }
        else {
          AP.modal(`<h3>Two saves found</h3><p>This phone has progress, and so does your account. Which one do you keep?</p>
            <p class="dim small">Account: ${r.data.savedAt ? new Date(r.data.savedAt).toLocaleString() : '?'}<br>This device: ${new Date(st.savedAt).toLocaleString()}</p>
            <div class="stack"><button class="btn pri block" id="kc">Use my account's save</button><button class="btn block" id="kd">Keep this device</button></div>`);
          $('#kc').onclick = () => { AP.setState(Object.assign(r.data, { welcomed: true })); AP.closeModal(); AP.toast('Loaded.', 'ok'); after(); };
          $('#kd').onclick = async () => { AP.closeModal(); await AP.cloud.sync(); AP.toast('Saved to your account.', 'ok'); after(); };
          return;
        }
      } else { AP.toast(mode === 'register' ? 'Account created. Sync is on.' : 'Signed in.', 'ok'); await AP.cloud.sync(); }
      AP.save(true); after();
    };
    $('#ago').onclick = go; $('#ap').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }
  function pageSettings() {
    setTop('Settings', '#/learn'); const st = S(), c = AP.cloud.get(), cs = AP.cloud.status(), claude = AP.cloud.mode() === 'claude';
    main.innerHTML = `<h2>Sync</h2><div class="card">${claude ? `<p style="margin:0">${c ? '✓ Synced to your Claude account.' : 'Sync is not available in this view. Use a save code below.'}</p>`
        : c ? `<p style="margin-top:0">✓ Signed in as <b>${esc(c.name)}</b>. Progress syncs automatically.</p><p class="dim small">Last synced: ${c.at ? new Date(c.at).toLocaleString() : 'not yet'}${cs.err ? ' · <span style="color:var(--bad)">' + esc(cs.err) + '</span>' : ''}</p><div class="stack"><button class="btn block" id="sync">Sync now</button><button class="btn ghost block" id="out">Sign out</button></div>`
        : authForm()}</div>
      <h2>Text size</h2><div class="seg">${[15, 16, 17, 18, 19].map((f) => `<button data-f="${f}" class="${(st.font || 16) === f ? 'on' : ''}">${f}</button>`).join('')}</div>
      <h2>Exam info</h2><div class="card small"><p style="margin-top:0">Two exams: <b>220-1201</b> (Core 1) and <b>220-1202</b> (Core 2). Up to 90 questions in 90 minutes each. Pass: 675 (Core 1), 700 (Core 2) on a 100–900 scale.</p><p>Core 1: Mobile 13% · Networking 23% · Hardware 25% · Virtualization & Cloud 11% · Troubleshooting 28%.</p><p style="margin-bottom:0">Core 2: Operating Systems 28% · Security 28% · Software Troubleshooting 23% · Operational Procedures 21%.</p></div>
      <h2>Backup</h2><div class="stack"><button class="btn block" id="cp">Copy save code</button><button class="btn block" id="ld">Load a save code</button><button class="btn ghost block" id="rs" style="color:var(--bad)">Reset this device</button></div>
      <p class="dim small center">Not affiliated with CompTIA.</p>`;
    bindAuth(() => { location.hash = '#/learn'; route(); });
    if (c && !claude) { $('#sync').onclick = async () => { $('#sync').textContent = 'Syncing…'; const ok = await AP.cloud.sync(); AP.toast(ok ? 'Synced.' : 'Sync failed. Check your connection.', ok ? 'ok' : 'bad'); pageSettings(); }; $('#out').onclick = async () => { await AP.cloud.logout(); pageSettings(); }; }
    $$('[data-f]', main).forEach((b) => (b.onclick = () => { st.font = +b.dataset.f; applyFont(); AP.save(); pageSettings(); }));
    $('#cp').onclick = () => { const code = AP.packSave(); const show = () => AP.modal(`<h3>Save code</h3><textarea readonly>${esc(code)}</textarea><button class="btn block" onclick="AP.closeModal()">Close</button>`); try { navigator.clipboard.writeText(code).then(() => AP.toast('Save code copied.', 'ok'), show); } catch (e) { show(); } };
    $('#ld').onclick = () => { AP.modal(`<h3>Load a save code</h3><p class="dim small">This replaces the progress on this device.</p><textarea id="lc" placeholder="AP1.…"></textarea><div class="stack"><button class="btn pri block" id="lcg">Load</button><button class="btn ghost block" onclick="AP.closeModal()">Cancel</button></div>`); $('#lcg').onclick = () => { const o = AP.unpackSave($('#lc').value); if (!o) return AP.toast('That is not a valid save code.', 'bad'); AP.setState(o); AP.closeModal(); AP.save(true); AP.toast('Progress loaded.', 'ok'); location.hash = '#/learn'; }; };
    $('#rs').onclick = (e) => { const b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to erase this device'; return; } AP.resetLocal(); AP.toast('This device was reset.'); location.hash = '#/learn'; route(); };
  }
  function pageWelcome() {
    setTop('A+ Prep'); $('#tabs').style.display = 'none';
    const claude = AP.cloud.inClaude();
    main.innerHTML = `<div class="welcome"><h1>CompTIA A+<br><span class="accent">in 28 days</span></h1>
      <p class="dim">Learn one topic a day, then test yourself. Core 1 (220-1201) and Core 2 (220-1202).</p>
      ${claude ? '' : `<div class="card"><b>Turn on sync</b> <span class="dim small">(phone + laptop)</span>${authForm()}</div>`}
      <button class="btn ${claude ? 'pri' : 'ghost'} block" id="skip">${claude ? 'Start' : 'Skip, save on this device only'}</button></div>`;
    bindAuth(() => { location.hash = '#/learn'; route(); });
    $('#skip').onclick = () => { S().welcomed = true; AP.save(true); location.hash = '#/learn'; route(); };
  }
  function notFound() { setTop('Not found', '#/learn'); main.innerHTML = '<div class="empty"><a class="btn" href="#/learn">Go to Learn</a></div>'; }
  function applyFont() { document.documentElement.style.setProperty('--fs', (S().font || 16) + 'px'); }

  /* ======================= router ======================= */
  const ROUTES = [
    [/^\/?$/, 'learn', () => pageLearn()],
    [/^\/learn$/, 'learn', () => pageLearn()],
    [/^\/learn\/(\d+)$/, 'learn', (m) => pageLesson(m[1])],
    [/^\/lesson\/(\d+)/, 'learn', (m) => pageLesson(m[1])],
    [/^\/cards\/(\w+)$/, 'learn', (m, q) => pageDeck(m[1], q)],
    [/^\/test$/, 'test', () => pageTest()],
    [/^\/test\/quick$/, 'test', () => pageQuick()],
    [/^\/test\/mistakes$/, 'test', () => pageMistakes()],
    [/^\/test\/day\/(\d+)$/, 'test', (m) => pageDayTest(m[1])],
    [/^\/test\/tickets$/, 'test', () => pageTickets()],
    [/^\/ticket\/(\w+)$/, 'test', (m) => pageTicket(m[1])],
    [/^\/mock\/(\w+)$/, 'test', (m) => pageMock(m[1])],
    [/^\/settings$/, '', () => pageSettings()]
  ];
  function route() {
    AP.cleanup(); AP.closeModal();
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const q = Object.fromEntries(new URLSearchParams(qs || ''));
    if (!S().welcomed) { pageWelcome(); return; }
    $('#tabs').style.display = '';
    for (const [re, tab, fn] of ROUTES) { const m = path.match(re); if (m) { shell(tab); fn(m, q); window.scrollTo(0, 0); return; } }
    shell(''); notFound();
  }
  AP.route = route;
  addEventListener('hashchange', route);
  applyFont();
  route();
  (async () => {
    const r = await AP.cloud.boot();
    if (r === 'pulled') { AP.toast('Progress loaded from your account.', 'ok'); applyFont(); if (!document.querySelector('.ex-wrap')) route(); }
    else { if (r === 'expired') AP.toast('Signed out. Sign in again in Settings.', 'bad'); AP.onSync(); }
  })();
})();
