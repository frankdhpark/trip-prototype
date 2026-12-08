import { TRIP, PRESETS, STR, ICON, RULES, LEVELS, RATE, CATS, ITEMS, HOSPITALS, DOWNTIME, PRODUCTS } from './data.js';

// ---------- 상태 (localStorage: 고객 화면과 운영 화면이 같은 값을 읽습니다) ----------
const KEY = 'mvtrip.v1';
const DEFAULTS = { lang: 'id', preset: 'd6', verified: false, overrides: {}, requests: [], cart: {}, halal: false, delay: 0, leads: {}, subs: [] };
let S = load();
function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
window.addEventListener('storage', (e) => { if (e.key === KEY) { S = load(); render(); } });

// ---------- 도우미 ----------
const t = (k) => STR[S.lang][k] ?? k;
const L = (o) => (typeof o === 'string' ? o : o?.[S.lang] ?? '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const H = 3600e3;
const P = (s) => new Date(s + ':00Z'); // KST 벽시계 시각을 UTC 필드에 담아 계산합니다
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const hm = (d) => `${pad(d.getUTCHours())}.${pad(d.getUTCMinutes())}`;
const kst = (ev) => P(ev.at);
const wib = (ev) => new Date(P(ev.at) - 2 * H);
const local = (ev) => (ev.tz === 'WIB' ? wib(ev) : kst(ev));
const DAYS = { id: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], ko: ['일', '월', '화', '수', '목', '금', '토'] };
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function dateLabel(d) {
  const w = DAYS[S.lang].at(d.getUTCDay());
  return S.lang === 'ko' ? `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${w})` : `${w}, ${d.getUTCDate()} ${MONTHS_ID.at(d.getUTCMonth())}`;
}
const now = () => P(PRESETS.find((p) => p.id === S.preset).at);
const CART_CHIP = { saved: 'draft', requested: 'pending', payable: 'pay', paid: 'confirmed' };
const cartEvents = () => Object.entries(S.cart).filter(([, c]) => CART_CHIP[c.status]).map(([id, c]) => {
  const it = ITEMS.find((i) => i.id === id);
  return { id: 'x-' + id, type: 'reco', at: it.at, status: CART_CHIP[c.status], title: it.name, place: it.place, href: '#/item/' + id };
});
const LEAD_CHIP = { requested: 'pending', quoted: 'pay', booked: 'confirmed' };
const products = () => [...PRODUCTS, ...S.subs.map((x, i) => ({ ...x, id: 'c' + i, same: false, home: false, hospitalName: x.hospital, name: { id: x.nameId, ko: x.nameKo }, desc: { id: '', ko: '' } })).filter((x) => x.status === 'approved')];
const hospitalOf = (p) => (p.hospitalName ? esc(p.hospitalName) : L(HOSPITALS[p.hospital]));
const leadEvents = () => Object.entries(S.leads).filter(([, l]) => LEAD_CHIP[l.status]).map(([id, l]) => {
  const p = products().find((x) => x.id === id);
  return { id: 'l-' + id, type: 'clinic', at: l.at || l.date + 'T00:00', timeTbd: !l.at, status: LEAD_CHIP[l.status], title: p.name, place: p.hospitalName || HOSPITALS[p.hospital], href: '#/care/' + id };
});
const events = () => [...TRIP.events.map((e) => ({ ...e, ...(S.overrides[e.id] || {}) })), ...cartEvents(), ...leadEvents()].sort((a, b) => P(a.at) - P(b.at));
const getEvent = (id) => events().find((e) => e.id === id);
const isPast = (ev) => !ev.timeTbd && P(ev.at) < now();

// 한 일정의 시각을 두 시간대로 보여 줍니다. 앞이 일정이 일어나는 곳의 시간입니다.
function times(ev) {
  if (ev.timeTbd) return { main: t('tbd'), sub: '' };
  const k = `${hm(kst(ev))} ${t('kst')}`, w = `${hm(wib(ev))} ${t('wib')}`;
  return ev.tz === 'WIB' ? { main: w, sub: k } : { main: k, sub: w };
}
const chip = (st) => `<span class="chip ${st}">${t(st)}</span>`;

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2600);
}

// ---------- 고객 화면 ----------
function viewEntry() {
  return `<div class="wa">
    <div class="wa-head"><div class="wa-ava">mv</div><div><b>${t('waHeader')}</b><small>Prototipe</small></div></div>
    <div class="wa-body">
      <div class="bubble">
        <p>${t('waMsg')}</p>
        <a class="btn primary" href="#/home">${t('waOpen')}</a>
        <small>${t('waNote')}</small>
      </div>
      <p class="unofficial">${t('unofficial')}</p>
    </div>
  </div>`;
}

function tripStatus() {
  const n = now(), s = P(TRIP.start), e = P(TRIP.end);
  const day = (a, b) => Math.round((Date.parse(iso(a)) - Date.parse(iso(b))) / (24 * H));
  if (n < s) return `${day(s, n)}${S.lang === 'ko' ? '' : ' '}${t('dMinus')}`;
  if (n > e) return t('tripDone');
  return `${t('dDay')}${day(n, s) + 1}${t('dOf')}`;
}

function nextCard(ev) {
  if (!ev) return '';
  const tm = times(ev);
  return `<section class="card next ${ev.status}">
    <div class="row between"><span class="eyebrow">${t('next')}</span>${chip(ev.status)}</div>
    <h2>${ICON[ev.type]} ${esc(L(ev.title))}</h2>
    <p class="big">${dateLabel(local(ev))} · ${tm.main}</p>
    ${tm.sub ? `<p class="muted">${tm.sub}</p>` : ''}
    <dl>
      <dt>${t('where')}</dt><dd>${esc(L(ev.place))}</dd>
      ${ev.who ? `<dt>${t('who')}</dt><dd>${esc(L(ev.who))}</dd>` : ''}
    </dl>
    ${ev.pendingNote ? `<p class="note pending">${esc(L(ev.pendingNote))}</p>` : ''}
    <a class="btn primary" href="${ev.href || '#/event/' + ev.id}">${t('seeDetail')}</a>
  </section>`;
}

