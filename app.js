(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  window.addEventListener('error', (ev) => {
    const el = $('storage-alert');
    if (el && ev && ev.message) {
      el.textContent = `⚠ Lỗi ứng dụng: ${ev.message}`;
      el.hidden = false;
    }
  });

  /* =========================================================
     1. UTILITIES & PERSONALIZED DEFAULT DATA
     ========================================================= */
  const dayKey = (back = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - back);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const weekStartKey = (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dow = dt.getDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    dt.setDate(dt.getDate() + diff);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };

  const calc1RM = (kg, reps) => {
    if (kg <= 0) return 0;
    if (reps <= 1) return Math.round(kg * 10) / 10;
    return Math.round(kg * (1 + reps / 30) * 10) / 10;
  };

  const numVal = (id, min) => Math.max(min, Math.round(Number($(id).value)) || min);
  const cloneObj = (obj) => JSON.parse(JSON.stringify(obj));

  const setStatus = (el, text, isError = false) => {
    el.textContent = text;
    el.classList.toggle('is-err', isError);
  };

  const DAY_NAMES = [
    { dow: 1, short: 'T2 / Пн', full: 'Thứ Hai / Понедельник' },
    { dow: 2, short: 'T3 / Вт', full: 'Thứ Ba / Вторник' },
    { dow: 3, short: 'T4 / Ср', full: 'Thứ Tư / Среда' },
    { dow: 4, short: 'T5 / Чт', full: 'Thứ Năm / Четверг' },
    { dow: 5, short: 'T6 / Пт', full: 'Thứ Sáu / Пятница' },
    { dow: 6, short: 'T7 / Сб', full: 'Thứ Bảy / Суббота' },
    { dow: 0, short: 'CN / Вс', full: 'Chủ Nhật / Воскресенье' }
  ];

  const SPLIT_LABELS = {
    left: 'Xoạc dọc trái / Левый',
    right: 'Xoạc dọc phải / Правый',
    middle: 'Xoạc ngang / Поперечный'
  };

  const MUSCLE_LABELS = {
    Neck: 'Cổ / Шея',
    Shoulders: 'Vai / Плечи',
    Chest: 'Ngực / Грудь',
    Back: 'Lưng / Спина',
    'Core/Hips': 'Core & Hông / Кор',
    Abdominals: 'Bụng / Пресс',
    Glutes: 'Mông / Ягодицы',
    Quadriceps: 'Đùi trước / Квадрицепс',
    Hamstrings: 'Gân kheo / Задняя бедра',
    Calves: 'Bắp chân / Икры',
    Adductors: 'Khép háng / Приводящие',
    Abductors: 'Dạng hông / Отводящие',
    'Forearms/Grip': 'Cẳng tay & Lực nắm / Хват',
    'Full body': 'Toàn thân / Всё тело',
    Unclassified: 'Chưa phân loại / Другое'
  };

  const LEVEL_LABELS = {
    1: 'Cấp 1 · Bắt đầu / База (≤3 ngày)',
    2: 'Cấp 2 · Cơ bản / Базовый (4–7 ngày)',
    3: 'Cấp 3 · Trung cấp / Средний (8–14 ngày)',
    4: 'Cấp 4 · Nâng cao / Продвинутый (15–30 ngày)',
    5: 'Cấp 5 · Cao cấp / Элитный (31–60 ngày)',
    6: 'Cấp 6 · Chuyên sâu / Специалист (>60 ngày)'
  };

  const LEVEL_SHORT = {
    1: 'Cấp 1 · Bắt đầu',
    2: 'Cấp 2 · Cơ bản',
    3: 'Cấp 3 · Trung cấp',
    4: 'Cấp 4 · Nâng cao',
    5: 'Cấp 5 · Cao cấp',
    6: 'Cấp 6 · Chuyên sâu'
  };

  const SPORT_LABELS = {
    general: '🏋️ Thể lực / ОФП',
    football: '⚽ Đá bóng / Футбол',
    wrestling: '🤼 Vật & Sambo / Борьба'
  };

  const levelForDays = (days) => {
    const d = Number(days) || 0;
    if (d <= 0) return 0;
    if (d <= 3) return 1;
    if (d <= 7) return 2;
    if (d <= 14) return 3;
    if (d <= 30) return 4;
    if (d <= 60) return 5;
    return 6;
  };

  const FAMILY_SVG_PRESETS = {
    strength: { x: 62, y: 16, path: 'M58 24L46 48L70 52L62 74M56 30H88', w: 40, r: 20, n: 4 },
    mobility: { x: 60, y: 20, path: 'M60 28V54L36 72M60 54L84 72M40 38L60 32L80 38', w: 45, r: 15, n: 3 },
    conditioning: { x: 68, y: 14, path: 'M64 22L54 46L74 56L70 74M54 46L40 62L20 62M90 28L80 40L62 28L44 30L36 44', w: 40, r: 20, n: 5 },
    football: { x: 66, y: 14, path: 'M62 22L54 46L78 52L90 72M54 46L40 64L24 70M46 30L62 28L82 36', w: 30, r: 30, n: 5 },
    wrestling: { x: 56, y: 26, path: 'M54 34L44 50L70 54L82 74M44 50L26 72M34 40L56 36L82 44', w: 45, r: 20, n: 5 },
    safety: { x: 98, y: 48, path: 'M90 53L20 68M80 55V72H98', w: 40, r: 15, n: 3 }
  };

  const SEED_CATALOG_DEFS = [
    ['strength', [
      ['Hít đất chuẩn / Отжимания от пола', 'Chest', 2],
      ['Squat hẹp hông / Приседания на ширине таза', 'Quadriceps', 3],
      ['Gánh tạ Goblet / Гоблет-приседания', 'Quadriceps', 5],
      ['Đẩy hông Glute Bridge / Ягодичный мост', 'Glutes', 7],
      ['Xà đơn treo / Подтягивания', 'Back', 10],
      ['Nhấc đất Romanian / Румынская тяга', 'Hamstrings', 14],
      ['Đẩy vai tạ / Жим гантелей над головой', 'Shoulders', 21],
      ['Đẩy ngực tạ / Жим гантелей лёжа', 'Chest', 30],
      ['Kéo xà ngang / Тяга верхнего блока', 'Back', 45],
      ['Plank cơ bản nâng cao / Базовая планка', 'Core/Hips', 60]
    ]],
    ['mobility', [
      ['Xoay vai / Ротация плеч', 'Shoulders', 2],
      ['Ếch mở hông / Бабочка с наклоном', 'Adductors', 3],
      ['Lunge xoay thân / Выпад с вращением', 'Quadriceps', 5],
      ['Cúi lưng người / Арка на ладонях', 'Back', 7],
      ['Mở ống chân / Растяжка голени', 'Calves', 10],
      ['Dạng hông / Махи бедром', 'Core/Hips', 14],
      ['Xoay cổ kiểm soát / Контрольное вращение шеи', 'Neck', 21],
      ['Xoay hông 90/90 / Повороты 90/90', 'Core/Hips', 30],
      ['Gập mở lưng Mèo–Bò / Кошка-корова', 'Back', 45],
      ['Cúi chân xoay / Наклон с вращением', 'Hamstrings', 60]
    ]],
    ['conditioning', [
      ['Leo cầu thang / Подъём по ступеням', 'Full body', 2],
      ['Burpee chậm / Медленные берпи', 'Full body', 3],
      ['Đạp xe / Велотренажёр', 'Full body', 5],
      ['Leo núi Mountain Climber / Альпинист', 'Core/Hips', 7],
      ['Nhảy bục thấp / Подъёмы на низкую платформу', 'Quadriceps', 10],
      ['Chạy bước nhỏ / Бег с частым шагом', 'Calves', 14],
      ['Nhảy dây / Скакалка', 'Calves', 21],
      ['Chạy con thoi 10m / Челночный бег 10 м', 'Full body', 30],
      ['Vung tạ ấm Kettlebell Swing / Мах гири', 'Glutes', 45],
      ['Chạy leo dốc / Бег в горку', 'Hamstrings', 60]
    ]],
    ['football', [
      ['Tăng tốc 10 mét / Ускорение 10 м', 'Quadriceps', 2],
      ['Chống hãm gót Nordic / Удержание пятки', 'Hamstrings', 3],
      ['Nâng cao gối 30m / Подъём колена 30 м', 'Quadriceps', 5],
      ['Nhảy bật thẳng / Вертикальный прыжок', 'Calves', 7],
      ['Đổi hướng ngang lái bóng / Боковая смена направления', 'Abductors', 10],
      ['Chạy con thoi phản xạ / Реактивный челнок', 'Full body', 14],
      ['Bứt tốc đổi hướng 5-10-5 / Дрилл 5-10-5', 'Adductors', 21],
      ['Cầu hông mở chân / Мост с отведением', 'Glutes', 30],
      ['Dead Bug xoay thân / Мёртвый жук с вращением', 'Core/Hips', 45],
      ['Chạy lặp 15 giây / Повторные спринты 15 сек', 'Full body', 60]
    ]],
    ['wrestling', [
      ['Tư thế Sprawl solo / Соло-спролл', 'Core/Hips', 2],
      ['Cú Shot hạ trọng tâm tĩnh / Статичный заход', 'Quadriceps', 3],
      ['Chống cổ kiểm soát / Контрольное отведение шеи', 'Neck', 5],
      ['Tập lực nắm cầm giữ / Упражнение на хват', 'Forearms/Grip', 7],
      ['Kéo dây kháng lực Sambo / Резистивная тяга', 'Forearms/Grip', 10],
      ['Cầu hông bùng nổ / Борцовский мост бёдрами', 'Glutes', 14],
      ['Giữ cầu vai – cổ / Удержание плечевого моста', 'Shoulders', 21],
      ['Thang bậc cầu vật / Лестница борцовского моста', 'Core/Hips', 30],
      ['Gập hông bật thoát / Рывок бедра', 'Core/Hips', 45],
      ['Di chuyển thế thủ vật / Позиция для защиты', 'Full body', 60]
    ]],
    ['safety', [
      ['Hip Hinge kiểm soát / Контрольный тазовый шарнир', 'Hamstrings', 2],
      ['Squat không tải kiểm soát / Приседания без веса', 'Quadriceps', 3],
      ['Plank nghiêng / Боковая планка', 'Core/Hips', 5],
      ['Cầu nghiêng khép háng / Боковой мост', 'Adductors', 7],
      ['Kéo giãn tĩnh cột sống / Статическое вытяжение спины', 'Back', 10],
      ['Mở vai trên sàn / Книжка плеч', 'Shoulders', 14],
      ['Thăng bằng một chân / Стояние на одной ноге', 'Calves', 21],
      ['Giữ cổ tay áp tường / Удержание кистей у стены', 'Forearms/Grip', 30],
      ['Mở ngực với dây / Растяжка груди лентой', 'Chest', 45],
      ['Hít thở phục hồi 4–6 / Дыхание 4–6', 'Core/Hips', 60]
    ]]
  ];

  const SEED_GUIDES = {
    'seed-01':
      '• Tư thế: Chống hai tay rộng hơn vai một chút, ngón tay xòe bám sàn, siết bụng và mông tạo đường thẳng từ gót tới đầu.\n' +
      '• Thực hiện: Hít vào, hạ ngực xuống cách sàn 2–3 cm, khuỷu tay khép góc ~45° so với thân (không bè ngang 90°).\n' +
      '• Đẩy lên & lưu ý: Thở ra, đẩy mạnh thẳng tay nhưng giữ lưng thẳng không võng. / Тело в одну линию, локти 45°.',
    'seed-02':
      '• Tư thế: Đứng hai chân rộng bằng hông, mũi chân hướng thẳng về trước, ngực mở và mắt nhìn ngang.\n' +
      '• Thực hiện: Hít vào, đẩy hông ra sau và gập gối hạ sâu tới khi đùi song song sàn, giữ trọng tâm dồn đều cả bàn chân.\n' +
      '• Đứng lên & lưu ý: Thở ra, đạp gót đứng thẳng, không để hai gối chụm vào trong. / Стопы на ширине таза, спина ровная.',
    'seed-03':
      '• Tư thế: Ôm một quả tạ đơn hoặc tạ ấm sát trước ngực bằng hai tay, khuỷu tay khép hướng xuống, chân rộng hơn vai một chút.\n' +
      '• Thực hiện: Hít vào, ngồi sâu xuống giữa hai đùi tới khi khuỷu tay chạm nhẹ mặt trong gối, giữ thân thẳng đứng.\n' +
      '• Đứng lên & lưu ý: Thở ra, đạp mạnh cả bàn chân đứng lên, siết mông ở đỉnh; không để gót chân nhấc khỏi sàn. / Держите вес у груди, пятки прижаты.',
    'seed-04':
      '• Tư thế: Nằm ngửa, co gối 90°, hai bàn chân đặt rộng ngang hông cách mông khoảng 1 bàn chân, tay xuôi theo thân.\n' +
      '• Thực hiện: Thở ra, đạp mạnh gót chân đẩy hông lên cao tạo đường thẳng từ vai tới gối; siết chặt cơ mông 1–2 giây ở đỉnh.\n' +
      '• Hạ xuống & lưu ý: Hít vào, hạ hông chậm xuống gần chạm sàn rồi lặp lại; tránh ưỡn quá mức thắt lưng. / Сжимайте ягодицы вверху, не прогибайте поясницу.',
    'seed-05':
      '• Tư thế: Nắm thanh xà rộng hơn vai, lòng bàn tay hướng ra trước, treo người thả vai nhẹ rồi chủ động kéo bả vai xuống.\n' +
      '• Thực hiện: Thở ra, kéo khuỷu tay xuống sát sườn để đưa cằm và ngực trên vượt qua thanh xà, không đánh võng chân lấy đà.\n' +
      '• Hạ xuống & lưu ý: Hít vào, hạ chậm 2–3 giây tới khi thẳng tay hoàn toàn rồi lặp lại. / Опустите лопатки, тяните грудь к перекладине без рывков.',
    'seed-06':
      '• Tư thế: Đứng chân rộng bằng hông, cầm tạ trước đùi, đầu gối hơi chùng nhẹ cố định 10–15°, lưng thẳng tuyệt đối.\n' +
      '• Thực hiện: Hít vào, đẩy mông thẳng ra sau và gập người ở khớp hông, trượt tạ sát ống chân tới khi thấy căng rõ gân kheo (khoảng giữa ống đồng).\n' +
      '• Đứng lên & lưu ý: Thở ra, siết mông và gân kheo đẩy hông về trước đứng thẳng; tuyệt đối không cong lưng dưới. / Отводите таз назад, спина строго прямая.',
    'seed-07':
      '• Tư thế: Đứng hoặc ngồi thẳng, cầm hai tạ đơn ngang vai, lòng bàn tay hướng ra trước, khuỷu tay hơi chếch về trước 30°.\n' +
      '• Thực hiện: Siết bụng và mông, thở ra đẩy tạ thẳng lên đỉnh đầu cho tới khi cánh tay gần thẳng (không khóa cứng khớp).\n' +
      '• Hạ xuống & lưu ý: Hít vào, hạ tạ có kiểm soát về ngang tai; tránh ngả lưng ra sau khi đẩy. / Жмите вверх без прогиба в пояснице.',
    'seed-08':
      '• Tư thế: Nằm ngửa trên ghế phẳng (hoặc sàn), hai bàn chân đặt vững, kéo bả vai ép nhẹ xuống ghế, cầm hai tạ ngang ngực.\n' +
      '• Thực hiện: Hít vào, hạ tạ chậm xuống ngang ngực dưới, khuỷu tay mở góc ~45° so với thân.\n' +
      '• Đẩy lên & lưu ý: Thở ra, đẩy tạ lên gần chạm nhau trên ngực; giữ cổ tay thẳng và không nhấc mông khỏi ghế. / Локти под 45°, лопатки сведены.',
    'seed-09':
      '• Tư thế: Ngồi cố định đùi dưới đệm máy (hoặc móc dây kháng lực trên cao), nắm thanh rộng hơn vai, hơi ngả thân sau 10–15°.\n' +
      '• Thực hiện: Hạ vai xuống trước, thở ra kéo thanh về phía ngực trên bằng cách ép khuỷu tay xuống và ra sau.\n' +
      '• Trả về & lưu ý: Giữ 1 giây ở điểm dưới rồi hít vào thả lên chậm hết biên độ; không giật lưng lấy đà. / Тяните к верхней части груди, не раскачиваясь.',
    'seed-10':
      '• Tư thế: Chống hai cẳng tay song song ngay dưới vai, mũi chân chống sàn, mắt nhìn xuống giữa hai bàn tay.\n' +
      '• Thực hiện: Siết chặt bụng, mông và đùi trước, kéo nhẹ khuỷu tay về phía mũi chân (tạo lực căng tĩnh) để tăng độ khó.\n' +
      '• Hô hấp & lưu ý: Thở đều và sâu, giữ lưng thẳng suốt hiệp; dừng ngay khi thắt lưng bắt đầu võng. / Напрягите пресс и ягодицы, дышите ровно.',
    'seed-11':
      '• Tư thế: Đứng thẳng chân rộng ngang vai, hai tay dang ngang song song mặt sàn, vai thả lỏng không nhún lên tai.\n' +
      '• Thực hiện: Xoay hai cánh tay thành vòng tròn nhỏ tiến về trước 15–20 giây, sau đó mở rộng dần biên độ vòng xoay rồi đổi chiều xoay ngược lại.\n' +
      '• Lưu ý: Giữ thân cố định, thở đều; dừng nếu thấy cấn đau trong khớp vai. / Плавные круги руками, плечи опущены.',
    'seed-12':
      '• Tư thế: Ngồi trên thảm, áp hai lòng bàn chân vào nhau, kéo gót chân về gần hông trong mức thoải mái, hai tay giữ cổ chân.\n' +
      '• Thực hiện: Giữ lưng thẳng, thở ra và từ từ gập người từ khớp hông về phía trước, dùng khuỷu tay ấn nhẹ hai gối hướng xuống sàn.\n' +
      '• Giữ & lưu ý: Giữ 30–45 giây, hít thở sâu để thả lỏng cơ khép háng; không nhún giật mạnh. / Наклон от таза с прямой спиной, без рывков.',
    'seed-13':
      '• Tư thế: Bước chân phải lên trước vào tư thế chùng chân sâu, chống tay trái xuống sàn ngay bên cạnh bàn chân phải, chân sau duỗi thẳng.\n' +
      '• Thực hiện: Thở ra, xoay ngực về phía chân trước và vươn tay phải thẳng lên trần nhà, mắt nhìn theo bàn tay; giữ 2 giây rồi hạ tay xuống.\n' +
      '• Đổi bên & lưu ý: Thực hiện 5–8 lần mỗi bên; cảm nhận giãn sâu hông và lưng trên. / Раскрывайте грудную клетку вверх, таз стабилен.',
    'seed-14':
      '• Tư thế: Nằm sấp trên thảm, hai bàn tay chống ngang vai hoặc ngực dưới, khuỷu tay khép sát sườn, mu bàn chân áp sàn.\n' +
      '• Thực hiện: Hít vào, đẩy nhẹ lòng bàn tay nâng ngực rời sàn, kéo vai ra sau và xuống dưới (tư thế rắn hổ mang), giữ hông chạm sàn.\n' +
      '• Hạ xuống & lưu ý: Giữ 3–5 giây, thở ra hạ chậm; không ép quá cao gây đau nhói thắt lưng. / Поднимайте грудь мягко, плечи вниз от ушей.',
    'seed-15':
      '• Tư thế: Đứng đối diện tường, chống hai tay lên tường ngang vai; bước một chân ra sau, duỗi thẳng gối và giữ gót chân sau ấn chặt xuống sàn.\n' +
      '• Thực hiện: Gập gối chân trước và đẩy hông tiến về phía tường cho đến khi cảm nhận căng rõ bắp chân sau.\n' +
      '• Biến thể & lưu ý: Giữ 30 giây (gối thẳng giãn cơ bụng chân), sau đó hơi chùng gối sau giữ thêm 20 giây (giãn gân Achilles/cơ dép) rồi đổi chân. / Пятка задней ноги прижата к полу.',
    'seed-16':
      '• Tư thế: Đứng một tay vịn tường hoặc ghế giữ thăng bằng, chân trụ thẳng nhẹ, thân trên giữ thẳng.\n' +
      '• Thực hiện: Đá chân còn lại nhẹ nhàng về trước – ra sau 10–12 nhịp, sau đó đổi sang đá ngang qua trước mặt và mở rộng sang bên 10–12 nhịp.\n' +
      '• Lưu ý: Tăng dần biên độ từ nhỏ đến lớn, không vặn gập lưng dưới; đổi bên đều. / Плавные махи с нарастающей амплитудой, корпус ровный.',
    'seed-17':
      '• Tư thế: Ngồi hoặc đứng thẳng, hạ hai vai thả lỏng hoàn toàn, mắt nhìn thẳng.\n' +
      '• Thực hiện: Gập cằm sát ngực rồi từ từ trượt cằm dọc xương đòn sang vai phải, nghiêng nhẹ tai hướng về vai, ngửa nhẹ cằm lên (không ép gáy sâu) rồi xoay chậm sang vai trái.\n' +
      '• Lưu ý: Mỗi vòng mất 6–8 giây, đổi chiều sau 3–4 vòng; dừng ngay nếu chóng mặt hoặc đau nhói đốt sống cổ. / Очень медленные круги без резкого запрокидывания.',
    'seed-18':
      '• Tư thế: Ngồi trên thảm, chân trước đặt gập gối góc 90° ngang trước mặt, chân sau cũng gập gối 90° sang bên hông.\n' +
      '• Thực hiện: Giữ lưng thẳng (chống tay nhẹ phía sau nếu cần), từ từ xoay đồng thời hai gối qua giữa rồi lật sang phía ngược lại thành tư thế 90/90 bên kia.\n' +
      '• Lưu ý: Giữ gót chân cố định trên sàn khi xoay, thực hiện chậm 8–10 lần mỗi bên để mở khớp háng. / Перекатывайте колени плавно, пятки на полу.',
    'seed-19':
      '• Tư thế: Chống tứ chi trên thảm: cổ tay ngay dưới vai, đầu gối ngay dưới hông, lưng trung lập.\n' +
      '• Thực hiện: Hít vào, hạ bụng xuống, nâng nhẹ ngực và xương cụt nhìn chếch lên (tư thế Bò); thở ra, cuộn tròn toàn bộ lưng lên cao, thu cằm về ngực và đẩy mạnh tay xuống sàn (tư thế Mèo).\n' +
      '• Nhịp thở & lưu ý: Chuyển động đồng bộ từng đốt sống theo hơi thở, 10–12 chu kỳ chậm rãi. / Двигайтесь плавно в такт дыханию.',
    'seed-20':
      '• Tư thế: Đứng hai chân rộng hơn vai, giữ đầu gối thẳng nhẹ (không khóa cứng), hai tay dang ngang.\n' +
      '• Thực hiện: Hít vào giữ lưng thẳng, gập người từ hông và thở ra xoay thân đưa tay phải chạm mũi chân trái, tay trái vươn thẳng lên cao.\n' +
      '• Đổi bên & lưu ý: Hít vào đứng lên về giữa rồi đổi tay trái chạm chân phải; tập trung kéo giãn gân kheo và lưng trên. / Наклон от таза, спина не округляется.',
    'seed-21':
      '• Tư thế: Đứng trước bậc cầu thang chắc chắn, thân hơi đổ nhẹ về trước, mắt nhìn lên 2–3 bậc phía trên.\n' +
      '• Thực hiện: Bước đều từng bậc (hoặc bước cách 1 bậc để tăng sức mạnh mông/đùi), đặt trọn bàn chân lên bậc và đạp dứt khoát bằng gót + giữa bàn chân.\n' +
      '• Lưu ý: Đánh tay nhịp nhàng theo bước chân, đi xuống chậm để bảo vệ đầu gối. / Ставьте стопу полностью, спускайтесь аккуратно.',
    'seed-22':
      '• Tư thế: Đứng thẳng chân rộng ngang vai, hai tay xuôi theo thân.\n' +
      '• Thực hiện: Gập gối ngồi xổm chống hai tay xuống sàn → bước từng chân (hoặc bật nhẹ) ra sau về tư thế Plank cao → hạ ngực nhẹ (tùy chọn) → bước từng chân về sát tay → đứng thẳng và vươn tay lên trời.\n' +
      '• Hô hấp & lưu ý: Giữ bụng siết chặt khi về tư thế Plank để không võng lưng, kiểm soát nhịp thở đều. / Без резкого прогиба в пояснице в планке.',
    'seed-23':
      '• Tư thế: Chỉnh yên xe sao cho khi bàn đạp ở điểm thấp nhất, đầu gối vẫn hơi chùng nhẹ ~15–20°; lưng thẳng nhẹ, vai thả lỏng.\n' +
      '• Thực hiện: Đạp tròn đều hai chân (kết hợp đạp xuống và kéo nhẹ lên), duy trì guồng chân 75–90 vòng/phút ở mức kháng lực vừa.\n' +
      '• Hô hấp & lưu ý: Thở sâu bằng bụng, tránh gồng cứng tay nắm hoặc lắc hông sang hai bên. / Ровный каденс 75–90 об/мин, колени слегка согнуты.',
    'seed-24':
      '• Tư thế: Vào tư thế Plank cao (chống thẳng tay ngay dưới vai), siết bụng và mông tạo đường thẳng từ đầu đến gót.\n' +
      '• Thực hiện: Thở ra kéo nhanh gối phải về sát ngực rồi đổi ngay sang gối trái luân phiên như đang chạy tại chỗ trên tay.\n' +
      '• Lưu ý: Giữ hông thấp ổn định, không nhấp nhô mông lên cao và không để vai trượt ra sau cổ tay. / Таз низко и стабильно, колени к груди.',
    'seed-25':
      '• Tư thế: Đứng đối diện bục thấp chắc chắn (cao 20–40 cm), chân rộng ngang vai, hơi chùng gối và đưa tay ra sau lấy đà.\n' +
      '• Thực hiện: Vung tay về trước đồng thời bật mạnh hai chân nhảy lên bục, tiếp đất êm bằng cả bàn chân ở tư thế hơi chùng gối.\n' +
      '• Xuống bục & lưu ý: Đứng thẳng hẳn trên bục rồi bước từng chân xuống (không nhảy lùi xuống để bảo vệ gân Achilles). / Приземляйтесь мягко, сходите шагом.',
    'seed-26':
      '• Tư thế: Đứng trên mũi bàn chân, gối hơi chùng, thân đổ nhẹ 5–10° về trước, khuỷu tay gập 90°.\n' +
      '• Thực hiện: Chạy bước cực nhanh và ngắn tại chỗ (hoặc tiến chậm về trước), nhấc chân thấp sát sàn với tần số chạm đất nhanh nhất có thể.\n' +
      '• Lưu ý: Đánh tay nhanh đồng bộ với chân, tiếp đất êm bằng phần ức bàn chân, giữ bụng siết nhẹ. / Быстрые лёгкие шаги на передней части стопы.',
    'seed-27':
      '• Tư thế: Cầm hai tay cầm dây ngang hông, khuỷu tay khép sát sườn, thân thẳng, mắt nhìn ngang về phía trước.\n' +
      '• Thực hiện: Dùng cổ tay (không quay cả cánh tay) xoay dây vòng đều; bật nhảy thấp chỉ cao 2–4 cm đủ cho dây lướt qua dưới mũi chân.\n' +
      '• Lưu ý: Tiếp đất êm bằng mũi bàn chân, gối hơi chùng giảm chấn, thở đều nhịp nhàng. / Вращайте кистями, прыгайте невысоко на носках.',
    'seed-28':
      '• Tư thế: Đặt 2 mốc cách nhau đúng 10 mét trên mặt phẳng không trơn trượt; đứng tư thế xuất phát thấp ở vạch đầu.\n' +
      '• Thực hiện: Bứt tốc hết sức chạy sang mốc 10m → hạ trọng tâm phanh gọn, chạm tay hoặc đặt chân qua vạch → xoay hông đạp mạnh bứt tốc quay về vạch xuất phát.\n' +
      '• Lưu ý: Đổi bên xoay người qua mỗi lượt để cân bằng hai chân; luôn phanh bằng cách hạ thấp hông, không khóa gối. / Снижайте центр тяжести на развороте.',
    'seed-29':
      '• Tư thế: Đứng chân rộng hơn vai, đặt tạ ấm cách mũi chân ~30 cm; gập hông đẩy mông ra sau, lưng thẳng, nắm chắc quai tạ bằng hai tay.\n' +
      '• Thực hiện: Kéo tạ lùa giữa hai đùi trên (sát háng), sau đó thở ra mạnh và bật hông về trước siết chặt mông – bụng để vung tạ lên ngang ngực (cánh tay chỉ làm dây nối, không dùng vai nhấc tạ).\n' +
      '• Hạ tạ & lưu ý: Để tạ tự rơi xuống, chỉ gập hông ở giây cuối khi tay gần chạm đùi; tuyệt đối không ngồi xổm như Squat. / Движение от взрыва таза, спина прямая.',
    'seed-30':
      '• Tư thế: Chọn đoạn dốc thoai thoải (5–8%), đứng xuất phát hơi đổ người song song độ dốc.\n' +
      '• Thực hiện: Đạp mạnh mũi chân và đánh tay dứt khoát từ cằm tới hông để chạy lên dốc trong 10–20 giây với bước ngắn – gọn – nâng gối cao.\n' +
      '• Phục hồi & lưu ý: Đi bộ chậm xuống dốc để hồi nhịp tim hoàn toàn trước lượt tiếp theo; giữ lưng thẳng không gập gù. / Короткий мощный шаг, активная работа рук.',
    'seed-31':
      '• Tư thế: Đứng chân trước chân sau (split stance), thân đổ 45° về trước, trọng lượng dồn 70% lên chân trước, tay đối diện đưa sẵn về trước.\n' +
      '• Thực hiện: Đạp bùng nổ chân trước về sau (như đẩy mặt đất ra xa), đánh tay mạnh và giữ thân thấp trong 3–4 bước đầu rồi nâng dần thân thẳng ở mét thứ 8–10.\n' +
      '• Lưu ý: Nghỉ đủ 45–60 giây giữa các lượt để giữ tốc độ tối đa, không chạy khi cảm thấy căng nhói gân kheo. / Мощный старт под углом, полный отдых между повторами.',
    'seed-32':
      '• Tư thế: Quỳ hai gối trên thảm êm, nhờ bạn tập giữ chặt hai cổ chân (hoặc móc gót dưới thanh cố định chắc chắn), thân thẳng từ gối lên đầu.\n' +
      '• Thực hiện: Siết mông và bụng giữ hông thẳng (không gập mông), hít vào và từ từ đổ toàn thân về phía trước chậm nhất có thể (3–5 giây) bằng lực hãm của gân kheo.\n' +
      '• Đỡ tay & lưu ý: Khi không hãm nổi nữa, đưa hai tay chống sàn đỡ ngực êm rồi đẩy tay nhẹ trở lại vị trí ban đầu. / Опускайтесь максимально медленно, таз прямой.',
    'seed-33':
      '• Tư thế: Đứng thẳng trên đoạn đường phẳng 30m, mắt nhìn thẳng, khuỷu tay gập 90°.\n' +
      '• Thực hiện: Chạy tiến về trước đồng thời nâng luân phiên từng đầu gối lên ngang hông (đùi song song sàn), cổ chân gập mũi chân hướng lên (dorsiflexion).\n' +
      '• Lưu ý: Tiếp đất ngay dưới trọng tâm bằng phần trước bàn chân, giữ thân trên thẳng không ngả lưng ra sau. / Колено до уровня таза, стопа на себя, корпус ровно.',
    'seed-34':
      '• Tư thế: Đứng chân rộng ngang vai, hai tay vươn nhẹ lên trước.\n' +
      '• Thực hiện: Nhanh chóng hạ nửa Squat (1/4–1/2) đồng thời vung mạnh hai tay ra sau → bật nhảy thẳng lên cao hết sức, vươn hai tay lên đỉnh trời.\n' +
      '• Tiếp đất & lưu ý: Tiếp đất êm bằng mũi chân rồi chuyển gót, chùng gối hấp thụ lực (gối thẳng trục mũi chân, không chụm gối); nghỉ 3–5 giây trước lần nhảy tiếp. / Мягкое приземление, колени не заваливаются внутрь.',
    'seed-35':
      '• Tư thế: Đặt 2–3 mốc cách nhau 3–5m, đứng tư thế thể thao (gối chùng nhẹ, trọng tâm thấp, mắt nhìn thẳng).\n' +
      '• Thực hiện: Di chuyển ngang tốc độ cao (lateral shuffle) hoặc bật nhảy ngang sang mốc, dồn lực đạp mạnh má trong bàn chân ngoài để phanh dứt khoát và đổi hướng ngược lại.\n' +
      '• Lưu ý: Giữ đầu gối không đổ vào trong khi phanh, luôn giữ hông thấp để đổi hướng sắc bén như khi qua người trên sân bóng. / Низкий центр тяжести, жёсткий толчок внешней стопой.',
    'seed-36':
      '• Tư thế: Đặt 3 mốc (trái, phải, trước) cách tâm 5m; đứng sẵn ở tâm với trọng tâm thấp trên mũi bàn chân.\n' +
      '• Thực hiện: Khi nghe tín hiệu (hoặc tự chọn ngẫu nhiên), lập tức xoay hông bứt tốc chạm mốc tương ứng rồi chạy lùi hoặc bật ngang về tâm.\n' +
      '• Lưu ý: Bước đầu tiên luôn mở chân về hướng cần chạy, giữ mắt quan sát không gian phía trước. / Быстрая реакция, первый шаг сразу в направлении цели.',
    'seed-37':
      '• Tư thế: Đặt 3 mốc thẳng hàng cách nhau 5m (trái – giữa – phải). Xuất phát ở mốc giữa bằng tư thế 3 điểm hoặc đứng thấp.\n' +
      '• Thực hiện: Bứt tốc 5m sang phải chạm vạch → xoay người bứt tốc 10m qua hết sang mốc trái chạm vạch → xoay người bứt tốc 5m về đích qua mốc giữa.\n' +
      '• Lưu ý: Hạ thấp hông ở hai điểm quay đầu để bảo vệ cơ khép háng và tăng độ bám sân; đổi hướng xuất phát trái/phải qua từng lượt. / Снижайте корпус на разворотах, меняйте сторону старта.',
    'seed-38':
      '• Tư thế: Nằm ngửa co hai gối, bàn chân rộng ngang hông (có thể quấn thêm dây kháng lực miniband quanh trên gối).\n' +
      '• Thực hiện: Thở ra đẩy hông lên tư thế cầu mông thẳng hàng → ở đỉnh, mở tách hai đầu gối sang hai bên 1 giây (siết cơ mông nhỡ) → khép gối lại rồi hạ hông chậm.\n' +
      '• Lưu ý: Giữ hông không bị tụt xuống khi mở gối và giữ bàn chân bám chắc sàn. / Разводите колени в верхней точке, таз не провисает.',
    'seed-39':
      '• Tư thế: Nằm ngửa trên thảm, ép chặt thắt lưng dính sát sàn; giơ hai tay thẳng lên trần và nhấc hai chân co gối vuông góc 90°.\n' +
      '• Thực hiện: Thở ra, duỗi thẳng chân phải gần chạm sàn đồng thời vươn tay trái qua đầu và xoay nhẹ vai phải hướng về gối trái; giữ thắt lưng không hở khỏi sàn.\n' +
      '• Đổi bên & lưu ý: Hít vào thu về giữa rồi đổi bên chậm rãi có kiểm soát. / Поясница плотно прижата к полу, движения плавные.',
    'seed-40':
      '• Tư thế: Chuẩn bị đường chạy phẳng (hoặc sân bóng), khởi động kỹ 10 phút trước khi vào bài.\n' +
      '• Thực hiện: Chạy tốc độ cao 85–95% sức trong đúng 15 giây, sau đó đi bộ hoặc chạy thả lỏng 45 giây để hồi phục rồi lặp lại 6–10 lượt.\n' +
      '• Lưu ý: Giữ bước chạy gọn, thả lỏng vai và hàm; dừng ngay nếu tốc độ tụt mạnh hoặc có cảm giác căng rút gân kheo. / Держите технику на высокой скорости, отдыхайте между спринтами.',
    'seed-41':
      '• Tư thế: Đứng tư thế thủ vật (gối chùng, lưng thẳng, hai tay đặt sẵn phía trước bảo vệ chân).\n' +
      '• Thực hiện: Ngay khi có tín hiệu, bật mạnh hai chân ra sau, đẩy hông sát xuống sàn, ưỡn ngực lên, hai tay chống vững và xoay nhẹ hông sang một bên (như đè vai đối thủ đang lao vào bắt chân).\n' +
      '• Đứng dậy & lưu ý: Bật thu chân nhanh trở lại ngay tư thế thủ vật; không thả rơi đầu gối đập mạnh xuống sàn. / Резкий отброс ног назад, таз к полу, быстрый возврат в стойку.',
    'seed-42':
      '• Tư thế: Đứng tư thế thủ vật chân trước chân sau, trọng tâm thấp, hai tay thủ gọn.\n' +
      '• Thực hiện: Hạ thấp trọng tâm (level change) trước bằng cách gập gối sâu (giữ lưng thẳng không cúi đầu) → bước chân trước xuyên tới, chạm nhẹ gối trước xuống thảm rồi lập tức kéo chân sau lên đặt vuông góc chuẩn bị bật đứng đẩy tới.\n' +
      '• Lưu ý: Tập trên thảm mềm hoặc đeo bảo vệ gối; luôn giữ đầu thẳng và mắt nhìn ngang. / Сначала снижайте уровень, спина прямая, колено мягко на мат.',
    'seed-43':
      '• Tư thế: Ngồi hoặc đứng thẳng, lưng thẳng, vai hạ thả lỏng (có thể dùng tay tự tạo lực cản nhẹ).\n' +
      '• Thực hiện: Đặt lòng bàn tay lên trán đẩy nhẹ trong khi cơ cổ gồng giữ đầu bất động 5–8 giây; lặp lại lần lượt cho sau gáy, thái dương trái và thái dương phải (cường độ chỉ 40–60% sức).\n' +
      '• An toàn & lưu ý: Tuyệt đối không giật cổ đột ngột, thở đều trong lúc gồng; dừng ngay nếu đau nhói hoặc tê lan xuống tay. / Изометрическое сопротивление без рывков, дышите ровно.',
    'seed-44':
      '• Tư thế: Treo người trên thanh xà đơn (hoặc vắt khăn bông/áo võ qua thanh xà để nắm kiểu nắm áo Sambo), hoặc cầm tạ nặng hai bên tay đi bộ (Farmer’s Walk).\n' +
      '• Thực hiện: Bóp chặt tối đa năm ngón tay, giữ cổ tay thẳng và vai siết chắc (không thả lỏng khớp vai), giữ liên tục 20–45 giây mỗi hiệp.\n' +
      '• Lưu ý: Nghỉ 60 giây giữa hiệp để cẳng tay hồi phục, tránh tập quá sát ngày thi đấu. / Максимально плотный хват, запястья ровные, плечи стабильны.',
    'seed-45':
      '• Tư thế: Buộc dây kháng lực vào cột chắc chắn ngang ngực, đứng chân trước chân sau tư thế vật, nắm chặt hai đầu dây bằng tư thế nắm cổ áo/tay áo.\n' +
      '• Thực hiện: Thở ra, xoay nhẹ hông và kéo bùng nổ dây sát về ngực/sườn (ép bả vai và khuỷu tay ra sau như động tác kéo mất thăng bằng đối thủ).\n' +
      '• Trả về & lưu ý: Hít vào trả dây chậm có kiểm soát 2 giây; đổi chân trụ đều hai bên. / Взрывная тяга к корпусу с работой таза, возврат плавный.',
    'seed-46':
      '• Tư thế: Nằm ngửa trên thảm mềm, co gối kéo gót sát mông, hai tay ôm chéo trước ngực (chưa dồn lực lên cổ, trọng lượng đặt trên hai bả vai).\n' +
      '• Thực hiện: Thở ra, đạp bùng nổ hai chân đẩy hông vồng cao nhất có thể, đồng thời xoay nhẹ vai sang trái hoặc phải như động tác lật thoát khi bị đè.\n' +
      '• Hạ xuống & lưu ý: Hít vào hạ lưng về thảm có kiểm soát; làm chủ bài này trước khi tập cầu cổ vật. / Взрывной подъём таза на плечах, шея защищена.',
    'seed-47':
      '• Tư thế: Nằm ngửa trên thảm dày, co gối sát mông, đặt hai bàn tay chống nhẹ cạnh tai để hỗ trợ giảm tải.\n' +
      '• Thực hiện: Từ từ đẩy hông lên cao, tựa trọng lượng chính lên hai vai trên và hai bàn tay, nhẹ nhàng tiếp xúc đỉnh trán/đầu trên thảm ở mức kiểm soát (không dồn toàn bộ trọng lượng lên đốt sống cổ).\n' +
      '• An toàn & lưu ý: Giữ 10–15 giây, thở đều; người mới bắt buộc chống tay hỗ trợ và tập dưới hướng dẫn HLV. / Опора на плечи и руки, без перегрузки шеи.',
    'seed-48':
      '• Tư thế: Từ tư thế cầu vai có tay hỗ trợ trên thảm mềm, cơ cổ và lưng đã được khởi động kỹ.\n' +
      '• Thực hiện: Nhấc hông tạo thành hình vòng cung ổn định, sau đó nhích từng bước chân nhỏ xoay tròn xung quanh trục vai/đầu (hoặc đổi từ cầu ngửa lật sang tư thế quỳ sấp) một cách chậm rãi, kiểm soát.\n' +
      '• An toàn & lưu ý: Chỉ tập khi cổ đã khỏe và không có tiền sử chấn thương đốt sống cổ; dừng ngay nếu chóng mặt. / Выполнять только на мягком мате после разминки шеи.',
    'seed-49':
      '• Tư thế: Nằm ngửa trên thảm (mô phỏng bị giữ dưới đất), co gối bàn chân đặt sát mông, hai khuỷu tay khép sát sườn bảo vệ thân.\n' +
      '• Thực hiện: Đạp mạnh một chân đẩy hông lên và lật người sang hông bên kia, đồng thời đẩy mạnh hông lùi ra sau (kỹ thuật Shrimp / thoát hông) để tạo khoảng trống thu gối vào trong.\n' +
      '• Đổi bên & lưu ý: Thực hiện liên tục 8–10 lần mỗi bên, di chuyển dứt khoát bằng hông và vai. / Мощный отвод таза в сторону (креветка), локти у корпуса.',
    'seed-50':
      '• Tư thế: Đứng chân rộng hơn vai, một chân nhích trước nửa bàn chân, đầu gối chùng thấp, lưng thẳng hơi đổ trước, khuỷu tay khép sát sườn và bàn tay mở sẵn trước ngực.\n' +
      '• Thực hiện: Di chuyển bước trượt nhỏ (trước, sau, trái, phải) giữ nguyên độ cao đầu và không bao giờ bắt chéo hai chân vào nhau; chân nào gần hướng đi bước trước, chân kia kéo theo.\n' +
      '• Lưu ý: Giữ trọng tâm luôn nằm giữa hai chân để sẵn sàng phòng thủ hoặc phản đòn bất cứ lúc nào. / Не скрещивайте ноги, держите постоянный низкий уровень.',
    'seed-51':
      '• Tư thế: Đứng chân rộng bằng hông, đặt một cây gậy (hoặc chắp hai tay sau gáy/trước ngực) giữ 3 điểm chạm thẳng hàng: sau đầu – lưng giữa – xương cùng.\n' +
      '• Thực hiện: Hơi chùng gối 10°, hít vào và đẩy mông thẳng ra sau để gập thân trên về trước tới gần song song sàn, cảm nhận căng rõ gân kheo.\n' +
      '• Đứng lên & lưu ý: Thở ra, siết mông đẩy hông về trước đứng thẳng; bài nền tảng giúp bảo vệ cột sống cho Deadlift và Squat. / Отводите таз назад с прямой спиной, колени мягкие.',
    'seed-52':
      '• Tư thế: Đứng chân rộng ngang vai, mũi chân mở 15°, hai tay duỗi thẳng về trước để giữ thăng bằng.\n' +
      '• Thực hiện: Hít vào, hạ người cực chậm trong 3 giây (tempo 3-1-1), dừng giữ 1 giây ở điểm đùi song song sàn để kiểm tra đầu gối mở đúng hướng mũi chân.\n' +
      '• Đứng lên & lưu ý: Thở ra đứng lên đều; tập trung sửa form hoàn hảo trước khi nâng tạ nặng. / Медленное опускание 3 сек, пауза 1 сек, контроль коленей.',
    'seed-53':
      '• Tư thế: Nằm nghiêng một bên, chống khuỷu tay ngay dưới vai, cẳng tay vuông góc thân, hai chân duỗi thẳng xếp chồng (hoặc đặt chân trên trước chân dưới cho dễ giữ thăng bằng).\n' +
      '• Thực hiện: Thở ra, nâng hông rời sàn tạo đường thẳng tắp từ đầu tới mắt cá chân; siết chặt cơ liên sườn và mông.\n' +
      '• Hô hấp & lưu ý: Giữ 20–40 giây mỗi bên, không để hông tụt xuống hoặc vai bị sụp vào cổ. / Тело в одну линию, таз не провисает, дышите ровно.',
    'seed-54':
      '• Tư thế: Nằm nghiêng chống khuỷu tay dưới vai, đặt bàn chân (hoặc đầu gối cho mức dễ hơn) của chân trên lên ghế thấp/bục, chân dưới thả lỏng phía dưới.\n' +
      '• Thực hiện: Thở ra, dùng cơ khép háng chân trên nâng hông và nhấc chân dưới rời sàn (tư thế Copenhagen Plank), giữ thân thẳng hàng.\n' +
      '• Lưu ý: Giữ 15–25 giây mỗi bên; cực kỳ hiệu quả để phòng chấn thương háng khi đá bóng. / Удерживайте корпус ровно за счёт приводящих мышц.',
    'seed-55':
      '• Tư thế: Quỳ hai gối mở rộng hơn hông trên thảm, hai ngón chân cái chạm nhẹ nhau, ngồi lùi mông về sát gót chân.\n' +
      '• Thực hiện: Vươn dài hai tay thẳng về phía trước, hạ trán chạm nhẹ xuống thảm (tư thế Em bé / Child’s Pose) để kéo giãn toàn bộ cột sống và vai.\n' +
      '• Hô hấp & lưu ý: Hít sâu bằng mũi cảm nhận lưng dưới phồng nhẹ, thở ra chậm 4–6 giây để thả lỏng hoàn toàn. / Глубокое спокойное дыхание, полное расслабление спины.',
    'seed-56':
      '• Tư thế: Nằm nghiêng sang trái, co hai gối vuông góc 90° trước bụng (có thể kẹp gối ôm giữa hai chân để cố định hông), hai tay duỗi thẳng chập vào nhau trước ngực.\n' +
      '• Thực hiện: Hít vào, mở tay phải vung vòng rộng sang phía bên kia như mở trang sách, mắt nhìn theo bàn tay phải tới khi vai phải gần chạm sàn; thở ra giữ 2–3 giây rồi khép lại.\n' +
      '• Đổi bên & lưu ý: Luôn giữ hai đầu gối ép sát nhau trên sàn để chuyển động xoay diễn ra hoàn toàn ở lưng trên và vai. / Колени прижаты к полу, раскрывайте грудь и плечо.',
    'seed-57':
      '• Tư thế: Đứng thẳng chân trần trên sàn phẳng (hoặc thảm gấp đôi để tăng độ khó), hai tay thả lỏng hoặc chống hông, mắt nhìn cố định một điểm trước mặt.\n' +
      '• Thực hiện: Nhấc một chân lên cao ngang gối, giữ gối chân trụ hơi mềm (không khóa khớp), siết nhẹ mông và cổ chân để đứng vững 30–60 giây.\n' +
      '• Nâng cao & lưu ý: Khi đã vững hãy nhắm mắt hoặc xoay đầu nhẹ sang trái/phải để rèn cảm nhận khớp cổ chân phòng lật sơ mi. / Стопа активна, колено мягкое, держите баланс.',
    'seed-58':
      '• Tư thế: Đứng cách tường nửa cánh tay, giơ thẳng một hoặc hai tay áp lòng bàn tay lên tường ngang vai (các ngón tay hướng lên trên, sau đó đổi hướng xuống dưới).\n' +
      '• Thực hiện: Giữ khuỷu tay thẳng và ấn nhẹ lòng bàn tay vào tường 15–20 giây để giãn gân gấp cổ tay và tăng độ dẻo khớp cổ tay.\n' +
      '• Lưu ý: Sau đó xoay tròn cổ tay nhẹ nhàng 10 vòng mỗi chiều; rất tốt trước khi hít đất hoặc tập vật. / Мягкое вытяжение без резкой боли в запястьях.',
    'seed-59':
      '• Tư thế: Đứng thẳng chân rộng ngang vai, hai tay cầm rộng một sợi dây kháng lực hoặc khăn tắm dài trước đùi.\n' +
      '• Thực hiện: Giữ hai khuỷu tay thẳng, hít vào nâng dây qua đỉnh đầu rồi thở ra đưa dần ra sau lưng tới ngang mông (Pass-through) cảm nhận ngực và vai trước mở rộng; sau đó đưa ngược về trước.\n' +
      '• Lưu ý: Nắm rộng hơn nếu thấy cấn vai, di chuyển chậm rãi 8–12 lần không giật cục. / Руки прямые, подберите комфортную ширину хвата.',
    'seed-60':
      '• Tư thế: Nằm ngửa co gối (hoặc ngồi thẳng thoải mái), đặt một tay lên ngực và một tay lên bụng, nhắm nhẹ mắt.\n' +
      '• Thực hiện: Hít vào chậm rãi bằng mũi trong đúng 4 giây (cảm nhận bụng phồng lên trước, ngực ít nhô) → thở ra thật êm và đều bằng miệng hoặc mũi trong 6 giây (xẹp bụng dần).\n' +
      '• Hiệu quả & lưu ý: Lặp lại 8–12 chu kỳ sau buổi tập để hạ nhịp tim, kích hoạt hệ thần kinh phó giao cảm và đẩy nhanh phục hồi. / Вдох 4 сек животом, плавный выдох 6 сек.'
  };

  const buildSeedExercises = () => {
    const out = [];
    SEED_CATALOG_DEFS.forEach(([familyKey, entries], fi) => {
      const preset = FAMILY_SVG_PRESETS[familyKey] || FAMILY_SVG_PRESETS.strength;
      const sportTags = familyKey === 'football'
        ? ['football']
        : familyKey === 'wrestling'
          ? ['wrestling']
          : ['general'];
      entries.forEach(([name, primary, masteryDays], i) => {
        const id = `seed-${String(fi * 10 + i + 1).padStart(2, '0')}`;
        const rawSec = primary === 'Quadriceps'
          ? ['Glutes', 'Hamstrings']
          : primary === 'Core/Hips'
            ? ['Back', 'Abdominals']
            : [primary === 'Hamstrings' ? 'Glutes' : 'Core/Hips', primary === 'Shoulders' ? 'Back' : 'Chest'];
        const secondaryMuscles = [...new Set(rawSec.filter((m) => m !== primary))].slice(0, 2);
        const guide = SEED_GUIDES[id] || '';
        out.push({
          id,
          name,
          x: preset.x,
          y: preset.y,
          path: preset.path,
          w: preset.w,
          r: preset.r,
          n: preset.n,
          primaryMuscles: [primary],
          secondaryMuscles,
          masteryDays,
          level: levelForDays(masteryDays),
          sportTags,
          family: familyKey,
          guide
        });
      });
    });
    return out;
  };

  const BASE_EXERCISES = [
    {
      id: 'ex-squat',
      name: 'Squat / Приседания',
      x: 62, y: 16, path: 'M58 24L46 48L70 52L62 74M56 30H88',
      w: 40, r: 20, n: 5,
      primaryMuscles: ['Quadriceps'],
      secondaryMuscles: ['Glutes', 'Hamstrings'],
      masteryDays: 5,
      level: 2,
      sportTags: ['general', 'football', 'wrestling'],
      family: 'strength',
      guide:
        '• Tư thế: Chân rộng ngang vai, mũi chân mở nhẹ 10–15°, lưng thẳng, ngực mở.\n' +
        '• Thực hiện: Hít vào, đẩy hông ra sau và hạ người đến khi đùi song song sàn; đầu gối mở theo hướng mũi chân.\n' +
        '• Đứng lên: Đạp đều cả bàn chân, thở ra mạnh khi lên. / Спина прямая, колени по носкам.'
    },
    {
      id: 'ex-pushup',
      name: 'Hít đất / Отжимания',
      x: 95, y: 36, path: 'M87 41L20 68M80 45V74',
      w: 30, r: 30, n: 4,
      primaryMuscles: ['Chest'],
      secondaryMuscles: ['Shoulders', 'Core/Hips'],
      masteryDays: 7,
      level: 2,
      sportTags: ['general', 'wrestling'],
      family: 'strength',
      guide:
        '• Tư thế: Tay đặt rộng hơn vai chút, siết chặt bụng và mông tạo đường thẳng từ đầu tới gót.\n' +
        '• Thực hiện: Hít vào, hạ ngực gần chạm sàn, khuỷu tay khép góc ~45° so với thân.\n' +
        '• Đẩy lên: Thở ra, đẩy thẳng tay nhưng không võng lưng. / Тело прямое, локти под 45°.'
    },
    {
      id: 'ex-plank',
      name: 'Plank / Планка',
      x: 98, y: 48, path: 'M90 53L20 68M80 55V72H98',
      w: 45, r: 15, n: 4,
      primaryMuscles: ['Core/Hips'],
      secondaryMuscles: ['Shoulders', 'Back'],
      masteryDays: 3,
      level: 1,
      sportTags: ['general', 'football', 'wrestling'],
      family: 'strength',
      guide:
        '• Tư thế: Chống khuỷu tay ngay dưới vai, cẳng tay song song, mắt nhìn xuống sàn.\n' +
        '• Giữ form: Siết cơ bụng, mông và đùi; tuyệt đối không võng thắt lưng hay nhô mông quá cao.\n' +
        '• Hô hấp: Thở đều và sâu, không nín thở. / Держите корпус ровно, дышите спокойно.'
    },
    {
      id: 'ex-lunge',
      name: 'Chùng chân / Выпады',
      x: 60, y: 12, path: 'M60 20V46L84 50V74M60 46L44 66L22 72',
      w: 40, r: 20, n: 4,
      primaryMuscles: ['Quadriceps'],
      secondaryMuscles: ['Glutes', 'Hamstrings'],
      masteryDays: 7,
      level: 2,
      sportTags: ['general', 'football', 'wrestling'],
      family: 'strength',
      guide:
        '• Tư thế: Đứng thẳng, bước một chân lên trước dài vừa phải, giữ thân trên thẳng.\n' +
        '• Thực hiện: Hít vào, hạ thẳng hông xuống đến khi hai gối tạo góc ~90°, gối sau gần chạm sàn.\n' +
        '• Trở về: Đạp gót chân trước đứng lên, thở ra và đổi bên. / Опускайтесь вертикально, углы ~90°.'
    },
    {
      id: 'ex-crunch',
      name: 'Gập bụng / Скручивания',
      x: 40, y: 34, path: 'M45 41L66 70L86 46L100 74M50 47L76 52',
      w: 30, r: 15, n: 5,
      primaryMuscles: ['Core/Hips'],
      secondaryMuscles: ['Abdominals'],
      masteryDays: 3,
      level: 1,
      sportTags: ['general'],
      family: 'strength',
      guide:
        '• Tư thế: Nằm ngửa, co gối bàn chân đặt trên sàn, tay đặt nhẹ sau tai (không kéo cổ).\n' +
        '• Thực hiện: Thở ra, cuộn vai và lưng trên rời sàn bằng cơ bụng, giữ cằm tách nhẹ ngực.\n' +
        '• Hạ xuống: Hít vào và hạ chậm có kiểm soát. / Не тяните шею руками, скручивайте корпус.'
    },
    {
      id: 'ex-jack',
      name: 'Bật dang tay chân / Джампинг джек',
      x: 60, y: 14, path: 'M60 22V48L40 74M60 48L80 74M36 10L60 28L84 10',
      w: 30, r: 15, n: 6,
      primaryMuscles: ['Full body'],
      secondaryMuscles: ['Calves', 'Shoulders'],
      masteryDays: 2,
      level: 1,
      sportTags: ['general', 'football'],
      family: 'conditioning',
      guide:
        '• Tư thế: Đứng thẳng, hai chân khép, tay xuôi theo thân.\n' +
        '• Thực hiện: Bật nhẹ tách hai chân rộng hơn vai đồng thời vung hai tay qua đầu; bật thu về nhịp đều.\n' +
        '• Lưu ý: Tiếp đất êm bằng mũi bàn chân, hơi chùng gối giảm chấn. / Приземляйтесь мягко на носки.'
    },
    {
      id: 'ex-split',
      name: 'Xoạc ngang / Поперечный шпагат',
      x: 60, y: 24, path: 'M60 32V64L12 74M60 64L108 74M42 70L60 40L78 70',
      w: 60, r: 15, n: 4,
      primaryMuscles: ['Adductors'],
      secondaryMuscles: ['Hamstrings', 'Core/Hips'],
      masteryDays: 60,
      level: 5,
      sportTags: ['general', 'wrestling'],
      family: 'mobility',
      guide:
        '• Làm nóng: Luôn xoay hông và làm nóng 5 phút trước khi ép.\n' +
        '• Thực hiện: Trượt đều hai chân sang ngang, chống tay phía trước đỡ trọng lượng, giữ hông ngang hàng hai gót.\n' +
        '• Hô hấp: Thở ra dài để thả lỏng cơ đùi trong; dừng ngay nếu đau nhói khớp. / Дышите глубоко, без резкой боли.'
    },
    {
      id: 'ex-run',
      name: 'Chạy tại chỗ / Бег на месте',
      x: 68, y: 14, path: 'M64 22L54 46L74 56L70 74M54 46L40 62L20 62M90 28L80 40L62 28L44 30L36 44',
      w: 60, r: 30, n: 5,
      primaryMuscles: ['Full body'],
      secondaryMuscles: ['Calves', 'Quadriceps'],
      masteryDays: 2,
      level: 1,
      sportTags: ['general', 'football'],
      family: 'conditioning',
      guide:
        '• Tư thế: Thân hơi đổ nhẹ về trước, vai thả lỏng, khuỷu tay gập 90° đánh nhịp tự nhiên.\n' +
        '• Thực hiện: Nhấc gối nhịp nhanh, tiếp đất nhẹ nhàng bằng phần giữa/trước bàn chân.\n' +
        '• Hô hấp: Giữ nhịp thở đều 2 nhịp hít – 2 nhịp thở. / Лёгкий шаг, активная работа рук.'
    },
    ...buildSeedExercises()
  ];

  const EXERCISE_IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
  const EXERCISE_IMG_MAP = {
    'ex-squat': 'Bodyweight_Squat/0.jpg',
    'ex-pushup': 'Pushups/0.jpg',
    'ex-plank': 'Plank/0.jpg',
    'ex-lunge': 'Bodyweight_Walking_Lunge/0.jpg',
    'ex-crunch': 'Crunches/0.jpg',
    'ex-jack': 'Star_Jump/0.jpg',
    'ex-split': 'Intermediate_Groin_Stretch/0.jpg',
    'ex-run': 'Jogging_Treadmill/0.jpg',
    'seed-01': 'Pushups/0.jpg',
    'seed-02': 'Bodyweight_Squat/0.jpg',
    'seed-03': 'Goblet_Squat/0.jpg',
    'seed-04': 'Barbell_Glute_Bridge/0.jpg',
    'seed-05': 'Pullups/0.jpg',
    'seed-06': 'Romanian_Deadlift/0.jpg',
    'seed-07': 'Dumbbell_Shoulder_Press/0.jpg',
    'seed-08': 'Dumbbell_Bench_Press/0.jpg',
    'seed-09': 'Wide-Grip_Lat_Pulldown/0.jpg',
    'seed-10': 'Plank/0.jpg',
    'seed-11': 'Arm_Circles/0.jpg',
    'seed-12': 'Groin_and_Back_Stretch/0.jpg',
    'seed-13': 'Worlds_Greatest_Stretch/0.jpg',
    'seed-14': 'Cat_Stretch/0.jpg',
    'seed-15': 'Calf_Stretch_Elbows_Against_Wall/0.jpg',
    'seed-16': 'Hip_Circles_prone/0.jpg',
    'seed-17': 'Isometric_Neck_Exercise_-_Front_And_Back/0.jpg',
    'seed-18': '90_90_Hamstring/0.jpg',
    'seed-19': 'Cat_Stretch/1.jpg',
    'seed-20': 'Hamstring_Stretch/0.jpg',
    'seed-21': 'Stairmaster/0.jpg',
    'seed-22': 'Freehand_Jump_Squat/0.jpg',
    'seed-23': 'Bicycling/0.jpg',
    'seed-24': 'Mountain_Climbers/0.jpg',
    'seed-25': 'Box_Jump_Multiple_Response/0.jpg',
    'seed-26': 'Running_Treadmill/0.jpg',
    'seed-27': 'Rope_Jumping/0.jpg',
    'seed-28': 'Lateral_Cone_Hops/0.jpg',
    'seed-29': 'One-Arm_Kettlebell_Swings/0.jpg',
    'seed-30': 'Trail_Running_Walking/0.jpg',
    'seed-31': 'Bench_Sprint/0.jpg',
    'seed-32': 'Natural_Glute_Ham_Raise/0.jpg',
    'seed-33': 'Knee_Tuck_Jump/0.jpg',
    'seed-34': 'Rocket_Jump/0.jpg',
    'seed-35': 'Lateral_Bound/0.jpg',
    'seed-36': 'Quick_Leap/0.jpg',
    'seed-37': 'Single-Cone_Sprint_Drill/0.jpg',
    'seed-38': 'Single_Leg_Glute_Bridge/0.jpg',
    'seed-39': 'Dead_Bug/0.jpg',
    'seed-40': 'Lunge_Sprint/0.jpg',
    'seed-41': 'Groiners/0.jpg',
    'seed-42': 'Barbell_Lunge/0.jpg',
    'seed-43': 'Lying_Face_Down_Plate_Neck_Resistance/0.jpg',
    'seed-44': 'Farmers_Walk/0.jpg',
    'seed-45': 'Band_Pull_Apart/0.jpg',
    'seed-46': 'Butt_Lift_Bridge/0.jpg',
    'seed-47': 'Isometric_Neck_Exercise_-_Sides/0.jpg',
    'seed-48': 'London_Bridges/0.jpg',
    'seed-49': 'Barbell_Hip_Thrust/0.jpg',
    'seed-50': 'Chest_Push_from_3_point_stance/0.jpg',
    'seed-51': 'Good_Morning/0.jpg',
    'seed-52': 'Bodyweight_Squat/1.jpg',
    'seed-53': 'Side_Bridge/0.jpg',
    'seed-54': 'Adductor_Groin/0.jpg',
    'seed-55': 'Childs_Pose/0.jpg',
    'seed-56': 'Shoulder_Stretch/0.jpg',
    'seed-57': 'Balance_Board/0.jpg',
    'seed-58': 'Wrist_Circles/0.jpg',
    'seed-59': 'Behind_Head_Chest_Stretch/0.jpg',
    'seed-60': 'Stomach_Vacuum/0.jpg'
  };

  // Từ điển tên tiếng Anh cho bài tập & chương trình mặc định (hỗ trợ đọc TTS)
  const EN_EXERCISE_MAP = {
    'ex-squat': 'Squats',
    'ex-pushup': 'Push-ups',
    'ex-plank': 'Plank',
    'ex-lunge': 'Lunges',
    'ex-crunch': 'Crunches',
    'ex-jack': 'Jumping Jacks',
    'ex-split': 'Side Splits',
    'ex-run': 'Running in Place'
  };

  const EN_PHRASE_MAP = [
    ['hiệp đấu sambo', 'Sambo sparring'],
    ['khởi động & bứt tốc', 'Warm up and sprints'],
    ['khởi động', 'Warm up'],
    ['chạy 5 km', '5 kilometer run'],
    ['ép dẻo hông', 'Hip stretch lunges'],
    ['xoạc ngang & dọc', 'Front and side splits'],
    ['giãn xoạc nhẹ', 'Light split stretching'],
    ['plank thư giãn', 'Relaxed plank'],
    ['giãn xoạc', 'Split stretching'],
    ['chùng chân', 'Lunges'],
    ['gập bụng', 'Crunches'],
    ['hít đất', 'Push-ups'],
    ['bật dang tay chân', 'Jumping Jacks'],
    ['xoạc ngang', 'Side Splits'],
    ['chạy tại chỗ', 'Running in Place'],
    ['chân', 'Leg workout'],
    ['core', 'Core workout'],
    ['sambo', 'Sambo']
  ];

  const KB_CATEGORIES = {
    muscles: '💪 Nhóm cơ / Мышцы',
    exercises: '🏋️ Bài tập / Техника',
    recovery: '🛌 Nghỉ ngơi / Отдых',
    custom: '📝 Ghi chú / Заметка'
  };

  // Kho kiến thức nền song ngữ Việt–Nga (Nhóm cơ, Kỹ thuật bài tập, Nghỉ ngơi & Phục hồi)
  const DEFAULT_KNOWLEDGE = [
    {
      id: 'kb-muscle-legs',
      category: 'muscles',
      title: 'Nhóm cơ chân & mông / Ноги и ягодицы',
      tags: ['Đùi trước', 'Đùi sau', 'Bắp chân', 'Chạy 5 km', '48–72h'],
      source: 'Kiến thức nền / База',
      content:
        '• Thành phần chính / Основные мышцы: Đùi trước (квадрицепс), đùi sau (бицепс бедра), cơ mông (ягодичные) và bắp chân (икры).\n' +
        '• Vai trò / Роль: Tạo lực đẩy khi chạy 5 km, bứt tốc đá bóng và giữ trụ thấp vững vàng khi vật Sambo.\n' +
        '• Bài tập trọng tâm / Упражнения: Squat (Приседания), Chùng chân (Выпады), Romanian Deadlift, Nhón bắp chân.\n' +
        '• Thời gian phục hồi / Восстановление: 48–72 giờ sau buổi tập chân nặng.'
    },
    {
      id: 'kb-muscle-back',
      category: 'muscles',
      title: 'Lưng, xô & lực nắm / Спина, широчайшие и хват',
      tags: ['Xô', 'Cầu vai', 'Cẳng tay', 'Sambo', 'Xà đơn', '48h'],
      source: 'Kiến thức nền / База',
      content:
        '• Thành phần chính / Основные мышцы: Cơ xô (широчайшие), cơ cầu vai (трапеции), lưng giữa và cơ cẳng tay – lực nắm (предплечья и хват).\n' +
        '• Vai trò / Роль: Quyết định lực kéo đối thủ, nắm áo (захват) trong Sambo và thành tích hít xà đơn.\n' +
        '• Bài tập trọng tâm / Упражнения: Hít xà đơn (Подтягивания), Treo xà tăng lực nắm, Kéo tạ đơn / Row.\n' +
        '• Thời gian phục hồi / Восстановление: 48 giờ; cẳng tay có thể tập bổ trợ nhẹ cách ngày.'
    },
    {
      id: 'kb-muscle-push',
      category: 'muscles',
      title: 'Ngực, vai & tay sau / Грудь, плечи и трицепс',
      tags: ['Ngực', 'Vai', 'Tay sau', 'Hít đất', '48h'],
      source: 'Kiến thức nền / База',
      content:
        '• Thành phần chính / Основные мышцы: Cơ ngực (грудные), cơ vai trước–giữa–sau (дельты) và tay sau (трицепс).\n' +
        '• Vai trò / Роль: Tạo lực đẩy, giữ khoảng cách khi đối kháng và ổn định khớp vai tránh chấn thương.\n' +
        '• Bài tập trọng tâm / Упражнения: Hít đất (Отжимания), Xà kép (Брусья), Đẩy vai (Жим стоя).\n' +
        '• Thời gian phục hồi / Восстановление: 48 giờ. Nên xoay khớp vai kỹ trước mọi buổi tập.'
    },
    {
      id: 'kb-muscle-core',
      category: 'muscles',
      title: 'Cơ lõi (Core) & hông / Кор и мышцы таза',
      tags: ['Bụng', 'Liên sườn', 'Lưng dưới', 'Thăng bằng', '24–36h'],
      source: 'Kiến thức nền / База',
      content:
        '• Thành phần chính / Основные мышцы: Bụng thẳng (прямая мышца), cơ liên sườn (косые), cơ ngang bụng và dựng sống lưng dưới (поясница).\n' +
        '• Vai trò / Роль: Truyền lực giữa thân trên – thân dưới, chống xoay khi bị quật và bảo vệ cột sống.\n' +
        '• Bài tập trọng tâm / Упражнения: Plank (Планка), Gập bụng (Скручивания), Treo người nâng gối, Giữ tư thế Hollow Body.\n' +
        '• Thời gian phục hồi / Восстановление: 24–36 giờ (nhóm cơ hồi phục nhanh, có thể tập 3–4 buổi/tuần).'
    },
    {
      id: 'kb-ex-squat-lunge',
      category: 'exercises',
      title: 'Kỹ thuật Squat & Chùng chân / Приседания и выпады',
      tags: ['Kỹ thuật', 'Chân', 'Khớp gối'],
      source: 'Kiến thức nền / База',
      content:
        '• Tư thế chân / Постановка ног: Rộng ngang vai, mũi chân mở nhẹ 10–15°, đầu gối luôn mở cùng hướng mũi chân (không chụm gối vào trong).\n' +
        '• Nhịp chuyển động / Темп: Hạ chậm có kiểm soát 2 giây, giữ ngực mở – lưng thẳng, đạp đều cả bàn chân khi đứng lên.\n' +
        '• Hít thở / Дыхание: Hít vào bằng mũi và gồng bụng trước khi xuống, thở ra mạnh khi vượt qua điểm khó nhất.'
    },
    {
      id: 'kb-ex-pushup-pullup',
      category: 'exercises',
      title: 'Kỹ thuật Hít đất & Xà đơn / Отжимания и подтягивания',
      tags: ['Kỹ thuật', 'Calisthenics', 'Khớp vai'],
      source: 'Kiến thức nền / База',
      content:
        '• Hít đất / Отжимания: Siết bụng và mông tạo đường thẳng từ đầu tới gót; khép khuỷu tay khoảng 45° so với thân (tránh bè ngang 90° dễ đau vai).\n' +
        '• Xà đơn / Подтягивания: Bắt đầu bằng động tác hạ và ép bả vai xuống, kéo ngực hướng lên thanh xà, hạ xuống hết biên độ kiểm soát (không giật đà).\n' +
        '• Tăng tiến / Прогрессия: Khi đạt >15 rep chuẩn hãy tăng độ khó (tạm dừng 2 giây ở điểm khó hoặc đeo thêm ba lô tạ nhẹ).'
    },
    {
      id: 'kb-ex-splits',
      category: 'exercises',
      title: 'Nguyên tắc giãn cơ hướng tới xoạc / Растяжка на шпагат',
      tags: ['Xoạc dọc', 'Xoạc ngang', 'PNF', 'An toàn'],
      source: 'Kiến thức nền / База',
      content:
        '• Làm nóng bắt buộc / Разминка: Luôn làm nóng 5–10 phút (chạy bước nhỏ, xoay khớp hông) trước khi ép xoạc sâu.\n' +
        '• Kỹ thuật giữ / Техника: Giữ tĩnh 45–60 giây mỗi bên, thở ra dài và chậm để hệ thần kinh thả lỏng cơ.\n' +
        '• Phương pháp PNF: Ở điểm căng vừa phải, chủ động ấn nhẹ chân xuống sàn 5 giây rồi thả lỏng và hạ hông sâu thêm 1–2 cm.\n' +
        '• Giới hạn an toàn / Безопасность: Cảm giác căng kéo dễ chịu là đúng; đau nhói ở gân kheo hoặc khớp háng phải dừng ngay.'
    },
    {
      id: 'kb-ex-run5k',
      category: 'exercises',
      title: 'Chiến thuật chạy bền 5 km / Техника бега на 5 км',
      tags: ['Chạy 5 km', 'Pace', 'Hô hấp'],
      source: 'Kiến thức nền / База',
      content:
        '• Khởi động / Разминка: 5 phút đi bộ nhanh + xoay cổ chân, gối, hông và nâng cao đùi nhẹ.\n' +
        '• Phân bổ pace / Распределение темпа: Chạy chậm hơn pace mục tiêu 5–10 giây ở 1–2 km đầu để tránh đuối sớm, giữ đều ở km 3–4 và tăng tốc km cuối.\n' +
        '• Nhịp bước & thở / Каденс и дыхание: Bước gọn, tiếp đất giữa bàn chân dưới trọng tâm; thở nhịp 2 bước hít – 2 bước thở (hoặc 3–2).\n' +
        '• Hạ nhiệt / Заминка: Đi bộ thả lỏng 5 phút rồi giãn nhẹ bắp chân và đùi sau.'
    },
    {
      id: 'kb-rec-rest-between',
      category: 'recovery',
      title: 'Thời gian nghỉ giữa các hiệp / Отдых между подходами',
      tags: ['Nghỉ hiệp', '1RM', 'HIIT', 'Sambo'],
      source: 'Kiến thức nền / База',
      content:
        '• Sức mạnh tối đa (1–5 lần nặng): Nghỉ 2–3 phút để hệ thần kinh và ATP hồi phục gần như hoàn toàn.\n' +
        '• Tăng cơ & sức mạnh (6–12 lần): Nghỉ 60–90 giây — cân bằng giữa tổng khối lượng tạ và áp lực chuyển hóa.\n' +
        '• Sức bền cơ / HIIT / Tabata: Nghỉ 10–30 giây giữ nhịp tim cao.\n' +
        '• Mô phỏng hiệp Sambo: 3 phút cường độ cao / 60 giây nghỉ thả lỏng vai và điều hòa nhịp thở.'
    },
    {
      id: 'kb-rec-sleep-muscle',
      category: 'recovery',
      title: 'Giấc ngủ & lịch nghỉ hồi cơ / Сон и восстановление',
      tags: ['Giấc ngủ', 'Hồi phục', 'Lịch tuần'],
      source: 'Kiến thức nền / База',
      content:
        '• Cơ bắp phát triển khi nghỉ, không phải lúc đang tập / Мышцы растут во время отдыха.\n' +
        '• Giấc ngủ / Сон: Duy trì 7–9 giờ/đêm giúp tối ưu hormone tăng trưởng, giảm cortisol và hạn chế chấn thương khi tập vật.\n' +
        '• Nguyên tắc sắp lịch / Планирование: Không tập chân nặng sát ngay ngày đá bóng hoặc chạy 5 km tốc độ cao; dành 1 ngày/tuần (Chủ nhật) cho phục hồi chủ động và giãn cơ nhẹ.'
    },
    {
      id: 'kb-rec-nutrition',
      category: 'recovery',
      title: 'Dinh dưỡng & bù nước quanh buổi tập / Питание и вода',
      tags: ['Protein', 'Nước', 'Năng lượng'],
      source: 'Kiến thức nền / База',
      content:
        '• Trước tập 1,5–2 giờ / До тренировки: Nạp tinh bột hấp thu chậm (yến mạch, kiều mạch гречка, cơm, bánh mì nguyên cám) + ít đạm.\n' +
        '• Trong buổi tập / Во время: Uống từng ngụm nhỏ nước lọc mỗi 15–20 phút; nếu tập Sambo/đá bóng ra nhiều mồ hôi có thể bổ sung điện giải.\n' +
        '• Đạm hằng ngày / Белок: Nhắm khoảng 1,6–2,0 g đạm/kg thể trọng mỗi ngày (thịt nạc, trứng, cá, phô mai tươi творог, sữa chua Hy Lạp) để cơ hồi phục nhanh.'
    },
    {
      id: 'kb-rec-overtraining',
      category: 'recovery',
      title: 'Dấu hiệu quá tải & Tuần giảm tải / Перетренированность и разгрузка',
      tags: ['Quá tải', 'Deload', 'Phòng chấn thương'],
      source: 'Kiến thức nền / База',
      content:
        '• Dấu hiệu cảnh báo / Признаки переутомления: Nhịp tim lúc mới ngủ dậy tăng cao bất thường, đau nhức khớp kéo dài >3 ngày, khó ngủ, mệt mỏi và tụt mức tạ/pace liên tiếp.\n' +
        '• Cách xử lý / Что делать: Thực hiện tuần giảm tải (Deload) sau mỗi 4–6 tuần tập nặng bằng cách giảm 30–50% số hiệp hoặc cường độ nhưng vẫn giữ thói quen vận động nhẹ.'
    },
    {
      id: 'kb-pro-physiology',
      category: 'muscles',
      title: 'Sinh lý vận động & thích nghi / Физиология упражнения',
      tags: ['Sinh lý', 'Tim mạch', 'Sức mạnh', 'Chuyên gia'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Nguyên lý thích nghi / Адаптация: Lực bền, sức mạnh và sức bền tim mạch đều phản ứng với tải lặp lại có kiểm soát. Cơ tăng cường trong giai đoạn nghỉ; tim mạch tiến bộ tốt nhất khi kết hợp tập hiếu khí vừa phải và nâng tải xen kẽ.\n' +
        '• Thực hành / Практика:\n' +
        '  – Giữ nỗ lực vừa phải ở phần lớn buổi tập để duy trì kỹ thuật chuẩn.\n' +
        '  – Thở đều, không nín thở kéo dài nếu không áp dụng kỹ thuật gồng chuyên sâu.\n' +
        '  – Nghỉ đủ giữa hiệp để chất lượng động tác không suy giảm.'
    },
    {
      id: 'kb-pro-overload',
      category: 'exercises',
      title: 'Nguyên tắc tăng tải tiến bộ / Прогрессивная перегрузка',
      tags: ['Tăng tải', 'Lộ trình', 'Chuyên gia'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Quy tắc cốt lõi / Главное правило: Chỉ tăng MỘT biến số tại một thời điểm (số lần lặp, số hiệp, thời gian giữ, độ khó kỹ thuật hoặc mức tạ). Nếu kỹ thuật hoặc giấc ngủ xấu đi, giữ nguyên hoặc giảm tải.\n' +
        '• Thực hành / Практика:\n' +
        '  – Duy trì 2–3 buổi ổn định chuẩn form trước khi tăng mức khó.\n' +
        '  – Chỉ cần tăng thêm 1–2 lần lặp hoặc 2–5% tải mỗi chu kỳ là đủ hiệu quả.\n' +
        '  – Tăng tải không đồng nghĩa với đau khớp hay kiệt sức.'
    },
    {
      id: 'kb-pro-warmup',
      category: 'exercises',
      title: 'Khởi động động & giãn cơ thông minh / Разминка и растяжка',
      tags: ['Khởi động', 'Giãn cơ', 'Mobility', 'Chuyên gia'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Trước buổi tập / До тренировки: Khởi động 5–10 phút làm nóng toàn thân + 3–5 phút mô phỏng động tác chính của buổi tập ở cường độ nhẹ (ưu tiên giãn động, không ép giãn tĩnh quá sâu trước lúc phát lực).\n' +
        '• Sau buổi tập / После тренировки: Hạ nhiệt 5 phút và giãn tĩnh nhẹ nhàng các nhóm cơ vừa làm việc.\n' +
        '• An toàn / Безопасность: Dừng ngay nếu xuất hiện cảm giác đau nhói, kéo rát bất thường hoặc tê.'
    },
    {
      id: 'kb-pro-nutrition',
      category: 'recovery',
      title: 'Dinh dưỡng thể thao thực chiến / Спортивное питание',
      tags: ['Dinh dưỡng', 'Carb', 'Protein', 'Nước'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Cân bằng đa lượng / Баланс: Bữa chính đầy đủ tinh bột (năng lượng), đạm (tái tạo cơ) và chất béo tốt hỗ trợ hấp thụ và phục hồi bền vững.\n' +
        '• Thời điểm / Режим:\n' +
        '  – Ăn bữa chính trước buổi tập nặng 2–3 giờ; tránh thử thức ăn lạ ngay trước buổi tập cường độ cao.\n' +
        '  – Bù nước theo cơn khát và mức độ đổ mồ hôi, tiếp tục bù nước dần sau khi tập xong.'
    },
    {
      id: 'kb-pro-sleep',
      category: 'recovery',
      title: 'Giấc ngủ & điều tiết hệ thần kinh / Сон и восстановление',
      tags: ['Giấc ngủ', 'Thần kinh cơ', 'Phục hồi'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Vai trò / Роль: Ngủ đều giờ giúp tối ưu kết nối thần kinh – cơ, củng cố trí nhớ vận động (kỹ thuật vật, cảm giác bóng) và cân bằng cảm nhận mệt mỏi.\n' +
        '• Thực hành / Практика:\n' +
        '  – Duy trì giờ ngủ và giờ thức ổn định.\n' +
        '  – Sau buổi tập nặng nên xen kẽ 1–2 ngày kiểm soát cường độ nhẹ hơn.\n' +
        '  – Khi cảm thấy ì ạch, phản xạ chậm hoặc hiệu suất tụt liên tiếp, hãy nghỉ hoặc giảm tải thay vì cố ép.'
    },
    {
      id: 'kb-pro-football-safety',
      category: 'exercises',
      title: 'Phòng tránh chấn thương bóng đá / Профилактика травм в футболе',
      tags: ['Đá bóng', 'Gân kheo', 'Khép háng', 'Cổ chân', 'Gối'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Trọng tâm bảo vệ / Ключевые зоны: Bật nhảy, phanh gấp đổi hướng và chạy nước rút lặp lại tạo áp lực lớn lên cổ chân, dây chằng gối, gân kheo và nhóm cơ khép háng.\n' +
        '• Thực hành / Практика:\n' +
        '  – Luyện tiếp đất êm, gối thẳng trục mũi chân trước khi tăng độ cao bật nhảy.\n' +
        '  – Bổ trợ dần bắp chân, gân kheo (Nordic hamstring) và cơ khép háng (Cầu nghiêng).\n' +
        '  – Dừng ngay nếu xuất hiện cơn đau mới ở cổ chân, đầu gối, gân kheo hoặc vùng háng.'
    },
    {
      id: 'kb-pro-wrestling-safety',
      category: 'exercises',
      title: 'An toàn tập Vật & Sambo / Безопасность в борьбе и Самбо',
      tags: ['Sambo', 'Vật', 'Cổ', 'Khớp', 'An toàn'],
      source: 'Kiến thức chuyên gia / Эксперт',
      content:
        '• Nguyên tắc tập luyện / Принципы: Ưu tiên làm chủ các động tác solo (Sprawl, Shot, cầu hông, lực nắm); chỉ tập đối kháng với bạn tập trên thảm mềm, không gian đủ rộng và dưới sự giám sát của HLV.\n' +
        '• Thực hành / Практика:\n' +
        '  – Vỗ thảm (tap) sớm ngay khi cảm thấy khó chịu ở khớp.\n' +
        '  – Không giật ép cổ đột ngột hoặc vặn xoắn khớp gối quá biên độ.\n' +
        '  – Ngừng tập và nghỉ ngơi ngay nếu bị choáng, đau đầu hoặc mất kiểm soát.'
    }
  ];

  const DEFAULT_ROUTINES = [
    {
      id: 'rt-mon-legs-run',
      name: 'Chân + Chạy 5 km / Ноги + Бег 5 км',
      desc: 'Tập sức mạnh chân theo hiệp, sau đó chạy bền 5 km.',
      estMin: 45,
      outdoorSec: 1800,
      isDefault: true,
      steps: [
        { exId: 'ex-squat', name: 'Squat / Приседания', work: 45, rest: 20, rounds: 5 },
        { exId: 'ex-lunge', name: 'Chùng chân / Выпады', work: 40, rest: 20, rounds: 4 },
        { exId: 'ex-run', name: 'Chạy 5 km / Бег 5 км', work: 60, rest: 15, rounds: 1 }
      ]
    },
    {
      id: 'rt-sambo',
      name: 'Tập Sambo / Тренировка Самбо',
      desc: 'Hiệp đấu cường độ cao 3 phút tập / 1 phút nghỉ mô phỏng Sambo.',
      estMin: 60,
      outdoorSec: 3600,
      isDefault: true,
      steps: [
        { exId: 'ex-jack', name: 'Khởi động / Разминка', work: 40, rest: 15, rounds: 4 },
        { exId: 'ex-pushup', name: 'Hiệp đấu Sambo / Схватки 3 мин', work: 180, rest: 60, rounds: 5 }
      ]
    },
    {
      id: 'rt-fullbody-core',
      name: 'Toàn thân + Core / Всё тело + Пресс',
      desc: 'Phát triển sức mạnh toàn thân và cơ lõi giữ thăng bằng.',
      estMin: 35,
      outdoorSec: 1800,
      isDefault: true,
      steps: [
        { exId: 'ex-pushup', name: 'Hít đất / Отжимания', work: 35, rest: 25, rounds: 5 },
        { exId: 'ex-plank', name: 'Plank / Планка', work: 50, rest: 15, rounds: 4 },
        { exId: 'ex-crunch', name: 'Gập bụng / Скручивания', work: 35, rest: 15, rounds: 5 }
      ]
    },
    {
      id: 'rt-splits',
      name: 'Giãn cơ & Xoạc / Растяжка и шпагат',
      desc: 'Giữ căng cơ sâu hướng tới xoạc dọc và xoạc ngang chạm sàn.',
      estMin: 25,
      outdoorSec: 1500,
      isDefault: true,
      steps: [
        { exId: 'ex-lunge', name: 'Ép dẻo hông / Выпады на растяжку', work: 60, rest: 15, rounds: 4 },
        { exId: 'ex-split', name: 'Xoạc ngang & dọc / Шпагат', work: 60, rest: 15, rounds: 6 }
      ]
    },
    {
      id: 'rt-football',
      name: 'Đá bóng / Футбол',
      desc: 'Trận đá bóng hằng tuần. Bấm "Đã tập xong" sau trận.',
      estMin: 90,
      outdoorSec: 5400,
      isDefault: true,
      steps: [
        { exId: 'ex-run', name: 'Khởi động & Bứt tốc / Разминка', work: 45, rest: 15, rounds: 4 }
      ]
    },
    {
      id: 'rt-recovery',
      name: 'Phục hồi & Đo xoạc / Восстановление',
      desc: 'Giãn cơ nhẹ nhàng và đo tiến độ xoạc cuối tuần.',
      estMin: 20,
      outdoorSec: 1200,
      isDefault: true,
      steps: [
        { exId: 'ex-split', name: 'Giãn xoạc nhẹ / Лёгкий шпагат', work: 60, rest: 15, rounds: 4 },
        { exId: 'ex-plank', name: 'Plank thư giãn / Планка', work: 40, rest: 20, rounds: 3 }
      ]
    },
    {
      id: 'rt-football-pro',
      name: '⚽ Bổ trợ Đá bóng – Tốc độ & Phòng ngừa / Футбол – Скорость',
      desc: 'Khởi động, tăng tốc 10m, đổi hướng 5-10-5, bật nhảy, chống hãm gót gân kheo và hít thở phục hồi.',
      estMin: 60,
      outdoorSec: 3600,
      isDefault: true,
      steps: [
        { exId: 'seed-31', name: 'Tăng tốc 10 mét / Ускорение 10 м', work: 20, rest: 40, rounds: 6 },
        { exId: 'seed-37', name: 'Bứt tốc đổi hướng 5-10-5 / Дрилл 5-10-5', work: 25, rest: 45, rounds: 6 },
        { exId: 'seed-34', name: 'Nhảy bật thẳng / Вертикальный прыжок', work: 25, rest: 35, rounds: 4 },
        { exId: 'seed-32', name: 'Chống hãm gót Nordic / Удержание пятки', work: 30, rest: 30, rounds: 3 },
        { exId: 'seed-60', name: 'Hít thở phục hồi 4–6 / Дыхание 4–6', work: 60, rest: 15, rounds: 3 }
      ]
    },
    {
      id: 'rt-sambo-pro',
      name: '🤼 Bổ trợ Vật/Sambo – Hông, Cổ & Lực nắm / Борьба – Кор и хват',
      desc: 'Sprawl solo, cú Shot hạ trọng tâm, kéo dây lực nắm, cầu hông và Plank nghiêng bảo vệ cổ/khớp.',
      estMin: 55,
      outdoorSec: 3300,
      isDefault: true,
      steps: [
        { exId: 'seed-41', name: 'Tư thế Sprawl solo / Соло-спролл', work: 35, rest: 25, rounds: 5 },
        { exId: 'seed-42', name: 'Cú Shot hạ trọng tâm tĩnh / Статичный заход', work: 35, rest: 25, rounds: 5 },
        { exId: 'seed-45', name: 'Kéo dây kháng lực Sambo / Резистивная тяга', work: 40, rest: 20, rounds: 4 },
        { exId: 'seed-46', name: 'Cầu hông bùng nổ / Борцовский мост бёдрами', work: 40, rest: 20, rounds: 4 },
        { exId: 'seed-53', name: 'Plank nghiêng / Боковая планка', work: 30, rest: 15, rounds: 4 }
      ]
    }
  ];

  const AUTO_APPEND_ROUTINE_IDS = ['rt-football-pro', 'rt-sambo-pro'];

  const DEFAULT_SCHEDULE = {
    1: 'rt-mon-legs-run',
    2: 'rt-sambo',
    3: 'rt-sambo',
    4: 'rt-fullbody-core',
    5: 'rt-splits',
    6: 'rt-football',
    0: 'rt-recovery'
  };

  const MUSCLE_BENCHMARKS = [
    {
      id: 'neck',
      name: 'Cổ & Cầu vai / Шея',
      short: 'Cổ',
      tests: [
        { id: 'neck-hold', name: 'Nâng đầu giữ tĩnh (nằm ngửa) / Удержание головы', unit: 'giây', avg: 40, how: 'Nằm ngửa, nhấc đầu cách sàn 3 cm, giữ cằm hơi thu tới khi mỏi.' },
        { id: 'neck-iso', name: 'Chống cổ tĩnh 4 hướng / Изометрия шеи', unit: 'giây', avg: 30, how: 'Tổng thời gian giữ ổn định mỗi hướng (trước/sau/trái/phải) ở lực vừa.' }
      ]
    },
    {
      id: 'shoulders',
      name: 'Vai / Плечи',
      short: 'Vai',
      tests: [
        { id: 'sh-pike', name: 'Hít đất chúi đầu (Pike Push-up) / Отжимания углом', unit: 'lần', avg: 10, how: 'Số lần thực hiện chuẩn liên tục trong 1 hiệp, đầu chạm nhẹ gần sàn.' },
        { id: 'sh-wall-hs', name: 'Giữ trồng chuối tựa tường / Стойка у стены', unit: 'giây', avg: 20, how: 'Thời gian giữ thân thẳng ổn định (tựa tường) tối đa trong 1 lần.' }
      ]
    },
    {
      id: 'chest',
      name: 'Ngực / Грудь',
      short: 'Ngực',
      tests: [
        { id: 'ch-pushup', name: 'Hít đất chuẩn liên tục / Отжимания от пола', unit: 'lần', avg: 20, how: 'Số lần hít đất ngực gần chạm sàn, lưng thẳng, khuỷu khép 45° trong 1 hiệp.' },
        { id: 'ch-wide', name: 'Hít đất chậm (3 giây hạ) / Медленные отжимания', unit: 'lần', avg: 12, how: 'Hạ xuống 3 giây, đẩy dứt khoát; đo sức bền và kiểm soát cơ ngực.' }
      ]
    },
    {
      id: 'back',
      name: 'Lưng & Xô / Спина',
      short: 'Lưng',
      tests: [
        { id: 'bk-pullup', name: 'Hít xà đơn chuẩn / Подтягивания', unit: 'lần', avg: 6, how: 'Số lần kéo cằm qua xà không giật đà, duỗi thẳng tay ở điểm dưới.' },
        { id: 'bk-row', name: 'Kéo xà thấp (Inverted Row) / Австр. подтягивания', unit: 'lần', avg: 15, how: 'Số lần kéo ngực chạm thanh xà thấp, giữ thân thẳng.' }
      ]
    },
    {
      id: 'arms',
      name: 'Tay trước & Tay sau / Руки',
      short: 'Tay',
      tests: [
        { id: 'ar-diamond', name: 'Hít đất kim cương / Алмазные отжимания', unit: 'lần', avg: 10, how: 'Hai bàn tay tạo hình tam giác dưới ngực, hạ kiểm soát hết biên độ.' },
        { id: 'ar-dips', name: 'Chống đẩy xà kép (Dips) / Отжимания на брусьях', unit: 'lần', avg: 8, how: 'Hạ khuỷu tay đạt góc 90° rồi đẩy thẳng lên trong 1 hiệp.' }
      ]
    },
    {
      id: 'forearms',
      name: 'Cẳng tay & Lực nắm / Хват',
      short: 'Lực nắm',
      tests: [
        { id: 'fa-hang', name: 'Treo xà đơn hai tay (Dead Hang) / Вис на турнике', unit: 'giây', avg: 45, how: 'Treo thẳng người nắm chắc xà đơn hai tay tối đa không buông.' },
        { id: 'fa-towel', name: 'Treo khăn nắm kiểu Sambo / Вис на полотенце', unit: 'giây', avg: 20, how: 'Vắt khăn qua xà và bóp chặt treo tối đa (đo lực nắm áo vật).' }
      ]
    },
    {
      id: 'core',
      name: 'Cơ lõi & Bụng / Кор и пресс',
      short: 'Core',
      tests: [
        { id: 'cr-plank', name: 'Giữ Plank chuẩn / Планка', unit: 'giây', avg: 60, how: 'Chống khuỷu tay giữ lưng thẳng không võng tối đa trong 1 lần.' },
        { id: 'cr-hollow', name: 'Giữ Hollow Body / Лодочка', unit: 'giây', avg: 30, how: 'Nằm ngửa ép thắt lưng dính sàn, nhấc vai và chân duỗi thẳng giữ tối đa.' }
      ]
    },
    {
      id: 'glutes',
      name: 'Mông / Ягодицы',
      short: 'Mông',
      tests: [
        { id: 'gl-slbridge', name: 'Cầu mông 1 chân (mỗi bên) / Ягодичный мост на 1 ноге', unit: 'lần', avg: 15, how: 'Số lần đẩy hông cao hết biên độ bằng 1 chân (nhập mức bên yếu hơn).' },
        { id: 'gl-bridge-hold', name: 'Giữ cầu mông 1 chân tĩnh / Удержание моста', unit: 'giây', avg: 35, how: 'Giữ hông thẳng hàng ở đỉnh bằng 1 chân tới khi hông bắt đầu tụt.' }
      ]
    },
    {
      id: 'quads',
      name: 'Đùi trước / Квадрицепс',
      short: 'Đùi trước',
      tests: [
        { id: 'qd-squat', name: 'Squat không tạ liên tục / Приседания', unit: 'lần', avg: 35, how: 'Số lần Squat sâu song song sàn chuẩn kỹ thuật trong 1 hiệp liên tục.' },
        { id: 'qd-wallsit', name: 'Ngồi tựa tường 90° (Wall Sit) / Стульчик у стены', unit: 'giây', avg: 60, how: 'Tựa lưng sát tường, đùi song song mặt sàn (gối 90°), giữ tối đa.' }
      ]
    },
    {
      id: 'hamstrings',
      name: 'Đùi sau & Gân kheo / Задняя бедра',
      short: 'Gân kheo',
      tests: [
        { id: 'hm-sl-ham', name: 'Cầu gân kheo 1 chân (chân duỗi xa) / Мост на бицепс бедра', unit: 'lần', avg: 12, how: 'Đặt gót 1 chân xa mông (gối ~130°), nâng hông siết gân kheo.' },
        { id: 'hm-nordic', name: 'Hãm gót Nordic chậm (3–5s) / Нордические сгибания', unit: 'lần', avg: 4, how: 'Số lần hạ người chậm có kiểm soát bằng gân kheo không rơi tự do.' }
      ]
    },
    {
      id: 'calves',
      name: 'Bắp chân / Икры',
      short: 'Bắp chân',
      tests: [
        { id: 'cv-sl-raise', name: 'Nhón bắp chân 1 chân / Подъём на носок на 1 ноге', unit: 'lần', avg: 20, how: 'Đứng 1 chân trên mép bậc (hoặc sàn), nhón hết biên độ chạm đỉnh.' },
        { id: 'cv-jump-rope', name: 'Nhảy dây liên tục không vấp / Скакалка', unit: 'giây', avg: 60, how: 'Thời gian nhảy dây nhịp đều bằng mũi chân liên tục không nghỉ.' }
      ]
    }
  ];

  const getWarmMuscleColor = (ratio) => {
    if (ratio === null || ratio === undefined || ratio <= 0) return '#4b5563';
    // Tông màu ấm đậm dần theo sức mạnh: vàng kem nhạt -> vàng ấm -> cam đậm -> đỏ cam -> đỏ rực -> đỏ đậm đỉnh cao
    const stops = [
      [0.2, [254, 243, 199]], // #fef3c7
      [0.6, [253, 224, 71]],  // #fde047
      [1.0, [249, 115, 22]],  // #f97316 (mốc người bình thường)
      [1.5, [220, 38, 38]],   // #dc2626 (mạnh)
      [2.0, [153, 27, 27]],   // #991b1b (rất mạnh)
      [2.6, [105, 16, 22]]    // #691016 (đỉnh cao)
    ];
    const r = Math.max(stops[0][0], Math.min(stops[stops.length - 1][0], ratio));
    for (let i = 0; i < stops.length - 1; i++) {
      const [r0, c0] = stops[i];
      const [r1, c1] = stops[i + 1];
      if (r >= r0 && r <= r1) {
        const t = (r - r0) / (r1 - r0);
        const rgb = c0.map((v, idx) => Math.round(v + (c1[idx] - v) * t));
        return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      }
    }
    return '#7f1d1d';
  };

  const getStrengthTier = (ratio) => {
    if (ratio === null || ratio === undefined || ratio <= 0) return { vi: 'Chưa đo', ru: 'Не измерено' };
    if (ratio < 0.6) return { vi: 'Cần rèn thêm', ru: 'Ниже среднего' };
    if (ratio < 1.0) return { vi: 'Tiệm cận chuẩn', ru: 'Почти норма' };
    if (ratio < 1.4) return { vi: 'Đạt chuẩn – Khá', ru: 'Норма / Хорошо' };
    if (ratio < 1.9) return { vi: 'Mạnh (VĐV phong trào)', ru: 'Сильный уровень' };
    if (ratio < 2.3) return { vi: 'Rất mạnh', ru: 'Очень сильно' };
    return { vi: 'Đỉnh cao / Chuyên nghiệp', ru: 'Элитный уровень' };
  };

  const calcMuscleRatio = (muscleDef, testsMap) => {
    if (!muscleDef || !testsMap) return null;
    const ratios = [];
    muscleDef.tests.forEach((t) => {
      const val = Number(testsMap[t.id]);
      if (val > 0 && t.avg > 0) ratios.push(val / t.avg);
    });
    if (!ratios.length) return null;
    const avgRatio = ratios.reduce((s, x) => s + x, 0) / ratios.length;
    return Math.round(avgRatio * 100) / 100;
  };

  const SRS_INTERVALS = [1, 3, 7, 14, 30, 60, 120];

  const addDaysToKey = (dateStr, days) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  const BADGE_DEFS = [
    { id: 'first-workout', ico: '🏅', name: 'Khởi đầu', sub: 'Первый шаг', check: (st) => Object.keys(st.logs.days).length >= 1 },
    { id: 'streak-3', ico: '🔥', name: 'Chuỗi 3 ngày', sub: '3 дня подряд', check: (st, m) => m.bestStreak >= 3 },
    { id: 'streak-7', ico: '⚡', name: 'Tuần lễ thép', sub: '7 дней подряд', check: (st, m) => m.bestStreak >= 7 },
    { id: 'routine-maker', ico: '🧩', name: 'Tự thiết kế', sub: 'Своя программа', check: (st) => st.routines.some((r) => !r.isDefault) },
    { id: 'tonnage-1000', ico: '🏋️', name: 'Tấn tạ tuần', sub: '1000+ кг/нед', check: (st, m) => m.maxWeeklyTonnage >= 1000 },
    { id: 'run-5k', ico: '🏃', name: 'Hoàn thành 5K', sub: 'Забег 5 км', check: (st) => st.logs.runs5k.length >= 1 },
    { id: 'run-sub25', ico: '🚀', name: '5K dưới 25′', sub: '5 км < 25 мин', check: (st) => st.logs.runs5k.some((r) => r.timeSec < 1500) },
    { id: 'split-10', ico: '🤸', name: 'Xoạc ≤ 10 cm', sub: 'Шпагат ≤ 10 см', check: (st) => st.logs.splits.some((s) => s.cm <= 10) },
    { id: 'split-0', ico: '👑', name: 'Chạm sàn 0 cm', sub: 'Полный шпагат', check: (st) => st.logs.splits.some((s) => s.cm === 0) }
  ];

  const defaultState = () => ({
    version: 3,
    migratedLegacy: false,
    meta: {
      theme: 'auto',
      sound: true,
      vibrate: true,
      voiceEnabled: true,
      voiceLang: 'vi',
      weeklyGoal: 5,
      reminderEnabled: false,
      reminderTime: '18:00',
      lastRemindedDate: '',
      updatedAt: ''
    },
    schedule: { ...DEFAULT_SCHEDULE },
    routines: cloneObj(DEFAULT_ROUTINES),
    customExercises: [],
    logs: {
      days: {},
      sets: [],
      runs5k: [],
      gpsRuns: [],
      splits: [],
      records: {},
      recordHistory: {}
    },
    badges: {},
    exerciseOverrides: {},
    knowledge: [],
    muscleTests: {},
    knowledgeSrs: {}
  });

  /* =========================================================
     2. INDEXEDDB STORAGE + SANITIZATION + LEGACY MIGRATION
     ========================================================= */
  const Store = {
    DB_NAME: 'HiepNghiDB',
    STORE_NAME: 'kv',
    KEY: 'appState',
    db: null,
    state: defaultState(),

    showBanner(msg) {
      const el = $('storage-alert');
      el.textContent = msg;
      el.hidden = false;
    },

    openDB() {
      return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
          reject(new Error('IndexedDB không được hỗ trợ'));
          return;
        }
        let settled = false;
        const timer = setTimeout(() => {
          if (!settled) {
            settled = true;
            reject(new Error('IndexedDB timeout'));
          }
        }, 3000);
        const req = indexedDB.open(this.DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.STORE_NAME)) {
            db.createObjectStore(this.STORE_NAME);
          }
        };
        req.onblocked = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(new Error('IndexedDB blocked'));
          }
        };
        req.onsuccess = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve(req.result);
          }
        };
        req.onerror = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(req.error);
          }
        };
      });
    },

    sanitizeSchedule(rawSched) {
      const clean = { ...DEFAULT_SCHEDULE };
      if (!rawSched || typeof rawSched !== 'object') return clean;
      for (let d = 0; d <= 6; d++) {
        if (typeof rawSched[d] === 'string' && rawSched[d].length < 80) {
          clean[d] = rawSched[d];
        }
      }
      return clean;
    },

    sanitizeRoutines(rawList) {
      if (!Array.isArray(rawList) || !rawList.length) return cloneObj(DEFAULT_ROUTINES);
      const valid = rawList
        .filter((r) => r && typeof r.id === 'string' && typeof r.name === 'string' && Array.isArray(r.steps) && r.steps.length > 0)
        .map((r) => ({
          id: r.id.slice(0, 64),
          name: r.name.slice(0, 80),
          desc: typeof r.desc === 'string' ? r.desc.slice(0, 200) : '',
          estMin: Math.max(1, Math.min(300, Number(r.estMin) || 20)),
          outdoorSec: Math.max(60, Math.min(18000, Number(r.outdoorSec) || 1800)),
          isDefault: Boolean(r.isDefault),
          steps: r.steps
            .filter((s) => s && typeof s.name === 'string')
            .map((s) => ({
              exId: typeof s.exId === 'string' ? s.exId.slice(0, 64) : '',
              name: s.name.slice(0, 80),
              work: Math.max(5, Math.min(3600, Math.round(Number(s.work)) || 30)),
              rest: Math.max(0, Math.min(1800, Math.round(Number(s.rest)) || 15)),
              rounds: Math.max(1, Math.min(99, Math.round(Number(s.rounds)) || 3))
            }))
        }))
        .filter((r) => r.steps.length > 0);
      if (!valid.length) return cloneObj(DEFAULT_ROUTINES);
      const existingIds = new Set(valid.map((r) => r.id));
      AUTO_APPEND_ROUTINE_IDS.forEach((defId) => {
        if (!existingIds.has(defId)) {
          const defRt = DEFAULT_ROUTINES.find((d) => d.id === defId);
          if (defRt) valid.push(cloneObj(defRt));
        }
      });
      return valid;
    },

    sanitizeLogs(rawLogs) {
      const l = rawLogs && typeof rawLogs === 'object' ? rawLogs : {};
      const cleanDays = {};
      if (l.days && typeof l.days === 'object') {
        Object.entries(l.days).forEach(([k, v]) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number(v) > 0) {
            cleanDays[k] = Math.min(86400, Math.round(Number(v)));
          }
        });
      }

      const cleanSets = Array.isArray(l.sets)
        ? l.sets
            .filter((s) => s && /^\d{4}-\d{2}-\d{2}$/.test(String(s.d)) && typeof s.ex === 'string')
            .map((s) => {
              const kg = Math.max(0, Math.min(1000, Number(s.kg) || 0));
              const rep = Math.max(1, Math.min(500, Math.round(Number(s.rep)) || 1));
              return { d: s.d, ex: s.ex.slice(0, 60), kg, rep, e1rm: calc1RM(kg, rep) };
            })
        : [];

      const cleanRuns = Array.isArray(l.runs5k)
        ? l.runs5k
            .filter((r) => r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.d)) && Number(r.timeSec) >= 600)
            .map((r) => {
              const timeSec = Math.min(14400, Math.round(Number(r.timeSec)));
              return {
                d: r.d,
                timeSec,
                paceSec: Math.round(timeSec / 5),
                note: typeof r.note === 'string' ? r.note.slice(0, 80) : ''
              };
            })
        : [];

      const cleanSplits = Array.isArray(l.splits)
        ? l.splits
            .filter((sp) => sp && /^\d{4}-\d{2}-\d{2}$/.test(String(sp.d)) && ['left', 'right', 'middle'].includes(sp.type))
            .map((sp) => ({
              d: sp.d,
              type: sp.type,
              cm: Math.max(0, Math.min(150, Number(sp.cm) || 0))
            }))
        : [];

      const cleanRecords = {};
      if (l.records && typeof l.records === 'object') {
        Object.entries(l.records).forEach(([k, v]) => {
          if (typeof k === 'string' && Number(v) > 0) {
            cleanRecords[k.slice(0, 60)] = Math.min(86400, Math.round(Number(v)));
          }
        });
      }

      const cleanHistory = {};
      if (l.recordHistory && typeof l.recordHistory === 'object') {
        Object.entries(l.recordHistory).forEach(([k, arr]) => {
          if (typeof k === 'string' && Array.isArray(arr)) {
            cleanHistory[k.slice(0, 60)] = arr
              .filter((pt) => pt && /^\d{4}-\d{2}-\d{2}$/.test(String(pt.d)) && Number(pt.val) > 0)
              .map((pt) => ({ d: pt.d, val: Math.min(86400, Math.round(Number(pt.val))) }));
          }
        });
      }

      const cleanGpsRuns = Array.isArray(l.gpsRuns)
        ? l.gpsRuns
            .filter((r) => r && /^\d{4}-\d{2}-\d{2}$/.test(String(r.d)) && Number(r.timeSec) > 0)
            .map((r) => {
              const distM = Math.max(0, Math.min(200000, Math.round(Number(r.distM) || 0)));
              const timeSec = Math.max(1, Math.min(86400, Math.round(Number(r.timeSec))));
              const avgSpeedKmh = distM > 0 ? Math.round(((distM / 1000) / (timeSec / 3600)) * 10) / 10 : 0;
              const paceSec = distM >= 50 ? Math.round(timeSec / (distM / 1000)) : 0;
              return {
                id: typeof r.id === 'string' ? r.id.slice(0, 48) : `gps-${r.d}-${timeSec}`,
                d: r.d,
                distM,
                timeSec,
                avgSpeedKmh,
                paceSec,
                note: typeof r.note === 'string' ? r.note.slice(0, 80) : ''
              };
            })
        : [];

      return {
        days: cleanDays,
        sets: cleanSets,
        runs5k: cleanRuns,
        gpsRuns: cleanGpsRuns,
        splits: cleanSplits,
        records: cleanRecords,
        recordHistory: cleanHistory
      };
    },

    sanitizeExerciseOverrides(rawMap) {
      const out = {};
      if (!rawMap || typeof rawMap !== 'object') return out;
      const allowedIds = new Set(BASE_EXERCISES.map((b) => b.id));
      Object.entries(rawMap).forEach(([id, ov]) => {
        if (!allowedIds.has(id) || !ov || typeof ov !== 'object') return;
        const clean = {};
        if (typeof ov.name === 'string' && ov.name.trim()) clean.name = ov.name.trim().slice(0, 60);
        if (ov.w !== undefined) clean.w = Math.max(5, Math.min(3600, Math.round(Number(ov.w)) || 30));
        if (ov.r !== undefined) clean.r = Math.max(0, Math.min(1800, Math.round(Number(ov.r)) || 15));
        if (ov.n !== undefined) clean.n = Math.max(1, Math.min(99, Math.round(Number(ov.n)) || 4));
        if (typeof ov.guide === 'string') clean.guide = ov.guide.trim().slice(0, 2000);
        if (typeof ov.img === 'string' && ov.img.startsWith('data:image/')) clean.img = ov.img;
        out[id] = clean;
      });
      return out;
    },

    sanitizeKnowledge(rawList) {
      if (!Array.isArray(rawList)) return [];
      const validCats = ['muscles', 'exercises', 'recovery', 'custom'];
      return rawList
        .filter((item) => item && typeof item.title === 'string' && typeof item.content === 'string')
        .map((item, idx) => ({
          id: typeof item.id === 'string' ? item.id.slice(0, 64) : `kb-user-${Date.now()}-${idx}`,
          category: validCats.includes(item.category) ? item.category : 'custom',
          title: item.title.trim().slice(0, 100),
          tags: Array.isArray(item.tags)
            ? item.tags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim().slice(0, 30)).slice(0, 8)
            : [],
          content: item.content.trim().slice(0, 3500),
          source: typeof item.source === 'string' ? item.source.trim().slice(0, 90) : '',
          createdAt: typeof item.createdAt === 'string' ? item.createdAt.slice(0, 10) : dayKey(),
          updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt.slice(0, 10) : dayKey()
        }))
        .filter((item) => item.title && item.content);
    },

    sanitizeMuscleTests(rawMap) {
      const out = {};
      if (!rawMap || typeof rawMap !== 'object') return out;
      const validIds = new Set(MUSCLE_BENCHMARKS.flatMap((m) => m.tests.map((t) => t.id)));
      Object.entries(rawMap).forEach(([k, v]) => {
        if (validIds.has(k) && Number(v) > 0) {
          out[k] = Math.min(10000, Math.round(Number(v) * 10) / 10);
        }
      });
      return out;
    },

    sanitizeKnowledgeSrs(rawMap) {
      const out = {};
      if (!rawMap || typeof rawMap !== 'object') return out;
      Object.entries(rawMap).forEach(([id, rec]) => {
        if (typeof id !== 'string' || !rec || typeof rec !== 'object') return;
        const stage = Math.max(0, Math.min(SRS_INTERVALS.length, Math.round(Number(rec.stage) || 0)));
        const nextDate = /^\d{4}-\d{2}-\d{2}$/.test(String(rec.nextDate || '')) ? String(rec.nextDate) : '';
        const lastDate = /^\d{4}-\d{2}-\d{2}$/.test(String(rec.lastDate || '')) ? String(rec.lastDate) : '';
        const reviews = Math.max(0, Math.min(9999, Math.round(Number(rec.reviews) || 0)));
        out[id.slice(0, 64)] = { stage, nextDate, lastDate, reviews };
      });
      return out;
    },

    mergeSafe(base, incoming) {
      if (!incoming || typeof incoming !== 'object') return base;
      const incMeta = incoming.meta && typeof incoming.meta === 'object' ? incoming.meta : {};
      const cleanCustom = Array.isArray(incoming.customExercises)
        ? incoming.customExercises
            .filter((c) => c && typeof c.name === 'string')
            .map((c, idx) => ({
              id: typeof c.id === 'string' ? c.id.slice(0, 64) : `custom-${Date.now()}-${idx}`,
              name: c.name.slice(0, 60),
              w: Math.max(5, Math.min(3600, Math.round(Number(c.w)) || 30)),
              r: Math.max(0, Math.min(1800, Math.round(Number(c.r)) || 15)),
              n: Math.max(1, Math.min(99, Math.round(Number(c.n)) || 4)),
              guide: typeof c.guide === 'string' ? c.guide.trim().slice(0, 2000) : '',
              img: typeof c.img === 'string' && c.img.startsWith('data:image/') ? c.img : ''
            }))
        : [];

      const cleanBadges = {};
      if (incoming.badges && typeof incoming.badges === 'object') {
        Object.entries(incoming.badges).forEach(([k, v]) => {
          if (typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(String(v))) {
            cleanBadges[k.slice(0, 40)] = v;
          }
        });
      }

      return {
        version: 3,
        migratedLegacy: Boolean(incoming.migratedLegacy),
        meta: {
          theme: ['auto', 'light', 'dark'].includes(incMeta.theme) ? incMeta.theme : base.meta.theme,
          sound: incMeta.sound !== undefined ? Boolean(incMeta.sound) : base.meta.sound,
          vibrate: incMeta.vibrate !== undefined ? Boolean(incMeta.vibrate) : base.meta.vibrate,
          voiceEnabled: incMeta.voiceEnabled !== undefined ? Boolean(incMeta.voiceEnabled) : base.meta.voiceEnabled,
          voiceLang: ['vi', 'en', 'ru', 'vi-ru', 'auto'].includes(incMeta.voiceLang) ? incMeta.voiceLang : base.meta.voiceLang,
          weeklyGoal: Math.max(1, Math.min(7, Math.round(Number(incMeta.weeklyGoal)) || 5)),
          reminderEnabled: Boolean(incMeta.reminderEnabled),
          reminderTime: /^\d{2}:\d{2}$/.test(String(incMeta.reminderTime)) ? incMeta.reminderTime : '18:00',
          lastRemindedDate: typeof incMeta.lastRemindedDate === 'string' ? incMeta.lastRemindedDate.slice(0, 10) : '',
          updatedAt: typeof incMeta.updatedAt === 'string' ? incMeta.updatedAt.slice(0, 40) : ''
        },
        schedule: this.sanitizeSchedule(incoming.schedule),
        routines: this.sanitizeRoutines(incoming.routines),
        customExercises: cleanCustom,
        logs: this.sanitizeLogs(incoming.logs),
        badges: cleanBadges,
        exerciseOverrides: this.sanitizeExerciseOverrides(incoming.exerciseOverrides),
        knowledge: this.sanitizeKnowledge(incoming.knowledge),
        muscleTests: this.sanitizeMuscleTests(incoming.muscleTests),
        knowledgeSrs: this.sanitizeKnowledgeSrs(incoming.knowledgeSrs)
      };
    },

    async init() {
      try {
        this.db = await this.openDB();
        const saved = await this.readRaw();
        if (saved && typeof saved === 'object') {
          this.state = this.mergeSafe(defaultState(), saved);
        } else {
          this.migrateFromLocalStorage();
          await this.save();
        }
      } catch (err) {
        console.error('Lỗi khởi tạo IndexedDB:', err);
        this.migrateFromLocalStorage();
        this.showBanner('⚠ Không truy cập được IndexedDB. Dữ liệu đang lưu tạm trên RAM. / Ошибка хранилища.');
      }
      return this.state;
    },

    migrateFromLocalStorage() {
      try {
        const raw = localStorage.getItem('hiepnghi');
        if (!raw) return;
        const old = JSON.parse(raw);
        if (old && typeof old === 'object') {
          if (old.days) this.state.logs.days = old.days;
          if (Array.isArray(old.sets)) {
            this.state.logs.sets = old.sets.map((s) => ({
              ...s,
              e1rm: s.e1rm || calc1RM(Number(s.kg) || 0, Number(s.rep) || 1)
            }));
          }
          if (Array.isArray(old.custom)) {
            this.state.customExercises = old.custom.map((c, idx) => ({
              id: `custom-${Date.now()}-${idx}`,
              name: c.name || 'Bài tùy chỉnh',
              w: Number(c.w) || 30,
              r: Number(c.r) || 15,
              n: Number(c.n) || 4,
              img: c.img || ''
            }));
          }
          if (old.records) this.state.logs.records = old.records;
          this.state.migratedLegacy = true;
          this.state = this.mergeSafe(defaultState(), this.state);
        }
      } catch (_) {
        // Bỏ qua nếu localStorage cũ bị hỏng
      }
    },

    readRaw() {
      return new Promise((resolve, reject) => {
        const tx = this.db.transaction(this.STORE_NAME, 'readonly');
        const req = tx.objectStore(this.STORE_NAME).get(this.KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },

    save(opts = {}) {
      if (!opts.preserveTimestamp && this.state && this.state.meta) {
        this.state.meta.updatedAt = new Date().toISOString();
      }
      if (!this.db) return Promise.resolve(false);
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(this.STORE_NAME, 'readwrite');
          tx.objectStore(this.STORE_NAME).put(this.state, this.KEY);
          tx.oncomplete = () => {
            this.updateQuotaUI();
            if (!opts.skipAutoSync && typeof GistSync !== 'undefined') {
              GistSync.scheduleAutoPush();
            }
            resolve(true);
          };
          tx.onerror = () => {
            this.showBanner('⚠ Bộ nhớ trình duyệt đã đầy, hãy xuất JSON và xóa bớt ảnh cũ. / Память заполнена.');
            resolve(false);
          };
        } catch (_) {
          this.showBanner('⚠ Lỗi ghi dữ liệu vào bộ nhớ máy. / Ошибка записи.');
          resolve(false);
        }
      });
    },

    async updateQuotaUI() {
      if (!navigator.storage || !navigator.storage.estimate) return;
      try {
        const est = await navigator.storage.estimate();
        if (est.usage !== undefined && est.quota) {
          const usedKB = Math.round(est.usage / 1024);
          const pct = Math.min(100, Math.max(1, Math.round((est.usage / est.quota) * 100)));
          $('storage-usage-text').textContent = `${usedKB} KB (${pct}%)`;
          $('storage-usage-fill').style.width = `${pct}%`;
        }
      } catch (_) {}
    }
  };

  /* =========================================================
     3. AUDIO, HAPTICS, WAKE LOCK & REMINDERS
     ========================================================= */
  const Feedback = {
    ctx: null,
    unlock() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = this.ctx || new AudioCtx();
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (_) {}
      Voice.unlock();
    },
    beep(freq, dur = 0.16, type = 'sine') {
      if (!Store.state.meta.sound || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.28, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + dur);
      } catch (_) {}
    },
    vibrate(pattern) {
      if (!Store.state.meta.vibrate || !('vibrate' in navigator)) return;
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
  };

  /* Đọc giọng nói offline (Web Speech API: Việt / Anh / Nga) */
  const Voice = {
    voices: [],
    unlocked: false,

    PHRASES: {
      vi: { prep: 'Chuẩn bị', start: 'Bắt đầu', work: 'Tập', round: 'Hiệp', rest: 'Nghỉ', next: 'Tiếp theo', done: 'Hoàn thành buổi tập' },
      en: { prep: 'Get ready', start: 'Start', work: 'Go', round: 'Round', rest: 'Rest', next: 'Next exercise', done: 'Workout complete' },
      ru: { prep: 'Приготовьтесь', start: 'Начинаем', work: 'Работа', round: 'Раунд', rest: 'Отдых', next: 'Далее', done: 'Тренировка завершена' }
    },

    LANG_CODES: {
      vi: 'vi-VN',
      en: 'en-US',
      ru: 'ru-RU'
    },

    PILL_LABELS: {
      vi: '🔊 VI',
      en: '🔊 EN',
      ru: '🔊 RU',
      'vi-ru': '🔊 VI+RU',
      auto: '🔊 AUTO'
    },

    supported() {
      return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    },

    init() {
      if (!this.supported()) {
        this.updateStatusUI();
        return;
      }
      const load = () => {
        try {
          this.voices = window.speechSynthesis.getVoices() || [];
        } catch (_) {
          this.voices = [];
        }
        this.updateStatusUI();
      };
      load();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = load;
      }
    },

    unlock() {
      if (!this.supported() || this.unlocked) return;
      try {
        this.voices = window.speechSynthesis.getVoices() || this.voices;
        window.speechSynthesis.resume();
        this.unlocked = true;
      } catch (_) {}
    },

    stop() {
      if (!this.supported()) return;
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    },

    hasCyrillic(str) {
      return /[а-яА-ЯёЁ]/.test(str);
    },

    hasViAccent(str) {
      return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(str);
    },

    detectScriptLang(text) {
      if (!text) return 'vi';
      if (this.hasCyrillic(text)) return 'ru';
      if (this.hasViAccent(text)) return 'vi';
      return 'en';
    },

    extractName(rawName, exId, lang) {
      const clean = String(rawName || '').replace(/^\d+\/\d+:\s*/, '').trim();
      if (!clean) return '';
      const parts = clean.split(/\s*[\/|]\s*/).map((p) => p.trim()).filter(Boolean);

      if (lang === 'ru') {
        const ruPart = parts.find((p) => this.hasCyrillic(p));
        return ruPart || parts[parts.length - 1] || clean;
      }

      if (lang === 'vi') {
        const viPart = parts.find((p) => this.hasViAccent(p));
        if (viPart) return viPart;
        const nonRu = parts.find((p) => !this.hasCyrillic(p));
        return nonRu || parts[0] || clean;
      }

      if (lang === 'en') {
        if (parts.length === 1 && !this.hasCyrillic(clean) && !this.hasViAccent(clean)) {
          return clean;
        }
        if (parts.length >= 3) {
          const enPart = parts.find((p) => !this.hasCyrillic(p) && !this.hasViAccent(p));
          if (enPart) return enPart;
        }
        const lower = clean.toLowerCase();
        for (const [kw, enLabel] of EN_PHRASE_MAP) {
          if (lower.includes(kw)) return enLabel;
        }
        if (exId && EN_EXERCISE_MAP[exId]) return EN_EXERCISE_MAP[exId];
        const plainLatin = parts.find((p) => !this.hasCyrillic(p) && !this.hasViAccent(p));
        return plainLatin || parts[0] || clean;
      }

      return parts[0] || clean;
    },

    pickVoice(langShort) {
      if (!this.voices.length && this.supported()) {
        try {
          this.voices = window.speechSynthesis.getVoices() || [];
        } catch (_) {}
      }
      const prefix = langShort.toLowerCase();
      const matches = this.voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
      if (!matches.length) return null;
      return matches.find((v) => v.localService) || matches[0];
    },

    speakSegments(segments) {
      if (!this.supported() || !Store.state.meta.voiceEnabled) return;
      const valid = segments.filter((s) => s && s.text && s.text.trim());
      if (!valid.length) return;
      try {
        window.speechSynthesis.cancel();
        valid.forEach((seg) => {
          const utter = new SpeechSynthesisUtterance(seg.text.trim());
          utter.lang = this.LANG_CODES[seg.lang] || 'vi-VN';
          const v = this.pickVoice(seg.lang);
          if (v) utter.voice = v;
          utter.rate = 1.0;
          utter.pitch = 1.0;
          utter.volume = 1.0;
          window.speechSynthesis.speak(utter);
        });
      } catch (_) {}
    },

    buildPhrase(kind, rawName, exId, lang, roundNum) {
      const p = this.PHRASES[lang] || this.PHRASES.vi;
      const name = this.extractName(rawName, exId, lang);
      if (kind === 'prep') return name ? `${p.prep}. ${name}` : p.prep;
      if (kind === 'work-new') return name ? `${p.start}. ${name}` : p.work;
      if (kind === 'work-round') return roundNum ? `${p.work}. ${p.round} ${roundNum}` : p.work;
      if (kind === 'rest-next') return name ? `${p.rest}. ${p.next}: ${name}` : p.rest;
      if (kind === 'rest') return p.rest;
      if (kind === 'done') return p.done;
      return name;
    },

    announce(kind, rawName = '', exId = '', roundNum = 0) {
      if (!Store.state.meta.voiceEnabled || !this.supported()) return;
      const mode = Store.state.meta.voiceLang || 'vi';

      if (mode === 'vi-ru') {
        const viText = this.buildPhrase(kind, rawName, exId, 'vi', roundNum);
        const ruText = this.buildPhrase(kind, rawName, exId, 'ru', roundNum);
        const segs = [{ lang: 'vi', text: viText }];
        if (ruText && ruText.toLowerCase() !== viText.toLowerCase()) {
          segs.push({ lang: 'ru', text: ruText });
        }
        this.speakSegments(segs);
        return;
      }

      if (mode === 'auto') {
        const clean = String(rawName || '').trim();
        const parts = clean.split(/\s*[\/|]\s*/).map((s) => s.trim()).filter(Boolean);
        if (parts.length <= 1) {
          const detected = this.detectScriptLang(clean);
          this.speakSegments([{ lang: detected, text: this.buildPhrase(kind, clean, exId, detected, roundNum) }]);
        } else {
          const segs = [];
          const seenLang = new Set();
          parts.forEach((part) => {
            const l = this.detectScriptLang(part);
            if (!seenLang.has(l)) {
              seenLang.add(l);
              segs.push({ lang: l, text: this.buildPhrase(kind, part, exId, l, roundNum) });
            }
          });
          this.speakSegments(segs);
        }
        return;
      }

      this.speakSegments([{ lang: mode, text: this.buildPhrase(kind, rawName, exId, mode, roundNum) }]);
    },

    test() {
      this.unlock();
      if (!this.supported()) {
        this.updateStatusUI();
        return;
      }
      const mode = Store.state.meta.voiceLang || 'vi';
      const prevEnabled = Store.state.meta.voiceEnabled;
      Store.state.meta.voiceEnabled = true;
      if (mode === 'en') {
        this.speakSegments([{ lang: 'en', text: 'Next exercise: Push-ups' }]);
      } else if (mode === 'ru') {
        this.speakSegments([{ lang: 'ru', text: 'Следующее упражнение: Отжимания' }]);
      } else if (mode === 'vi-ru') {
        this.speakSegments([
          { lang: 'vi', text: 'Tiếp theo: Hít đất' },
          { lang: 'ru', text: 'Далее: Отжимания' }
        ]);
      } else if (mode === 'auto') {
        this.speakSegments([
          { lang: 'vi', text: 'Hít đất' },
          { lang: 'en', text: 'Push-ups' },
          { lang: 'ru', text: 'Отжимания' }
        ]);
      } else {
        this.speakSegments([{ lang: 'vi', text: 'Tiếp theo: Hít đất' }]);
      }
      Store.state.meta.voiceEnabled = prevEnabled;
    },

    updateClockPill() {
      const btn = $('clock-voice-btn');
      if (!btn) return;
      const enabled = Boolean(Store.state.meta.voiceEnabled);
      const mode = Store.state.meta.voiceLang || 'vi';
      btn.textContent = enabled ? (this.PILL_LABELS[mode] || '🔊 VI') : '🔇 Tắt';
      btn.classList.toggle('is-off', !enabled);
    },

    updateStatusUI() {
      const el = $('voice-status');
      if (!el) return;
      if (!this.supported()) {
        el.textContent = '⚠ Trình duyệt này không hỗ trợ Web Speech API / Голосовой движок не поддерживается.';
        return;
      }
      const hasVi = Boolean(this.pickVoice('vi'));
      const hasEn = Boolean(this.pickVoice('en'));
      const hasRu = Boolean(this.pickVoice('ru'));
      const mark = (ok) => (ok ? '✓' : '—');
      el.textContent = `Giọng trên máy / Голоса: VI ${mark(hasVi)} • EN ${mark(hasEn)} • RU ${mark(hasRu)}`;
    }
  };

  const WakeLockMgr = {
    sentinel: null,
    activeWanted: false,
    async set(active) {
      this.activeWanted = active;
      if (!('wakeLock' in navigator)) return;
      try {
        if (active && !this.sentinel) {
          this.sentinel = await navigator.wakeLock.request('screen');
          $('wakelock-badge').hidden = false;
          this.sentinel.addEventListener('release', () => {
            this.sentinel = null;
            $('wakelock-badge').hidden = true;
          });
        } else if (!active && this.sentinel) {
          await this.sentinel.release();
          this.sentinel = null;
          $('wakelock-badge').hidden = true;
        }
      } catch (_) {
        $('wakelock-badge').hidden = true;
      }
    }
  };

  const Notifier = {
    updateStatusLabel() {
      const el = $('notif-status');
      if (!('Notification' in window)) {
        el.textContent = 'Trình duyệt không hỗ trợ thông báo hệ thống — sẽ dùng banner nhắc trong ứng dụng.';
        return;
      }
      const perm = Notification.permission;
      if (perm === 'granted') {
        el.textContent = '✓ Đã cấp quyền thông báo / Уведомления разрешены.';
      } else if (perm === 'denied') {
        el.textContent = '⚠ Quyền thông báo đang bị chặn trong cài đặt trình duyệt (vẫn hiện nhắc trong app).';
      } else {
        el.textContent = 'Chưa cấp quyền thông báo hệ thống / Разрешение не запрошено.';
      }
    },

    async requestPermission() {
      if (!('Notification' in window)) {
        this.updateStatusLabel();
        return;
      }
      try {
        await Notification.requestPermission();
      } catch (_) {}
      this.updateStatusLabel();
    },

    async checkDue() {
      const meta = Store.state.meta;
      if (!meta.reminderEnabled || !meta.reminderTime) return;
      const today = dayKey();
      if (meta.lastRemindedDate === today) return;
      if (Tracker.hasWorkoutOnDate(today)) return;

      const now = new Date();
      const curHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (curHHMM < meta.reminderTime) return;

      meta.lastRemindedDate = today;
      await Store.save();

      const dow = now.getDay();
      const rt = Store.state.routines.find((r) => r.id === Store.state.schedule[dow]) || Store.state.routines[0];
      const msg = `⏰ Đến giờ tập: ${rt.name} / Пора на тренировку!`;

      $('reminder-banner-text').textContent = msg;
      $('reminder-banner').hidden = false;

      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('Sức khoẻ / Здоровье', { body: msg });
        } catch (_) {}
      }
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (WakeLockMgr.activeWanted) WakeLockMgr.set(true);
      Notifier.checkDue();
    }
  });

  /* =========================================================
     4. TIMER & STOPWATCH ENGINE
     ========================================================= */
  const PHASE_LABELS = {
    prep: 'Chuẩn bị / Приготовься',
    work: 'TẬP / РАБОТА',
    rest: 'NGHỈ / ОТДЫХ'
  };

  const Timer = {
    queue: [],
    idx: 0,
    leftMs: 0,
    endTs: 0,
    intervalId: null,
    swId: null,
    swStart: 0,
    lastPhase: '',

    buildSingleQueue() {
      const w = numVal('w', 5);
      const r = numVal('r', 0);
      const n = numVal('n', 1);
      const singleEx = UI.activeSingleEx || { id: '', name: $('ex').value.trim() };
      const exName = singleEx.name || '';
      const exId = singleEx.id || '';
      const q = [{ t: 'prep', s: 5, label: exName, exName, exId }];
      for (let k = 1; k <= n; k++) {
        q.push({
          t: 'work',
          s: w,
          k,
          n,
          label: exName,
          exName,
          exId,
          isNewExercise: k === 1
        });
        if (r > 0 && k < n) {
          q.push({
            t: 'rest',
            s: r,
            k,
            n,
            label: exName ? `Tiếp: ${exName}` : '',
            exName,
            exId,
            isTransitionRest: false
          });
        }
      }
      return q;
    },

    buildRoutineQueue(routine) {
      const firstStep = routine.steps[0] || { name: routine.name, exId: '' };
      const q = [{
        t: 'prep',
        s: 5,
        label: routine.name,
        exName: firstStep.name,
        exId: firstStep.exId || ''
      }];
      routine.steps.forEach((step, sIdx) => {
        const nextStep = routine.steps[sIdx + 1] || null;
        for (let k = 1; k <= step.rounds; k++) {
          q.push({
            t: 'work',
            s: step.work,
            k,
            n: step.rounds,
            label: `${sIdx + 1}/${routine.steps.length}: ${step.name}`,
            exName: step.name,
            exId: step.exId || '',
            isNewExercise: k === 1
          });
          const isVeryLast = sIdx === routine.steps.length - 1 && k === step.rounds;
          if (step.rest > 0 && !isVeryLast) {
            const isSwitchingExercise = k === step.rounds && Boolean(nextStep);
            const upcoming = isSwitchingExercise ? nextStep : step;
            q.push({
              t: 'rest',
              s: step.rest,
              k,
              n: step.rounds,
              label: `Tiếp: ${upcoming.name}`,
              exName: upcoming.name,
              exId: upcoming.exId || '',
              isTransitionRest: isSwitchingExercise
            });
          }
        }
      });
      return q;
    },

    pulseClock(phase) {
      if (this.lastPhase === phase) return;
      this.lastPhase = phase;
      const el = $('clock');
      el.classList.remove('phase-pulse');
      void el.offsetWidth;
      el.classList.add('phase-pulse');
    },

    draw() {
      const cur = this.queue[this.idx];
      if (!cur) {
        $('time').textContent = fmtTime(numVal('w', 5));
        $('progress-bar').setAttribute('aria-valuenow', '0');
        return;
      }
      const sec = Math.ceil(this.leftMs / 1000);
      const pct = Math.min(100, Math.max(0, 100 - (this.leftMs / (cur.s * 10))));
      $('clock').className = `clock-card ${cur.t}`;
      this.pulseClock(cur.t);
      $('phase').textContent = PHASE_LABELS[cur.t];
      $('time').textContent = fmtTime(sec);
      const roundText = cur.k ? `Hiệp / Раунд ${cur.k}/${cur.n}` : '';
      $('info').textContent = [cur.label, roundText].filter(Boolean).join(' • ');
      $('fill').style.width = `${pct}%`;
      $('progress-bar').setAttribute('aria-valuenow', String(Math.round(pct)));
    },

    stopInterval() {
      clearInterval(this.intervalId);
      this.intervalId = null;
      WakeLockMgr.set(false);
      Voice.stop();
      $('go').textContent = this.queue.length ? 'Tiếp tục / Дальше' : 'Bắt đầu / Старт';
    },

    run() {
      this.endTs = Date.now() + this.leftMs;
      this.intervalId = setInterval(() => this.tick(), 200);
      WakeLockMgr.set(true);
      $('go').textContent = 'Tạm dừng / Пауза';
    },

    startQueue(q) {
      this.swOff();
      this.stopInterval();
      this.queue = q;
      this.idx = 0;
      this.leftMs = q[0].s * 1000;
      this.lastPhase = '';
      if (q[0].exId) UI.showExerciseVisual(q[0].exId);
      else UI.showExerciseGuide(null);
      this.run();
      this.draw();
      if (q[0].t === 'prep') {
        Voice.announce('prep', q[0].exName || q[0].label, q[0].exId);
      } else if (q[0].t === 'work') {
        Voice.announce('work-new', q[0].exName || q[0].label, q[0].exId);
      } else if (q[0].t === 'rest') {
        Voice.announce('rest', q[0].exName || '', q[0].exId);
      }
    },

    tick() {
      const before = Math.ceil(this.leftMs / 1000);
      this.leftMs = this.endTs - Date.now();
      if (this.leftMs <= 0) {
        this.next();
        return;
      }
      const now = Math.ceil(this.leftMs / 1000);
      if (now < before && now <= 3) {
        Feedback.beep(660, 0.12);
        Feedback.vibrate(60);
      }
      this.draw();
    },

    async next() {
      if (!this.queue.length) return;
      const finished = this.queue[this.idx];
      if (finished.t === 'work' && this.leftMs <= 0) {
        const d = dayKey();
        Store.state.logs.days[d] = (Store.state.logs.days[d] || 0) + finished.s;
        await Tracker.evaluateBadges();
        await Store.save();
        UI.refreshAllProgress();
      }
      this.idx++;
      if (this.idx >= this.queue.length) {
        this.queue = [];
        this.stopInterval();
        this.lastPhase = 'done';
        Feedback.beep(1046, 0.45);
        Feedback.vibrate([120, 80, 200]);
        Voice.announce('done');
        $('clock').className = 'clock-card done';
        $('phase').textContent = 'Hoàn thành! Молодец!';
        $('time').textContent = '00:00';
        $('info').textContent = 'Đã lưu vào nhật ký hôm nay / Сохранено';
        $('fill').style.width = '100%';
        return;
      }
      const nxt = this.queue[this.idx];
      if (nxt.exId) UI.showExerciseVisual(nxt.exId);
      else UI.showExerciseGuide(null);
      this.leftMs = nxt.s * 1000;
      this.endTs = Date.now() + this.leftMs;
      if (nxt.t === 'work') {
        Feedback.beep(980, 0.32);
        Feedback.vibrate([150, 60, 150]);
        if (nxt.isNewExercise) {
          Voice.announce('work-new', nxt.exName || nxt.label, nxt.exId);
        } else {
          Voice.announce('work-round', nxt.exName || '', nxt.exId, nxt.k);
        }
      } else {
        Feedback.beep(440, 0.35);
        Feedback.vibrate(220);
        if (nxt.isTransitionRest) {
          Voice.announce('rest-next', nxt.exName || '', nxt.exId);
        } else {
          Voice.announce('rest');
        }
      }
      this.draw();
    },

    reset() {
      this.swOff();
      this.queue = [];
      this.stopInterval();
      this.idx = 0;
      this.lastPhase = '';
      $('clock').className = 'clock-card';
      $('phase').textContent = 'Sẵn sàng / Готов';
      $('info').textContent = '';
      $('fill').style.width = '0%';
      this.draw();
    },

    swOff() {
      clearInterval(this.swId);
      this.swId = null;
      WakeLockMgr.set(false);
      $('sw').textContent = 'Đếm xuôi / Секундомер';
    },

    swTick() {
      $('clock').className = 'clock-card work';
      $('phase').textContent = 'ĐẾM XUÔI / СЕКУНДОМЕР';
      $('time').textContent = fmtTime(Math.floor((Date.now() - this.swStart) / 1000));
      $('info').textContent = $('ex').value.trim() || 'Giữ tư thế / Удержание';
      $('fill').style.width = '0%';
    },

    async swFinish(sec) {
      if (sec < 1) {
        this.reset();
        return;
      }
      const name = $('ex').value.trim() || 'Plank / Планка';
      const d = dayKey();
      const prev = Store.state.logs.records[name];
      Store.state.logs.days[d] = (Store.state.logs.days[d] || 0) + sec;
      const isBest = prev === undefined || sec > prev;
      if (isBest) Store.state.logs.records[name] = sec;

      if (!Store.state.logs.recordHistory[name]) Store.state.logs.recordHistory[name] = [];
      Store.state.logs.recordHistory[name].push({ d, val: sec });

      await Tracker.evaluateBadges();
      await Store.save();
      UI.refreshAllProgress();

      $('clock').className = 'clock-card done';
      $('phase').textContent = 'Đã lưu / Сохранено';
      $('time').textContent = fmtTime(sec);
      $('info').textContent = isBest
        ? (prev === undefined ? 'Kỷ lục đầu tiên! Первый рекорд!' : 'Kỷ lục mới! Новый рекорд!')
        : `Kỷ lục hiện tại / Рекорд: ${fmtTime(prev)}`;
      if (isBest) {
        Feedback.beep(1100, 0.45);
        Feedback.vibrate([120, 70, 180]);
      }
    }
  };

  /* =========================================================
     5. PROGRESS TRACKER, METRICS & SVG CHARTS
     ========================================================= */
  const Tracker = {
    hasWorkoutOnDate(k) {
      const logs = Store.state.logs;
      return (logs.days[k] || 0) > 0 ||
        logs.sets.some((s) => s.d === k) ||
        logs.runs5k.some((r) => r.d === k);
    },

    getStreaks() {
      let current = 0;
      let back = this.hasWorkoutOnDate(dayKey(0)) ? 0 : 1;
      while (back < 3660 && this.hasWorkoutOnDate(dayKey(back))) {
        current++;
        back++;
      }

      const activeSet = new Set([
        ...Object.keys(Store.state.logs.days).filter((k) => Store.state.logs.days[k] > 0),
        ...Store.state.logs.sets.map((s) => s.d),
        ...Store.state.logs.runs5k.map((r) => r.d)
      ]);
      const sorted = Array.from(activeSet).sort();
      let best = current;
      let run = 0;
      let prevTs = null;
      sorted.forEach((dStr) => {
        const [y, m, d] = dStr.split('-').map(Number);
        const ts = Date.UTC(y, m - 1, d);
        if (prevTs !== null && ts - prevTs === 86400000) {
          run++;
        } else {
          run = 1;
        }
        if (run > best) best = run;
        prevTs = ts;
      });
      return { current, best };
    },

    getWeeklySessionsCount() {
      const curWeek = weekStartKey(dayKey(0));
      const activeDates = new Set([
        ...Object.keys(Store.state.logs.days).filter((k) => Store.state.logs.days[k] > 0),
        ...Store.state.logs.sets.map((s) => s.d),
        ...Store.state.logs.runs5k.map((r) => r.d)
      ]);
      let count = 0;
      activeDates.forEach((d) => {
        if (weekStartKey(d) === curWeek) count++;
      });
      return count;
    },

    getWeeklyTonnageSeries() {
      const weeks = [];
      for (let wBack = 3; wBack >= 0; wBack--) {
        const refDate = dayKey(wBack * 7);
        const wkKey = weekStartKey(refDate);
        weeks.push({ wkKey, label: `${wkKey.slice(8)}/${wkKey.slice(5, 7)}`, totalKg: 0 });
      }
      Store.state.logs.sets.forEach((s) => {
        const wk = weekStartKey(s.d);
        const slot = weeks.find((w) => w.wkKey === wk);
        if (slot) slot.totalKg += (Number(s.kg) || 0) * (Number(s.rep) || 1);
      });
      return weeks;
    },

    async evaluateBadges() {
      const { current, best } = this.getStreaks();
      const tonnageSeries = this.getWeeklyTonnageSeries();
      const maxWeeklyTonnage = Math.max(0, ...tonnageSeries.map((w) => w.totalKg));
      const metrics = { currentStreak: current, bestStreak: best, maxWeeklyTonnage };

      BADGE_DEFS.forEach((b) => {
        if (!Store.state.badges[b.id] && b.check(Store.state, metrics)) {
          Store.state.badges[b.id] = dayKey();
        }
      });
    },

    getExerciseSeriesMap() {
      const map = {};

      Store.state.logs.sets.forEach((s) => {
        const label = `${s.ex} (1RM kg)`;
        if (!map[label]) map[label] = { unit: 'kg', pointsByDate: {} };
        const e1rm = s.e1rm || calc1RM(Number(s.kg) || 0, Number(s.rep) || 1);
        const prev = map[label].pointsByDate[s.d] || 0;
        if (e1rm > prev) map[label].pointsByDate[s.d] = e1rm;
      });

      const hist = Store.state.logs.recordHistory || {};
      Object.entries(hist).forEach(([exName, arr]) => {
        const label = `${exName} (giây/сек)`;
        if (!map[label]) map[label] = { unit: 's', pointsByDate: {} };
        arr.forEach((pt) => {
          const prev = map[label].pointsByDate[pt.d] || 0;
          if (pt.val > prev) map[label].pointsByDate[pt.d] = pt.val;
        });
      });

      Object.entries(Store.state.logs.records || {}).forEach(([exName, sec]) => {
        const label = `${exName} (giây/сек)`;
        if (!map[label]) {
          map[label] = { unit: 's', pointsByDate: { [dayKey()]: sec } };
        }
      });

      return map;
    },

    buildSvgLineChart(points, unit) {
      const W = 320;
      const H = 135;
      const padL = 36;
      const padR = 14;
      const padT = 16;
      const padB = 26;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const vals = points.map((p) => p.val);
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const span = maxV - minV || 1;

      const coords = points.map((pt, i) => {
        const x = points.length === 1
          ? padL + plotW / 2
          : padL + (i / (points.length - 1)) * plotW;
        const y = padT + plotH - ((pt.val - minV) / span) * plotH;
        return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, pt };
      });

      const polyStr = coords.map((c) => `${c.x},${c.y}`).join(' ');
      const fmtVal = (v) => (unit === 's' ? fmtTime(v) : `${v}`);

      const circles = coords.map((c) =>
        `<circle cx="${c.x}" cy="${c.y}" r="4" fill="var(--accent-primary)" />`
      ).join('');

      const firstDate = points[0].d.slice(5);
      const lastDate = points[points.length - 1].d.slice(5);

      return `
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ tiến bộ từ ${fmtVal(minV)} đến ${fmtVal(maxV)}">
          <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="var(--border-subtle)" stroke-dasharray="3,3" />
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border-subtle)" />
          <text x="2" y="${padT + 4}" fill="var(--ink-secondary)" font-size="10">${fmtVal(maxV)}</text>
          <text x="2" y="${padT + plotH}" fill="var(--ink-secondary)" font-size="10">${fmtVal(minV)}</text>
          <text x="${padL}" y="${H - 6}" fill="var(--ink-secondary)" font-size="10">${firstDate}</text>
          <text x="${W - padR - 28}" y="${H - 6}" fill="var(--ink-secondary)" font-size="10">${lastDate}</text>
          ${coords.length > 1 ? `<polyline fill="none" stroke="var(--accent-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyStr}" />` : ''}
          ${circles}
        </svg>
      `;
    }
  };

  /* =========================================================
     5B. GPS RUNNING TRACKER (HAVERSINE, AVG SPEED, PACE, CANVAS)
     ========================================================= */
  const haversineMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const fmtDuration = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const GpsTracker = {
    state: 'idle', // 'idle' | 'running' | 'paused'
    watchId: null,
    tickId: null,
    elapsedMs: 0,
    lastTickTs: 0,
    distM: 0,
    curSpeedKmh: 0,
    points: [], // { lat, lon, ts }
    lastKmAnnounced: 0,

    setSignal(text, isErr = false) {
      const el = $('gps-signal-pill');
      if (!el) return;
      el.textContent = text;
      el.style.background = isErr ? 'var(--status-danger)' : '';
      el.style.color = isErr ? '#ffffff' : '';
    },

    updateControls() {
      const idle = this.state === 'idle';
      const startBtn = $('gps-start');
      const pauseBtn = $('gps-pause');
      const finishBtn = $('gps-finish');
      const resetBtn = $('gps-reset');
      if (startBtn) startBtn.hidden = !idle;
      if (pauseBtn) {
        pauseBtn.hidden = idle;
        pauseBtn.textContent = this.state === 'paused' ? '▶ Tiếp tục / Продолжить' : '⏸ Tạm dừng / Пауза';
      }
      if (finishBtn) finishBtn.hidden = idle;
      if (resetBtn) resetBtn.hidden = idle;
    },

    drawRoute() {
      const canvas = $('gps-route-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Subtle background grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let x = 32; x < W; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 34; y < H; y += 34) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      if (this.points.length < 2) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          this.state === 'idle'
            ? 'Bấm "Bắt đầu chạy GPS" để ghi lộ trình / Нажмите Старт'
            : 'Đang thu tín hiệu GPS & vẽ cung đường...',
          W / 2,
          H / 2
        );
        return;
      }

      let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
      this.points.forEach((p) => {
        if (p.lat < minLat) minLat = p.lat;
        if (p.lat > maxLat) maxLat = p.lat;
        if (p.lon < minLon) minLon = p.lon;
        if (p.lon > maxLon) maxLon = p.lon;
      });
      const pad = 18;
      const spanLat = Math.max(0.0002, maxLat - minLat);
      const spanLon = Math.max(0.0002, maxLon - minLon);
      const scale = Math.min((W - pad * 2) / spanLon, (H - pad * 2) / spanLat);
      const offsetX = (W - spanLon * scale) / 2;
      const offsetY = (H - spanLat * scale) / 2;

      const toXY = (p) => [
        offsetX + (p.lon - minLon) * scale,
        H - (offsetY + (p.lat - minLat) * scale)
      ];

      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      this.points.forEach((p, idx) => {
        const [x, y] = toXY(p);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Start dot (green)
      const [sx, sy] = toXY(this.points[0]);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();

      // Current dot (red-orange)
      const [ex, ey] = toXY(this.points[this.points.length - 1]);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(ex, ey, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    },

    renderMetrics() {
      const sec = Math.floor(this.elapsedMs / 1000);
      const distKm = this.distM / 1000;
      const avgSpeedKmh = sec > 0 && distKm > 0 ? (distKm / (sec / 3600)) : 0;
      const avgPaceSec = distKm >= 0.05 && sec > 0 ? Math.round(sec / distKm) : 0;

      if ($('gps-dist')) $('gps-dist').textContent = `${distKm.toFixed(2)} km`;
      if ($('gps-time')) $('gps-time').textContent = fmtDuration(sec);
      if ($('gps-avg-speed')) $('gps-avg-speed').textContent = `${avgSpeedKmh.toFixed(1)} km/h`;
      if ($('gps-avg-pace')) $('gps-avg-pace').textContent = avgPaceSec > 0 ? `${fmtTime(avgPaceSec)} /km` : '--:-- /km';
      if ($('gps-cur-speed')) $('gps-cur-speed').textContent = `${this.curSpeedKmh.toFixed(1)} km/h`;
      if ($('gps-points-info')) $('gps-points-info').textContent = `${this.points.length} điểm GPS`;
      this.drawRoute();
    },

    onPosition(pos) {
      if (this.state !== 'running') return;
      const { latitude: lat, longitude: lon, accuracy, speed } = pos.coords;
      const acc = Math.round(accuracy || 0);
      this.setSignal(acc > 0 ? `📡 GPS ±${acc}m` : '📡 GPS đang bật');

      // Filter noisy GPS jumps
      if (acc > 45 && this.points.length > 0) return;

      const now = pos.timestamp || Date.now();
      if (this.points.length > 0) {
        const prev = this.points[this.points.length - 1];
        const d = haversineMeters(prev.lat, prev.lon, lat, lon);
        const dtSec = Math.max(0.5, (now - prev.ts) / 1000);
        const calcSpeedMs = d / dtSec;
        // Reject impossible GPS teleport (>12 m/s ~ 43 km/h) or micro-jitter (<3m)
        if (calcSpeedMs > 12) return;
        if (d < 3) {
          this.curSpeedKmh = speed !== null && speed >= 0 ? Math.round(speed * 3.6 * 10) / 10 : 0;
          this.renderMetrics();
          return;
        }
        this.distM += d;
        const instantMs = speed !== null && speed >= 0 ? speed : calcSpeedMs;
        this.curSpeedKmh = Math.min(40, Math.round(instantMs * 3.6 * 10) / 10);
      }
      this.points.push({ lat, lon, ts: now });

      // Announce every 1 km split
      const completedKm = Math.floor(this.distM / 1000);
      if (completedKm > this.lastKmAnnounced) {
        this.lastKmAnnounced = completedKm;
        const sec = Math.max(1, Math.floor(this.elapsedMs / 1000));
        const avgKmh = ((this.distM / 1000) / (sec / 3600)).toFixed(1);
        Feedback.beep(880, 180);
        if (Store.state.meta.voiceEnabled) {
          Voice.speak(`Hoàn thành ${completedKm} kilômét. Tốc độ trung bình ${avgKmh} kilômét trên giờ.`);
        }
      }
      this.renderMetrics();
    },

    onError(err) {
      const msg =
        err && err.code === 1
          ? 'Bạn chưa cấp quyền vị trí (GPS) cho trình duyệt.'
          : err && err.code === 2
            ? 'Không tìm thấy tín hiệu GPS — hãy ra ngoài trời thoáng.'
            : 'Tín hiệu GPS yếu, đang thử kết nối lại...';
      this.setSignal('⚠ Lỗi GPS', true);
      setStatus($('gps-status'), msg, true);
    },

    start() {
      if (!('geolocation' in navigator)) {
        setStatus($('gps-status'), 'Trình duyệt hoặc thiết bị này không hỗ trợ GPS.', true);
        return;
      }
      Feedback.unlock();
      this.state = 'running';
      this.elapsedMs = 0;
      this.distM = 0;
      this.curSpeedKmh = 0;
      this.points = [];
      this.lastKmAnnounced = 0;
      this.lastTickTs = Date.now();
      this.setSignal('📡 Đang tìm GPS...');
      setStatus($('gps-status'), 'Đang theo dõi GPS — giữ điện thoại có tín hiệu thoáng trời.');
      WakeLockMgr.set(true);

      this.watchId = navigator.geolocation.watchPosition(
        (pos) => this.onPosition(pos),
        (err) => this.onError(err),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
      );
      this.tickId = setInterval(() => {
        if (this.state === 'running') {
          const now = Date.now();
          this.elapsedMs += now - this.lastTickTs;
          this.lastTickTs = now;
          this.renderMetrics();
        }
      }, 1000);
      this.updateControls();
      this.renderMetrics();
    },

    togglePause() {
      if (this.state === 'running') {
        this.elapsedMs += Date.now() - this.lastTickTs;
        this.state = 'paused';
        this.curSpeedKmh = 0;
        setStatus($('gps-status'), '⏸ Đã tạm dừng chạy GPS / Пауза.');
      } else if (this.state === 'paused') {
        this.state = 'running';
        this.lastTickTs = Date.now();
        setStatus($('gps-status'), '▶ Đang tiếp tục theo dõi GPS...');
      }
      this.updateControls();
      this.renderMetrics();
    },

    stopSensors() {
      if (this.watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(this.watchId);
        this.watchId = null;
      }
      if (this.tickId !== null) {
        clearInterval(this.tickId);
        this.tickId = null;
      }
      WakeLockMgr.set(false);
    },

    reset() {
      this.stopSensors();
      this.state = 'idle';
      this.elapsedMs = 0;
      this.distM = 0;
      this.curSpeedKmh = 0;
      this.points = [];
      this.lastKmAnnounced = 0;
      this.setSignal('📡 Sẵn sàng');
      setStatus($('gps-status'), '');
      this.updateControls();
      this.renderMetrics();
    },

    async finishAndSave() {
      if (this.state === 'running') {
        this.elapsedMs += Date.now() - this.lastTickTs;
      }
      const timeSec = Math.max(1, Math.round(this.elapsedMs / 1000));
      const distM = Math.round(this.distM);
      const distKm = distM / 1000;
      const avgSpeedKmh = distM > 0 ? Math.round((distKm / (timeSec / 3600)) * 10) / 10 : 0;
      const paceSec = distM >= 50 ? Math.round(timeSec / distKm) : 0;
      const note = ($('gps-note') ? $('gps-note').value : '').trim().slice(0, 80);
      const today = dayKey();

      this.stopSensors();
      this.state = 'idle';

      if (!Array.isArray(Store.state.logs.gpsRuns)) Store.state.logs.gpsRuns = [];
      Store.state.logs.gpsRuns.push({
        id: `gps-${Date.now()}`,
        d: today,
        distM,
        timeSec,
        avgSpeedKmh,
        paceSec,
        note
      });
      Store.state.logs.days[today] = (Store.state.logs.days[today] || 0) + timeSec;

      if ($('gps-note')) $('gps-note').value = '';
      await Store.save();
      await Tracker.evaluateBadges();
      UI.renderGpsRuns();
      UI.refreshAllProgress();

      this.setSignal('✓ Đã lưu');
      setStatus(
        $('gps-status'),
        `✓ Đã lưu buổi chạy ${distKm.toFixed(2)} km • ${fmtDuration(timeSec)} • TB ${avgSpeedKmh.toFixed(1)} km/h!`
      );
      this.updateControls();
      this.renderMetrics();
    }
  };

  /* =========================================================
     6. USER INTERFACE CONTROLLERS
     ========================================================= */
  const UI = {
    selectedDow: new Date().getDay(),
    draftRoutineSteps: [],
    activeSingleEx: null,
    activeVisualExId: null,
    exEditingId: null,
    selectedMuscleId: 'chest',
    libSearchQuery: '',
    libMuscleFilter: '',
    libLevelFilter: '',
    libSportFilter: '',
    libSortAsc: true,
    kbCategoryFilter: 'all',
    kbSearchQuery: '',
    kbEditingId: null,
    srsMode: 'due',
    srsCurrentId: null,
    srsFlipped: false,
    srsPracticeIndex: 0,

    switchTab(tabName) {
      document.querySelectorAll('.nav-btn').forEach((btn) => {
        const active = btn.dataset.tab === tabName;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.tab-panel').forEach((panel) => {
        const active = panel.id === `panel-${tabName}`;
        panel.classList.toggle('active', active);
        panel.hidden = !active;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    applyTheme(theme) {
      const root = document.documentElement;
      if (theme === 'light' || theme === 'dark') {
        root.setAttribute('data-theme', theme);
      } else {
        root.removeAttribute('data-theme');
      }
      $('set-theme').value = theme;
    },

    getAllExercises() {
      const overrides = Store.state.exerciseOverrides || {};
      const mergedBase = BASE_EXERCISES.map((b) => {
        const ov = overrides[b.id];
        return ov ? { ...b, ...ov, isBase: true, isOverridden: true } : { ...b, isBase: true, isOverridden: false };
      });
      const customs = (Store.state.customExercises || []).map((c) => ({ ...c, isBase: false, isOverridden: false }));
      return [...mergedBase, ...customs];
    },

    buildFallbackSvg(ex) {
      const wrap = document.createElement('div');
      wrap.innerHTML = ex.x
        ? `<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="${ex.x}" cy="${ex.y}" r="7"/><path d="${ex.path}"/></svg>`
        : '<svg viewBox="0 0 120 80" aria-hidden="true"></svg>';
      return wrap.firstChild;
    },

    renderArtwork(ex) {
      const defaultRemote = ex.id && EXERCISE_IMG_MAP[ex.id]
        ? EXERCISE_IMG_BASE + EXERCISE_IMG_MAP[ex.id]
        : '';
      const src = ex.img || defaultRemote;
      if (src) {
        const img = new Image();
        img.src = src;
        img.alt = ex.name;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
          img.onerror = null;
          if (img.parentNode) {
            img.replaceWith(this.buildFallbackSvg(ex));
          }
        };
        return img;
      }
      return this.buildFallbackSvg(ex);
    },

    showExerciseGuide(ex) {
      const card = $('clock-guide-card');
      if (!card) return;
      if (!ex) {
        card.hidden = true;
        this.activeVisualExId = null;
        return;
      }
      this.activeVisualExId = ex.id;
      const guideText = (ex.guide || '').trim();
      $('clock-guide-title').textContent = `📖 Cách thực hiện / Техника: ${ex.name}`;
      const metaEl = $('clock-guide-meta');
      if (metaEl) {
        const chips = [];
        const lvl = ex.level || levelForDays(ex.masteryDays);
        if (lvl > 0) {
          chips.push(`<span class="ex-level-pill">${LEVEL_SHORT[lvl] || `Cấp ${lvl}`}${ex.masteryDays ? ` · ~${ex.masteryDays} ngày` : ''}</span>`);
        }
        (ex.sportTags || []).filter((s) => s !== 'general').forEach((s) => {
          if (SPORT_LABELS[s]) chips.push(`<span class="ex-sport-pill">${SPORT_LABELS[s]}</span>`);
        });
        (ex.primaryMuscles || []).forEach((m) => {
          chips.push(`<span class="ex-muscle-tag is-primary">Chính: ${MUSCLE_LABELS[m] || m}</span>`);
        });
        (ex.secondaryMuscles || []).forEach((m) => {
          chips.push(`<span class="ex-muscle-tag">Phụ: ${MUSCLE_LABELS[m] || m}</span>`);
        });
        metaEl.innerHTML = chips.join('');
        metaEl.hidden = chips.length === 0;
      }
      $('clock-guide-text').textContent = guideText || 'Chưa có hướng dẫn chi tiết. Bấm "✎ Sửa hướng dẫn" để thêm cách thực hiện động tác. / Пока нет инструкции.';
      card.hidden = false;
    },

    showExerciseVisual(exId) {
      const ex = this.getAllExercises().find((item) => item.id === exId);
      if (!ex) {
        this.showExerciseGuide(null);
        return;
      }
      const cap = document.createElement('figcaption');
      cap.textContent = ex.name;
      $('pic').replaceChildren(this.renderArtwork(ex), cap);
      this.showExerciseGuide(ex);
    },

    resetExerciseForm() {
      this.exEditingId = null;
      $('nm').value = '';
      $('ex-w').value = $('w').value || '30';
      $('ex-r').value = $('r').value || '15';
      $('ex-n').value = $('n').value || '4';
      $('ex-guide').value = '';
      $('img').value = '';
      $('ex-clear-img').checked = false;
      $('ex-clear-img-wrap').hidden = true;
      $('ex-form-summary').textContent = '+ Thêm / Sửa bài tập / Добавить или изменить';
      $('new').textContent = '💾 Lưu bài tập / Сохранить';
      $('ex-cancel-edit').hidden = true;
      $('ex-reset-default').hidden = true;
    },

    startEditExercise(ex) {
      this.exEditingId = ex.id;
      $('nm').value = ex.name;
      $('ex-w').value = String(ex.w || 30);
      $('ex-r').value = String(ex.r !== undefined ? ex.r : 15);
      $('ex-n').value = String(ex.n || 4);
      $('ex-guide').value = ex.guide || '';
      $('img').value = '';
      $('ex-clear-img').checked = false;
      $('ex-clear-img-wrap').hidden = !ex.img;
      $('ex-form-summary').textContent = `✎ Đang sửa: ${ex.name}`;
      $('new').textContent = '💾 Cập nhật bài tập / Обновить';
      $('ex-cancel-edit').hidden = false;
      $('ex-reset-default').hidden = !(ex.isBase && ex.isOverridden);
      $('ex-form-accordion').open = true;
      setStatus($('nmsg'), 'Đang chỉnh sửa bài tập / Редактирование упражнения...');
      $('ex-form-accordion').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('ex-guide').focus();
    },

    renderTodayAndWeek() {
      const todayDow = new Date().getDay();
      const routineId = Store.state.schedule[this.selectedDow] || DEFAULT_SCHEDULE[this.selectedDow];
      const routine = Store.state.routines.find((r) => r.id === routineId) || Store.state.routines[0];
      const dayMeta = DAY_NAMES.find((d) => d.dow === this.selectedDow);

      $('today-date').textContent = this.selectedDow === todayDow
        ? `Hôm nay • ${dayMeta.full}`
        : `Lịch ${dayMeta.full}`;
      $('today-est').textContent = `~${routine.estMin} phút / мин`;
      $('today-title').textContent = routine.name;
      $('today-desc').textContent = routine.desc || '';

      $('today-steps').replaceChildren(
        ...routine.steps.map((st) => {
          const li = document.createElement('li');
          const left = document.createElement('span');
          left.textContent = st.name;
          const right = document.createElement('strong');
          right.textContent = `${st.work}s / ${st.rest}s × ${st.rounds}`;
          li.append(left, right);
          return li;
        })
      );

      $('week-grid').replaceChildren(
        ...DAY_NAMES.map((d) => {
          const rId = Store.state.schedule[d.dow];
          const rt = Store.state.routines.find((x) => x.id === rId) || Store.state.routines[0];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'day-card';
          if (d.dow === todayDow) btn.classList.add('is-today');
          if (d.dow === this.selectedDow) btn.classList.add('is-selected');
          btn.innerHTML = `
            <span class="day-card-head">
              <span>${d.short}</span>
              ${d.dow === todayDow ? '<span>●</span>' : ''}
            </span>
            <span class="day-card-focus">${rt.name.split('/')[0].trim()}</span>
          `;
          btn.onclick = () => {
            this.selectedDow = d.dow;
            $('today-status').textContent = '';
            this.renderTodayAndWeek();
          };
          return btn;
        })
      );
    },

    renderWeeklyGoal() {
      const done = Tracker.getWeeklySessionsCount();
      const target = Math.max(1, Number(Store.state.meta.weeklyGoal) || 5);
      const pct = Math.min(100, Math.round((done / target) * 100));
      $('weekly-goal-count').textContent = `${done} / ${target} buổi`;
      $('weekly-goal-fill').style.width = `${pct}%`;
      const bar = $('weekly-goal-bar');
      bar.setAttribute('aria-valuemax', String(target));
      bar.setAttribute('aria-valuenow', String(done));
      $('weekly-goal-hint').textContent = done >= target
        ? '🎉 Đã hoàn thành mục tiêu tuần! Цель недели выполнена!'
        : `Còn ${target - done} buổi nữa để đạt mục tiêu tuần / Осталось ${target - done} тр.`;
    },

    renderSavedRoutines() {
      $('routines-list').replaceChildren(
        ...Store.state.routines.map((rt) => {
          const row = document.createElement('div');
          row.className = 'routine-item';

          const info = document.createElement('div');
          info.className = 'routine-item-info';
          const title = document.createElement('strong');
          title.textContent = rt.name;
          const sub = document.createElement('span');
          sub.textContent = `${rt.steps.length} bài • ~${rt.estMin} phút`;
          info.append(title, sub);

          const actions = document.createElement('div');
          actions.className = 'routine-item-actions';

          const runBtn = document.createElement('button');
          runBtn.type = 'button';
          runBtn.className = 'btn-mini run';
          runBtn.textContent = '▶ Tập';
          runBtn.setAttribute('aria-label', `Bắt đầu ${rt.name}`);
          runBtn.onclick = () => {
            Feedback.unlock();
            this.switchTab('timer');
            Timer.startQueue(Timer.buildRoutineQueue(rt));
          };
          actions.append(runBtn);

          if (!rt.isDefault) {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn-mini del';
            delBtn.textContent = '✕';
            delBtn.setAttribute('aria-label', `Xóa ${rt.name}`);
            delBtn.onclick = async () => {
              if (!delBtn.dataset.sure) {
                delBtn.dataset.sure = '1';
                delBtn.textContent = 'Xóa?';
                return;
              }
              Store.state.routines = Store.state.routines.filter((item) => item.id !== rt.id);
              Object.keys(Store.state.schedule).forEach((dow) => {
                if (Store.state.schedule[dow] === rt.id) {
                  Store.state.schedule[dow] = DEFAULT_SCHEDULE[dow];
                }
              });
              await Store.save();
              this.renderSavedRoutines();
              this.renderTodayAndWeek();
              this.renderScheduleEditor();
            };
            actions.append(delBtn);
          }

          row.append(info, actions);
          return row;
        })
      );
    },

    renderBuilderSelects() {
      const all = this.getAllExercises();
      $('rt-ex-select').replaceChildren(
        ...all.map((ex) => {
          const opt = document.createElement('option');
          opt.value = ex.id;
          opt.textContent = ex.name;
          return opt;
        })
      );
    },

    renderDraftSteps() {
      if (!this.draftRoutineSteps.length) {
        const li = document.createElement('li');
        li.className = 'muted';
        li.textContent = 'Chưa có bài nào trong chuỗi / Цепочка пуста';
        $('rt-draft-steps').replaceChildren(li);
        return;
      }
      $('rt-draft-steps').replaceChildren(
        ...this.draftRoutineSteps.map((st, idx) => {
          const li = document.createElement('li');
          const txt = document.createElement('span');
          txt.textContent = `${idx + 1}. ${st.name} (${st.work}s/${st.rest}s × ${st.rounds})`;
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'btn-inline';
          rm.textContent = '✕';
          rm.setAttribute('aria-label', `Bỏ bài ${st.name}`);
          rm.onclick = () => {
            this.draftRoutineSteps.splice(idx, 1);
            this.renderDraftSteps();
          };
          li.append(txt, rm);
          return li;
        })
      );
    },

    renderPresets() {
      const presets = [
        ['Tabata', 20, 10, 8],
        ['HIIT', 40, 20, 10],
        ['Sambo / Самбо', 180, 60, 5],
        ['Core / Пресс', 45, 15, 8],
        ['Giãn xoạc / Шпагат', 60, 15, 6],
        ['Chân / Ноги', 50, 30, 8]
      ];
      $('presets').replaceChildren(
        ...presets.map(([label, w, r, n]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.onclick = () => {
            $('w').value = w;
            $('r').value = r;
            $('n').value = n;
            this.activeSingleEx = { id: '', name: label };
            Timer.reset();
            $('pic').replaceChildren();
            this.showExerciseGuide(null);
            $('info').textContent = label;
          };
          return b;
        })
      );
    },

    populateLibraryFilters() {
      const muscleSel = $('lib-muscle-filter');
      const levelSel = $('lib-level-filter');
      if (!muscleSel || !levelSel) return;
      const prevMuscle = muscleSel.value || this.libMuscleFilter || '';
      const prevLevel = levelSel.value || this.libLevelFilter || '';
      const all = this.getAllExercises();
      const muscleSet = new Set();
      all.forEach((ex) => {
        (ex.primaryMuscles || []).forEach((m) => { if (m && m !== 'Unclassified') muscleSet.add(m); });
        (ex.secondaryMuscles || []).forEach((m) => { if (m && m !== 'Unclassified') muscleSet.add(m); });
      });
      const mOpts = ['<option value="">Tất cả nhóm cơ / Все мышцы</option>'];
      [...muscleSet].sort().forEach((m) => {
        mOpts.push(`<option value="${m}">${MUSCLE_LABELS[m] || m}</option>`);
      });
      muscleSel.innerHTML = mOpts.join('');
      muscleSel.value = prevMuscle;

      const lOpts = ['<option value="">Tất cả cấp độ / Все уровни</option>'];
      [1, 2, 3, 4, 5, 6].forEach((lvl) => {
        lOpts.push(`<option value="${lvl}">${LEVEL_LABELS[lvl]}</option>`);
      });
      levelSel.innerHTML = lOpts.join('');
      levelSel.value = prevLevel;
    },

    renderLibrary() {
      const all = this.getAllExercises();
      const q = (this.libSearchQuery || '').trim().toLowerCase();
      const muscle = this.libMuscleFilter || '';
      const level = this.libLevelFilter ? Number(this.libLevelFilter) : 0;
      const sport = this.libSportFilter || '';

      let filtered = all.filter((ex) => {
        const muscles = [...(ex.primaryMuscles || []), ...(ex.secondaryMuscles || [])];
        if (muscle && !muscles.includes(muscle)) return false;
        const exLvl = ex.level || levelForDays(ex.masteryDays);
        if (level && exLvl !== level) return false;
        if (sport) {
          const tags = ex.sportTags || ['general'];
          if (!tags.includes(sport)) return false;
        }
        if (q) {
          const hay = [
            ex.name || '',
            ex.guide || '',
            ...muscles.map((m) => `${m} ${MUSCLE_LABELS[m] || ''}`)
          ].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      filtered.sort((a, b) => {
        const ad = Number(a.masteryDays) > 0 ? Number(a.masteryDays) : Infinity;
        const bd = Number(b.masteryDays) > 0 ? Number(b.masteryDays) : Infinity;
        if (ad === bd) return (a.name || '').localeCompare(b.name || '');
        return (ad - bd) * (this.libSortAsc ? 1 : -1);
      });

      const countEl = $('lib-count');
      if (countEl) {
        countEl.textContent = `Hiển thị ${filtered.length} / ${all.length} bài tập / упражнений`;
      }

      if (!filtered.length) {
        const empty = document.createElement('p');
        empty.className = 'muted small';
        empty.style.gridColumn = '1 / -1';
        empty.textContent = 'Không tìm thấy bài tập phù hợp bộ lọc. / Упражнения не найдены.';
        $('lib').replaceChildren(empty);
        return;
      }

      $('lib').replaceChildren(
        ...filtered.map((ex) => {
          const fig = document.createElement('figure');

          const metaTop = document.createElement('div');
          metaTop.className = 'ex-meta-top';
          const exLvl = ex.level || levelForDays(ex.masteryDays);
          if (exLvl > 0) {
            const lvlSpan = document.createElement('span');
            lvlSpan.className = 'ex-level-pill';
            lvlSpan.textContent = LEVEL_SHORT[exLvl] || `Cấp ${exLvl}`;
            metaTop.append(lvlSpan);
          }
          const sportTag = (ex.sportTags || []).find((s) => s === 'football' || s === 'wrestling');
          if (sportTag) {
            const spSpan = document.createElement('span');
            spSpan.className = 'ex-sport-pill';
            spSpan.textContent = sportTag === 'football' ? '⚽ Đá bóng' : '🤼 Vật/Sambo';
            metaTop.append(spSpan);
          }
          if (metaTop.childNodes.length) fig.append(metaTop);

          const chooseBtn = document.createElement('button');
          chooseBtn.type = 'button';
          chooseBtn.textContent = ex.name;
          chooseBtn.onclick = () => {
            $('w').value = ex.w;
            $('r').value = ex.r;
            $('n').value = ex.n;
            $('ex').value = ex.name;
            this.activeSingleEx = { id: ex.id, name: ex.name };
            Timer.reset();
            this.showExerciseVisual(ex.id);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };

          fig.append(this.renderArtwork(ex), chooseBtn);

          const pMuscles = ex.primaryMuscles || [];
          const sMuscles = ex.secondaryMuscles || [];
          if (pMuscles.length || sMuscles.length) {
            const mWrap = document.createElement('div');
            mWrap.className = 'ex-muscles';
            pMuscles.forEach((m) => {
              const t = document.createElement('span');
              t.className = 'ex-muscle-tag is-primary';
              t.textContent = (MUSCLE_LABELS[m] || m).split('/')[0].trim();
              mWrap.append(t);
            });
            sMuscles.slice(0, 2).forEach((m) => {
              const t = document.createElement('span');
              t.className = 'ex-muscle-tag';
              t.textContent = (MUSCLE_LABELS[m] || m).split('/')[0].trim();
              mWrap.append(t);
            });
            fig.append(mWrap);
          }

          if (ex.masteryDays) {
            const dFoot = document.createElement('span');
            dFoot.className = 'ex-days-foot';
            dFoot.textContent = `⏱ ~${ex.masteryDays} ngày thành thạo`;
            fig.append(dFoot);
          }

          if (ex.guide && ex.guide.trim()) {
            const gb = document.createElement('span');
            gb.className = 'ex-guide-badge';
            gb.textContent = '📖 Có hướng dẫn';
            fig.append(gb);
          }

          const actWrap = document.createElement('div');
          actWrap.className = ex.isBase ? 'ex-card-actions single' : 'ex-card-actions';

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.textContent = '✎ Sửa / Изм.';
          editBtn.setAttribute('aria-label', `Sửa bài tập ${ex.name}`);
          editBtn.onclick = () => this.startEditExercise(ex);
          actWrap.append(editBtn);

          if (!ex.isBase) {
            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'btn-del';
            del.textContent = 'Xóa';
            del.setAttribute('aria-label', `Xóa bài tập ${ex.name}`);
            del.onclick = async () => {
              if (del.dataset.sure) {
                Store.state.customExercises = Store.state.customExercises.filter((c) => c.id !== ex.id);
                if (this.exEditingId === ex.id) this.resetExerciseForm();
                if (this.activeVisualExId === ex.id) this.showExerciseGuide(null);
                await Store.save();
                this.renderLibrary();
                this.renderBuilderSelects();
              } else {
                del.dataset.sure = '1';
                del.textContent = 'Xóa?';
              }
            };
            actWrap.append(del);
          }

          fig.append(actWrap);
          return fig;
        })
      );
    },

    renderStatsAndTonnage() {
      const { current, best } = Tracker.getStreaks();
      $('streak').textContent = `Chuỗi hiện tại / Текущая серия: ${current} ngày • Kỷ lục / Рекорд: ${best} ngày`;
      $('hdr-streak').textContent = `🔥 ${current}`;

      const mins = [6, 5, 4, 3, 2, 1, 0].map((b) => [dayKey(b), (Store.state.logs.days[dayKey(b)] || 0) / 60]);
      const maxMin = Math.max(1, ...mins.map((m) => m[1]));
      $('week').replaceChildren(
        ...mins.map(([d, m]) => {
          const col = document.createElement('div');
          const bar = document.createElement('i');
          bar.style.height = `${Math.max(4, (m / maxMin) * 76)}px`;
          col.append(`${Math.round(m)}′`, bar, `${d.slice(8)}/${d.slice(5, 7)}`);
          return col;
        })
      );

      const weeks = Tracker.getWeeklyTonnageSeries();
      const maxTon = Math.max(1, ...weeks.map((w) => w.totalKg));
      const thisWeekTon = weeks[weeks.length - 1].totalKg;
      $('current-tonnage').textContent = `${Math.round(thisWeekTon)} kg`;
      $('tonnage-chart').replaceChildren(
        ...weeks.map((w) => {
          const col = document.createElement('div');
          const bar = document.createElement('i');
          bar.style.height = `${Math.max(4, (w.totalKg / maxTon) * 62)}px`;
          col.append(`${Math.round(w.totalKg)}`, bar, w.label);
          return col;
        })
      );

      $('sets').replaceChildren(
        ...Store.state.logs.sets.slice(-8).reverse().map((s) => {
          const li = document.createElement('li');
          const e1rm = s.e1rm || calc1RM(Number(s.kg) || 0, Number(s.rep) || 1);
          li.textContent = `${s.d.slice(5)}: ${s.ex} — ${s.kg} kg × ${s.rep} (1RM ≈ ${e1rm} kg)`;
          return li;
        })
      );
    },

    renderRecordChart() {
      const seriesMap = Tracker.getExerciseSeriesMap();
      const keys = Object.keys(seriesMap);
      const sel = $('rec-ex-select');
      const prevChoice = sel.value;

      if (!keys.length) {
        sel.replaceChildren(Object.assign(document.createElement('option'), { textContent: 'Chưa có dữ liệu / Нет данных' }));
        $('rec-chart-summary').textContent = '';
        $('rec-line-chart').innerHTML = '<p class="muted small">Hãy lưu set tạ hoặc bấm Đếm xuôi để xem biểu đồ tiến bộ theo thời gian.</p>';
        return;
      }

      sel.replaceChildren(
        ...keys.map((k) => {
          const opt = document.createElement('option');
          opt.value = k;
          opt.textContent = k;
          return opt;
        })
      );
      if (keys.includes(prevChoice)) sel.value = prevChoice;

      const chosen = seriesMap[sel.value];
      const points = Object.entries(chosen.pointsByDate)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([d, val]) => ({ d, val }));

      const bestVal = Math.max(...points.map((p) => p.val));
      const latestVal = points[points.length - 1].val;
      const fmtV = (v) => (chosen.unit === 's' ? fmtTime(v) : `${v} kg`);
      $('rec-chart-summary').textContent = `Cao nhất / Макс: ${fmtV(bestVal)} • Gần nhất / Последний: ${fmtV(latestVal)}`;
      $('rec-line-chart').innerHTML = Tracker.buildSvgLineChart(points, chosen.unit);
    },

    renderRuns5k() {
      const runs = Store.state.logs.runs5k;
      if (runs.length) {
        const bestSec = Math.min(...runs.map((r) => r.timeSec));
        $('run5k-pb').textContent = `PB: ${fmtTime(bestSec)}`;
      } else {
        $('run5k-pb').textContent = 'PB: --:--';
      }

      $('runs-list').replaceChildren(
        ...runs.slice(-6).reverse().map((r) => {
          const li = document.createElement('li');
          const pace = fmtTime(Math.round(r.timeSec / 5));
          li.textContent = `${r.d.slice(5)}: ${fmtTime(r.timeSec)} (${pace}/km)${r.note ? ` — ${r.note}` : ''}`;
          return li;
        })
      );
    },

    renderSplits() {
      const splits = Store.state.logs.splits;
      const types = ['left', 'right', 'middle'];

      $('splits-bars').replaceChildren(
        ...types.map((tp) => {
          const entries = splits.filter((s) => s.type === tp);
          const latest = entries.length ? entries[entries.length - 1].cm : null;
          const best = entries.length ? Math.min(...entries.map((s) => s.cm)) : null;
          const pct = latest === null ? 0 : Math.max(0, Math.min(100, Math.round((1 - Math.min(latest, 60) / 60) * 100)));

          const box = document.createElement('div');
          box.className = 'split-row';
          box.innerHTML = `
            <div class="split-row-head">
              <span>${SPLIT_LABELS[tp]}</span>
              <span>${latest === null ? '-- cm' : `Hiện tại: ${latest} cm (Tốt nhất: ${best} cm)`}</span>
            </div>
            <div class="goal-track"><i class="goal-fill" style="width:${pct}%"></i></div>
          `;
          return box;
        })
      );

      $('splits-list').replaceChildren(
        ...splits.slice(-6).reverse().map((s) => {
          const li = document.createElement('li');
          li.textContent = `${s.d.slice(5)}: ${SPLIT_LABELS[s.type]} — ${s.cm} cm`;
          return li;
        })
      );
    },

    renderBadges() {
      const unlockedMap = Store.state.badges || {};
      let unlockedCount = 0;

      $('badges-grid').replaceChildren(
        ...BADGE_DEFS.map((b) => {
          const isUnlocked = Boolean(unlockedMap[b.id]);
          if (isUnlocked) unlockedCount++;
          const card = document.createElement('div');
          card.className = `badge-card${isUnlocked ? ' unlocked' : ''}`;
          card.innerHTML = `
            <span class="badge-ico" aria-hidden="true">${b.ico}</span>
            <span class="badge-name">${b.name}</span>
            <span class="badge-sub">${isUnlocked ? `✓ ${unlockedMap[b.id].slice(5)}` : b.sub}</span>
          `;
          return card;
        })
      );
      $('badges-count').textContent = `${unlockedCount} / ${BADGE_DEFS.length}`;
    },

    renderRecords() {
      const rows = Object.entries(Store.state.logs.records).sort((a, b) => b[1] - a[1]);
      $('rec').replaceChildren(
        ...(rows.length
          ? rows.map(([name, sec]) => {
              const li = document.createElement('li');
              li.textContent = `${name}: ${fmtTime(sec)}`;
              return li;
            })
          : [Object.assign(document.createElement('li'), { textContent: 'Chưa có kỷ lục / Пока нет рекордов' })])
      );
    },

    renderScheduleEditor() {
      $('schedule-editor').replaceChildren(
        ...DAY_NAMES.map((d) => {
          const label = document.createElement('label');
          label.className = 'field';
          const span = document.createElement('span');
          span.textContent = d.full;
          const select = document.createElement('select');
          Store.state.routines.forEach((rt) => {
            const opt = document.createElement('option');
            opt.value = rt.id;
            opt.textContent = rt.name;
            if (Store.state.schedule[d.dow] === rt.id) opt.selected = true;
            select.append(opt);
          });
          select.onchange = async () => {
            Store.state.schedule[d.dow] = select.value;
            await Store.save();
            this.renderTodayAndWeek();
          };
          label.append(span, select);
          return label;
        })
      );
    },

    resetKnowledgeForm() {
      this.kbEditingId = null;
      $('kb-title').value = '';
      $('kb-category').value = 'muscles';
      $('kb-tags').value = '';
      $('kb-content').value = '';
      $('kb-source').value = '';
      $('kb-save').textContent = '💾 Lưu kiến thức / Сохранить';
      $('kb-cancel-edit').hidden = true;
    },

    startEditKnowledge(item) {
      this.kbEditingId = item.id;
      $('kb-title').value = item.title;
      $('kb-category').value = item.category || 'custom';
      $('kb-tags').value = (item.tags || []).join(', ');
      $('kb-content').value = item.content;
      $('kb-source').value = item.source || '';
      $('kb-save').textContent = '💾 Cập nhật kiến thức / Обновить';
      $('kb-cancel-edit').hidden = false;
      $('kb-form-accordion').open = true;
      setStatus($('kb-msg'), 'Đang chỉnh sửa ghi chú / Редактирование...');
      $('kb-form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('kb-title').focus();
    },

    getAllKnowledgeItems() {
      const userNotes = (Store.state.knowledge || []).map((item) => ({ ...item, isUser: true }));
      const builtIn = DEFAULT_KNOWLEDGE.map((item) => ({ ...item, isUser: false }));
      return [...userNotes.slice().reverse(), ...builtIn];
    },

    renderKnowledgeSrs() {
      const wrap = $('srs-stage-wrap');
      if (!wrap) return;
      const all = this.getAllKnowledgeItems();
      const srsMap = Store.state.knowledgeSrs || {};
      const today = dayKey();

      const dueItems = all.filter((item) => {
        const rec = srsMap[item.id];
        if (!rec || !rec.nextDate) return true;
        return rec.nextDate <= today;
      });
      const learnedCount = all.filter((item) => srsMap[item.id] && srsMap[item.id].stage >= 1).length;
      const masteredCount = all.filter((item) => {
        const rec = srsMap[item.id];
        if (!rec || rec.stage < 1) return false;
        const interval = SRS_INTERVALS[Math.min(rec.stage - 1, SRS_INTERVALS.length - 1)];
        return interval >= 30;
      }).length;

      if ($('srs-due-badge')) $('srs-due-badge').textContent = `${dueItems.length} cần ôn`;
      if ($('srs-stat-due')) $('srs-stat-due').textContent = String(dueItems.length);
      if ($('srs-stat-learned')) $('srs-stat-learned').textContent = String(learnedCount);
      if ($('srs-stat-mastered')) $('srs-stat-mastered').textContent = String(masteredCount);

      if ($('srs-mode-due')) $('srs-mode-due').classList.toggle('active', this.srsMode === 'due');
      if ($('srs-mode-all')) $('srs-mode-all').classList.toggle('active', this.srsMode === 'all');

      const queue = this.srsMode === 'due' ? dueItems : all;
      let current = queue.find((x) => x.id === this.srsCurrentId);
      if (!current && queue.length) {
        const idx = this.srsMode === 'all' ? (this.srsPracticeIndex % queue.length) : 0;
        current = queue[idx];
        this.srsCurrentId = current.id;
        this.srsFlipped = false;
      }

      const curRec = current ? (srsMap[current.id] || { stage: 0, nextDate: '', reviews: 0 }) : null;
      const ladderSteps = document.querySelectorAll('.srs-ladder .srs-step');
      ladderSteps.forEach((el, idx) => {
        el.classList.toggle('is-current', Boolean(curRec && curRec.stage > 0 && idx === Math.min(curRec.stage - 1, SRS_INTERVALS.length - 1)));
      });

      if (!current) {
        const nextDates = all
          .map((item) => srsMap[item.id] && srsMap[item.id].nextDate)
          .filter((d) => d && d > today)
          .sort();
        const soonest = nextDates[0] || '';
        const box = document.createElement('div');
        box.className = 'srs-empty-box';
        box.innerHTML =
          `<p><strong>🎉 Tuyệt vời! Bạn đã ôn hết toàn bộ thẻ kiến thức hôm nay!</strong></p>` +
          `<p class="muted small">${soonest ? `Lịch ôn gần nhất tiếp theo: <strong>${soonest}</strong>.` : 'Tất cả thẻ đã hoàn thành.'} Bạn vẫn có thể bấm <strong>📚 Luyện tất cả</strong> để ôn thêm bất cứ lúc nào.</p>`;
        wrap.replaceChildren(box);
        return;
      }

      const stage = curRec.stage || 0;
      const curInterval = stage > 0 ? SRS_INTERVALS[Math.min(stage - 1, SRS_INTERVALS.length - 1)] : 0;
      const nextGoodStage = Math.min(stage + 1, SRS_INTERVALS.length);
      const nextGoodDays = SRS_INTERVALS[nextGoodStage - 1];
      const nextHardDays = stage > 0 ? curInterval : SRS_INTERVALS[0];

      const card = document.createElement('article');
      card.className = `srs-flashcard${this.srsFlipped ? ' is-flipped' : ''}`;

      const top = document.createElement('div');
      top.className = 'srs-card-top';
      const catBadge = document.createElement('span');
      catBadge.className = 'kb-cat-badge';
      catBadge.textContent = KB_CATEGORIES[current.category] || KB_CATEGORIES.custom;
      const stageBadge = document.createElement('span');
      stageBadge.className = 'ex-level-pill';
      stageBadge.textContent = stage === 0
        ? `Thẻ mới • Còn ${queue.length} thẻ`
        : `Mốc ${stage}/${SRS_INTERVALS.length} (${curInterval} ngày) • Còn ${queue.length}`;
      top.append(catBadge, stageBadge);

      const title = document.createElement('h3');
      title.className = 'srs-card-title';
      title.textContent = current.title;

      card.append(top, title);

      if (current.tags && current.tags.length) {
        const tagsBox = document.createElement('div');
        tagsBox.className = 'kb-tags';
        current.tags.forEach((t) => {
          const sp = document.createElement('span');
          sp.className = 'kb-tag';
          sp.textContent = `#${t}`;
          tagsBox.append(sp);
        });
        card.append(tagsBox);
      }

      if (!this.srsFlipped) {
        const hint = document.createElement('p');
        hint.className = 'srs-card-hint';
        hint.textContent = 'Hãy tự nhớ lại kiến thức chính rồi bấm Lật thẻ để kiểm tra / Попробуйте вспомнить и переверните карту.';

        const flipBtn = document.createElement('button');
        flipBtn.type = 'button';
        flipBtn.className = 'btn btn-primary btn-lg';
        flipBtn.textContent = '🔄 Lật thẻ xem đáp án / Показать ответ';
        flipBtn.onclick = () => {
          this.srsFlipped = true;
          this.renderKnowledgeSrs();
        };
        card.append(hint, flipBtn);
      } else {
        const ans = document.createElement('p');
        ans.className = 'srs-card-answer';
        ans.textContent = current.content;
        card.append(ans);

        const toolsRow = document.createElement('div');
        toolsRow.className = 'row-actions';
        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'btn-inline';
        speakBtn.textContent = '🔊 Nghe đọc / Озвучить';
        speakBtn.onclick = () => Voice.speak(`${current.title}. ${current.content}`);
        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.className = 'btn-inline';
        hideBtn.textContent = '↺ Úp thẻ lại';
        hideBtn.onclick = () => {
          this.srsFlipped = false;
          this.renderKnowledgeSrs();
        };
        toolsRow.append(speakBtn, hideBtn);
        card.append(toolsRow);

        const rateCard = async (rating) => {
          if (!Store.state.knowledgeSrs) Store.state.knowledgeSrs = {};
          const prev = Store.state.knowledgeSrs[current.id] || { stage: 0, reviews: 0 };
          let newStage = prev.stage || 0;
          let days = 1;
          if (rating === 'again') {
            newStage = 1;
            days = SRS_INTERVALS[0];
          } else if (rating === 'hard') {
            newStage = Math.max(1, prev.stage || 1);
            days = SRS_INTERVALS[Math.min(newStage - 1, SRS_INTERVALS.length - 1)];
          } else {
            newStage = Math.min((prev.stage || 0) + 1, SRS_INTERVALS.length);
            days = SRS_INTERVALS[newStage - 1];
          }
          const nextDate = addDaysToKey(today, days);
          Store.state.knowledgeSrs[current.id] = {
            stage: newStage,
            nextDate,
            lastDate: today,
            reviews: (prev.reviews || 0) + 1
          };
          await Store.save();

          if (this.srsMode === 'all') {
            this.srsPracticeIndex = (this.srsPracticeIndex + 1) % Math.max(1, all.length);
          }
          this.srsCurrentId = null;
          this.srsFlipped = false;
          setStatus(
            $('srs-status'),
            `✓ Đã lên lịch ôn lại thẻ sau ${days} ngày (${nextDate})!`
          );
          this.renderKnowledgeSrs();
        };

        const rateGrid = document.createElement('div');
        rateGrid.className = 'srs-rate-grid';

        const btnAgain = document.createElement('button');
        btnAgain.type = 'button';
        btnAgain.className = 'srs-rate-btn again';
        btnAgain.innerHTML = `<span>❌ Quên</span><small>Ôn sau 1 ngày</small>`;
        btnAgain.onclick = () => rateCard('again');

        const btnHard = document.createElement('button');
        btnHard.type = 'button';
        btnHard.className = 'srs-rate-btn hard';
        btnHard.innerHTML = `<span>😐 Hơi nhớ</span><small>Giữ ${nextHardDays} ngày</small>`;
        btnHard.onclick = () => rateCard('hard');

        const btnGood = document.createElement('button');
        btnGood.type = 'button';
        btnGood.className = 'srs-rate-btn good';
        btnGood.innerHTML = `<span>✅ Đã nhớ</span><small>Ôn sau ${nextGoodDays} ngày</small>`;
        btnGood.onclick = () => rateCard('good');

        rateGrid.append(btnAgain, btnHard, btnGood);
        card.append(rateGrid);
      }

      wrap.replaceChildren(card);
    },

    renderKnowledge() {
      this.renderKnowledgeSrs();
      const userNotes = (Store.state.knowledge || []).map((item) => ({ ...item, isUser: true }));
      const builtIn = DEFAULT_KNOWLEDGE.map((item) => ({ ...item, isUser: false }));
      const all = [...userNotes.slice().reverse(), ...builtIn];

      const cat = this.kbCategoryFilter || 'all';
      const q = (this.kbSearchQuery || '').trim().toLowerCase();

      const filtered = all.filter((item) => {
        if (cat === 'custom') {
          if (!item.isUser) return false;
        } else if (cat !== 'all') {
          if (item.category !== cat) return false;
        }
        if (!q) return true;
        const hay = [
          item.title,
          item.content,
          item.source || '',
          ...(item.tags || [])
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });

      $('kb-count').textContent = `Hiển thị ${filtered.length} / ${all.length} mục (${userNotes.length} ghi chú của bạn / ваших заметок)`;

      if (!filtered.length) {
        const empty = document.createElement('section');
        empty.className = 'card';
        const p = document.createElement('p');
        p.className = 'muted';
        p.textContent = 'Không tìm thấy mục kiến thức phù hợp. Bạn có thể bấm "+ Thêm mới" để lưu kiến thức này! / Ничего не найдено.';
        empty.append(p);
        $('kb-list').replaceChildren(empty);
        return;
      }

      $('kb-list').replaceChildren(
        ...filtered.map((item) => {
          const det = document.createElement('details');
          det.className = `kb-card${item.isUser ? ' is-user' : ''}`;
          if (q) det.open = true;

          const sum = document.createElement('summary');
          sum.className = 'kb-summary';

          const headRow = document.createElement('div');
          headRow.className = 'kb-head-row';
          const catBadge = document.createElement('span');
          catBadge.className = 'kb-cat-badge';
          catBadge.textContent = KB_CATEGORIES[item.category] || KB_CATEGORIES.custom;
          headRow.append(catBadge);

          if (item.isUser) {
            const uBadge = document.createElement('span');
            uBadge.className = 'kb-user-badge';
            uBadge.textContent = '★ Của tôi / Моё';
            headRow.append(uBadge);
          }

          const titleEl = document.createElement('h3');
          titleEl.className = 'kb-title';
          titleEl.textContent = item.title;

          sum.append(headRow, titleEl);

          if (item.tags && item.tags.length) {
            const tagsBox = document.createElement('div');
            tagsBox.className = 'kb-tags';
            item.tags.forEach((t) => {
              const sp = document.createElement('span');
              sp.className = 'kb-tag';
              sp.textContent = `#${t}`;
              tagsBox.append(sp);
            });
            sum.append(tagsBox);
          }

          const body = document.createElement('div');
          body.className = 'kb-body';
          const contentP = document.createElement('p');
          contentP.className = 'kb-content';
          contentP.textContent = item.content;
          body.append(contentP);

          const foot = document.createElement('div');
          foot.className = 'kb-meta-foot';

          const metaText = document.createElement('span');
          metaText.className = 'muted small';
          const parts = [];
          if (item.source) parts.push(`Nguồn: ${item.source}`);
          if (item.updatedAt) parts.push(`Cập nhật: ${item.updatedAt}`);
          metaText.textContent = parts.join(' • ');
          foot.append(metaText);

          if (item.isUser) {
            const actions = document.createElement('div');
            actions.className = 'kb-actions';

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'btn-mini';
            editBtn.textContent = '✎ Sửa';
            editBtn.setAttribute('aria-label', `Sửa ${item.title}`);
            editBtn.onclick = () => this.startEditKnowledge(item);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn-mini del';
            delBtn.textContent = 'Xóa';
            delBtn.setAttribute('aria-label', `Xóa ${item.title}`);
            delBtn.onclick = async () => {
              if (!delBtn.dataset.sure) {
                delBtn.dataset.sure = '1';
                delBtn.textContent = 'Chạm lại?';
                return;
              }
              Store.state.knowledge = (Store.state.knowledge || []).filter((k) => k.id !== item.id);
              if (this.kbEditingId === item.id) this.resetKnowledgeForm();
              await Store.save();
              this.renderKnowledge();
              setStatus($('kb-msg'), '✓ Đã xóa ghi chú / Удалено.');
            };

            actions.append(editBtn, delBtn);
            foot.append(actions);
          }

          body.append(foot);
          det.append(sum, body);
          return det;
        })
      );
    },

    refreshAll() {
      this.applyTheme(Store.state.meta.theme);
      $('set-weekly-goal').value = String(Store.state.meta.weeklyGoal || 5);
      $('set-sound').checked = Boolean(Store.state.meta.sound);
      $('set-vibrate').checked = Boolean(Store.state.meta.vibrate);
      $('set-voice').checked = Boolean(Store.state.meta.voiceEnabled);
      $('set-voice-lang').value = Store.state.meta.voiceLang || 'vi';
      Voice.updateClockPill();
      $('set-rem-enabled').checked = Boolean(Store.state.meta.reminderEnabled);
      $('set-rem-time').value = Store.state.meta.reminderTime || '18:00';

      this.renderTodayAndWeek();
      this.renderSavedRoutines();
      this.renderBuilderSelects();
      this.renderDraftSteps();
      this.renderPresets();
      this.populateLibraryFilters();
      this.renderLibrary();
      this.renderScheduleEditor();
      this.renderKnowledge();
      this.refreshAllProgress();
      if (this.activeVisualExId) {
        this.showExerciseVisual(this.activeVisualExId);
      }
    },

    renderMuscleMap() {
      const testsMap = Store.state.muscleTests || {};
      const scores = {};
      const measuredRatios = [];

      MUSCLE_BENCHMARKS.forEach((m) => {
        const ratio = calcMuscleRatio(m, testsMap);
        scores[m.id] = ratio;
        if (ratio !== null) measuredRatios.push(ratio);
        const color = getWarmMuscleColor(ratio);
        const tier = getStrengthTier(ratio);
        document.querySelectorAll(`.muscle-zone[data-muscle="${m.id}"]`).forEach((g) => {
          g.classList.toggle('is-selected', m.id === this.selectedMuscleId);
          g.setAttribute('aria-label', `${m.name}: ${ratio !== null ? `${ratio.toFixed(2)}× (${tier.vi})` : tier.vi}`);
          g.querySelectorAll('path').forEach((p) => {
            p.style.fill = color;
          });
        });
      });

      const overallEl = $('body-overall-badge');
      if (overallEl) {
        if (measuredRatios.length) {
          const avgAll = measuredRatios.reduce((a, b) => a + b, 0) / measuredRatios.length;
          overallEl.textContent = `${avgAll.toFixed(2)}× Bth (${measuredRatios.length}/${MUSCLE_BENCHMARKS.length})`;
          overallEl.style.background = getWarmMuscleColor(avgAll);
          overallEl.style.color = avgAll < 0.75 ? '#111827' : '#ffffff';
        } else {
          overallEl.textContent = `Chưa đo (0/${MUSCLE_BENCHMARKS.length})`;
          overallEl.style.background = '';
          overallEl.style.color = '';
        }
      }

      const pillsWrap = $('muscle-map-pills');
      if (pillsWrap) {
        pillsWrap.replaceChildren(
          ...MUSCLE_BENCHMARKS.map((m) => {
            const ratio = scores[m.id];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `muscle-pill${m.id === this.selectedMuscleId ? ' is-active' : ''}`;
            const dot = document.createElement('span');
            dot.className = 'muscle-pill-dot';
            dot.style.background = getWarmMuscleColor(ratio);
            const txt = document.createElement('span');
            txt.textContent = ratio !== null ? `${m.short} ${ratio.toFixed(1)}×` : m.short;
            btn.append(dot, txt);
            btn.onclick = () => {
              this.selectedMuscleId = m.id;
              this.renderMuscleMap();
            };
            return btn;
          })
        );
      }

      const panel = $('muscle-test-panel');
      if (!panel) return;
      const cur = MUSCLE_BENCHMARKS.find((m) => m.id === this.selectedMuscleId) || MUSCLE_BENCHMARKS[0];
      const curRatio = scores[cur.id];
      const curColor = getWarmMuscleColor(curRatio);
      const curTier = getStrengthTier(curRatio);

      panel.replaceChildren();

      const head = document.createElement('div');
      head.className = 'muscle-test-head';
      const title = document.createElement('h3');
      title.textContent = cur.name;
      const badge = document.createElement('span');
      badge.className = 'muscle-tier-badge';
      badge.style.background = curColor;
      if (curRatio !== null && curRatio < 0.75) {
        badge.style.color = '#111827';
        badge.style.textShadow = 'none';
      }
      badge.textContent = curRatio !== null
        ? `${curRatio.toFixed(2)}× người bth • ${curTier.vi}`
        : `${curTier.vi} / ${curTier.ru}`;
      head.append(title, badge);
      panel.append(head);

      const barWrap = document.createElement('div');
      barWrap.className = 'goal-track';
      const barFill = document.createElement('i');
      barFill.className = 'goal-fill';
      barFill.style.width = curRatio !== null ? `${Math.min(100, Math.round((curRatio / 2.2) * 100))}%` : '0%';
      barFill.style.background = curColor;
      barWrap.append(barFill);
      panel.append(barWrap);

      cur.tests.forEach((t) => {
        const row = document.createElement('div');
        row.className = 'test-ex-row';

        const exTitle = document.createElement('div');
        exTitle.className = 'test-ex-title';
        exTitle.textContent = t.name;

        const exMeta = document.createElement('div');
        exMeta.className = 'test-ex-meta';
        exMeta.textContent = `Mốc người bình thường: ${t.avg} ${t.unit} — ${t.how}`;

        const inputRow = document.createElement('div');
        inputRow.className = 'test-ex-input-row';

        const inp = document.createElement('input');
        inp.type = 'number';
        inp.min = '0';
        inp.max = '10000';
        inp.step = '1';
        inp.inputMode = 'numeric';
        inp.placeholder = `Nhập thành tích (${t.unit})...`;
        const savedVal = testsMap[t.id];
        if (savedVal > 0) inp.value = String(savedVal);

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn btn-primary';
        saveBtn.textContent = '💾 Lưu';
        saveBtn.onclick = async () => {
          const val = Number(inp.value);
          if (!Store.state.muscleTests) Store.state.muscleTests = {};
          if (val > 0) {
            Store.state.muscleTests[t.id] = Math.min(10000, Math.round(val * 10) / 10);
          } else {
            delete Store.state.muscleTests[t.id];
          }
          await Store.save();
          this.renderMuscleMap();
        };

        inputRow.append(inp, saveBtn);

        const ratioLine = document.createElement('div');
        ratioLine.className = 'test-ex-ratio';
        if (savedVal > 0) {
          const r = savedVal / t.avg;
          const pct = Math.round(r * 100);
          ratioLine.textContent = `Thành tích của bạn: ${savedVal} ${t.unit} = ${r.toFixed(2)}× (${pct}% mốc người bình thường)`;
        } else {
          ratioLine.textContent = 'Chưa có số liệu — hãy thử tập và nhập kết quả tối đa của bạn.';
        }

        row.append(exTitle, exMeta, inputRow, ratioLine);
        panel.append(row);
      });
    },

    renderGpsRuns() {
      const listEl = $('gps-runs-list');
      const totalEl = $('gps-total-km');
      if (!listEl) return;
      const runs = (Store.state.logs.gpsRuns || []).slice().reverse();
      const totalKm = runs.reduce((s, r) => s + (Number(r.distM) || 0), 0) / 1000;
      if (totalEl) totalEl.textContent = `${totalKm.toFixed(2)} km`;

      if (!runs.length) {
        const li = document.createElement('li');
        li.className = 'muted small';
        li.textContent = 'Chưa có buổi chạy GPS nào. Hãy mở chế độ GPS khi ra ngoài chạy! / Пока нет GPS-забегов.';
        listEl.replaceChildren(li);
        return;
      }

      listEl.replaceChildren(
        ...runs.slice(0, 20).map((r) => {
          const li = document.createElement('li');
          const distKm = ((Number(r.distM) || 0) / 1000).toFixed(2);
          const paceStr = r.paceSec > 0 ? `${fmtTime(r.paceSec)} /km` : '--:--';
          const info = document.createElement('span');
          info.innerHTML =
            `<strong>${r.d}</strong> • ${distKm} km • ${fmtDuration(r.timeSec)} • ` +
            `<strong>${Number(r.avgSpeedKmh || 0).toFixed(1)} km/h</strong> (${paceStr})` +
            (r.note ? `<br><small class="muted">${r.note}</small>` : '');
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'btn-inline';
          del.textContent = '✕';
          del.setAttribute('aria-label', `Xóa buổi chạy GPS ${r.d}`);
          del.onclick = async () => {
            Store.state.logs.gpsRuns = (Store.state.logs.gpsRuns || []).filter((item) => item.id !== r.id);
            await Store.save();
            this.renderGpsRuns();
          };
          li.append(info, del);
          return li;
        })
      );
    },

    refreshAllProgress() {
      this.renderMuscleMap();
      this.renderGpsRuns();
      this.renderWeeklyGoal();
      this.renderStatsAndTonnage();
      this.renderRecordChart();
      this.renderRuns5k();
      this.renderSplits();
      this.renderBadges();
      this.renderRecords();
    }
  };

  /* =========================================================
     7. PWA SERVICE WORKER, INSTALL & JSON BACKUP
     ========================================================= */
  const PWA = {
    deferredPrompt: null,
    registration: null,
    reloading: false,

    init() {
      const updateNet = () => {
        $('net-badge').hidden = navigator.onLine;
      };
      window.addEventListener('online', () => {
        updateNet();
        GistSync.checkRemoteUpdate(true);
      });
      window.addEventListener('offline', updateNet);
      updateNet();

      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      if (isStandalone) {
        $('pwa-status').textContent = '✓ Đang chạy ở chế độ ứng dụng độc lập (PWA Offline v9). / Запущено как приложение.';
      } else if (window.location.protocol === 'file:') {
        $('pwa-status').textContent = 'Đang mở trực tiếp từ tệp (file://). Để cài PWA, hãy mở qua Live Server hoặc GitHub Pages (https://).';
      } else {
        $('pwa-status').textContent = 'Sẵn sàng hoạt động offline. Trên iOS Safari: bấm Chia sẻ → Thêm vào MH chính.';
      }

      if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.protocol === 'http:')) {
        const hadController = Boolean(navigator.serviceWorker.controller);

        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadController || this.reloading) return;
          if (Timer.intervalId || Timer.swId) {
            $('pwa-status').textContent = '✓ Đã tải bản cập nhật mới — tải lại trang sau khi tập xong. / Обновление готово.';
            return;
          }
          this.reloading = true;
          window.location.reload();
        });

        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
          .then((reg) => {
            this.registration = reg;
            if (!isStandalone) {
              $('pwa-status').textContent = '✓ Đã kích hoạt offline tự cập nhật (Service Worker v9). / Офлайн-кэш активен.';
            }
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            reg.addEventListener('updatefound', () => {
              const nw = reg.installing;
              if (!nw) return;
              nw.addEventListener('statechange', () => {
                if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                  nw.postMessage({ type: 'SKIP_WAITING' });
                }
              });
            });
          })
          .catch(() => {
            $('pwa-status').textContent = '⚠ Không thể đăng ký Service Worker trên môi trường này.';
          });

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible' && navigator.onLine) {
            if (this.registration) this.registration.update().catch(() => {});
            GistSync.checkRemoteUpdate(true);
          }
        });
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this.deferredPrompt = e;
        $('btn-install-pwa').hidden = false;
      });

      $('btn-install-pwa').onclick = async () => {
        if (!this.deferredPrompt) return;
        this.deferredPrompt.prompt();
        const choice = await this.deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          $('btn-install-pwa').hidden = true;
          $('pwa-status').textContent = '✓ Đã cài đặt ứng dụng thành công! / Установлено!';
        }
        this.deferredPrompt = null;
      };

      $('btn-check-update').onclick = async () => {
        if (!navigator.onLine) {
          $('pwa-status').textContent = '⚠ Đang ngoại tuyến — cần có mạng để kiểm tra cập nhật. / Нет сети.';
          return;
        }
        $('pwa-status').textContent = 'Đang kiểm tra bản mới... / Проверка обновлений...';
        try {
          if (this.registration) {
            await this.registration.update();
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
          window.location.reload();
        } catch (_) {
          $('pwa-status').textContent = '⚠ Không thể kiểm tra cập nhật lúc này / Ошибка проверки.';
        }
      };
    }
  };

  /* Đồng bộ GitHub Gist + Tự kiểm tra bản mới hơn khi mở app online */
  const GistSync = {
    CFG_KEY: 'suckhoe_gist_cfg',
    FILE_NAME: 'suc-khoe-backup.json',
    cfg: {
      token: '',
      gistId: '',
      autoSync: false,
      autoCheck: true,
      lastSyncAt: '',
      lastRemoteIso: '',
      dismissedRemoteIso: ''
    },
    pendingRemoteIso: '',
    lastCheckMs: 0,
    autoTimer: null,
    busy: false,

    loadCfg() {
      try {
        const raw = localStorage.getItem(this.CFG_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            this.cfg = {
              token: typeof parsed.token === 'string' ? parsed.token.trim() : '',
              gistId: typeof parsed.gistId === 'string' ? parsed.gistId.trim() : '',
              autoSync: Boolean(parsed.autoSync),
              autoCheck: parsed.autoCheck !== undefined ? Boolean(parsed.autoCheck) : true,
              lastSyncAt: typeof parsed.lastSyncAt === 'string' ? parsed.lastSyncAt : '',
              lastRemoteIso: typeof parsed.lastRemoteIso === 'string' ? parsed.lastRemoteIso : '',
              dismissedRemoteIso: typeof parsed.dismissedRemoteIso === 'string' ? parsed.dismissedRemoteIso : ''
            };
          }
        }
      } catch (_) {}
      this.syncInputsFromCfg();
    },

    saveCfg() {
      try {
        localStorage.setItem(this.CFG_KEY, JSON.stringify(this.cfg));
      } catch (_) {}
      this.updateBadge();
    },

    syncInputsFromCfg() {
      if ($('gist-token')) $('gist-token').value = this.cfg.token;
      if ($('gist-id')) $('gist-id').value = this.cfg.gistId;
      if ($('gist-auto-sync')) $('gist-auto-sync').checked = this.cfg.autoSync;
      if ($('gist-auto-check')) $('gist-auto-check').checked = this.cfg.autoCheck;
      this.updateBadge();
    },

    readInputsToCfg() {
      this.cfg.token = ($('gist-token').value || '').trim();
      this.cfg.gistId = this.cleanGistId($('gist-id').value || '');
      $('gist-id').value = this.cfg.gistId;
      this.cfg.autoSync = Boolean($('gist-auto-sync').checked);
      this.cfg.autoCheck = Boolean($('gist-auto-check').checked);
      this.saveCfg();
    },

    cleanGistId(val) {
      const s = String(val || '').trim();
      if (!s) return '';
      const m = s.match(/([a-f0-9]{20,40})(?:\/?$|[?#])/i);
      return m ? m[1] : s.replace(/[^a-zA-Z0-9_-]/g, '');
    },

    updateBadge() {
      const el = $('gist-last-sync');
      if (!el) return;
      if (!this.cfg.lastSyncAt) {
        el.textContent = this.cfg.gistId ? 'Đã gắn Gist' : 'Chưa đồng bộ';
      } else {
        el.textContent = `✓ ${this.cfg.lastSyncAt}`;
      }
    },

    headers(withJson = false) {
      const h = {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${this.cfg.token}`,
        'X-GitHub-Api-Version': '2022-11-28'
      };
      if (withJson) h['Content-Type'] = 'application/json';
      return h;
    },

    formatIsoShort(isoStr) {
      const ms = Date.parse(isoStr);
      if (Number.isNaN(ms)) return this.nowStamp();
      const d = new Date(ms);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    },

    nowStamp() {
      const d = new Date();
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    },

    findBackupFile(gist) {
      const filesMap = (gist && gist.files) || {};
      if (filesMap[this.FILE_NAME]) return filesMap[this.FILE_NAME];
      const jsonKeys = Object.keys(filesMap).filter((k) => k.toLowerCase().endsWith('.json'));
      for (const k of jsonKeys) {
        const f = filesMap[k];
        if (f && f.content && (f.content.includes('"SucKhoePWA"') || f.content.includes('"HiepNghiPWA"'))) {
          return f;
        }
      }
      return null;
    },

    extractRemoteTimestamp(gist, fileObj) {
      // Ưu tiên mốc syncedAt bên trong chính tệp suc-khoe-backup.json để không báo nhầm nếu Gist có tệp của app khác
      if (fileObj && !fileObj.truncated && typeof fileObj.content === 'string') {
        try {
          const parsed = JSON.parse(fileObj.content);
          if (parsed && typeof parsed === 'object') {
            if (typeof parsed.syncedAt === 'string' && parsed.syncedAt) return parsed.syncedAt;
            if (typeof parsed.exportedAt === 'string' && parsed.exportedAt) return parsed.exportedAt;
            if (parsed.data && parsed.data.meta && typeof parsed.data.meta.updatedAt === 'string' && parsed.data.meta.updatedAt) {
              return parsed.data.meta.updatedAt;
            }
          }
        } catch (_) {}
      }
      return (gist && typeof gist.updated_at === 'string') ? gist.updated_at : '';
    },

    isRemoteNewer(remoteIso) {
      const remoteMs = Date.parse(remoteIso || '') || 0;
      if (!remoteMs) return false;
      const lastKnownMs = Date.parse(this.cfg.lastRemoteIso || '') || 0;
      const dismissedMs = Date.parse(this.cfg.dismissedRemoteIso || '') || 0;
      const thresholdMs = Math.max(lastKnownMs, dismissedMs);
      return remoteMs > thresholdMs + 2000;
    },

    showUpdateBanner(remoteIso) {
      const banner = $('gist-update-banner');
      if (!banner) return;
      this.pendingRemoteIso = remoteIso;
      const remoteStamp = this.formatIsoShort(remoteIso);
      const localMs = Date.parse((Store.state.meta && Store.state.meta.updatedAt) || '') || 0;
      const lastSyncMs = Date.parse(this.cfg.lastRemoteIso || '') || 0;
      const hasLocalEdits = localMs > lastSyncMs + 2000 && lastSyncMs > 0;
      $('gist-update-text').textContent = hasLocalEdits
        ? `☁ Có bản Gist mới (${remoteStamp}) — máy cũng có thay đổi chưa đẩy. Kéo bản trên Gist về?`
        : `☁ Có dữ liệu mới hơn trên GitHub Gist (${remoteStamp}). Kéo về máy ngay? / Есть новые данные в Gist.`;
      banner.hidden = false;
    },

    hideUpdateBanner() {
      const banner = $('gist-update-banner');
      if (banner) banner.hidden = true;
      this.pendingRemoteIso = '';
    },

    dismissUpdateBanner() {
      if (this.pendingRemoteIso) {
        this.cfg.dismissedRemoteIso = this.pendingRemoteIso;
        this.saveCfg();
      }
      this.hideUpdateBanner();
    },

    async checkRemoteUpdate(throttle = true) {
      if (!this.cfg.autoCheck || !this.cfg.token || !this.cfg.gistId) return false;
      if (!navigator.onLine || this.busy) return false;
      if (Timer.intervalId || Timer.swId) return false;
      const now = Date.now();
      if (throttle && now - this.lastCheckMs < 180000) return false;
      this.lastCheckMs = now;

      try {
        let controller = null;
        let timer = null;
        const opts = { headers: this.headers(false), cache: 'no-store' };
        if (typeof AbortController !== 'undefined') {
          controller = new AbortController();
          opts.signal = controller.signal;
          timer = setTimeout(() => controller.abort(), 4000);
        }
        const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(this.cfg.gistId)}`, opts)
          .finally(() => { if (timer) clearTimeout(timer); });
        if (!res.ok) return false;
        const gist = await res.json();
        const fileObj = this.findBackupFile(gist);
        if (!fileObj) return false;
        const remoteIso = this.extractRemoteTimestamp(gist, fileObj);
        if (this.isRemoteNewer(remoteIso)) {
          this.showUpdateBanner(remoteIso);
          return true;
        }
        return false;
      } catch (_) {
        return false;
      }
    },

    async testConnection() {
      this.readInputsToCfg();
      if (!navigator.onLine) {
        setStatus($('gist-status'), '⚠ Đang ngoại tuyến — cần có mạng để kiểm tra GitHub. / Нет сети.', true);
        return;
      }
      if (!this.cfg.token) {
        setStatus($('gist-status'), 'Hãy nhập GitHub Token có quyền gist / Введите токен GitHub.', true);
        $('gist-token').focus();
        return;
      }
      setStatus($('gist-status'), 'Đang kiểm tra kết nối GitHub... / Проверка соединения...');
      try {
        const userRes = await fetch('https://api.github.com/user', {
          headers: this.headers(false),
          cache: 'no-store'
        });
        if (!userRes.ok) {
          throw new Error(userRes.status === 401 ? 'Token không hợp lệ hoặc đã hết hạn (401)' : `Lỗi GitHub (${userRes.status})`);
        }
        const user = await userRes.json();
        const scopes = userRes.headers.get('X-OAuth-Scopes') || '';
        const login = user && user.login ? `@${user.login}` : 'GitHub';

        if (!this.cfg.gistId) {
          setStatus(
            $('gist-status'),
            `✓ Kết nối thành công (${login}). Chưa có Gist ID — bấm "Đẩy lên Gist" để tự tạo mới.` + (scopes && !scopes.includes('gist') ? ' (Lưu ý: kiểm tra quyền gist của token!)' : '')
          );
          return;
        }

        const gistRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(this.cfg.gistId)}`, {
          headers: this.headers(false),
          cache: 'no-store'
        });
        if (!gistRes.ok) {
          throw new Error(gistRes.status === 404 ? 'Không tìm thấy Gist ID này (404)' : `Lỗi đọc Gist (${gistRes.status})`);
        }
        const gist = await gistRes.json();
        const fileObj = this.findBackupFile(gist);
        const remoteIso = fileObj ? this.extractRemoteTimestamp(gist, fileObj) : '';
        if (fileObj && this.isRemoteNewer(remoteIso)) {
          this.showUpdateBanner(remoteIso);
        }
        setStatus(
          $('gist-status'),
          fileObj
            ? `✓ Kết nối tốt (${login}) • Đã thấy tệp ${this.FILE_NAME} (${this.formatIsoShort(remoteIso)}).`
            : `✓ Kết nối tốt (${login}) • Gist tồn tại, chưa có tệp ${this.FILE_NAME} (bấm Đẩy để tạo).`
        );
      } catch (err) {
        setStatus($('gist-status'), `⚠ ${err && err.message ? err.message : 'Lỗi kết nối GitHub'}`, true);
      }
    },

    async push(isAuto = false) {
      if (!isAuto) this.readInputsToCfg();
      if (this.busy) return false;
      if (!navigator.onLine) {
        if (!isAuto) setStatus($('gist-status'), '⚠ Đang ngoại tuyến — không thể đẩy lên Gist. / Нет сети.', true);
        return false;
      }
      if (!this.cfg.token) {
        if (!isAuto) {
          setStatus($('gist-status'), 'Hãy nhập GitHub Token trước / Введите токен GitHub.', true);
          $('gist-token').focus();
        }
        return false;
      }

      this.busy = true;
      if (!isAuto) setStatus($('gist-status'), 'Đang đẩy dữ liệu lên GitHub Gist... / Выгрузка...');
      try {
        const syncedIso = new Date().toISOString();
        if (Store.state && Store.state.meta) {
          Store.state.meta.updatedAt = syncedIso;
        }
        const payload = {
          app: 'SucKhoePWA',
          schemaVersion: 9,
          syncedAt: syncedIso,
          data: Store.state
        };
        const contentStr = JSON.stringify(payload, null, 2);
        const isCreate = !this.cfg.gistId;
        const url = isCreate
          ? 'https://api.github.com/gists'
          : `https://api.github.com/gists/${encodeURIComponent(this.cfg.gistId)}`;

        const bodyObj = isCreate
          ? {
              description: 'Sức khoẻ / Здоровье — Sao lưu dữ liệu tập luyện cá nhân',
              public: false,
              files: { [this.FILE_NAME]: { content: contentStr } }
            }
          : {
              files: { [this.FILE_NAME]: { content: contentStr } }
            };

        const res = await fetch(url, {
          method: isCreate ? 'POST' : 'PATCH',
          headers: this.headers(true),
          body: JSON.stringify(bodyObj)
        });

        if (!res.ok) {
          if (res.status === 401) throw new Error('Token không hợp lệ hoặc thiếu quyền gist (401)');
          if (res.status === 404) throw new Error('Không tìm thấy Gist ID hoặc không có quyền ghi (404)');
          throw new Error(`GitHub trả về lỗi ${res.status}`);
        }

        const result = await res.json();
        if (result && result.id && result.id !== this.cfg.gistId) {
          this.cfg.gistId = result.id;
          if ($('gist-id')) $('gist-id').value = result.id;
        }
        this.cfg.lastSyncAt = this.nowStamp();
        this.cfg.lastRemoteIso = syncedIso;
        this.cfg.dismissedRemoteIso = '';
        this.saveCfg();
        this.hideUpdateBanner();
        setStatus(
          $('gist-status'),
          isCreate
            ? `✓ Đã tạo Gist bí mật mới (${this.cfg.gistId.slice(0, 8)}…) và đẩy dữ liệu thành công!`
            : `✓ Đã đẩy dữ liệu lên Gist lúc ${this.cfg.lastSyncAt} / Выгружено!`
        );
        return true;
      } catch (err) {
        if (!isAuto) {
          setStatus($('gist-status'), `⚠ Đẩy thất bại: ${err && err.message ? err.message : 'Lỗi mạng'}`, true);
        }
        return false;
      } finally {
        this.busy = false;
      }
    },

    async pull(fromBanner = false) {
      if (!fromBanner) this.readInputsToCfg();
      if (this.busy) return false;
      if (!navigator.onLine) {
        setStatus($('gist-status'), '⚠ Đang ngoại tuyến — không thể kéo từ Gist. / Нет сети.', true);
        return false;
      }
      if (!this.cfg.token || !this.cfg.gistId) {
        setStatus($('gist-status'), 'Cần nhập cả GitHub Token và Gist ID để kéo dữ liệu / Введите токен и Gist ID.', true);
        return false;
      }

      this.busy = true;
      if (fromBanner && $('gist-update-text')) {
        $('gist-update-text').textContent = 'Đang kéo dữ liệu mới từ GitHub Gist... / Загрузка...';
      }
      setStatus($('gist-status'), 'Đang tải dữ liệu từ GitHub Gist... / Загрузка...');
      try {
        const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(this.cfg.gistId)}`, {
          headers: this.headers(false),
          cache: 'no-store'
        });
        if (!res.ok) {
          if (res.status === 401) throw new Error('Token không hợp lệ (401)');
          if (res.status === 404) throw new Error('Không tìm thấy Gist ID này (404)');
          throw new Error(`GitHub trả về lỗi ${res.status}`);
        }
        const gist = await res.json();
        const fileObj = this.findBackupFile(gist);
        if (!fileObj) {
          throw new Error(`Không tìm thấy tệp ${this.FILE_NAME} trong Gist này`);
        }

        let rawText = fileObj.content || '';
        if (fileObj.truncated && fileObj.raw_url) {
          const rawRes = await fetch(fileObj.raw_url, { cache: 'no-store' });
          if (!rawRes.ok) throw new Error('Không thể tải tệp lớn từ raw_url');
          rawText = await rawRes.text();
        }

        const parsed = JSON.parse(rawText);
        if (!parsed || typeof parsed !== 'object') throw new Error('Cấu trúc JSON không hợp lệ');
        const candidate = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!candidate.logs && !candidate.routines && !candidate.schedule) {
          throw new Error('Tệp trên Gist không phải dữ liệu của app Sức khoẻ');
        }

        const remoteIso = parsed.syncedAt || parsed.exportedAt || (candidate.meta && candidate.meta.updatedAt) || gist.updated_at || new Date().toISOString();
        Store.state = Store.mergeSafe(defaultState(), candidate);
        Store.state.meta.updatedAt = remoteIso;
        await Tracker.evaluateBadges();
        await Store.save({ skipAutoSync: true, preserveTimestamp: true });
        UI.refreshAll();

        this.cfg.lastSyncAt = this.nowStamp();
        this.cfg.lastRemoteIso = remoteIso;
        this.cfg.dismissedRemoteIso = '';
        this.saveCfg();
        this.hideUpdateBanner();

        const dayCount = Object.keys(Store.state.logs.days || {}).length;
        const setCount = (Store.state.logs.sets || []).length;
        const customExCount = (Store.state.customExercises || []).length;
        const kbCount = (Store.state.knowledge || []).length;
        setStatus(
          $('gist-status'),
          `✓ Đã kéo từ Gist lúc ${this.cfg.lastSyncAt} (${dayCount} ngày tập, ${setCount} set tạ, ${customExCount} bài tự thêm, ${kbCount} ghi chú).`
        );
        return true;
      } catch (err) {
        const msg = `⚠ Kéo thất bại: ${err && err.message ? err.message : 'Lỗi đọc dữ liệu'}`;
        setStatus($('gist-status'), msg, true);
        if (fromBanner && $('gist-update-text')) {
          $('gist-update-text').textContent = msg;
        }
        return false;
      } finally {
        this.busy = false;
      }
    },

    scheduleAutoPush() {
      if (!this.cfg.autoSync || !this.cfg.token || !this.cfg.gistId || !navigator.onLine) return;
      clearTimeout(this.autoTimer);
      this.autoTimer = setTimeout(() => {
        this.push(true);
      }, 2500);
    }
  };

  const Backup = {
    exportJSON() {
      try {
        const payload = {
          app: 'SucKhoePWA',
          exportedAt: new Date().toISOString(),
          data: Store.state
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `suc-khoe-backup-${dayKey()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        setStatus($('backup-msg'), `✓ Đã tải xuống tệp suc-khoe-backup-${dayKey()}.json`);
      } catch (_) {
        setStatus($('backup-msg'), '⚠ Không thể xuất tệp sao lưu / Ошибка экспорта.', true);
      }
    },

    async importJSON(file) {
      if (!file) {
        setStatus($('backup-msg'), 'Hãy chọn tệp .json trước / Выберите файл .json.', true);
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setStatus($('backup-msg'), 'Tệp quá lớn (>15 MB) / Файл слишком большой.', true);
        return;
      }
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON structure');
        }
        const candidate = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!candidate.logs && !candidate.routines && !candidate.schedule) {
          throw new Error('Not a valid workout backup');
        }

        const sanitized = Store.mergeSafe(defaultState(), candidate);
        Store.state = sanitized;
        await Tracker.evaluateBadges();
        const ok = await Store.save();
        UI.refreshAll();
        $('import-json-file').value = '';
        setStatus(
          $('backup-msg'),
          ok
            ? '✓ Khôi phục dữ liệu thành công! / Данные успешно восстановлены!'
            : '⚠ Đã nạp dữ liệu nhưng bộ nhớ máy gần đầy.'
        );
      } catch (_) {
        setStatus($('backup-msg'), '⚠ Tệp JSON không hợp lệ hoặc bị hỏng / Повреждённый файл JSON.', true);
      }
    }
  };

  /* =========================================================
     8. IMAGE COMPRESSION & EVENT BINDINGS
     ========================================================= */
  async function shrinkImage(file) {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 320 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  }

  function updateLive1RM() {
    const kg = Math.max(0, Number($('kg').value) || 0);
    const rep = Math.max(1, Math.round(Number($('rep').value)) || 1);
    $('live-1rm').textContent = `1RM: ${calc1RM(kg, rep)} kg`;
  }

  function updateRunPacePreview() {
    const min = Math.max(1, Math.round(Number($('run-min').value)) || 25);
    const sec = Math.max(0, Math.min(59, Math.round(Number($('run-sec').value)) || 0));
    const total = min * 60 + sec;
    $('run-pace-preview').value = `${fmtTime(Math.round(total / 5))} /km`;
  }

  function bindEvents() {
    const tabBtns = Array.from(document.querySelectorAll('.nav-btn'));
    tabBtns.forEach((btn, idx) => {
      btn.onclick = () => UI.switchTab(btn.dataset.tab);
      btn.onkeydown = (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (idx + dir + tabBtns.length) % tabBtns.length;
          tabBtns[nextIdx].focus();
          UI.switchTab(tabBtns[nextIdx].dataset.tab);
        }
      };
    });

    // Spacebar shortcut on Timer tab when not typing in inputs
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space') return;
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'SUMMARY'].includes(tag)) return;
      if (!$('panel-timer').hidden) {
        e.preventDefault();
        $('go').click();
      }
    });

    $('reminder-dismiss').onclick = () => {
      $('reminder-banner').hidden = true;
    };

    $('theme-toggle').onclick = async () => {
      const order = ['auto', 'light', 'dark'];
      const next = order[(order.indexOf(Store.state.meta.theme) + 1) % order.length];
      Store.state.meta.theme = next;
      UI.applyTheme(next);
      await Store.save();
    };

    $('btn-goto-builder').onclick = () => {
      UI.switchTab('timer');
      $('builder-accordion').open = true;
      $('rt-name').focus();
    };

    $('btn-start-today').onclick = () => {
      Feedback.unlock();
      const rId = Store.state.schedule[UI.selectedDow] || DEFAULT_SCHEDULE[UI.selectedDow];
      const routine = Store.state.routines.find((r) => r.id === rId) || Store.state.routines[0];
      UI.switchTab('timer');
      Timer.startQueue(Timer.buildRoutineQueue(routine));
    };

    $('btn-complete-outdoor').onclick = async () => {
      const rId = Store.state.schedule[UI.selectedDow] || DEFAULT_SCHEDULE[UI.selectedDow];
      const routine = Store.state.routines.find((r) => r.id === rId) || Store.state.routines[0];
      const d = dayKey();
      Store.state.logs.days[d] = (Store.state.logs.days[d] || 0) + (routine.outdoorSec || 1800);
      await Tracker.evaluateBadges();
      await Store.save();
      UI.refreshAllProgress();
      setStatus($('today-status'), `✓ Đã ghi nhận "${routine.name}" vào hôm nay! / Засчитано!`);
      Feedback.vibrate(100);
    };

    // Routine Builder
    $('rt-add-step').onclick = () => {
      const customName = $('rt-ex-custom').value.trim();
      const selectedId = $('rt-ex-select').value;
      const exObj = UI.getAllExercises().find((e) => e.id === selectedId);
      const name = customName || (exObj ? exObj.name : 'Bài tập / Упражнение');
      const work = numVal('rt-step-w', 5);
      const rest = numVal('rt-step-r', 0);
      const rounds = numVal('rt-step-n', 1);

      UI.draftRoutineSteps.push({
        exId: customName ? '' : selectedId,
        name,
        work,
        rest,
        rounds
      });
      $('rt-ex-custom').value = '';
      setStatus($('rt-msg'), '');
      UI.renderDraftSteps();
    };

    $('rt-save').onclick = async () => {
      const title = $('rt-name').value.trim();
      if (!title) {
        setStatus($('rt-msg'), 'Hãy nhập tên buổi tập / Введите название.', true);
        return;
      }
      if (!UI.draftRoutineSteps.length) {
        setStatus($('rt-msg'), 'Hãy thêm ít nhất 1 bài vào chuỗi / Добавьте упражнение.', true);
        return;
      }
      const totalSec = UI.draftRoutineSteps.reduce((acc, st) => acc + (st.work + st.rest) * st.rounds, 0);
      const newRoutine = {
        id: `rt-custom-${Date.now()}`,
        name: title,
        desc: UI.draftRoutineSteps.map((s) => s.name.split('/')[0].trim()).join(' → '),
        estMin: Math.max(1, Math.round(totalSec / 60)),
        outdoorSec: Math.max(300, totalSec),
        isDefault: false,
        steps: cloneObj(UI.draftRoutineSteps)
      };

      Store.state.routines.push(newRoutine);
      await Tracker.evaluateBadges();
      await Store.save();

      $('rt-name').value = '';
      UI.draftRoutineSteps = [];
      UI.renderDraftSteps();
      UI.renderSavedRoutines();
      UI.renderScheduleEditor();
      UI.renderBadges();
      setStatus($('rt-msg'), '✓ Đã lưu buổi tập mới / Программа сохранена!');
    };

    $('rt-run-draft').onclick = () => {
      if (!UI.draftRoutineSteps.length) {
        setStatus($('rt-msg'), 'Hãy thêm ít nhất 1 bài vào chuỗi / Добавьте упражнение.', true);
        return;
      }
      Feedback.unlock();
      const tempRoutine = {
        name: $('rt-name').value.trim() || 'Buổi tập tùy chỉnh',
        steps: UI.draftRoutineSteps
      };
      Timer.startQueue(Timer.buildRoutineQueue(tempRoutine));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Clock controls
    $('go').onclick = () => {
      if (Timer.swId) return;
      Feedback.unlock();
      if (Timer.intervalId) {
        Timer.leftMs = Timer.endTs - Date.now();
        Timer.stopInterval();
      } else if (Timer.queue.length) {
        Timer.run();
      } else {
        Timer.startQueue(Timer.buildSingleQueue());
      }
    };

    $('skip').onclick = () => {
      if (Timer.queue.length) {
        Timer.leftMs = 1;
        Timer.next();
      }
    };

    $('reset').onclick = () => Timer.reset();

    ['w', 'r', 'n'].forEach((id) => {
      $(id).oninput = () => Timer.reset();
    });

    $('sw').onclick = () => {
      Feedback.unlock();
      if (Timer.swId) {
        const sec = Math.floor((Date.now() - Timer.swStart) / 1000);
        Timer.swOff();
        Timer.swFinish(sec);
      } else {
        Timer.reset();
        Timer.swStart = Date.now();
        Timer.swId = setInterval(() => Timer.swTick(), 200);
        WakeLockMgr.set(true);
        $('sw').textContent = 'Dừng & lưu / Стоп';
        Timer.swTick();
      }
    };

    // Exercise Library Filters (Search, Muscle, Mastery Level, Sport, Sort)
    const libSearch = $('lib-search');
    if (libSearch) {
      libSearch.oninput = (e) => {
        UI.libSearchQuery = e.target.value;
        UI.renderLibrary();
      };
    }
    const libMuscle = $('lib-muscle-filter');
    if (libMuscle) {
      libMuscle.onchange = (e) => {
        UI.libMuscleFilter = e.target.value;
        UI.renderLibrary();
      };
    }
    const libLevel = $('lib-level-filter');
    if (libLevel) {
      libLevel.onchange = (e) => {
        UI.libLevelFilter = e.target.value;
        UI.renderLibrary();
      };
    }
    const libSport = $('lib-sport-filter');
    if (libSport) {
      libSport.onchange = (e) => {
        UI.libSportFilter = e.target.value;
        UI.renderLibrary();
      };
    }
    const libSortBtn = $('lib-sort-btn');
    if (libSortBtn) {
      libSortBtn.onclick = () => {
        UI.libSortAsc = !UI.libSortAsc;
        libSortBtn.textContent = UI.libSortAsc ? '⏱ Dễ → Khó ↑' : '⏱ Khó → Dễ ↓';
        UI.renderLibrary();
      };
    }

    // Exercise Form: Add new OR Edit existing (both default & custom) with Execution Guide
    $('btn-open-ex-form').onclick = () => {
      UI.resetExerciseForm();
      $('ex-form-accordion').open = true;
      setStatus($('nmsg'), '');
      $('ex-form-accordion').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('nm').focus();
    };

    $('clock-guide-edit').onclick = () => {
      if (!UI.activeVisualExId) return;
      const ex = UI.getAllExercises().find((item) => item.id === UI.activeVisualExId);
      if (ex) UI.startEditExercise(ex);
    };

    $('ex-cancel-edit').onclick = () => {
      UI.resetExerciseForm();
      setStatus($('nmsg'), 'Đã hủy chỉnh sửa / Отменено.');
    };

    $('ex-reset-default').onclick = async () => {
      if (!UI.exEditingId || !Store.state.exerciseOverrides) return;
      const targetId = UI.exEditingId;
      delete Store.state.exerciseOverrides[targetId];
      await Store.save();
      UI.resetExerciseForm();
      UI.renderLibrary();
      UI.renderBuilderSelects();
      if (UI.activeVisualExId === targetId) UI.showExerciseVisual(targetId);
      setStatus($('nmsg'), '✓ Đã khôi phục bài tập mặc định / Восстановлено по умолчанию.');
    };

    $('new').onclick = async () => {
      const name = $('nm').value.trim();
      const file = $('img').files[0];
      const guide = $('ex-guide').value.trim().slice(0, 2000);
      const w = numVal('ex-w', 5);
      const r = numVal('ex-r', 0);
      const n = numVal('ex-n', 1);
      const clearImg = Boolean($('ex-clear-img').checked);

      if (!name) {
        setStatus($('nmsg'), 'Hãy nhập tên bài tập / Введите название.', true);
        $('nm').focus();
        return;
      }

      let uploadedImg = null;
      if (file) {
        try {
          uploadedImg = await shrinkImage(file);
        } catch (_) {
          setStatus($('nmsg'), 'Không đọc được ảnh JPG/PNG / Ошибка фото.', true);
          return;
        }
      }

      const editId = UI.exEditingId;
      if (editId) {
        const isBase = BASE_EXERCISES.some((b) => b.id === editId);
        if (isBase) {
          if (!Store.state.exerciseOverrides) Store.state.exerciseOverrides = {};
          const prevOv = Store.state.exerciseOverrides[editId] || {};
          const nextOv = { name, w, r, n, guide };
          if (uploadedImg) nextOv.img = uploadedImg;
          else if (!clearImg && prevOv.img) nextOv.img = prevOv.img;
          Store.state.exerciseOverrides[editId] = nextOv;
        } else {
          const idx = Store.state.customExercises.findIndex((c) => c.id === editId);
          if (idx !== -1) {
            const prev = Store.state.customExercises[idx];
            const updated = { ...prev, name, w, r, n, guide };
            if (uploadedImg) updated.img = uploadedImg;
            else if (clearImg) updated.img = '';
            Store.state.customExercises[idx] = updated;
          }
        }
        const ok = await Store.save();
        UI.resetExerciseForm();
        UI.renderLibrary();
        UI.renderBuilderSelects();
        if (UI.activeVisualExId === editId) UI.showExerciseVisual(editId);
        setStatus($('nmsg'), ok ? '✓ Đã cập nhật bài tập & hướng dẫn! / Обновлено!' : '⚠ Lưu tạm (bộ nhớ đầy).', !ok);
      } else {
        const item = {
          id: `custom-${Date.now()}`,
          name,
          w,
          r,
          n,
          guide,
          img: uploadedImg || ''
        };
        Store.state.customExercises.push(item);
        const ok = await Store.save();
        UI.resetExerciseForm();
        UI.renderLibrary();
        UI.renderBuilderSelects();
        setStatus($('nmsg'), ok ? '✓ Đã lưu bài tập mới! / Сохранено!' : '⚠ Lưu tạm (bộ nhớ đầy).', !ok);
      }
    };

    // GPS Running Tracker controls
    if ($('gps-start')) $('gps-start').onclick = () => GpsTracker.start();
    if ($('gps-pause')) $('gps-pause').onclick = () => GpsTracker.togglePause();
    if ($('gps-finish')) $('gps-finish').onclick = () => GpsTracker.finishAndSave();
    if ($('gps-reset')) $('gps-reset').onclick = () => GpsTracker.reset();
    GpsTracker.drawRoute();

    // Human Body Muscle Strength Map click/keyboard selection
    document.querySelectorAll('.muscle-zone').forEach((zone) => {
      const selectMuscle = () => {
        const mId = zone.dataset.muscle;
        if (!mId) return;
        UI.selectedMuscleId = mId;
        UI.renderMuscleMap();
        const panel = $('muscle-test-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      zone.addEventListener('click', selectMuscle);
      zone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMuscle();
        }
      });
    });

    // Strength set logging & 1RM
    $('kg').oninput = updateLive1RM;
    $('rep').oninput = updateLive1RM;
    $('rec-ex-select').onchange = () => UI.renderRecordChart();

    $('add').onclick = async () => {
      const ex = $('ex').value.trim();
      if (!ex) {
        setStatus($('msg'), 'Hãy nhập tên động tác / Введите упражнение.', true);
        return;
      }
      const kg = Math.max(0, Number($('kg').value) || 0);
      const rep = numVal('rep', 1);
      const e1rm = calc1RM(kg, rep);
      const old = Store.state.logs.sets.filter((s) => s.ex.toLowerCase() === ex.toLowerCase());
      const isRec = old.length > 0 && e1rm > Math.max(...old.map((s) => s.e1rm || calc1RM(s.kg, s.rep)));

      Store.state.logs.sets.push({ d: dayKey(), ex, kg, rep, e1rm });
      await Tracker.evaluateBadges();
      await Store.save();
      UI.refreshAllProgress();

      setStatus(
        $('msg'),
        isRec ? `Kỷ lục 1RM mới (${e1rm} kg)! Новый рекорд!` : `Đã lưu (1RM ≈ ${e1rm} kg).`
      );
      const sr = numVal('sr', 0);
      if (sr > 0 && !Timer.intervalId) {
        Feedback.unlock();
        UI.switchTab('timer');
        Timer.startQueue([{ t: 'rest', s: sr, label: `Nghỉ sau ${ex}` }]);
      }
    };

    // 5km Run logging
    $('run-min').oninput = updateRunPacePreview;
    $('run-sec').oninput = updateRunPacePreview;

    $('add-run').onclick = async () => {
      const min = Math.max(1, Math.round(Number($('run-min').value)) || 0);
      const sec = Math.max(0, Math.min(59, Math.round(Number($('run-sec').value)) || 0));
      const timeSec = min * 60 + sec;
      if (timeSec < 600) {
        setStatus($('run-msg'), 'Thời gian tối thiểu 10 phút / Минимум 10 мин.', true);
        return;
      }
      const note = $('run-note').value.trim();
      const d = dayKey();
      const prevRuns = Store.state.logs.runs5k;
      const isPB = prevRuns.length > 0 && timeSec < Math.min(...prevRuns.map((r) => r.timeSec));

      Store.state.logs.runs5k.push({ d, timeSec, paceSec: Math.round(timeSec / 5), note });
      Store.state.logs.days[d] = (Store.state.logs.days[d] || 0) + timeSec;
      await Tracker.evaluateBadges();
      await Store.save();
      UI.refreshAllProgress();

      $('run-note').value = '';
      setStatus($('run-msg'), isPB ? '🏆 Kỷ lục 5 km mới! Личный рекорд!' : '✓ Đã lưu buổi chạy 5 km!');
    };

    // Splits measurement logging
    $('add-split').onclick = async () => {
      const type = $('split-type').value;
      const cm = Math.max(0, Math.min(120, Number($('split-cm').value)));
      if (Number.isNaN(cm)) {
        setStatus($('split-msg'), 'Nhập số cm hợp lệ / Введите см.', true);
        return;
      }
      Store.state.logs.splits.push({ d: dayKey(), type, cm });
      await Tracker.evaluateBadges();
      await Store.save();
      UI.refreshAllProgress();
      setStatus(
        $('split-msg'),
        cm === 0 ? '👑 Chúc mừng chạm sàn 0 cm! Поздравляем!' : `✓ Đã lưu ${SPLIT_LABELS[type]}: ${cm} cm`
      );
    };

    // Settings controls
    $('set-theme').onchange = async (e) => {
      Store.state.meta.theme = e.target.value;
      UI.applyTheme(e.target.value);
      await Store.save();
    };

    $('set-weekly-goal').onchange = async (e) => {
      Store.state.meta.weeklyGoal = Math.max(1, Math.min(7, Math.round(Number(e.target.value)) || 5));
      e.target.value = String(Store.state.meta.weeklyGoal);
      await Store.save();
      UI.renderWeeklyGoal();
    };

    $('set-sound').onchange = async (e) => {
      Store.state.meta.sound = e.target.checked;
      await Store.save();
    };

    $('set-vibrate').onchange = async (e) => {
      Store.state.meta.vibrate = e.target.checked;
      await Store.save();
    };

    $('set-voice').onchange = async (e) => {
      Store.state.meta.voiceEnabled = e.target.checked;
      if (!e.target.checked) Voice.stop();
      Voice.updateClockPill();
      await Store.save();
    };

    $('set-voice-lang').onchange = async (e) => {
      Store.state.meta.voiceLang = e.target.value;
      Voice.updateClockPill();
      await Store.save();
    };

    $('btn-test-voice').onclick = () => Voice.test();

    $('clock-voice-btn').onclick = async () => {
      Voice.unlock();
      const modes = ['vi', 'en', 'ru', 'vi-ru', 'auto', 'off'];
      const cur = Store.state.meta.voiceEnabled ? (Store.state.meta.voiceLang || 'vi') : 'off';
      const nxt = modes[(modes.indexOf(cur) + 1) % modes.length];
      if (nxt === 'off') {
        Store.state.meta.voiceEnabled = false;
        Voice.stop();
      } else {
        Store.state.meta.voiceEnabled = true;
        Store.state.meta.voiceLang = nxt;
      }
      $('set-voice').checked = Boolean(Store.state.meta.voiceEnabled);
      $('set-voice-lang').value = Store.state.meta.voiceLang || 'vi';
      Voice.updateClockPill();
      await Store.save();
    };

    // GitHub Gist Sync bindings (including top update banner)
    $('gist-toggle-token').onclick = () => {
      const inp = $('gist-token');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    };

    $('gist-token').onchange = () => GistSync.readInputsToCfg();
    $('gist-id').onchange = () => GistSync.readInputsToCfg();
    $('gist-auto-sync').onchange = () => GistSync.readInputsToCfg();
    $('gist-auto-check').onchange = () => GistSync.readInputsToCfg();
    $('btn-gist-test').onclick = () => GistSync.testConnection();
    $('btn-gist-push').onclick = () => GistSync.push(false);
    $('btn-gist-pull').onclick = () => GistSync.pull(false);
    $('btn-banner-gist-pull').onclick = () => GistSync.pull(true);
    $('btn-banner-gist-dismiss').onclick = () => GistSync.dismissUpdateBanner();

    // Knowledge Base interactions
    $('btn-open-kb-form').onclick = () => {
      UI.resetKnowledgeForm();
      $('kb-form-accordion').open = true;
      setStatus($('kb-msg'), '');
      $('kb-form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('kb-title').focus();
    };

    // Knowledge Flashcard SRS controls
    if ($('srs-mode-due')) {
      $('srs-mode-due').onclick = () => {
        UI.srsMode = 'due';
        UI.srsCurrentId = null;
        UI.srsFlipped = false;
        UI.renderKnowledgeSrs();
      };
    }
    if ($('srs-mode-all')) {
      $('srs-mode-all').onclick = () => {
        UI.srsMode = 'all';
        UI.srsCurrentId = null;
        UI.srsFlipped = false;
        UI.renderKnowledgeSrs();
      };
    }
    if ($('srs-reset-progress')) {
      $('srs-reset-progress').onclick = async () => {
        const btn = $('srs-reset-progress');
        if (!btn.dataset.sure) {
          btn.dataset.sure = '1';
          btn.textContent = 'Chạm lại để Reset?';
          setTimeout(() => {
            delete btn.dataset.sure;
            btn.textContent = '↺ Reset SRS';
          }, 4000);
          return;
        }
        delete btn.dataset.sure;
        btn.textContent = '↺ Reset SRS';
        Store.state.knowledgeSrs = {};
        UI.srsCurrentId = null;
        UI.srsFlipped = false;
        UI.srsPracticeIndex = 0;
        await Store.save();
        UI.renderKnowledgeSrs();
        setStatus($('srs-status'), '✓ Đã đặt lại toàn bộ lịch ôn tập Flashcard về ngày 1.');
      };
    }

    $('kb-search').oninput = (e) => {
      UI.kbSearchQuery = e.target.value || '';
      UI.renderKnowledge();
    };

    document.querySelectorAll('.kb-chip').forEach((chip) => {
      chip.onclick = () => {
        document.querySelectorAll('.kb-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        UI.kbCategoryFilter = chip.dataset.cat || 'all';
        UI.renderKnowledge();
      };
    });

    $('kb-cancel-edit').onclick = () => {
      UI.resetKnowledgeForm();
      setStatus($('kb-msg'), 'Đã hủy chỉnh sửa / Отменено.');
    };

    $('kb-save').onclick = async () => {
      const title = $('kb-title').value.trim();
      const content = $('kb-content').value.trim();
      const category = $('kb-category').value || 'custom';
      const tags = $('kb-tags').value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);
      const source = $('kb-source').value.trim();

      if (!title) {
        setStatus($('kb-msg'), 'Hãy nhập tiêu đề kiến thức / Введите заголовок.', true);
        $('kb-title').focus();
        return;
      }
      if (!content) {
        setStatus($('kb-msg'), 'Hãy nhập nội dung kiến thức / Введите описание.', true);
        $('kb-content').focus();
        return;
      }

      if (!Array.isArray(Store.state.knowledge)) Store.state.knowledge = [];
      const today = dayKey();

      if (UI.kbEditingId) {
        const idx = Store.state.knowledge.findIndex((k) => k.id === UI.kbEditingId);
        if (idx !== -1) {
          Store.state.knowledge[idx] = {
            ...Store.state.knowledge[idx],
            title,
            category,
            tags,
            content,
            source,
            updatedAt: today
          };
        }
        UI.resetKnowledgeForm();
        const ok = await Store.save();
        UI.renderKnowledge();
        setStatus($('kb-msg'), ok ? '✓ Đã cập nhật kiến thức! / Обновлено!' : '⚠ Lưu tạm (bộ nhớ đầy).', !ok);
      } else {
        Store.state.knowledge.push({
          id: `kb-user-${Date.now()}`,
          title,
          category,
          tags,
          content,
          source,
          createdAt: today,
          updatedAt: today
        });
        UI.resetKnowledgeForm();
        const ok = await Store.save();
        UI.renderKnowledge();
        setStatus($('kb-msg'), ok ? '✓ Đã lưu kiến thức mới! / Сохранено!' : '⚠ Lưu tạm (bộ nhớ đầy).', !ok);
      }
    };

    $('set-rem-enabled').onchange = async (e) => {
      Store.state.meta.reminderEnabled = e.target.checked;
      if (e.target.checked) await Notifier.requestPermission();
      await Store.save();
      Notifier.checkDue();
    };

    $('set-rem-time').onchange = async (e) => {
      Store.state.meta.reminderTime = e.target.value || '18:00';
      await Store.save();
      Notifier.checkDue();
    };

    $('btn-req-notif').onclick = () => Notifier.requestPermission();

    // Backup & Factory Reset
    $('btn-export-json').onclick = () => Backup.exportJSON();

    $('btn-import-json').onclick = () => {
      const file = $('import-json-file').files[0];
      Backup.importJSON(file);
    };

    $('btn-factory-reset').onclick = async () => {
      const btn = $('btn-factory-reset');
      if (!btn.dataset.sure) {
        btn.dataset.sure = '1';
        btn.textContent = '⚠ Chạm lần nữa để xác nhận xóa toàn bộ / Подтвердить сброс';
        setTimeout(() => {
          delete btn.dataset.sure;
          btn.textContent = '🗑 Xóa toàn bộ dữ liệu trên máy / Сбросить все данные';
        }, 5000);
        return;
      }
      delete btn.dataset.sure;
      btn.textContent = '🗑 Xóa toàn bộ dữ liệu trên máy / Сбросить все данные';
      Store.state = defaultState();
      await Store.save();
      UI.refreshAll();
      setStatus($('backup-msg'), '✓ Đã đặt lại toàn bộ dữ liệu về mặc định / Сброшено.');
    };
  }

  /* =========================================================
     9. BOOTSTRAP
     ========================================================= */
  async function boot() {
    try {
      bindEvents();
    } catch (err) {
      console.error('Lỗi gắn sự kiện:', err);
    }

    try {
      await Store.init();
    } catch (err) {
      console.error('Lỗi tải dữ liệu:', err);
      Store.showBanner('⚠ Không tải được bộ nhớ cục bộ, đang dùng cấu hình mặc định. / Ошибка памяти.');
    }

    try {
      await Tracker.evaluateBadges();
      Voice.init();
      GistSync.loadCfg();
      UI.refreshAll();
      Notifier.updateStatusLabel();
      Store.updateQuotaUI();
      updateLive1RM();
      updateRunPacePreview();
      Timer.draw();
    } catch (err) {
      console.error('Lỗi hiển thị giao diện:', err);
      Store.showBanner('⚠ Lỗi khởi tạo giao diện: ' + (err && err.message ? err.message : err));
    }

    try {
      PWA.init();
      Notifier.checkDue();
      setInterval(() => Notifier.checkDue(), 30000);
      // Kiểm tra ngầm xem có bản Gist mới hơn không sau 1.2 giây (không làm chậm khởi động)
      setTimeout(() => {
        GistSync.checkRemoteUpdate(false);
      }, 1200);
    } catch (err) {
      console.error('Lỗi khởi tạo PWA/Thông báo:', err);
    }
  }

  boot();
})();
