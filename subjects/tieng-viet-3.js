/* Tiếng Việt lớp 3 – Kết nối tri thức với cuộc sống. Tên bài theo mục lục SGK; câu hỏi, ngữ liệu luyện tập do PLT-Edu soạn. */
(function () {
  'use strict';
  const TV = PLT.TV;
  const G = { ct1: TV.chinhta(['c/k', 'g/gh', 'ng/ngh', 'ch/tr', 'iu/ưu']), ct2: TV.chinhta(['s/x', 'r/d/gi', 'l/n', 'hỏi/ngã', 'an/ang']), tuloai: TV.tuloai(3), kieucau: TV.kieucau(3), daucau: TV.daucau, tunghia: TV.tunghia, bienphap: TV.bienphap(3), viethoa: TV.vietHoa, dochieu: TV.dochieu(3) };
  /* ---- Bổ sung cho đề cương ôn tập HKI (PLT-Edu tự soạn ngữ liệu) ---- */
  const { pick, shuffle, mc } = PLT.U;
  const SS = [['Mặt trăng tròn như cái đĩa bạc.', 'Mặt trăng', 'cái đĩa bạc', 'như'], ['Đôi mắt bé sáng như hai vì sao.', 'Đôi mắt bé', 'hai vì sao', 'như'], ['Mặt hồ phẳng lặng như tấm gương.', 'Mặt hồ', 'tấm gương', 'như'], ['Những đám mây trắng như bông.', 'Những đám mây', 'bông', 'như'], ['Dòng sông mềm như dải lụa.', 'Dòng sông', 'dải lụa', 'như'], ['Cô giáo như mẹ hiền.', 'Cô giáo', 'mẹ hiền', 'như'], ['Quê hương là chùm khế ngọt.', 'Quê hương', 'chùm khế ngọt', 'là'], ['Cánh đồng lúa chín vàng tựa tấm thảm.', 'Cánh đồng lúa chín', 'tấm thảm', 'tựa'], ['Hoa phượng đỏ rực như lửa.', 'Hoa phượng', 'lửa', 'như'], ['Tiếng ve kêu rộn rã như dàn đồng ca.', 'Tiếng ve', 'dàn đồng ca', 'như']];
  const SSD = [['Mặt hồ phẳng lặng như …', 'tấm gương', ['chạy nhảy', 'rất nhanh', 'hôm qua']], ['Những đám mây trắng như …', 'bông', ['bay đi', 'buổi sáng', 'ồn ào']], ['Đôi má em bé đỏ hồng như …', 'quả táo chín', ['đang ngủ', 'hôm nay', 'chăm chỉ']], ['Tiếng suối trong như …', 'tiếng hát xa', ['đi học', 'màu xanh', 'cái bàn học']], ['Lá cờ đỏ rực như …', 'ngọn lửa', ['bay phấp phới', 'trên cột', 'buổi chào cờ']], ['Bà như quả ngọt …', 'chín rồi', ['đi chợ', 'trong vườn', 'nấu cơm']]];
  const KHONG_SS = ['Em đi học lúc sáu giờ sáng.', 'Bố em đang sửa xe đạp.', 'Hôm nay lớp em trực nhật.', 'Bạn Nam là lớp trưởng.', 'Mẹ mua cho em một quyển truyện.', 'Chú mèo nằm ngủ trên ghế.'];
  G.sosanh = () => {
    const t = Math.floor(Math.random() * 4), s = pick(SS), ex = 'Biện pháp so sánh: đối chiếu sự vật này với sự vật khác có nét giống nhau, thường dùng từ "như", "là", "tựa", "giống như".';
    if (t === 0) return mc(`Trong câu <b>"${s[0]}"</b>, <b>${s[1].toLowerCase()}</b> được so sánh với gì?`, s[2], shuffle(SS.filter((x) => x !== s)).slice(0, 3).map((x) => x[2]), ex);
    if (t === 1) return mc(`Từ dùng để so sánh trong câu <b>"${s[0]}"</b> là:`, s[3], ['như', 'là', 'tựa', 'và', 'rất'].filter((x) => x !== s[3]).slice(0, 3), ex);
    if (t === 2) return mc('Câu nào có <b>hình ảnh so sánh</b>?', s[0], shuffle(KHONG_SS).slice(0, 3), ex);
    const d = pick(SSD); return mc(`Chọn từ ngữ điền vào chỗ trống để hoàn chỉnh câu có hình ảnh so sánh: <b>"${d[0]}"</b>`, d[1], d[2], ex);
  };
  const CK = [['Bông hoa này đẹp.', 'Ôi, bông hoa này đẹp quá!', 'Hãy ngắm bông hoa này!', 'Bông hoa này có đẹp không?'], ['Trời hôm nay nóng.', 'Chà, trời hôm nay nóng quá!', 'Hãy mở quạt lên!', 'Trời hôm nay có nóng không?'], ['Bạn Minh vẽ giỏi.', 'Ồ, bạn Minh vẽ giỏi thật!', 'Minh hãy vẽ cho tớ một bức tranh!', 'Bạn Minh có vẽ giỏi không?'], ['Em giữ trật tự.', 'Ôi, lớp mình trật tự quá!', 'Các em hãy giữ trật tự!', 'Các em có giữ trật tự không?'], ['Chiếc bánh này ngon.', 'Chà, chiếc bánh này ngon tuyệt!', 'Bạn ăn thử chiếc bánh này đi!', 'Chiếc bánh này có ngon không?']];
  const TH = [['Em muốn mượn bạn cái bút, em nói:', 'Bạn cho mình mượn cái bút nhé!', ['Cái bút của bạn đẹp quá!', 'Bạn có mấy cái bút?', 'Mình có một cái bút.']], ['Em nhắc các bạn không vứt rác, em nói:', 'Các bạn đừng vứt rác ra sân trường nhé!', ['Sân trường sạch quá!', 'Ai vứt rác vậy?', 'Sân trường có nhiều cây.']], ['Em thấy cầu vồng rất đẹp, em thốt lên:', 'Ôi, cầu vồng đẹp quá!', ['Cầu vồng có bảy màu.', 'Cầu vồng ở đâu?', 'Hãy nhìn cầu vồng đi!']], ['Em được điểm 10 môn Toán, em reo lên:', 'A, mình được điểm 10 rồi!', ['Hôm nay có tiết Toán.', 'Bạn được mấy điểm?', 'Hãy học bài Toán đi!']]];
  G.cauck = () => {
    const t = Math.floor(Math.random() * 4), c = pick(CK), ex = 'Câu cảm bộc lộ cảm xúc (vui, buồn, ngạc nhiên…), thường có ôi, chà, ồ, quá, thật… và dấu chấm than. Câu khiến dùng để yêu cầu, đề nghị, thường có hãy, đừng, chớ, nhé, đi… và dấu chấm than hoặc dấu chấm.';
    if (t === 0) return mc('Câu nào là <b>câu cảm</b>?', c[1], [c[2], c[3], c[0]], ex);
    if (t === 1) return mc('Câu nào là <b>câu khiến</b>?', c[2], [c[1], c[3], c[0]], ex);
    if (t === 2) { const k = Math.random() < 0.5; return mc(`Chuyển câu <b>"${c[0]}"</b> thành <b>${k ? 'câu cảm' : 'câu khiến'}</b>:`, k ? c[1] : c[2], k ? [c[2], c[3], c[0]] : [c[1], c[3], c[0]], ex); }
    const h = pick(TH); return mc(h[0], h[1], h[2], ex);
  };
  const DC2 = [['Trong vườn nhà em có nhiều cây ăn quả (…) cam, bưởi, xoài.', ':', 'Dấu hai chấm báo hiệu phần liệt kê.'], ['Mẹ dặn em (…) "Con nhớ học bài nhé!"', ':', 'Dấu hai chấm báo hiệu lời nói trực tiếp.'], ['Cô giáo hỏi (…) "Ai trả lời được câu này?"', ':', 'Dấu hai chấm báo hiệu lời nói trực tiếp.'], ['Sáng nay (…) em dậy sớm tập thể dục.', ',', 'Dấu phẩy ngăn cách bộ phận chỉ thời gian với phần còn lại của câu.'], ['Mùa xuân (…) cây cối đâm chồi nảy lộc.', ',', 'Dấu phẩy ngăn cách bộ phận chỉ thời gian với phần còn lại của câu.'], ['Trên bàn có sách (…) vở và bút chì.', ',', 'Dấu phẩy ngăn cách các từ cùng loại đứng liền nhau.'], ['Lan (…) Hoa và Mai là bạn thân của em.', ',', 'Dấu phẩy ngăn cách các từ cùng loại đứng liền nhau.'], ['Bạn đã làm xong bài tập chưa (…)', '?', 'Câu hỏi kết thúc bằng dấu chấm hỏi.'], ['Ôi, bức tranh đẹp quá (…)', '!', 'Câu cảm kết thúc bằng dấu chấm than.'], ['Bố em làm nghề trồng lúa (…)', '.', 'Câu kể kết thúc bằng dấu chấm.'], ['Các em hãy giữ gìn vệ sinh chung (…)', '!', 'Câu khiến thường kết thúc bằng dấu chấm than.']];
  const DN = { '.': 'Dấu chấm (.)', ',': 'Dấu phẩy (,)', '?': 'Dấu chấm hỏi (?)', '!': 'Dấu chấm than (!)', ':': 'Dấu hai chấm (:)' };
  G.daucau2 = () => { const [c, d, ex] = pick(DC2); return mc(`Chọn dấu câu thích hợp điền vào chỗ (…): <b>"${c}"</b>`, DN[d], shuffle(Object.keys(DN).filter((x) => x !== d)).slice(0, 3).map((x) => DN[x]), ex); };
  G.kieucauGT = TV.kieucau(2); // chỉ câu giới thiệu / nêu hoạt động / nêu đặc điểm
  const TLV = [['Viết đoạn văn ngắn (khoảng 4 – 5 câu) tả một đồ vật em yêu thích.', ['em', 'thích']], ['Viết đoạn văn ngắn (khoảng 4 – 5 câu) kể về một người mà em yêu quý.', ['em', 'yêu']], ['Viết đoạn văn ngắn (khoảng 4 – 5 câu) kể về các bước nấu một món ăn mà em thích.', ['trước', 'sau']], ['Viết đoạn văn ngắn (khoảng 4 – 5 câu) kể về ngôi nhà thân yêu của em.', ['nhà', 'em']]];
  const tlv = (k) => () => Object.assign(TV.vietdoan(3, [TLV[k]])(), { q: `<b>Đề ${k + 1}:</b> ${TLV[k][0]}<div class="muted small">Gợi ý: câu mở đầu giới thiệu → 2–3 câu kể/tả chi tiết → câu kết nêu cảm nghĩ của em.</div>` });
  const DECUONG = [{ id: 'dc1', hk: 1, ten: 'Đề cương ôn tập Tiếng Việt – Học kì I', full: { n: 20, es: 1, min: 60 }, essays: [0, 1, 2, 3].map(tlv), muc: [
    { ten: '1. Đọc thành tiếng', doc: true, note: 'Đọc to các bài đọc, học thuộc lòng từ tuần 1 đến tuần 16: phát âm rõ, tốc độ tối thiểu <b>70 tiếng/phút</b>, biết ngừng nghỉ sau dấu câu, giữa các cụm từ; trả lời được 1–2 câu hỏi về nội dung bài.' },
    { ten: '2. Đọc hiểu', items: [['Đọc thầm văn bản, trả lời câu hỏi về nội dung', ['dochieu']]] },
    { ten: 'Luyện từ và câu (lồng ghép)', items: [['Từ chỉ sự vật, từ chỉ đặc điểm, từ chỉ hoạt động', ['tuloai']], ['Câu giới thiệu, câu nêu hoạt động, câu nêu đặc điểm', ['kieucauGT']], ['Câu cảm, câu khiến', ['cauck']], ['Biện pháp tu từ so sánh', ['sosanh']], ['Dấu câu: chấm, phẩy, chấm hỏi, chấm than, hai chấm', ['daucau', 'daucau2']]] },
    { ten: '3. Chính tả', items: [['Viết đúng chính tả các âm, vần dễ lẫn', ['ct1', 'ct2']]], note: 'Phần nghe – viết: phụ huynh đọc cho bé viết một đoạn văn xuôi 4–5 câu hoặc 3–4 khổ thơ trong các bài đã học.' },
    { ten: '4. Tập làm văn', tlv: TLV.map((x) => x[0]) }] }];
  const LT = (s) => `<ul>${s.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const ESSAY = { 1: [TV.vietdoan(3, [["Kể lại một trải nghiệm đáng nhớ trong kì nghỉ hè của em.", ["em", "hè"]], ["Kể về một người thân trong gia đình mà em yêu quý.", ["yêu"]]]), TV.vietdoan(3, [["Nêu các bước làm một món ăn hoặc một đồ chơi em yêu thích.", ["trước", "sau"]], ["Viết thư ngắn hỏi thăm một người bạn hoặc người thân ở xa.", ["thăm"]]])], 2: [TV.vietdoan(3, [["Nêu tình cảm, cảm xúc của em về một cảnh vật thiên nhiên em yêu thích.", ["em", "thích"]], ["Viết đoạn văn giới thiệu về quê hương hoặc nơi em ở.", ["quê"]]]), TV.vietdoan(3, [["Nêu lí do em thích (hoặc không thích) một nhân vật trong câu chuyện đã đọc.", ["nhân vật", "vì"]], ["Kể về việc em đã làm để bảo vệ môi trường, Trái Đất.", ["môi trường"]]])] };
  TV.build({ nc: { 1: `? Câu "Trăng tròn như quả bóng." so sánh trăng với: | quả bóng | tròn | như | trăng rằm
? Trong câu "Những ngôi sao thức ngoài kia / Chẳng bằng mẹ đã thức vì chúng con", tác giả dùng biện pháp: | So sánh (kém) và nhân hoá | Chỉ liệt kê | Điệp từ | Không có biện pháp
? Từ ngữ chỉ sự so sánh "hơn kém" là: | chẳng bằng | như | giống như | tựa
? Câu nào là câu cảm? | Ôi, bông hoa đẹp quá! | Hãy giữ trật tự! | Bạn đi đâu đấy? | Em đi học.
? Câu nào là câu khiến? | Các em hãy trật tự! | Trời đẹp quá! | Hôm nay là thứ Hai. | Ai đang hát thế?
? Dấu hai chấm trong câu "Mẹ mua cho em: bút, vở, thước kẻ." dùng để: | Báo hiệu phần liệt kê | Báo hiệu lời nói trực tiếp | Kết thúc câu | Ngăn cách chủ ngữ
? Từ nào có nghĩa giống "tổ quốc"? | đất nước | quê nhà | xóm làng | thành phố
? Từ nào trái nghĩa với "dũng cảm"? | hèn nhát | gan dạ | anh dũng | can đảm
+ "Bà như quả ngọt chín rồi" là câu có hình ảnh so sánh.
+ Câu khiến thường có các từ: hãy, đừng, chớ, nào, đi.
- "Ông mặt trời mặc áo giáp đỏ" là câu so sánh.
_ Công cha như núi [Thái Sơn], nghĩa mẹ như nước trong nguồn chảy ra.
= So sánh = Trăng tròn như cái đĩa
= Nhân hoá = Chị gió hát ru cây
= Câu cảm = Ôi, đẹp quá!
= Câu khiến = Hãy giữ gìn vệ sinh!
# Từ chỉ sự vật: dòng sông, ngọn núi, cánh đồng
# Từ chỉ đặc điểm: trong xanh, sừng sững, mênh mông`, 2: `? Câu "Chú gà trống đứng gáy oai vệ như một vị tướng." có mấy biện pháp tu từ? | 2 (nhân hoá và so sánh) | 1 | 0 | 3
? "Thương người như thể thương thân" khuyên ta: | Yêu thương người khác như yêu bản thân | Chỉ thương bản thân | Không cần quan tâm ai | Chăm lo sức khoẻ
? "Tốt gỗ hơn tốt nước sơn" ý nói: | Phẩm chất bên trong quan trọng hơn vẻ ngoài | Gỗ tốt hơn sơn | Nên sơn đồ gỗ | Mua đồ gỗ tốt
? Bộ phận trả lời câu hỏi "Để làm gì?" trong câu "Em chăm chỉ học tập để trở thành người có ích." là: | để trở thành người có ích | Em | chăm chỉ học tập | người có ích
? Bộ phận trả lời câu hỏi "Bằng gì?" trong câu "Ngôi nhà được dựng bằng gỗ lim." là: | bằng gỗ lim | Ngôi nhà | được dựng | gỗ
? Dấu gạch ngang trong đoạn hội thoại dùng để: | Đánh dấu lời nói của nhân vật | Liệt kê | Kết thúc câu | Ngăn cách các vế
? Từ nào viết đúng chính tả? | dịu dàng | rịu ràng | dịu ràng | giịu dàng
+ "Một cây làm chẳng nên non / Ba cây chụm lại nên hòn núi cao" khuyên ta đoàn kết.
+ Câu hỏi "Khi nào?" dùng để hỏi về thời gian.
- "Ăn vóc học hay" chỉ khuyên chúng ta ăn thật nhiều.
_ Không thầy đố mày làm [nên].
_ Học thầy không tày học [bạn].
= Ở đâu? = Chỉ địa điểm
= Khi nào? = Chỉ thời gian
= Vì sao? = Chỉ nguyên nhân
= Để làm gì? = Chỉ mục đích` },  id: 'tieng-viet-3', lop: 3, gens: G, essays: ESSAY, decuong: DECUONG, topics: [
    { hk: 1, ten: "Những trải nghiệm thú vị", skills: ["ct1", "tuloai", "kieucau", "dochieu"],
      lt: LT(["Từ chỉ sự vật, hoạt động, đặc điểm; câu giới thiệu, câu nêu hoạt động, câu nêu đặc điểm.", "Viết tin nhắn; viết đoạn văn kể lại hoạt động đã làm cùng người thân.", "Chính tả: c/k, g/gh, ng/ngh, ch/tr, v/d."]),
      bai: ["Ngày gặp lại", "Về thăm quê", "Cánh rừng trong nắng", "Lần đầu ra biển", "Nhật kí tập bơi", "Tập nấu ăn", "Mùa hè lấp lánh", "Tạm biệt mùa hè"] },
    { hk: 1, ten: "Cổng trường rộng mở", skills: ["ct2", "tunghia", "daucau", "dochieu"],
      lt: LT(["Từ ngữ về trường học; từ có nghĩa giống nhau.", "Dấu chấm, dấu chấm hỏi, dấu chấm than; dấu hai chấm.", "Viết đoạn văn kể về một buổi học, giới thiệu về trường lớp."]),
      bai: ["Đi học vui sao", "Con đường đến trường", "Lời giải toán đặc biệt", "Bài tập làm văn", "Bàn tay cô giáo", "Cuộc họp của chữ viết", "Thư viện", "Ngày em vào Đội"], on: "Ôn tập giữa học kì 1" },
    { hk: 1, ten: "Mái nhà yêu thương", skills: ["ct1", "tuloai", "bienphap", "dochieu"],
      lt: LT(["Từ ngữ chỉ người trong gia đình, tình cảm gia đình.", "<b>Biện pháp so sánh</b>: so sánh sự vật với sự vật (dùng từ như, là, tựa…).", "Viết đoạn văn nêu tình cảm với người thân."]),
      bai: ["Ngưỡng cửa", "Món quà đặc biệt", "Khi cả nhà bé tí", "Trò chuyện cùng mẹ", "Tia nắng bé nhỏ", "Để cháu nắm tay ông", "Tôi yêu em tôi", "Bạn nhỏ trong nhà"] },
    { hk: 1, ten: "Cộng đồng gắn bó", skills: ["ct2", "kieucau", "tunghia", "dochieu"],
      lt: LT(["Từ ngữ về cộng đồng, nghề nghiệp.", "Câu hỏi, câu kể; từ trái nghĩa.", "Viết thư; viết đoạn văn giới thiệu một người lao động."]),
      bai: ["Những bậc đá chạm mây", "Đi tìm mặt trời", "Những chiếc áo ấm", "Con đường của bé", "Ngôi nhà trong cỏ", "Những ngọn hải đăng", "Người làm đồ chơi", "Cây bút thần"], on: "Ôn tập và đánh giá cuối học kì 1" },
    { hk: 2, ten: "Những sắc màu thiên nhiên", skills: ["ct1", "kieucau", "bienphap", "dochieu"],
      lt: LT(["Từ ngữ về hiện tượng tự nhiên; <b>câu cảm, câu khiến</b>.", "Biện pháp so sánh trong miêu tả thiên nhiên.", "Viết đoạn văn nêu tình cảm, cảm xúc về cảnh vật.", "Viết hoa tên riêng địa lí."]),
      bai: ["Bầu trời", "Mưa", "Cóc kiện Trời", "Những cái tên đáng yêu", "Ngày hội rừng xanh", "Cây gạo", "Mặt trời xanh của tôi", "Bầy voi rừng Trường Sơn"] },
    { hk: 2, ten: "Bài học từ cuộc sống", skills: ["ct2", "tunghia", "daucau", "dochieu"],
      lt: LT(["Từ có nghĩa giống nhau; dấu gạch ngang, dấu ngoặc kép.", "Đặt và trả lời câu hỏi Bằng gì? Để làm gì?", "Viết đoạn văn nêu lí do thích hoặc không thích một nhân vật."]),
      bai: ["Lời kêu gọi toàn dân tập thể dục", "Quả hồng của thỏ con", "Chuyện bên cửa sổ", "Tay trái và tay phải", "Mèo đi câu cá", "Học nghề", "Ngày như thế nào là đẹp?", "A lô, tớ đây"], on: "Ôn tập giữa học kì 2" },
    { hk: 2, ten: "Đất nước ngàn năm", skills: ["viethoa", "tuloai", "bienphap", "dochieu"],
      lt: LT(["Từ ngữ về quê hương, đất nước; viết hoa tên riêng.", "Biện pháp so sánh, nhân hoá đơn giản.", "Viết đoạn văn giới thiệu cảnh đẹp, nhân vật lịch sử."]),
      bai: ["Đất nước là gì?", "Núi quê tôi", "Sông Hương", "Tiếng nước mình", "Nhà rông", "Sự tích ông Đùng, bà Đùng", "Hai Bà Trưng", "Cùng Bác qua suối"] },
    { hk: 2, ten: "Trái Đất của chúng mình", skills: ["ct1", "kieucau", "daucau", "dochieu"],
      lt: LT(["Từ ngữ về Trái Đất, bảo vệ môi trường, khoa học.", "Câu khiến (lời kêu gọi), câu cảm.", "Viết đoạn văn nêu việc làm bảo vệ môi trường."]),
      bai: ["Ngọn lửa Ô-lim-pích", "Rô-bốt ở quanh ta", "Thư của ông Trái Đất gửi các bạn nhỏ", "Những điều nhỏ tớ làm cho Trái Đất", "Bác sĩ Y-éc-xanh", "Một mái nhà chung"], on: "Ôn tập và đánh giá cuối năm học" }
  ] });
})();