function viewHome() {
  const evs = events();
  const next = evs.find((e) => !isPast(e) && (e.type !== 'reco' || e.status === 'confirmed'));
  const todo = TRIP.checklist[S.preset] || [];
  return `<header class="top">
      <p class="muted">${t('hello')}, ${esc(TRIP.customer.name)}</p>
      <h1>${t('tripTo')} ${esc(L(TRIP.city))}</h1>
      <p class="pill">${tripStatus()}</p>
    </header>
    ${nextCard(next)}
    <section class="card">
      <span class="eyebrow">${t('today')}</span>
      <ul class="todo">${todo.map((x) => `<li>${esc(L(x))}</li>`).join('')}</ul>
    </section>
    ${recoHomeCard()}
    ${careHomeCard()}
    <a class="btn ghost" href="#/timeline">${t('timeline')} →</a>
    <button class="btn wa-btn" data-action="wa">${t('help')}</button>`;
}

function viewTimeline() {
  const groups = new Map();
  for (const ev of events()) {
    const k = iso(local(ev));
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(ev);
  }
  const rows = [...groups.entries()].map(([k, list]) => `
    <div class="day">
      <h3>${dateLabel(P(k + 'T00:00'))}</h3>
      ${list.map((ev) => {
        return `<a class="item ${isPast(ev) ? 'past' : ''}" href="${ev.href || '#/event/' + ev.id}">
          <div class="time"><b>${ev.timeTbd ? '--.--' : hm(local(ev))}</b><small>${ev.timeTbd ? t('tbd') : ev.tz === 'WIB' ? 'WIB' : 'KST'}</small></div>
          <div class="what"><b>${ICON[ev.type]} ${esc(L(ev.title))}</b><small>${esc(L(ev.place))}</small></div>
          ${isPast(ev) ? `<span class="chip done">${t('past')}</span>` : chip(ev.status)}
        </a>`;
      }).join('')}
    </div>`).join('');
  return `<header class="bar"><a href="#/home" class="backlink">← ${t('home')}</a><h1>${t('timeline')}</h1></header>
    <details class="legend"><summary>${t('legend')}</summary>
      <p>${chip('confirmed')} ${t('lConfirmed')}</p><p>${chip('pending')} ${t('lPending')}</p><p>${chip('changed')} ${t('lChanged')}</p>
    </details>
    ${rows}`;
}

function viewEvent(id) {
  const ev = getEvent(id);
  if (!ev) return viewHome();
  const tm = times(ev);
  const prev = ev.prevAt ? { ...ev, at: ev.prevAt } : null;
  const flightVerb = ev.id === 'p3' ? t('departs') : t('lands');
  return `<header class="bar"><a href="#/timeline" class="backlink">← ${t('timeline')}</a></header>
    <section class="card detail ${ev.status}">
      <div class="row between"><h1>${ICON[ev.type]} ${esc(L(ev.title))}</h1>${chip(ev.status)}</div>
      ${ev.pendingNote ? `<p class="note pending">${esc(L(ev.pendingNote))}</p>` : ''}
      ${ev.status === 'changed' ? `<p class="note changed">${prev ? `${t('was')}: ${dateLabel(local(prev))} · ${times(prev).main}. ` : ''}${esc(L(ev.changeNote))}</p>` : ''}
      <dl>
        <dt>${t('when')}</dt><dd><b>${dateLabel(local(ev))} · ${tm.main}</b>${tm.sub ? `<br><span class="muted">${tm.sub}</span>` : ''}</dd>
        <dt>${t('where')}</dt><dd>${esc(L(ev.place))}</dd>
        ${ev.who ? `<dt>${t('who')}</dt><dd>${esc(L(ev.who))}</dd>` : ''}
        ${ev.flightNo ? `<dt>${t('flight')}</dt><dd>${esc(ev.flightNo)}${ev.flightAt ? ` · ${flightVerb} ${hm(P(ev.flightAt))} ${t('kst')}` : ''}</dd>` : ''}
        ${ev.vehicle ? `<dt>${t('vehicle')}</dt><dd>${esc(L(ev.vehicle))}</dd>` : ''}
        ${ev.sensitive ? `<dt>${t('procedure')}</dt><dd>${S.verified ? esc(L(TRIP.procedure)) : `•••••• <button class="link" data-action="verify">${t('show')}</button>`}</dd>` : ''}
      </dl>
      ${ev.note ? `<p class="note">${esc(L(ev.note))}</p>` : ''}
    </section>
    ${ev.type === 'pickup' ? `<button class="btn wa-btn" data-action="wa">${t('contact')}</button>` : ''}
    ${ev.changeable && !isPast(ev) ? `<a class="btn ghost" href="#/change/${ev.id}">${t('askChange')}</a>` : ''}`;
}

function viewChange(id) {
  const ev = getEvent(id);
  if (!ev?.changeable) return viewHome();
  const kinds = { flight: t('kFlight'), time: t('kTime'), companion: t('kCompanion') };
  const kind = viewChange.kind && ev.changeable.includes(viewChange.kind) ? viewChange.kind : ev.changeable[0];
  const fields = {
    flight: `<label>${t('fFlightNo')}<input name="flightNo" required placeholder="XX 000"></label>
             <label>${t('fFlightAt')}<input name="newAt" type="datetime-local" required value="${ev.flightAt || ev.at}"></label>`,
    time: `<label>${t('fTime')}<input name="newAt" type="datetime-local" required value="${ev.at}"></label>`,
    companion: `<label>${t('fCompanions')}<input name="companions" type="number" min="0" max="6" required value="${TRIP.customer.companions}"></label>`,
  };
  return `<header class="bar"><a href="#/event/${ev.id}" class="backlink">← ${t('back')}</a><h1>${t('changeTitle')}</h1></header>
    <form class="card form" data-form="change" data-event="${ev.id}">
      <p class="muted">${t('changeFor')}: <b>${esc(L(ev.title))}</b> · ${dateLabel(local(ev))} ${times(ev).main}</p>
      <div class="radios">${ev.changeable.map((k) => `<label class="radio"><input type="radio" name="kind" value="${k}" ${k === kind ? 'checked' : ''}> ${kinds[k]}</label>`).join('')}</div>
      ${fields[kind]}
      <label>${t('fNote')}<textarea name="note" rows="2"></textarea></label>
      <p class="muted small">${t('changeHint')}</p>
      <button class="btn primary" type="submit">${t('send')}</button>
    </form>`;
}

