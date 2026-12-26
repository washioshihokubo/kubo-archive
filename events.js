// Localized event calendar for both home pages. Dates and advertised times are in Japan.
(() => {
  'use strict';
  const language = document.documentElement.lang === 'ja' ? 'ja' : 'zh';
  const t = (zh, ja) => language === 'ja' ? ja : zh;
  const DAY = 86400000;
  const jpDay = ms => Math.floor((ms + 9 * 3600000) / DAY);
  const siteDate = (ms, hours) => {
    const d = new Date(ms + hours * 3600000);
    const iso = d.toISOString();
    const day = t('日一二三四五六', '日月火水木金土')[d.getUTCDay()];
    return { date: iso.slice(0,10).replaceAll('-', '.'), day, time: iso.slice(11,16) };
  };
  const fullDate = d => d.date + '（' + d.day + '）';
  const kindName = {
    regular: t('一般行程','通常の予定'),
    major: t('重要活動','主な公演・作品'),
    special: t('特別活動','特別な予定'),
    birthday: t('生日紀念','誕生日')
  };
  function parseEvent(entry) {
    if (!entry || !entry.id || !['major','special','regular'].includes(entry.kind)
        || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)
        || (entry.time !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time))
        || !/^https:\/\//.test(entry.source) || !entry[language]?.title) return null;
    const dateOnly = entry.time === null;
    const ts = Date.parse(entry.date + 'T' + (entry.time || '00:00') + ':00+09:00');
    if (!Number.isFinite(ts) || siteDate(ts,9).date !== entry.date.replaceAll('-','.')) return null;
    return { ...entry[language], id:entry.id, kind:entry.kind, source:entry.source, ts, dateOnly };
  }
  function anniversary(year) {
    const age = year - 2001;
    return {
      id:'birthday', kind:'birthday', source:'https://shiorikubo.com/',
      ts: Date.UTC(year,6,14,-9), dateOnly:false,
      title:t('久保史緒里・' + age + ' 歲生日', '久保史緒里、' + age + '歳の誕生日'),
      place:kindName.birthday,
      text:t('久保史緒里於 2001 年 7 月 14 日出生於宮城縣。這是手帖的生日紀念倒數，以日本當地午夜為準，並無實體活動。',
        '2001年7月14日、宮城県生まれ。日本時間の午前0時に合わせた手帖の誕生日カウントダウンです。イベントの開催告知ではありません。')
    };
  }
  // A date-only release stays visible through that Japanese day. For the same
  // day, give a confirmed appearance time precedence over a general release.
  function schedule(events, now) {
    const today = jpDay(now);
    const year = new Date(now + 9*3600000).getUTCFullYear();
    const items = [...events, anniversary(year)].filter(e =>
      jpDay(e.ts) <= today + 30 && (e.dateOnly ? jpDay(e.ts) >= today : e.ts > now)
    ).sort((a,b) => jpDay(a.ts)-jpDay(b.ts) || Number(a.dateOnly)-Number(b.dateOnly) || a.ts-b.ts);
    const choices = items.filter(e => e.kind !== 'regular' && (e.kind !== 'birthday' || jpDay(e.ts)-today <= 14));
    const preferred = choices.find(e=>e.kind==='birthday') || choices.find(e=>e.kind==='special') || choices[0];
    return {items, choices, preferred};
  }

  const nav = document.querySelector('#list-nav');
  const slot = document.querySelector('#schedule-slot');
  if (!slot || !nav) return;
  slot.innerHTML = `<section hidden id="next" class="chapter" aria-labelledby="event-name">
 <svg class="ribbon" aria-hidden="true" viewBox="0 0 24 60"><path fill="currentColor" d="M0 0H24V59L12 51 0 59Z"/><path d="M12 14Q12.5 24 20 24Q12.5 24 12 34Q11.5 24 4 24Q11.5 24 12 14Z" fill="#faf6ed"/></svg>
 <svg class="flora" viewBox="0 0 202 210" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
 <defs>
  <g id="leaf"><path d="M0 0Q-11 -24 4 -55Q11 -27 0 0Z" fill="currentColor" fill-opacity=".095" stroke="currentColor" stroke-width=".7"/><path d="M0 0Q0 -33 4 -55" fill="none" stroke="currentColor" stroke-width=".55"/></g>
  <g id="bloom">
   <path d="M0 0C-2 -15 -9 -21 -5 -25Q-2 -23 -1 -27Q2 -23 5 -25Q8 -18 0 0Z" stroke="currentColor" stroke-width=".85" fill="#fcfbfe" fill-opacity=".72"/>
   <path d="M0 0Q-1 -11 -3 -19M0 -3L1 -15" stroke="currentColor" stroke-width=".44" fill="none"/>
  </g>
  <g id="cosmos">
   <use href="#bloom"/><use href="#bloom" transform="rotate(42) scale(1 .92)"/><use href="#bloom" transform="rotate(85) scale(1 1.08)"/><use href="#bloom" transform="rotate(132) scale(1 .97)"/><use href="#bloom" transform="rotate(176)"/><use href="#bloom" transform="rotate(216) scale(1 1.07)"/><use href="#bloom" transform="rotate(262) scale(1 1.1)"/><use href="#bloom" transform="rotate(312) scale(1 .91)"/>
   <circle r="4.1" fill="#cdb795" stroke="currentColor" stroke-width=".65"/><path d="M-3 -1L-2 2M-1 -3L1 2M2 -2L3 1" stroke="currentColor" stroke-width=".6"/>
  </g>
  <path id="gleam" d="M0 -8Q0 0 6 0Q0 0 0 8Q0 0 -6 0Q0 0 0 -8" fill="currentColor"/>
 </defs>
 <g opacity=".66">
  <g fill="none" stroke="currentColor" stroke-width=".9">
   <path d="M160 215Q130 160 124 61M154 210Q113 156 68 129M147 200Q170 158 176 92M150 192Q123 139 91 112M142 212Q103 171 81 176M173 210Q168 158 190 140M151 191Q141 127 157 97"/>
  </g>
  <use href="#leaf" transform="translate(142 174) rotate(-36) scale(.72 1.14)"/>
  <use href="#leaf" transform="translate(133 144) rotate(11) scale(.83 1.32)"/>
  <use href="#leaf" transform="translate(131 141) rotate(-24) scale(.55 .96)"/>
  <use href="#leaf" transform="translate(168 149) rotate(27) scale(.65 .88)"/>
  <use href="#leaf" transform="translate(150 197) rotate(33) scale(.8 1.3)"/>
  <use href="#leaf" transform="translate(146 201) rotate(-57) scale(.84 1.18)"/>
  <use href="#leaf" transform="translate(159 208) rotate(68) scale(.78 1.4)"/>
  <use href="#leaf" transform="translate(110 190) rotate(-73) scale(.68 1.23)"/>
  <use href="#leaf" transform="translate(103 157) rotate(-48) scale(.6 .58)"/>
  <use href="#cosmos" transform="translate(124 60) rotate(-12) scale(1.08 .92)"/>
  <use href="#cosmos" transform="translate(68 128) rotate(26) scale(.88 .7)"/>
  <use href="#cosmos" transform="translate(177 89) rotate(36) scale(.62 .57)"/>
  <use href="#cosmos" transform="translate(190 140) rotate(-13) scale(.39 .35)"/>
  <use href="#cosmos" transform="translate(81 176) rotate(28) scale(.36 .34)"/>
  <g stroke="currentColor" stroke-width=".8" fill="#cdbed6"><ellipse cx="91" cy="111" rx="3.6" ry="7" transform="rotate(-40 91 111)"/><ellipse cx="157" cy="96" rx="2.7" ry="5.7" transform="rotate(24 157 96)"/></g>
  <use href="#gleam" x="67" y="63"/><use href="#gleam" transform="translate(40 80) scale(.56)"/><use href="#gleam" transform="translate(169 36) scale(.69)"/>
 </g>
 </svg>
 <div class="next-main">
  <div>
   <p class="next-head">THE NEXT CHAPTER<i></i><span id="next-title"></span></p>
   <h2 id="event-name"></h2>
   <div class="event-time"><svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2" y="4" width="16" height="14" rx="2"/><path d="M6 2v5m8-5v5M2 9h16"/></svg><span id="event-date"></span><span id="place"></span></div>
   <div class="event-links">
    <button id="show-detail" type="button" aria-haspopup="dialog"><span></span><svg width="14" height="14" viewBox="0 0 18 18" stroke="currentColor" fill="none" stroke-width="1.3" aria-hidden="true"><path d="M1 9h15m-6-6 6 6-6 6"/></svg></button>
    <button id="show-list" type="button" aria-expanded="false" aria-controls="agenda"><span></span><svg width="13" height="12" viewBox="0 0 14 12" stroke="currentColor" fill="none" stroke-width="1.25" aria-hidden="true"><path d="m1 3 6 6 6-6"/></svg></button>
   </div>
  </div>
  <div class="timer">
   <div class="digits" role="timer" aria-live="off">
    <div><b>00</b><small></small></div><div><b>00</b><small></small></div><div><b>00</b><small></small></div><div><b>00</b><small></small></div>
   </div>
   <div class="clock-meta"><span id="clock-jp"></span><i></i><span id="clock-tw"></span></div>
  </div>
 </div>

</section>
<dialog class="chapter-dialog" id="info" aria-labelledby="event-detail-title">
 <p class="tag">THE NEXT CHAPTER</p>
 <h3 id="event-detail-title"></h3><p id="event-body"></p><p id="event-times"></p>
 <div><a id="official" target="_blank" rel="noopener noreferrer"></a><button type="button" id="close-info"></button></div>
</dialog>
<section id="agenda" aria-labelledby="agenda-title" hidden><header><h2 id="agenda-title"></h2><button id="fold" type="button"></button></header><div class="rows" id="choices"></div></section>`;
  const $ = selector => slot.querySelector(selector);
  const chapter = $('#next'), agenda = $('#agenda'), rows = $('#choices');
  const dialog = $('#info'), list = $('#show-list'), fold = $('#fold');
  const digits = Array.from(slot.querySelectorAll('.digits b'));
  const units = t(['天','時','分','秒'],['日','時間','分','秒']);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let events = [], active = null, manualId, lastKey = '', timeout, openedId;
  let loaded = false, lastFetch = 0, pending = false;
  function scrollToSection(el) {
    el.scrollIntoView({block:'center', behavior:reduced.matches?'instant':'smooth'});
  }
  function expand(open, move = false) {
    agenda.hidden = !open;
    for (const control of [list,nav]) control.setAttribute('aria-expanded',String(open));
    $('#show-list span').textContent = open ? t('收起行程','閉じる') : t('其他活動','ほかの予定');
    if (!move) return;
    const target = open ? agenda : active ? chapter : nav;
    (open ? fold : active&&!list.hidden ? list : nav).focus({preventScroll:true});
    scrollToSection(target);
  }
  function details(e) {
    openedId = e.id;
    const jp = siteDate(e.ts,9), tw = siteDate(e.ts,8);
    $('#event-detail-title').textContent = e.title;
    $('#event-body').textContent = e.text;
    $('#event-times').textContent = e.place + '\n' + (e.dateOnly
      ? fullDate(jp) + t('（日本日期）','（日本時間）')
      : '日本　'+fullDate(jp)+' '+jp.time+'\n'+t('台灣　','台湾　')+fullDate(tw)+' '+tw.time);
    $('#official').href = e.source;
    $('#official').textContent = (e.sourceLabel || (e.kind === 'birthday' ? t('官方個人資料','公式プロフィール') : t('官方資訊','公式情報')))+' ↗';
    dialog.showModal();
  }
  function append(parent, tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls; el.textContent = text; parent.append(el);
    return el;
  }
  function renderList({items,choices}) {
    rows.replaceChildren();
    if (!items.length) append(rows,'p','empty-agenda',loaded
      ? t('未來 30 天尚無已收錄的行程。','今後30日間の予定はまだ掲載されていません。')
      : t('暫時無法讀取行程，請稍後重新整理。','予定を読み込めませんでした。しばらくしてから再読み込みしてください。'));
    for (const e of items) {
      const row = append(rows,'button','line-item '+e.kind,'');
      row.type='button'; row.dataset.event=e.id;
      const jp = siteDate(e.ts,9);
      const stamp = append(row,'time','line-date',jp.date);
      stamp.dateTime = e.dateOnly ? jp.date.replaceAll('.','-') : new Date(e.ts).toISOString();
      append(stamp,'small','at',e.dateOnly?t('僅公布日期','日付のみ'):jp.time+' JST');
      const name = append(row,'span','line-name','');
      append(name,'small','category',kindName[e.kind]+'　·　'+e.place);
      append(name,'span','row-title',e.title);
      const current = active === e, canSelect = !current && choices.includes(e);
      const action = current ? t('顯示中 ✓','表示中 ✓') :
        canSelect ? t('切換倒數 →','切り替え →') : t('看詳情 →','詳細 →');
      append(row,'span','line-action',action);
      row.setAttribute('aria-current',String(current));
      row.onclick = () => {
        if (!canSelect) return details(e);
        manualId = e.id;
        tick();
        expand(false,true);
      };
    }
  }
  function draw(calendar) {
    const e = active;
    if (dialog.open && !calendar.items.some(item=>item.id===openedId)) dialog.close();
    chapter.hidden = !e;
    list.hidden = calendar.items.length < 2;
    renderList(calendar);
    if (!e) return;
    const birthday = e.kind === 'birthday';
    chapter.dataset.story = e.id;
    chapter.classList.toggle('days-only',e.dateOnly);
    $('.next-head').firstChild.nodeValue = birthday ? 'HAPPY BIRTHDAY' : 'THE NEXT CHAPTER';
    $('#next-title').textContent = birthday ? t('七月，為她慶生。','七月、誕生日を祝って。') : t('下一頁，與她相見。','次のページで、また。');
    $('#event-name').textContent = e.title;
    const jp = siteDate(e.ts,9), tw = siteDate(e.ts,8);
    $('#event-date').textContent = fullDate(jp);
    $('#place').textContent = e.place;
    $('#clock-jp').textContent = e.dateOnly ? t('以日本日期為準','日本の日付を基準に表示') : '日本 '+jp.time;
    $('#clock-tw').textContent = e.dateOnly ? '' : t('台灣 ','台湾 ')+(jp.date!==tw.date?t('前一日 ','前日 '):'')+tw.time;
    $('#show-detail span').textContent = birthday?t('紀念日詳情','記念日の詳細'):t('活動詳情','詳細を見る');
    digits.forEach((b,i)=>{
      b.parentElement.hidden = e.dateOnly && i>0;
      b.nextElementSibling.textContent = units[i];
    });
  }
  function paint(now) {
    if (!active) return;
    const n = Math.max(0,Math.ceil((active.ts-now)/1000));
    const values = active.dateOnly ? [jpDay(active.ts)-jpDay(now)] :
      [Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60];
    values.forEach((v,i)=>{
      const b=digits[i];
      const today = active.dateOnly && v===0;
      const next = today ? t('今天','本日') : active.dateOnly ? String(v) : String(v).padStart(2,'0');
      b.nextElementSibling.hidden = today;
      if (b.textContent === next) return;
      b.textContent = next;
      if (!reduced.matches) b.animate?.([{opacity:.72},{opacity:1}],{duration:280});
    });
  }
  function tick() {
    clearTimeout(timeout);
    if (document.hidden) return;
    const now=Date.now();
    const calendar=schedule(events,now);
    const selected=calendar.choices.find(e=>e.id===manualId) || calendar.preferred;
    if (selected?.id!==manualId) manualId=null;
    const key=[jpDay(now),selected?.id,...calendar.items.map(e=>e.id)].join('|');
    if (key !== lastKey) {
      lastKey=key;
      active=selected;
      draw(calendar);
    }
    paint(now);
    // Even a date-only banner must yield to a precise start or JST midnight.
    const nextStart=calendar.items.find(e=>!e.dateOnly)?.ts || Infinity;
    const wait=active&&!active.dateOnly ? 1000-now%1000 :
      Math.min(60000,nextStart-now,DAY-(now+9*3600000)%DAY);
    timeout=setTimeout(tick,wait+15);
  }
  async function refresh() {
    if (pending || (loaded && Date.now()-lastFetch<900000)) return;
    pending=true;
    try {
      const response=await fetch('events.json',{cache:'no-cache'});
      if (!response.ok) throw Error('Schedule unavailable');
      const data=await response.json();
      const parsed=data.map(parseEvent);
      if (parsed.some(e=>!e) || new Set(parsed.map(e=>e.id)).size!==parsed.length) throw Error('Invalid event data');
      events=parsed; loaded=true; lastFetch=Date.now();
    } catch (err) {
      console.warn('Schedule:',err.message);
    } finally {
      pending=false; nav.hidden=false; lastKey=''; tick();
    }
  }
  $('#close-info').textContent=t('關閉','閉じる');
  $('#close-info').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  };
  $('#show-detail').onclick=()=>{if(active)details(active)};
  $('#agenda-title').textContent=t('近期行程','今後の予定');
  fold.textContent=t('收起 ↑','閉じる ↑');
  nav.onclick=()=>expand(true,true);
  fold.onclick=()=>expand(false,true);
  list.onclick=()=>expand(agenda.hidden,true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&!agenda.hidden)expand(false,true)});
  expand(false);
  document.addEventListener('visibilitychange',()=>{tick();if(!document.hidden)refresh()});
  window.addEventListener('pageshow',()=>{tick();refresh()});
  setInterval(()=>{if(!document.hidden)refresh()},1800000);
  refresh();
})();
