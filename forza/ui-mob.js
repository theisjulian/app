/* forza · Mobility in Häppchen: auf dich zugeschnitten, mit Zeitwahl, auch vor/nach dem Training einstreubar.
   Belege (Kurzfassung):
   - Statisches Dehnen: 30 s je Dehnung reichen; ab etwa 5 min pro Woche und Muskelgruppe verbessert sich die Beweglichkeit
     messbar, kurze häufige Einheiten genügen (Thomas u. a. 2018; Übersicht 2025 zur Dosis).
   - Vor dem Krafttraining dynamisch mobilisieren; statisches Dehnen unter 60 s je Muskel kostet kaum Leistung, darüber etwa
     4–5 % (Behm u. a. 2016; Chaabene u. a. 2019).
   - Krafttraining über den vollen Bewegungsweg verbessert die Beweglichkeit ähnlich wie Dehnen (Alizadeh u. a. 2023):
     Mobility ergänzt dort, wo Training und Alltag einseitig sind (Sitzen auf dem Rad, Stehen in der Klasse). */
(function () {
  const F = window.F, E = F.E, esc = F.esc;
  // Übung → Bereich(e), dynamisch (D, Wiederholungen) oder statisch (S, Sekunden halten)
  const M = {
    'Katze-Kuh (Cat-Camel)': { r: ['bws'], m: 'D', n: 8 },
    'Open Book (Brustwirbelrotation in Seitenlage)': { r: ['bws'], m: 'D', n: 8, side: 1 },
    'Thread the Needle (Vierfüßler-Rotation)': { r: ['bws', 'schulter'], m: 'D', n: 8, side: 1 },
    'BWS-Extension über Schaumstoffrolle': { r: ['bws'], m: 'D', n: 8 },
    'BWS-Extension sitzend am Stuhl': { r: ['bws'], m: 'D', n: 8 },
    'Brustöffner im Türrahmen': { r: ['schulter', 'bws'], m: 'S', s: 30 },
    'Wand-Engel (Wall Slides)': { r: ['schulter', 'bws'], m: 'D', n: 8 },
    'Schulterkreisen mit Band (Pass-Through)': { r: ['schulter'], m: 'D', n: 10 },
    'Quer-Schulterdehnung (Cross-Body)': { r: ['schulter'], m: 'S', s: 30, side: 1 },
    'Kindshaltung mit Armen nach vorn (Latissimus-Dehnung)': { r: ['schulter', 'bws'], m: 'S', s: 30 },
    'Schulterblatt-Retraktion an der Wand': { r: ['nacken', 'schulter'], m: 'D', n: 10 },
    'Kinn-Einzug (Chin Tuck) im Stand an der Wand': { r: ['nacken'], m: 'D', n: 10 },
    "World's Greatest Stretch (Ausfallschritt mit Rotation)": { r: ['huefte', 'bws'], m: 'D', n: 5, side: 1 },
    '90/90 Hüftwechsel': { r: ['huefte'], m: 'D', n: 8 },
    'Beinschwingen (vor-zurück und seitlich)': { r: ['huefte', 'bein'], m: 'D', n: 10, side: 1 },
    'Cossack Squat (seitliche Kniebeuge)': { r: ['huefte', 'bein'], m: 'D', n: 6, side: 1 },
    'Hüftbeuger-Dehnung im Halbkniestand': { r: ['huefte'], m: 'S', s: 30, side: 1 },
    'Couch-Stretch (Hüftbeuger und vorderer Oberschenkel)': { r: ['huefte', 'bein'], m: 'S', s: 30, side: 1 },
    'Gesäß-Dehnung in Rückenlage (Figure-4)': { r: ['huefte'], m: 'S', s: 30, side: 1 },
    'Adduktoren-Dehnung (Frosch)': { r: ['huefte'], m: 'S', s: 30 },
    'Hamstring-Dehnung in Rückenlage': { r: ['bein'], m: 'S', s: 30, side: 1 },
    'Quadrizeps-Dehnung in Seitenlage': { r: ['bein'], m: 'S', s: 30, side: 1 },
    'Tiefe Kniebeuge halten': { r: ['huefte', 'fuss'], m: 'S', s: 30 },
    'Wadendehnung an der Wand': { r: ['fuss'], m: 'S', s: 30, side: 1 },
    'Sprunggelenk-Mobilisation (Knie zur Wand)': { r: ['fuss'], m: 'D', n: 10, side: 1 },
    'Handgelenk-Dehnung (Beuger und Strecker)': { r: ['hand'], m: 'S', s: 30, side: 1 },
    'Bauchatmung in Rückenlage': { r: ['ruhe'], m: 'S', s: 60 },
    'Beine hoch an der Wand': { r: ['ruhe', 'bein'], m: 'S', s: 90 }
  };
  const RN = { bws: 'Brustwirbelsäule', huefte: 'Hüfte', schulter: 'Schulter', bein: 'Beine', fuss: 'Waden & Sprunggelenk', nacken: 'Nacken', hand: 'Handgelenke', ruhe: 'Entspannung' };
  const FOCUS = [['dich', 'Für dich'], ['rad', 'Rad & Hüfte'], ['haltung', 'Haltung'], ['schulter', 'Schulter'], ['sanft', 'Sanft']];
  const prefs = () => ((F.S.profile && F.S.profile.prefs) || {}).mob || {};
  const savePrefs = async (patch) => { const all = Object.assign({}, (F.S.profile && F.S.profile.prefs) || {}); all.mob = Object.assign({}, all.mob || {}, patch); if (F.S.profile) F.S.profile.prefs = all; const r = await F.sb.from('profiles').update({ prefs: all }).eq('user_id', F.user.id); if (r.error) throw r.error; };

  /* Gewichte je Bereich: Grundprofil (Lehrer: viel Stehen; Radfahren; Ziel Rücken und Schulter; Handgelenk-Thema) plus das, was du zuletzt gemacht hast */
  const weights = (focus) => {
    if (focus === 'rad') return { huefte: 4, bein: 3, fuss: 2, bws: 2 };
    if (focus === 'haltung') return { bws: 4, schulter: 3, nacken: 2 };
    if (focus === 'schulter') return { schulter: 4, bws: 2.5, nacken: 1 };
    if (focus === 'sanft') return { ruhe: 4, bws: 2, huefte: 2 };
    const g = (F.S.profile && F.S.profile.goals) || [], w = { bws: 3, huefte: 2.5, schulter: 2, bein: 1.5, fuss: 1, nacken: 1, hand: 1 };
    if (g.includes('Rücken und Schulter')) { w.bws += 1; w.schulter += 1; }
    if (g.includes('Radfahren unterstützen')) { w.huefte += 1; w.bein += 0.5; }
    const since = F.addDays(F.today(), -2);
    if (F.S.activities.some((a) => a.start_at.slice(0, 10) >= since && /Ride/.test(a.sport))) { w.huefte += 2; w.bein += 1.5; w.fuss += 1; }
    for (const s of F.S.sessions.filter((x) => x.session_date >= since && x.kind === 'kraft')) {
      const d = s.split_day || ''; if (/Push|Ober/.test(d)) { w.schulter += 1.5; w.bws += 0.5; } if (/Pull/.test(d)) w.schulter += 1; if (/Bein|Unter|Lower/.test(d)) { w.huefte += 1; w.bein += 1; w.fuss += 0.5; } }
    return w;
  };
  const exOf = (n) => F.S.exercises.find((e) => e.name === n && e.active);
  const secOf = (x, sets) => { const side = x.d.side || (x.ex.content && x.ex.content.perSide) ? 2 : 1; const one = x.d.m === 'S' ? x.d.s * side + 15 : x.d.n * 4 * side + 15; return one * sets; /* inkl. 10 s Pause und Umstellen */ };
  // mode: 'alle' (erst dynamisch, dann statisch), 'D' nur dynamisch (vor dem Training), 'S' nur statisch (nach dem Training)
  F.mobBuild = (min, focus = 'dich', mode = 'alle', extraW) => {
    const w = Object.assign({}, weights(focus)); if (extraW) for (const k in extraW) w[k] = (w[k] || 0) + extraW[k];
    const items = F.items().items.concat(['matte', 'koerpergewicht']), pain = F.painSet(), last = {};
    F.S.sessions.forEach((s) => s.session_exercises.forEach((se) => { if (!last[se.exercise_id] || s.session_date > last[se.exercise_id]) last[se.exercise_id] = s.session_date; }));
    const pool = Object.entries(M).map(([n, d]) => ({ n, d, ex: exOf(n) })).filter((x) => x.ex && E.available(x.ex, items).ok && !pain.has(x.ex.id) && !((F.S.userEx[x.ex.id] || {}).hidden) && (mode === 'alle' || x.d.m === mode) && (focus === 'sanft' || !x.d.r.includes('ruhe')))
      .map((x) => Object.assign(x, { sc: x.d.r.reduce((t, r, i) => t + (w[r] || 0) * (i ? 0.5 : 1), 0) - (last[x.ex.id] === F.today() ? 2 : 0) + (last[x.ex.id] ? 0 : 0.3) })).filter((x) => x.sc > 0);
    // Plätze proportional zu den Gewichten verteilen (D'Hondt), dabei Übungen je Bereich nach Eignung; wenige Übungen, dafür sauber
    const regs = Object.keys(w).filter((r) => w[r] > 0), byReg = {};
    for (const r of regs) byReg[r] = pool.filter((x) => x.d.r[0] === r || (x.d.r.includes(r) && !regs.includes(x.d.r[0]))).sort((a, b) => b.sc - a.sc || ((last[a.ex.id] || '') < (last[b.ex.id] || '') ? -1 : 1));
    const budget = (min || 10) * 60, cap = Math.max(3, Math.round(3 + (min || 10) * 0.4)), out = [], used = new Set(), taken = {}; let t = 0;
    for (let k = 0; k < cap * 3 && out.length < cap; k++) {
      const r = regs.filter((x) => (byReg[x] || []).some((y) => !used.has(y.n))).sort((a, b) => w[b] / ((taken[b] || 0) + 1) - w[a] / ((taken[a] || 0) + 1))[0]; if (!r) break;
      const x = byReg[r].find((y) => !used.has(y.n)); used.add(x.n); taken[r] = (taken[r] || 0) + 1;
      const sx = secOf(x, 1); if (t + sx > budget + 20) continue; out.push(Object.assign(x, { sets: 1 })); t += sx;
    }
    // Zeit übrig: zweiter Durchgang, zuerst statisch (≈ 60 s je Muskel), dann dynamisch
    for (const m of ['S', 'D']) for (const x of out) { if (x.d.m !== m || x.d.r.includes('ruhe')) continue; const sx = secOf(x, 1); if (t + sx <= budget) { x.sets = 2; t += sx; } }
    out.sort((a, b) => (a.d.m === 'S') - (b.d.m === 'S') || (a.d.r.includes('ruhe')) - (b.d.r.includes('ruhe')));
    return { list: out, min: Math.max(1, Math.round(t / 60)) };
  };
  const doseTxt = (x) => `${x.sets > 1 ? x.sets + ' × ' : ''}${x.d.m === 'S' ? x.d.s + ' s halten' : x.d.n + ' Wdh.'}${x.d.side || (x.ex.content && x.ex.content.perSide) ? ' je Seite' : ''}`;
  const insertList = async (sess, list, pos0) => {
    const ses = await F.sb.from('session_exercises').insert(list.map((x, i) => ({ session_id: sess.id, exercise_id: x.ex.id, position: pos0 + i, planned_sets: x.sets, planned_reps: x.d.m === 'S' ? x.d.s + ' s' : String(x.d.n), why: 'Mobility: ' + (x.d.m === 'S' ? 'ruhig halten, nicht wippen, leichtes Ziehen statt Schmerz.' : 'kontrolliert, Bewegung langsam größer werden lassen.') }))).select();
    if (ses.error) throw ses.error;
    const rows = []; ses.data.forEach((se, i) => { for (let k = 1; k <= list[i].sets; k++) rows.push({ session_exercise_id: se.id, set_no: k }); });
    const sr = await F.sb.from('sets').insert(rows); if (sr.error) throw sr.error;
  };
  // Kurze Pause zwischen Mobility-Übungen (Fluss statt Satzpause)
  const baseRest = F.therapyRest; F.therapyRest = (s, se) => (/^Mobility/.test((se && se.why) || '') ? 10 : baseRest ? baseRest(s, se) : null);

  /* ---------- Blatt: jetzt Mobility ---------- */
  F.acts.mobQuick = (t) => {
    const d = (t && t.dataset) || {}; if (d.min !== undefined) F.ui.mobMin = +d.min; if (d.f) F.ui.mobF = d.f; const min = F.ui.mobMin || 10, f = F.ui.mobF || 'dich';
    const b = F.mobBuild(min, f), w = weights(f), top = Object.keys(w).filter((r) => r !== 'ruhe').sort((a, c) => w[c] - w[a]).slice(0, 3).map((r) => RN[r]);
    F.modal(`<div class="h2">Mobility · jetzt</div><div class="small mute" style="margin-bottom:10px">${f === 'dich' ? 'Heute vor allem: ' + top.join(', ') + '.' : 'Erst dynamisch lockern, dann ruhig dehnen.'} Kurz und regelmäßig wirkt besser als selten und lang.</div>
      <div class="row wrap gap" style="margin-bottom:8px">${FOCUS.map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="mobQuick" data-f="${k}">${l}</button>`).join('')}</div>
      <div class="row wrap gap" style="margin-bottom:12px">${[5, 10, 15, 20].map((m) => `<button class="chip ${min === m ? 'on' : ''}" data-act="mobQuick" data-min="${m}">${m} min</button>`).join('')}</div>
      <div class="list">${b.list.map((x) => `<div class="it"><span class="mob-tag ${x.d.m}">${x.d.m === 'S' ? 'halten' : 'bewegen'}</span><div class="grow"><b>${esc(x.n)}</b><div class="small mute">${doseTxt(x)} · ${x.d.r.map((r) => RN[r]).join(', ')}</div></div></div>`).join('')}</div>
      <div class="small mute" style="margin:10px 0">${b.list.length} Übungen · ca. ${b.min} min</div>
      <button class="btn pri block" data-act="mobGo">${F.openSession() ? 'An laufende Einheit anhängen' : 'Starten'}</button>`);
  };
  F.acts.mobGo = async () => {
    const b = F.mobBuild(F.ui.mobMin || 10, F.ui.mobF || 'dich'); if (!b.list.length) return F.toast('Keine passende Übung mit deiner Ausstattung.');
    const open = F.openSession(), sess = open || await F.insert('sessions', { session_date: F.today(), kind: 'sonstiges', title: 'Mobility · ' + b.min + ' min', status: 'geplant', source: 'manuell', planned_minutes: b.min, equipment_profile_id: F.items().id, rule_version: E.RULE_VERSION, started_at: new Date().toISOString() });
    const at = open ? open.session_exercises.length : 0; await insertList(sess, b.list, at);
    F.closeModal(); F.ui.tr.ei = at; if (!open) F.ui.tr.skip = []; await F.load(); F.go('training'); window.scrollTo(0, 0);
  };
  // „Mobilität“ auf Heute öffnet jetzt das neue Blatt
  F.acts.mobMenu = () => F.acts.mobQuick();

  /* ---------- Einstreuen: vor dem Training dynamisch (ca. 3 min), danach statisch anbieten ---------- */
  const dayW = (name) => (/Push|Ober/.test(name || '') ? { schulter: 3, bws: 2 } : /Pull/.test(name || '') ? { schulter: 2, bws: 3 } : /Bein|Unter|Lower/.test(name || '') ? { huefte: 3, bein: 2, fuss: 2 } : { bws: 2, huefte: 2 });
  const baseStart = F.acts.start;
  F.acts.start = async (t, e) => {
    const had = F.openSession(); await baseStart(t, e); const s = F.openSession();
    if (had || !s || s.kind !== 'kraft' || !prefs().pre || s.session_exercises.some((x) => /^Mobility/.test(x.why || ''))) return;
    try { const b = F.mobBuild(3, 'dich', 'D', dayW(s.split_day)); const minPos = Math.min(0, ...s.session_exercises.map((x) => x.position));
      await insertList(s, b.list.slice(0, 3), minPos - Math.min(3, b.list.length)); await F.load(); F.ui.tr.ei = 0; F.render(); } catch (er) { F.err(er, 'Mobility'); }
  };
  F.mobOffer = (s) => { if (!prefs().post || !s || s.kind !== 'kraft' || s.session_exercises.some((x) => /^Mobility/.test(x.why || '') && x.position > 0)) return '';
    return `<button class="btn block" style="margin-top:10px" data-act="mobPost">Dehnen anhängen · ca. 5 min</button>`; };
  F.acts.mobPost = async () => { const s = F.openSession(); if (!s) return; const w = {}; s.session_exercises.forEach((se) => { const ex = F.S.exById[se.exercise_id]; (ex ? ex.muscles_primary : []).forEach((m) => { const r = /quadri|hamstr|waden/.test(m) ? 'bein' : /gesaess|addukt|huefte/.test(m) ? 'huefte' : /brust|schulter|lat|rotat/.test(m) ? 'schulter' : /ruecken|brustw/.test(m) ? 'bws' : null; if (r) w[r] = (w[r] || 0) + 1; }); });
    const b = F.mobBuild(5, 'dich', 'S', w), at = s.session_exercises.length; await insertList(s, b.list, at); await F.load(); F.ui.tr.ei = at; F.render(); window.scrollTo(0, 0); };

  /* ---------- Einstellungen: Seite Mobility ---------- */
  const bk = `<button class="back" data-act="nav" data-r="mehr">${F.icon.back.replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"')} Einstellungen</button>`;
  F.views.m_mobility = () => { const p = prefs(), w = weights('dich'), top = Object.keys(w).sort((a, b) => w[b] - w[a]).slice(0, 4);
    return bk + `<div class="h1" style="margin-bottom:6px">Mobility</div><div class="small mute" style="margin-bottom:12px">Auf dich zugeschnitten: Lehrer (viel Stehen), Radfahrer, Ziel Rücken und Schulter, Handgelenke.</div>
      <div class="card"><b>Jetzt eine kurze Einheit</b><div class="small mute" style="margin:4px 0 10px">5–20 Minuten. Zurzeit vorn: ${top.map((r) => RN[r]).join(', ')}.</div><button class="btn pri block" data-act="mobQuick">Mobility starten</button></div>
      <div class="card"><div class="eyebrow" style="margin-bottom:8px">Im Training einstreuen</div>
        <div class="row between"><div><b>Vor dem Training: 3 min lockern</b><div class="small mute">Dynamisch, passend zum Trainingstag</div></div><button class="sw ${p.pre ? 'on' : ''}" role="switch" aria-checked="${!!p.pre}" data-act="mobTog" data-k="pre"><i></i></button></div>
        <div class="row between" style="margin-top:12px"><div><b>Danach: Dehnen anbieten</b><div class="small mute">Statisch, für die trainierten Muskeln, ca. 5 min</div></div><button class="sw ${p.post ? 'on' : ''}" role="switch" aria-checked="${!!p.post}" data-act="mobTog" data-k="post"><i></i></button></div></div>
      <div class="card fd-tip-list"><b>Was die Studien sagen</b><ul class="small" style="line-height:1.5;padding-left:18px">
        <li><b>Wie lange:</b> 30 s je Dehnung reichen. Ab etwa 5 Minuten pro Woche und Muskelgruppe wird die Beweglichkeit messbar besser, also lieber oft und kurz.</li>
        <li><b>Vor dem Training:</b> dynamisch bewegen. Statisch unter 60 s je Muskel kostet kaum Kraft, länger etwa 4–5 %.</li>
        <li><b>Krafttraining über den vollen Bewegungsweg</b> macht ähnlich beweglich wie Dehnen. Mobility ergänzt, wo Rad und Alltag einseitig sind: Hüftbeuger, Brustwirbelsäule, Brust und Schulter.</li>
        <li><b>Dehnen verhindert keine Verletzungen</b> nachweislich, hilft aber Beweglichkeit und Wohlgefühl. Leichtes Ziehen ja, Schmerz nein.</li></ul>
        <div class="small mute">Quellen: Thomas u. a. 2018 (Int J Sports Med); Behm u. a. 2016 (Appl Physiol Nutr Metab); Alizadeh u. a. 2023 (Sports Med); Chaabene u. a. 2019 (Front Physiol).</div></div>`; };
  F.acts.mobTog = async (t) => { const k = t.dataset.k; await savePrefs({ [k]: !prefs()[k] }); F.render(); };
})();