function submitChange(form) {
  const fd = Object.fromEntries(new FormData(form));
  const ev = getEvent(form.dataset.event);
  if ((fd.kind !== 'companion' && !fd.newAt) || (fd.kind === 'flight' && !fd.flightNo?.trim())) return toast(t('need'));
  S.requests.push({
    id: 'r' + S.requests.length + '-' + ev.id, eventId: ev.id, kind: fd.kind, status: 'open',
    flightNo: fd.flightNo?.trim() || '', newAt: fd.newAt || '', companions: fd.companions || '', note: fd.note?.trim() || '',
    prevOverride: S.overrides[ev.id] || null,
  });
  S.overrides[ev.id] = { ...(S.overrides[ev.id] || {}), status: 'pending', pendingNote: { id: STR.id.reqPending, ko: STR.ko.reqPending } };
  save();
  location.hash = '#/event/' + ev.id;
  toast(t('sent'));
}

// ---------- 운영팀 화면 (한국어) ----------
function viewOps() {
  const kindKo = { flight: '항공편 변경', time: '시간 조정', companion: '동행 인원 변경' };
  const open = S.requests.filter((r) => r.status === 'open');
  const closed = S.requests.filter((r) => r.status !== 'open');
  const card = (r) => {
    const base = TRIP.events.find((e) => e.id === r.eventId);
    const cur = getEvent(r.eventId);
    const body = `<p><b>${esc(TRIP.customer.name)}</b> · ${esc(base.title.ko)} · 현재 ${esc(base.at.replace('T', ' '))} KST</p>
      <p>요청: <b>${kindKo[r.kind]}</b>${r.flightNo ? ` · 새 항공편 ${esc(r.flightNo)}` : ''}${r.newAt ? ` · ${r.kind === 'flight' ? '새 도착/출발' : '희망'} ${esc(r.newAt.replace('T', ' '))} KST` : ''}${r.companions !== '' && r.kind === 'companion' ? ` · 동행 ${esc(r.companions)}명` : ''}</p>
      ${r.note ? `<p class="muted">메모: ${esc(r.note)}</p>` : ''}`;
    if (r.status !== 'open') {
      return `<div class="ops-card">${body}<p class="chip ${r.status === 'approved' ? 'confirmed' : 'done'}">${r.status === 'approved' ? '반영 완료' : '현 일정 유지'}</p>
        <pre class="wa-prev">${esc(r.message || '')}</pre></div>`;
    }
    return `<form class="ops-card" data-form="ops" data-req="${r.id}">${body}
      <label>확정할 픽업 시각 (KST)<input type="datetime-local" name="at" value="${cur.at}" required></label>
      <label>고객에게 보낼 한 줄 (인도네시아어)<input name="memo" placeholder="예: Jemputan disesuaikan dengan penerbangan baru."></label>
      <div class="row"><button class="btn primary" name="act" value="approve">변경 반영</button><button class="btn ghost" name="act" value="keep">현 일정 유지</button></div>
    </form>`;
  };
  return `<div class="ops">
    <h1>변경 요청 처리</h1>
    <p class="muted">고객 화면에서 들어온 변경 요청입니다. 처리하면 고객 화면의 상태와 시각이 바로 바뀝니다. 고객 화면을 다른 탭에 열어 두고 확인하세요.</p>
    <h2>대기 ${open.length}건</h2>
    ${open.map(card).join('') || '<p class="muted">대기 중인 요청이 없습니다. 고객 화면의 픽업 상세에서 변경 요청을 보내 보세요.</p>'}
    <h2>처리 완료 ${closed.length}건</h2>
    ${closed.map(card).join('') || '<p class="muted">아직 없습니다.</p>'}
    ${opsBookings()}
    ${opsLeads()}
    <p><a href="#/home">← 고객 화면으로</a></p>
  </div>`;
}

function submitOps(form, act) {
  const r = S.requests.find((x) => x.id === form.dataset.req);
  const fd = Object.fromEntries(new FormData(form));
  const base = TRIP.events.find((e) => e.id === r.eventId);
  const memo = fd.memo?.trim();
  if (act === 'approve') {
    const changed = fd.at !== base.at;
    S.overrides[r.eventId] = {
      at: fd.at, prevAt: changed ? base.at : undefined, status: changed ? 'changed' : 'confirmed', pendingNote: undefined,
      changeNote: { id: memo || 'Disesuaikan sesuai permintaan Anda.', ko: memo || '요청에 맞춰 조정했습니다.' },
      ...(r.flightNo ? { flightNo: r.flightNo, flightAt: r.newAt } : {}),
    };
    r.status = 'approved';
    r.message = `[WhatsApp 발송 미리보기]\nHalo ${TRIP.customer.name}, ${base.title.id.toLowerCase()} Anda sekarang pukul ${fd.at.slice(11).replace(':', '.')} waktu Korea (${fd.at.slice(8, 10)}/${fd.at.slice(5, 7)}). ${memo || ''}`.trim();
  } else {
    if (r.prevOverride) S.overrides[r.eventId] = r.prevOverride; else delete S.overrides[r.eventId];
    r.status = 'kept';
    r.message = `[WhatsApp 발송 미리보기]\nHalo ${TRIP.customer.name}, jadwal ${base.title.id.toLowerCase()} tetap seperti semula. ${memo || ''}`.trim();
  }
  save(); render();
}

