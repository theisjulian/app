/* Word-Export (Bewertungsbögen nach ISB-Vorlage, Prüfungsplan) mit docx.js */
'use strict';
const Export = (() => {
  const D = window.docx;
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, ImageRun, VerticalAlign, PageBreak, TableLayoutType, HeightRule, Footer } = D;
  const W = 10206; // nutzbare Breite A4 bei 1,5 cm Rand (twips)
  const FONT = 'Arial';
  const GREY = 'D9D9D9';
  const b1 = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: b1, bottom: b1, left: b1, right: b1 };
  const NONE = { top: none, bottom: none, left: none, right: none };

  const t = (text, o = {}) => new TextRun({ text: String(text ?? ''), font: FONT, size: o.size || 20, bold: !!o.bold, color: o.color, italics: !!o.italics });
  const p = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [runs], alignment: o.align, spacing: { before: o.before || 0, after: o.after ?? 0, line: o.line }, keepNext: o.keepNext, bullet: o.bullet });
  const cell = (children, o = {}) => new TableCell({
    children: Array.isArray(children) ? children : [children], width: { size: o.w, type: WidthType.DXA }, borders: o.borders || ALL,
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined, verticalAlign: o.v || VerticalAlign.CENTER,
    rowSpan: o.rowSpan, columnSpan: o.span, margins: { top: o.m ?? 60, bottom: o.m ?? 60, left: 100, right: 100 } });
  const table = (rows, widths, o = {}) => new Table({ rows, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, alignment: o.align });
  const fmt = n => String(Math.round(n * 10) / 10).replace('.', L.dec || ',');
  /* Beschriftungen des Bogens in der Prüfungssprache */
  const LBL = {
    de: { head: 'Großer mündlicher Leistungsnachweis im Fach', examiner: 'Prüfer/in', school: 'Schule', year: 'Schuljahr', cls: 'Klasse', course: 'Kurs', section: 'Ausbildungsabschnitt', date: 'Datum', name: 'Name',
      cats: { pron: 'Aussprache / Intonation', lang: 'Sprachliche Mittel / Sprachrichtigkeit', inter: 'Gesprächsfähigkeit / Strategie', content: 'Aufgabenerfüllung / Inhalt', npLang: 'Sprachliche Leistung' },
      np: 'Notenpunkte', npRounded: 'Notenpunkte (gerundet)', be: 'BE', of: 'von', remark: 'Bemerkung', verdict: 'Worturteil', total: 'Gesamtbewertung', reached: 'Erreichte BE', grade: 'Note',
      sigT: 'Datum, Unterschrift der Lehrkraft', sigP: 'Kenntnis genommen (Erziehungsberechtigte)', cap: 'Ein Bereich wurde mit 0 Notenpunkten bewertet; die Gesamtbewertung ist daher begrenzt.', cap4: 'Ein Bereich wurde mit höchstens 3 Notenpunkten bewertet; die Gesamtbewertung ist daher begrenzt.', dec: ',', locale: 'de-DE',
      subj: { Englisch: 'Englisch', Italienisch: 'Italienisch', Französisch: 'Französisch', Spanisch: 'Spanisch', Russisch: 'Russisch', Chinesisch: 'Chinesisch' } },
    en: { head: 'Oral examination in', examiner: 'Examiner', school: 'School', year: 'School year', cls: 'Class', course: 'Course', section: 'Semester', date: 'Date', name: 'Name',
      cats: { pron: 'Pronunciation / Intonation', lang: 'Range and accuracy of language', inter: 'Interaction / Strategies', content: 'Task fulfilment / Content', npLang: 'Language' },
      np: 'Points', npRounded: 'Points (rounded)', be: 'pts', of: 'of', remark: 'Comment', verdict: 'Overall comment', total: 'Overall assessment', reached: 'Points achieved', grade: 'Grade',
      sigT: 'Date, teacher’s signature', sigP: 'Seen by parent/guardian', cap: 'One area was awarded 0 points; the overall mark is therefore capped.', cap4: 'One area was awarded 3 points or fewer; the overall mark is therefore capped.', dec: '.', locale: 'en-GB',
      subj: { Englisch: 'English', Italienisch: 'Italian', Französisch: 'French', Spanisch: 'Spanish', Russisch: 'Russian', Chinesisch: 'Chinese' } },
    it: { head: 'Prova orale di', examiner: 'Docente', school: 'Scuola', year: 'Anno scolastico', cls: 'Classe', course: 'Corso', section: 'Semestre', date: 'Data', name: 'Nome',
      cats: { pron: 'Pronuncia / Intonazione', lang: 'Mezzi linguistici / Correttezza', inter: 'Interazione / Strategie', content: 'Svolgimento del compito / Contenuto', npLang: 'Competenza linguistica' },
      np: 'Punti', npRounded: 'Punti (arrotondati)', be: 'p.', of: 'su', remark: 'Osservazione', verdict: 'Giudizio', total: 'Valutazione complessiva', reached: 'Punti ottenuti', grade: 'Voto',
      sigT: 'Data, firma del docente', sigP: 'Per presa visione (genitori)', cap: 'Un ambito è stato valutato con 0 punti; la valutazione complessiva è quindi limitata.', cap4: 'Un ambito è stato valutato con al massimo 3 punti; la valutazione complessiva è quindi limitata.', dec: ',', locale: 'it-IT',
      subj: { Englisch: 'inglese', Italienisch: 'italiano', Französisch: 'francese', Spanisch: 'spagnolo', Russisch: 'russo', Chinesisch: 'cinese' } },
    fr: { head: 'Épreuve orale de', examiner: 'Enseignant(e)', school: 'Établissement', year: 'Année scolaire', cls: 'Classe', course: 'Cours', section: 'Semestre', date: 'Date', name: 'Nom',
      cats: { pron: 'Prononciation / Intonation', lang: 'Moyens linguistiques / Correction', inter: 'Interaction / Stratégies', content: 'Réalisation de la tâche / Contenu', npLang: 'Compétence linguistique' },
      np: 'Points', npRounded: 'Points (arrondis)', be: 'pts', of: 'sur', remark: 'Remarque', verdict: 'Appréciation', total: 'Évaluation globale', reached: 'Points obtenus', grade: 'Note',
      sigT: 'Date, signature de l’enseignant(e)', sigP: 'Vu par les parents', cap: 'Un domaine a été noté 0 point ; l’évaluation globale est donc plafonnée.', cap4: 'Un domaine a été noté 3 points au maximum ; l’évaluation globale est donc plafonnée.', dec: ',', locale: 'fr-FR',
      subj: { Englisch: 'anglais', Italienisch: 'italien', Französisch: 'français', Spanisch: 'espagnol', Russisch: 'russe', Chinesisch: 'chinois' } },
    es: { head: 'Prueba oral de', examiner: 'Docente', school: 'Centro', year: 'Curso escolar', cls: 'Clase', course: 'Curso', section: 'Semestre', date: 'Fecha', name: 'Nombre',
      cats: { pron: 'Pronunciación / Entonación', lang: 'Recursos lingüísticos / Corrección', inter: 'Interacción / Estrategias', content: 'Realización de la tarea / Contenido', npLang: 'Competencia lingüística' },
      np: 'Puntos', npRounded: 'Puntos (redondeados)', be: 'p.', of: 'de', remark: 'Observación', verdict: 'Valoración', total: 'Valoración global', reached: 'Puntos obtenidos', grade: 'Nota',
      sigT: 'Fecha, firma del docente', sigP: 'Enterado (padres o tutores)', cap: 'Un ámbito se ha valorado con 0 puntos; la valoración global queda por ello limitada.', cap4: 'Un ámbito se ha valorado con 3 puntos como máximo; la valoración global queda por ello limitada.', dec: ',', locale: 'es-ES',
      subj: { Englisch: 'inglés', Italienisch: 'italiano', Französisch: 'francés', Spanisch: 'español', Russisch: 'ruso', Chinesisch: 'chino' } },
  };
  /* Referat (monologisches Raster): eigene Überschrift, Bereich „Aussprache / Intonation / Flüssigkeit“, Thema */
  const REF = {
    de: { head: 'Referat – kleiner mündlicher Leistungsnachweis im Fach', topic: 'Thema', flu: 'Aussprache / Intonation / Flüssigkeit', grp: 'Gruppenreferat mit', and: 'und' },
    en: { head: 'Oral presentation in', topic: 'Topic', flu: 'Pronunciation / Intonation / Fluency', grp: 'Group presentation with', and: 'and' },
    it: { head: 'Presentazione orale di', topic: 'Tema', flu: 'Pronuncia / Intonazione / Scorrevolezza', grp: 'Presentazione di gruppo con', and: 'e' },
    fr: { head: 'Exposé oral', topic: 'Sujet', flu: 'Prononciation / Intonation / Aisance', grp: 'Exposé de groupe avec', and: 'et' },
    es: { head: 'Presentación oral de', topic: 'Tema', flu: 'Pronunciación / Entonación / Fluidez', grp: 'Presentación en grupo con', and: 'y' },
  };
  for (const [k, l] of Object.entries(LBL)) { l.cats.flu = REF[k].flu; l.topic = REF[k].topic; l.grp = REF[k].grp; l.and = REF[k].and;
    l.hsRef = subj => k === 'fr' ? `Exposé oral ${/^[aeiouyéèh]/i.test(subj) ? 'd’' : 'de '}${subj}` : `${REF[k].head} ${subj}`; }
  /* Überschrift „Prüfung in/di/de …“ – im Französischen mit Elision (d’anglais, d’italien, d’espagnol) */
  for (const [k, l] of Object.entries(LBL)) l.hs = subj => k === 'fr' ? `Épreuve orale ${/^[aeiouyéèh]/i.test(subj) ? 'd’' : 'de '}${subj}` : `${l.head} ${subj}`;
  let L = LBL.de; let TIGHT = false; let DENSE = false; let BODY = 20;
  const tr = (d, lang) => lang === 'de' ? d : ((window.DESC_I18N || {})[d] || {})[lang] || d;
  const gap = (n = 120) => p(t(''), { after: n });

  function logoRun(settings, maxW = 175, maxH = 115) {
    const l = settings.logo; if (!l) return null;
    const bin = atob(l.data.split(',')[1]); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const s = Math.min(maxW / l.w, maxH / l.h); return new ImageRun({ type: 'png', data: bytes, transformation: { width: Math.round(l.w * s), height: Math.round(l.h * s) } });
  }

  /* Kopf wie ISB-Bogen: Fach/Prüfer/Schule/Schuljahr/Klasse/Datum/Name, rechts Logo */
  function header(ex, settings, student, levelLabel, item) {
    const lw = 2800, a = 3703, b = 3703;
    const logo = logoRun(settings);
    const ref = ex.kind === 'ref'; const day = ref && item && item.date ? item.date : ex.date;
    const dateTxt = day ? new Date(day + 'T12:00').toLocaleDateString(L.locale) : '';
    const isOS = SCHEMES[ex.scheme].type !== 'be';
    const rows = [
      new TableRow({ children: [cell(p(t((ref ? L.hsRef : L.hs)(L.subj[ex.subject] || ex.subject), { bold: true })), { w: a + b, span: 2 }),
        cell(logo ? p(logo, { align: AlignmentType.CENTER }) : p(t(''), {}), { w: lw, rowSpan: 4 })] }),
      new TableRow({ children: [cell(p([t(L.examiner + ': '), t(settings.examiner)]), { w: a }), cell(p([t(L.school + ': '), t(settings.school)]), { w: b })] }),
      new TableRow({ children: [cell(p([t((isOS ? L.course : L.year) + ': '), t(isOS ? ex.cls : settings.year)]), { w: a }), cell(p([t((isOS ? L.section : L.cls) + ': '), t(isOS ? (settings.year || '') : ex.cls)]), { w: b })] }),
      new TableRow({ children: [cell(p([t(L.date + ': '), t(dateTxt)]), { w: a }), cell(p([t(L.name + ': '), t(`${student.first} ${student.last}`.trim(), { bold: true })]), { w: b })] }),
    ];
    const badge = table([new TableRow({ children: [cell(p(t(levelLabel, { bold: true, size: 24, color: 'FFFFFF' }), { align: AlignmentType.CENTER }), { w: 1300, fill: '000000', borders: NONE })] })], [1300], { align: AlignmentType.RIGHT });
    if (ref) {
      /* Referat: Thema statt Prüfungsbezeichnung (die Art steht schon in der Überschrift) */
      const tl = /^referat$/i.test(String(ex.title || '').trim()) ? '' : titleIn(ex.title, ex.wlang); const tp = item && item.topic ? String(item.topic).trim() : '';
      const w = item && item.with && item.with.length ? item.with : null; const wt = w ? (w.length > 1 ? w.slice(0, -1).join(', ') + ' ' + L.and + ' ' + w[w.length - 1] : w[0]) : '';
      const runs = [tl ? t(tl + (tp || w ? ' · ' : ''), { color: '555555' }) : null, tp ? t(L.topic + ': ', { bold: true }) : null, tp ? t(tp) : null, w ? t((tp ? ' · ' : '') + L.grp + ' ' + wt, { color: '555555' }) : null].filter(Boolean);
      return [badge, gap(80), table(rows, [a, b, lw]), p(runs.length ? runs : t(''), { before: 60, after: 120 })];
    }
    return [badge, gap(80), table(rows, [a, b, lw]), p(t(titleIn(ex.title, ex.wlang), { color: '555555' }), { before: 60, after: 120 })];
  }

  function catBlock(ex, settings, c, r) {
    const sc = SCHEMES[ex.scheme]; const v = r.scores[c]; const isNP = sc.type === 'np';
    const label = L.cats[c];
    const w1 = 6000, w2 = 2606, w3 = 1600;
    const bar = isNP
      ? [cell(p(t(label, { bold: true })), { w: w1, fill: GREY }), cell(p([t(L.np + '  ', { bold: true }), t(String(v).padStart(2, '0'), { bold: true })], { align: AlignmentType.RIGHT }), { w: w2, fill: GREY }), cell(p(t(`${sc.w[c] * 10} %`, { bold: true }), { align: AlignmentType.CENTER }), { w: w3, fill: GREY })]
      : [cell(p(t(label, { bold: true })), { w: w1, fill: GREY }), cell(p(t(`${sc.f[c]} x ${fmt(v)} / ${maxOf(ex.scheme, c)} ${L.be}`, { bold: true }), { align: AlignmentType.RIGHT }), { w: w2, fill: GREY }), cell(p(t(`${fmt(v * sc.f[c])} ${L.be}`, { bold: true }), { align: AlignmentType.RIGHT }), { w: w3, fill: GREY })];
    const body = [];
    if (settings.showDesc) for (const d of descriptor(ex.scheme, c, v)) body.push(p([t('• ', { size: BODY }), t(tr(d, ex.wlang), { size: BODY })], { after: 0 }));
    const note = String((r.notes || {})[c] || '').trim();
    if (note) body.push(p([t('• ', { size: BODY }), t(L.remark + ': ', { bold: true, size: BODY }), t(note, { size: BODY })], { before: body.length ? (DENSE ? 30 : 60) : 0, after: 0 }));
    if (!body.length) body.push(p(t('')), p(t('')));
    return [table([new TableRow({ cantSplit: true, children: bar })], [w1, w2, w3]),
      table([new TableRow({ children: [cell(body, { w: W, v: VerticalAlign.TOP, m: DENSE ? 20 : TIGHT ? 30 : 60 })] })], [W]), gap(DENSE ? 20 : TIGHT ? 30 : 70)];
  }

  function totals(ex, e) {
    const sc = SCHEMES[ex.scheme]; const out = [p(t(L.total, { bold: true }), { after: 80, keepNext: true })];
    if (sc.type === 'be') {
      const key = (ex.pct && ex.pct !== 50) ? keyFromPercent(ex.scheme, ex.pct) : sc.key;
      const rg = keyRanges(ex.scheme, key); const cw = Math.floor((W - 1600) / 6);
      const keyT = table([
        new TableRow({ children: [cell(p(t(sc.badge || sc.label, { bold: true, color: 'FFFFFF' })), { w: 1000, fill: '000000' }), cell(p(t(L.be)), { w: 600 }), ...rg.map(x => cell(p(t(`${fmt(x.from)}–${fmt(x.to)}`), { align: AlignmentType.CENTER }), { w: cw, fill: x.grade === e.grade ? GREY : undefined }))] }),
        new TableRow({ children: [cell(p(t(L.grade)), { w: 1000 }), cell(p(t('')), { w: 600 }), ...rg.map(x => cell(p(t(String(x.grade), { bold: x.grade === e.grade }), { align: AlignmentType.CENTER }), { w: cw, fill: x.grade === e.grade ? GREY : undefined }))] }),
      ], [1000, 600, ...rg.map(() => cw)]);
      const resT = table([
        new TableRow({ children: [cell(p(t(L.reached, { bold: true })), { w: 2000 }), cell(p(t(`${fmt(e.be)} / ${e.max}`, { bold: true }), { align: AlignmentType.CENTER }), { w: 1300 })] }),
        new TableRow({ children: [cell(p(t(L.grade, { bold: true })), { w: 2000 }), cell(p(t(String(e.grade), { bold: true }), { align: AlignmentType.CENTER }), { w: 1300 })] }),
      ], [2000, 1300], { align: AlignmentType.RIGHT });
      out.push(keyT, gap(80), resT);
    } else if (sc.type === 'bep') {
      out.push(table([
        new TableRow({ children: [cell(p(t(L.reached, { bold: true })), { w: 2600 }), cell(p(t(`${fmt(e.be)} ${L.of} ${e.max}`, { bold: true }), { align: AlignmentType.CENTER }), { w: 1600 })] }),
        new TableRow({ children: [cell(p(t(L.np, { bold: true })), { w: 2600 }), cell(p(t(String(e.np).padStart(2, '0'), { bold: true }), { align: AlignmentType.CENTER }), { w: 1600 })] }),
      ], [2600, 1600], { align: AlignmentType.RIGHT }));
    } else {
      out.push(table([
        new TableRow({ children: [cell(p(t(L.np, { bold: true })), { w: 8606, fill: GREY }), cell(p(t(fmt(e.npRaw)), { align: AlignmentType.CENTER }), { w: 1600 })] }),
        new TableRow({ children: [cell(p(t(L.npRounded, { bold: true })), { w: 8606, fill: GREY }), cell(p(t(String(e.np).padStart(2, '0'), { bold: true }), { align: AlignmentType.CENTER }), { w: 1600 })] }),
      ], [8606, 1600]));
      if (e.capNote) out.push(p(t(e.npCapped <= 3 ? L.cap : L.cap4, { italics: true }), { before: 60 }));
    }
    return out;
  }

  function verdictBlock(text) {
    return [table([new TableRow({ cantSplit: true, children: [cell(p(t(L.verdict, { bold: true })), { w: W, fill: GREY })] })], [W]),
      table([new TableRow({ children: [cell(p(t(text || '', { size: BODY })), { w: W, v: VerticalAlign.TOP, m: DENSE ? 30 : TIGHT ? 40 : 60 })] })], [W]), gap(DENSE ? 50 : TIGHT ? 70 : 110)];
  }
  function signatures(settings) {
    /* Unterschriften bleiben immer zusammen (Linie und Beschriftung nie auf getrennten Seiten) */
    const line = () => p(t('________________________________'), { before: DENSE ? 150 : 220, keepNext: true });
    /* Absatz davor: sonst verschmilzt Word die Tabelle mit der Ergebnistabelle */
    const out = [gap(40), table([new TableRow({ cantSplit: true, children: [
      cell([line(), p(t(L.sigT))], { w: W / 2, borders: NONE }),
      cell(settings.parentSig ? [line(), p(t(L.sigP))] : [p(t(''))], { w: W / 2, borders: NONE }),
    ] })], [W / 2, W / 2])];
    return out;
  }

  /* ---------- Bogen-Designs „Klar“ und „Ruhig“ (Einstellung bogenDesign): gleicher Inhalt wie der ISB-Bogen, nur andere Darstellung.
     klar = feine Linien, viel Weißraum; ruhig = helle Flächen mit farbigem Rand links. ISB (classic) bleibt unverändert. ---------- */
  let DS = 'classic';
  const ACC = '1F3A5F', SOFT = 'F3F5F8', LINE = 'C9D1DC', MUTED = '5B6573';
  const bd = (sz, col) => ({ style: BorderStyle.SINGLE, size: sz, color: col });
  const tx = (text, o = {}) => new TextRun({ text: String(text ?? ''), font: FONT, size: o.size || 20, bold: !!o.bold, color: o.color, italics: !!o.italics, allCaps: !!o.caps, characterSpacing: o.sp });
  const mcell = (children, o = {}) => new TableCell({ children: Array.isArray(children) ? children : [children], width: { size: o.w, type: WidthType.DXA }, borders: o.borders || NONE,
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined, verticalAlign: o.v || VerticalAlign.CENTER, columnSpan: o.span,
    margins: { top: o.mt ?? 50, bottom: o.mb ?? 50, left: o.ml ?? 0, right: o.mr ?? 0 } });
  const panel = DSp => DSp === 'ruhig';
  function mHeader(ex, settings, student, levelLabel, item) {
    const logo = logoRun(settings, 160, 100);
    const ref = ex.kind === 'ref'; const day = ref && item && item.date ? item.date : ex.date;
    const dateTxt = day ? new Date(day + 'T12:00').toLocaleDateString(L.locale) : '';
    const isOS = SCHEMES[ex.scheme].type !== 'be';
    const kick = (ref ? L.hsRef : L.hs)(L.subj[ex.subject] || ex.subject);
    const meta = (a, b) => [tx(a + ' ', { size: 17, color: MUTED }), tx(b || '–', { size: 18 })];
    const sep = () => tx('     ', { size: 18 });
    const badge = new Table({ rows: [new TableRow({ children: [mcell(p(tx(levelLabel, { bold: true, size: 22, color: 'FFFFFF' }), { align: AlignmentType.CENTER }), { w: 1100, fill: ACC, mt: 40, mb: 40 })] })],
      width: { size: 1100, type: WidthType.DXA }, columnWidths: [1100], layout: TableLayoutType.FIXED, alignment: AlignmentType.RIGHT });
    const left = [
      p(tx(kick, { size: 17, bold: true, color: ACC, caps: true, sp: 6 })),
      p(tx(`${student.first} ${student.last}`.trim(), { size: 36, bold: true, color: '111111' }), { before: 60 }),
      p([...meta(isOS ? L.course + ':' : L.cls + ':', ex.cls), sep(), ...meta((isOS ? L.section : L.year) + ':', settings.year), sep(), ...meta(L.date + ':', dateTxt)], { before: 120 }),
      p([...meta(L.examiner + ':', settings.examiner), sep(), ...meta(L.school + ':', settings.school)], { before: 40 }),
    ];
    const right = [logo ? p(logo, { align: AlignmentType.RIGHT }) : p(tx('')), p(tx(''), { after: 60 }), badge];
    const head = new Table({ rows: [new TableRow({ children: [mcell(left, { w: W - 2800, v: VerticalAlign.BOTTOM, mb: 120 }), mcell(right, { w: 2800, v: VerticalAlign.TOP, mb: 120 })] })],
      width: { size: W, type: WidthType.DXA }, columnWidths: [W - 2800, 2800], layout: TableLayoutType.FIXED });
    const rule = new Paragraph({ children: [], border: { bottom: bd(12, ACC) }, spacing: { after: 0 } });
    let runs;
    if (ref) {
      const tl = /^referat$/i.test(String(ex.title || '').trim()) ? '' : titleIn(ex.title, ex.wlang); const tp = item && item.topic ? String(item.topic).trim() : '';
      const w = item && item.with && item.with.length ? item.with : null; const wt = w ? (w.length > 1 ? w.slice(0, -1).join(', ') + ' ' + L.and + ' ' + w[w.length - 1] : w[0]) : '';
      runs = [tl ? tx(tl + (tp || w ? ' · ' : ''), { color: MUTED }) : null, tp ? tx(L.topic + ': ', { bold: true }) : null, tp ? tx(tp) : null, w ? tx((tp ? ' · ' : '') + L.grp + ' ' + wt, { color: MUTED }) : null].filter(Boolean);
    } else runs = [tx(titleIn(ex.title, ex.wlang), { color: MUTED })];
    return [head, rule, p(runs.length ? runs : tx(''), { before: 100, after: DENSE ? 120 : 200 })];
  }
  /* Bereichskopf: Bezeichnung links, Punkte rechts */
  function mBar(label, right, ds) {
    const pan = panel(ds);
    const cells = [mcell(p(tx(label, { bold: true, size: 21, color: pan ? '111111' : ACC })), { w: W - 3600, fill: pan ? SOFT : undefined, ml: pan ? 160 : 0, mt: pan ? (TIGHT ? 50 : 90) : 40, mb: pan ? 20 : (TIGHT ? 40 : 60), borders: pan ? { ...NONE, left: bd(24, ACC) } : { ...NONE, bottom: bd(6, LINE) } }),
      mcell(p(right, { align: AlignmentType.RIGHT }), { w: 3600, fill: pan ? SOFT : undefined, mr: pan ? 160 : 0, mt: pan ? (TIGHT ? 50 : 90) : 40, mb: pan ? 20 : (TIGHT ? 40 : 60), borders: pan ? NONE : { ...NONE, bottom: bd(6, LINE) } })];
    return new TableRow({ cantSplit: true, children: cells });
  }
  function mBody(children, ds) {
    const pan = panel(ds);
    return new TableRow({ children: [mcell(children, { w: W, span: 2, fill: pan ? SOFT : undefined, ml: pan ? 160 : 0, mr: pan ? 160 : 0, mt: pan ? 20 : (TIGHT ? 40 : 70), mb: pan ? (TIGHT ? 50 : 100) : 20, borders: pan ? { ...NONE, left: bd(24, ACC) } : NONE, v: VerticalAlign.TOP })] });
  }
  const mTable = rows => new Table({ rows, width: { size: W, type: WidthType.DXA }, columnWidths: [W - 3600, 3600], layout: TableLayoutType.FIXED });
  function mCat(ex, settings, c, r) {
    const sc = SCHEMES[ex.scheme]; const v = r.scores[c]; const isNP = sc.type === 'np'; const label = L.cats[c];
    const right = isNP ? [tx(L.np + '  ', { size: 18, color: MUTED }), tx(String(v).padStart(2, '0'), { bold: true, size: 22 }), tx(`   ·   ${sc.w[c] * 10} %`, { size: 18, color: MUTED })]
      : [tx(`${sc.f[c]} × ${fmt(v)} / ${maxOf(ex.scheme, c)} ${L.be}`, { size: 18, color: MUTED }), tx('   =   ', { size: 18, color: MUTED }), tx(`${fmt(v * sc.f[c])} ${L.be}`, { bold: true, size: 21 })];
    const body = [];
    const dot = () => tx('•  ', { size: BODY, color: ACC, bold: true });
    if (settings.showDesc) for (const d of descriptor(ex.scheme, c, v)) body.push(p([dot(), tx(tr(d, ex.wlang), { size: BODY, color: '222222' })], { after: 20 }));
    const note = String((r.notes || {})[c] || '').trim();
    if (note) body.push(p([dot(), tx(L.remark + ': ', { bold: true, size: BODY }), tx(note, { size: BODY })], { before: body.length ? (DENSE ? 30 : 60) : 0, after: 0 }));
    if (!body.length) body.push(p(tx('')), p(tx('')));
    return [mTable([mBar(label, right, DS), mBody(body, DS)]), gap(DENSE ? 40 : TIGHT ? 60 : panel(DS) ? 110 : 120)];
  }
  function mVerdict(text) {
    return [mTable([mBar(L.verdict, [tx('')], DS), mBody([p(tx(text || '', { size: BODY, color: '111111' }), { line: 276 })], DS)]), gap(DENSE ? 60 : TIGHT ? 90 : 140)];
  }
  function mTotals(ex, e) {
    const sc = SCHEMES[ex.scheme]; const out = [];
    const lt = { top: bd(4, LINE), bottom: bd(4, LINE), left: bd(4, LINE), right: bd(4, LINE) };
    const IW = panel(DS) ? W - 320 : W;   /* innerhalb der Fläche (Innenabstand links/rechts) */
    const WH = panel(DS) ? 'FFFFFF' : undefined;   /* auf der Fläche von „Ruhig“: Schlüssel und Kästen weiß */
    const kc = (children, o = {}) => mcell(children, { ml: 80, mr: 80, mt: 50, mb: 50, borders: lt, fill: WH, ...o });
    const big = (lab, val, w) => mcell([p(tx(lab, { size: 16, color: MUTED, caps: true, sp: 8 }), { align: AlignmentType.CENTER }), p(tx(val, { bold: true, size: 30, color: ACC }), { align: AlignmentType.CENTER, before: 20 })], { w, fill: WH, ml: 80, mr: 80, mt: 70, mb: 70, borders: { top: bd(8, ACC), bottom: bd(8, ACC), left: bd(8, ACC), right: bd(8, ACC) } });
    if (sc.type === 'be') {
      const key = (ex.pct && ex.pct !== 50) ? keyFromPercent(ex.scheme, ex.pct) : sc.key;
      const rg = keyRanges(ex.scheme, key); const cw = Math.floor((IW - 1300 - 3000 - 200) / 6);
      const keyT = new Table({ rows: [
        new TableRow({ children: [kc(p(tx(sc.badge || sc.label, { bold: true, color: 'FFFFFF', size: 17 })), { w: 850, fill: ACC }), kc(p(tx(L.be, { size: 16, color: MUTED })), { w: 450 }), ...rg.map(x => kc(p(tx(`${fmt(x.from)}–${fmt(x.to)}`, { size: 16, color: x.grade === e.grade ? 'FFFFFF' : '333333', bold: x.grade === e.grade }), { align: AlignmentType.CENTER }), { w: cw, fill: x.grade === e.grade ? ACC : WH }))] }),
        new TableRow({ children: [kc(p(tx(L.grade, { size: 16, color: MUTED })), { w: 850 }), kc(p(tx('')), { w: 450 }), ...rg.map(x => kc(p(tx(String(x.grade), { bold: true, size: 19, color: x.grade === e.grade ? 'FFFFFF' : '333333' }), { align: AlignmentType.CENTER }), { w: cw, fill: x.grade === e.grade ? ACC : WH }))] }),
      ], width: { size: 1300 + cw * 6, type: WidthType.DXA }, columnWidths: [850, 450, ...rg.map(() => cw)], layout: TableLayoutType.FIXED });
      const res = new Table({ rows: [new TableRow({ children: [big(L.reached, `${fmt(e.be)} / ${e.max}`, 1650), mcell(p(tx('')), { w: 100 }), big(L.grade, String(e.grade), 1250)] })],
        width: { size: 3000, type: WidthType.DXA }, columnWidths: [1650, 100, 1250], layout: TableLayoutType.FIXED });
      out.push(new Table({ rows: [new TableRow({ children: [mcell(keyT, { w: IW - 3000, v: VerticalAlign.CENTER }), mcell(res, { w: 3000, v: VerticalAlign.CENTER })] })], width: { size: IW, type: WidthType.DXA }, columnWidths: [IW - 3000, 3000], layout: TableLayoutType.FIXED }));
    } else if (sc.type === 'bep') {
      out.push(new Table({ rows: [new TableRow({ children: [mcell(p(tx('')), { w: IW - 3700 }), big(L.reached, `${fmt(e.be)} ${L.of} ${e.max}`, 1900), mcell(p(tx('')), { w: 100 }), big(L.np, String(e.np).padStart(2, '0'), 1700)] })],
        width: { size: IW, type: WidthType.DXA }, columnWidths: [IW - 3700, 1900, 100, 1700], layout: TableLayoutType.FIXED }));
    } else {
      out.push(new Table({ rows: [new TableRow({ children: [mcell(p(tx('')), { w: IW - 4100 }), big(L.np, fmt(e.npRaw), 1900), mcell(p(tx('')), { w: 100 }), big(L.npRounded, String(e.np).padStart(2, '0'), 2100)] })],
        width: { size: IW, type: WidthType.DXA }, columnWidths: [IW - 4100, 1900, 100, 2100], layout: TableLayoutType.FIXED }));
      if (e.capNote) out.push(p(tx(e.npCapped <= 3 ? L.cap : L.cap4, { italics: true, color: MUTED }), { before: 80 }));
    }
    if (panel(DS)) return [mTable([mBar(L.total, [tx('')], DS), mBody([p(tx(''), { after: 40 }), ...out], DS)])];
    return [mTable([mBar(L.total, [tx('')], DS)]), gap(80), ...out];
  }
  function mSign(settings) {
    const sig = lab => [p(tx(''), { before: DENSE ? 300 : 460 }), new Paragraph({ children: [], border: { bottom: bd(6, '8A94A3') }, spacing: { after: 40 } }), p(tx(lab, { size: 16, color: MUTED }))];
    return [gap(60), new Table({ rows: [new TableRow({ cantSplit: true, children: [mcell(sig(L.sigT), { w: W / 2 - 300, mr: 0 }), mcell(p(tx('')), { w: 600 }), mcell(settings.parentSig ? sig(L.sigP) : [p(tx(''))], { w: W / 2 - 300 })] })],
      width: { size: W, type: WidthType.DXA }, columnWidths: [W / 2 - 300, 600, W / 2 - 300], layout: TableLayoutType.FIXED })];
  }

  function sheet(ex, settings, item) {
    const { s, r, e, verdict } = item; const sc = SCHEMES[ex.scheme];
    /* Viel Text (lange Notizen + Worturteil): etwas engere Abstände, damit der Bogen auf eine Seite passt */
    TIGHT = Object.values(r.notes || {}).join('').length + String(verdict || '').length > 650;
    /* Sehr viel Text: geschätzte Zeilenzahl (≈ 105 Zeichen je Zeile bei 10 pt) – ab hier 9 pt für Beschreibungen, Notizen und Worturteil,
       damit Gesamtbewertung und Unterschriften nie allein auf eine zweite Seite rutschen */
    const lines = x => Math.max(1, Math.ceil(String(x || '').length / 105));
    let est = lines(verdict) + 2;
    for (const c of catsOf(ex.scheme)) { const ds = settings.showDesc ? descriptor(ex.scheme, c, r.scores[c]) : []; est += 2 + ds.reduce((a, d) => a + lines(tr(d, ex.wlang)), 0); const n = String((r.notes || {})[c] || '').trim(); if (n) est += lines(L.remark + ': ' + n); }
    est += sc.type === 'be' ? 7 : 3;   /* Gesamtbewertung: Notenschlüssel + Ergebnis bzw. Notenpunkte */
    if (ex.kind === 'ref' && item.topic) est += lines(item.topic) - 1;
    /* Klar/Ruhig brauchen im Kopf etwas mehr Platz → zwei Zeilen früher verdichten */
    DENSE = est > (DS === 'classic' ? 39 : 37); BODY = DENSE ? 18 : 20; if (DENSE) TIGHT = true;
    const level = sc.type === 'np' ? 'Q 12/13' : sc.type === 'bep' ? 'B1' : (sc.badge || sc.label);
    if (DS !== 'classic') return [...mHeader(ex, settings, s, level, item), ...catsOf(ex.scheme).flatMap(c => mCat(ex, settings, c, r)), ...mVerdict(verdict), ...mTotals(ex, e), ...mSign(settings)];
    return [...header(ex, settings, s, level, item), ...catsOf(ex.scheme).flatMap(c => catBlock(ex, settings, c, r)), ...verdictBlock(verdict), ...totals(ex, e), ...signatures(settings)];
  }

  const PAGE = { page: { size: { width: 11906, height: 16838 }, margin: { top: 794, bottom: 794, left: 850, right: 850 } } };
  /* Fußzeile: theis-Wortmarke + Copyright (auf allen Word-Ausgaben) */
  const FOOT = () => {
    const wm = window.THEIS_WORDMARK; const runs = [];
    /* „© 2026“ + Logo + „· Voce“ (kein doppeltes „theis“); das Logo hat Rand ringsum und wird nicht angeschnitten */
    if (wm) { const bin = atob(wm.data.split(',')[1]); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      runs.push(t('© 2026 ', { size: 16, color: '888888' }), new ImageRun({ type: 'png', data: bytes, transformation: { width: 46, height: Math.round(46 * wm.h / wm.w) } }), t(' · Voce', { size: 16, color: '888888' })); }
    else runs.push(t('© 2026 theisapps · Voce', { size: 16, color: '888888' }));
    return { default: new Footer({ children: [p(runs, { align: AlignmentType.CENTER })] }) };
  };
  /* Bewertungsbögen: statt theis-Fußzeile die Quellenangabe des ISB (mit Link zur Fundstelle) */
  const SRC = { de: 'Bewertungsraster und Notenschlüssel:', en: 'Assessment grids and grading scale:', it: 'Griglie di valutazione e tabella dei voti:', fr: 'Grilles d’évaluation et barème :', es: 'Rúbricas de evaluación y baremo:' };
  /* Eigener Notenschlüssel (Notengrenze ≠ 50 %): Raster vom ISB, Schlüssel von der Lehrkraft angepasst – so auch in der Quellenangabe */
  const SRCK = { de: (n, pc) => `Bewertungsraster: ${n}. Notenschlüssel von der Lehrkraft angepasst (Grenze für die Note 4: ${pc} %).`,
    en: (n, pc) => `Assessment grids: ${n}. Grading scale adjusted by the teacher (pass mark: ${pc} %).`,
    it: (n, pc) => `Griglie di valutazione: ${n}. Tabella dei voti adattata dal docente (soglia della sufficienza: ${pc} %).`,
    fr: (n, pc) => `Grilles d’évaluation : ${n}. Barème adapté par l’enseignant(e) (seuil de la moyenne : ${pc} %).`,
    es: (n, pc) => `Rúbricas de evaluación: ${n}. Baremo adaptado por el docente (umbral del aprobado: ${pc} %).` };
  let SRCEX = null;
  const SRCFOOT = lang => ({ default: new Footer({ children: [
    p(t(SRCEX && SCHEMES[SRCEX.scheme].type === 'be' && SRCEX.pct && SRCEX.pct !== 50 ? (SRCK[lang] || SRCK.de)(ISB.name, SRCEX.pct) : `${SRC[lang] || SRC.de} ${ISB.name}`, { size: 13, color: '888888' }), { align: AlignmentType.CENTER }),
    p(new D.ExternalHyperlink({ link: ISB.url, children: [new TextRun({ text: ISB.url, font: FONT, size: 13, color: '5A6B8C' })] }), { align: AlignmentType.CENTER })] }) });
  /* foot === false: ohne theis-Fußzeile (Bewertungsbögen gehen an Schüler und Eltern – dort kein theis-Logo), dafür Quellenangabe ISB */
  function doc(children, many, foot) {
    const sections = (many || [children]).map(ch => ({ properties: PAGE, children: ch, footers: foot === false ? SRCFOOT(L === LBL.de ? 'de' : Object.keys(LBL).find(k => LBL[k] === L)) : FOOT() }));
    return new Document({ creator: 'Voce', styles: { default: { document: { run: { font: FONT, size: 20 } } } }, sections });
  }

  /* Einheitliche Dateinamen: „2026-11-12 10B Englisch – Prüfungsplan“ – sortieren sich im Ordner nach Datum */
  function fileBase(ex, what) {
    return [ex.date || '', ex.cls || '', ex.subject || ''].filter(x => String(x).trim()).join(' ') + ' – ' + what;
  }
  async function saveBytes(bytes, filename, ext) {
    filename = filename.replace(/[\/\\:*?"<>|]+/g, ' ').replace(/\s{2,}/g, ' ').replace(/\s+(\.\w+)$/, '$1').trim();
    if (window.native && window.native.saveFile) {
      const r = await window.native.saveFile({ name: filename, data: bytes, ext });
      if (r && r.ok) toastMsg(`Gespeichert: ${r.name}`);
      return r;
    }
    const blob = new Blob([bytes]); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    toastMsg('Datei gespeichert');
  }
  function toastMsg(m) { const el = document.getElementById('toast'); if (!el) return; el.textContent = m; el.classList.add('show'); clearTimeout(toastMsg._t); toastMsg._t = setTimeout(() => el.classList.remove('show'), 2400); }

  async function sheets(ex, settings, items, all) {
    L = LBL[ex.wlang] || LBL.de; SRCEX = ex; DS = { klar: 'klar', ruhig: 'ruhig' }[settings.bogenDesign] || 'classic';
    const blob = await Packer.toArrayBuffer(doc(null, items.map(it => sheet(ex, settings, it)), false));
    const ref = ex.kind === 'ref';
    const name = fileBase(ex, all ? (ref ? 'Bewertungsbögen Referate' : 'Bewertungsbögen') : `Bewertungsbogen ${ref ? 'Referat ' : ''}${items[0].s.last} ${items[0].s.first}`) + '.docx';
    return saveBytes(new Uint8Array(blob), name, 'docx');
  }

  /* Referatsliste als Word: Nr., Datum, Uhrzeit, Name, Thema */
  async function refList(ex, settings, students) {
    L = LBL.de;
    const byId = id => students.find(s => s.id === id);
    const [h0, m0] = (ex.start || '08:00').split(':').map(Number); let day = null, tt = 0;
    const sch = ex.groups.map(g => { const d = g.date || ex.date || ''; if (d !== day) { day = d; tt = h0 * 60 + m0; } const st = tt, en = tt + ((g.dur != null && g.dur !== '' && +g.dur > 0) ? Math.round(+g.dur) : (+ex.dur || 0) * Math.max(1, g.members.length)); tt = en + (+ex.gap || 0) + (g.breakAfter ? Math.max(0, g.brk != null ? +g.brk || 0 : +ex.brk || 0) : 0); return { g, st, en, d }; });
    const hm = x => `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
    const dd = iso => iso ? new Date(iso + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
    const logo = logoRun(settings, 140, 60);
    const head = table([new TableRow({ children: [
      cell([p(t('Referate', { bold: true, size: 36 })), p(t(`${/^referat$/i.test(String(ex.title || '').trim()) ? '' : ex.title + ' · '}${ex.subject} · ${ex.cls}`, { size: 22 }), { before: 60 }), p(t([`${ex.dur} Minuten je ${ex.groups.some(g => g.members.length > 1) ? 'Person' : 'Referat'}`, ex.room ? 'Raum ' + ex.room : ''].filter(Boolean).join(' · '), { size: 22 }), { before: 40 })], { w: 7606, borders: NONE, v: VerticalAlign.TOP }),
      cell(logo ? p(logo, { align: AlignmentType.RIGHT }) : p(t('')), { w: 2600, borders: NONE, v: VerticalAlign.TOP })] })], [7606, 2600]);
    const w = [700, 1700, 1500, 2700, 3606];
    const H = ['Nr.', 'Datum', 'Uhrzeit', 'Name', 'Thema'];
    const rows = [new TableRow({ tableHeader: true, children: H.map((x, i) => cell(p(t(x, { bold: true })), { w: w[i], fill: GREY })) })];
    sch.forEach(({ g, st, en, d }, i) => {
      const ss = g.members.map(byId).filter(Boolean);
      rows.push(new TableRow({ cantSplit: true, children: [cell(p(t(String(i + 1), { bold: true }), { align: AlignmentType.CENTER }), { w: w[0] }), cell(p(t(dd(d))), { w: w[1] }), cell(p(t(`${hm(st)} – ${hm(en)}`)), { w: w[2] }),
        cell(ss.length ? ss.map(s => p(t(`${s.first} ${s.last}`.trim()))) : p(t('')), { w: w[3] }), cell(p(t(g.topic || '')), { w: w[4] })] }));
      const nx = sch[i + 1];
      if (g.breakAfter && nx && nx.d === d) rows.push(new TableRow({ children: [cell(p(t(`Pause · ${g.brk != null ? +g.brk : (+ex.brk || 0)} Min.`, { italics: true, size: 18 }), { align: AlignmentType.CENTER }), { w: W, span: 5, fill: 'F2F2F2' })] }));
    });
    const children = [head, gap(240), table(rows, w)];
    if (ex.planNote) children.push(p(t(ex.planNote), { before: 240 }));
    const buf = await Packer.toArrayBuffer(doc(children));
    return saveBytes(new Uint8Array(buf), fileBase(ex, 'Referatsliste') + '.docx', 'docx');
  }

  async function plan(ex, settings, students) {
    if (ex.kind === 'ref') return refList(ex, settings, students);
    L = LBL.de;
    const byId = id => students.find(s => s.id === id);
    const sch = (() => { const [h, m] = (ex.start || '08:00').split(':').map(Number); let tt = h * 60 + m; return ex.groups.map(g => { const st = tt, en = tt + (+ex.dur || 0); tt = en + (+ex.gap || 0) + (g.breakAfter ? Math.max(0, g.brk != null ? +g.brk || 0 : +ex.brk || 0) : 0); return { g, st, en }; }); })();
    const hm = x => `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
    const logo = logoRun(settings, 140, 60);
    const dateTxt = ex.date ? new Date(ex.date + 'T12:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const head = table([new TableRow({ children: [
      cell([p(t('Prüfungsplan', { bold: true, size: 36 })), p(t(`${ex.title} · ${ex.subject} · ${ex.cls}`, { size: 22 }), { before: 60 }), p(t([dateTxt, ex.room ? 'Raum ' + ex.room : ''].filter(Boolean).join(' · '), { size: 22 }), { before: 40 })], { w: 7606, borders: NONE, v: VerticalAlign.TOP }),
      cell(logo ? p(logo, { align: AlignmentType.RIGHT }) : p(t('')), { w: 2600, borders: NONE, v: VerticalAlign.TOP })] })], [7606, 2600]);
    const w = [900, 1900, 7406];
    const rows = [new TableRow({ tableHeader: true, children: [cell(p(t('Nr.', { bold: true })), { w: w[0], fill: GREY }), cell(p(t('Uhrzeit', { bold: true })), { w: w[1], fill: GREY }), cell(p(t('Schülerinnen und Schüler', { bold: true })), { w: w[2], fill: GREY })] })];
    sch.forEach(({ g, st, en }, i) => {
      rows.push(new TableRow({ cantSplit: true, children: [cell(p(t(String(i + 1), { bold: true }), { align: AlignmentType.CENTER }), { w: w[0] }), cell(p(t(`${hm(st)} – ${hm(en)}`)), { w: w[1] }),
        cell(p(t(g.members.map(byId).filter(Boolean).map(s => `${s.first} ${s.last}`.trim()).join(', '))), { w: w[2] })] }));
      if (g.breakAfter && i < sch.length - 1) rows.push(new TableRow({ children: [cell(p(t(`Pause · ${g.brk != null ? +g.brk : (+ex.brk || 0)} Min.`, { italics: true, size: 18 }), { align: AlignmentType.CENTER }), { w: W, span: 3, fill: 'F2F2F2' })] }));
    });
    const children = [head, gap(240), table(rows, w)];
    if (ex.parts) children.push(p([t('Ablauf: ', { bold: true }), t(`${ex.parts}, ${ex.dur} Minuten je Gruppe.`)], { before: 240 }));
    if (ex.planNote) children.push(p(t(ex.planNote), { before: 120 }));
    const buf = await Packer.toArrayBuffer(doc(children));
    return saveBytes(new Uint8Array(buf), fileBase(ex, 'Prüfungsplan') + '.docx', 'docx');
  }

  /* Aufgabenblätter: what = 'cards' | 'examiner', fmt = 'docx' | 'pdf' */
  async function tasks(ex, settings, students, sch, what, fmt) {
    const kit = { D, t, p, cell, table, gap, W, GREY, NONE, FONT, LBL };
    const models = Tasks.build(ex, settings, students, sch, kit, what);
    const base = fileBase(ex, what === 'cards' ? 'Prüfungskarten' : 'Prüferblätter');
    if (fmt === 'docx') {
      const buf = await Packer.toArrayBuffer(doc(null, models.map(m => Tasks.docxChildren(m, kit)), true));
      return saveBytes(new Uint8Array(buf), `${base}.docx`, 'docx');
    }
    const html = Tasks.html(models, base);
    if (fmt === 'html') return html;
    if (window.native && window.native.pdfFromHtml) { const pdf = await window.native.pdfFromHtml(html); return saveBytes(new Uint8Array(pdf), `${base}.pdf`, 'pdf'); }
    const w = window.open('', '_blank'); if (!w) { toastMsg('Das Fenster für den Ausdruck wurde blockiert.'); return; }
    w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400);
  }

  /* Modelle der Aufgabenblätter für den Druckdialog (print.js) */
  function taskModels(ex, settings, students, sch, what) { return Tasks.build(ex, settings, students, sch, { D, t, p, cell, table, gap, W, GREY, NONE, FONT, LBL }, what); }
  return { sheets, plan, tasks, saveBytes, fileBase, taskModels, LBL };
})();
