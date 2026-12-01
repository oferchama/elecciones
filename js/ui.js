/* La Moncloa: interfaz */
(function () {
  'use strict';
  const E = window.Engine, C = window.Charts;
  const L = window.L || ((es) => es);
  const LANG = window.LANG || 'es';
  const EN = LANG === 'en';
  const BASE = window.SCENARIOS.spain;
  let S = BASE, M = E.model(S);
  function useScenario(presetId, seed, pos) { S = E.deriveScenario(BASE, presetId, seed, pos); M = E.model(S); }
  const SAVE_KEY = 'moncloa-save-v1';

  let st = null;
  const ui = { tab: 'overview', drawer: null, draft: null, filter: '', queue: [], nav: [], navIdx: -1, catOpen: {} };

  // ── Utilidades ──────────────────────────────────────────────
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (x, d = 1) => {
    const s = Math.abs(x).toFixed(d).split('.');
    s[0] = s[0].length > 4 ? s[0].replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.') : s[0];
    return (x < 0 && Number(Math.abs(x).toFixed(d)) !== 0 ? '−' : '') + s.join(EN ? '.' : ',');
  };
  const PS = EN ? '%' : ' %'; // signo de porcentaje
  const pct = (x, d = 1) => nf(x * 100, d) + PS;
  const eur = (bn) => {
    const a = Math.abs(bn), sg = bn < 0 ? '−' : '';
    if (EN) {
      if (a > 0 && a < 0.95) return sg + '€' + nf(a * 1000, a < 0.1 ? 1 : 0).replace(/\.0$/, '') + 'M';
      if (a >= 1000) return sg + '€' + nf(a / 1000, 2) + 'tn';
      return sg + '€' + nf(a, a >= 100 ? 0 : 1) + 'bn';
    }
    if (a > 0 && a < 0.95) return sg + nf(a * 1000, a < 0.1 ? 1 : 0).replace(/,0$/, '') + ' M€';
    if (a >= 1000) return sg + nf(a / 1000, 2) + ' bill. €';
    return sg + nf(a, a >= 100 ? 0 : 1) + ' mil M€';
  };
  const kEur = (x, d = 1) => (EN ? '€' + nf(x, d) + 'k' : nf(x, d) + ' mil €'); // miles de euros
  const YR = L('/año', '/yr');
  // Títulos guardados en la partida: se muestran en el idioma activo si se puede
  const ptitle = (p) => (p.titleL && p.titleL[LANG]) || p.title;
  const gtitle = (g) => ((S.goals || []).find((x) => x.id === g.id) || g).title;
  const signed = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '±') + nf(Math.abs(x), d);
  const nameOf = (id) => (S.sims[id] ? S.sims[id].name : S.groups[id] ? S.groups[id].name : M.policyById[id] ? M.policyById[id].name : id);
  const kindOf = (id) => (S.sims[id] ? 'sim' : S.groups[id] ? 'group' : null);
  const partyInfo = (id) => (id === 'player' ? { id, name: st.player.name, short: st.player.short, color: st.player.color } : S.parties.find((p) => p.id === id));
  const dateLabel = (y, q) => `${L('T', 'Q')}${q} ${y}`;
  const shortLabel = (lbl) => lbl.replace(/^[TQ]/, L('T', 'Q')).replace(' 20', " '");
  const quarters = (n) => (EN ? `${n} quarter${n === 1 ? '' : 's'}` : `${n} trimestre${n === 1 ? '' : 's'}`);
  const moodColor = (h) => (h < 0.38 ? 'var(--bad)' : h < 0.47 ? 'var(--warn)' : 'var(--good)');
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch (e) { /* almacenamiento no disponible */ } },
    clear() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nada */ } },
  };
  const save = () => store.set(E.serialise(st));

  function simTone(id, deltaTurns = 4) {
    const s = S.sims[id];
    const h = st.history.sims[id] || [];
    const prev = h.length > deltaTurns ? h[h.length - 1 - deltaTurns] : h[0];
    const d = st.sims[id] - (prev == null ? st.sims[id] : prev);
    if (!s.good || Math.abs(d) < 0.004) return { d, cls: 'faint', arrow: '→' };
    const better = s.good === 'high' ? d > 0 : d < 0;
    return { d, cls: better ? 'good' : 'bad', arrow: d > 0 ? '↑' : '↓' };
  }
  const trendArrow = (d, eps = 0.005, mult = 100, dec = 1) => (Math.abs(d) < eps ? '<span class="trend faint">→</span>' : `<span class="trend ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${nf(Math.abs(d * mult), dec)}</span>`);
  const toneColor = (cls) => (cls === 'good' ? 'var(--good)' : cls === 'bad' ? 'var(--bad)' : 'var(--ink-3)');

  function meter(p, ps) {
    if (!ps.active && p.availableFrom && st.year < p.availableFrom) return `<span class="meter off">${L('Desde', 'From')} ${p.availableFrom}</span>`;
    if (!ps.active) return `<span class="meter off">${L('No vigente', 'Not in force')}</span>`;
    const n = Math.round(ps.v * 5 + 0.0001);
    let h = '';
    for (let i = 0; i < 5; i++) h += `<i class="${i < Math.max(1, n) ? 'on' : ''}"></i>`;
    return `<span class="meter" title="${esc(E.levelLabel(p, ps.v))}">${h}</span>`;
  }

  function toast(msg, kind = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.innerHTML = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; }, 3800);
    setTimeout(() => el.remove(), 4200);
  }

  // ── Cabecera ────────────────────────────────────────────────
  function renderHeader() {
    const v = st.lastVote;
    const b = st.lastBudget;
    const left = st.nextElectionTurn - st.turn;
    const P = st.history.polls;
    const dp = P.length > 1 ? P[P.length - 1].shares.player - P[P.length - 2].shares.player : 0;
    $('#hdr-party').textContent = `${st.player.leader} · ${st.player.name}`;
    $('#hdr-stats').innerHTML = `
      <div class="chip"><span class="k">${L('Fecha', 'Date')}</span><span class="v">${dateLabel(st.year, st.quarter)}</span></div>
      <div class="chip" data-action="tab" data-tab="parliament" title="${L('Tu intención de voto', 'Your voting intention')}"><span class="k">${L('Encuestas', 'Polls')}</span><span class="v">${pct(v.shares.player)} <span class="trend ${dp >= 0 ? 'good' : 'bad'}">${dp >= 0 ? '▲' : '▼'}</span></span></div>
      <div class="chip opt" data-action="tab" data-tab="voters"><span class="k">${L('Aprobación', 'Approval')}</span><span class="v">${pct(v.approval, 0)}</span></div>
      <div class="chip opt" data-action="tab" data-tab="news"><span class="k">${L('Puntos', 'Points')}</span><span class="v">${st.score || 0}</span></div>
      <div class="chip" data-action="tab" data-tab="policies" title="${L('Capital político', 'Political capital')}: +${nf(st.capitalIncome || 0)} ${L('por trimestre', 'per quarter')}"><span class="k">${L('Capital', 'Capital')}</span><span class="v">${Math.floor(st.capital)}</span></div>
      <div class="chip opt" data-action="tab" data-tab="budget"><span class="k">${b.deficit >= 0 ? L('Déficit', 'Deficit') : L('Superávit', 'Surplus')}</span><span class="v ${b.deficit / st.gdp > 0.03 ? 'bad' : b.deficit < 0 ? 'good' : ''}">${eur(Math.abs(b.deficit))} <span class="sub">${pct(Math.abs(b.deficit) / st.gdp)}</span></span></div>
      <div class="chip opt" data-action="tab" data-tab="budget"><span class="k">${L('Deuda', 'Debt')}</span><span class="v">${pct(st.debt / st.gdp, 0)}</span></div>
      <div class="chip" data-action="tab" data-tab="parliament"><span class="k">${L('Elecciones', 'Election')}</span><span class="v ${left <= 2 ? 'warn' : ''}">${left <= 0 ? L('Ahora', 'Now') : left + L(' trim.', ' qtrs')}</span></div>`;
    $('#btn-next').disabled = !!st.gameOver;
  }

  const TABS = [
    ['overview', L('Resumen', 'Overview')], ['policies', L('Políticas', 'Policies')], ['indicators', L('País', 'Country')], ['voters', L('Votantes', 'Voters')],
    ['parliament', L('Parlamento', 'Parliament')], ['budget', L('Presupuesto', 'Budget')], ['news', L('Noticias', 'News')],
  ];
  function renderTabs() {
    const bad = S.situations.filter((s) => s.bad && st.situations[s.id]).length;
    const bar = $('#tabs');
    const keep = bar.scrollLeft;
    bar.innerHTML = TABS.map(([id, label]) => `<button class="tab" role="tab" data-action="tab" data-tab="${id}" aria-selected="${ui.tab === id}">${label}${id === 'indicators' && bad ? `<span class="badge" title="${L('Crisis activas', 'Active crises')}">${bad}</span>` : ''}</button>`).join('');
    // En móvil las pestañas no caben: la activa siempre a la vista, y un degradado si quedan más a la derecha
    bar.scrollLeft = keep;
    const act = bar.querySelector('[aria-selected="true"]');
    if (act && (act.offsetLeft < bar.scrollLeft || act.offsetLeft + act.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = act.offsetLeft - 24;
    const edge = () => bar.classList.toggle('more-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4);
    edge();
    if (!bar._edge) { bar._edge = true; bar.addEventListener('scroll', edge, { passive: true }); window.addEventListener('resize', edge); }
  }

  // ── Resumen ─────────────────────────────────────────────────
  // Situaciones y sucesos, juntos, en una sola franja
  function nowStrip() {
    const sits = S.situations.filter((s) => st.situations[s.id]);
    const evs = E.activeEvents(st, S);
    if (!sits.length && !evs.length) return '';
    const items = sits.map((s) => { const k = situationSim(s), lv = k && situationLevels(s, k); return `<button class="sit ${s.bad ? 'bad' : 'good'}" data-action="open" data-kind="situation" data-id="${s.id}" ${lv ? `title="${s.bad ? L('Se resuelve', 'Resolved') : L('Se acaba', 'Ends')}: ${esc(S.sims[k].name)} ${lv.end}"` : ''}>${esc(s.name)}</button>`; })
      .concat(evs.map((e) => `<button class="sit event" data-action="open" data-kind="event" data-id="${e.id}">${esc(e.title)} <span class="faint small">· ${quarters(e.left)}</span></button>`));
    return `<div class="now-strip"><span class="now-h">${L('Ahora mismo', 'Right now')}</span><div class="sit-list">${items.join('')}</div></div>`;
  }

  function viewOverview() {
    const v = st.lastVote;
    const proj = v.projected;
    const inv = E.investiture(st, S, proj);
    const left = st.nextElectionTurn - st.turn;
    const keys = ['growth', 'unemployment', 'inflation', 'housing', 'riskPremium', 'tension', 'health', 'water'];
    const kpis = keys.map((id) => {
      const s = S.sims[id], t = simTone(id);
      return `<button class="kpi" data-action="open" data-kind="sim" data-id="${id}">
        <span class="k">${esc(s.name)}</span>
        <span class="v">${s.fmt(st.sims[id])} <span class="trend ${t.cls}">${t.arrow}</span></span>
        ${C.sparkline(st.history.sims[id], { color: toneColor(t.cls), w: 140, h: 26 })}
      </button>`;
    }).join('');
    const bh = st.history.budget;
    const defs = wageKpi() + `
      <button class="kpi" data-action="tab" data-tab="budget"><span class="k">${L('Déficit', 'Deficit')}</span><span class="v">${pct(st.lastBudget.deficit / st.gdp)}</span>${C.sparkline(bh.map((x) => x.deficit), { color: 'var(--ink-3)', w: 140, h: 26 })}</button>
      <button class="kpi" data-action="tab" data-tab="budget"><span class="k">${L('Deuda pública', 'Public debt')}</span><span class="v">${pct(st.debt / st.gdp, 0)}</span>${C.sparkline(bh.map((x) => x.debt), { color: 'var(--ink-3)', w: 140, h: 26 })}</button>`;
    const groups = M.groupIds.filter((g) => !S.groups[g].hidden).map((g) => ({ g, h: st.groupHappy[g], size: v.groupStats[g].size })).filter((x) => x.size > 0.02);
    groups.sort((a, b) => a.h - b.h);
    const angry = groups.slice(0, 4), happy = groups.slice(-4).reverse();
    const grpRow = (x) => `<tr class="click" data-action="open" data-kind="group" data-id="${x.g}"><td>${esc(S.groups[x.g].name)}</td><td style="width:45%"><div class="mood"><div class="bar"><b style="width:${(x.h * 100).toFixed(0)}%;background:${moodColor(x.h)}"></b></div><span class="small num">${(x.h * 100).toFixed(0)}</span></div></td></tr>`;
    return `
      ${nowStrip()}
      <div class="section-title"><h2>${L('Estado de la nación', 'State of the nation')}</h2></div>
      <div class="kpis">${kpis}${defs}</div>
      <div class="section-title"><h2>${L('Elecciones', 'Elections')}</h2></div>
      <div class="hero">
        <div class="card hero-main">
          <div class="row between wrap">
            <div>
              <div class="muted small">${L('Intención de voto', 'Voting intention')} · ${esc(st.player.name)}</div>
              <div class="row" style="align-items:baseline;gap:12px"><span class="big-num">${pct(v.shares.player)}</span><span class="muted">${proj.player} ${L('escaños', 'seats')}</span></div>
            </div>
            <div style="text-align:right">
              <div class="muted small">${left > 0 ? L(`Elecciones en ${quarters(left)}`, `Election in ${quarters(left)}`) : L('Elecciones este trimestre', 'Election this quarter')}</div>
              <div class="row" style="justify-content:flex-end;gap:6px;margin-top:4px"><span class="vote-pill ${inv.success ? 'yes' : 'no'}">${inv.success ? L('Seguirías gobernando', 'You would stay in power') : L('Perderías el Gobierno', 'You would lose power')}</span><button class="btn sm ghost" data-action="tab" data-tab="parliament">${L('Ver', 'View')}</button></div>
            </div>
          </div>
          ${pollChart(260)}
        </div>
        <div class="card"><div class="card-h"><h3>${L('Si hoy hubiera elecciones', 'If there were an election today')}</h3><span class="faint small">${L('Según las encuestas', 'Based on the polls')}</span></div>${coalitionBlock(inv)}${hemi(proj)}${legend(proj)}</div>
      </div>
      ${goalsCard()}
      <div class="ov-grid" style="margin-top:24px">
        ${socialCard()}
        <div class="ov-side">
          <div class="card"><div class="card-h"><h3>${L('Los más descontentos', 'Most unhappy')}</h3></div><table class="tbl">${angry.map(grpRow).join('')}</table></div>
          <div class="card"><div class="card-h"><h3>${L('Los más satisfechos', 'Most satisfied')}</h3></div><table class="tbl">${happy.map(grpRow).join('')}</table></div>
        </div>
      </div>
      <div class="grid g2" style="margin-top:16px">${risksCard()}</div>`;
  }

  function pollChart(h = 240) {
    const polls = st.history.polls;
    const latest = polls[polls.length - 1].shares;
    const ids = Object.keys(latest).filter((k) => k === 'player' || latest[k] > 0.025);
    const series = ids.map((id) => {
      const p = partyInfo(id);
      return { name: p.name, label: p.short, color: p.color, bold: id === 'player', values: polls.map((x) => x.shares[id] * 100) };
    });
    return C.lineChart(series, polls.map((x) => shortLabel(x.label)), { h, yMin: 0, yFmt: (v) => nf(v, 0) + PS, aria: L('Evolución de las encuestas', 'Poll trend') });
  }

  function orderedParties(seats) {
    const pos = E.playerPosition(st, S);
    return E.allParties(S).map((p) => ({ ...partyInfo(p.id), lr: p.isPlayer ? pos.lr : p.lr, n: seats[p.id] || 0 })).filter((p) => p.n > 0).sort((a, b) => a.lr - b.lr);
  }
  function hemi(seats, opts = {}) {
    const parts = orderedParties(seats).map((p) => ({ id: p.id, color: p.color, n: p.n, label: p.short }));
    return C.hemicycle(parts, S.chamberSeats, { w: opts.w || 420, center: String(seats.player || 0), centerSub: L('escaños ', 'seats ') + esc(st.player.short) });
  }
  function legend(seats) {
    return `<div class="legend">${orderedParties(seats).map((p) => `<span><i class="dot" style="background:${p.color}"></i>${esc(p.short)} <b>${p.n}</b></span>`).join('')}</div>`;
  }

  function newsList(items) {
    if (!items.length) return `<div class="faint">${L('Todavía no hay noticias.', 'No news yet.')}</div>`;
    return `<div class="news-list">${items.map((n) => `<div class="news ${n.kind}"><div class="when">${dateLabel(n.year, n.quarter)}</div><div><div class="t">${esc(n.title)}</div><div class="d">${esc(n.text)}</div></div></div>`).join('')}</div>`;
  }

  function targetsCard() {
    const gs = st.lastVote.groupStats;
    const ids = M.groupIds.filter((g) => !S.groups[g].hidden && gs[g].size > 0.01);
    const swing = ids.map((g) => ({ g, v: gs[g].size * (1 - gs[g].player) * gs[g].swing })).sort((a, b) => b.v - a.v).slice(0, 5);
    const risk = ids.map((g) => ({ g, v: gs[g].size * gs[g].player * gs[g].risk })).sort((a, b) => b.v - a.v).slice(0, 5);
    const angry = ids.map((g) => ({ g, v: gs[g].unhappyDefect || 0, over: (gs[g].unhappyDefect || 0) / gs[g].size })).filter((x) => x.v > 0.02).sort((a, b) => b.over - a.over).slice(0, 5);
    const row = (x, txt) => `<tr class="click" data-action="open" data-kind="group" data-id="${x.g}"><td>${esc(S.groups[x.g].name)}</td><td class="num small">${txt}</td></tr>`;
    return `<div class="card">
      <div class="card-h"><h3>${L('Voto en juego', 'Votes in play')}</h3></div>
      <div class="muted small">${L('Podrían votarte', 'Could vote for you')}</div>
      <table class="tbl" style="margin-bottom:12px">${swing.map((x) => row(x, `${pct(x.v, 1)} ${L('del electorado', 'of voters')}`)).join('')}</table>
      <div class="muted small">${L('Podrían abandonarte', 'Could desert you')}</div>
      <table class="tbl" style="margin-bottom:12px">${risk.map((x) => row(x, `${pct(x.v, 1)} ${L('del electorado', 'of voters')}`)).join('')}</table>
      ${angry.length ? `<div class="muted small">${L('Los más desencantados', 'Most disillusioned')}</div>
      <table class="tbl">${angry.map((x) => row(x, `${nf(x.over, 1)}× ${L('su peso', 'their share')}`)).join('')}</table>` : ''}
    </div>`;
  }

  const moodPts = (x) => signed(x * 100, 1);
  function analysisHtml(a, opts = {}) {
    if (!a) return `<div class="faint">${L('Aún no hay elecciones anteriores con las que comparar.', 'No earlier election to compare with yet.')}</div>`;
    const dShare = a.shareNow - a.shareBefore;
    const flows = (obj) => Object.entries(obj).filter(([, v]) => v > 0.001).sort((x, y) => y[1] - x[1]);
    const lost = flows(a.lost), gained = flows(a.gained);
    const flowList = (list, sign) => list.length ? list.map(([id, v]) => { const p = partyInfo(id); return `<span class="row small"><i class="dot" style="background:${p.color}"></i>${esc(p.short)} <b class="${sign > 0 ? 'good' : 'bad'}">${sign > 0 ? '+' : '−'}${nf(v * 100, 1)}</b></span>`; }).join('') : `<span class="faint small">${L('ninguno', 'none')}</span>`;
    const dLr = a.posNow.lr - a.posBefore.lr, dCen = a.posNow.cen - a.posBefore.cen;
    const shifts = [];
    if (Math.abs(dLr) > 0.02) shifts.push(L(`más a la ${dLr > 0 ? 'derecha' : 'izquierda'}`, `further ${dLr > 0 ? 'right' : 'left'}`));
    if (Math.abs(dCen) > 0.02) shifts.push(L(`más ${dCen > 0 ? 'centralista' : 'autonomista'}`, `more ${dCen > 0 ? 'centralist' : 'pro-devolution'}`));
    const drivers = [
      ...a.topCauses.map((c) => ({ name: c.name, kind: c.kind, id: c.id, delta: c.delta })),
      { name: L('Desgaste del Gobierno', 'Wear and tear of office'), kind: 'fatigue', delta: a.fatigueMood },
      { name: a.adaptation < 0 ? L('Los votantes se acostumbran a lo bueno', 'Voters get used to good times') : L('Los votantes perdonan y olvidan', 'Voters forgive and forget'), kind: 'adaptation', delta: a.adaptation },
    ].filter((d) => Math.abs(d.delta) > 0.0005).sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta)).slice(0, opts.max || 8);
    const scale = Math.max(0.01, ...drivers.map((d) => Math.abs(d.delta)));
    const kindLbl = { policy: L('política', 'policy'), sim: '', situation: L('situación', 'situation'), event: L('suceso', 'event'), fatigue: L('tiempo en el poder', 'time in office'), adaptation: '' };
    const groups = a.groups.slice().sort((x, y) => x.impact - y.impact);
    const losers = groups.filter((g) => g.impact < -0.001).slice(0, 4), winners = groups.filter((g) => g.impact > 0.001).reverse().slice(0, 3);
    const gRow = (g) => `<tr class="click" data-action="open" data-kind="group" data-id="${g.id}"><td>${esc(S.groups[g.id].name)}</td><td class="num small" data-label="${L('Te votan', 'Back you')}">${pct(g.supportBefore, 0)} → <b>${pct(g.supportNow, 0)}</b></td><td class="num small ${g.dMood >= 0 ? 'good' : 'bad'}" data-label="${L('Ánimo', 'Mood')}">${moodPts(g.dMood)}</td></tr>`;
    return `
      <div class="stat-row" style="margin-bottom:12px">
        <div class="stat"><div class="k">${L('Tu voto', 'Your vote')}</div><div class="v">${pct(a.shareBefore)} → ${pct(a.shareNow)} <span class="small ${dShare >= 0 ? 'good' : 'bad'}">${signed(dShare * 100)}</span></div></div>
        <div class="stat"><div class="k">${L('Ánimo medio', 'Average mood')}</div><div class="v">${(a.moodBefore * 100).toFixed(0)} → ${(a.moodNow * 100).toFixed(0)}</div></div>
        <div class="stat"><div class="k">${L('Tu posición', 'Your position')}</div><div class="v small" style="font-size:13px">${shifts.length ? shifts.join(', ') : L('sin cambios', 'unchanged')}</div></div>
      </div>
      <div class="grid g2">
        <div>
          <h3>${L('Qué ha movido el ánimo', 'What has moved the mood')}</h3>
          <div class="faint small" style="margin-bottom:6px">${L('Desde', 'Since')} ${dateLabel(a.since.year, a.since.quarter)}</div>
          <div class="fx-list">${drivers.map((d) => fxRow(d.id || d.kind, d.delta, { kind: ['policy', 'sim', 'situation', 'event'].includes(d.kind) ? d.kind : 'none', id: d.id || '', name: d.name, kindLabel: kindLbl[d.kind] || '', scale, right: `<span class="${d.delta >= 0 ? 'good' : 'bad'}">${moodPts(d.delta)}</span>` })).join('') || `<div class="faint small">${L('Nada destacable.', 'Nothing notable.')}</div>`}</div>
        </div>
        <div>
          <h3>${L('Adónde han ido tus votantes', 'Where your voters went')}</h3>
          <div class="small muted">${L('Perdidos a favor de', 'Lost to')}</div><div class="row wrap" style="gap:4px 12px;margin:4px 0 8px">${flowList(lost, -1)}</div>
          <div class="small muted">${L('Ganados a', 'Won from')}</div><div class="row wrap" style="gap:4px 12px;margin:4px 0 12px">${flowList(gained, 1)}</div>
          ${losers.length ? `<h3 style="margin-top:6px">${L('Grupos que más te han costado', 'Groups that cost you most')}</h3><table class="tbl stack">${losers.map(gRow).join('')}</table>` : ''}
          ${winners.length && !opts.compact ? `<h3 style="margin-top:12px">${L('Grupos que has ganado', 'Groups you have won')}</h3><table class="tbl stack">${winners.map(gRow).join('')}</table>` : ''}
        </div>
      </div>`;
  }

  function changeEffects(c) {
    const p = M.policyById[c.id];
    const f = (st2, v) => (st2.active ? v : 0);
    const curve = { l: (v) => v, sqrt: (v) => Math.sqrt(v), sq: (v) => v * v };
    const out = p._fx.map((e) => ({ t: e.t, d: e.a * (curve[e.c](f(c.to, c.to.v)) - curve[e.c](f(c.from, c.from.v))) })).filter((x) => Math.abs(x.d) > 0.002);
    return { sims: out.filter((x) => kindOf(x.t) === 'sim').sort((a, b) => Math.abs(b.d) - Math.abs(a.d)), groups: out.filter((x) => kindOf(x.t) === 'group').sort((a, b) => a.d - b.d) };
  }
  function changesCard() {
    const now = st.changes || [];
    const real = now.filter((c) => c.from.active !== c.to.active || Math.abs(c.from.v - c.to.v) > 0.004);
    const list = real;
    if (!list.length) return '';
    const lvl = (p, x) => (x.active ? E.levelLabel(p, x.v) : L('No vigente', 'Not in force'));
    let totalBudget = 0, totalCap = 0;
    const rows = list.map((c) => {
      const p = M.policyById[c.id];
      const after = c.to.active ? E.policyBudget(st, S, p, c.to.v) : 0;
      const before = c.from.active ? E.policyBudget(st, S, p, c.from.v) : 0;
      const bd = p.budget ? (after - before) * (p.budget[0] === 'rev' ? 1 : -1) : 0;
      totalBudget += bd; totalCap += c.cost;
      const fx = changeEffects(c);
      const simTxt = fx.sims.slice(0, 4).map((x) => { const good = signColorForSim(x.t, x.d).includes('good'); return `<span class="${good ? 'good' : 'bad'}">${x.d > 0 ? '▲' : '▼'} ${esc(nameOf(x.t))}</span>`; }).join(' · ');
      const up = fx.groups.filter((x) => x.d > 0).slice(-3).reverse(), down = fx.groups.filter((x) => x.d < 0).slice(0, 3);
      const gTxt = (arr) => arr.map((x) => `${esc(nameOf(x.t))} <b>${signed(x.d * 100, 0)}</b>`).join(', ');
      return `<tr class="click" data-action="open" data-kind="policy" data-id="${c.id}">
        <td><b>${esc(p.name)}</b><div class="small muted">${esc(lvl(p, c.from))} → <b>${esc(lvl(p, c.to))}</b></div></td>
        <td class="small" data-label="${L('Indicadores', 'Indicators')}">${simTxt || '<span class="faint">–</span>'}</td>
        <td class="small" data-label="${L('Votantes', 'Voters')}">${up.length ? `<span class="good">${L('Contentos:', 'Pleased:')}</span> ` + gTxt(up) : ''}${up.length && down.length ? '<br>' : ''}${down.length ? `<span class="bad">${L('Molestos:', 'Annoyed:')}</span> ` + gTxt(down) : ''}</td>
        <td class="num small ${bd > 0.0005 ? 'good' : bd < -0.0005 ? 'bad' : 'faint'}" data-label="${L('Presupuesto', 'Budget')}">${Math.abs(bd) < 0.0005 ? '–' : (bd > 0 ? '+' : '−') + eur(Math.abs(bd)) + YR}</td>
        <td class="num small" data-label="${L('Capital', 'Capital')}">${c.cost}</td></tr>`;
    }).join('');
    return `<div class="card" style="margin-bottom:16px">
      <div class="card-h"><h3>${L('Cambios de este trimestre', 'Changes this quarter')}</h3>
        <span class="faint small">${list.length} ${list.length > 1 ? L('políticas', 'policies') : L('política', 'policy')} · ${totalCap} ${L('de capital', 'capital')} · ${L('presupuesto', 'budget')} ${Math.abs(totalBudget) < 0.0005 ? L('neutro', 'neutral') : (totalBudget > 0 ? '+' : '−') + eur(Math.abs(totalBudget)) + YR}</span></div>
      <table class="tbl stack"><thead><tr><th>${L('Política', 'Policy')}</th><th>${L('Indicadores', 'Indicators')}</th><th>${L('Ánimo de los votantes', 'Voter mood')}</th><th class="num">${L('Presupuesto', 'Budget')}</th><th class="num">${L('Capital', 'Capital')}</th></tr></thead><tbody>${rows}</tbody></table>
    </div>`;
  }

  function promisesCard() {
    const ps = st.promises || [];
    const kept = ps.filter((p) => p.status === 'kept').length, broken = ps.filter((p) => p.status === 'broken').length;
    const rows = ps.map((p) => {
      const c = E.promiseCheck(st, S, p);
      const mark = p.status === 'kept' ? '✓' : p.status === 'broken' ? '✗' : '';
      const info = p.status === 'open' ? (p.keep ? L('Compromiso: no lo rompas', 'Pledge: do not break it') : esc(c.now) + ' <span class="faint">/ ' + esc(c.target) + '</span>') : p.status === 'kept' ? L('Cumplida', 'Kept') : L('Incumplida', 'Broken');
      const by = p.by ? `<span class="kind-tag">${L('Pacto con', 'Pact with')} ${esc((partyInfo(p.by) || {}).short || p.by)}</span> ` : '';
      const cls = `goal ${p.status === 'kept' ? 'done' : p.status === 'broken' ? 'failed' : ''}`;
      const inner = `<span class="goal-mark">${mark}</span><span class="goal-t">${by}${esc(ptitle(p))}</span><span class="goal-v small">${info}`;
      // Las promesas sobre una política llevan a ella
      const pid = p.type === 'policies' && p.demands && p.demands[0] && M.policyById[p.demands[0][0]] ? p.demands[0][0] : null;
      return pid
        ? `<button class="${cls} goal-link" data-action="goto-policy" data-id="${pid}" title="${L('Ver la política', 'See the policy')}: ${esc(M.policyById[pid].name)}">${inner} <span class="goal-go" aria-hidden="true">→</span></span></button>`
        : `<div class="${cls}">${inner}</span></div>`;
    }).join('');
    const due = st.nextElectionTurn - st.turn;
    return `<div class="section-title"><h2>${L('Tus promesas', 'Your promises')}</h2><span class="faint small">${kept} ${L('cumplidas', 'kept')} · ${broken} ${L('incumplidas', 'broken')} · ${L('se juzgan', 'judged')} ${due > 0 ? L('en ', 'in ') + quarters(due) : L('ahora', 'now')}</span></div><div class="goals">${rows}</div>`;
  }

  function goalsCard() {
    if ((st.promises || []).length) return promisesCard();
    const goals = st.goals || [];
    if (!goals.length) return '';
    const done = goals.filter((g) => (st.goalsDone || {})[g.id]).length;
    const rows = goals.map((g) => {
      const gs = E.goalStatus(st, S, g);
      const fin = (st.goalsDone || {})[g.id];
      return `<div class="goal ${fin ? 'done' : ''}">
        <span class="goal-mark">${fin ? '✓' : ''}</span>
        <span class="goal-t">${esc(gtitle(g))}</span>
        <span class="goal-v small">${fin ? dateLabel(fin.year, fin.quarter) : g.win ? '' : esc(gs.now) + ' <span class="faint">/ ' + esc(gs.target) + '</span>'}</span>
      </div>`;
    }).join('');
    return `<div class="section-title"><h2>${L('Tu mandato', 'Your term')}</h2><span class="faint small">${done} ${L('de', 'of')} ${goals.length} ${L('logrados', 'achieved')} · ${st.score || 0} ${L('puntos', 'points')}</span></div><div class="goals">${rows}</div>`;
  }

  // ── Políticas ───────────────────────────────────────────────
  // En el móvil las áreas empiezan plegadas para ver todas de un vistazo
  const isPhone = () => window.matchMedia('(max-width: 560px)').matches;
  function catOpen(cid) {
    if (ui.filter.trim()) return true;
    if (ui.drawer && ui.drawer.kind === 'policy' && M.policyById[ui.drawer.id] && M.policyById[ui.drawer.id].cat === cid && ui.catOpen[cid] == null) return true;
    return ui.catOpen[cid] != null ? ui.catOpen[cid] : !isPhone();
  }
  function viewPolicies() {
    const f = ui.filter.trim().toLowerCase();
    const changed = new Set(st.changedThisTurn || []);
    const phone = isPhone();
    const cats = Object.keys(S.policyCats).map((cid) => {
      const cat = S.policyCats[cid];
      const pols = S.policies.filter((p) => p.cat === cid && (!f || (p.name + ' ' + p.desc).toLowerCase().includes(f)));
      if (!pols.length) return '';
      const spend = pols.reduce((a, p) => a + (p.budget && st.policies[p.id].active ? E.policyBudget(st, S, p, st.policies[p.id].v) * (p.budget[0] === 'rev' ? 0 : 1) : 0), 0);
      const open = catOpen(cid);
      const nChanged = pols.filter((p) => changed.has(p.id)).length;
      const info = phone ? `${pols.length}${nChanged ? ` · <span class="accent-t">${nChanged} ${L('cambiada', 'changed')}${nChanged > 1 && !EN ? 's' : ''}</span>` : ''}` : (spend > 0.5 ? eur(spend) + YR : '');
      return `<div class="card pol-cat ${open ? '' : 'shut'}">
        <button class="card-h cat-h" data-action="cat-toggle" data-c="${cid}" aria-expanded="${open}"><h3>${esc(cat.name)}</h3><span class="faint small">${info}</span><span class="chev" aria-hidden="true">${open ? '−' : '+'}</span></button>
        ${!open ? '' : pols.map((p) => {
          const ps = st.policies[p.id];
          const sel = ui.drawer && ui.drawer.kind === 'policy' && ui.drawer.id === p.id;
          return `<button class="pol ${ps.active ? '' : 'off'} ${sel ? 'sel' : ''} ${changed.has(p.id) ? 'changed' : ''}" data-action="open" data-kind="policy" data-id="${p.id}">
            <span class="n">${esc(p.name)}</span>${meter(p, ps)}
            <span class="l">${ps.active ? esc(E.levelLabel(p, ps.v)) : ''}</span>
          </button>`;
        }).join('')}
      </div>`;
    }).join('');
    return `
      <div class="toolbar">
        <input class="search" type="search" placeholder="${L('Buscar políticas… (vivienda, IRPF, nuclear)', 'Search policies… (housing, tax, nuclear)')}" value="${esc(ui.filter)}" data-input="filter" aria-label="${L('Buscar políticas', 'Search policies')}" />
        <span class="muted small">${L('Capital político', 'Political capital')}: <b>${Math.floor(st.capital)}</b> · +${nf(st.capitalIncome || 0)} ${L('por trimestre', 'per quarter')}</span>
        ${f ? '' : (() => { const all = Object.keys(S.policyCats).every(catOpen); return `<button class="btn sm ghost" data-action="cat-all" data-v="${all ? 0 : 1}">${all ? L('Plegar todas', 'Collapse all') : L('Desplegar todas', 'Expand all')}</button>`; })()}
      </div>
      ${changesCard()}
      <div class="pol-grid">${cats || `<div class="faint">${L('Ninguna política coincide.', 'No policy matches.')}</div>`}</div>`;
  }

  // ── País ────────────────────────────────────────────────────
  const SIM_CATS = [['Economy', L('Economía', 'Economy')], ['Society', L('Sociedad', 'Society')], ['Environment', L('Medio ambiente', 'Environment')], ['World', L('Fuerzas que no controlas', 'Forces beyond your control')]];
  function viewIndicators() {
    return `
      ${nowStrip()}
      ${SIM_CATS.map(([c, title]) => {
        const ids = M.simIds.filter((id) => S.sims[id].cat === c && !S.sims[id].hidden);
        return `<div class="section-title"><h2>${title}</h2></div>
        <div class="kpis">${c === 'Economy' ? wageKpi() : ''}${ids.map((id) => {
          const s = S.sims[id], t = simTone(id);
          return `<button class="kpi" data-action="open" data-kind="sim" data-id="${id}">
            <span class="k">${esc(s.name)}</span>
            <span class="v">${s.fmt(st.sims[id])} <span class="trend ${t.cls}">${t.arrow}</span></span>
            <span class="faint small">${esc(s.unit)}</span>
            ${C.sparkline(st.history.sims[id], { color: toneColor(t.cls), w: 140, h: 26 })}
          </button>`;
        }).join('')}</div>`;
      }).join('')}
      <div class="section-title"><h2>${L('Situaciones posibles', 'Possible situations')}</h2></div>
      <div class="sit-list">${S.situations.filter((s) => !st.situations[s.id]).map((s) => `<button class="sit ${s.bad ? 'bad' : 'good'}" style="opacity:.55" data-action="open" data-kind="situation" data-id="${s.id}">${esc(s.name)}</button>`).join('')}</div>`;
  }

  // ── Votantes ────────────────────────────────────────────────
  function viewVoters() {
    const v = st.lastVote;
    const rows = M.groupIds.filter((g) => !S.groups[g].hidden).map((g) => ({ g, h: st.groupHappy[g], ...v.groupStats[g] })).filter((x) => x.size > 0.005).sort((a, b) => b.size - a.size);
    return `
      <div class="grid g3" style="margin-bottom:16px">
        <div class="card"><div class="muted small">${L('Aprobación', 'Approval')}</div><div class="big-num">${pct(v.approval, 0)}</div></div>
        <div class="card"><div class="muted small">${L('Participación prevista', 'Expected turnout')}</div><div class="big-num">${pct(v.turnout, 0)}</div></div>
        <div class="card"><div class="muted small">${L('Tu posición', 'Your position')}</div>${positionMap()}</div>
      </div>
      <div class="card">
        <div class="card-h"><h3>${L('Grupos de votantes', 'Voter groups')}</h3><span class="faint small">${L('Tendencias del último año', 'Trends over the last year')}</span></div>
        <div class="grp-table">
          <div class="grp-head"><span>${L('Grupo', 'Group')}</span><span>${L('Tamaño', 'Size')}</span><span>${L('Ánimo', 'Mood')}</span><span>${L('Te votan', 'Back you')}</span><span>${L('Persuadibles', 'Persuadable')}</span></div>
          ${rows.map((x) => {
            const h = st.history.groups[x.g] || [];
            const prev = h.length > 4 ? h[h.length - 5] : h[0];
            const d = x.h - prev;
            return `<button class="grp-row" data-action="open" data-kind="group" data-id="${x.g}">
              <span class="g-name">${esc(S.groups[x.g].name)}</span>
              <span class="g-size"><span class="lbl">${L('Tamaño', 'Size')}</span>${pct(x.size, 1)} ${trendArrow(sizeTrend(x.g), 0.0005, 100, 1)}</span>
              <span class="g-mood"><span class="lbl">${L('Ánimo', 'Mood')}</span><span class="mood"><span class="bar"><b style="width:${(x.h * 100).toFixed(0)}%;background:${moodColor(x.h)}"></b></span><span class="small num">${(x.h * 100).toFixed(0)}</span><span class="small ${Math.abs(d) < 0.005 ? 'faint' : d > 0 ? 'good' : 'bad'}">${Math.abs(d) < 0.005 ? '→' : signed(d * 100, 0)}</span></span></span>
              <span class="g-vote"><span class="lbl">${L('Te votan', 'Back you')}</span>${pct(x.player, 0)}</span>
              <span class="g-swing"><span class="lbl">${L('Persuadibles', 'Persuadable')}</span>${pct(x.swing || 0, 0)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
      <div class="grid g2" style="margin-top:16px">${targetsCard()}</div>
      <div class="section-title"><h2>${L('Por comunidades', 'By region')}</h2></div>
      ${regionsSection()}`;
  }

  function positionMap() {
    const w = 260, h = 150;
    const pos = E.playerPosition(st, S);
    const X = (lr) => 14 + ((lr + 1) / 2) * (w - 28), Y = (c) => 12 + ((1 - c) / 2) * (h - 30);
    const dots = E.allParties(S).map((p) => {
      const info = partyInfo(p.id);
      const lr = p.isPlayer ? pos.lr : p.lr, cen = p.isPlayer ? pos.cen : p.cen;
      return `<g><circle cx="${X(lr)}" cy="${Y(cen)}" r="${p.isPlayer ? 7 : 5}" fill="${info.color}" stroke="var(--surface)" stroke-width="1.5"><title>${esc(info.name)}</title></circle>${p.isPlayer || (p.target || 0) > 0.08 ? `<text x="${X(lr)}" y="${Y(cen) - 9}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink-2)">${esc(info.short)}</text>` : ''}</g>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;margin-top:6px">
      <rect x="14" y="12" width="${w - 28}" height="${h - 30}" fill="var(--surface-2)"/>
      <line x1="${w / 2}" x2="${w / 2}" y1="12" y2="${h - 18}" stroke="var(--line)"/><line x1="14" x2="${w - 14}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)"/>
      <text x="16" y="${h - 4}" font-size="9.5" fill="var(--ink-3)">← ${L('Izquierda', 'Left')}</text><text x="${w - 16}" y="${h - 4}" font-size="9.5" fill="var(--ink-3)" text-anchor="end">${L('Derecha', 'Right')} →</text>
      <text x="${w / 2}" y="9" font-size="9.5" fill="var(--ink-3)" text-anchor="middle">${L('Centralista', 'Centralist')}</text><text x="${w / 2}" y="${h - 4}" font-size="9.5" fill="var(--ink-3)" text-anchor="middle">${L('Autonomista', 'Pro-devolution')}</text>
      ${dots}</svg>`;
  }

  // ── Parlamento ──────────────────────────────────────────────
  function flowCard() {
    const f = E.voteFlows(st, S);
    if (!f) return '';
    const pos = E.perceivedPosition(st, S);
    const lrOf = (id) => (id === 'player' ? pos.lr : (S.parties.find((p) => p.id === id) || { lr: 0 }).lr);
    const big = new Set(Object.keys(Object.assign({}, f.from, f.to)).filter((id) => Math.max(f.from[id] || 0, f.to[id] || 0) >= 0.02 || id === 'player'));
    const key = (id) => (big.has(id) ? id : '_others');
    const agg = {};
    f.links.forEach((l) => { const k = key(l.s) + '>' + key(l.t); agg[k] = (agg[k] || 0) + l.v; });
    const links = Object.entries(agg).map(([k, v]) => { const [a, b] = k.split('>'); return { s: a, t: b, v }; });
    const tot = (side, id) => links.filter((l) => l[side] === id).reduce((a, l) => a + l.v, 0);
    const info = (id) => (id === '_others' ? { short: L('Otros', 'Others'), name: L('Partidos regionales y pequeños', 'Regional and small parties'), color: 'var(--ink-3)' } : partyInfo(id));
    const order = [...new Set(links.flatMap((l) => [l.s, l.t]))].sort((a, b) => (a === '_others' ? 1 : b === '_others' ? -1 : lrOf(a) - lrOf(b)));
    const node = (side) => order.filter((id) => tot(side, id) > 0.001).map((id) => ({ id, label: esc(info(id).short), sub: pct(tot(side, id), 1), color: info(id).color, value: tot(side, id) }));
    links.forEach((l) => { l.color = info(l.s).color; l.title = `${esc(info(l.s).short)} → ${esc(info(l.t).short)}: ${pct(l.v, 1)} ${L('de los votantes', 'of voters')}`; });
    const kept = links.find((l) => l.s === 'player' && l.t === 'player');
    const fromP = tot('s', 'player');
    const lostTo = links.filter((l) => l.s === 'player' && l.t !== 'player' && l.v > 0.003).sort((a, b) => b.v - a.v);
    const wonFrom = links.filter((l) => l.t === 'player' && l.s !== 'player' && l.v > 0.003).sort((a, b) => b.v - a.v);
    const list = (arr, side) => arr.slice(0, 3).map((l) => `<b>${esc(info(l[side]).short)}</b> ${nf(l.v * 100, 1)} pts`).join(', ');
    return `<div class="card" style="margin-top:16px">
      <div class="card-h"><h3>${L('Transferencias de voto', 'Vote transfers')}</h3><span class="faint small">${dateLabel(f.since.year, f.since.quarter)} → ${L('hoy', 'today')}</span></div>
      <p class="muted small" style="margin:0 0 10px">${fromP ? L(`El <b>${pct((kept ? kept.v : 0) / fromP, 0)}</b> de tus votantes repetiría.`, `<b>${pct((kept ? kept.v : 0) / fromP, 0)}</b> of your voters would vote for you again.`) : ''}
        ${lostTo.length ? L(` Pierdes votos hacia ${list(lostTo, 't')}.`, ` You are losing votes to ${list(lostTo, 't')}.`) : ''}${wonFrom.length ? L(` Ganas votos de ${list(wonFrom, 's')}.`, ` You are winning votes from ${list(wonFrom, 's')}.`) : ''}</p>
      <div class="row between small faint" style="margin-bottom:4px"><span>${L('Últimas elecciones', 'Last election')}</span><span>${L('Hoy', 'Today')}</span></div>
      ${C.sankey(node('s'), node('t'), links, { w: 960, h: 300, labelWidth: 90, aria: L('Transferencias de voto entre partidos', 'Vote transfers between parties') })}
    </div>`;
  }

  function coalitionBlock(I) {
    const verdict = I.yes >= S.majority ? ['good', L('Mayoría absoluta de apoyos', 'Absolute majority in support')] : I.yes > I.no ? ['good', L('Investidura en segunda votación', 'Investiture in the second vote')] : ['bad', L('Sin apoyos suficientes para gobernar', 'Not enough support to govern')];
    const backers = I.detail.filter((d) => d.seats && (d.id === 'player' || d.vote === 'yes')).sort((a, b) => b.seats - a.seats).map((d) => esc(partyInfo(d.id).short)).join(' · ');
    return `<div class="coal">
        <div class="coal-item yes"><span class="coal-n">${I.yes}</span><span class="coal-l">${L('a favor', 'in favour')}</span></div>
        <div class="coal-item abst"><span class="coal-n">${I.abstain}</span><span class="coal-l">${L('abstención', 'abstain')}</span></div>
        <div class="coal-item no"><span class="coal-n">${I.no}</span><span class="coal-l">${L('en contra', 'against')}</span></div>
      </div>
      <div class="majority-bar" title="${L('Mayoría', 'Majority')}: ${S.majority}"><span style="width:${(I.yes / S.chamberSeats * 100).toFixed(2)}%;background:var(--good)"></span><span style="width:${(I.abstain / S.chamberSeats * 100).toFixed(2)}%;background:var(--ink-3);opacity:.4"></span><span style="width:${(I.no / S.chamberSeats * 100).toFixed(2)}%;background:var(--bad)"></span></div>
      <div class="coal-verdict ${verdict[0]}">${verdict[1]}</div>
      <div class="faint small">${L('Te apoyan', 'Backing you')}: ${backers}</div>`;
  }

  function viewParliament() {
    const seats = st.seats;
    const inv = E.investiture(st, S, seats);
    const proj = st.lastVote.projected;
    const invP = E.investiture(st, S, proj);
    const order = orderedParties(Object.fromEntries(E.allParties(S).map((p) => [p.id, Math.max(1, seats[p.id] || 0)])));
    const VOTE = { yes: L('A favor', 'For'), no: L('En contra', 'Against'), abstain: L('Abstención', 'Abstain') };
    const rows = order.map((p) => {
      const d = invP.detail.find((x) => x.id === p.id);
      const reasons = (d.reasons || []).map((r) => `<div class="small ${r.ok ? 'good' : 'bad'}">${r.ok ? '✓' : '✗'} ${esc(r.text)}</div>`).join('');
      const dSeats = (proj[p.id] || 0) - (seats[p.id] || 0);
      return `<tr>
        <td><div class="row"><i class="dot" style="background:${p.color}"></i><b>${esc(p.name)}</b> <span class="faint small">${esc(p.short)}</span></div>${reasons}</td>
        <td class="num" data-label="${L('Escaños', 'Seats')}">${seats[p.id] || 0}</td>
        <td class="num" data-label="${L('Previsión', 'Forecast')}">${proj[p.id] || 0} ${dSeats ? `<span class="small ${dSeats > 0 ? 'good' : 'bad'}">${signed(dSeats, 0)}</span>` : ''}</td>
        <td class="num" data-label="${L('Encuesta', 'Poll')}">${pct(st.lastVote.shares[p.id] || 0)}</td>
        <td class="num" data-label="${L('Postura', 'Stance')}">${p.id === 'player' ? `<span class="vote-pill yes">${L('Tú', 'You')}</span>` : `<span class="vote-pill ${d.vote}">${VOTE[d.vote]}</span>`}</td></tr>`;
    }).join('');
    const left = st.nextElectionTurn - st.turn;
    const canSnap = st.turn - st.lastElectionTurn >= 4 && left > 1;
    return `
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>${L('Congreso actual', 'Current Congress')}</h3><span class="faint small">${L('Elegido en', 'Elected in')} ${dateLabel(st.lastElection.year, st.lastElection.quarter)}</span></div>${coalitionBlock(inv)}${hemi(seats)}${legend(seats)}</div>
        <div class="card"><div class="card-h"><h3>${L('Si hoy hubiera elecciones', 'If there were an election today')}</h3><span class="faint small">${L('Según las encuestas', 'Based on the polls')}</span></div>${coalitionBlock(invP)}${hemi(proj)}${legend(proj)}</div>
      </div>
      ${flowCard()}
      <div class="card" style="margin-top:16px">
        <div class="card-h"><h3>${L('Partidos', 'Parties')}</h3></div>
        <table class="tbl stack"><thead><tr><th>${L('Partido', 'Party')}</th><th class="num">${L('Escaños', 'Seats')}</th><th class="num">${L('Previsión', 'Forecast')}</th><th class="num">${L('Encuesta', 'Poll')}</th><th class="num">${L('Postura', 'Stance')}</th></tr></thead><tbody>${rows}</tbody></table>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-h"><h3>${L('Desde las últimas elecciones', 'Since the last election')}</h3></div>
        ${analysisHtml(E.electionAnalysis(st, S))}
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-h"><h3>${L('Evolución de las encuestas', 'Poll trend')}</h3></div>${pollChart(240)}
      </div>
      <div class="card" style="margin-top:16px">
        <div class="row between wrap"><div><h3>${L('Elecciones anticipadas', 'Snap election')}</h3><div class="muted small">${L('Disuelve las Cortes. España vota el próximo trimestre.', 'Dissolve the Cortes. Spain votes next quarter.')}</div></div>
        <button class="btn" data-action="snap" ${canSnap ? '' : 'disabled'}>${L('Convocar elecciones', 'Call an election')}</button></div>
      </div>`;
  }

  // ── Presupuesto ─────────────────────────────────────────────
  function revenueCard() {
    const b = st.lastBudget, mac = b.macro, m0 = st.macro0;
    if (!mac || !m0) return '';
    const size0 = S.gdp0 / (S.budgetRefGdp || S.gdp0); // tax bases start at this scale
    const chg = (a, z) => { const d = a / z - 1; return `<span class="small ${d >= 0 ? 'good' : 'bad'}">${signed(d * 100, 1)}${PS}</span>`; };
    const rows = b.rev.filter((x) => x.base && x.v >= 0.05).map((x) => `<tr class="click" data-action="open" data-kind="policy" data-id="${x.id}"><td>${esc(x.name)}</td>
        <td class="num small" data-label="${L('Desde que gobiernas', 'Since you took office')}">${chg(x.scale, size0)}</td><td class="num" data-label="${L('Recaudación', 'Revenue')}">${eur(x.v)}</td></tr>`).join('');
    return `<div class="card" style="margin-top:16px">
      <div class="card-h"><h3>${L('Recaudación', 'Tax revenue')}</h3><span class="faint small">${L('Cambio desde que gobiernas', 'Change since you took office')}</span></div>
      <div class="kpis" style="margin-bottom:14px">
        <div class="kpi"><span class="k">${L('Ocupados', 'Employed')}</span><span class="v">${nf(mac.employed, 1)} M</span><span class="faint small">${chg(mac.employed, m0.employed)}</span></div>
        <div class="kpi"><span class="k">${L('Salario medio', 'Average wage')}</span><span class="v">${kEur(mac.avgWage)}</span><span class="faint small">${chg(mac.avgWage, m0.avgWage)}</span></div>
        <div class="kpi"><span class="k">${L('Masa salarial', 'Wage bill')}</span><span class="v">${eur(mac.wageBill)}</span><span class="faint small">${chg(mac.wageBill, m0.wageBill)}</span></div>
        <div class="kpi"><span class="k">${L('Consumo', 'Consumption')}</span><span class="v">${eur(mac.consumption)}</span><span class="faint small">${chg(mac.consumption, m0.consumption)}</span></div>
        <div class="kpi"><span class="k">${L('Excedente empresarial', 'Corporate profits')}</span><span class="v">${eur(mac.profits)}</span><span class="faint small">${chg(mac.profits, m0.profits)}</span></div>
      </div>
      <table class="tbl stack"><thead><tr><th>${L('Impuesto', 'Tax')}</th><th class="num">${L('Desde que gobiernas', 'Since you took office')}</th><th class="num">${L('Recaudación', 'Revenue')}${YR}</th></tr></thead><tbody>${rows}</tbody></table>
    </div>`;
  }

  function viewBudget() {
    const b = st.lastBudget;
    const bh = st.history.budget;
    const labels = st.history.polls.map((x) => shortLabel(x.label));
    const maxV = Math.max(...b.rev.map((x) => x.v), ...b.spend.map((x) => x.v));
    const list = (items, color) => `<table class="tbl">${items.filter((x) => Math.abs(x.v) >= 0.001).map((x) => `<tr ${x.id[0] !== '_' ? `class="click" data-action="open" data-kind="policy" data-id="${x.id}"` : ''}>
      <td>${esc(x.name)}</td><td style="width:34%"><div class="bar"><b style="width:${Math.max(0.5, (Math.abs(x.v) / maxV) * 100).toFixed(1)}%;background:${x.v < 0 ? 'var(--good)' : color}"></b></div></td><td class="num">${eur(x.v)}</td></tr>`).join('')}</table>`;
    return `
      <div class="kpis" style="margin-bottom:16px">
        <div class="kpi"><span class="k">${L('Ingresos', 'Revenue')}</span><span class="v">${eur(b.revenue)}</span><span class="faint small">${pct(b.revenue / st.gdp)} ${L('del PIB', 'of GDP')}</span></div>
        <div class="kpi"><span class="k">${L('Gastos', 'Spending')}</span><span class="v">${eur(b.spending)}</span><span class="faint small">${pct(b.spending / st.gdp)} ${L('del PIB', 'of GDP')}</span></div>
        <div class="kpi"><span class="k">${b.deficit >= 0 ? L('Déficit', 'Deficit') : L('Superávit', 'Surplus')}</span><span class="v ${b.deficit / st.gdp > 0.03 ? 'bad' : b.deficit < 0 ? 'good' : ''}">${pct(Math.abs(b.deficit) / st.gdp)}</span><span class="faint small">${eur(Math.abs(b.deficit))}${YR} · ${L('límite UE 3 %', 'EU limit 3%')}</span></div>
        <div class="kpi"><span class="k">${L('Deuda pública', 'Public debt')}</span><span class="v">${pct(st.debt / st.gdp, 0)}</span><span class="faint small">${eur(st.debt)}</span></div>
        <div class="kpi"><span class="k">${L('Intereses', 'Interest')}</span><span class="v">${eur(b.interest)}</span><span class="faint small">${L('tipo medio', 'average rate')} ${pct(st.effRate, 2)}</span></div>
        <div class="kpi"><span class="k">${L('PIB', 'GDP')}</span><span class="v">${eur(st.gdp)}</span><span class="faint small">${L('nominal, anual', 'nominal, annual')}</span></div>
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>${L('Deuda pública', 'Public debt')}</h3><span class="faint small">${L('% del PIB', '% of GDP')}</span></div>
          ${C.lineChart([{ label: L('Deuda', 'Debt'), color: 'var(--accent)', values: bh.map((x) => x.debt * 100), bold: true }], labels, { h: 180, yMin: Math.min(60, ...bh.map((x) => x.debt * 100)), yFmt: (v) => nf(v, 0) + PS })}
        </div>
        <div class="card"><div class="card-h"><h3>${L('Déficit', 'Deficit')}</h3><span class="faint small">${L('% del PIB', '% of GDP')}</span></div>
          ${C.lineChart([{ label: L('Déficit', 'Deficit'), color: 'var(--warn)', values: bh.map((x) => x.deficit * 100), bold: true }], labels, { h: 180, yMin: Math.min(0, ...bh.map((x) => x.deficit * 100)), refLine: 3, yFmt: (v) => nf(v, 1) + PS })}
        </div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card"><div class="card-h"><h3>${L('Ingresos', 'Revenue')}</h3><span class="faint small">${eur(b.revenue)}${YR}</span></div>${list(b.rev, 'var(--good)')}</div>
        <div class="card"><div class="card-h"><h3>${L('Gastos', 'Spending')}</h3><span class="faint small">${eur(b.spending)}${YR}</span></div>${list(b.spend, 'var(--accent)')}</div>
      </div>
      ${revenueCard()}`;
  }

  // ── Territorio ──────────────────────────────────────────────
  function regionStats() {
    const v = st.lastVote, order = v.partyOrder, regs = {};
    S.provinces.forEach((prov, pi) => {
      const r = (regs[prov.region] = regs[prov.region] || { seats: 0, votes: order.map(() => 0), proj: {} });
      r.seats += prov.seats;
      v.byProv[pi].forEach((x, k) => (r.votes[k] += x));
      Object.entries(v.byProvSeats[pi]).forEach(([id, n]) => (r.proj[id] = (r.proj[id] || 0) + n));
    });
    Object.values(regs).forEach((r) => {
      r.tot = r.votes.reduce((a, b) => a + b, 0) || 1;
      let lead = 0; r.votes.forEach((x, i) => { if (x > r.votes[lead]) lead = i; });
      r.lead = order[lead]; r.leadShare = r.votes[lead] / r.tot; r.mine = r.votes[0] / r.tot;
    });
    return regs;
  }

  const MAP = { data: null, loading: false, failed: false, mode: 'lead' };
  function mapReady() { return window.d3 && window.topojson && S.map && d3[S.map.projection]; }
  function loadMap() {
    if (MAP.data || MAP.loading || MAP.failed) return;
    if (!mapReady()) { MAP.failed = true; return; }
    MAP.loading = true;
    fetch(S.map.url).then((r) => r.json()).then((j) => { MAP.data = j; })
      .catch(() => { MAP.failed = true; })
      .finally(() => { MAP.loading = false; if (ui.tab === 'voters') renderView(); });
  }
  function mapCard(regs) {
    if (!S.map) return '';
    loadMap();
    const head = `<div class="card-h"><h3>${L('Mapa por comunidades', 'Map by region')}</h3><div class="seg" style="width:auto">${[['lead', L('Partido más votado', 'Leading party')], ['player', L('Tu voto', 'Your vote')]].map(([m, l]) => `<button aria-pressed="${MAP.mode === m}" data-action="map-mode" data-m="${m}">${l}</button>`).join('')}</div></div>`;
    if (MAP.failed) return `<div class="card">${head}<div class="chart-empty">${L('Mapa no disponible sin conexión.', 'Map not available offline.')}</div></div>`;
    if (!MAP.data) return `<div class="card">${head}<div class="chart-empty">${L('Cargando el mapa…', 'Loading the map…')}</div></div>`;
    const topo = MAP.data;
    const feats = topojson.feature(topo, topo.objects[S.map.regionsObject]);
    feats.features = feats.features.filter((f) => S.map.regionCodes[f.id]);
    const w = 640, h = 500;
    const proj = d3[S.map.projection]().fitSize([w, h], feats);
    const path = d3.geoPath(proj);
    const pColor = st.player.color;
    const leaders = {};
    const shapes = feats.features.map((f) => {
      const key = S.map.regionCodes[f.id], r = regs[key];
      if (!r) return '';
      const lp = partyInfo(r.lead);
      leaders[r.lead] = (leaders[r.lead] || 0) + 1;
      const fill = MAP.mode === 'lead' ? lp.color : pColor;
      const op = MAP.mode === 'lead' ? Math.max(0.35, Math.min(1, 0.2 + (r.leadShare - 0.2) * 2.4)) : Math.max(0.06, Math.min(1, r.mine / 0.5));
      return `<path class="prov" d="${path(f)}" fill="${fill}" fill-opacity="${op.toFixed(2)}"><title>${esc(S.regions[key].name)} (${r.seats} ${L('escaños', 'seats')})\n${L(`Gana ${esc(lp.short)} con el ${pct(r.leadShare, 0)}. Tú: ${pct(r.mine, 0)} y ${r.proj.player || 0} escaños`, `${esc(lp.short)} leads with ${pct(r.leadShare, 0)}. You: ${pct(r.mine, 0)} and ${r.proj.player || 0} seats`)}</title></path>`;
    }).join('');
    const canary = feats.features.filter((f) => (S.map.inset || []).includes(f.id)).map((f) => path.bounds(f));
    let frame = '';
    if (canary.length) {
      const x0 = Math.min(...canary.map((b) => b[0][0])) - 8, y0 = Math.min(...canary.map((b) => b[0][1])) - 8;
      const x1 = Math.max(...canary.map((b) => b[1][0])) + 8, y1 = Math.max(...canary.map((b) => b[1][1])) + 8;
      frame = `<path class="frame" d="M${x0.toFixed(1)},${y0.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}H${x0.toFixed(1)}Z"/>`;
    }
    const lg = MAP.mode === 'lead'
      ? Object.entries(leaders).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<span><i class="dot" style="background:${partyInfo(id).color}"></i>${esc(partyInfo(id).short)} ${n}</span>`).join('')
      : `<span><i class="dot" style="background:${pColor};opacity:.15"></i>5${PS}</span><span><i class="dot" style="background:${pColor};opacity:.5"></i>25${PS}</span><span><i class="dot" style="background:${pColor}"></i>50${PS} ${L('o más', 'or more')}</span>`;
    return `<div class="card">${head}
      <svg class="spain-map" viewBox="0 0 ${w} ${h}" role="img" aria-label="${L('Mapa de España por comunidades autónomas', 'Map of Spain by autonomous community')}">${shapes}${frame}</svg>
      <div class="map-legend">${MAP.mode === 'lead' ? `<span class="faint">${L('Comunidades ganadas:', 'Regions won:')}</span>` : `<span class="faint">${L('Tu porcentaje de voto:', 'Your vote share:')}</span>`}${lg}</div>
      <div class="map-credit">${L('Límites: © Instituto Geográfico Nacional (CC BY 4.0), vía es-atlas.', 'Boundaries: © Instituto Geográfico Nacional (CC BY 4.0), via es-atlas.')}</div></div>`;
  }

  // El mapa y la tabla por comunidades, dentro de Votantes
  function regionsSection() {
    const regs = regionStats();
    const order = st.lastVote.partyOrder;
    const rows = Object.keys(S.regions).filter((k) => regs[k]).map((k) => {
      const r = regs[k];
      const leadP = partyInfo(r.lead);
      const stack = order.map((id, i) => ({ id, s: r.votes[i] / r.tot })).filter((x) => x.s > 0.01).sort((a, b) => b.s - a.s);
      return `<tr>
        <td><b>${esc(S.regions[k].name)}</b></td>
        <td class="num" data-label="${L('Escaños', 'Seats')}">${r.seats}</td>
        <td class="num" data-label="${L('Tus escaños', 'Your seats')}"><b>${r.proj.player || 0}</b></td>
        <td style="min-width:180px" data-label="${L('Reparto', 'Split')}"><div class="majority-bar nomark" style="height:12px">${stack.map((x) => `<span title="${esc(partyInfo(x.id).short)} ${pct(x.s)}" style="width:${(x.s * 100).toFixed(1)}%;background:${partyInfo(x.id).color}"></span>`).join('')}</div></td>
        <td class="num" data-label="${L('Tu voto', 'Your vote')}">${pct(r.mine)}</td>
        <td data-label="${L('Gana', 'Leads')}"><span class="row"><i class="dot" style="background:${leadP.color}"></i>${esc(leadP.short)}</span></td></tr>`;
    }).join('');
    return `${mapCard(regs)}<div class="card" style="margin-top:16px">
      <div class="card-h"><h3>${L('Por comunidades autónomas', 'By autonomous community')}</h3><span class="faint small">${L('Si hoy hubiera elecciones', 'If there were an election today')}</span></div>
      <table class="tbl stack"><thead><tr><th>${L('Comunidad', 'Region')}</th><th class="num">${L('Escaños', 'Seats')}</th><th class="num">${L('Tus escaños', 'Your seats')}</th><th>${L('Reparto', 'Split')}</th><th class="num">${L('Tu voto', 'Your vote')}</th><th>${L('Gana', 'Leads')}</th></tr></thead><tbody>${rows}</tbody></table>
    </div>`;
  }

  // ── Noticias y logros ───────────────────────────────────────
  const KIND_LABEL = { broken: L('Revés', 'Setback'), goal: L('Objetivo', 'Goal'), milestone: L('Hito', 'Milestone'), crisis: L('Fin de la crisis', 'Crisis over'), group: L('Votantes', 'Voters'), polls: L('Encuestas', 'Polls'), good: L('Buenas noticias', 'Good news'), win: L('Elecciones', 'Election') };
  const ptsLabel = (p) => `${p >= 0 ? '+' : '−'}${Math.abs(p)} ${L('puntos', 'points')}`;
  function viewNews() {
    // Pocas entradas por defecto, para que las redes se vean sin bajar mucho
    const SHORT = window.innerWidth <= 560 ? 2 : 3;
    const allAch = st.achievements || [];
    const ach = ui.newsAll ? allAch : allAch.slice(0, SHORT);
    const news = ui.newsAll ? st.news : st.news.slice(0, SHORT);
    const hidden = Math.max(0, allAch.length - ach.length) + Math.max(0, st.news.length - news.length);
    const toggle = ui.newsAll
      ? `<button class="btn sm ghost news-more" data-action="news-all" data-v="0">${L('Mostrar menos', 'Show less')}</button>`
      : hidden ? `<button class="btn sm ghost news-more" data-action="news-all" data-v="1">${L(`Ver todo (${hidden} más)`, `Show all (${hidden} more)`)}</button>` : '';
    return `<div class="grid g2">
      <div class="card"><div class="card-h"><h3>${L('Logros', 'Achievements')}</h3><span class="faint small">${st.score || 0} ${L('puntos', 'points')}</span></div>
        ${ach.length ? `<div class="news-list">${ach.map((a) => `<div class="news"><div class="when">${dateLabel(a.year, a.quarter)}</div><div><div class="t">${esc(a.title)}</div><div class="d"><span class="kind-tag">${KIND_LABEL[a.kind] || ''}</span> ${ptsLabel(a.points)}${a.capital ? `, +${a.capital} ${L('de capital', 'capital')}` : ''}</div></div></div>`).join('')}</div>` : `<div class="chart-empty">${L('Todavía nada.', 'Nothing yet.')}</div>`}
      </div>
      <div class="card"><div class="card-h"><h3>${L('Noticias', 'News')}</h3></div>${newsList(news)}</div>
    </div>
    ${toggle}
    ${socialSection()}`;
  }

  // ── En las redes ────────────────────────────────────────────
  const ICON = {
    reply: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    repost: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3M18 7v6M6 17v-6"/></svg>',
    like: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  };
  const compact = (n) => (n >= 1e6 ? nf(n / 1e6, 1) + (EN ? 'M' : ' M') : n >= 1e4 ? nf(n / 1e3, 0) + L(' mil', 'K') : n >= 1000 ? nf(n / 1e3, 1) + L(' mil', 'K') : String(n));
  const initials = (name) => name.split(/\s+/).filter((w) => !/^(de|la|del|el)$/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const richText = (t) => esc(t).replace(/\n/g, '<br>').replace(/(^|[\s(])([#@][\wÁÉÍÓÚÜÑáéíóúüñ]+)/g, '$1<span class="sp-tag">$2</span>');
  function avatar(a) {
    return `<span class="sp-av ${a.kind === 'media' || a.kind === 'bot' ? 'sq' : ''}" style="background:${a.color}" aria-hidden="true">${a.kind === 'bot' ? '⚙' : esc(initials(a.name))}</span>`;
  }
  function postHtml(p, reply) {
    const a = p.a;
    const badge = a.verified ? `<span class="sp-ok" title="${L('Cuenta verificada', 'Verified account')}">✓</span>` : '';
    const party = a.party ? `<span class="sp-party" style="color:${a.color}">${esc(a.party)}</span>` : '';
    return `<article class="sp${reply ? ' sp-reply' : ''}">
      ${avatar(a)}
      <div class="sp-body">
        <div class="sp-head"><b class="sp-name">${esc(a.name)}</b>${badge}${party}<span class="sp-handle">@${esc(a.handle)}</span>${reply ? '' : `<span class="sp-ago">· ${esc(p.ago)}</span>`}</div>
        ${a.bio && !reply ? `<div class="sp-bio">${esc(a.bio)}</div>` : ''}
        <div class="sp-text">${richText(p.text)}</div>
        ${reply ? '' : `<div class="sp-acts"><span title="${L('Respuestas', 'Replies')}">${ICON.reply}${compact(p.replies)}</span><span title="${L('Compartidos', 'Reposts')}">${ICON.repost}${compact(p.reposts)}</span><span title="${L('Me gusta', 'Likes')}">${ICON.like}${compact(p.likes)}</span></div>`}
        ${p.reply ? postHtml(p.reply, true) : ''}
      </div>
    </article>`;
  }
  // Lo último de las redes, en el resumen
  function socialCard() {
    const posts = st.social || [];
    if (!posts.length) return '<div></div>';
    const latest = posts.filter((p) => p.turn === posts[0].turn).slice(0, 5);
    return `<div class="card sp-feed sp-compact"><div class="card-h"><h3>${L('En las redes', 'On social media')}</h3><button class="btn sm ghost" data-action="tab" data-tab="news">${L('Ver más', 'See more')}</button></div>
      ${latest.map((p) => postHtml(p)).join('')}</div>`;
  }
  function socialSection() {
    const posts = st.social || [];
    if (!posts.length) return '';
    const turns = [...new Set(posts.map((p) => p.turn))];
    const shown = ui.socialAll ? turns : turns.slice(0, 2);
    const blocks = shown.map((t) => {
      const list = posts.filter((p) => p.turn === t);
      return `<div class="sp-q">${dateLabel(list[0].year, list[0].quarter)}</div>${list.map((p) => postHtml(p)).join('')}`;
    }).join('');
    const more = turns.length > shown.length ? `<button class="btn sm ghost sp-more" data-action="social-more">${L('Ver trimestres anteriores', 'See earlier quarters')}</button>` : '';
    const tr = window.Social.trends(st, S, M);
    return `<div class="section-title"><h2>${L('En las redes', 'On social media')}</h2></div>
      <div class="social">
        <div class="card sp-feed">${blocks}${more}</div>
        <aside class="card sp-trends"><div class="card-h"><h3>${L('Tendencias en España', 'Trending in Spain')}</h3></div>
          ${tr.map((x, i) => `<div class="sp-tr"><span class="faint small">${i + 1} · ${esc(x.note)}</span><b>${esc(x.tag)}</b></div>`).join('')}
          <div class="faint small sp-note">${L('Cuentas, medios y políticos inventados.', 'Made-up accounts, media and politicians.')}</div>
        </aside>
      </div>`;
  }


  // Anuncio tipo portada para los logros
  function herald(list) {
    const host = $('#heralds');
    list.slice(0, 3).forEach((a, i) => {
      const el = document.createElement('div');
      el.className = 'herald k-' + a.kind;
      el.style.animationDelay = (i * 0.25) + 's';
      el.innerHTML = `<div class="herald-top"><span>${KIND_LABEL[a.kind] || L('Última hora', 'Breaking')}</span><span>${dateLabel(a.year, a.quarter)}</span></div>
        <div class="herald-h">${esc(a.title)}</div>
        ${a.text ? `<div class="herald-d">${esc(a.text)}</div>` : ''}
        <div class="herald-f">${ptsLabel(a.points)}${a.capital ? ` · +${a.capital} ${L('de capital político', 'political capital')}` : ''}</div>`;
      el.addEventListener('click', () => el.remove());
      host.appendChild(el);
      setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 7000 + i * 600);
    });
    if (list.length > 3) toast(L(`Y ${list.length - 3} logros más en Noticias`, `And ${list.length - 3} more achievements in News`), 'good');
  }

  // ── Panel lateral ───────────────────────────────────────────
  function fxRow(target, amount, opts = {}) {
    const k = kindOf(target);
    const w = Math.min(50, (Math.abs(amount) / (opts.scale || 0.5)) * 50);
    const color = opts.color || (amount >= 0 ? 'var(--good)' : 'var(--bad)');
    const style = amount >= 0 ? `left:50%;width:${w}%` : `left:${50 - w}%;width:${w}%`;
    const delta = opts.delta != null && Math.abs(opts.delta) > 0.0005 ? `<span class="${opts.delta > 0 ? 'good' : 'bad'}">${signed(opts.delta * 100, 1)}</span>` : opts.right || '';
    return `<button class="fx ${opts.dim ? 'dim' : ''}" data-action="open" data-kind="${opts.kind || k}" data-id="${opts.id || target}">
      <span class="nm">${esc(opts.name || nameOf(target))}<span class="kind">${opts.kindLabel || (k === 'group' ? L('votantes', 'voters') : '')}</span></span>
      <span class="fxbar"><b style="${style};background:${color}"></b></span>
      <span class="delta">${delta}</span></button>`;
  }

  function signColorForSim(target, amount) {
    const s = S.sims[target];
    if (!s || !s.good) return amount >= 0 ? 'var(--good)' : 'var(--bad)';
    const good = s.good === 'high' ? amount > 0 : amount < 0;
    return good ? 'var(--good)' : 'var(--bad)';
  }
  const closeBtn = `<button class="btn ghost icon dr-close" data-action="close-drawer" aria-label="${L('Cerrar', 'Close')}">✕</button>`;

  function drawerPolicy(id) {
    const p = M.policyById[id], cur = st.policies[id];
    if (!ui.draft || ui.draft.id !== id) ui.draft = { id, active: cur.active, v: cur.v };
    const d = ui.draft;
    const cat = S.policyCats[p.cat];
    return `
      <div class="dr-head">${drawerNav()}
        <div class="eyebrow">${esc(cat.name)}</div>
        <h2>${esc(p.name)}</h2>
        ${closeBtn}
      </div>
      <div class="dr-body">
        <p class="muted" style="margin:0">${esc(p.desc)}</p>
        <div class="slider-box">
          <div class="row between"><span class="small muted">${cur.active ? L('Ahora: ', 'Now: ') + esc(E.levelLabel(p, cur.v)) : L('No vigente', 'Not in force')}</span></div>
          <div id="pol-live">${policyLive(id)}</div>
          <input type="range" min="0" max="100" step="1" value="${Math.round(d.v * 100)}" data-input="policy-v" aria-label="${L('Nivel', 'Level')}" ${d.active ? '' : 'disabled'} />
          ${p.levels ? `<div class="ticks">${p.levels.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}
          <div class="row wrap" id="pol-actions">${policyActions(id)}</div>
        </div>
        <div id="pol-commit">${commitments(id)}</div>
        <div id="pol-effects">${policyEffects(id)}</div>
      </div>`;
  }

  // Promesas y exigencias de los socios que dependen de esta política, comprobadas con el nivel del control
  function commitments(id) {
    const p = M.policyById[id], d = ui.draft;
    const need = (t, dir) => (dir === 'off' ? L('que no esté vigente', 'not in force') : dir === 'max'
      ? L(`«${esc(E.levelLabel(p, t))}» o menos`, `“${esc(E.levelLabel(p, t))}” or lower`)
      : L(`«${esc(E.levelLabel(p, t))}» o más`, `“${esc(E.levelLabel(p, t))}” or higher`));
    const row = (ok, who, what) => `<div class="note ${ok ? 'good' : 'bad'}"><b>${ok ? '✓' : '✗'} ${who}</b> · ${what}</div>`;
    const rows = [];
    (st.promises || []).filter((pr) => pr.status === 'open' && pr.type === 'policies').forEach((pr) => {
      pr.demands.filter((x) => x[0] === id).forEach(([, t, dir]) => {
        rows.push(row(E.levelMeets(p, d.active, d.v, t, dir), `${pr.keep ? L('Compromiso', 'Pledge') : L('Promesa', 'Promise')}: ${esc(ptitle(pr))}`, `${L('necesita', 'needs')} ${need(t, dir)}`));
      });
    });
    S.parties.forEach((pt) => (pt.partner.demands || []).filter((x) => x[0] === id).forEach(([, t, bonus]) => {
      const seats = st.seats[pt.id] || 0;
      if (!seats) return;
      const who = `${esc(pt.name)} (${seats} ${L('escaños', 'seats')})`;
      if (bonus > 0) rows.push(row(E.levelMeets(p, d.active, d.v, t, 'min'), who, L(`te apoya más con ${need(t, 'min')}`, `backs you more with ${need(t, 'min')}`)));
      else rows.push(row(E.levelMeets(p, d.active, d.v, t, 'max'), who, L(`te retira apoyo por encima de «${esc(E.levelLabel(p, t))}»`, `withdraws support above “${esc(E.levelLabel(p, t))}”`)));
    }));
    return rows.length ? `<div class="demands">${rows.join('')}</div>` : '';
  }

  function policyLive(id) {
    const p = M.policyById[id], cur = st.policies[id], d = ui.draft;
    const cost = E.changeCost(st, S, id, d.active, d.v);
    const bNow = cur.active ? E.policyBudget(st, S, p, cur.v) : 0;
    const bNew = d.active ? E.policyBudget(st, S, p, d.v) : 0;
    const isRev = p.budget && p.budget[0] === 'rev';
    const bDelta = (bNew - bNow) * (isRev ? 1 : -1);
    return `
      <div class="lvl">${d.active ? esc(E.levelLabel(p, d.v)) : L('No vigente', 'Not in force')}</div>
      ${p.budget ? `<div class="cost-line"><span class="muted">${isRev ? L('Recauda', 'Raises') : bNew < 0 ? L('Ahorra', 'Saves') : L('Cuesta', 'Costs')}</span><b>${eur(Math.abs(bNew))}${YR}</b></div>` : `<div class="cost-line"><span class="muted">${L('Presupuesto', 'Budget')}</span><b class="faint">${L('Sin coste directo', 'No direct cost')}</b></div>`}
      ${p.budget && Math.abs(bDelta) > 0.05 ? `<div class="cost-line"><span class="muted">${L('Efecto del cambio', 'Effect of the change')}</span><b class="${bDelta > 0 ? 'good' : 'bad'}">${bDelta > 0 ? '+' : '−'}${eur(Math.abs(bDelta))}${YR}</b></div>` : ''}
      <div class="cost-line"><span class="muted">${L('Capital político', 'Political capital')}</span><b class="${cost > st.capital ? 'bad' : ''}">${cost ? cost + L(' de ', ' of ') + Math.floor(st.capital) : '–'}</b></div>`;
  }

  function policyActions(id) {
    const p = M.policyById[id], cur = st.policies[id], d = ui.draft;
    const cost = E.changeCost(st, S, id, d.active, d.v);
    const can = cost <= st.capital;
    if (!cur.active && !E.policyAvailable(st, S, id)) return `<button class="btn" disabled>${L('No disponible hasta', 'Not available until')} ${p.availableFrom}</button>`;
    if (!cur.active && !d.active) return `<button class="btn primary" data-action="pol-draft-on">${L('Aprobar…', 'Pass…')}</button>`;
    if (!cur.active && d.active) return `<button class="btn primary" data-action="pol-apply" ${can ? '' : 'disabled'}>${L('Aprobar', 'Pass')} (${cost})</button><button class="btn ghost" data-action="pol-reset">${L('Cancelar', 'Cancel')}</button>`;
    const changed = Math.abs(d.v - cur.v) >= 0.005;
    const abolishCost = E.changeCost(st, S, id, false, 0);
    return `<button class="btn primary" data-action="pol-apply" ${changed && can ? '' : 'disabled'}>${changed ? `${L('Aplicar', 'Apply')} (${cost})` : L('Mueve el control para cambiarla', 'Move the slider to change it')}</button>
      ${changed ? `<button class="btn ghost" data-action="pol-reset">${L('Deshacer', 'Undo')}</button>` : ''}
      <button class="btn ghost danger" data-action="pol-abolish" ${abolishCost <= st.capital ? '' : 'disabled'}>${L('Derogar', 'Repeal')} (${abolishCost})</button>`;
  }

  function policyEffects(id) {
    const p = M.policyById[id], d = ui.draft, cur = st.policies[id];
    const prev = E.previewGroups(st, S, id, d.active, d.v);
    const showDelta = d.active !== cur.active || Math.abs(d.v - cur.v) >= 0.005;
    const sims = p._fx.filter((e) => kindOf(e.t) === 'sim').sort((a, b) => Math.abs(b.a) - Math.abs(a.a));
    const grps = p._fx.filter((e) => kindOf(e.t) === 'group').sort((a, b) => b.a - a.a);
    return `
      ${sims.length ? `<div><h3>${L('Efectos en el país', 'Effects on the country')}</h3><div class="fx-list">${sims.map((e) => fxRow(e.t, e.a, { color: signColorForSim(e.t, e.a), scale: 0.3, right: showDelta && Math.abs(prev[e.t]) > 0.0005 ? `<span class="${signColorForSim(e.t, prev[e.t]).includes('good') ? 'good' : 'bad'}">${prev[e.t] > 0 ? '▲' : '▼'}</span>` : '' })).join('')}</div></div>` : ''}
      ${grps.length ? `<div><h3>${L('Reacción de los votantes', 'Voter reaction')}</h3><div class="fx-list">${grps.map((e) => fxRow(e.t, e.a, { scale: 0.5, delta: showDelta ? prev[e.t] : null })).join('')}</div></div>` : ''}
      ${sizeOutputsHtml(id)}`;
  }

  const SIM_CAT_NAME = Object.fromEntries(SIM_CATS);
  function drawerSim(id) {
    const s = S.sims[id];
    const inputs = E.explain(st, S, id);
    const outs = E.outputs(S, 'sim', id);
    const t = simTone(id);
    const hist = st.history.sims[id] || [];
    const labels = st.history.polls.map((x) => shortLabel(x.label));
    const scale = Math.max(0.15, ...inputs.map((x) => Math.abs(x.amount)));
    const kindLbl = { policy: L('política', 'policy'), situation: L('situación', 'situation'), event: L('suceso', 'event') };
    return `
      <div class="dr-head">${drawerNav()}<div class="eyebrow">${esc(SIM_CAT_NAME[s.cat] || '')} · ${L('Indicador', 'Indicator')}</div><h2>${esc(s.name)}</h2>${closeBtn}</div>
      <div class="dr-body">
        <div class="row" style="align-items:baseline;gap:10px"><span class="big-num" style="font-size:36px">${s.fmt(st.sims[id])}</span><span class="trend ${t.cls}">${t.arrow} ${L('en un año', 'over a year')}</span></div>
        <div class="faint small" style="margin-top:-12px">${esc(s.unit)}</div>
        <p class="muted" style="margin:0">${esc(s.desc)}</p>
        ${hist.length > 1 ? C.lineChart([{ label: '', color: toneColor(t.cls), values: hist.map((v) => v * 100), bold: true }], labels, { h: 140, padR: 10, yMin: Math.max(0, Math.min(...hist) * 100 - 5), yMax: Math.max(...hist) * 100 + 5, yFmt: () => '' }) : ''}
        ${inputs.length ? `<div><h3>${L('Qué lo mueve', 'What drives it')}</h3><div class="fx-list">${inputs.map((x) => fxRow(x.id, x.amount, { kind: x.kind, id: x.id, name: x.name, kindLabel: kindLbl[x.kind] || '', dim: !x.active, scale, color: signColorForSim(id, x.amount), right: x.active ? '' : `<span class="faint small">${L('inactivo', 'inactive')}</span>` })).join('')}</div></div>` : ''}
        ${outs.length && !s.hidden ? `<div><h3>${L('A qué afecta', 'What it affects')}</h3><div class="fx-list">${outs.slice().sort((a, b) => Math.abs(b.a) - Math.abs(a.a)).map((e) => fxRow(e.t, e.a, { color: kindOf(e.t) === 'sim' ? signColorForSim(e.t, e.a) : undefined, scale: 0.5 })).join('')}</div></div>` : ''}
        ${sizeOutputsHtml(id)}
      </div>`;
  }

  function drawerGroup(id) {
    const g = S.groups[id];
    const inputs = E.explain(st, S, id);
    const gs = st.lastVote.groupStats[id];
    const h = st.groupHappy[id];
    const scale = Math.max(0.2, ...inputs.map((x) => Math.abs(x.amount)));
    const likes = inputs.filter((x) => x.amount > 0), dislikes = inputs.filter((x) => x.amount < 0);
    const kindLbl = { policy: L('política', 'policy'), situation: L('situación', 'situation'), event: L('suceso', 'event') };
    const row = (x) => fxRow(x.id, x.amount, { kind: x.kind, id: x.id, name: x.name, kindLabel: kindLbl[x.kind] || '', dim: !x.active, scale, right: x.active ? '' : `<span class="faint small">${L('inactivo', 'inactive')}</span>` });
    return `
      <div class="dr-head">${drawerNav()}<div class="eyebrow">${L('Grupo de votantes', 'Voter group')}</div><h2>${esc(g.name)}</h2>${closeBtn}</div>
      <div class="dr-body">
        <div class="stat-row">
          <div class="stat"><div class="k">${L('Ánimo', 'Mood')}</div><div class="v" style="color:${moodColor(h)}">${(h * 100).toFixed(0)}/100</div></div>
          <div class="stat"><div class="k">${L('Tamaño', 'Size')}</div><div class="v">${pct(gs.size, 1)} ${trendArrow(sizeTrend(id), 0.001)}</div></div>
          <div class="stat"><div class="k">${L('Te votan', 'Back you')}</div><div class="v">${pct(gs.player, 0)}</div></div>
          <div class="stat"><div class="k">${L('Persuadibles', 'Persuadable')}</div><div class="v">${pct(gs.swing || 0, 0)}</div></div>
          <div class="stat"><div class="k">${L('Dudan', 'Wavering')}</div><div class="v">${pct(gs.risk || 0, 0)}</div></div>
        </div>
        <p class="muted" style="margin:0">${esc(g.desc || '')}</p>
        ${C.lineChart([{ label: '', color: moodColor(h), values: (st.history.groups[id] || []).map((v) => v * 100), bold: true }], st.history.polls.map((x) => shortLabel(x.label)), { h: 120, padR: 10, yMin: 0, yMax: 100, refLine: 50, yFmt: (v) => nf(v, 0) })}
        ${likes.length ? `<div><h3>${L('Qué les gusta', 'What they like')}</h3><div class="fx-list">${likes.map(row).join('')}</div></div>` : ''}
        ${dislikes.length ? `<div><h3>${L('Qué les disgusta', 'What they dislike')}</h3><div class="fx-list">${dislikes.map(row).join('')}</div></div>` : ''}
        ${groupSizeHtml(id)}
      </div>`;
  }

  function sizeTrend(id, n = 4) {
    const h = (st.history.groupSize || {})[id] || [];
    if (h.length < 2) return 0;
    return h[h.length - 1] - h[Math.max(0, h.length - 1 - n)];
  }
  function groupSizeHtml(id) {
    const drivers = E.sizeDrivers(st, S, id);
    const h = (st.history.groupSize || {})[id] || [];
    const labels = st.history.polls.map((x) => shortLabel(x.label));
    const first = h[0], now = h[h.length - 1] || 0;
    const scale = Math.max(0.03, ...drivers.map((d) => Math.abs(d.contribution)));
    return `<div>
      <h3>${L('Tamaño del grupo', 'Group size')}</h3>
      <div class="muted small" style="margin-bottom:6px">${pct(now, 1)} ${L('del electorado', 'of voters')}${first != null && h.length > 1 ? ` · ${pct(first, 1)} ${L('al principio', 'at the start')} (${signed((now - first) * 100, 1)} pts)` : ''}</div>
      ${h.length > 1 ? C.lineChart([{ label: '', color: 'var(--info)', values: h.map((v) => v * 100), bold: true }], labels, { h: 110, padR: 10, yMin: Math.max(0, Math.min(...h) * 100 - 1), yMax: Math.max(...h) * 100 + 1, yFmt: (v) => nf(v, 1) + ' %' }) : ''}
      ${drivers.length ? `<h3 style="margin-top:14px">${L('Qué cambia su tamaño', 'What changes its size')}</h3>
      <div class="fx-list">${drivers.map((d) => fxRow(d.id, d.contribution, { kind: d.kind === 'time' ? 'none' : d.kind, id: d.id, name: d.name, kindLabel: d.kind === 'policy' ? L('política', 'policy') : d.kind === 'time' ? L('tendencia', 'trend') : '', scale, color: 'var(--info)', right: `<span class="small ${Math.abs(d.contribution) < 0.002 ? 'faint' : ''}">${signed(d.contribution * 100, 0)}${PS}</span>` })).join('')}</div>` : ''}
    </div>`;
  }

  function drawerEvent(id) {
    const ev = E.activeEvents(st, S).find((e) => e.id === id);
    const e = M.eventById[id];
    const scale = Math.max(0.1, ...ev.fx.map((f) => Math.abs(f.a)));
    return `
      <div class="dr-head">${drawerNav()}<div class="eyebrow">${L('Suceso', 'Event')} · ${L('quedan', 'left:')} ${quarters(ev.left)}</div><h2>${esc(ev.title)}</h2>${closeBtn}</div>
      <div class="dr-body">
        <p class="muted" style="margin:0">${esc(e ? e.text : '')}</p>
        ${ev.label ? `<div class="note">${L('Tu decisión', 'Your decision')}: <b>${esc(ev.label)}</b></div>` : ''}
        <div><h3>${L('Efectos ahora', 'Effects now')}</h3><div class="fx-list">${ev.fx.map((f) => fxRow(f.t, f.now, { color: kindOf(f.t) === 'sim' ? signColorForSim(f.t, f.now) : undefined, scale })).join('')}</div></div>
      </div>`;
  }

  function wageKpi() {
    const mac = st.lastBudget.macro, h = st.history.budget;
    if (!mac) return '';
    const real = h.map((x) => (x.avgWage || mac.avgWage) / (x.prices || 1));
    const d = real.length > 4 ? real[real.length - 1] / real[real.length - 5] - 1 : 0;
    const cls = Math.abs(d) < 0.002 ? 'faint' : d > 0 ? 'good' : 'bad';
    return `<button class="kpi" data-action="open" data-kind="wage" data-id="avgWage">
      <span class="k">${L('Salario medio', 'Average wage')}</span>
      <span class="v">${kEur(mac.avgWage)} <span class="trend ${cls}">${cls === 'faint' ? '→' : d > 0 ? '↑' : '↓'}</span></span>
      <span class="faint small">${L('por trabajador y año', 'per worker per year')}</span>
      ${C.sparkline(h.map((x) => x.avgWage || mac.avgWage), { color: toneColor(cls), w: 140, h: 26 })}
    </button>`;
  }

  function drawerWage() {
    const mac = st.lastBudget.macro, h = st.history.budget;
    const prices = st.priceLevel || 1;
    const real = mac.avgWage / prices;
    const labels = st.history.polls.map((x) => shortLabel(x.label));
    const wd = E.wageDrivers(st, S);
    const drivers = wd.items.filter((d) => Math.abs(d.c) >= 0.05);
    const scale = Math.max(1, ...drivers.map((d) => Math.abs(d.c)));
    const rw = S.sims.realWage;
    const affects = rw ? rw._fx.slice().sort((a, b) => b.a - a.a) : [];
    return `
      <div class="dr-head">${drawerNav()}<div class="eyebrow">${L('Economía', 'Economy')} · ${L('Indicador', 'Indicator')}</div><h2>${L('Salario medio', 'Average wage')}</h2>${closeBtn}</div>
      <div class="dr-body">
        <div class="stat-row">
          <div class="stat"><div class="k">${L('Nominal', 'Nominal')}</div><div class="v">${kEur(mac.avgWage)}</div></div>
          <div class="stat"><div class="k">${L(`Real (€ de ${S.startYear})`, `Real (${S.startYear} €)`)}</div><div class="v">${kEur(real)}</div></div>
          <div class="stat"><div class="k">${L('Precios desde', 'Prices since')} ${S.startYear}</div><div class="v">${signed((prices - 1) * 100, 1)}${PS}</div></div>
        </div>
        ${h.length > 1 ? C.lineChart([
          { label: L('Nominal', 'Nominal'), color: 'var(--info)', values: h.map((x) => x.avgWage || mac.avgWage), bold: true },
          { label: L('Real', 'Real'), color: 'var(--good)', values: h.map((x) => (x.avgWage || mac.avgWage) / (x.prices || 1)) },
        ], labels, { h: 150, yMin: Math.min(...h.map((x) => (x.avgWage || mac.avgWage) / (x.prices || 1))) * 0.97, yFmt: (v) => kEur(v, 0), padR: 50 }) : ''}
        <div><h3>${L('Qué lo mueve', 'What drives it')}</h3>
          ${drivers.length ? `<div class="fx-list">${drivers.map((d) => fxRow(d.id, d.c, { kind: d.kind, id: d.id, name: d.name, kindLabel: d.kind === 'policy' ? L('política', 'policy') : '', scale, right: `<span class="${d.c >= 0 ? 'good' : 'bad'}">${signed(d.c, 1)}${PS}</span>` })).join('')}</div>` : `<div class="faint small">${L('Sin cambios todavía.', 'No change yet.')}</div>`}
          <div class="faint small" style="margin-top:6px">${L('Desde', 'Since')} ${dateLabel(S.startYear, 1)}: ${signed(wd.total, 1)}${PS}</div>
        </div>
        <div><h3>${L('A qué afecta', 'What it affects')}</h3><div class="fx-list">
          ${affects.map((e) => fxRow(e.t, e.a, { scale: 0.4 })).join('')}
          ${['incomeTax', 'socialContrib'].filter((pid) => M.policyById[pid]).map((pid) => fxRow(pid, 0.3, { kind: 'policy', id: pid, name: L('Recaudación: ', 'Revenue: ') + M.policyById[pid].name, kindLabel: L('presupuesto', 'budget'), scale: 0.4, color: 'var(--good)' })).join('')}
        </div></div>
      </div>`;
  }

  function sizeOutputsHtml(srcId) {
    const outs = (M.sizeOutputs[srcId] || []).filter((o) => !S.groups[o.g].hidden);
    if (!outs.length) return '';
    return `<div><h3>${L('Cambia el tamaño de', 'Changes the size of')}</h3><div class="fx-list">${outs.sort((a, b) => Math.abs(b.a) - Math.abs(a.a)).map((o) => fxRow(o.g, o.a, { scale: 2, color: 'var(--info)', right: `<span class="faint small">${o.a > 0 ? L('crece', 'grows') : L('mengua', 'shrinks')}</span>` })).join('')}</div></div>`;
  }

  // Which indicator drives a situation, and the levels where it starts and ends
  function situationSim(s) {
    return Object.keys(S.sims).find((k) => { try { return s.trigger({ ...st.sims, [k]: -999 }) === -999; } catch (e) { return false; } }) || null;
  }
  function situationLevels(s, id) {
    const sim = S.sims[id];
    const num = (txt) => { const t = String(txt).replace(/−/g, '-'); const n = EN ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(',', '.'); const m = n.match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; };
    // Indicators with a bare number (birth rate) need their unit to make sense
    const val = (v) => { const f = sim.fmt(v); return /^[-−\d.,\s]+$/.test(f) && sim.unit ? `${f} ${esc(sim.unit)}` : esc(f); };
    const a = num(sim.fmt(s.on)), b = num(sim.fmt(s.off));
    const above = L('por encima de', 'above'), below = L('por debajo de', 'below');
    // Some indicators show the reverse of the internal value (reservoirs, transparency), so compare what the player sees
    return { start: `${a > b ? above : below} ${val(s.on)}`, end: `${b < a ? below : above} ${val(s.off)}`, now: val(st.sims[id]) };
  }
  function drawerSituation(id) {
    const s = M.situationById[id];
    const on = st.situations[id];
    const trig = situationSim(s);
    const ts = trig && S.sims[trig];
    const lv = ts && situationLevels(s, trig);
    return `
      <div class="dr-head">${drawerNav()}<div class="eyebrow">${L('Situación', 'Situation')} · ${on ? (s.bad ? L('Crisis activa', 'Active crisis') : L('Activa', 'Active')) : L('Inactiva', 'Inactive')}</div><h2>${esc(s.name)}</h2>${closeBtn}</div>
      <div class="dr-body">
        <p class="muted" style="margin:0">${esc(s.desc)}</p>
        ${lv ? `<table class="tbl sit-levels"><tr><td class="muted">${L('Indicador', 'Indicator')}</td><td class="num"><b>${esc(ts.name)}</b>${ts.unit ? `<div class="small faint">${esc(ts.unit)}</div>` : ''}</td></tr>
          <tr class="${on ? 'faint' : ''}"><td class="muted">${L('Empieza', 'Starts')}</td><td class="num">${lv.start}</td></tr>
          <tr class="${on ? '' : 'faint'}"><td class="muted">${s.bad ? L('Se resuelve', 'Resolved') : L('Se acaba', 'Ends')}</td><td class="num"><b>${lv.end}</b></td></tr>
          <tr><td class="muted">${L('Ahora', 'Now')}</td><td class="num">${lv.now}</td></tr></table>` : ''}
        ${ts && !ts.hidden ? `<button class="btn" data-action="open" data-kind="sim" data-id="${trig}">${L('Ver', 'See')} ${esc(EN ? ts.name : ts.name.toLowerCase())}: ${ts.fmt(st.sims[trig])} →</button>` : ''}
        <div><h3>${L('Mientras dure', 'While it lasts')}</h3><div class="fx-list">${s._fx.map((e) => fxRow(e.t, e.a, { color: kindOf(e.t) === 'sim' ? signColorForSim(e.t, e.a) : undefined, scale: 0.25 })).join('')}${s.capital ? `<div class="small bad" style="padding:6px">${s.capital} ${L('de capital político por trimestre', 'political capital per quarter')}</div>` : ''}</div></div>
      </div>`;
  }

  function renderDrawer() {
    const el = $('#drawer');
    if (!ui.drawer) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); return; }
    const { kind, id } = ui.drawer;
    if (kind === 'event' && !E.activeEvents(st, S).some((e) => e.id === id)) { ui.drawer = null; el.classList.remove('open'); return; }
    el.innerHTML = kind === 'policy' ? drawerPolicy(id) : kind === 'sim' ? drawerSim(id) : kind === 'group' ? drawerGroup(id) : kind === 'situation' ? drawerSituation(id) : kind === 'event' ? drawerEvent(id) : kind === 'wage' ? drawerWage() : '';
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function drawerNav() {
    const back = ui.navIdx > 0, fwd = ui.navIdx < ui.nav.length - 1;
    const lbl = (n) => { if (!n) return ''; const o = n.kind === 'policy' ? M.policyById[n.id] : n.kind === 'sim' ? S.sims[n.id] : n.kind === 'group' ? S.groups[n.id] : n.kind === 'situation' ? M.situationById[n.id] : n.kind === 'wage' ? { name: L('Salario medio', 'Average wage') } : M.eventById[n.id]; return o ? (o.name || o.title) : ''; };
    return `<div class="dr-nav"><button class="btn ghost icon sm" data-action="nav-back" ${back ? '' : 'disabled'} title="${back ? L('Volver a ', 'Back to ') + esc(lbl(ui.nav[ui.navIdx - 1])) : L('Atrás', 'Back')}" aria-label="${L('Atrás', 'Back')}">←</button><button class="btn ghost icon sm" data-action="nav-fwd" ${fwd ? '' : 'disabled'} title="${fwd ? L('Ir a ', 'Go to ') + esc(lbl(ui.nav[ui.navIdx + 1])) : L('Adelante', 'Forward')}" aria-label="${L('Adelante', 'Forward')}">→</button></div>`;
  }
  function navGo(delta) {
    const i = ui.navIdx + delta;
    if (i < 0 || i >= ui.nav.length) return;
    ui.navIdx = i;
    ui.drawer = Object.assign({}, ui.nav[i]);
    ui.draft = null;
    renderDrawer();
    $('#drawer').scrollTop = 0;
    if (ui.tab === 'policies') renderView();
  }
  function openDrawer(kind, id) {
    if (!['policy', 'sim', 'group', 'situation', 'event', 'wage'].includes(kind)) return;
    if (kind === 'event' && !E.activeEvents(st, S).some((e) => e.id === id)) return;
    if (kind === 'policy' && !M.policyById[id]) return;
    if (kind === 'sim' && S.sims[id] && S.sims[id].drawer === 'wage') { kind = 'wage'; id = 'avgWage'; }
    else if (kind === 'sim' && S.sims[id] && S.sims[id].hidden) { ui.tab = 'budget'; ui.drawer = null; render(); return; }
    const cur = ui.nav[ui.navIdx];
    if (!ui.drawer || !cur || cur.kind !== kind || cur.id !== id) {
      if (!ui.drawer) { ui.nav = []; ui.navIdx = -1; }
      ui.nav = ui.nav.slice(0, ui.navIdx + 1);
      ui.nav.push({ kind, id });
      if (ui.nav.length > 40) ui.nav.shift();
      ui.navIdx = ui.nav.length - 1;
    }
    ui.drawer = { kind, id };
    if (kind !== 'policy') ui.draft = null;
    renderDrawer();
    $('#drawer').scrollTop = 0;
    if (ui.tab === 'policies') renderView();
  }

  // ── Render principal ────────────────────────────────────────
  function renderView() {
    const fns = { overview: viewOverview, policies: viewPolicies, indicators: viewIndicators, voters: viewVoters, parliament: viewParliament, budget: viewBudget, news: viewNews };
    $('#view').innerHTML = fns[ui.tab]();
  }
  function render() { renderHeader(); renderTabs(); renderView(); renderDrawer(); }

  // ── Ventanas ────────────────────────────────────────────────
  function modal(html, opts = {}) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-wrap ${opts.cls || ''}" ${opts.dismiss ? 'data-action="modal-bg"' : ''}><div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
    const f = root.querySelector('.modal button');
    if (f) f.focus({ preventScroll: true });
  }
  function closeModal() { $('#modal-root').innerHTML = ''; nextInQueue(); }
  function nextInQueue() { const next = ui.queue.shift(); if (next) next(); }

  function whyNote(id) {
    const w = st.lastEventWhy && st.lastEventWhy.id === id ? st.lastEventWhy.why : [];
    return w.length ? `<div class="note"><b>${L('Factores', 'Factors')}:</b> ${w.map(esc).join('; ')}.</div>` : '';
  }
  function risksCard() {
    const risks = E.eventRisks(st, S).filter((r) => r.p >= 0.04).slice(0, 6);
    if (!risks.length) return '';
    return `<div class="card"><div class="card-h"><h3>${L('Riesgos para el próximo trimestre', 'Risks for next quarter')}</h3></div>
      <table class="tbl">${risks.map((r) => `<tr><td><b>${esc(r.title)}</b>${r.why.length ? `<div class="small muted">${r.why.map(esc).join(' · ')}</div>` : ''}</td>
        <td style="width:90px"><div class="bar"><b style="width:${Math.min(100, r.p * 250).toFixed(0)}%;background:${r.p > 0.15 ? 'var(--bad)' : 'var(--warn)'}"></b></div></td><td class="num small" style="width:44px">${Math.round(r.p * 100)}${PS}</td></tr>`).join('')}</table></div>`;
  }

  function showDilemma() {
    const e = M.eventById[st.pendingDilemma];
    if (!e) return;
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Hay que decidir', 'Decision needed')} · ${dateLabel(st.year, st.quarter)}</div><h2>${esc(e.title)}</h2></div>
      <div class="modal-body">
        <p style="margin:0">${esc(e.text)}</p>
        ${whyNote(e.id)}
        ${e.choices.map((c, i) => `<button class="choice" data-action="dilemma" data-i="${i}"><b>${esc(c.label)}</b><span class="muted small">${esc(c.desc || '')}</span>
          <span class="small faint">${[c.cost ? `${L('Cuesta', 'Costs')} ${eur(c.cost)}` : '', c.capital ? `${c.capital} ${L('de capital', 'capital')}` : ''].filter(Boolean).join(' · ')}</span></button>`).join('')}
      </div>`);
  }

  function showEvent(id) {
    const e = M.eventById[id];
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Última hora', 'Breaking news')} · ${dateLabel(st.year, st.quarter)}</div><h2>${esc(e.title)}</h2></div>
      <div class="modal-body"><p style="margin:0">${esc(e.text)}</p>
        ${whyNote(id)}
        <div class="fx-list">${(e._fx || []).map((f) => fxRow(f.t, f.a, { color: kindOf(f.t) === 'sim' ? signColorForSim(f.t, f.a) : undefined, scale: 0.15 })).join('')}</div>
        <div class="faint small">${e.capital ? `${e.capital} ${L('de capital político.', 'political capital.')}` : ''}${e.revenue ? ` ${e.revenue > 0 ? '+' : ''}${eur(e.revenue)} ${L('extraordinarios.', 'one-off.')}` : ''}</div></div>
      <div class="modal-foot"><button class="btn primary" data-action="close-modal">${L('Continuar', 'Continue')}</button></div>`);
  }

  function groupNames(fx, sign) {
    return E.parseFx(fx).filter((f) => (sign > 0 ? f.a > 0 : f.a < 0)).map((f) => (S.groups[f.t] ? S.groups[f.t].name : f.t)).join(', ');
  }
  function showCampaign() {
    if (!st.pendingCampaign) return;
    ui.camp = ui.camp && ui.camp.turn === st.turn ? ui.camp : { turn: st.turn, promises: [] };
    const c = ui.camp;
    const opts = E.campaignOptions(st, S);
    const settled = (st.promises || []).filter((p) => p.status !== 'open' && p.settledTurn != null && st.turn - p.settledTurn <= 1);
    const left = st.nextElectionTurn - st.turn;
    const scroll = $('#modal-root .modal') ? $('#modal-root .modal').scrollTop : 0;
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Campaña electoral', 'Election campaign')}</div><h2>${L('España vota en', 'Spain votes in')} ${quarters(left)}</h2></div>
      <div class="modal-body">
        ${settled.length ? `<div><h3>${L('Tu balance', 'Your record')}</h3><div class="goals">${settled.map((p) => `<div class="goal ${p.status === 'kept' ? 'done' : 'failed'}"><span class="goal-mark">${p.status === 'kept' ? '✓' : '✗'}</span><span class="goal-t">${esc(ptitle(p))}</span><span class="goal-v small">${p.status === 'kept' ? L('Cumplida', 'Kept') : L('Incumplida', 'Broken')}</span></div>`).join('')}</div></div>` : ''}
        <div><div class="row between"><h3>${L('Promesas', 'Promises')}</h3><span class="faint small">${c.promises.length} ${L('de', 'of')} 3</span></div>
          ${st.brokenPromises ? `<div class="note bad small" style="margin:6px 0">${L('Los votantes recuerdan las promesas que incumpliste. Te creerán menos.', 'Voters remember the promises you broke. They will believe you less.')}</div>` : ''}
          <div class="promise-grid">${opts.map((p) => {
            const on = c.promises.includes(p.id);
            const plus = groupNames(p.groups, 1), minus = groupNames(p.groups, -1);
            return `<button class="promise" aria-pressed="${on}" data-action="camp-promise" data-id="${p.id}" ${!on && c.promises.length >= 3 ? 'disabled' : ''}>
              <span class="kind-tag">${p.keep ? L('Compromiso', 'Pledge') : L('Objetivo', 'Target')}</span>
              <b>${esc(ptitle(p))}</b>
              <span class="small good">${esc(plus)}</span>${minus ? `<span class="small bad">${esc(minus)}</span>` : ''}</button>`;
          }).join('')}</div>
        </div>
      </div>
      <div class="modal-foot"><button class="btn primary" data-action="camp-launch">${L('Arrancar la campaña', 'Launch the campaign')}</button></div>`, { wide: true });
    const m = $('#modal-root .modal'); if (m) m.scrollTop = scroll;
  }

  function showElection(r) {
    const prev = st.history.elections && st.history.elections.length > 1 ? st.history.elections[st.history.elections.length - 2].seats : null;
    const order = orderedParties(r.seats).sort((a, b) => b.n - a.n);
    const inv = r.invest;
    const title = r.outcome === 'won' ? (r.seats.player >= S.majority ? L('Mayoría absoluta', 'Absolute majority') : L('Sigues en La Moncloa', 'You stay in La Moncloa')) : r.outcome === 'hung' ? L('Parlamento bloqueado', 'Hung parliament') : L('Derrota', 'Defeat');
    const VOTE = { yes: L('sí', 'yes'), no: 'no', abstain: L('abst.', 'abst.') };
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Elecciones generales', 'General election')} · ${dateLabel(r.year, r.quarter)}</div><h2>${title}</h2></div>
      <div class="modal-body">
        <div class="grid g2" style="align-items:center">
          <div>${hemi(r.seats, { w: 380 })}</div>
          <table class="tbl"><thead><tr><th>${L('Partido', 'Party')}</th><th class="num">${L('Voto', 'Vote')}</th><th class="num">${L('Escaños', 'Seats')}</th></tr></thead><tbody>
          ${order.map((p) => { const d = prev ? p.n - (prev[p.id] || 0) : null; return `<tr><td><span class="row"><i class="dot" style="background:${p.color}"></i>${esc(p.short)}</span></td><td class="num">${pct(r.shares[p.id] || 0)}</td><td class="num"><b>${p.n}</b> ${d ? `<span class="small ${d > 0 ? 'good' : 'bad'}">${signed(d, 0)}</span>` : ''}</td></tr>`; }).join('')}
          </tbody></table>
        </div>
        <div><h3>${L('Investidura', 'Investiture')}</h3>
          <div class="row wrap small" style="gap:6px 12px;margin:6px 0">${inv.detail.filter((d) => d.seats).map((d) => `<span class="vote-pill ${d.id === 'player' ? 'yes' : d.vote}">${esc(partyInfo(d.id).short)} ${d.seats} ${d.id === 'player' ? L('sí', 'yes') : VOTE[d.vote]}</span>`).join('')}</div>
          <div class="muted small">${L('Sí', 'Yes')} ${inv.yes} · No ${inv.no} · ${L('Abstención', 'Abstain')} ${inv.abstain}. ${inv.success ? (inv.round === 1 ? L('Aprobada en primera votación por mayoría absoluta.', 'Passed in the first vote by absolute majority.') : L('Aprobada en segunda votación por mayoría simple.', 'Passed in the second vote by simple majority.')) : L('Rechazada.', 'Rejected.')}</div>
        </div>
        <div class="muted small">${L('Participación', 'Turnout')}: ${pct(r.turnout, 0)}.</div>
        ${r.analysis ? `<div style="border-top:1px solid var(--line);padding-top:14px"><h2 style="font-size:19px;margin-bottom:10px">${L('Por qué este resultado', 'Why this result')}</h2>${analysisHtml(r.analysis, { compact: true, max: 6 })}</div>` : ''}
      </div>
      <div class="modal-foot"><button class="btn primary" data-action="close-modal">${r.outcome === 'won' ? L('Formar gobierno', 'Form a government') : r.outcome === 'hung' ? L('Volver a la campaña', 'Back to the campaign') : L('Continuar', 'Continue')}</button></div>`, { wide: true });
  }

  function showGameOver() {
    const g = st.gameOver;
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Fin de la partida', 'Game over')} · ${dateLabel(st.year, st.quarter)}</div><h2>${esc(g.title)}</h2></div>
      <div class="modal-body"><p style="margin:0">${esc(g.text)}</p>
        <div class="stat-row">
          <div class="stat"><div class="k">${L('En el poder', 'In power')}</div><div class="v">${nf(st.turn / 4, 1)} ${L('años', 'years')}</div></div>
          <div class="stat"><div class="k">${L('Elecciones ganadas', 'Elections won')}</div><div class="v">${st.electionsWon}</div></div>
          <div class="stat"><div class="k">${L('Puntos', 'Points')}</div><div class="v">${st.score || 0}</div></div>
          <div class="stat"><div class="k">${L('Logros', 'Achievements')}</div><div class="v">${(st.achievements || []).length}</div></div>
          <div class="stat"><div class="k">${L('Deuda final', 'Final debt')}</div><div class="v">${pct(st.debt / st.gdp, 0)}</div></div>
          <div class="stat"><div class="k">${L('Paro', 'Unemployment')}</div><div class="v">${S.sims.unemployment.fmt(st.sims.unemployment)}</div></div>
        </div></div>
      <div class="modal-foot"><button class="btn" data-action="close-modal">${L('Cerrar', 'Close')}</button><button class="btn primary" data-action="new-game">${L('Nueva partida', 'New game')}</button></div>`);
  }

  function showHelp() {
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Cómo se juega', 'How to play')}</div><h2>${L('Gobernar España', 'Governing Spain')}</h2></div>
      <div class="modal-body muted">
        <p style="margin:0">${L('Presides el Gobierno de España. Cada turno es un trimestre y una legislatura dura cuatro años.', 'You lead the Government of Spain. Each turn is a quarter and a parliamentary term lasts four years.')}</p>
        <p style="margin:0">${L('Cambia las políticas para transformar el país. Cada cambio cuesta capital político, que ganas cada trimestre.', 'Change policies to transform the country. Every change costs political capital, which you earn each quarter.')}</p>
        <p style="margin:0">${L('Cumple tus promesas y mantén contentos a los votantes y a tus socios en el Congreso, con las cuentas bajo control.', 'Keep your promises and keep voters and your partners in Congress happy, with the public finances under control.')}</p>
        <p style="margin:0">${L('Si pierdes las elecciones o una moción de censura, se acaba la partida.', 'If you lose an election or a vote of no confidence, the game is over.')}</p>
        <p class="small faint" style="margin:8px 0 0">${L('La partida se guarda solo en este navegador. ¿Ideas o errores? Escríbenos a', 'Your game is saved only in this browser. Ideas or bugs? Write to us at')} <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
      </div>
      <div class="modal-foot"><button class="btn ghost" data-action="tutorial">${L('Ver el tutorial', 'Show the tutorial')}</button><button class="btn primary" data-action="close-modal">${L('Entendido', 'Got it')}</button></div>`, { dismiss: true });
  }

  // ── Tutorial: cuatro pasos que señalan cada pestaña ─────────
  const TUT_KEY = 'moncloa-tutorial';
  const TUTORIAL = [
    { tab: 'indicators', title: L('El estado del país', 'The state of the country'),
      text: L('En País ves cómo está España: paro, crecimiento, inflación, delincuencia y las crisis activas. Toca cualquier indicador para ver qué lo mueve y cómo ha evolucionado.',
        'Country shows how Spain is doing: unemployment, growth, inflation, crime and any active crises. Tap any indicator to see what drives it and how it has changed.') },
    { tab: 'budget', title: L('El presupuesto', 'The budget'),
      text: L('Presupuesto desglosa lo que ingresas y gastas cada año, y la cabecera muestra siempre el déficit y la deuda. Un déficit alto engorda la deuda y los intereses que pagas por ella.',
        'Budget breaks down what you collect and spend each year, and the header always shows the deficit and debt. A large deficit swells the debt and the interest you pay on it.') },
    { tab: 'policies', title: L('Las políticas', 'Policies'),
      text: L('En Políticas cambias impuestos, gastos y leyes: toca una, mueve el control y pulsa Aplicar. Cada cambio gasta capital político, el que ves arriba y ganas cada trimestre, y sus efectos tardan unos trimestres en notarse del todo.',
        'Policies is where you change taxes, spending and laws: tap one, move the slider and press Apply. Every change spends political capital, shown at the top and earned each quarter, and its effects take a few quarters to fully kick in.') },
    { tab: 'voters', title: L('Los votantes', 'Voters'),
      text: L('Votantes muestra cada grupo social, cuánto pesa y cuánto te apoya. Toca un grupo para ver qué le gusta y qué le disgusta de tu Gobierno.',
        'Voters shows each social group, how big it is and how much it backs you. Tap a group to see what it likes and dislikes about your government.') },
  ];
  function tutorialSeen() { try { return localStorage.getItem(TUT_KEY) === '1'; } catch (e) { return true; } }
  function endTutorial() {
    try { localStorage.setItem(TUT_KEY, '1'); } catch (e) { /* nada */ }
    document.body.classList.remove('tut-on');
    if (ui.tut != null) { ui.tab = ui.tutFrom || 'overview'; ui.tut = null; render(); }
  }
  function showTutorial(i = 0) {
    if (ui.tut == null) ui.tutFrom = ui.tab;
    ui.tut = i;
    const s = TUTORIAL[i], last = i === TUTORIAL.length - 1;
    ui.drawer = null; ui.draft = null;
    ui.tab = s.tab; render();
    document.body.classList.add('tut-on');
    modal(`
      <div class="modal-head"><div class="eyebrow">${L('Tutorial', 'Tutorial')} · ${i + 1}/${TUTORIAL.length}</div><h2>${s.title}</h2></div>
      <div class="modal-body"><p style="margin:0">${s.text}</p></div>
      <div class="modal-foot">${last ? '' : `<button class="btn ghost" data-action="tut-end">${L('Saltar', 'Skip')}</button>`}${i ? `<button class="btn" data-action="tut-go" data-i="${i - 1}">${L('Atrás', 'Back')}</button>` : ''}${last
        ? `<button class="btn primary" data-action="tut-end">${L('A gobernar', 'Start governing')}</button>`
        : `<button class="btn primary" data-action="tut-go" data-i="${i + 1}">${L('Siguiente', 'Next')}</button>`}</div>`, { cls: 'tut-wrap' });
    document.querySelectorAll('.masthead [data-tab]').forEach((el) => el.classList.toggle('tut-hl', el.dataset.tab === s.tab));
  }

  function showMenu() {
    const ex = $('.menu');
    if (ex) { ex.remove(); return; }
    const m = document.createElement('div');
    m.className = 'menu';
    m.innerHTML = `<button data-action="new-game-confirm">${L('Nueva partida…', 'New game…')}</button><button data-action="tutorial">${L('Tutorial', 'Tutorial')}</button><button data-action="theme">${L('Modo claro u oscuro', 'Light or dark mode')}</button><button data-action="lang" data-l="${EN ? 'es' : 'en'}" lang="${EN ? 'es' : 'en'}">${EN ? 'Jugar en español' : 'Play in English'}</button><button data-action="export">${L('Descargar la partida', 'Download your game')}</button><button data-action="import">${L('Cargar una partida…', 'Load a game…')}</button><a class="menu-link" href="mailto:${CONTACT}">${L('Contacto', 'Contact')}: ${CONTACT}</a><a class="menu-link" href="https://regalitogames.com/" target="_blank" rel="noopener">${L('Más juegos de Regalito Games', 'More games from Regalito Games')} ↗</a>`;
    document.body.appendChild(m);
    setTimeout(() => document.addEventListener('click', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
  }

  // ── Pantalla de inicio ──────────────────────────────────────
  const CONTACT = 'hello@regalitogames.com';
  function siteFooter() {
    return `<footer class="site-foot">
      <span>${L('Un juego de', 'A game by')} <a href="https://regalitogames.com/" target="_blank" rel="noopener">Regalito Games</a></span>
      <span>${L('Contacto', 'Contact')}: <a href="mailto:${CONTACT}">${CONTACT}</a></span>
      <span>${L('Partidos, personajes y medios ficticios. La partida se guarda solo en tu navegador. Sin cookies: solo contamos cuántas visitas llegan, sin saber quién eres.', 'Fictional parties, characters and media. Your game is saved only in your browser. No cookies: we only count how many visits arrive, without knowing who you are.')}</span>
    </footer>`;
  }
  const COLORS = ['#d7263d', '#b0233a', '#7a2ea8', '#e4572e', '#e89f00', '#119da4', '#2a9d3f', '#ff6f91', '#1f5ea8', '#2a4d8f', '#c08b00'];
  const DIFF = { easy: L('Fácil', 'Easy'), normal: L('Normal', 'Normal'), hard: L('Difícil', 'Hard') };
  const langSwitch = () => `<div class="seg lang-seg" role="group" aria-label="Idioma / Language">${[['es', 'Español'], ['en', 'English']].map(([l, n]) => `<button lang="${l}" aria-pressed="${LANG === l}" data-action="lang" data-l="${l}">${n}</button>`).join('')}</div>`;
  function showStart() {
    $('#app').hidden = true;
    const saved = store.get();
    const preset0 = BASE.presets[0].id;
    const pd0 = E.deriveScenario(BASE, preset0, 1, null).playerDefaults;
    const cfg = { name: pd0.name, short: pd0.short, leader: '', color: COLORS.includes(pd0.color) ? pd0.color : COLORS[0], difficulty: 'normal', preset: preset0 };
    const root = $('#modal-root');
    const draw = () => {
      root.innerHTML = `<div class="start"><div class="start-card">
        <div>
          ${langSwitch()}
          <h1>La Moncloa</h1>
          <p class="tag">${L('Un simulador político. Eres el presidente del Gobierno de España.', 'A political simulator. You are the Prime Minister of Spain.')}</p>
          <h3 class="start-h">${L('Escenario', 'Scenario')}</h3>
          <div class="presets">${BASE.presets.map((p) => `<button class="preset" aria-pressed="${cfg.preset === p.id}" data-action="cfg-preset" data-p="${p.id}">
            <span class="row between"><b>${esc(p.name)}</b><span class="faint small">${p.id === 'random' ? '' : p.year}</span></span>
            <span class="local">${esc(p.difficulty)}</span>
            <span class="small muted">${esc(p.desc)}</span></button>`).join('')}</div>
        </div>
        <div class="card form">
          ${saved && saved.version === 3 && !saved.gameOver ? `<button class="btn primary" data-action="continue">${L('Continuar', 'Continue')}: ${esc(saved.player.name)}, ${dateLabel(saved.year, saved.quarter)}</button>` : ''}
          <div class="field"><label for="f-leader">${L('Nombre del presidente o la presidenta', 'Prime Minister’s name')}</label><input id="f-leader" type="text" maxlength="40" placeholder="${L('Por ejemplo, Carmen Ortega', 'For example, Carmen Ortega')}" value="${esc(cfg.leader)}" data-cfg="leader"></div>
          <div class="row" style="gap:10px">
            <div class="field" style="flex:1"><label for="f-name">${L('Nombre del partido', 'Party name')}</label><input id="f-name" type="text" maxlength="40" value="${esc(cfg.name)}" data-cfg="name"></div>
            <div class="field" style="width:96px"><label for="f-short">${L('Siglas', 'Initials')}</label><input id="f-short" type="text" maxlength="5" value="${esc(cfg.short)}" data-cfg="short"></div>
          </div>
          ${(() => { const pos = shownPositions(cfg); return `
          <div class="field"><label>${L('Ideología', 'Ideology')}</label><div class="opt-grid c5">${BASE.positions.lr.map((o) => `<button aria-pressed="${pos.lr === o.id}" data-action="cfg-pos" data-axis="posLr" data-v="${o.id}" title="${esc(o.desc || '')}">${esc(o.name)}</button>`).join('')}</div></div>
          <div class="field"><label>${L('Modelo territorial', 'Territorial model')}</label><div class="opt-grid c3">${BASE.positions.cen.map((o) => `<button aria-pressed="${pos.cen === o.id}" data-action="cfg-pos" data-axis="posCen" data-v="${o.id}" title="${esc(o.desc || '')}">${esc(o.name)}</button>`).join('')}</div></div>`; })()}
          ${positionSummary(cfg)}
          <div class="field"><label>${L('Color del partido', 'Party colour')}</label><div class="swatches">${COLORS.map((c) => `<button class="swatch" style="background:${c}" aria-label="Color ${c}" aria-pressed="${cfg.color === c}" data-action="cfg-color" data-c="${c}"></button>`).join('')}</div></div>
          <div class="field"><label>${L('Dificultad', 'Difficulty')}</label><div class="seg">${['easy', 'normal', 'hard'].map((d) => `<button aria-pressed="${cfg.difficulty === d}" data-action="cfg-diff" data-d="${d}">${DIFF[d]}</button>`).join('')}</div></div>
          <button class="btn primary" data-action="start" style="padding:12px">${L('Empezar', 'Start')}</button>
        </div>
      </div>${siteFooter()}</div>`;
    };
    draw();
    ui.startCfg = cfg;
    ui.redrawStart = draw;
    applyAccent(cfg.color);
  }

  // El color del partido tiñe la interfaz
  function applyAccent(color) {
    const r = document.documentElement.style;
    if (!color) { r.removeProperty('--accent'); r.removeProperty('--accent-ink'); r.removeProperty('--accent-text'); return; }
    const n = parseInt(color.slice(1), 16), R = (n >> 16) & 255, G = (n >> 8) & 255, B = n & 255;
    const lum = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
    r.setProperty('--accent', color);
    r.setProperty('--accent-ink', lum > 0.6 ? '#141414' : '#ffffff');
    r.setProperty('--accent-text', lum > 0.55 ? 'var(--ink)' : color);
  }

  function previewScenario(cfg) {
    return E.deriveScenario(BASE, cfg.preset || 'reality', 1, cfg.posLr || cfg.posCen ? { lr: cfg.posLr || null, cen: cfg.posCen || null } : null);
  }
  function positionSummary(cfg) {
    const X = previewScenario(cfg);
    const pd = X.playerDefaults;
    const side = pd.lr <= -0.5 ? L('De izquierda', 'Left-wing') : pd.lr <= -0.15 ? L('De centroizquierda', 'Centre-left') : pd.lr < 0.15 ? L('De centro', 'Centrist') : pd.lr < 0.6 ? L('De centroderecha', 'Centre-right') : L('De derecha', 'Right-wing');
    const terr = pd.cen >= 0.6 ? L('centralista', 'centralist') : pd.cen <= -0.25 ? L('autonomista', 'pro-devolution') : L('moderado en lo territorial', 'moderate on the territorial question');
    const rival = X.parties.slice().sort((a, b) => b.target - a.target)[0];
    return `<div class="faint small">${side} ${L('y', 'and')} ${terr}. ${L('Rival principal', 'Main rival')}: ${esc(rival.name)}.</div>`;
  }

  function startGame(cfg) {
    $('#modal-root').innerHTML = '';
    useScenario(cfg.preset || 'reality', Math.floor(Math.random() * 2 ** 31), cfg.posLr || cfg.posCen ? { lr: cfg.posLr || null, cen: cfg.posCen || null } : null);
    st = E.newGame(S, { partyName: cfg.name || S.playerDefaults.name, partyShort: (cfg.short || L('TÚ', 'YOU')).toUpperCase(), color: cfg.color, leader: cfg.leader || L('El presidente', 'The Prime Minister'), difficulty: cfg.difficulty });
    applyAccent(st.player.color);
    window.Social.update(st, S, M, {}, { opening: true });
    ui.tab = 'overview'; ui.drawer = null; ui.draft = null;
    save();
    $('#app').hidden = false;
    render();
    if (tutorialSeen()) showHelp(); else showTutorial(0);
  }

  function loadGame(saved) {
    useScenario(saved.presetId || 'reality', saved.presetSeed || 0, saved.presetPos || null);
    st = E.restore(S, saved);
    st.pendingInvestiture = false;
    if (!st.social) window.Social.update(st, S, M, {}, {});
    applyAccent(st.player.color);
    $('#modal-root').innerHTML = '';
    $('#app').hidden = false;
    render();
    if (st.pendingDilemma) showDilemma();
    else if (st.pendingCampaign) showCampaign();
    else if (!tutorialSeen()) showTutorial(0);
  }

  // The ideology and territorial buttons show the scenario's own party until the player picks another
  function shownPositions(cfg) {
    if (cfg.preset === 'random') return { lr: cfg.posLr, cen: cfg.posCen }; // the random country also draws your ideology
    const pd = previewScenario(cfg).playerDefaults;
    const near = BASE.positions.lr.slice().sort((a, b) => Math.abs(a.lr - pd.lr) - Math.abs(b.lr - pd.lr))[0].id;
    const cen = pd.cen <= -0.25 ? 'devolution' : pd.cen >= 0.6 ? 'centralist' : 'balanced';
    return { lr: cfg.posLr || near, cen: cfg.posCen || cen };
  }
  function pickPosition(axis, v) {
    const cfg = ui.startCfg;
    const def = shownPositions(Object.assign({}, cfg, { [axis]: '' }))[axis === 'posLr' ? 'lr' : 'cen'];
    if (cfg.preset === 'random') { cfg[axis] = cfg[axis] === v ? '' : v; return; } // a second tap leaves it to chance
    cfg[axis] = v === def ? '' : v; // choosing the scenario's own stance keeps its exact position
  }
  function syncPartyDefaults() {
    if (ui.startCfg.nameEdited) return;
    const pd = previewScenario(ui.startCfg).playerDefaults;
    Object.assign(ui.startCfg, { name: pd.name, short: pd.short, color: pd.color });
    applyAccent(ui.startCfg.color);
  }

  // ── Turno ───────────────────────────────────────────────────
  function nextTurn() {
    if (st.gameOver) { showGameOver(); return; }
    if (st.pendingDilemma) { showDilemma(); return; }
    if (st.pendingCampaign) { showCampaign(); return; }
    const btn = $('#btn-next');
    btn.disabled = true;
    const rep = E.step(st, S);
    window.Social.update(st, S, M, rep);
    ui.draft = null;
    save();
    render();
    btn.disabled = !!st.gameOver;
    rep.situations.forEach((s) => {
      const sit = M.situationById[s.id];
      if (sit.bad && s.on) toast(`${L('Comienza', 'Begins')}: <b>${esc(sit.name)}</b>`, 'bad');
      if (!sit.bad && !s.on) toast(`${L('Se acaba', 'Ends')}: <b>${esc(sit.name)}</b>`, 'bad');
    });
    (rep.unlocked || []).forEach((id) => toast(`${L('Nueva opción', 'New option')}: <b>${esc(M.policyById[id].name)}</b>`));
    const wins = (rep.achievements || []).filter((a) => a.kind !== 'win');
    if (wins.length) herald(wins);
    const q = [];
    rep.events.forEach((e) => q.push(() => (e.dilemma ? showDilemma() : showEvent(e.id))));
    if (rep.election) q.push(() => showElection(rep.election));
    if (rep.campaign && !rep.election) q.push(() => showCampaign());
    if (rep.election && st.pendingCampaign) q.push(() => showCampaign());
    if (st.gameOver) q.push(() => showGameOver());
    ui.queue = q;
    nextInQueue();
  }

  // ── Eventos de la interfaz ──────────────────────────────────
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-action]');
    if (!t) return;
    switch (t.dataset.action) {
      case 'tab': ui.tab = t.dataset.tab; render(); window.scrollTo({ top: 0 }); break;
      case 'open': openDrawer(t.dataset.kind, t.dataset.id); break;
      case 'close-drawer': ui.drawer = null; ui.draft = null; renderDrawer(); if (ui.tab === 'policies') renderView(); break;
      case 'nav-back': navGo(-1); break;
      case 'nav-fwd': navGo(1); break;
      case 'map-mode': MAP.mode = t.dataset.m; renderView(); break;
      case 'social-more': ui.socialAll = true; renderView(); break;
      case 'news-all': ui.newsAll = t.dataset.v === '1'; renderView(); break;
      case 'cfg-preset': Object.assign(ui.startCfg, { preset: t.dataset.p, posLr: '', posCen: '', nameEdited: false }); syncPartyDefaults(); ui.redrawStart(); break;
      case 'cfg-pos': pickPosition(t.dataset.axis, t.dataset.v); syncPartyDefaults(); ui.redrawStart(); break;
      case 'next': nextTurn(); break;
      case 'help': showHelp(); break;
      case 'tutorial': $('.menu') && $('.menu').remove(); closeModal(); showTutorial(0); break;
      case 'tut-go': showTutorial(+t.dataset.i); break;
      case 'cat-toggle': ui.catOpen[t.dataset.c] = !catOpen(t.dataset.c); renderView(); break;
      case 'cat-all': Object.keys(S.policyCats).forEach((c) => { ui.catOpen[c] = t.dataset.v === '1'; }); renderView(); break;
      case 'goto-policy': ui.tab = 'policies'; ui.filter = ''; render(); window.scrollTo({ top: 0 }); openDrawer('policy', t.dataset.id); break;
      case 'tut-end': endTutorial(); closeModal(); break;
      case 'menu': ev.stopPropagation(); showMenu(); break;
      case 'pol-draft-on': ui.draft.active = true; if (ui.draft.v < 0.05) ui.draft.v = 0.5; renderDrawer(); break;
      case 'pol-reset': ui.draft = null; renderDrawer(); break;
      case 'pol-apply': {
        const d = ui.draft;
        const r = E.applyPolicy(st, S, d.id, d.active, d.v);
        if (!r.ok) { toast(r.reason, 'bad'); break; }
        toast(`<b>${esc(M.policyById[d.id].name)}</b> ${L('actualizada', 'updated')} · −${r.cost} ${L('de capital', 'capital')}`);
        ui.draft = null; save(); render();
        break;
      }
      case 'pol-abolish': {
        const id = ui.drawer.id;
        const r = E.applyPolicy(st, S, id, false, 0);
        if (!r.ok) { toast(r.reason, 'bad'); break; }
        toast(`<b>${esc(M.policyById[id].name)}</b> ${L('derogada', 'repealed')} · −${r.cost} ${L('de capital', 'capital')}`);
        ui.draft = null; save(); render();
        break;
      }
      case 'dilemma': E.resolveDilemma(st, S, +t.dataset.i); save(); render(); closeModal(); break;
      case 'camp-promise': { const c = ui.camp; const id = t.dataset.id; c.promises = c.promises.includes(id) ? c.promises.filter((x) => x !== id) : c.promises.concat(id).slice(0, 3); showCampaign(); break; }
      case 'camp-launch': E.launchCampaign(st, S, ui.camp); ui.camp = null; save(); render(); toast(L('Arranca la campaña', 'The campaign begins')); closeModal(); break;
      case 'close-modal': closeModal(); break;
      case 'modal-bg': if (ev.target === t) closeModal(); break;
      case 'snap': {
        const r = E.callSnapElection(st, S);
        if (!r.ok) toast(r.reason, 'bad'); else { toast(L('Cortes disueltas. Elecciones el próximo trimestre.', 'Parliament dissolved. Election next quarter.')); save(); render(); showCampaign(); }
        break;
      }
      case 'continue': loadGame(store.get()); break;
      case 'start': startGame(ui.startCfg); break;
      case 'cfg-color': ui.startCfg.color = t.dataset.c; applyAccent(t.dataset.c); ui.redrawStart(); break;
      case 'cfg-diff': ui.startCfg.difficulty = t.dataset.d; ui.redrawStart(); break;
      case 'new-game': store.clear(); ui.queue = []; showStart(); break;
      case 'lang': if (t.dataset.l !== LANG) { if (st && !$('#app').hidden) save(); window.I18N.set(t.dataset.l); } break;
      case 'new-game-confirm': $('.menu') && $('.menu').remove(); if (confirm(L('¿Abandonar este gobierno y empezar una partida nueva?', 'Leave this government and start a new game?'))) { store.clear(); ui.drawer = null; showStart(); } break;
      case 'theme': {
        const r = document.documentElement;
        const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
        r.dataset.theme = dark ? 'light' : 'dark';
        try { localStorage.setItem('moncloa-theme', r.dataset.theme); } catch (e) { /* nada */ }
        $('.menu') && $('.menu').remove();
        break;
      }
      case 'export': {
        const blob = new Blob([JSON.stringify(E.serialise(st))], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = `moncloa-${st.year}-T${st.quarter}.json`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        $('.menu') && $('.menu').remove();
        break;
      }
      case 'import': {
        $('.menu') && $('.menu').remove();
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'application/json';
        inp.onchange = () => {
          const f = inp.files[0]; if (!f) return;
          f.text().then((txt) => { try { const data = JSON.parse(txt); if (data.version !== 3) throw new Error('old'); loadGame(data); save(); toast(L('Partida cargada', 'Game loaded')); } catch (e) { toast(L('Ese archivo no es una partida válida', 'That file is not a valid saved game'), 'bad'); } });
        };
        inp.click();
        break;
      }
      default: break;
    }
  });

  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.cfg) { ui.startCfg[t.dataset.cfg] = t.value; if (t.dataset.cfg !== 'leader') ui.startCfg.nameEdited = true; return; }
    if (t.dataset.input === 'filter') {
      ui.filter = t.value;
      const pos = t.selectionStart;
      renderView();
      const n = $('.search'); n.focus(); n.setSelectionRange(pos, pos);
      return;
    }
    if (t.dataset.input === 'policy-v' && ui.draft) {
      ui.draft.v = +t.value / 100;
      $('#pol-live').innerHTML = policyLive(ui.draft.id);
      $('#pol-commit').innerHTML = commitments(ui.draft.id);
      $('#pol-actions').innerHTML = policyActions(ui.draft.id);
      $('#pol-effects').innerHTML = policyEffects(ui.draft.id);
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if ($('#modal-root .modal-wrap[data-action="modal-bg"]')) closeModal();
      else if (ui.drawer) { ui.drawer = null; ui.draft = null; renderDrawer(); if (ui.tab === 'policies') renderView(); }
    }
  });

  // ── Visitas ─────────────────────────────────────────────────
  // Un aviso por cada carga de la página, con la etiqueta de campaña del enlace
  // (utm_content, si no utm_campaign, si no utm_source). Lo cuenta el contador
  // de Regalito Games: un día, un evento, una etiqueta y un número. Nada se
  // guarda en el dispositivo del jugador ni se sabe quién es. Solo en la web
  // publicada, para que las pruebas en local no cuenten.
  function countVisit() {
    if (location.hostname !== 'elecciones.regalitogames.com') return;
    try {
      const q = new URLSearchParams(location.search);
      const tag = (q.get('utm_content') || q.get('utm_campaign') || q.get('utm_source') || '').slice(0, 40) || null;
      const body = JSON.stringify({ event: 'moncloa', tag });
      const url = 'https://regalitogames.com/api/tick';
      if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
      else fetch(url, { method: 'POST', body, mode: 'no-cors', keepalive: true }).catch(() => {});
    } catch (e) { /* una cifra nunca debe romper el juego */ }
  }

  // ── Textos fijos de index.html, en el idioma activo ─────────
  function localizeStatic() {
    document.title = L('La Moncloa · Simulador político de España', 'La Moncloa · A political simulator of Spain');
    const md = document.querySelector('meta[name="description"]');
    if (md && EN) md.setAttribute('content', 'Govern Spain: set the policies, balance the books, keep your voters and partners happy and survive the elections. Free, in your browser.');
    const help = $('[data-action="help"]'), menu = $('[data-action="menu"]');
    if (help) { help.title = L('Cómo se juega', 'How to play'); help.setAttribute('aria-label', help.title); }
    if (menu) { menu.title = L('Menú', 'Menu'); menu.setAttribute('aria-label', menu.title); }
    $('#btn-next').innerHTML = `${L('Siguiente', 'Next')}<span class="hide-sm">&nbsp;${L('trimestre', 'quarter')}</span> <span aria-hidden="true">→</span>`;
  }

  // ── Arranque ────────────────────────────────────────────────
  localizeStatic();
  countVisit();
  try { const th = localStorage.getItem('moncloa-theme'); if (th) document.documentElement.dataset.theme = th; } catch (e) { /* nada */ }
  const saved = store.get();
  if (saved && saved.version === 3 && !saved.gameOver && saved.scenario === S.id && new URLSearchParams(location.search).has('continue')) loadGame(saved);
  else showStart();
})();