// ---------- 프로토타입 2: 방한 일정 맞춤 추천, 예약, 결제 ----------
const DAY = 24 * H;
const surgeryAt = () => P(getEvent('s1').at);
// 수술 후 경과 일수. 운영팀이 회복 지연을 입력하면 그만큼 늦춰 계산합니다.
const dayAfter = (d) => Math.floor((Date.parse(iso(d)) - Date.parse(iso(surgeryAt()))) / DAY) - S.delay;
const allowedLevel = (d) => { const n = dayAfter(d); return n < 0 ? 3 : RULES.find((r) => n >= r.from && n <= r.to)?.level ?? 0; };
const isLocked = (it) => it.level != null && it.level > allowedLevel(P(it.at));
const krw = (n) => '₩' + Number(n).toLocaleString('id-ID');
const idr = (n) => 'Rp ' + (Math.round((n * RATE) / 1000) * 1000).toLocaleString('id-ID');
const dayText = (d) => t('dayAfter').replace('{d}', dayAfter(d));

function catState(id) {
  const n = now();
  if (id === 'hotel') return n < P(TRIP.start) ? { open: true } : { open: false, closed: true };
  const opens = id === 'trip' ? surgeryAt() : new Date(P(TRIP.end) - 3 * DAY);
  return n >= opens ? { open: true } : { open: false, opens };
}
const catItems = (id) => ITEMS.filter((i) => i.cat === id && (!S.halal || i.halal)).sort((a, b) => isLocked(a) - isLocked(b));
const itemChip = (id) => { const c = S.cart[id]; return c ? `<span class="chip ${CART_CHIP[c.status] || 'done'}">${CART_CHIP[c.status] ? t(CART_CHIP[c.status]) : S.lang === 'ko' ? '불가' : 'Tidak tersedia'}</span>` : ''; };

function recoHomeCard() {
  const payable = Object.entries(S.cart).find(([, c]) => c.status === 'payable');
  return `${payable ? `<a class="banner" href="#/pay/${payable[0]}">${t('payBanner')} →</a>` : ''}
  <section class="card">
    <span class="eyebrow">${t('recoTitle')}</span>
    ${CATS.map((c) => {
      const st = catState(c.id);
      const right = st.open ? `${catItems(c.id).filter((i) => !isLocked(i)).length} ${t('options')} →` : st.closed ? t('closed') : `${t('opensOn')} ${dateLabel(st.opens)}`;
      const inner = `<span class="ic">${c.icon}</span><span class="what"><b>${L(c.title)}</b><small>${L(c.sub)}</small></span><span class="right ${st.open ? 'on' : ''}">${right}</span>`;
      return st.open ? `<a class="cat" href="#/reco/${c.id}">${inner}</a>` : `<div class="cat off">${inner}</div>`;
    }).join('')}
  </section>`;
}

function viewReco(id) {
  const c = CATS.find((x) => x.id === id);
  if (!c || !catState(id).open) return viewHome();
  const list = catItems(id);
  const head = id === 'trip'
    ? `<p class="note">${dayText(now())}${allowedLevel(now()) ? ` · ${L(LEVELS[allowedLevel(now())])}` : ''}. ${t('ruleNote')}</p>${allowedLevel(now()) === 0 ? `<p class="note pending">${t('restNote')}</p>` : ''}`
    : '';
  return `<header class="bar"><a href="#/home" class="backlink">← ${t('home')}</a><h1>${c.icon} ${L(c.title)}</h1><p class="muted">${L(c.sub)}</p></header>
    ${head}
    <label class="toggle"><input type="checkbox" data-action="halal" ${S.halal ? 'checked' : ''}> ${t('halalOnly')}</label>
    ${list.map((it) => {
      const lock = isLocked(it);
      return `<a class="card reco ${lock ? 'locked' : ''}" href="#/item/${it.id}">
        <div class="row between"><h2>${esc(L(it.name))}</h2>${itemChip(it.id)}</div>
        <p class="muted">${esc(L(it.place))}${it.cat === 'trip' ? ` · ${dateLabel(P(it.at))}` : ''}</p>
        ${lock ? `<p class="note pending">${t('lockedNote')}</p>` : `<p class="why"><b>${t('why')}</b> ${esc(L(it.reason))}</p>`}
        <p class="price"><b>${krw(it.price)}</b> <span class="muted">${t('approx')} ${idr(it.price)} · ${esc(L(it.unit))}</span></p>
      </a>`;
    }).join('')}
    <p class="muted small">${t('rateNote')}</p>`;
}

function viewItem(id) {
  const it = ITEMS.find((i) => i.id === id);
  if (!it) return viewHome();
  const c = S.cart[id], st = c?.status, lock = isLocked(it), amount = c?.amount ?? it.price;
  const actions = {
    undefined: lock ? `<button class="btn wa-btn" data-action="wa">${t('askConcierge')}</button>` : `<button class="btn primary" data-action="item-save" data-id="${id}">${t('addPlan')}</button>`,
    saved: `<p class="note">${t('savedNote')}</p><button class="btn primary" data-action="item-request" data-id="${id}">${t('reqBook')}</button><button class="btn ghost" data-action="item-remove" data-id="${id}">${t('remove')}</button>`,
    requested: `<p class="note pending">${t('reqNote')}</p>`,
    payable: `<p class="note">${t('payableNote')}${c?.memo ? ' ' + esc(c.memo) : ''}</p><a class="btn primary" href="#/pay/${id}">${t('payNow')} · ${krw(amount)}</a>`,
    paid: `<p class="note ok">${t('paidNote')}</p>`,
    declined: `<p class="note changed">${t('declinedNote')}${c?.memo ? ' ' + esc(c.memo) : ''}</p><button class="btn ghost" data-action="item-remove" data-id="${id}">${t('remove')}</button>`,
  }[st];
  return `<header class="bar"><a href="#/reco/${it.cat}" class="backlink">← ${t('back')}</a></header>
    <section class="card detail ${CART_CHIP[st] === 'confirmed' ? '' : st ? 'pending' : ''}">
      <div class="row between"><h1>${esc(L(it.name))}</h1>${itemChip(id)}</div>
      ${lock ? `<p class="note pending">${st ? t('recheck') : t('lockedNote')}</p>` : ''}
      <p class="why"><b>${t('why')}</b> ${esc(L(it.reason))}</p>
      <dl>
        <dt>${t('dateLbl')}</dt><dd>${dateLabel(P(it.at))}${it.cat === 'hotel' ? '' : ` · ${hm(P(it.at))} ${t('kst')}`}${it.cat === 'trip' ? `<br><span class="muted">${dayText(P(it.at))}${it.level ? ' · ' + L(LEVELS[it.level]) : ''}</span>` : ''}</dd>
        <dt>${t('where')}</dt><dd>${esc(L(it.place))}</dd>
        <dt>${t('forLbl')}</dt><dd>${esc(L(it.unit))}</dd>
        <dt>${st === 'payable' || st === 'paid' ? t('total') : t('price')}</dt><dd><b>${krw(amount)}</b><br><span class="muted">${t('approx')} ${idr(amount)}</span></dd>
      </dl>
      <ul class="todo">${it.facts.map((f) => `<li>${esc(L(f))}</li>`).join('')}</ul>
    </section>
    ${actions}`;
}

