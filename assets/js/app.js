/* PLT-Edu portal: điều hướng, các trang Trang chủ / Lớp / Học bài / Ôn tập / Kiểm tra / Tiến độ / Cài đặt */
(function () {
  'use strict';
  const { shuffle, esc } = PLT.U;
  const $ = (s, el) => (el || document).querySelector(s);
  const app = $('#app');
  let active = null; // phòng thi đang chạy

  /* ---------- Danh mục: môn đã có dữ liệu (nạp khi cần) ---------- */
  const CATALOG = {};
  for (let l = 1; l <= 12; l++) CATALOG['toan-' + l] = { lop: l, mon: 'Toán', file: `subjects/toan-${l}.js` };
  // Tiếng Việt: thêm lớp vào danh sách khi đã có file dữ liệu
  [1, 2, 3, 4, 5].forEach((l) => { CATALOG['tieng-viet-' + l] = { lop: l, mon: 'Tiếng Việt', file: `subjects/tieng-viet-${l}.js` }; });
  // Các môn dạng ngân hàng kiến thức: tiền tố file → tên môn; AVAIL liệt kê file đã có
  const SLUG = { 'tieng-anh': 'Tiếng Anh', 'dao-duc': 'Đạo đức', 'tnxh': 'Tự nhiên và Xã hội', 'khoa-hoc': 'Khoa học', 'lsdl': 'Lịch sử và Địa lí', 'tin-hoc': 'Tin học', 'cong-nghe': 'Công nghệ', 'am-nhac': 'Âm nhạc', 'mi-thuat': 'Mĩ thuật', 'gdtc': 'Giáo dục thể chất', 'hdtn': 'Hoạt động trải nghiệm', 'ngu-van': 'Ngữ văn', 'khtn': 'Khoa học tự nhiên', 'gdcd': 'Giáo dục công dân', 'vat-li': 'Vật lí', 'hoa-hoc': 'Hoá học', 'sinh-hoc': 'Sinh học', 'lich-su': 'Lịch sử', 'dia-li': 'Địa lí', 'gdktpl': 'Giáo dục kinh tế và pháp luật', 'gdqp': 'Giáo dục quốc phòng và an ninh' };
  const AVAIL = (window.PLT_AVAIL || []);
  AVAIL.forEach((id) => { const m = id.match(/^(.+)-(\d+)$/); if (!m || !SLUG[m[1]]) return; const l = +m[2]; let mon = SLUG[m[1]]; if (m[1] === 'hdtn' && l >= 6) mon = 'Hoạt động trải nghiệm, hướng nghiệp'; CATALOG[id] = { lop: l, mon, file: `subjects/${id}.js` }; });
  const cidOf = (l, m) => Object.keys(CATALOG).find((k) => CATALOG[k].lop === l && CATALOG[k].mon === m);
  // Môn theo bộ SGK Kết nối tri thức (năm học 2026–2027) – môn chưa có dữ liệu hiện "Sắp có"
  const PRIMARY12 = ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Đạo đức', 'Tự nhiên và Xã hội', 'Âm nhạc', 'Mĩ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm'];
  const PRIMARY3 = ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Đạo đức', 'Tự nhiên và Xã hội', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm'];
  const PRIMARY45 = ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Đạo đức', 'Khoa học', 'Lịch sử và Địa lí', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm'];
  const THCS = ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên', 'Lịch sử và Địa lí', 'Giáo dục công dân', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm, hướng nghiệp'];
  const THPT = ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Vật lí', 'Hoá học', 'Sinh học', 'Lịch sử', 'Địa lí', 'Giáo dục kinh tế và pháp luật', 'Tin học', 'Công nghệ', 'Giáo dục quốc phòng và an ninh', 'Âm nhạc', 'Mĩ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm, hướng nghiệp'];
  const BOOKS = { 1: PRIMARY12, 2: PRIMARY12, 3: PRIMARY3, 4: PRIMARY45, 5: PRIMARY45, 6: THCS, 7: THCS, 8: THCS, 9: THCS, 10: THPT, 11: THPT, 12: THPT };
  const ICON = { 'Toán': '🔢', 'Tiếng Việt': '📖', 'Ngữ văn': '📖', 'Tiếng Anh': '🔤', 'Đạo đức': '🤝', 'Tự nhiên và Xã hội': '🌳', 'Tin học': '💻', 'Công nghệ': '🛠️', 'Âm nhạc': '🎵', 'Mĩ thuật': '🎨', 'Giáo dục thể chất': '⚽', 'Hoạt động trải nghiệm': '🧭', 'Hoạt động trải nghiệm, hướng nghiệp': '🧭', 'Khoa học': '🔬', 'Khoa học tự nhiên': '🔬', 'Lịch sử và Địa lí': '🗺️', 'Lịch sử': '🏛️', 'Địa lí': '🌏', 'Giáo dục công dân': '⚖️', 'Giáo dục kinh tế và pháp luật': '⚖️', 'Vật lí': '⚛️', 'Hoá học': '🧪', 'Sinh học': '🧬', 'Giáo dục quốc phòng và an ninh': '🎖️' };
  const CAP = (l) => (l <= 5 ? 'Tiểu học' : l <= 9 ? 'THCS' : 'THPT');

  const hasLop = () => { const l = +PLT.data.settings.lop; return l >= 1 && l <= 12; };
  const curLop = () => (hasLop() ? +PLT.data.settings.lop : 1); // chưa chọn lớp: hiện ô chọn lớp, không mặc định lớp nào
  const setLop = (l) => { PLT.data.settings.lop = +l; PLT.save(); };
  // Môn đang học của từng lớp (nhớ môn chọn gần nhất); chưa chọn thì để trống → hiện danh sách môn
  const lastSid = (l) => ((PLT.data.settings.last || {})[l] || '');
  const setLast = (S) => { const st = PLT.data.settings; st.last = st.last || {}; if (st.last[S.lop] !== S.id) { st.last[S.lop] = S.id; PLT.save(); } };
  const sidOf = (l) => lastSid(l);
  const modePath = (mode, l) => { const s = sidOf(l); return s ? `#/${mode}/${s}` : `#/${mode}`; };

  // Nạp file môn học khi cần (chạy được cả khi mở trực tiếp index.html)
  const loading = {};
  function ensure(sid) {
    if (PLT.subjects[sid]) return Promise.resolve(PLT.subjects[sid]);
    const c = CATALOG[sid]; if (!c) return Promise.resolve(null);
    if (!loading[sid]) loading[sid] = new Promise((ok) => { const s = document.createElement('script'); s.src = c.file + (window.PLT_VER ? '?v=' + window.PLT_VER : ''); s.onload = () => ok(PLT.subjects[sid] || null); s.onerror = () => ok(null); document.body.appendChild(s); });
    return loading[sid];
  }

  // Module Ngoại ngữ (Trung · Anh · Hàn): nạp engine khi người dùng mở lần đầu; dữ liệu từng thứ tiếng do engine tự nạp
  let langP = null;
  function langLoad() {
    if (PLT.LANG) return Promise.resolve(true);
    if (!langP) langP = new Promise((ok) => { const s = document.createElement('script'); s.src = 'assets/js/lang.js' + (window.PLT_VER ? '?v=' + window.PLT_VER : ''); s.onload = () => ok(true); s.onerror = () => ok(false); document.body.appendChild(s); });
    return langP.then(() => !!PLT.LANG);
  }

  // Lấy n câu hỏi xoay vòng qua các dạng
  const keyOf = (q) => q.q + '|' + (q.choices ? q.choices[q.ai] : JSON.stringify(q.blanks || (q.items || []).map((x) => (typeof x === 'string' ? x : x.l || x.t)).sort()));
  /* Tạo bộ câu hỏi:
     - xoay vòng các dạng, mỗi dạng tối đa ~40% số câu để đề luôn đa dạng;
     - còn thiếu thì lấy thêm dạng ôn tập xoắn ốc (các bài khác cùng học kì, rồi cả năm);
     - ưu tiên câu chưa gặp gần đây (nhớ ~800 câu/môn trên máy) để mỗi lần vào là đề khác. */
  const seenKey = (S) => 'plt_seen:' + S.id;
  const seenGet = (S) => { try { return new Set(JSON.parse(localStorage.getItem(seenKey(S)) || '[]')); } catch (e) { return new Set(); } };
  const seenAdd = (S, qs) => { try { const old = JSON.parse(localStorage.getItem(seenKey(S)) || '[]'); const all = old.concat(qs.map((q) => keyOf(Object.assign({}, q, { q: String(q.q).replace(/^<span class="nctag">[^<]*<\/span> /, '') })))); localStorage.setItem(seenKey(S), JSON.stringify(all.slice(-800))); } catch (e) { /* bộ nhớ trình duyệt không khả dụng */ } };
  const isNC = (k) => /^nc[12]_/.test(k);
  const ncGens = (S, hk) => Object.keys(S.gens).filter((k) => isNC(k) && (!hk || k[2] === String(hk)));
  /* scope: luyện tập theo bài/chủ đề → chỉ lấy câu trong chủ đề đó (thiếu thì đề ngắn hơn, không lấy bài khác) */
  function build(S, gens, n, hk, adv, notag, scope) {
    const out = [], seen = new Set(), recent = seenGet(S), used = {};
    gens = gens.filter((k) => !isNC(k));
    const nAdv = Math.min(adv || 0, ncGens(S, hk).length ? n : 0), nBase = n - nAdv;
    const cap = Math.max(2, Math.ceil(nBase * (nBase <= 8 ? 0.6 : 0.4)));
    const take = (list, limit, tries, goal, tag) => {
      let pool = [], g = 0;
      while (out.length < goal && g++ < tries) {
        if (!pool.length) pool = shuffle(list.filter((k) => (used[k] || 0) < limit));
        if (!pool.length) break;
        const k = pool.pop(); let q, key, t = 0;
        do { q = S.gens[k](); key = keyOf(q); t++; } while ((seen.has(key) || recent.has(key)) && t < 6);
        if (seen.has(key)) continue;
        if (tag) { q.lv = 'nc'; if (!notag) q.q = '<span class="nctag">⭐ Nâng cao</span> ' + q.q; }
        seen.add(key); out.push(q); used[k] = (used[k] || 0) + 1;
      }
    };
    take(gens, cap, nBase * 12, nBase);
    if (out.length < nBase) take(gens, nBase, nBase * 20, nBase); // ưu tiên đúng nội dung bài: cho lặp dạng (số liệu khác) trước khi lấy bài khác
    if (scope && out.length < nBase) take(scope.filter((k) => !gens.includes(k) && !isNC(k)), nBase, nBase * 20, nBase);
    if (!scope && out.length < nBase) { // ngân hàng của bài quá ít: mới bổ sung dạng ôn tập cùng học kì, rồi cả năm
      const same = [...new Set(S.topics.filter((t) => !hk || t.hk === hk).flatMap((t) => t.gens))].filter((k) => !gens.includes(k) && !isNC(k));
      take(same, cap, nBase * 12, nBase);
    }
    if (!scope && out.length < nBase) take(Object.keys(S.gens).filter((k) => !isNC(k)), nBase, nBase * 20, nBase);
    const base = shuffle(out.splice(0));
    if (nAdv) { const L1 = ncGens(S, hk), L0 = ncGens(S, 0); take(L1, Math.max(1, Math.ceil(nAdv / Math.max(1, L1.length))), nAdv * 20, nAdv, true); if (out.length < nAdv) take(L0, Math.max(1, Math.ceil(nAdv / L0.length)) + 1, nAdv * 30, nAdv, true); }
    const res = base.concat(out); // câu nâng cao đặt cuối đề (theo ma trận: dễ → khó)
    seenAdd(S, res);
    return res;
  }
  /* Chèn k câu "2 phép tính" (môn có S.mix2) vào bộ câu, thay câu cơ bản; giữ câu nâng cao, tự luận ở cuối */
  const maxSo = (list) => Math.max(1, ...list.map((b) => b.so || 0));
  function lvOf(S, gens, T) {
    const B = S.bai.find((b) => b.gens === gens); if (B) return B.so || maxSo(S.bai.filter((x) => x.topic === B.topic));
    if (T) return maxSo(S.bai.filter((x) => x.topic === T.id));
    const h1 = S.bai.filter((b) => b.hk === 1), g1 = new Set(h1.flatMap((b) => b.gens));
    return gens.every((g) => g1.has(g)) ? maxSo(h1) : maxSo(S.bai);
  }
  const isCalc = (S, gens) => !!S.mix2 && gens.some((g) => S.mix2.calc.includes(g));
  function mix2(S, qs, k, lv) {
    if (!S.mix2 || !k) return qs;
    const base = qs.filter((q) => q.lv !== 'nc' && q.type !== 'essay'), rest = qs.filter((q) => !base.includes(q));
    k = Math.min(k, Math.max(0, base.length - 2)); const seen = new Set();
    shuffle(base.map((_, i) => i)).slice(0, k).forEach((i) => { let q, t = 0; do { q = S.mix2.gen(lv); t++; } while (seen.has(q.q) && t < 6); seen.add(q.q); base[i] = q; });
    return base.concat(rest);
  }
  const advCount = (S, kind) => { const l = S.lop; if (kind === 'w') return l <= 2 ? 0 : 1; if (kind === 'm') return l <= 5 ? 1 : 2; return l <= 2 ? 1 : l <= 5 ? 2 : l <= 9 ? 3 : 4; };
  const stars = (p) => (p == null ? '<span class="muted">chưa làm</span>' : p >= 80 ? '⭐⭐⭐' : p >= 50 ? '⭐⭐' : '⭐');
  const progKey = (S, t) => S.id + ':' + t;
  function saveProg(S, t, ok, n) { const k = progKey(S, t), p = Math.round((ok / n) * 100), o = PLT.data.prog[k] || { best: 0, n: 0 }; PLT.data.prog[k] = { best: Math.max(o.best, p), n: o.n + 1, last: p }; PLT.save(); PLT.mark(/nc|nang/.test(String(t && t.id || '')) ? 'nc' : 'on'); }
  const tname = (S, t) => (t.nhan || (S.lop >= 6 ? 'Chương' : 'Chủ đề') + ' ' + t.id);
  const crumb = (S, extra) => `<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/lop/${S.lop}">Lớp ${S.lop}</a> › ${extra || S.mon + ' ' + S.lop}</div>`;

  /* ---------------- Trang chủ: giới thiệu các khoá học ---------------- */
  const COURSES = [
    { ic: '📚', ten: 'Chương trình phổ thông lớp 1–12', tag: 'Miễn phí', wide: 1, mo: 'Đủ 149 môn theo bộ SGK Kết nối tri thức, từ Tiểu học đến THPT. Mỗi lớp có đủ các phần học dưới đây.', meta: ['12 lớp', '149 môn', '3 900+ bài', 'AI chấm tự luận'],
      parts: [['📚', 'Học bài', 'Lý thuyết ngắn gọn, mô phỏng tương tác', '#/hoc'], ['🎯', 'Ôn tập', 'Câu hỏi ngẫu nhiên không giới hạn', '#/on-tap'], ['📝', 'Kiểm tra', 'Đề tuần, tháng, giữa kỳ, cuối kỳ', '#/kiem-tra'], ['⭐', 'Nâng cao*', 'Bồi dưỡng học sinh khá, giỏi', '#/nang-cao'], ['🎓', 'Thi chuyển cấp', 'Vào 6 · Vào 10 · Tốt nghiệp THPT · HSG', '#/chuyen-cap']],
      go: [['#/lop/1', 'Tiểu học (lớp 1–5)'], ['#/lop/6', 'THCS (lớp 6–9)'], ['#/lop/10', 'THPT (lớp 10–12)']] },
    { ic: '🌏', ten: 'Ngoại ngữ: Trung · Anh · Hàn', tag: 'Mới', wide: 1, mo: 'Lộ trình tự học từ cơ bản đến nâng cao, mỗi thứ tiếng 5 cấp bám theo HSK, CEFR/IELTS, TOPIK. Cấp 1 gồm 30 ngày: kiến thức mới, luyện tập, hội thoại tình huống, có giọng đọc mẫu.', meta: ['3 thứ tiếng', '5 cấp độ', '30 ngày/cấp 1', 'Mọi lứa tuổi'],
      parts: [['🇨🇳', 'Tiếng Trung', 'Pinyin, 4 thanh, giao tiếp · hướng tới HSK', '#/tieng-trung'], ['🇬🇧', 'Tiếng Anh', 'A1 → C1 · phát âm, ngữ pháp, luyện đề TOEIC/IELTS', '#/tieng-anh'], ['🇰🇷', 'Tiếng Hàn', 'Bảng chữ Hangul, giao tiếp · hướng tới TOPIK', '#/tieng-han']],
      go: [['#/ngoai-ngu', 'Xem lộ trình 5 cấp']] },
    { ic: '🤖', ten: 'AI Edu', tag: 'Học AI', mo: 'Học cách dùng trí tuệ nhân tạo an toàn, hiệu quả cho học tập và cuộc sống: 4 cấp Tiểu học, THCS, THPT, Người đi làm và khoá Học Claude từ cơ bản đến nâng cao – 76 buổi, miễn phí.', meta: ['An toàn', 'Miễn phí'], go: [['ai/', 'Mở AI Edu']] }
  ];
  PLT.APP = { build: (S, g, n, hk, sc) => build(S, g, n, hk, 0, false, sc), syncLop: () => syncLop(), langLoad: () => langLoad(), modePath: (m, l) => modePath(m, l), curLop: () => curLop(), hasLop: () => hasLop(), settings: () => settings() };
  function home(full) {
    if (!full && PLT.DASH && PLT.data.plan && PLT.data.plan.items) return PLT.DASH.home($('#app'));
    const name = PLT.data.settings.name, has = hasLop(), l = curLop();
    const LG = [['zh', 'tieng-trung', '🇨🇳 Tiếng Trung'], ['en', 'tieng-anh', '🇬🇧 Tiếng Anh A1'], ['en2', 'tieng-anh/c2', '🇬🇧 Tiếng Anh A2'], ['en3', 'tieng-anh/c3', '🇬🇧 Tiếng Anh B1'], ['en4', 'tieng-anh/c4', '🇬🇧 Tiếng Anh B2'], ['en5', 'tieng-anh/c5', '🇬🇧 Tiếng Anh C1'], ['ko', 'tieng-han', '🇰🇷 Tiếng Hàn'], ['zh2', 'tieng-trung/c2', '🇨🇳 Tiếng Trung HSK 3'], ['zh3', 'tieng-trung/c3', '🇨🇳 Tiếng Trung HSK 4'], ['zh4', 'tieng-trung/c4', '🇨🇳 Tiếng Trung HSK 5–6'], ['zh5', 'tieng-trung/c5', '🇨🇳 Tiếng Trung HSK 7–9'], ['ko2', 'tieng-han/c2', '🇰🇷 Tiếng Hàn cấp 2'], ['ko3', 'tieng-han/c3', '🇰🇷 Tiếng Hàn cấp 3'], ['ko4', 'tieng-han/c4', '🇰🇷 Tiếng Hàn cấp 4'], ['ko5', 'tieng-han/c5', '🇰🇷 Tiếng Hàn cấp 5–6']].filter(([k]) => PLT.data[k] && Object.keys(PLT.data[k].days || {}).length); const zh = LG.length > 0;
    const cont = has || zh ? `<div class="hl"><img src="assets/img/logo-192.png" alt=""><div><b>Tiếp tục học</b><span>Chọn nhanh nơi bạn đang học dở</span></div></div><div class="pick pick1">${has ? `<a href="#/lop/${l}"><b>📚 Lớp ${l}</b><span>Học bài · Ôn tập · Kiểm tra</span><i>→</i></a>` : ''}${LG.map(([, r, t]) => `<a href="#/${r}"><b>${t}</b><span>Học tiếp lộ trình · 🔥 giữ chuỗi ngày</span><i>→</i></a>`).join('')}</div>`
      : `<div class="hl"><img src="assets/img/logo-192.png" alt=""><div><b>Bắt đầu thế nào?</b><span>Chỉ 3 bước, không cần đăng ký</span></div></div><ol class="steps"><li><b>Chọn khoá học</b> phù hợp bên dưới.</li><li><b>Chọn lớp, môn</b> hoặc ngày học.</li><li><b>Học – ôn – kiểm tra</b>, tiến độ tự lưu trên máy.</li></ol>`;
    app.innerHTML = `<section class="hero2"><div class="hw"><div>
        <div class="eyebrow">Miễn phí · Cổng học tập & luyện thi</div>
        <h1>${name ? 'Chào ' + esc(name) + '! ' : ''}Một cổng học tập, <em>nhiều khoá học</em>.</h1>
        <p class="lead">Ôn luyện theo SGK lớp 1–12, luyện thi chuyển cấp, bồi dưỡng học sinh giỏi và tự học ngoại ngữ Trung · Anh · Hàn — câu hỏi không giới hạn, đề có giờ làm bài, AI hỗ trợ chấm.</p>
        <div class="row"><a class="btn" href="#/khoa-hoc">🗂️ Xem các khoá học</a></div>
        <div class="facts"><span><b>${COURSES.length}</b> khoá học</span><span><b>149</b> môn phổ thông</span><span>Thi chuyển cấp · Nâng cao*</span><span><b>3 900+</b> bài học</span><span><b>AI</b> chấm tự luận</span><span>Tiến độ lưu ngay trên máy</span></div>
      </div>
      <div class="hcard">${cont}${PLT.ONB ? PLT.ONB.card() : ''}</div>
    </div></section>
      <h2 id="khoa-hoc">🗂️ Các khoá học</h2><div class="courses">${COURSES.map((c) => `<div class="course${c.wide ? ' wide' : ''}"><div class="ch"><span class="ci">${c.ic}</span><div><b>${c.ten}</b><em class="ctag${c.tag === 'Mới' ? ' new' : ''}">${c.tag}</em></div></div><p>${c.mo}</p><div class="cm">${c.meta.map((m) => `<span>${m}</span>`).join('')}</div>${c.parts ? `<div class="cparts">${c.parts.map(([i, t, d, h]) => `<a href="${h}"><span>${i}</span><b>${t}</b><small>${d}</small></a>`).join('')}</div>` : ''}<div class="cgo">${c.go.map(([h, t], i) => `<a class="btn${i ? ' ghost' : ''} small" href="${h}">${t}</a>`).join('')}</div></div>`).join('')}</div>`;
  }

  /* ---------------- Trang lớp: menu các môn ---------------- */
  async function grade(l) {
    l = +l; if (!(l >= 1 && l <= 12)) return home(); setLop(l); syncLop();
    app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › Lớp ${l}</div><h1>Lớp ${l} <small class="muted">· ${CAP(l)}</small></h1>
      <div class="lopnav">${Array.from({ length: 12 }, (_, i) => i + 1).map((x) => `<a href="#/lop/${x}" class="${x === l ? 'on' : ''}">${x}</a>`).join('')}</div>
      <h2>Các môn học lớp ${l} <small class="muted">· ${BOOKS[l].length} môn</small></h2>${subjGrid(l, 'hoc')}`;
  }

  /* ---------------- Học bài ---------------- */
  function learn(S, tid) {
    PLT.mark('hoc');
    const sid = S.id, t = S.topics.find((x) => x.id === +tid) || S.topics[0];
    const side = [1, 2].map((hk) => `<div class="hk">Học kì ${hk}</div>` + S.topics.filter((x) => x.hk === hk).map((x) => `<a class="tlink${x.id === t.id ? ' on' : ''}" href="#/hoc/${sid}/${x.id}"><span>${x.id}</span><b>${x.ten}</b><em>${stars((PLT.data.prog[progKey(S, x.id)] || {}).best)}</em></a>`).join('')).join('');
    app.innerHTML = crumb(S) + `
      <div class="learn"><nav class="side"><select class="sel mobile-only" id="tsel">${S.topics.map((x) => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${tname(S, x)}. ${x.ten}</option>`).join('')}</select><div class="desk-only">${side}</div></nav>
      <div class="lmain"><div class="thead"><span class="tag">${tname(S, t)} · Học kì ${t.hk}</span><h1>${t.ten}</h1></div>
      <div class="tabs"><button data-t="lt" class="on">📖 Lý thuyết</button>${(t.widgets || []).length ? '<button data-t="tt">🧩 Tương tác</button>' : ''}<button data-t="bt">✏️ Bài tập</button></div><div id="tab"></div></div></div>`;
    $('#tsel').onchange = (e) => (location.hash = `#/hoc/${sid}/${e.target.value}`);
    const items = S.bai.filter((b) => b.topic === t.id);
    const tabs = {
      lt() {
        $('#tab').innerHTML = `<div class="card theory">${t.lt}</div><h3>Các bài trong ${tname(S, t).toLowerCase()}</h3><div class="bai">${items.map((b) => `<button class="bitem" data-k="${b.k}"><span>${b.so ? 'Bài ' + b.so : '✦'}</span>${b.ten}<em>Luyện 5 câu ▶</em></button>`).join('')}</div>`;
        $('#tab').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const B = S.bai[+b.dataset.k]; runPractice($('#tab'), S, B.gens, 8, (B.so ? `Bài ${B.so}. ` : '') + B.ten, t.id); };
      },
      tt() { $('#tab').innerHTML = t.widgets.map((w, i) => `<div class="card"><h3>${PLT.widgets[w.split(':')[0]].title}</h3><div id="w${i}"></div></div>`).join(''); t.widgets.forEach((w, i) => { const [n, a] = w.split(':'); PLT.widgets[n].render($('#w' + i), a); }); $('#tab').onclick = null; },
      bt() { $('#tab').onclick = null; runPractice($('#tab'), S, t.gens, 12, 'Bài tập ' + tname(S, t).toLowerCase(), t.id); }
    };
    $('.tabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b)); tabs[b.dataset.t](); };
    tabs.lt();
  }
  function runPractice(box, S, gens, n, title, tid) {
    box.onclick = null;
    box.innerHTML = `<div class="card"><h3>${title}</h3><div id="pbox"></div></div>`;
    const T = tid ? S.topics.find((x) => x.id === tid) : null;
    const calc = isCalc(S, gens), qs0 = build(S, gens, n, T ? T.hk : 0, 0, false, T ? T.gens : null);
    PLT.Q.practice($('#pbox', box), mix2(S, qs0, calc ? Math.max(1, Math.round(n / 7)) : n >= 12 ? 1 : 0, lvOf(S, gens, T)), { onDone: (ok, tot) => tid && saveProg(S, tid, ok, tot), again: () => runPractice(box, S, gens, n, title, tid) });
  }

  /* ---------------- Ôn tập nhanh ---------------- */
  function quiz(S) {
    const all = [...new Set(S.topics.flatMap((t) => t.gens))];
    app.innerHTML = crumb(S, `Ôn tập nhanh · ${S.mon} ${S.lop}`) + `<h1>🎯 Ôn tập nhanh · ${S.mon} ${S.lop}</h1><p class="muted">Câu hỏi được tạo ngẫu nhiên – mỗi lượt một bộ đề khác, chấm ngay từng câu.</p>
      <div class="card row wrap"><label>Phạm vi <select class="sel" id="qs"><option value="all">Cả năm</option><option value="hk1">Học kì 1</option><option value="hk2">Học kì 2</option>${ncGens(S).length ? '<option value="nc">⭐ Nâng cao (bài khó)</option>' : ''}${S.topics.map((t) => `<option value="${t.id}">${tname(S, t)}. ${t.ten}</option>`).join('')}</select></label>
      <label>Số câu <select class="sel" id="qn"><option>15</option><option>20</option><option>30</option><option>40</option></select></label><button class="btn" id="qgo">Bắt đầu ▶</button></div><div id="qbox"></div>`;
    $('#qgo').onclick = () => {
      const v = $('#qs').value, n = +$('#qn').value;
      if (v === 'nc') { const box = $('#qbox'); box.innerHTML = '<div class="card"><h3>⭐ Bài tập nâng cao</h3><div id="pbox"></div></div>'; const go = () => PLT.Q.practice($('#pbox', box), build(S, [], n, 0, n), { again: go }); go(); return; }
      const gens = v === 'all' ? all : v === 'hk1' || v === 'hk2' ? [...new Set(S.topics.filter((t) => t.hk === +v[2]).flatMap((t) => t.gens))] : S.topics.find((t) => t.id === +v).gens;
      runPractice($('#qbox'), S, gens, n, $('#qs').selectedOptions[0].text, /^\d+$/.test(v) ? +v : null);
      $('#qbox').scrollIntoView({ behavior: 'smooth' });
    };
  }

  /* ---------------- Kiểm tra ---------------- */
  const range = (list) => { const a = list[0], z = list[list.length - 1]; const f = (b) => (b.so ? 'Bài ' + b.so : b.ten); return a === z ? f(a) : `${f(a)} → ${f(z)}`; };
  function testList(S, tab) {
    const sid = S.id; tab = tab || 'tuan';
    const best = (id) => { const r = PLT.data.tests.filter((x) => x.id === id); return r.length ? `<span class="pill">Cao nhất ${String(Math.max(...r.map((x) => x.diem))).replace('.', ',')}đ</span>` : ''; };
    let list = '';
    const DC = (S.decuong || []).find((d) => d.id === tab);
    if (DC) list = decuongHTML(S, DC, best);
    if (tab === 'tuan') list = S.weeks.map((w) => `<a class="tcard" href="#/thi/${sid}/w${w.tuan}"><b>Tuần ${w.tuan}</b><span class="muted small">${range(w.bai)}</span><span class="small">${w.bai.map((b) => b.ten).join(' · ')}</span><span class="meta">${S.lop <= 2 ? '10 câu · 15 phút' : '15 câu · 20 phút'} ${best(sid + ':w' + w.tuan)}</span></a>`).join('');
    if (tab === 'thang') list = S.months.map((m) => `<a class="tcard" href="#/thi/${sid}/m${m.thang}"><b>Tháng ${m.thang}</b><span class="muted small">Tuần ${m.tuan[0]}–${m.tuan[1]} · ${range(m.bai)}</span><span class="meta">${S.lop <= 2 ? '15 câu + 1 tự luận · 30 phút' : '20 câu + 1 tự luận · 35 phút'} ${best(sid + ':m' + m.thang)}</span></a>`).join('');
    if (tab === 'ky') list = S.terms.map((t) => `<a class="tcard" href="#/thi/${sid}/${t.id}"><b>${t.ten}</b><span class="muted small">${range(t.bai)}</span><span class="meta">${S.lop >= 6 ? '20 câu + 2 tự luận · 60 phút' : S.lop <= 2 ? '15 câu + 2 tự luận · 40 phút' : '20 câu + 2 tự luận · 45 phút'} ${best(sid + ':' + t.id)}</span></a>`).join('');
    app.innerHTML = crumb(S, `Kiểm tra · ${S.mon} ${S.lop}`) + `<h1>📝 Kiểm tra · ${S.mon} ${S.lop}</h1><p class="muted">Mỗi lần làm là một đề mới. Phân phối bài theo tuần/tháng là tham khảo, thầy cô/phụ huynh có thể điều chỉnh.</p>
      <div class="tabs"><a href="#/kiem-tra/${sid}/tuan" class="${tab === 'tuan' ? 'on' : ''}">Theo tuần</a><a href="#/kiem-tra/${sid}/thang" class="${tab === 'thang' ? 'on' : ''}">Theo tháng</a><a href="#/kiem-tra/${sid}/ky" class="${tab === 'ky' ? 'on' : ''}">Giữa kỳ – Cuối kỳ</a>${(S.decuong || []).map((d) => `<a href="#/kiem-tra/${sid}/${d.id}" class="${tab === d.id ? 'on' : ''}">📋 Đề cương HK${d.hk === 1 ? 'I' : 'II'}</a>`).join('')}${ncGens(S).length ? `<a href="#/nang-cao/${sid}">⭐ Đề nâng cao*</a>` : ''}</div>${DC ? list : `<div class="tgrid">${list}</div>`}`;
    if (DC) decuongWire();
  }
  /* ---------- Đề cương ôn tập (theo đề cương nhà trường): luyện từng ý, từng mục, đề tổng hợp ---------- */
  function decuongHTML(S, D, best) {
    const sid = S.id, base = `#/thi/${sid}/${D.id}`, f = D.full || { n: 20, es: 2, min: 45 };
    const muc = D.muc.map((m, i) => {
      let body = '';
      if (m.items) body += `<ul class="dclist">${m.items.map((it, j) => `<li><span>${it[0]}</span><a class="btn small" href="${base}-m${i}-${j}">Luyện 8 câu</a> ${best(sid + ':' + D.id + '-m' + i + '-' + j)}</li>`).join('')}</ul>`;
      if (m.tlv) body += `<ul class="dclist">${m.tlv.map((t, k) => `<li><span><b>Đề ${k + 1}:</b> ${t.replace(/^Viết /, 'viết ')}</span><a class="btn small" href="${base}-e${k}">Viết bài</a> ${best(sid + ':' + D.id + '-e' + k)}</li>`).join('')}</ul>`;
      if (m.doc) {
        const reads = S.bai.filter((b) => b.hk === D.hk && !/^Ôn tập/.test(b.ten));
        body += `<div class="dcread">${reads.map((b) => `<span class="pill">${b.ten}</span>`).join(' ')}</div>
          <div class="row wrap dctimer"><button class="btn small" data-dct>⏱️ Bấm giờ đọc 1 phút</button><b data-dcclock>01:00</b>
          <label>Số tiếng đọc được <input class="sel" type="number" min="0" style="width:90px" data-dcn></label><span data-dcres class="muted small">Đạt yêu cầu khi từ 70 tiếng/phút.</span></div>`;
      }
      const all = m.items ? `<a class="btn" href="${base}-m${i}">🎯 Luyện cả mục (10 câu)</a> ${best(sid + ':' + D.id + '-m' + i)}` : '';
      return `<div class="card dcmuc"><h3>${m.ten}</h3>${m.note ? `<p class="small">${m.note}</p>` : ''}${body}${all ? `<div class="row wrap">${all}</div>` : ''}</div>`;
    }).join('');
    return `<div class="card dchead"><h2>📋 ${D.ten}</h2><p class="muted">Bám đúng đề cương của trường. Bé luyện từng ý (8 câu), từng mục (10 câu), rồi làm đề tổng hợp. Mỗi lần làm là một đề mới.</p>
      <a class="btn" href="${base}">📝 Làm đề tổng hợp theo đề cương · ${f.n} câu${f.es ? ' + ' + f.es + ' tự luận' : ''} · ${f.min} phút</a> ${best(sid + ':' + D.id)}</div>${muc}`;
  }
  function decuongWire() {
    const bt = app.querySelector('[data-dct]'); if (!bt) return;
    const ck = app.querySelector('[data-dcclock]'), inp = app.querySelector('[data-dcn]'), res = app.querySelector('[data-dcres]'); let tm = null;
    bt.onclick = () => { clearInterval(tm); let t = 60; ck.textContent = '01:00'; bt.textContent = '⏹️ Dừng'; tm = setInterval(() => { t--; ck.textContent = '00:' + String(t).padStart(2, '0'); if (t <= 0 || !document.body.contains(bt)) { clearInterval(tm); bt.textContent = '⏱️ Bấm giờ lại'; ck.textContent = 'Hết giờ!'; } }, 1000); bt.onclick = () => { clearInterval(tm); bt.textContent = '⏱️ Bấm giờ lại'; decuongWire(); }; };
    inp.oninput = () => { const v = +inp.value; res.className = 'small'; res.innerHTML = !inp.value ? 'Đạt yêu cầu khi từ 70 tiếng/phút.' : v >= 70 ? `✅ <b>Đạt</b> – ${v} tiếng/phút. Giỏi lắm!` : `🔁 ${v} tiếng/phút – cần luyện thêm ${70 - v} tiếng nữa.`; };
  }
  function takeDecuong(S, D, m) {
    const sid = S.id, code = m[0]; let title, qs, min;
    const f = D.full || { n: 20, es: 2, min: 45 }, pool = D.essays || (S.essays && (S.essays[D.hk] || S.essays[1])) || [];
    if (m[5] != null) { const k = +m[5]; if (!D.essays || !D.essays[k]) return testList(S, D.id); title = `Tập làm văn – Đề ${k + 1}`; qs = [D.essays[k]()]; min = 20;
    } else if (m[3] != null) {
      const M = D.muc[+m[3]]; if (!M || !M.items) return testList(S, D.id);
      const it = m[4] != null ? M.items[+m[4]] : null; if (m[4] != null && !it) return testList(S, D.id);
      const gens = it ? it[1] : [...new Set(M.items.flatMap((x) => x[1]))];
      title = it ? `Ôn: ${it[0]}` : `Ôn: ${M.ten}`; qs = mix2(S, build(S, gens, it ? 8 : 10, D.hk, 0, false, gens), isCalc(S, gens) ? (it ? 1 : 2) : it ? 0 : 1, lvOf(S, gens, null)); min = it ? 10 : 15;
    } else {
      const gens = [...new Set(D.muc.flatMap((x) => (x.items || []).flatMap((y) => y[1])))];
      title = `Đề tổng hợp – ${D.ten.replace(/^Đề cương ôn tập /, '')}`; min = f.min;
      qs = mix2(S, build(S, gens, f.n, D.hk, advCount(S, 't'), false, gens), 3, lvOf(S, gens, null)).concat(shuffle(pool).slice(0, f.es).map((g) => g()));
    }
    app.innerHTML = crumb(S, `<a href="#/kiem-tra/${sid}/${D.id}">Đề cương HK${D.hk === 1 ? 'I' : 'II'}</a> › ${title}`) + `<h1>${title} <small class="muted">· ${S.mon} ${S.lop}</small></h1><div id="ebox"></div>`;
    active = PLT.Q.exam($('#ebox'), { id: sid + ':' + code, subject: S.id, title: `${title} – ${S.mon} ${S.lop}`, questions: qs, minutes: min, again: () => takeTest(S, code), back: () => (location.hash = `#/kiem-tra/${sid}/${D.id}`) });
  }
  function takeTest(S, code) {
    const sid = S.id; let cfg; const big = S.lop >= 6;
    const dcm = /^(dc\d+)(?:-m(\d+)(?:-(\d+))?|-e(\d+))?$/.exec(code || '');
    if (dcm) { const D = (S.decuong || []).find((d) => d.id === dcm[1]); if (!D) return testList(S); return takeDecuong(S, D, [code, dcm[1], null, dcm[2], dcm[3], dcm[4]]); }
    if (/^nc\d+$/.test(code)) { const k = +code.slice(2), hk = k <= 3 ? 1 : k <= 6 ? 2 : 0; cfg = { title: `Đề nâng cao* số ${k}`, gens: [], n: S.lop <= 2 ? 10 : 15, min: S.lop <= 2 ? 30 : S.lop <= 5 ? 45 : 60, essays: 0, hk, nc: true };
    } else if (code[0] === 'w') { const w = S.weeks.find((x) => x.tuan === +code.slice(1)); if (!w) return testList(S); cfg = { title: `Kiểm tra tuần ${w.tuan}`, lv: maxSo(w.bai), gens: [...new Set(w.bai.flatMap((b) => b.gens))], n: S.lop <= 2 ? 10 : 15, min: S.lop <= 2 ? 15 : 20, essays: 0, hk: w.bai[0].hk };
    } else if (code[0] === 'm') { const m = S.months.find((x) => x.thang === +code.slice(1)); if (!m) return testList(S); cfg = { title: `Kiểm tra tháng ${m.thang}`, lv: maxSo(m.bai), gens: [...new Set(m.bai.flatMap((b) => b.gens))], n: S.lop <= 2 ? 15 : 20, min: S.lop <= 2 ? 30 : 35, essays: 1, hk: m.bai[m.bai.length - 1].hk };
    } else { const t = S.terms.find((x) => x.id === code); if (!t) return testList(S); cfg = { title: t.ten, lv: maxSo(t.bai), gens: [...new Set(t.bai.flatMap((b) => b.gens))], n: S.lop <= 2 ? 15 : 20, min: big ? 60 : S.lop <= 2 ? 40 : 45, essays: 2, hk: t.essay }; }
    const pool = (S.essays && (S.essays[cfg.hk] || S.essays[1])) || [];
    const es = shuffle(pool).slice(0, cfg.essays).map((f) => f());
    const qs = cfg.nc ? build(S, [], cfg.n, cfg.hk, cfg.n, true) : mix2(S, build(S, cfg.gens, cfg.n, code === 'ck2' ? 0 : cfg.hk, advCount(S, code[0] === 'w' ? 'w' : code[0] === 'm' ? 'm' : 't')), code[0] === 'w' ? 2 : 3, cfg.lv || 81).concat(es);
    const backTo = cfg.nc ? 'nang-cao' : 'kiem-tra';
    app.innerHTML = crumb(S, `<a href="#/${backTo}/${sid}">${cfg.nc ? 'Nâng cao*' : 'Kiểm tra'}</a> › ${cfg.title}`) + `<h1>${cfg.title} <small class="muted">· ${S.mon} ${S.lop}</small></h1><div id="ebox"></div>`;
    active = PLT.Q.exam($('#ebox'), { id: sid + ':' + code, subject: S.id, title: `${cfg.title} – ${S.mon} ${S.lop}`, questions: qs, minutes: cfg.min, again: () => takeTest(S, code), back: () => (location.hash = `#/${backTo}/${sid}`) });
  }

  /* ---------------- Thi chuyển cấp (đề tổng hợp nhiều lớp) ---------------- */
  // parts: [mã môn, tỉ lệ câu]; nc: số câu nâng cao; es: số câu tự luận (lấy từ môn đầu tiên)
  const CC = [
    { id: 'vao6', ten: 'Thi vào lớp 6', ic: '🎒', mo: 'Ôn thi vào lớp 6 (trường chất lượng cao): kiến thức lớp 3 – 5, trọng tâm lớp 5.', mons: [
      { k: 'toan', mon: 'Toán', parts: [['toan-5', 0.6], ['toan-4', 0.25], ['toan-3', 0.15]], n: 25, nc: 5, es: 1, min: 60 },
      { k: 'tv', mon: 'Tiếng Việt', parts: [['tieng-viet-5', 0.7], ['tieng-viet-4', 0.3]], n: 25, nc: 4, es: 1, min: 60 },
      { k: 'ta', mon: 'Tiếng Anh', parts: [['tieng-anh-5', 0.7], ['tieng-anh-4', 0.3]], n: 30, nc: 5, es: 0, min: 45 }] },
    { id: 'vao10', ten: 'Tuyển sinh vào lớp 10', ic: '🏫', mo: 'Ôn thi vào lớp 10: kiến thức THCS, trọng tâm lớp 9.', mons: [
      { k: 'toan', mon: 'Toán', parts: [['toan-9', 0.65], ['toan-8', 0.2], ['toan-7', 0.15]], n: 25, nc: 5, es: 2, min: 90 },
      { k: 'van', mon: 'Ngữ văn', parts: [['ngu-van-9', 0.7], ['ngu-van-8', 0.3]], n: 15, nc: 3, es: 2, min: 120 },
      { k: 'ta', mon: 'Tiếng Anh', parts: [['tieng-anh-9', 0.7], ['tieng-anh-8', 0.2], ['tieng-anh-7', 0.1]], n: 40, nc: 6, es: 0, min: 60 }] },
    { id: 'thpt', ten: 'Tốt nghiệp THPT', ic: '🎓', mo: 'Ôn thi tốt nghiệp THPT theo cấu trúc mới: phần trắc nghiệm, đúng/sai, trả lời ngắn; kiến thức lớp 10 – 12, trọng tâm lớp 12.', mons: [
      { k: 'toan', mon: 'Toán', parts: [['toan-12', 0.55], ['toan-11', 0.3], ['toan-10', 0.15]], n: 22, nc: 4, es: 0, min: 90 },
      { k: 'van', mon: 'Ngữ văn', parts: [['ngu-van-12', 0.7], ['ngu-van-11', 0.3]], n: 10, nc: 2, es: 2, min: 120 },
      { k: 'ta', mon: 'Tiếng Anh', parts: [['tieng-anh-12', 0.6], ['tieng-anh-11', 0.25], ['tieng-anh-10', 0.15]], n: 40, nc: 6, es: 0, min: 50 },
      { k: 'ly', mon: 'Vật lí', parts: [['vat-li-12', 0.6], ['vat-li-11', 0.3], ['vat-li-10', 0.1]], n: 28, nc: 4, es: 0, min: 50 },
      { k: 'hoa', mon: 'Hoá học', parts: [['hoa-hoc-12', 0.6], ['hoa-hoc-11', 0.3], ['hoa-hoc-10', 0.1]], n: 28, nc: 4, es: 0, min: 50 },
      { k: 'sinh', mon: 'Sinh học', parts: [['sinh-hoc-12', 0.6], ['sinh-hoc-11', 0.25], ['sinh-hoc-10', 0.15]], n: 28, nc: 4, es: 0, min: 50 },
      { k: 'su', mon: 'Lịch sử', parts: [['lich-su-12', 0.6], ['lich-su-11', 0.25], ['lich-su-10', 0.15]], n: 28, nc: 0, es: 0, min: 50 },
      { k: 'dia', mon: 'Địa lí', parts: [['dia-li-12', 0.6], ['dia-li-11', 0.25], ['dia-li-10', 0.15]], n: 28, nc: 0, es: 0, min: 50 },
      { k: 'gdktpl', mon: 'Giáo dục kinh tế và pháp luật', parts: [['gdktpl-12', 0.6], ['gdktpl-11', 0.25], ['gdktpl-10', 0.15]], n: 28, nc: 0, es: 0, min: 50 }] },
    { id: 'hsg', ten: 'Học sinh giỏi', ic: '🏆', mo: 'Đề toàn câu nâng cao, suy luận nhiều bước – bồi dưỡng học sinh giỏi các cấp.', mons: [
      { k: 'toan5', mon: 'Toán 5', parts: [['toan-5', 0.7], ['toan-4', 0.3]], n: 15, nc: 15, es: 0, min: 60 },
      { k: 'tv5', mon: 'Tiếng Việt 5', parts: [['tieng-viet-5', 0.7], ['tieng-viet-4', 0.3]], n: 15, nc: 15, es: 0, min: 60 },
      { k: 'ta5', mon: 'Tiếng Anh 5', parts: [['tieng-anh-5', 0.7], ['tieng-anh-4', 0.3]], n: 15, nc: 15, es: 0, min: 45 },
      { k: 'toan9', mon: 'Toán 9', parts: [['toan-9', 0.6], ['toan-8', 0.4]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'van9', mon: 'Ngữ văn 9', parts: [['ngu-van-9', 0.7], ['ngu-van-8', 0.3]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'ta9', mon: 'Tiếng Anh 9', parts: [['tieng-anh-9', 0.7], ['tieng-anh-8', 0.3]], n: 15, nc: 15, es: 0, min: 60 },
      { k: 'khtn9', mon: 'KHTN 9', parts: [['khtn-9', 0.6], ['khtn-8', 0.4]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'toan12', mon: 'Toán 12', parts: [['toan-12', 0.6], ['toan-11', 0.4]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'ly12', mon: 'Vật lí 12', parts: [['vat-li-12', 0.6], ['vat-li-11', 0.4]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'hoa12', mon: 'Hoá học 12', parts: [['hoa-hoc-12', 0.6], ['hoa-hoc-11', 0.4]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'sinh12', mon: 'Sinh học 12', parts: [['sinh-hoc-12', 0.6], ['sinh-hoc-11', 0.4]], n: 15, nc: 15, es: 0, min: 90 },
      { k: 'ta12', mon: 'Tiếng Anh 12', parts: [['tieng-anh-12', 0.6], ['tieng-anh-11', 0.4]], n: 15, nc: 15, es: 0, min: 60 }] }
  ];
  const CC_DE = 6;
  const ccBest = (id) => { const r = PLT.data.tests.filter((x) => x.id === id); return r.length ? `<span class="pill">Cao nhất ${String(Math.max(...r.map((x) => x.diem))).replace('.', ',')}đ</span>` : ''; };
  const ccMeta = (m) => `${m.nc >= m.n ? m.n + ' câu nâng cao' : m.n + ' câu' + (m.es ? ' + ' + m.es + ' tự luận' : '')} · ${m.min} phút`;
  function ccHome() {
    app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › Thi chuyển cấp</div><h1>🎓 Thi chuyển cấp & đề tổng hợp</h1>
      <p class="muted">Mỗi lần làm là một đề mới, lấy kiến thức nhiều lớp theo tỉ lệ (lớp cuối cấp nhiều nhất), có câu nâng cao ở cuối đề và lời giải chi tiết. Đề do PLT-Edu tự biên soạn, mang tính luyện tập.</p>
      ${CC.map((e) => `<h2>${e.ic} ${e.ten}</h2><p class="muted small">${e.mo}</p><div class="subjects">${e.mons.map((m) => `<a class="subj" href="#/chuyen-cap/${e.id}/${m.k}"><div class="si">${e.ic}</div><b>${m.mon}</b><span class="muted small">${ccMeta(m)}</span></a>`).join('')}</div>`).join('')}`;
    window.scrollTo(0, 0);
  }
  function ccList(e, m) {
    const nm = `${e.ten} · ${m.mon}`;
    const lops = m.parts.map(([sid, w]) => `${CATALOG[sid] ? CATALOG[sid].mon + ' ' + CATALOG[sid].lop : sid} (${Math.round(w * 100)}%)`).join(', ');
    app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/chuyen-cap">Thi chuyển cấp</a> › ${nm}</div><h1>${e.ic} ${nm}</h1>
      <div class="card ncintro"><b>Phạm vi kiến thức:</b> ${lops}.${m.nc && m.nc < m.n ? ` Có ${m.nc} câu nâng cao cuối đề.` : ''}${e.id === 'thpt' ? ' Câu hỏi xếp theo thứ tự: trắc nghiệm nhiều lựa chọn → đúng/sai → trả lời ngắn.' : ''}</div>
      <div class="tgrid">${Array.from({ length: CC_DE }, (_, i) => i + 1).map((k) => `<a class="tcard${m.nc >= m.n ? ' ncard' : ''}" href="#/chuyen-cap/${e.id}/${m.k}/${k}"><b>📝 Đề luyện số ${k}</b><span class="muted small">${m.mon}</span><span class="meta">${ccMeta(m)} ${ccBest(`cc:${e.id}:${m.k}:${k}`)}</span></a>`).join('')}</div>`;
    window.scrollTo(0, 0);
  }
  async function ccTake(e, m, k, my) {
    app.innerHTML = '<p class="muted">Đang tạo đề…</p>';
    const Ss = []; for (const [sid] of m.parts) { const S = await ensure(sid); if (my !== seq) return; if (S) Ss.push(S); }
    if (!Ss.length) { app.innerHTML = '<div class="card">Không tải được dữ liệu đề. Kiểm tra kết nối và tải lại trang.</div>'; return; }
    const nNC = Math.min(m.nc, Ss.reduce((a, S) => a + (ncGens(S).length ? m.n : 0), 0)), nBase = m.n - nNC;
    let base = [], left = nBase;
    m.parts.forEach(([sid, w], i) => { const S = PLT.subjects[sid]; if (!S || !left) return; const c = i === m.parts.length - 1 ? left : Math.min(left, Math.round(nBase * w)); left -= c; if (c) base = base.concat(build(S, Object.keys(S.gens).filter((g) => !isNC(g)), c, 0, 0)); });
    let adv = [], la = nNC; const withNC = Ss.filter((S) => ncGens(S).length);
    withNC.forEach((S, i) => { if (!la) return; const c = i === withNC.length - 1 ? la : Math.max(1, Math.round(nNC * (m.parts.find((p) => p[0] === S.id) || [0, 0.5])[1])); const cc = Math.min(la, c); la -= cc; adv = adv.concat(build(S, [], cc, 0, cc, nNC >= m.n)); });
    const grp = (q) => (q.type === 'mc' ? 0 : /^tf/.test(q.type) ? 1 : q.type === 'fill' ? 2 : 1);
    base = e.id === 'thpt' ? base.sort((a, b) => grp(a) - grp(b)) : shuffle(base);
    const S0 = Ss[0], pool = shuffle([].concat((S0.essays || {})[1] || [], (S0.essays || {})[2] || []));
    const es = pool.slice(0, m.es).map((f) => f());
    const title = `${e.ten} · ${m.mon} – Đề luyện số ${k}`;
    app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/chuyen-cap">Thi chuyển cấp</a> › <a href="#/chuyen-cap/${e.id}/${m.k}">${e.ten} · ${m.mon}</a> › Đề số ${k}</div><h1>${e.ic} ${title}</h1><div id="ebox"></div>`;
    active = PLT.Q.exam($('#ebox'), { id: `cc:${e.id}:${m.k}:${k}`, subject: S0.id, title, questions: base.concat(adv, es), minutes: m.min, again: () => ccTake(e, m, k, seq), back: () => (location.hash = `#/chuyen-cap/${e.id}/${m.k}`) });
  }
  async function chuyenCap(p, my) {
    const e = CC.find((x) => x.id === p[1]); if (!e) return ccHome();
    const m = e.mons.find((x) => x.k === p[2]); if (!m) return ccHome();
    if (p[3]) return ccTake(e, m, +p[3] || 1, my);
    ccList(e, m);
  }

  /* ---------------- Nâng cao* (bồi dưỡng học sinh giỏi) ---------------- */
  const NC_MON = ['Toán', 'Tiếng Việt', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên', 'Vật lí', 'Hoá học', 'Sinh học'];
  function advanced(S) {
    const sid = S.id, h1 = ncGens(S, 1).length, h2 = ncGens(S, 2).length;
    if (!h1 && !h2) { app.innerHTML = crumb(S, 'Nâng cao*') + `<div class="card">Môn này chưa có phần nâng cao. Hiện đã có cho: ${NC_MON.join(', ')}.</div>`; return; }
    const n = S.lop <= 2 ? 10 : 15, min = S.lop <= 2 ? 30 : S.lop <= 5 ? 45 : 60;
    const best = (id) => { const r = PLT.data.tests.filter((x) => x.id === id); return r.length ? `<span class="pill">Cao nhất ${String(Math.max(...r.map((x) => x.diem))).replace('.', ',')}đ</span>` : ''; };
    const de = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((k) => (k <= 3 ? h1 : k <= 6 ? h2 : 1)).map((k) => `<a class="tcard ncard" href="#/thi/${sid}/nc${k}"><b>⭐ Đề nâng cao* số ${k}</b><span class="muted small">${k <= 3 ? 'Kiến thức học kì 1' : k <= 6 ? 'Kiến thức học kì 2' : 'Kiến thức cả năm'} · toàn câu suy luận, nâng cao</span><span class="meta">${n} câu · ${min} phút ${best(sid + ':nc' + k)}</span></a>`).join('');
    app.innerHTML = crumb(S, 'Nâng cao*') + `<h1>⭐ Nâng cao* <small class="muted">· ${S.mon} ${S.lop}</small></h1>
      <div class="card ncintro"><b>Dành cho học sinh khá, giỏi và ôn thi học sinh giỏi.</b> Các câu hỏi đòi hỏi suy luận nhiều bước; làm xong bấm xem đáp án để đọc lời giải chi tiết.</div>
      <div class="card row wrap"><label>Luyện tập nâng cao <select class="sel" id="ncs">${h1 ? '<option value="1">Học kì 1</option>' : ''}${h2 ? '<option value="2">Học kì 2</option>' : ''}<option value="0">Cả năm</option></select></label><button class="btn" id="ncgo">⭐ Bắt đầu (10 câu)</button></div>
      <div id="ncbox"></div><h2>📝 Đề nâng cao* (tính giờ)</h2><div class="tgrid">${de}</div>`;
    $('#ncgo').onclick = () => { const hk = +$('#ncs').value; const box = $('#ncbox'); box.innerHTML = '<div class="card"><div id="pbox"></div></div>'; const go = () => PLT.Q.practice($('#pbox', box), build(S, [], 10, hk, 10, true), { again: go }); go(); box.scrollIntoView({ behavior: 'smooth' }); };
  }

  /* ---------------- Tiến độ ---------------- */
  async function progress() {
    app.innerHTML = '<p class="muted">Đang tải…</p>';
    const used = new Set(Object.keys(PLT.data.prog).map((k) => k.split(':')[0]).concat(PLT.data.tests.map((x) => x.subject || '')));
    if (sidOf(curLop())) used.add(sidOf(curLop()));
    const subs = (await Promise.all([...used].filter((s) => CATALOG[s]).map(ensure))).filter(Boolean).sort((a, b) => a.lop - b.lop);
    const rows = subs.map((S) => `<div class="card"><h3>${S.icon} ${S.mon} ${S.lop}</h3><table class="dtable full"><tr><th>Chủ đề / Chương</th><th>Kết quả tốt nhất</th><th>Số lượt</th></tr>${S.topics.map((t) => { const p = PLT.data.prog[progKey(S, t.id)]; return `<tr><td><a href="#/hoc/${S.id}/${t.id}">${t.id}. ${t.ten}</a></td><td>${stars(p && p.best)} ${p ? p.best + '%' : ''}</td><td>${p ? p.n : 0}</td></tr>`; }).join('')}</table></div>`).join('');
    const tests = PLT.data.tests.length ? `<table class="dtable full"><tr><th>Ngày</th><th>Bài kiểm tra</th><th>Điểm</th></tr>${PLT.data.tests.map((x) => `<tr><td>${new Date(x.ngay).toLocaleString('vi-VN')}</td><td>${esc(x.ten)}</td><td><b>${String(x.diem).replace('.', ',')}</b></td></tr>`).join('')}</table>` : '<p class="muted">Chưa làm bài kiểm tra nào.</p>';
    app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › Tiến độ</div><h1>📈 Tiến độ học tập</h1><div class="card"><h3>Lịch sử kiểm tra</h3>${tests}</div>${rows}<p class="muted small">Dữ liệu lưu trên trình duyệt của máy này.</p>`;
  }

  /* ---------------- Cài đặt ---------------- */
  function settings() {
    const S = PLT.data.settings; const d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = `<div class="mbox"><h2>⚙️ Cài đặt</h2><label>Tên học sinh<input class="inp" id="sname" value="${esc(S.name)}"></label>
      <label>Lớp đang học<select class="inp" id="slop">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i + 1 === curLop() ? 'selected' : ''}>Lớp ${i + 1}</option>`).join('')}</select></label>
      <label>Khóa Gemini API (để AI chấm tự luận)<input class="inp" id="skey" type="password" value="${esc(S.apiKey)}" placeholder="AIza…"></label>
      <p class="muted small">Lấy khóa miễn phí tại aistudio.google.com → Get API key. Khóa chỉ lưu trên trình duyệt máy này. Không có khóa thì tự luận được chấm sơ bộ theo đáp số.</p>
      <label>Mô hình AI<input class="inp" id="smodel" value="${esc(S.model)}"></label>
      <div class="row"><button class="btn" id="ssave">Lưu</button><button class="btn ghost" id="stest">Thử kết nối AI</button><button class="btn ghost" id="sclose">Đóng</button></div><div id="smsg" class="small"></div>
      <hr><button class="btn ghost small" id="sreset">Xóa toàn bộ tiến độ trên máy này</button></div>`;
    document.body.appendChild(d);
    const read = () => { S.name = $('#sname', d).value.trim(); S.apiKey = $('#skey', d).value.trim(); S.model = $('#smodel', d).value.trim() || 'gemini-2.5-flash'; setLop($('#slop', d).value); PLT.save(); };
    $('#ssave', d).onclick = () => { read(); d.remove(); syncLop(); route(); };
    $('#sclose', d).onclick = () => d.remove();
    d.onclick = (e) => { if (e.target === d) d.remove(); };
    $('#stest', d).onclick = async () => {
      read(); $('#smsg', d).textContent = 'Đang thử…';
      const q = PLT.U.essay('Tính 25 + 17', 1, '25 + 17 = 42', [42]);
      const g = await PLT.Q.aiGrade([{ q, resp: '25 + 17 = 42' }]);
      $('#smsg', d).innerHTML = g[0].src === 'ai' ? `<span class="ok">✔ Kết nối AI thành công (${g[0].diem}/1 điểm: ${esc(g[0].nhan_xet)})</span>` : `<span class="bad">✘ Chưa kết nối được AI. ${esc(g[0].nhan_xet)}</span>`;
    };
    $('#sreset', d).onclick = () => { if (confirm('Xóa toàn bộ tiến độ và lịch sử kiểm tra?')) { PLT.data.prog = {}; PLT.data.tests = []; PLT.save(); d.remove(); route(); } };
  }

  /* ---------------- Chọn môn (khi chưa chọn môn cho lớp) ---------------- */
  function subjGrid(l, mode) {
    const list = mode === 'nang-cao' ? BOOKS[l].filter((m) => NC_MON.includes(m)) : BOOKS[l];
    return `<div class="subjects">${list.map((m) => { const cid = cidOf(l, m), has = !!cid; return `<${has ? `a href="#/${mode}/${cid}"` : 'div'} class="subj${has ? '' : ' soon'}"><div class="si">${ICON[m] || '📘'}</div><b>${m} ${l}</b><span class="muted small">${has ? { hoc: 'Học bài, lý thuyết, bài tập', 'on-tap': 'Ôn tập câu hỏi ngẫu nhiên', 'kiem-tra': 'Đề tuần, tháng, học kì', 'nang-cao': 'Bài khó, đề nâng cao, bồi dưỡng HSG' }[mode] : 'Đang biên soạn – sắp có'}</span></${has ? 'a' : 'div'}>`; }).join('')}</div>`;
  }
  function pickSubject(mode) {
    if (!hasLop()) {
      const t0 = { hoc: '📚 Học bài', 'on-tap': '🎯 Ôn tập', 'kiem-tra': '📝 Kiểm tra', 'nang-cao': '⭐ Nâng cao*' }[mode];
      app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › ${t0.slice(2)}</div><h1>${t0}</h1><p class="muted">Bạn đang học lớp mấy?</p><div class="grades">${Array.from({ length: 12 }, (_, i) => `<button class="grade" data-l="${i + 1}"><span>Lớp</span><b>${i + 1}</b><em>${BOOKS[i + 1].length} môn</em></button>`).join('')}</div>`;
      app.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { setLop(b.dataset.l); syncLop(); pickSubject(mode); }));
      window.scrollTo(0, 0); return;
    }
    const l = curLop(), t = { hoc: '📚 Học bài', 'on-tap': '🎯 Ôn tập', 'kiem-tra': '📝 Kiểm tra', 'nang-cao': '⭐ Nâng cao*' }[mode];
    app.innerHTML = `<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/lop/${l}">Lớp ${l}</a> › ${t.slice(2)}</div><h1>${t} · Lớp ${l}</h1><p class="muted">Chọn môn học:</p>${subjGrid(l, mode)}`;
    window.scrollTo(0, 0);
  }

  /* ---------------- Điều hướng ---------------- */
  let seq = 0;
  async function route() {
    if (active) { active.stop(); active = null; }
    if (PLT.LANG) PLT.LANG.stop();
    const my = ++seq;
    const p = (location.hash.replace(/^#\/?/, '') || '').split('/').map(decodeURIComponent);
    const lb = $('.lopbox'); if (lb) lb.classList.toggle('on', p[0] === 'lop');
    markNav();
    const needS = ['hoc', 'on-tap', 'kiem-tra', 'thi', 'nang-cao'].includes(p[0]);
    let S = null;
    if (needS && !p[1]) { pickSubject(p[0] === 'thi' ? 'kiem-tra' : p[0]); return; }
    if (needS) {
      const sid = p[1];
      app.innerHTML = '<p class="muted">Đang tải bài học…</p>';
      S = await ensure(sid); if (my !== seq) return;
      if (!S) { app.innerHTML = '<div class="card">Không tải được môn học này. Kiểm tra lại kết nối hoặc tải lại trang.</div>'; return; }
      setLast(S); if (!hasLop() || S.lop !== curLop()) setLop(S.lop); syncLop();
    }
    switch (p[0]) {
      case 'lop': await grade(p[1]); break;
      case 'hoc': learn(S, p[2]); break;
      case 'on-tap': quiz(S); break;
      case 'kiem-tra': testList(S, p[2]); break;
      case 'thi': takeTest(S, p[2]); break;
      case 'nang-cao': advanced(S); break;
      case 'chuyen-cap': await chuyenCap(p, my); break;
      case 'tien-do': await progress(); break;
      case 'lo-trinh': PLT.ONB.render(); break;
      case 'xep-hang': await PLT.DASH.board(app); if (my !== seq) return; break;
      case 'quan-tri': PLT.ADMIN.render(app); break;
      case 'tri-nao': PLT.BRAIN.render(app, p[1]); break;
      case 'lo-trinh-hoc': await PLT.DASH.path(app, p); if (my !== seq) return; break;
      case 'ngoai-ngu': case 'tieng-trung': case 'tieng-anh': case 'tieng-han': {
        app.innerHTML = '<p class="muted">Đang tải bài học ngoại ngữ…</p>';
        const ok = await langLoad(); if (my !== seq) return;
        if (!ok) { app.innerHTML = '<div class="card">Không tải được module Ngoại ngữ. Kiểm tra kết nối và tải lại trang.</div>'; break; }
        await PLT.LANG.route(app, p); if (my !== seq) return; break;
      }
      case 'khoa-hoc': home(true); { const k = $('#khoa-hoc'); if (k) setTimeout(() => k.scrollIntoView({ behavior: 'smooth' }), 50); } return;
      default: home();
    }
    window.scrollTo(0, 0);
  }
  function markNav() {
    const p = (location.hash.replace(/^#\/?/, '') || '').split('/');
    const r = p[0] === 'thi' ? (/^nc/.test(p[2] || '') ? 'nang-cao' : 'kiem-tra') : /^tieng-(trung|anh|han)$/.test(p[0]) ? 'ngoai-ngu' : p[0] || '';
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('on', (a.dataset.r || '') === r));
    const dd = $('#ddHoc'); if (dd) dd.classList.toggle('on', ['hoc', 'on-tap', 'kiem-tra', 'nang-cao', 'chuyen-cap'].includes(r));
    if (PLT.DASH) PLT.DASH.side();
  }
  function syncLop() {
    const l = curLop(), s = sidOf(l);
    const G = [['hoc', '📚', 'Học bài', 'Lý thuyết ngắn gọn theo SGK'], ['on-tap', '🎯', 'Ôn tập', 'Câu hỏi ngẫu nhiên không giới hạn'], ['kiem-tra', '📝', 'Kiểm tra', 'Đề tuần, tháng, giữa kỳ, cuối kỳ'], ['nang-cao', '⭐', 'Nâng cao*', 'Bồi dưỡng học sinh giỏi'], ['chuyen-cap', '🎓', 'Chuyển cấp', 'Vào lớp 6, lớp 10, tốt nghiệp THPT']];
    $('#nav').innerHTML = `<a href="#/" data-r="" title="Trang chủ">🏠 <span>Trang chủ</span></a><div class="dd" id="ddHoc"><button type="button" class="ddb" aria-haspopup="true" aria-expanded="false" title="Học tập lớp 1–12">📚 <span>Học tập</span><b>▾</b></button><div class="ddm" role="menu">${G.map(([r, i, t, d]) => `<a role="menuitem" href="${r === 'chuyen-cap' ? '#/chuyen-cap' : modePath(r, l)}" data-r="${r}"><em>${i}</em><span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div></div><a href="#/ngoai-ngu" data-r="ngoai-ngu" title="Ngoại ngữ: Trung · Anh · Hàn">🌏 <span>Ngoại ngữ</span></a><a href="ai/" data-r="ai" title="AI Edu: học dùng trí tuệ nhân tạo an toàn">🤖 <span>AI Edu</span></a><a href="#/tien-do" data-r="tien-do" title="Tiến độ học tập">📈 <span>Tiến độ</span></a>`;
    const dd = $('#ddHoc'), db = dd.querySelector('.ddb');
    db.onclick = (e) => { e.stopPropagation(); const o = !dd.classList.contains('open'); dd.classList.toggle('open', o); db.setAttribute('aria-expanded', o); };
    dd.querySelectorAll('.ddm a').forEach((a) => a.addEventListener('click', () => { dd.classList.remove('open'); db.setAttribute('aria-expanded', 'false'); }));
    const sel = $('#lopSel'); if (sel) sel.value = hasLop() ? l : '';
    const ic = $('#lopIc'); if (ic) ic.href = hasLop() ? `#/lop/${l}` : '#/hoc';
    markNav();
  }
  function nav() {
    const top = $('.top .in');
    // Một ô chọn lớp duy nhất: bấm biểu tượng 🏫 để mở trang lớp, chọn lớp khác thì chuyển ngay
    const box = document.createElement('div'); box.className = 'lopbox';
    box.innerHTML = `<a id="lopIc" class="lopic" href="${hasLop() ? '#/lop/' + curLop() : '#/hoc'}" title="Mở trang lớp">🏫</a><select id="lopSel" class="lopsel" title="Chọn lớp" aria-label="Chọn lớp"><option value="" disabled hidden>Chọn lớp</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Lớp ${i + 1}</option>`).join('')}</select>`;
    top.insertBefore(box, $('#nav').nextSibling); const sel = $('#lopSel');
    document.addEventListener('click', (e) => { const d = $('#ddHoc'); if (d && !d.contains(e.target)) { d.classList.remove('open'); d.querySelector('.ddb').setAttribute('aria-expanded', 'false'); } });
    sel.onchange = () => { setLop(sel.value); syncLop(); location.hash = `#/lop/${sel.value}`; };
    $('#gear').onclick = settings; syncLop();
  }
  // Bong bóng "Quay lại" nổi ở góc dưới bên phải (biểu tượng logo) – không cần tìm nút Back của trình duyệt
  const stack = [location.hash || '#/']; const back = document.createElement('button');
  back.className = 'backfab'; back.type = 'button'; back.title = 'Quay lại trang trước'; back.setAttribute('aria-label', 'Quay lại');
  back.innerHTML = '<img src="assets/img/logo-96.png" alt=""><span>←</span>';
  back.onclick = () => { if (stack.length > 1) history.back(); else location.hash = '#/'; };
  document.body.appendChild(back);
  const fab = () => { const h = location.hash.replace(/^#\/?/, ''); back.hidden = !h; document.body.classList.toggle('in-exam', h.startsWith('thi/')); };
  window.addEventListener('hashchange', () => { const h = location.hash || '#/'; if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else stack.push(h); fab(); });
  fab();
  window.addEventListener('hashchange', route);
  nav(); route();
})();
