/* PLT-Edu · 🧠 Trí não — mini game rèn trí nhớ, tập trung (#/tri-nao)
   Chơi cho vui và ôn từ vựng; không quảng cáo "tăng IQ" (nghiên cứu chưa chứng minh chuyển giao xa).
   Đợt 1: Lật thẻ ghép cặp · Nhớ dãy số / màu. Dữ liệu: PLT.data.brain = {best:{}, plays, xp:{ngày:n}} */
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const XP_CAP = 60; // XP tối đa từ trò chơi mỗi ngày (tránh "cày" bảng xếp hạng)
  let timers = [];
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const stopAll = () => { timers.forEach(clearTimeout); timers = []; };

  /* ---------- Lưu điểm + XP ---------- */
  function B() { const d = PLT.data; d.brain = d.brain || { best: {}, plays: 0, xp: {} }; d.brain.best = d.brain.best || {}; d.brain.xp = d.brain.xp || {}; return d.brain; }
  function best(k, v, lower) { const b = B(), o = b.best[k]; if (v == null) return o; const nb = o == null || (lower ? v < o : v > o); if (nb) b.best[k] = v; return nb; }
  async function reward(n, why) {
    const b = B(), t = today(), got = b.xp[t] || 0, give = Math.max(0, Math.min(n, XP_CAP - got));
    b.plays = (b.plays || 0) + 1; Object.keys(b.xp).forEach((k) => { if (k < t.slice(0, 8) + '00' && k !== t) delete b.xp[k]; });
    b.xp[t] = got + give; PLT.save();
    if (!give) return 0;
    try { if (!PLT.LANG) await PLT.APP.langLoad(); PLT.LANG.addXP(give, why, true); } catch (e) { /* bỏ qua */ }
    return give;
  }

  /* ---------- Âm thanh nhẹ (tự tạo, không cần file) ---------- */
  let AC = null;
  function beep(f, d, type) {
    try { if (PLT.data.settings && PLT.data.settings.mute) return; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.13, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { /* bỏ qua */ }
  }
  const SND = { ok: () => { beep(660, 0.1); later(() => beep(990, 0.15), 90); }, bad: () => beep(180, 0.3, 'triangle'), flip: () => beep(520, 0.05) };

  /* ---------- Kho từ (hình + 3 ngoại ngữ) ---------- */
  const W = [
    ['🍎', 'apple', '苹果', 'píngguǒ', '사과', 'sagwa', 'quả táo'], ['🐶', 'dog', '狗', 'gǒu', '개', 'gae', 'con chó'], ['🐱', 'cat', '猫', 'māo', '고양이', 'goyangi', 'con mèo'],
    ['🐟', 'fish', '鱼', 'yú', '물고기', 'mulgogi', 'con cá'], ['🌳', 'tree', '树', 'shù', '나무', 'namu', 'cái cây'], ['☀️', 'sun', '太阳', 'tàiyáng', '해', 'hae', 'mặt trời'],
    ['🌙', 'moon', '月亮', 'yuèliang', '달', 'dal', 'mặt trăng'], ['💧', 'water', '水', 'shuǐ', '물', 'mul', 'nước'], ['🍚', 'rice', '米饭', 'mǐfàn', '밥', 'bap', 'cơm'],
    ['📚', 'book', '书', 'shū', '책', 'chaek', 'quyển sách'], ['🏠', 'house', '家', 'jiā', '집', 'jip', 'ngôi nhà'], ['🚗', 'car', '汽车', 'qìchē', '자동차', 'jadongcha', 'xe ô tô'],
    ['👀', 'eye', '眼睛', 'yǎnjing', '눈', 'nun', 'con mắt'], ['✋', 'hand', '手', 'shǒu', '손', 'son', 'bàn tay'], ['🌸', 'flower', '花', 'huā', '꽃', 'kkot', 'bông hoa'],
    ['🍵', 'tea', '茶', 'chá', '차', 'cha', 'trà'], ['🐦', 'bird', '鸟', 'niǎo', '새', 'sae', 'con chim'], ['🌧️', 'rain', '雨', 'yǔ', '비', 'bi', 'mưa'],
    ['🏫', 'school', '学校', 'xuéxiào', '학교', 'hakgyo', 'trường học'], ['👨‍🏫', 'teacher', '老师', 'lǎoshī', '선생님', 'seonsaengnim', 'thầy cô'], ['👫', 'friend', '朋友', 'péngyou', '친구', 'chingu', 'bạn bè'],
    ['🥚', 'egg', '鸡蛋', 'jīdàn', '계란', 'gyeran', 'quả trứng'], ['🐘', 'elephant', '大象', 'dàxiàng', '코끼리', 'kokkiri', 'con voi'], ['⏰', 'clock', '钟', 'zhōng', '시계', 'sigye', 'đồng hồ'],
    ['🍌', 'banana', '香蕉', 'xiāngjiāo', '바나나', 'banana', 'quả chuối'], ['🥛', 'milk', '牛奶', 'niúnǎi', '우유', 'uyu', 'sữa'], ['🚲', 'bicycle', '自行车', 'zìxíngchē', '자전거', 'jajeongeo', 'xe đạp'],
    ['⭐', 'star', '星星', 'xīngxing', '별', 'byeol', 'ngôi sao'], ['🐮', 'cow', '牛', 'niú', '소', 'so', 'con bò'], ['🍞', 'bread', '面包', 'miànbāo', '빵', 'ppang', 'bánh mì']
  ];
  const MODES = [
    { k: 'hinh', t: '🐶 Hình – Hình', d: 'Ghép 2 hình giống nhau', face: (w) => [`<i>${w[0]}</i>`, `<i>${w[0]}</i>`] },
    { k: 'en', t: '🇬🇧 Anh – Việt', d: 'Ghép từ tiếng Anh với nghĩa', face: (w) => [`<i>${w[0]}</i><b>${w[1]}</b>`, `<b>${w[6]}</b>`] },
    { k: 'zh', t: '🇨🇳 Trung – Việt', d: 'Ghép chữ Hán với nghĩa', face: (w) => [`<b class="hz">${w[2]}</b><small>${w[3]}</small>`, `<i>${w[0]}</i><b>${w[6]}</b>`] },
    { k: 'ko', t: '🇰🇷 Hàn – Việt', d: 'Ghép chữ Hàn với nghĩa', face: (w) => [`<b class="hz">${w[4]}</b><small>${w[5]}</small>`, `<i>${w[0]}</i><b>${w[6]}</b>`] }
  ];
  const LV = [{ k: 'de', t: 'Dễ', p: 6, c: 4 }, { k: 'vua', t: 'Vừa', p: 8, c: 4 }, { k: 'kho', t: 'Khó', p: 10, c: 5 }];

  /* ---------- Danh sách trò chơi ---------- */
  const GAMES = [
    { k: 'lat-the', i: '🃏', bg: '#E3ECFF', t: 'Lật thẻ ghép cặp', d: 'Nhớ vị trí, ghép hình hoặc ghép từ với nghĩa (Anh · Trung · Hàn).', r: 'Trí nhớ hình ảnh', on: 1 },
    { k: 'nho-day', i: '🔢', bg: '#FFE4E4', t: 'Nhớ dãy số · dãy màu', d: 'Xem dãy hiện lần lượt rồi nhập lại. Mỗi lần đúng dãy dài thêm 1.', r: 'Trí nhớ ngắn hạn', on: 1 },
    { k: 'tinh-nhanh', i: '⚡', bg: '#FFF3C4', t: 'Tính nhanh 60 giây', d: 'Giải càng nhiều phép tính càng tốt theo lớp của bạn.', r: 'Tốc độ tính' },
    { k: 'mau-chu', i: '🎨', bg: '#F3E8FF', t: 'Màu chữ đánh lừa', d: 'Chọn màu tô của chữ, đừng đọc theo chữ.', r: 'Tập trung' },
    { k: 'o-nho', i: '🧩', bg: '#D9F0EA', t: 'Ô nhớ vị trí', d: 'Ô sáng lên theo thứ tự, bấm lại đúng thứ tự đó.', r: 'Trí nhớ không gian' },
    { k: 'on-nhanh', i: '🔁', bg: '#FBE3CF', t: 'Ôn nhanh mỗi ngày', d: 'Từ đã học và câu từng sai, nhắc lại đúng lúc sắp quên.', r: 'Nhớ lâu' }
  ];

  const css = `.bn{max-width:1100px;margin:0 auto}.bn h1{font-size:1.35rem;margin:0}.bn .sub{color:#55607A;font-size:.85rem;margin:2px 0 12px}
  .bn-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
  .bn-c{position:relative;display:flex;flex-direction:column;gap:4px;border-radius:16px;padding:12px 14px;text-decoration:none;color:#1B2A4A;border:2px solid transparent;min-height:128px;overflow:hidden}
  .bn-c:hover{border-color:#D9661F}.bn-c>i{position:absolute;right:8px;bottom:-6px;font-style:normal;font-size:2.8rem;opacity:.9}.bn-c b{font-size:1rem}.bn-c span{font-size:.78rem;color:#45506A;max-width:78%}
  .bn-c em{align-self:flex-start;font-style:normal;font-size:.62rem;font-weight:800;background:#fff;border-radius:6px;padding:1px 6px;text-transform:uppercase}.bn-c.off{opacity:.55;pointer-events:none}.bn-c small{font-size:.72rem;font-weight:700;color:#D9661F}
  .bn-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.bn-top a{text-decoration:none;font-weight:700;color:#55607A;font-size:.85rem}
  .bn-pills{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.bn-pills button{font:inherit;font-size:.82rem;font-weight:700;border:2px solid #E3DED1;background:#fff;border-radius:99px;padding:4px 12px;cursor:pointer;color:#1B2A4A}
  .bn-pills button.on{border-color:#D9661F;background:#FFF1E6;color:#D9661F}
  .bn-box{background:#FFFDF8;border:1px solid #EFE7D8;border-radius:18px;padding:14px}.bn-st{display:flex;gap:14px;flex-wrap:wrap;font-size:.85rem;margin-bottom:10px}.bn-st b{color:#D9661F}
  .bn-cards{display:grid;gap:8px;margin:0 auto;max-width:560px;perspective:800px}
  .bn-card{aspect-ratio:3/4;border:0;padding:0;background:none;cursor:pointer;position:relative;transform-style:preserve-3d;transition:transform .35s}
  .bn-card.up,.bn-card.ok{transform:rotateY(180deg)}.bn-card>div{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;text-align:center;overflow:hidden}
  .bn-card .bk{background:linear-gradient(135deg,#1B2A4A,#2E4377);color:#F4A261;font-size:1.6rem;box-shadow:0 3px 0 #101a30}.bn-card .fr{background:#fff;border:2px solid #E3DED1;transform:rotateY(180deg)}
  .bn-card.ok .fr{border-color:#1f9d63;background:#EAF8F0}.bn-card .fr i{font-style:normal;font-size:1.9rem;line-height:1.1}.bn-card .fr b{font-size:.82rem;line-height:1.15}.bn-card .fr b.hz{font-size:1.5rem}.bn-card .fr small{font-size:.66rem;color:#8a93a6}
  .bn-done{text-align:center;padding:10px}.bn-done h2{margin:4px 0;font-size:1.25rem}.bn-done p{margin:4px 0;color:#45506A}
  .bn-seq{font-size:3rem;font-weight:800;text-align:center;min-height:84px;display:flex;align-items:center;justify-content:center;color:#1B2A4A;letter-spacing:.1em}
  .bn-in{font-size:1.6rem;font-weight:800;text-align:center;letter-spacing:.18em;min-height:44px;border-bottom:3px solid #E3DED1;margin:0 auto 10px;max-width:360px;color:#1B2A4A}
  .bn-kp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:300px;margin:0 auto}.bn-kp button{font:inherit;font-size:1.3rem;font-weight:800;padding:10px 0;border-radius:12px;border:2px solid #E3DED1;background:#fff;cursor:pointer;box-shadow:0 3px 0 #E3DED1}
  .bn-kp button:active{transform:translateY(2px);box-shadow:none}.bn-kp .go{background:#D9661F;color:#fff;border-color:#D9661F;box-shadow:0 3px 0 #a84d14}
  .bn-simon{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:300px;margin:0 auto}.bn-simon button{aspect-ratio:1;border:0;border-radius:22px;cursor:pointer;opacity:.45;transition:opacity .12s,transform .12s;font-size:1.6rem}
  .bn-simon button.lit{opacity:1;transform:scale(1.05);box-shadow:0 0 22px currentColor}.bn-simon[aria-disabled="true"] button{cursor:default}
  .bn-msg{text-align:center;font-weight:700;min-height:24px;margin:8px 0;color:#55607A}.bn-life{letter-spacing:2px}
  .bn-note{font-size:.72rem;color:#8a93a6;margin-top:12px}`;

  function shell(app, g, body) {
    if (!document.getElementById('bn-css')) { const s = document.createElement('style'); s.id = 'bn-css'; s.textContent = css; document.head.appendChild(s); }
    app.innerHTML = `<div class="bn">${g ? `<div class="bn-top"><a href="#/tri-nao">← Trí não</a><h1>${g.i} ${g.t}</h1></div>` : ''}${body}</div>`;
  }

  /* ---------- Trang chính ---------- */
  function hub(app) {
    const b = B(), t = today();
    const bestTxt = { 'lat-the': () => { const v = ['de', 'vua', 'kho'].map((l) => best('lat-' + l)).filter((x) => x != null); return v.length ? 'Kỷ lục: ' + Math.min(...v) + ' lượt lật' : ''; }, 'nho-day': () => { const a = best('day-so'), c = best('day-mau'); return a || c ? `Kỷ lục: ${a || 0} số · ${c || 0} màu` : ''; } };
    shell(app, null, `<h1>🧠 Trí não</h1><p class="sub">Trò chơi rèn trí nhớ, tập trung và phản xạ · hôm nay đã nhận <b>${b.xp[t] || 0}/${XP_CAP} XP</b> từ trò chơi</p>
      <div class="bn-g">${GAMES.map((g) => `<a class="bn-c${g.on ? '' : ' off'}" style="background:${g.bg}" href="${g.on ? '#/tri-nao/' + g.k : '#/tri-nao'}"><em>${g.on ? g.r : 'Sắp ra mắt'}</em><b>${g.t}</b><span>${g.d}</span>${g.on && bestTxt[g.k] && bestTxt[g.k]() ? `<small>🏆 ${bestTxt[g.k]()}</small>` : ''}<i>${g.i}</i></a>`).join('')}</div>
      <p class="bn-note">💡 Trò chơi giúp bạn giỏi dần ở chính trò đó và ôn lại từ vựng. Muốn nhớ bài lâu, hãy học đều mỗi ngày và tự kiểm tra lại kiến thức.</p>`);
  }

  /* ---------- 🃏 Lật thẻ ghép cặp ---------- */
  function latThe(app, g) {
    const st = { m: (PLT.data.settings && PLT.data.settings.bnMode) || 'hinh', l: 'de' };
    const pills = () => `<div class="bn-pills" data-r="m">${MODES.map((m) => `<button class="${st.m === m.k ? 'on' : ''}" data-v="${m.k}" title="${m.d}">${m.t}</button>`).join('')}</div>
      <div class="bn-pills" data-r="l">${LV.map((l) => `<button class="${st.l === l.k ? 'on' : ''}" data-v="${l.k}">${l.t} · ${l.p} cặp</button>`).join('')}</div>`;
    function start() {
      stopAll();
      const L = LV.find((x) => x.k === st.l), M = MODES.find((x) => x.k === st.m), words = shuffle(W).slice(0, L.p);
      const cards = shuffle(words.flatMap((w, i) => { const f = M.face(w); return [{ id: i, h: f[0] }, { id: i, h: f[1] }]; }));
      let open = [], moves = 0, found = 0, t0 = 0, lock = false;
      shell(app, g, `${pills()}<div class="bn-box"><div class="bn-st"><span>Lượt lật: <b id="bn-mv">0</b></span><span>Đã ghép: <b id="bn-fd">0</b>/${L.p}</span><span>Thời gian: <b id="bn-tm">0</b> giây</span>${best('lat-' + L.k) != null ? `<span>🏆 Kỷ lục: <b>${best('lat-' + L.k)}</b> lượt</span>` : ''}</div>
        <div class="bn-cards" id="bn-cards" style="grid-template-columns:repeat(${L.c},1fr);max-width:${L.c * 112}px">${cards.map((c, i) => `<button class="bn-card" data-i="${i}" aria-label="Thẻ ${i + 1}"><div class="bk">?</div><div class="fr">${c.h}</div></button>`).join('')}</div></div>`);
      const tick = () => { if (!t0) return; const e = $('#bn-tm'); if (!e) return; e.textContent = Math.round((Date.now() - t0) / 1000); later(tick, 1000); };
      app.querySelectorAll('.bn-pills').forEach((p) => p.onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; st[p.dataset.r] = b.dataset.v; if (p.dataset.r === 'm') { PLT.data.settings.bnMode = b.dataset.v; PLT.save(); } start(); });
      $('#bn-cards').onclick = (e) => {
        const el = e.target.closest('.bn-card'); if (!el || lock || el.classList.contains('up') || el.classList.contains('ok')) return;
        if (!t0) { t0 = Date.now(); tick(); }
        el.classList.add('up'); SND.flip(); open.push(el);
        if (open.length < 2) return;
        moves++; $('#bn-mv').textContent = moves;
        const [a, b] = open; open = [];
        if (cards[a.dataset.i].id === cards[b.dataset.i].id) {
          a.classList.add('ok'); b.classList.add('ok'); found++; $('#bn-fd').textContent = found; SND.ok();
          if (found === L.p) later(() => done(moves, Math.round((Date.now() - t0) / 1000), L), 500);
        } else { lock = true; SND.bad(); later(() => { a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 800); }
      };
    }
    async function done(mv, sec, L) {
      t0 = 0; const rec = best('lat-' + L.k, mv, true), perfect = mv === L.p;
      const xp = await reward(L.p + (perfect ? 5 : 0) + (rec ? 3 : 0), 'Lật thẻ');
      const box = app.querySelector('.bn-box'); if (!box) return;
      box.innerHTML = `<div class="bn-done"><div style="font-size:2.6rem">${perfect ? '🌟' : rec ? '🏆' : '🎉'}</div><h2>${perfect ? 'Hoàn hảo! Không lật sai lần nào' : rec ? 'Kỷ lục mới!' : 'Hoàn thành!'}</h2>
        <p><b>${mv}</b> lượt lật · <b>${sec}</b> giây · ${L.p} cặp</p><p>${xp ? `+${xp} XP` : 'Hôm nay đã đủ XP từ trò chơi, chơi tiếp cho vui nhé!'}</p>
        <div class="row center" style="gap:8px;margin-top:10px"><button class="btn" id="bn-again">🔁 Chơi lại</button><a class="btn g" href="#/tri-nao">🧠 Trò khác</a></div></div>`;
      $('#bn-again').onclick = start;
    }
    let t0 = 0; start();
  }

  /* ---------- 🔢 Nhớ dãy số · dãy màu ---------- */
  const COL = [['#E63946', '🔴', 330], ['#2A9D8F', '🟢', 392], ['#3A86FF', '🔵', 494], ['#F4A100', '🟡', 587]];
  function nhoDay(app, g) {
    const st = { m: 'so' };
    function start() {
      stopAll();
      let len = 3, life = 2, seq = [], inp = [], phase = 'show';
      const isSo = st.m === 'so', key = 'day-' + st.m;
      shell(app, g, `<div class="bn-pills" data-r="m"><button class="${isSo ? 'on' : ''}" data-v="so">🔢 Dãy số</button><button class="${!isSo ? 'on' : ''}" data-v="mau">🎨 Dãy màu</button></div>
        <div class="bn-box"><div class="bn-st"><span>Độ dài: <b id="bn-len">${len}</b></span><span>Mạng: <b class="bn-life" id="bn-lf">❤️❤️</b></span>${best(key) ? `<span>🏆 Kỷ lục: <b>${best(key)}</b></span>` : ''}</div>
        <div id="bn-play"></div><div class="bn-msg" id="bn-msg"></div><div class="row center"><button class="btn" id="bn-go">▶ Bắt đầu</button></div></div>`);
      app.querySelector('.bn-pills').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { st.m = b.dataset.v; start(); } };
      const P = $('#bn-play'), msg = (t) => { const m = $('#bn-msg'); if (m) m.innerHTML = t; };
      if (isSo) P.innerHTML = `<div class="bn-seq" id="bn-seq">🔢</div><div id="bn-ui" hidden><div class="bn-in" id="bn-in"></div><div class="bn-kp" id="bn-kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="del" title="Xoá">⌫</button><button data-n="0">0</button><button data-n="ok" class="go">✓</button></div></div>`;
      else P.innerHTML = `<div class="bn-simon" id="bn-sm" aria-disabled="true">${COL.map((c, i) => `<button data-c="${i}" style="background:${c[0]};color:${c[0]}" aria-label="Màu ${i + 1}"></button>`).join('')}</div>`;
      const lit = (i, ms) => { const b = P.querySelectorAll('[data-c]')[i]; if (!b) return; b.classList.add('lit'); beep(COL[i][2], ms / 1000 * 0.9); later(() => b.classList.remove('lit'), ms); };
      function round() {
        phase = 'show'; inp = []; $('#bn-len').textContent = len;
        if (isSo) { const a = []; while (a.length < len) { const d = Math.floor(Math.random() * 10); if (!a.length || d !== a[a.length - 1]) a.push(d); } seq = a; }
        else { seq = seq.slice(0, len - 1); while (seq.length < len) seq.push(Math.floor(Math.random() * 4)); }
        const gap = Math.max(450, 900 - len * 30);
        if (isSo) {
          $('#bn-ui').hidden = true; msg('👀 Nhớ thật kỹ…');
          const sEl = $('#bn-seq');
          seq.forEach((d, i) => { later(() => { sEl.textContent = d; beep(400 + d * 40, 0.12); }, 600 + i * gap); later(() => { sEl.textContent = ''; }, 600 + i * gap + gap * 0.7); });
          later(() => { phase = 'in'; sEl.textContent = '❓'; $('#bn-ui').hidden = false; $('#bn-in').textContent = ''; msg('Nhập lại dãy số vừa thấy rồi bấm ✓ (hoặc dùng bàn phím)'); }, 600 + seq.length * gap);
        } else {
          $('#bn-sm').setAttribute('aria-disabled', 'true'); msg('👀 Xem thứ tự các ô sáng…');
          seq.forEach((c, i) => later(() => lit(c, gap * 0.6), 700 + i * gap));
          later(() => { phase = 'in'; $('#bn-sm').setAttribute('aria-disabled', 'false'); msg('Bấm lại các ô theo đúng thứ tự'); }, 700 + seq.length * gap);
        }
      }
      function check(ok) {
        phase = 'wait';
        if (ok) { SND.ok(); msg(`✅ Đúng rồi! Dãy tiếp theo dài ${len + 1}`); len++; later(round, 1100); return; }
        SND.bad(); life--; $('#bn-lf').textContent = '❤️'.repeat(life) + '🤍'.repeat(2 - life);
        msg(`❌ Chưa đúng. Dãy đúng là: <b>${isSo ? seq.join(' ') : seq.map((c) => COL[c][1]).join('')}</b>`);
        if (life <= 0) later(() => over(len - 1), 1800); else later(round, 2200);
      }
      async function over(score) {
        const rec = score > 0 && best(key, score), xp = await reward(Math.max(2, score * 2) + (rec ? 3 : 0), isSo ? 'Nhớ dãy số' : 'Nhớ dãy màu');
        const box = app.querySelector('.bn-box'); if (!box) return;
        const tip = score >= 9 ? 'Xuất sắc! Người lớn trung bình nhớ khoảng 7 số.' : score >= 7 ? 'Rất tốt, ngang mức người lớn trung bình (khoảng 7).' : 'Mẹo: chia dãy thành cụm 2–3 số rồi đọc thầm để nhớ dễ hơn.';
        box.innerHTML = `<div class="bn-done"><div style="font-size:2.6rem">${rec ? '🏆' : '🧠'}</div><h2>${rec ? 'Kỷ lục mới!' : 'Kết thúc lượt chơi'}</h2>
          <p>Bạn nhớ được dãy dài <b>${score}</b> ${isSo ? 'số' : 'màu'}.</p><p style="font-size:.85rem">${isSo ? tip : score >= 8 ? 'Trí nhớ thứ tự rất tốt!' : 'Mẹo: đọc thầm tên màu theo nhịp để nhớ dễ hơn.'}</p><p>${xp ? `+${xp} XP` : 'Hôm nay đã đủ XP từ trò chơi.'}</p>
          <div class="row center" style="gap:8px;margin-top:10px"><button class="btn" id="bn-again">🔁 Chơi lại</button><a class="btn g" href="#/tri-nao">🧠 Trò khác</a></div></div>`;
        $('#bn-again').onclick = start;
      }
      if (isSo) {
        const put = (n) => {
          if (phase !== 'in') return; const e = $('#bn-in');
          if (n === 'del') inp.pop(); else if (n === 'ok') { if (inp.length) check(inp.join('') === seq.join('')); return; } else if (inp.length < seq.length) { inp.push(+n); beep(300 + n * 30, 0.06); }
          e.textContent = inp.join(' ');
          if (inp.length === seq.length) later(() => phase === 'in' && check(inp.join('') === seq.join('')), 250);
        };
        $('#bn-kp').onclick = (e) => { const b = e.target.closest('[data-n]'); if (b) put(b.dataset.n); };
        const kb = (e) => { if (!$('#bn-kp')) return document.removeEventListener('keydown', kb); if (/^[0-9]$/.test(e.key)) put(e.key); else if (e.key === 'Backspace') put('del'); else if (e.key === 'Enter') put('ok'); };
        document.addEventListener('keydown', kb);
      } else {
        $('#bn-sm').onclick = (e) => {
          const b = e.target.closest('[data-c]'); if (!b || phase !== 'in') return;
          const c = +b.dataset.c; lit(c, 220); inp.push(c);
          if (inp[inp.length - 1] !== seq[inp.length - 1]) return check(false);
          if (inp.length === seq.length) check(true);
        };
      }
      $('#bn-go').onclick = () => { $('#bn-go').parentNode.remove(); round(); };
    }
    start();
  }

  function render(app, k) {
    stopAll();
    const g = GAMES.find((x) => x.k === k && x.on);
    if (!g) return hub(app);
    if (k === 'lat-the') return latThe(app, g);
    if (k === 'nho-day') return nhoDay(app, g);
  }
  window.addEventListener('hashchange', () => { if (!/^#\/tri-nao\//.test(location.hash)) stopAll(); });
  window.PLT = window.PLT || {}; PLT.BRAIN = { render, GAMES };
})();