function viewPay(id) {
  const it = ITEMS.find((i) => i.id === id), c = S.cart[id];
  if (!it || c?.status !== 'payable') return viewItem(id);
  return `<header class="bar"><a href="#/item/${id}" class="backlink">← ${t('back')}</a><h1>${t('payTitle')}</h1></header>
    <section class="card">
      <h2>${esc(L(it.name))}</h2>
      <p class="muted">${dateLabel(P(it.at))} · ${esc(L(it.unit))}</p>
      <dl><dt>${t('total')}</dt><dd><span class="big">${krw(c.amount)}</span><br><span class="muted">${t('approx')} ${idr(c.amount)}</span></dd></dl>
      <p class="muted small">${t('rateNote')}</p>
      <p class="note">${t('cancelPolicy')}</p>
      <button class="btn primary" data-action="item-pay" data-id="${id}">${t('payBtn')}</button>
      <p class="muted small">${t('payDemo')}</p>
    </section>`;
}

// 운영팀 화면: 예약 요청 처리
function opsBookings() {
  const rows = Object.entries(S.cart).filter(([, c]) => c.status !== 'saved');
  const label = { requested: '확인 대기', payable: '결제 링크 발송됨', paid: '결제 완료', declined: '불가 안내' };
  const card = ([id, c]) => {
    const it = ITEMS.find((i) => i.id === id);
    const body = `<p><b>${esc(TRIP.customer.name)}</b> · ${esc(it.name.ko)} · ${esc(it.at.replace('T', ' '))} KST · ${esc(it.unit.ko)}</p>
      <p class="muted">고객 일정: 수술 후 ${dayAfter(P(it.at))}일차${isLocked(it) ? ' · <b>회복 단계상 권장하지 않는 항목</b>' : ''} · 예상 ${krw(it.price)}</p>`;
    if (c.status !== 'requested') {
      return `<div class="ops-card">${body}<p class="chip ${c.status === 'paid' ? 'confirmed' : c.status === 'payable' ? 'pay' : 'done'}">${label[c.status]}${c.amount ? ' · ' + krw(c.amount) : ''}</p>${c.message ? `<pre class="wa-prev">${esc(c.message)}</pre>` : ''}</div>`;
    }
    return `<form class="ops-card" data-form="ops-book" data-item="${id}">${body}
      <label>확정 금액 (KRW)<input type="number" name="amount" min="0" step="1000" value="${it.price}" required></label>
      <label>고객에게 보낼 한 줄 (인도네시아어)<input name="memo" placeholder="예: Sudah termasuk pajak."></label>
      <div class="row"><button class="btn primary" name="act" value="offer">결제 링크 발송</button><button class="btn ghost" name="act" value="decline">불가 안내</button></div>
    </form>`;
  };
  return `<h1>예약 요청 처리</h1>
    <p class="muted">고객이 추천 항목에서 보낸 예약 요청입니다. 가능 여부와 금액을 확인해 결제 링크를 보냅니다.</p>
    <label class="ops-card">회복 지연 (일): 고객의 회복이 예상보다 느릴 때 입력하면 나들이 추천이 다시 계산됩니다.
      <select data-action="delay">${[0, 1, 2, 3].map((n) => `<option value="${n}" ${n === S.delay ? 'selected' : ''}>${n}일</option>`).join('')}</select></label>
    <h2>요청 ${rows.length}건</h2>
    ${rows.map(card).join('') || '<p class="muted">아직 없습니다. 고객 화면의 추천에서 항목을 일정에 담고 예약 요청을 보내 보세요.</p>'}`;
}

function submitBook(form, act) {
  const id = form.dataset.item, it = ITEMS.find((i) => i.id === id);
  const fd = Object.fromEntries(new FormData(form)), memo = fd.memo?.trim() || '';
  if (act === 'offer') {
    const amount = Number(fd.amount);
    S.cart[id] = { status: 'payable', amount, memo, message: `[WhatsApp 발송 미리보기]\nHalo ${TRIP.customer.name}, ${it.name.id} tersedia. Total ₩${amount.toLocaleString('id-ID')}. Selesaikan pembayaran lewat tautan ini. ${memo}`.trim() };
  } else {
    S.cart[id] = { status: 'declined', memo, message: `[WhatsApp 발송 미리보기]\nHalo ${TRIP.customer.name}, mohon maaf, ${it.name.id} tidak tersedia. ${memo}`.trim() };
  }
  save(); render();
}

// ---------- 프로토타입 3: 파트너 병원 상품 연결 ----------
// 체류 중 가능한 날짜: 수술 후 최소 경과 일수를 넘긴 날 가운데,
// 집도 병원 상품은 경과 확인으로 병원에 가는 날, 다른 병원 상품은 병원 일정이 없는 날입니다.
function slots(p) {
  const out = [], first = Date.parse(iso(surgeryAt())) + DAY, last = Date.parse(iso(P(TRIP.end)));
  for (let ms = first; ms < last; ms += DAY) {
    const d = new Date(ms);
    if (dayAfter(d) < p.minDays) continue;
    const clinicDay = TRIP.events.some((e) => e.type === 'clinic' && iso(P(e.at)) === iso(d));
    if (p.same ? clinicDay : !clinicDay) out.push(iso(d));
  }
  return out;
}
const range = (p) => `${krw(p.min)} – ${krw(p.max)}`;
const leadChip = (id) => { const l = S.leads[id]; if (!l) return ''; return l.status === 'quoted' ? `<span class="chip pay">${t('quoteChip')}</span>` : l.status === 'declined' ? `<span class="chip done">${S.lang === 'ko' ? '불가' : 'Tidak tersedia'}</span>` : chip(LEAD_CHIP[l.status]); };
const availLine = (p) => {
  const ds = slots(p);
  if (ds.length) return `<p class="avail ok"><b>${t('canOn')}</b> ${ds.map((d) => dateLabel(P(d + 'T00:00'))).join(' · ')}</p>`;
  return `<p class="avail no">${t('noDate')} ${p.home ? t('atHome') : t('nextVisit')}</p>`;
};

