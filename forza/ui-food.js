/* forza · Ernährung (persönliche, belegte Tipps) und Zähler für alkoholfreie Tage.
   Einstellungen liegen in profiles.prefs (geräteübergreifend). Keine Ernährungsberatung im medizinischen Sinn. */
(function () {
  const F = window.F, E = F.E, esc = F.esc;
  const bk = `<button class="back" data-act="nav" data-r="mehr">${F.icon.back.replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"')} Einstellungen</button>`;
  const prefs = () => (F.S.profile && F.S.profile.prefs) || {};
  const savePrefs = async (patch) => {
    const p = Object.assign({}, prefs(), patch); if (F.S.profile) F.S.profile.prefs = p;
    const r = await F.sb.from('profiles').update({ prefs: p }).eq('user_id', F.user.id); if (r.error) throw r.error; return p;
  };
  const DEF_FOOD = { goal: 'recomp', shake: true, breakfast: ['eier', 'hafer'], lunch: 'spaet', diet: 'alles', allergies: [], schoolHunger: false };
  const food = () => Object.assign({}, DEF_FOOD, prefs().food || {});
  const r5 = (x) => Math.round(x / 5) * 5, r50 = (x) => Math.round(x / 50) * 50;

  /* ---------- Bedarf schätzen ----------
     Grundumsatz nach Mifflin-St Jeor; Alltag als Lehrer (viel Stehen) PAL 1,5; dazu Krafttraining und Ausdauer der letzten 4 Wochen. */
  F.foodNeeds = () => {
    const P = F.S.profile || {}, kg = F.weightNow(), cm = Number(P.height_cm) || 176, age = P.birth_year ? new Date().getFullYear() - P.birth_year : 33;
    const bmr = 10 * kg + 6.25 * cm - 5 * age + (P.sex === 'w' ? -161 : 5);
    const since = F.addDays(F.today(), -28);
    const kraft = F.S.sessions.filter((s) => s.kind === 'kraft' && s.session_date >= since && ['gefuehrt', 'bestaetigt'].includes(s.status)).length;
    const acts = F.S.activities.filter((a) => a.start_at.slice(0, 10) >= since);
    const ausd = acts.reduce((t, a) => t + E.energy(a, kg).kcal, 0), rideH = acts.reduce((t, a) => t + (a.moving_s || a.duration_s || 0), 0) / 3600;
    const tdee = bmr * 1.5 + (kraft * 250 + ausd) / 28; // ca. 250 kcal je Krafteinheit von 50–60 min
    const f = food(), adj = { recomp: -250, aufbau: 250, ab: -450, halten: 0 }[f.goal] || 0;
    return { kg, bmr, tdee, kcal: tdee + adj, kraft, rideH, proteinLo: 1.6 * kg, proteinHi: 2.2 * kg, perMeal: 0.4 * kg, goal: f.goal };
  };
  // Eiweiß der genannten Gewohnheiten (Richtwerte: Ei ca. 6,5 g; 60 g Haferflocken ca. 8 g; 200 ml Milch ca. 7 g; Shake mit Milch ca. 30–35 g)
  const known = () => { const f = food(), items = [];
    if (f.breakfast.includes('eier')) items.push(['3–4 Spiegeleier', 22]);
    else if (f.breakfast.includes('hafer')) items.push(['Haferflocken mit Milch', 15]);
    if (f.shake) items.push(['Proteinshake (Milcheiweiß)', 30]);
    return items; };

  /* ---------- Tipps: jeder mit Begründung und Quelle ---------- */
  const tips = (n) => {
    const f = food(), out = [], g = (x) => Math.round(x);
    const sum = known().reduce((t, x) => t + x[1], 0), gap = Math.max(0, n.proteinLo - sum);
    out.push({ k: 'protein', t: `Eiweiß: etwa ${r5(n.proteinLo)} g am Tag`, b: `Bei ${F.fmt(n.kg)} kg sind 1,6 g je kg der Wert, ab dem zusätzliches Eiweiß kaum noch Muskelzuwachs bringt; bis ${r5(n.proteinHi)} g (2,2 g/kg) ist sinnvoll, wenn du Fett verlieren willst. Mit Frühstück und Shake hast du schon etwa ${sum} g, fehlen also meist noch rund ${r5(gap)} g über Mittag und Abend.`, q: 'Morton u. a. 2018 (Metaanalyse, Br J Sports Med)' });
    if (f.schoolHunger) out.push({ k: 'hunger', t: 'Hunger in der Schule: Frühstück mit Eiweiß, Snack in der großen Pause', b: 'Ein eiweißreiches Frühstück (z. B. deine Eier, oder Haferflocken mit Skyr statt Schokomüsli) hält nachweislich länger satt als ein überwiegend süßes. Plane den Snack fest ein, statt auf den Hunger zu warten: 15–25 g Eiweiß plus etwas Ballaststoff, Vorschläge siehe „Snacks für die Schule“. Der Shake als Pausensnack ist dafür gut geeignet.', q: 'Leidy u. a. 2015 (Am J Clin Nutr); Vander Wal u. a. 2005 (J Am Coll Nutr)' });
    out.push({ k: 'verteilen', t: `${g(n.perMeal * 0.9)}–${g(n.perMeal * 1.1)} g Eiweiß je Mahlzeit, 4-mal am Tag`, b: 'Gleichmäßig verteilt wird Eiweiß besser für den Muskelaufbau genutzt als in einer großen Portion. Faustregel 0,4 g je kg und Mahlzeit.', q: 'Schoenfeld & Aragon 2018 (J Int Soc Sports Nutr)' });
    if (f.lunch === 'spaet') out.push({ k: 'mittag', t: 'Das späte Mittagessen zuhause zur Eiweiß-Mahlzeit machen', b: `Hier lässt sich die Lücke am leichtesten schließen: eine Handfläche Fleisch oder Fisch (ca. 150 g ≈ 30–35 g Eiweiß), alternativ 250 g Magerquark oder Skyr (≈ 30 g), dazu Gemüse und eine Beilage. Trainierst du danach, lieber 2–3 Stunden Abstand oder 1 Stunde vorher nur eine Kleinigkeit (z. B. Banane mit Skyr).`, q: 'ACSM/AND/DC Positionspapier 2016 (Ernährung und Sportleistung)' });
    if (f.shake) out.push({ k: 'shake', t: 'Shake nach dem Training oder abends vor dem Schlafen', b: 'Milcheiweiß enthält Casein, das langsam verdaut wird. 30–40 g vor dem Schlafen erhöhen die Muskelproteinsynthese in der Nacht. An Trainingstagen ist direkt danach genauso gut; entscheidend ist die Tagesmenge.', q: 'Snijders u. a. 2015 (J Nutr); Res u. a. 2012 (Med Sci Sports Exerc)' });
    if (f.breakfast.includes('hafer')) out.push({ k: 'muesli', t: 'Müsli: Schokomüsli gegen Skyr und Beeren tauschen', b: '150 g Skyr oder Quark bringen etwa 15–18 g Eiweiß mehr, Beeren und ein paar Nüsse Ballaststoffe statt zugesetztem Zucker. Die WHO empfiehlt, freien Zucker unter 10 % der Energie zu halten. Haferflocken selbst sind ideal (Ballaststoffe, Beta-Glucan).', q: 'WHO 2015 (Zucker-Leitlinie); EFSA 2011 (Beta-Glucan aus Hafer)' });
    if (f.breakfast.includes('eier')) out.push({ k: 'eier', t: 'Eier zum Frühstück: gut, mit Gemüse oder Vollkornbrot noch besser', b: '3–4 Eier liefern etwa 20–25 g hochwertiges Eiweiß. Für gesunde Menschen ist ein Ei pro Tag in Studien unauffällig; bei 3–4 täglich ist die Datenlage weniger eindeutig, ein Wechsel mit Haferflocken und Skyr ist eine gute Mischung. Tomate, Paprika oder Vollkornbrot dazu bringen Ballaststoffe.', q: 'Drouin-Chartier u. a. 2020 (BMJ, Eier und Herz-Kreislauf)' });
    out.push({ k: 'ballast', t: '30 g Ballaststoffe, 5 Portionen Obst und Gemüse', b: 'Das senkt das Risiko für Herz-Kreislauf-Erkrankungen und Darmkrebs und macht länger satt, hilft also auch beim Fettabbau. Konkret: Vollkorn statt Weißmehl, Hülsenfrüchte, zu jeder Mahlzeit Gemüse oder Obst.', q: 'DGE 2024 (lebensmittelbezogene Empfehlungen); Reynolds u. a. 2019 (Lancet)' });
    out.push({ k: 'fisch', t: '1–2-mal pro Woche Fisch, davon einmal fett (Lachs, Hering, Makrele)', b: 'Liefert Omega-3-Fettsäuren und Jod. Fleisch eher in Maßen: Die DGE nennt höchstens etwa 300 g Fleisch und Wurst pro Woche.', q: 'DGE 2024' });
    if (n.rideH > 0.5) out.push({ k: 'rad', t: 'Längere Radtouren: Kohlenhydrate unterwegs', b: `Bei Fahrten über etwa 90 Minuten 30–60 g Kohlenhydrate pro Stunde (Banane, Riegel, Getränk). Danach Kohlenhydrate plus 20–30 g Eiweiß. In den letzten 4 Wochen warst du rund ${F.fmt(Math.round(n.rideH))} Stunden unterwegs.`, q: 'ACSM/AND/DC Positionspapier 2016' });
    out.push({ k: 'trinken', t: `Trinken: etwa ${F.fmt(Math.round(n.kg * 0.03 * 10) / 10)} l am Tag, beim Sport mehr`, b: 'Gut 2 Liter aus Getränken (der Rest kommt übers Essen), dazu etwa 0,5 l pro Trainingsstunde. Guter Anzeiger: hellgelber Urin. Schon 2 % Flüssigkeitsverlust senken die Ausdauerleistung messbar. In der Schule: Flasche sichtbar auf den Tisch.', q: 'EFSA 2010 (Wasser-Referenzwerte); ACSM/AND/DC 2016' });
    out.push({ k: 'koffein', t: 'Optional: Kaffee 30–60 min vor dem Training', b: `Etwa 3 mg Koffein je kg (bei dir ≈ ${Math.round(n.kg * 3 / 10) * 10} mg, also 2–3 Tassen Kaffee) verbessern Kraft und Ausdauer leicht. Nicht in den 6 Stunden vor dem Schlafen: Koffein verkürzt den Schlaf, auch wenn man es nicht merkt.`, q: 'Guest u. a. 2021 (ISSN-Positionspapier Koffein); Drake u. a. 2013 (J Clin Sleep Med)' });
    out.push({ k: 'kreatin', t: 'Optional: Kreatin-Monohydrat, 3–5 g täglich', b: 'Das am besten belegte Nahrungsergänzungsmittel für Kraft und Muskelmasse, für Gesunde sicher. Täglich zu irgendeiner Mahlzeit, keine Ladephase nötig. Anfangs etwas Wasser im Muskel (+0,5–1 kg).', q: 'Kreider u. a. 2017 (ISSN-Positionspapier)' });
    const m = new Date().getMonth(); if (m >= 9 || m <= 2) out.push({ k: 'vitd', t: 'Winter: an Vitamin D denken', b: 'Von Oktober bis März bildet die Haut in Deutschland kaum Vitamin D. Die DGE nennt 20 µg (800 IE) täglich, wenn die eigene Bildung fehlt. Sinnvoll: Wert beim Hausarzt bestimmen lassen, statt hoch zu dosieren.', q: 'DGE (Referenzwert Vitamin D, 2012)' });
    out.push({ k: 'schlaf', t: '7–9 Stunden Schlaf', b: 'Bei Schlafmangel geht in einem Kaloriendefizit deutlich mehr Muskel- statt Fettmasse verloren. Für Recomposition ist Schlaf so wichtig wie Eiweiß.', q: 'Nedeltcheva u. a. 2010 (Ann Intern Med)' });
    out.push({ k: 'alk', t: 'Alkohol bremst den Muskelaufbau', b: 'Größere Mengen Alkohol nach dem Training senken die Muskelproteinsynthese um rund 24–37 %, auch wenn Eiweiß gegessen wird, und verschlechtern den Schlaf. Außerdem viele Kalorien ohne Sättigung (0,5 l Bier ≈ 210 kcal).', q: 'Parr u. a. 2014 (PLoS One); Ebrahim u. a. 2013 (Alcohol Clin Exp Res)' });
    return out;
  };
  // Tipp des Tages für „Heute“: wechselt täglich, nur die persönlich relevanten
  F.foodTipToday = () => { if (prefs().foodTipOff) return null; const n = F.foodNeeds(), l = tips(n).filter((x) => !['kreatin'].includes(x.k)); const d = Math.floor(Date.now() / 864e5); return l[d % l.length]; };

  /* ---------- Ansicht Ernährung ---------- */
  const chip = (act, v, on, l) => `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`;
  /* ---------- Snacks gegen Hunger in der Schule ----------
     Eiweiß und Ballaststoffe sättigen am stärksten (Leidy u. a. 2015); ein eiweißreicher Snack am Nachmittag senkt den Hunger
     und die spätere Essensmenge (Ortinau u. a. 2014). Allergene je Snack, damit gesperrte Zutaten nie vorgeschlagen werden.
     Werte pro Portion als Richtwerte. k = kühlen (Kühlakku bis Mittag reicht). */
  const SNACKS = [
    { n: 'Skyr oder Magerquark mit Beeren', p: '200 g', e: 22, kcal: 160, k: true, a: ['milch'] },
    { n: 'High-Protein-Pudding oder -Joghurt', p: '200 g', e: 20, kcal: 150, k: true, a: ['milch'] },
    { n: 'Zwei hart gekochte Eier', p: '2 Stück', e: 13, kcal: 160, k: false, a: ['ei'], h: 'Hält ungekühlt bis mittags, Salz dazu.' },
    { n: 'Harzer oder Mainzer Käse', p: '100 g', e: 27, kcal: 120, k: true, a: ['milch'], h: 'Sehr viel Eiweiß, kaum Fett; riecht allerdings.' },
    { n: 'Vollkornbrot mit Hüttenkäse oder Putenbrust', p: '2 Scheiben', e: 18, kcal: 280, k: false, a: ['gluten', 'milch'], h: 'Vollkorn bringt Ballaststoffe, das hält länger satt.' },
    { n: 'Beef Jerky (Rind, getrocknet)', p: '30 g', e: 14, kcal: 90, k: false, a: [], h: 'Ungekühlt haltbar, ideal für die Schultasche. Salzreich, also nicht täglich.' },
    { n: 'Geröstete Edamame', p: '30 g', e: 11, kcal: 130, k: false, a: ['soja'], h: 'Knusprig wie Nüsse, aber eine Hülsenfrucht.' },
    { n: 'Geröstete Kichererbsen', p: '40 g', e: 8, kcal: 150, k: false, a: [], h: 'Viel Ballaststoff; Hülsenfrüchte sättigen nachweislich gut.' },
    { n: 'Gemüsesticks mit Hummus', p: '100 g Hummus', e: 8, kcal: 250, k: true, a: ['sesam'], h: 'Hummus enthält Sesam (Tahin).' },
    { n: 'Apfel oder Banane mit einer Handvoll Mandeln', p: '20 g Mandeln', e: 5, kcal: 210, k: false, a: ['mandel'], h: 'Mandeln als Snack erhöhen die Sättigung, ohne dass insgesamt mehr gegessen wird.' },
    { n: 'Proteinshake (dein Milcheiweiß-Pulver)', p: '1 Portion in Wasser', e: 25, kcal: 120, k: false, a: ['milch'], h: 'Pulver trocken im Shaker mitnehmen, in der Pause Wasser dazu.' },
    { n: 'Proteinriegel', p: '1 Riegel', e: 18, kcal: 200, k: false, a: ['spuren'], h: 'Zutatenliste prüfen: manche Riegel enthalten Cashewmus oder „kann Spuren enthalten“.' },
    { n: 'Milch oder Protein-Kakao', p: '500 ml', e: 17, kcal: 250, k: true, a: ['milch'] }
  ];
  const ALG = [['cashew', 'Cashew'], ['pistazie', 'Pistazie'], ['mandel', 'Mandel'], ['haselnuss', 'Haselnuss'], ['erdnuss', 'Erdnuss'], ['sesam', 'Sesam'], ['soja', 'Soja'], ['milch', 'Milch/Laktose'], ['ei', 'Ei'], ['gluten', 'Gluten']];
  const snacksFor = () => { const al = new Set(food().allergies || []), treeNut = al.has('cashew') || al.has('pistazie');
    return SNACKS.filter((s) => !s.a.some((x) => al.has(x))).map((s) => Object.assign({}, s, { warn: s.a.includes('spuren') && treeNut })); };
  // Versteckte Quellen für Cashew/Pistazie (beide gehören zur Familie der Sumachgewächse, Kreuzreaktionen untereinander sind häufig)
  const hidden = () => { const al = food().allergies || []; if (!al.includes('cashew') && !al.includes('pistazie')) return '';
    return `<div class="card fd-warn"><b>Achtung, versteckte Cashew und Pistazie</b><ul>
      <li>Studentenfutter und Nussmischungen</li><li>Pesto (oft Cashew statt Pinienkernen) und vegane Käse- oder Sahneersatz-Produkte (meist Cashew-Basis)</li>
      <li>Mortadella, Eis, Pralinen, Baklava und Süßgebäck (Pistazie)</li><li>Proteinriegel, Granola und „Nussmus“-Aufstriche</li>
      <li>Asiatische und indische Gerichte (Currys, Saucen)</li></ul>
      <div class="small mute">Cashew und Pistazie reagieren oft über Kreuz; auch Mango und rosa Pfeffer gehören zur selben Familie. Ob das bei dir eine Rolle spielt, klärt am besten der Allergologe. Bei „kann Spuren enthalten“ je nach Schwere der Allergie verzichten.</div></div>`; };
  const snackCard = () => { const l = snacksFor(), f = food();
    return `<div class="card"><div class="eyebrow" style="margin-bottom:4px">Snacks für die Schule</div>
      <div class="small mute" style="margin-bottom:8px">Gegen Hunger am Vormittag: Eiweiß und Ballaststoffe sättigen am längsten. Ideal in der großen Pause, etwa 15–25 g Eiweiß.${(f.allergies || []).length ? ' Ohne ' + (f.allergies || []).map((a) => (ALG.find((x) => x[0] === a) || [a, a])[1]).join(', ') + '.' : ''}</div>
      <div class="list">${l.map((s) => `<div class="it fd-sn"><div class="grow"><b>${esc(s.n)}</b><div class="small mute">${esc(s.p)} · ${s.kcal} kcal${s.k ? ' · kühlen' : ''}</div>${s.h ? `<div class="small${s.warn ? '' : ' mute'}" style="${s.warn ? 'color:var(--warn)' : ''}">${esc(s.h)}</div>` : ''}</div><span class="fd-e">${s.e}<small>g</small></span></div>`).join('')}</div>
      <div class="eyebrow" style="margin:12px 0 6px">Allergien und Unverträglichkeiten</div><div class="row wrap gap">${ALG.map(([v, l2]) => chip('foodAlg', v, (f.allergies || []).includes(v), l2)).join('')}</div>
      <div class="small mute" style="margin-top:8px">Quellen: Leidy u. a. 2015 (Am J Clin Nutr); Ortinau u. a. 2014 (Nutr J); Tan & Mattes 2013 (Mandeln, Eur J Clin Nutr); Li u. a. 2014 (Hülsenfrüchte, Obesity).</div></div>${hidden()}`; };
  F.acts.foodAlg = (t) => upFood((f) => { const v = t.dataset.v, a = f.allergies || []; f.allergies = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; });
  F.views.m_ernaehrung = () => {
    const n = F.foodNeeds(), f = food(), k = known(), sum = k.reduce((t, x) => t + x[1], 0);
    const lw = F.S.weights[F.S.weights.length - 1], old = !lw || F.addDays(F.today(), -10) > lw.measured_on;
    const GOAL = [['recomp', 'Muskeln rauf, Fett runter'], ['aufbau', 'Aufbau'], ['ab', 'Abnehmen'], ['halten', 'Halten']];
    return bk + `<div class="h1" style="margin-bottom:4px">Ernährung</div><div class="small mute" style="margin-bottom:12px">Auf dich zugeschnitten, mit Quellen. Keine medizinische Beratung.</div>
      <div class="card"><div class="eyebrow" style="margin-bottom:8px">Dein Tag, grob geschätzt</div>
        <div class="fd-kpis"><div><b>${r50(n.kcal).toLocaleString('de-DE')}</b><span>kcal</span></div><div><b>${r5(n.proteinLo)}</b><span>g Eiweiß</span></div><div><b>30</b><span>g Ballaststoffe</span></div></div>
        <div class="small mute" style="margin-top:10px">Grundumsatz ${r50(n.bmr)} kcal, Alltag als Lehrer, dazu ${n.kraft} Krafteinheiten${n.rideH > 0.5 ? ' und ' + F.fmt(Math.round(n.rideH)) + ' h Ausdauer' : ''} in den letzten 4 Wochen${n.goal === 'recomp' ? ', minus etwa 250 kcal für den Fettabbau' : ''}. Die Rechnung ist auf ±10 % genau: Entscheidend ist dein Gewichtstrend über 2–3 Wochen.</div>
        ${old ? `<div class="small" style="margin-top:8px;color:var(--warn)">Letztes Gewicht ${lw ? 'vom ' + new Date(lw.measured_on).toLocaleDateString('de-DE') : 'fehlt'}: am besten 1–2-mal pro Woche morgens wiegen.</div>` : ''}
        <div class="eyebrow" style="margin:14px 0 6px">Ziel</div><div class="row wrap gap">${GOAL.map(([v, l]) => chip('foodGoal', v, f.goal === v, l)).join('')}</div></div>
      <div class="card"><div class="eyebrow" style="margin-bottom:8px">Eiweiß an einem typischen Tag</div>
        <div class="fd-bar"><i style="width:${Math.min(100, sum / n.proteinLo * 100)}%"></i></div>
        <div class="list" style="margin-top:6px">${k.map(([l, g]) => `<div class="it"><div class="grow">${esc(l)}</div><b>≈ ${g} g</b></div>`).join('')}
          <div class="it"><div class="grow">Mittag und Abend</div><b>noch ≈ ${r5(Math.max(0, n.proteinLo - sum))} g</b></div></div>
        <div class="eyebrow" style="margin:12px 0 6px">Frühstück meistens</div><div class="row wrap gap">${chip('foodBf', 'eier', f.breakfast.includes('eier'), 'Eier')}${chip('foodBf', 'hafer', f.breakfast.includes('hafer'), 'Haferflocken/Müsli')}</div>
        <div class="row between" style="margin-top:12px"><div>Täglicher Proteinshake</div><button class="sw ${f.shake ? 'on' : ''}" role="switch" aria-checked="${!!f.shake}" data-act="foodShake"><i></i></button></div></div>
      ${snackCard()}
      <div class="eyebrow" style="margin:18px 4px 8px">Deine Tipps</div>
      ${tips(n).map((x) => `<details class="card fd-tip"><summary><b>${esc(x.t)}</b></summary><p>${esc(x.b)}</p><div class="small mute">Quelle: ${esc(x.q)}</div></details>`).join('')}
      <div class="row between card"><div><b>Tipp des Tages auf „Heute“</b><div class="small mute">Ein kurzer Tipp, täglich wechselnd</div></div><button class="sw ${prefs().foodTipOff ? '' : 'on'}" role="switch" aria-checked="${!prefs().foodTipOff}" data-act="foodTipTog"><i></i></button></div>
      <div class="small mute" style="margin:6px 4px 20px">Bei Erkrankungen (z. B. Niere, Diabetes) oder Medikamenten Eiweiß- und Ergänzungsmengen ärztlich abklären.</div>`;
  };
  const upFood = async (fn) => { const f = food(); fn(f); await savePrefs({ food: f }); F.render(); };
  F.acts.foodGoal = (t) => upFood((f) => { f.goal = t.dataset.v; });
  F.acts.foodBf = (t) => upFood((f) => { const v = t.dataset.v; f.breakfast = f.breakfast.includes(v) ? f.breakfast.filter((x) => x !== v) : [...f.breakfast, v]; });
  F.acts.foodShake = () => upFood((f) => { f.shake = !f.shake; });
  F.acts.foodTipTog = async () => { await savePrefs({ foodTipOff: !prefs().foodTipOff }); F.render(); };

  /* ---------- Alkoholfreie Tage ----------
     Gezählt wird ab einem Startdatum; eingetragen werden nur die Tage MIT Alkohol (ein Tipp). */
  const alc = () => Object.assign({ on: false, since: null, drink: [] }, prefs().alc || {});
  F.alcStats = () => {
    const a = alc(); if (!a.on || !a.since) return null; const t = F.today(), dr = new Set(a.drink);
    const days = []; for (let d = a.since; d <= t; d = F.addDays(d, 1)) days.push(d);
    let streak = 0; for (let i = days.length - 1; i >= 0 && !dr.has(days[i]); i--) streak++;
    let best = 0, cur = 0; for (const d of days) { if (dr.has(d)) cur = 0; else best = Math.max(best, ++cur); }
    const wk = days.slice(-7), mon = days.filter((d) => d.slice(0, 7) === t.slice(0, 7));
    return { streak, best, total: days.length, free: days.filter((d) => !dr.has(d)).length, wkFree: wk.filter((d) => !dr.has(d)).length, wkN: wk.length, monFree: mon.filter((d) => !dr.has(d)).length, monN: mon.length, todayDrink: dr.has(t), a };
  };
  const MILES = [[3, 'Der Schlaf wird oft schon in den ersten Tagen ruhiger und erholsamer.'], [7, 'Eine Woche: Wer Alkohol weglässt, berichtet häufig über besseren Schlaf und mehr Energie.'], [14, 'Zwei Wochen: Erholung nach dem Training und Schlafqualität profitieren spürbar.'], [30, 'Ein Monat: In Studien zu „Dry January“ berichten viele über besseren Schlaf, mehr Energie und Gewichtsverlust, und trinken auch Monate später weniger.'], [60, 'Zwei Monate: Leberwerte und Blutdruck verbessern sich bei vorher regelmäßigem Trinken messbar.'], [100, '100 Tage: ein starkes neues Normal.']];
  F.views.m_alkohol = () => {
    const s = F.alcStats(), a = alc();
    if (!s) return bk + `<div class="h1" style="margin-bottom:12px">Alkoholfreie Tage</div><div class="card"><p>Zählt deine alkoholfreien Tage: aktuelle Serie, Tage pro Woche und Monat, längste Serie. Du trägst nur die Tage ein, an denen du etwas getrunken hast, mit einem Tipp, ohne dass die ganze Zählung verloren geht.</p>
      <p class="small mute">Warum: Alkohol bremst die Muskelproteinsynthese nach dem Training und verschlechtert den Schlaf. Die DGE sagt seit 2024: Es gibt keine gesundheitlich unbedenkliche Menge.</p>
      <button class="btn pri block" data-act="alcStart">Ab heute zählen</button></div>`;
    const next = MILES.find(([d]) => d > s.streak), reached = MILES.filter(([d]) => d <= s.streak).pop();
    const strip = []; for (let i = 13; i >= 0; i--) { const d = F.addDays(F.today(), -i); if (d < a.since) continue; const dr = a.drink.includes(d);
      strip.push(`<button class="al-d ${dr ? 'dr' : 'ok'}" data-act="alcTog" data-d="${d}" aria-label="${d}${dr ? ' mit Alkohol' : ' alkoholfrei'}"><span>${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(d + 'T12:00').getDay()]}</span><i>${dr ? '🍷' : '✓'}</i></button>`); }
    const pct = next ? s.streak / next[0] : 1;
    return bk + `<div class="h1" style="margin-bottom:12px">Alkoholfreie Tage</div>
      <div class="card al-hero"><div class="al-ring" style="--p:${Math.round(pct * 100)}"><div><b>${s.streak}</b><span>${s.streak === 1 ? 'Tag' : 'Tage'} alkoholfrei</span></div></div>
        ${next ? `<div class="small mute" style="margin-top:10px">Noch ${next[0] - s.streak} bis ${next[0]} Tage</div>` : ''}
        ${reached ? `<p class="small" style="margin:10px 0 0">${esc(reached[1])}</p>` : ''}</div>
      <div class="fd-kpis card"><div><b>${s.wkFree}/${s.wkN}</b><span>diese 7 Tage</span></div><div><b>${s.monFree}/${s.monN}</b><span>diesen Monat</span></div><div><b>${s.best}</b><span>längste Serie</span></div></div>
      <div class="card"><div class="eyebrow" style="margin-bottom:8px">Letzte 14 Tage · antippen zum Ändern</div><div class="al-strip">${strip.join('')}</div>
        <button class="btn block" style="margin-top:12px" data-act="alcTog" data-d="${F.today()}">${s.todayDrink ? 'Heute doch alkoholfrei' : 'Heute etwas getrunken'}</button></div>
      <div class="card small mute">Gezählt seit ${new Date(a.since + 'T12:00').toLocaleDateString('de-DE')} · ${s.free} von ${s.total} Tagen alkoholfrei. <button class="lnk" data-act="alcStop">Zähler beenden</button></div>
      <div class="small mute" style="margin:6px 4px 20px">Quellen: DGE-Positionspapier Alkohol 2024; Parr u. a. 2014; de Visser u. a. 2016 (Dry January, BMJ Open). Wer täglich viel trinkt, sollte nicht abrupt aufhören, sondern ärztlich begleitet.</div>`;
  };
  F.acts.alcStart = async () => { await savePrefs({ alc: { on: true, since: F.today(), drink: [] } }); F.render(); F.toast('Zähler läuft ab heute'); };
  F.acts.alcStop = async () => { if (!confirm('Zähler beenden? Die Einträge werden gelöscht.')) return; await savePrefs({ alc: { on: false, since: null, drink: [] } }); F.render(); };
  F.acts.alcTog = async (t) => { const a = alc(), d = t.dataset.d; a.drink = a.drink.includes(d) ? a.drink.filter((x) => x !== d) : [...a.drink, d].sort(); await savePrefs({ alc: a }); F.render(); };

  /* ---------- „Heute“: kleine Zeile mit Serie und Tipp des Tages ---------- */
  F.foodCard = () => {
    const s = F.alcStats(), tip = F.foodTipToday(); if (!s && !tip) return '';
    return `<div class="card fd-today">${s ? `<button class="fd-alc" data-act="nav" data-r="mehr/alkohol"><b>${s.streak}</b><span>${s.streak === 1 ? 'Tag' : 'Tage'} alkoholfrei</span></button>` : ''}
      ${tip ? `<button class="fd-tipl" data-act="nav" data-r="mehr/ernaehrung"><span class="eyebrow">Ernährung</span><b>${esc(tip.t)}</b></button>` : ''}</div>`;
  };

  /* ---------- Krank: „Hals-Check“ und Wiedereinstieg ----------
     Nur Symptome oberhalb des Halses, kein Fieber: leichte bis moderate Bewegung ist meist in Ordnung (Expertenkonsens „neck check“,
     Eichner 1993; moderates Training veränderte Dauer und Schwere einer Rhinovirus-Erkältung nicht, Weidner u. a. 1998).
     Fieber oder Beschwerden unterhalb des Halses: kein Training (Myokarditis-Risiko; IOC-Konsens Schwellnus u. a. 2016).
     Wiedereinstieg erst nach mindestens 24 h ohne Fieber, die ersten Einheiten reduziert (forza: R17, 2 Einheiten). */
  F.sickSevere = () => { const a = sickNow(); return !!(a && a.mode === 'schwer'); };
  const sickNow = () => F.S.absences.find((a) => a.kind === 'krank' && a.from_date <= F.today() && a.to_date >= F.today()) || null;
  const SICK = {
    leicht: { t: 'Leicht krank: nur oberhalb des Halses', l: ['Bewegung ist in Ordnung, wenn du dich danach fühlst: Therapieübungen, Mobilität, Spaziergang, lockeres Radeln.', 'Etwa halbe Intensität, kein hartes Krafttraining, keine Intervalle.', 'Wird es während oder nach der Bewegung schlechter: aufhören, Ruhetag.'] },
    schwer: { t: 'Richtig krank: Fieber oder unterhalb des Halses', l: ['Kein Training, auch nichts „zum Durchschwitzen“: Belastung mit Fieber oder Infekt im ganzen Körper kann das Herz entzünden (Myokarditis).', 'Ruhe, viel trinken, schlafen. Eiweiß trotzdem weiter: Bei wenig Appetit hilft dein Shake.', 'Ärztlich abklären bei hohem oder mehr als 3 Tage anhaltendem Fieber, Atemnot oder starkem Krankheitsgefühl.'] }
  };
  const RETURN = ['Wieder einsteigen, wenn du mindestens 24 Stunden fieberfrei bist, ohne fiebersenkende Mittel.', 'Die ersten 2 Trainings plant forza automatisch leichter. Faustregel: etwa so viele lockere Tage wie Tage mit Fieber.', 'Warnzeichen beim Wiedereinstieg: Brustschmerz, Herzstolpern, ungewöhnliche Atemnot oder Schwindel. Dann sofort aufhören und ärztlich abklären.'];
  const SRC = 'Quellen: Eichner 1993 (Hals-Check, Phys Sportsmed); Weidner u. a. 1998 (Med Sci Sports Exerc); Schwellnus u. a. 2016 (IOC-Konsens, Br J Sports Med); Hemilä & Chalker 2013 (Vitamin C, Cochrane).';
  F.sickHero = () => {
    const a = sickNow(); if (!a) return ''; const lv = a.mode === 'schwer' ? 'schwer' : a.mode === 'leicht' ? 'leicht' : null;
    if (!lv) return `<div class="card sk"><b>Wie krank bist du?</b><div class="small mute" style="margin:4px 0 10px">Der „Hals-Check“ entscheidet, ob leichte Bewegung geht.</div>
      <div class="list"><button class="it" data-act="sickLevel" data-v="leicht"><div class="grow"><b>Nur oberhalb des Halses</b><div class="small mute">Schnupfen, verstopfte Nase, Halskratzen, kein Fieber</div></div></button>
      <button class="it" data-act="sickLevel" data-v="schwer"><div class="grow"><b>Fieber oder unterhalb des Halses</b><div class="small mute">Gliederschmerzen, Husten auf der Brust, Magen-Darm, Fieber</div></div></button></div></div>`;
    const S = SICK[lv], th = F.therapy && F.therapy();
    return `<div class="card sk ${lv}"><div class="eyebrow">${lv === 'leicht' ? 'Hals-Check: grün' : 'Hals-Check: rot'}</div><b>${S.t}</b><ul>${S.l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${lv === 'leicht' ? `<div class="row gap">${th ? '<button class="btn pri grow" data-act="therQuick" data-min="10">Therapie, 10 min ruhig</button>' : ''}<button class="btn grow" data-act="startMobility" data-k="sanft">Sanfte Mobilität</button></div>` : ''}
      <div class="row gap" style="margin-top:10px"><button class="btn ghost grow" data-act="sickLevel" data-v="${lv === 'leicht' ? 'schwer' : 'leicht'}">${lv === 'leicht' ? 'Doch Fieber' : 'Nur Schnupfen'}</button><button class="btn ghost grow" data-act="sickDone">Wieder fit</button></div>
      <details class="sk-more"><summary class="small">Wiedereinstieg und Quellen</summary><ul class="small">${RETURN.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="small mute">${SRC}</div></details></div>`;
  };
  F.acts.sickLevel = async (t) => { const a = sickNow(); if (!a) return; a.mode = t.dataset.v; await F.save('absences', a.id, { mode: a.mode }); F.render(); };
  F.acts.sickDone = async () => { const a = sickNow(); if (!a) return; const y = F.addDays(F.today(), -1);
    if (a.from_date > y) { await F.del('absences', a.id); } else { a.to_date = y; await F.save('absences', a.id, { to_date: y }); }
    await F.refresh(); F.toast('Schön, dass du wieder fit bist. Die nächsten 2 Trainings sind leichter.', 3800); };
  // Infoseite in den Einstellungen
  F.views.m_krank = () => bk + `<div class="h1" style="margin-bottom:6px">Krank: trainieren oder nicht?</div><div class="small mute" style="margin-bottom:12px">Kein Ersatz für ärztlichen Rat, aber die Studienlage in kurz.</div>
    ${['leicht', 'schwer'].map((k) => `<div class="card sk ${k}"><b>${SICK[k].t}</b><ul>${SICK[k].l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
    <div class="card"><b>Wiedereinstieg</b><ul>${RETURN.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card"><b>Was beim Gesundwerden hilft</b><ul><li>Schlaf und Flüssigkeit. Bei Fieber zusätzlich etwa 0,5–1 l pro Grad über 37 °C.</li><li>Eiweiß und Energie nicht drastisch kürzen: Bei Kaloriendefizit plus Krankheit geht mehr Muskelmasse verloren.</li><li>Vitamin C regelmäßig verkürzt Erkältungen nur leicht (etwa 8 %) und verhindert sie nicht; hochdosiert erst bei Symptomen bringt nichts Sicheres.</li></ul></div>
    ${sickNow() ? '' : '<button class="btn pri block" data-act="sickAsk" data-k="krank">Ich bin krank: eintragen</button>'}<div class="small mute" style="margin:10px 4px 20px">${SRC}</div>`;
  /* ---------- Einstellungen: aufgeräumt in drei Gruppen (Training, Gesundheit, App) ----------
     Ersetzt die zusammengestückelte Liste der einzelnen Module; Unterseiten bleiben unverändert. */
  const prevMehr = F.views.mehr;
  F.views.mehr = (args) => {
    if (args && args[0]) return prevMehr(args);
    const sp = F.activeSplit(), st = F.S.strava, s = F.alcStats(), n = F.foodNeeds(), th = F.therapy ? F.therapy() : null, P = F.S.profile || {};
    const arrow = F.icon.chev.replace('<svg', '<svg width="18" height="18" style="stroke:var(--mute);fill:none;stroke-width:2"');
    const ic = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const I = { food: ic('<path d="M12 21c-4 0-7-3-7-7 0-5 4-7 7-7s7 2 7 7c0 4-3 7-7 7z"/><path d="M12 7c0-2 1-4 3-4"/>'), alc: ic('<path d="M8 3h8l-1 8a3 3 0 0 1-6 0z"/><path d="M12 14v7M9 21h6"/><path d="M4 4l16 16"/>'),
      ther: ic('<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>'), paint: ic('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>'),
      save: ic('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>'), rules: ic('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>') };
    const row = (r, i, t, sub) => `<button class="it" data-act="nav" data-r="${r}"><div class="ico">${i}</div><div class="grow"><b>${t}</b><div class="small mute">${sub}</div></div>${arrow}</button>`;
    const grp = (t, rows) => `<div class="eyebrow st-g">${t}</div><div class="card list">${rows.join('')}</div>`;
    const goals = (P.goals || []).join(' · ');
    return `<div class="h1" style="margin-bottom:14px">Einstellungen</div>
      <button class="card st-me" data-act="nav" data-r="mehr/profil"><div class="st-av">${esc(((P.display_name || 'Du')[0] || 'D').toUpperCase())}</div><div class="grow"><b>${esc(P.display_name || 'Profil')}</b><div class="small mute">${F.fmt(F.weightNow())} kg${P.height_cm ? ' · ' + Math.round(P.height_cm) + ' cm' : ''}${goals ? ' · ' + esc(goals) : ''}</div></div>${arrow}</button>
      ${grp('Training', [row('mehr/split', F.icon.kalender, 'Plan & Split', esc(sp ? sp.name : 'Noch kein Split gewählt')), row('mehr/schwerpunkte', F.icon.fortschritt, 'Schwerpunkte', 'Was dir gerade wichtig ist'),
        row('mehr/therapie', I.ther, 'Therapieplan', th ? esc(th.name) + ' · auch spontan startbar' : 'Übungen aus Physio oder Orthopädie'), row('mehr/mobility', ic('<circle cx="12" cy="5" r="2"/><path d="M12 7v6M8 21l4-8 4 8M5 10l7 2 7-2"/>'), 'Mobility', (() => { const p = ((F.S.profile && F.S.profile.prefs) || {}).mob || {}; return '5–20 min, für dich zusammengestellt' + (p.pre || p.post ? ' · im Training an' : ''); })()), row('mehr/geraete', F.icon.dumb, 'Geräte & Orte', F.S.equipment.map((p) => esc(p.name)).join(' · ')), row('katalog', F.icon.note, 'Übungskatalog', F.S.exercises.filter((e) => e.active).length + ' Übungen')])}
      ${grp('Gesundheit', [row('mehr/ernaehrung', I.food, 'Ernährung', `ca. ${r50(n.kcal).toLocaleString('de-DE')} kcal · ${r5(n.proteinLo)} g Eiweiß · Snacks`), row('mehr/alkohol', I.alc, 'Alkoholfreie Tage', s ? s.streak + ' Tage in Folge · ' + s.wkFree + '/' + s.wkN + ' diese Woche' : 'Zähler starten'),
        row('mehr/krank', ic('<path d="M10 3h4v4h4v4h-4v4h-4v-4H6V7h4z"/>'), 'Krank: was tun?', sickNow() ? 'Gerade krank eingetragen' : 'Hals-Check und Wiedereinstieg'), row('mehr/strava', F.icon.bike, 'Aktivitäten (Strava)', st && st.linked ? 'verbunden' : 'nicht verbunden')])}
      ${grp('App', [row('mehr/darstellung', I.paint, 'Darstellung', 'Farbe, Modus, Schrift, Startseite'), row('mehr/sicherung', I.save, 'Sicherung & Export', 'Deine Daten gehören dir'), row('mehr/regeln', I.rules, 'Erweitert: Regeln', 'Reserve, Pausen, Lastschritte'), row('mehr/ueber', F.icon.info, 'Über diese App', 'theis')])}
      <button class="btn ghost block" style="margin-top:6px" data-act="logout">Abmelden</button>`;
  };
})();