function careHomeCard() {
  if (now() > P(TRIP.end)) return '';
  const quoted = Object.entries(S.leads).find(([, l]) => l.status === 'quoted');
  const n = products().filter((p) => slots(p).length).length;
  return `${quoted ? `<a class="banner" href="#/care/${quoted[0]}">${t('quoteTitle')} →</a>` : ''}
  <section class="card"><span class="eyebrow">${t('careTitle')}</span>
    <a class="cat" href="#/care"><span class="ic">✨</span><span class="what"><b>${t('careSub')}</b></span><span class="right on">${n} ${t('options')} →</span></a>
  </section>`;
}

function viewCare() {
  const list = products().sort((a, b) => !slots(a).length - !slots(b).length);
  return `<header class="bar"><a href="#/home" class="backlink">← ${t('home')}</a><h1>${t('careTitle')}</h1></header>
    <p class="note">${t('careNote')}</p>
    ${list.map((p) => `<a class="card reco ${slots(p).length ? '' : 'locked'}" href="#/care/${p.id}">
      <div class="row between"><h2>${esc(L(p.name))}</h2>${leadChip(p.id)}</div>
      <p class="muted">${hospitalOf(p)}</p>
      <p class="muted">${p.minutes} ${t('minutesLbl')} · ${L(DOWNTIME[p.down])}</p>
      ${availLine(p)}
      <p class="price"><b>${range(p)}</b></p>
    </a>`).join('')}
    <p class="muted small">${t('exampleRule')} ${t('rateNote')}</p>`;
}

function viewCareItem(id) {
  const p = products().find((x) => x.id === id);
  if (!p) return viewCare();
  const l = S.leads[id], ds = slots(p);
  let action;
  if (!l) {
    action = ds.length
      ? `<form class="card form" data-form="care" data-id="${id}"><b>${t('pickDate')}</b>
          <div class="radios">${ds.map((d, i) => `<label class="radio"><input type="radio" name="date" value="${d}" ${i ? '' : 'checked'}> ${dateLabel(P(d + 'T00:00'))} · ${dayText(P(d + 'T00:00'))}</label>`).join('')}</div>
          <p class="muted small">${t('priceAfter')}${p.same ? '' : ' ' + t('leadCross')}</p>
          <button class="btn primary" type="submit">${t('askConsult')}</button></form>`
      : `<button class="btn wa-btn" data-action="wa">${p.home ? t('askHome') : t('askConcierge')}</button>`;
  } else if (l.status === 'requested') {
    action = `<p class="note pending">${t('leadPending')}${p.same ? '' : ' ' + t('leadCross')}</p><button class="btn ghost" data-action="lead-remove" data-id="${id}">${t('cancel')}</button>`;
  } else if (l.status === 'quoted') {
    action = `<section class="card"><span class="eyebrow">${t('quoteTitle')}</span>
        <dl><dt>${t('when')}</dt><dd><b>${dateLabel(P(l.at))} · ${hm(P(l.at))} ${t('kst')}</b></dd>
        <dt>${t('total')}</dt><dd><b>${krw(l.amount)}</b><br><span class="muted">${t('approx')} ${idr(l.amount)}</span></dd>
        <dt>${t('deposit')}</dt><dd><b>${krw(l.deposit)}</b></dd></dl>
        ${l.memo ? `<p class="note">${esc(l.memo)}</p>` : ''}
        <p class="note">${t('cancelPolicy')}</p>
        <button class="btn primary" data-action="lead-pay" data-id="${id}">${t('acceptPay')}</button>
        <button class="btn ghost" data-action="lead-remove" data-id="${id}">${t('cancel')}</button>
        <p class="muted small">${t('payDemo')}</p></section>`;
  } else if (l.status === 'booked') {
    action = `<p class="note ok">${t('booked')} ${dateLabel(P(l.at))} · ${hm(P(l.at))} ${t('kst')}</p>`;
  } else {
    action = `<p class="note changed">${t('leadDeclined')}${l.memo ? ' ' + esc(l.memo) : ''}${p.home ? ' ' + t('atHome') : ''}</p><button class="btn ghost" data-action="lead-remove" data-id="${id}">${t('back')}</button>`;
  }
  return `<header class="bar"><a href="#/care" class="backlink">← ${t('careTitle')}</a></header>
    <section class="card detail ${l?.status === 'booked' || !l ? '' : 'pending'}">
      <div class="row between"><h1>${esc(L(p.name))}</h1>${leadChip(id)}</div>
      ${L(p.desc) ? `<p>${esc(L(p.desc))}</p>` : ''}
      <dl><dt>${t('hospitalLbl')}</dt><dd>${hospitalOf(p)}</dd>
      <dt>${t('durationLbl')}</dt><dd>${p.minutes} ${t('minutesLbl')} · ${L(DOWNTIME[p.down])}</dd>
      <dt>${t('priceRange')}</dt><dd><b>${range(p)}</b></dd></dl>
      ${l ? '' : availLine(p)}
    </section>
    ${action}`;
}

// 운영팀 화면: 상담 요청 처리와 병원 상품 검수
function opsLeads() {
  const label = { requested: '병원 확인 대기', quoted: '견적 발송됨', booked: '예약금 결제 완료', declined: '불가 안내' };
  const card = ([id, l]) => {
    const p = products().find((x) => x.id === id);
    const hosp = p.hospitalName ? esc(p.hospitalName) : HOSPITALS[p.hospital].ko;
    const body = `<p><b>${esc(TRIP.customer.name)}</b> · ${esc(p.name.ko)} · ${hosp}</p>
      <p class="muted">희망일 ${esc(l.date)} (수술 후 ${dayAfter(P(l.date + 'T00:00'))}일차) · 고객 수술: ${TRIP.procedure.ko} · 가격 범위 ${range(p)}</p>`;
    if (l.status !== 'requested') return `<div class="ops-card">${body}<p class="chip ${LEAD_CHIP[l.status] || 'done'}">${label[l.status]}${l.amount ? ' · ' + krw(l.amount) : ''}</p>${l.message ? `<pre class="wa-prev">${esc(l.message)}</pre>` : ''}</div>`;
    return `<form class="ops-card" data-form="ops-lead" data-id="${id}">${body}
      ${p.same ? '' : `<label class="check"><input type="checkbox" name="cross" required> 집도 병원에 병행 가능 여부를 확인했습니다 (다른 병원 상품은 확인 전에 견적을 보낼 수 없습니다)</label>`}
      <label>확정 일시 (KST)<input type="datetime-local" name="at" value="${l.date}T14:00" required></label>
      <label>견적 금액 (KRW)<input type="number" name="amount" min="0" step="1000" value="${p.min}" required></label>
      <label>예약금 (KRW)<input type="number" name="deposit" min="0" step="1000" value="50000" required></label>
      <label>고객에게 보낼 한 줄 (인도네시아어)<input name="memo" placeholder="예: Dokter Anda sudah menyetujui."></label>
      <div class="row"><button class="btn primary" name="act" value="quote">견적 발송</button><button class="btn ghost" name="act" value="decline" formnovalidate>불가 안내</button></div>
    </form>`;
  };
  const leads = Object.entries(S.leads);
  const down = { none: '회복 기간 없음', short: '회복 1~2일', long: '회복 3일 이상' };
  return `<h1>시술 상담 요청 처리</h1>
    <p class="muted">고객이 파트너 병원 상품에서 보낸 상담 요청입니다. 병원에 가능 여부를 확인하고 견적을 보냅니다.</p>
    <h2>요청 ${leads.length}건</h2>
    ${leads.map(card).join('') || '<p class="muted">아직 없습니다. 고객 화면의 "한국에 있는 동안 받을 수 있는 시술"에서 상담 요청을 보내 보세요.</p>'}
    <h1>병원 상품 검수</h1>
    <p class="muted">병원이 <a href="#/partner">상품 등록 양식</a>으로 올린 상품입니다. 승인한 상품만 고객에게 보입니다.</p>
    ${S.subs.map((x, i) => `<div class="ops-card"><p><b>${esc(x.nameKo)}</b> (${esc(x.nameId)}) · ${esc(x.hospital)}</p>
      <p class="muted">${x.minutes}분 · ${down[x.down]} · 수술 후 최소 ${x.minDays}일 · ${krw(x.min)} – ${krw(x.max)}</p>
      ${x.status === 'review' ? `<div class="row"><button class="btn primary" data-action="sub" data-i="${i}" data-to="approved">승인하고 노출</button><button class="btn ghost" data-action="sub" data-i="${i}" data-to="rejected">반려</button></div>` : `<p class="chip ${x.status === 'approved' ? 'confirmed' : 'done'}">${x.status === 'approved' ? '노출 중' : '반려'}</p>`}</div>`).join('') || '<p class="muted">검수할 상품이 없습니다.</p>'}`;
}

function submitLead(form, act) {
  const id = form.dataset.id, p = products().find((x) => x.id === id), l = S.leads[id];
  const fd = Object.fromEntries(new FormData(form)), memo = fd.memo?.trim() || '';
  if (act === 'quote') {
    const amount = Number(fd.amount), deposit = Number(fd.deposit);
    S.leads[id] = { ...l, status: 'quoted', at: fd.at, amount, deposit, memo, message: `[WhatsApp 발송 미리보기]\nHalo ${TRIP.customer.name}, klinik bisa melakukan ${p.name.id} pada ${fd.at.slice(8, 10)}/${fd.at.slice(5, 7)} pukul ${fd.at.slice(11).replace(':', '.')} waktu Korea. Total ₩${amount.toLocaleString('id-ID')}, deposit ₩${deposit.toLocaleString('id-ID')}. ${memo}`.trim() };
  } else {
    S.leads[id] = { ...l, status: 'declined', memo, message: `[WhatsApp 발송 미리보기]\nHalo ${TRIP.customer.name}, klinik menyarankan ${p.name.id} tidak dilakukan pada kunjungan ini. ${memo}`.trim() };
  }
  save(); render();
}

// 병원용 상품 등록 양식 (한국어)
function viewPartner() {
  return `<div class="ops">
    <h1>파트너 병원 상품 등록</h1>
    <p class="muted">병원 담당자가 MyVenus 고객에게 안내할 상품을 올리는 양식입니다. 운영팀이 검수한 뒤 고객 화면에 노출됩니다. 예시 화면이므로 실제 병원명과 가격을 넣지 마세요.</p>
    <form class="ops-card" data-form="partner">
      <label>병원명<input name="hospital" required placeholder="파트너 병원 C (예시)"></label>
      <label>시술명 (한국어)<input name="nameKo" required></label>
      <label>시술명 (인도네시아어)<input name="nameId" required></label>
      <label>소요 시간 (분)<input type="number" name="minutes" min="5" step="5" value="30" required></label>
      <label>회복 기간<select name="down"><option value="none">회복 기간 없음</option><option value="short">회복 1~2일</option><option value="long">회복 3일 이상</option></select></label>
      <label>수술 후 최소 경과 일수: 이 일수가 지나지 않은 고객에게는 날짜가 표시되지 않습니다<input type="number" name="minDays" min="0" value="5" required></label>
      <label>가격 범위 최소 (KRW)<input type="number" name="min" min="0" step="1000" required></label>
      <label>가격 범위 최대 (KRW)<input type="number" name="max" min="0" step="1000" required></label>
      <div class="row"><button class="btn primary" type="submit">등록</button></div>
    </form>
    <h2>등록한 상품 ${S.subs.length}건</h2>
    ${S.subs.map((x) => `<div class="ops-card"><p><b>${esc(x.nameKo)}</b> · ${esc(x.hospital)}</p><p class="chip ${x.status === 'approved' ? 'confirmed' : x.status === 'review' ? 'pending' : 'done'}">${{ review: '검수 중', approved: '노출 중', rejected: '반려' }[x.status]}</p></div>`).join('') || '<p class="muted">아직 없습니다.</p>'}
    <p><a href="#/ops">운영팀 화면으로 →</a></p>
  </div>`;
}

// ---------- 라우터와 공통 틀 ----------
function demoBar(isOps) {
  return `<div class="demo">
    <span class="tag">${isOps ? '제안용 프로토타입 · MyVenus 공식 서비스 아님 · 예시 데이터' : t('proto')}</span>
    ${isOps ? '' : `<label>${t('demoNow')} <select data-action="preset">${PRESETS.map((p) => `<option value="${p.id}" ${p.id === S.preset ? 'selected' : ''}>${L(p.label)}</option>`).join('')}</select></label>
    <span class="seg"><button data-action="lang" data-lang="id" class="${S.lang === 'id' ? 'on' : ''}">ID</button><button data-action="lang" data-lang="ko" class="${S.lang === 'ko' ? 'on' : ''}">KO</button></span>
    <a href="#/ops" target="_blank">${t('ops')} ↗</a>`}
    <button data-action="reset">${isOps ? '초기화' : t('reset')}</button>
  </div>`;
}

function verifyModal() {
  return `<div class="modal" data-action="close-modal"><form class="card" data-form="verify">
    <h2>${t('verifyTitle')}</h2><p class="muted">${t('verifyBody')}</p>
    <input type="date" name="dob" required>
    <p class="muted small">Demo: ${TRIP.customer.dob}</p>
    <div class="row"><button class="btn primary" type="submit">${t('verifyBtn')}</button><button class="btn ghost" type="button" data-action="close-modal">${t('cancel')}</button></div>
  </form></div>`;
}

let modal = false;
function render() {
  const [, name, arg] = (location.hash || '#/').split('/');
  const app = document.getElementById('app');
  document.documentElement.lang = name === 'ops' ? 'ko' : S.lang;
  if (name === 'ops') { app.innerHTML = demoBar(true) + viewOps(); return; }
  if (name === 'partner') { app.innerHTML = demoBar(true) + viewPartner(); return; }
  const view = { home: viewHome, timeline: viewTimeline, event: () => viewEvent(arg), change: () => viewChange(arg), reco: () => viewReco(arg), item: () => viewItem(arg), pay: () => viewPay(arg), care: () => (arg ? viewCareItem(arg) : viewCare()) }[name] || viewEntry;
  app.innerHTML = demoBar(false) + `<main class="phone">${view()}</main>` + (modal ? verifyModal() : '');
}

window.addEventListener('hashchange', () => { modal = false; viewChange.kind = null; render(); window.scrollTo(0, 0); });

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'lang') { S.lang = el.dataset.lang; save(); render(); }
  else if (a === 'reset') { localStorage.removeItem(KEY); S = load(); render(); }
  else if (a === 'wa') toast(t('demoOnly'));
  else if (a === 'verify') { modal = true; render(); }
  else if (a === 'lead-pay') { S.leads[el.dataset.id].status = 'booked'; save(); render(); toast(t('bookedToast')); }
  else if (a === 'lead-remove') { delete S.leads[el.dataset.id]; save(); render(); }
  else if (a === 'sub') { S.subs[Number(el.dataset.i)].status = el.dataset.to; save(); render(); }
  else if (a === 'halal') { S.halal = !S.halal; save(); render(); }
  else if (a === 'item-save') { S.cart[el.dataset.id] = { status: 'saved' }; save(); render(); toast(t('addedToast')); }
  else if (a === 'item-request') { S.cart[el.dataset.id] = { status: 'requested' }; save(); render(); toast(t('reqToast')); }
  else if (a === 'item-remove') { delete S.cart[el.dataset.id]; save(); render(); }
  else if (a === 'item-pay') { S.cart[el.dataset.id].status = 'paid'; save(); location.hash = '#/item/' + el.dataset.id; toast(t('paidToast')); }
  else if (a === 'close-modal' && e.target === el) { modal = false; render(); }
});
document.addEventListener('change', (e) => {
  if (e.target.dataset.action === 'preset') { S.preset = e.target.value; save(); render(); }
  else if (e.target.dataset.action === 'delay') { S.delay = Number(e.target.value); save(); render(); }
  else if (e.target.name === 'kind') { viewChange.kind = e.target.value; render(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, kind = f.dataset.form;
  if (kind === 'change') submitChange(f);
  else if (kind === 'ops') submitOps(f, e.submitter?.value || 'approve');
  else if (kind === 'ops-book') submitBook(f, e.submitter?.value || 'offer');
  else if (kind === 'ops-lead') submitLead(f, e.submitter?.value || 'quote');
  else if (kind === 'care') { const d = new FormData(f).get('date'); if (!d) return toast(t('need')); S.leads[f.dataset.id] = { status: 'requested', date: d }; save(); render(); toast(t('consultSent')); }
  else if (kind === 'partner') { const fd = Object.fromEntries(new FormData(f)); S.subs.push({ hospital: fd.hospital.trim(), nameKo: fd.nameKo.trim(), nameId: fd.nameId.trim(), minutes: Number(fd.minutes), down: fd.down, minDays: Number(fd.minDays), min: Number(fd.min), max: Number(fd.max), status: 'review' }); save(); render(); toast('등록했습니다. 운영팀 검수 뒤 고객에게 노출됩니다.'); }
  else if (kind === 'verify') {
    if (new FormData(f).get('dob') === TRIP.customer.dob) { S.verified = true; modal = false; save(); render(); }
    else toast(t('verifyErr'));
  }
});

render();
