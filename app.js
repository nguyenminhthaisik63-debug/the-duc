(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* =========================================================
     1. UTILITIES & DEFAULT PERSONALIZED DATA (MOSCOW STUDENT)
     ========================================================= */
  const dayKey = (back = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - back);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };

  const numVal = (id, min) => Math.max(min, Math.round(Number($(id).value)) || min);

  const DAY_NAMES = [
    { dow: 1, short: 'T2 / Пн', full: 'Thứ Hai / Понедельник' },
    { dow: 2, short: 'T3 / Вт', full: 'Thứ Ba / Вторник' },
    { dow: 3, short: 'T4 / Ср', full: 'Thứ Tư / Среда' },
    { dow: 4, short: 'T5 / Чт', full: 'Thứ Năm / Четверг' },
    { dow: 5, short: 'T6 / Пт', full: 'Thứ Sáu / Пятница' },
    { dow: 6, short: 'T7 / Сб', full: 'Thứ Bảy / Суббота' },
    { dow: 0, short: 'CN / Вс', full: 'Chủ Nhật / Воскресенье' }
  ];

  // Các bài tập gốc có hình vẽ stick-figure SVG
  const BASE_EXERCISES = [
    { id: 'ex-squat', name: 'Squat / Приседания', x: 62, y: 16, path: 'M58 24L46 48L70 52L62 74M56 30H88', w: 40, r: 20, n: 5 },
    { id: 'ex-pushup', name: 'Hít đất / Отжимания', x: 95, y: 36, path: 'M87 41L20 68M80 45V74', w: 30, r: 30, n: 4 },
    { id: 'ex-plank', name: 'Plank / Планка', x: 98, y: 48, path: 'M90 53L20 68M80 55V72H98', w: 45, r: 15, n: 4 },
    { id: 'ex-lunge', name: 'Chùng chân / Выпады', x: 60, y: 12, path: 'M60 20V46L84 50V74M60 46L44 66L22 72', w: 40, r: 20, n: 4 },
    { id: 'ex-crunch', name: 'Gập bụng / Скручивания', x: 40, y: 34, path: 'M45 41L66 70L86 46L100 74M50 47L76 52', w: 30, r: 15, n: 5 },
    { id: 'ex-jack', name: 'Bật dang tay chân / Джампинг джек', x: 60, y: 14, path: 'M60 22V48L40 74M60 48L80 74M36 10L60 28L84 10', w: 30, r: 15, n: 6 },
    { id: 'ex-split', name: 'Xoạc ngang / Поперечный шпагат', x: 60, y: 24, path: 'M60 32V64L12 74M60 64L108 74M42 70L60 40L78 70', w: 60, r: 15, n: 4 },
    { id: 'ex-run', name: 'Chạy tại chỗ / Бег на месте', x: 68, y: 14, path: 'M64 22L54 46L74 56L70 74M54 46L40 62L20 62M90 28L80 40L62 28L44 30L36 44', w: 60, r: 30, n: 5 }
  ];

  // Lịch tập cá nhân hóa theo tuần (Thứ 2: Chân + Chạy 5km; Thứ 3-4: Sambo; Thứ 5: Toàn thân + Core; Thứ 6: Xoạc; Thứ 7: Đá bóng; CN: Phục hồi)
  const DEFAULT_ROUTINES = [
    {
      id: 'rt-mon-legs-run',
      name: 'Chân + Chạy 5 km / Ноги + Бег 5 км',
      desc: 'Tập sức mạnh chân theo hiệp, sau đó chạy bền 5 km ngoài trời hoặc máy chạy.',
      estMin: 45,
      outdoorSec: 1800,
      steps: [
        { exId: 'ex-squat', name: 'Squat / Приседания', work: 45, rest: 20, rounds: 5 },
        { exId: 'ex-lunge', name: 'Chùng chân / Выпады', work: 40, rest: 20, rounds: 4 },
        { exId: 'ex-run', name: 'Chạy 5 km / Бег 5 км (ghi nhật ký)', work: 60, rest: 15, rounds: 1 }
      ]
    },
    {
      id: 'rt-sambo',
      name: 'Tập Sambo / Тренировка Самбо',
      desc: 'Hiệp đấu cường độ cao 3 phút tập / 1 phút nghỉ mô phỏng nhịp thi đấu Sambo.',
      estMin: 60,
      outdoorSec: 3600,
      steps: [
        { exId: 'ex-jack', name: 'Khởi động / Разминка', work: 40, rest: 15, rounds: 4 },
        { exId: 'ex-pushup', name: 'Hiệp đấu Sambo / Схватки 3 мин', work: 180, rest: 60, rounds: 5 }
      ]
    },
    {
      id: 'rt-fullbody-core',
      name: 'Toàn thân + Core / Всё тело + Пресс',
      desc: 'Phát triển sức mạnh đẩy, kéo và cơ lõi giữ thăng bằng khi vật.',
      estMin: 35,
      outdoorSec: 1800,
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
      steps: [
        { exId: 'ex-lunge', name: 'Ép dẻo hông / Выпады на растяжку', work: 60, rest: 15, rounds: 4 },
        { exId: 'ex-split', name: 'Xoạc ngang & dọc / Шпагат', work: 60, rest: 15, rounds: 6 }
      ]
    },
    {
      id: 'rt-football',
      name: 'Đá bóng / Футбол',
      desc: 'Trận đá bóng hằng tuần. Bấm "Đã tập xong" sau trận để giữ chuỗi ngày.',
      estMin: 90,
      outdoorSec: 5400,
      steps: [
        { exId: 'ex-run', name: 'Khởi động & Bứt tốc / Разминка', work: 45, rest: 15, rounds: 4 }
      ]
    },
    {
      id: 'rt-recovery',
      name: 'Phục hồi & Đo xoạc / Восстановление',
      desc: 'Giãn cơ nhẹ nhàng, thả lỏng khớp và đo tiến độ xoạc cuối tuần.',
      estMin: 20,
      outdoorSec: 1200,
      steps: [
        { exId: 'ex-split', name: 'Giãn xoạc nhẹ / Лёгкий шпагат', work: 60, rest: 15, rounds: 4 },
        { exId: 'ex-plank', name: 'Plank thư giãn / Планка', work: 40, rest: 20, rounds: 3 }
      ]
    }
  ];

  const DEFAULT_SCHEDULE = {
    1: 'rt-mon-legs-run',
    2: 'rt-sambo',
    3: 'rt-sambo',
    4: 'rt-fullbody-core',
    5: 'rt-splits',
    6: 'rt-football',
    0: 'rt-recovery'
  };

  const defaultState = () => ({
    version: 1,
    migratedLegacy: false,
    meta: {
      theme: 'auto',
      sound: true,
      vibrate: true,
      weeklyGoal: 5
    },
    schedule: { ...DEFAULT_SCHEDULE },
    routines: structuredClone(DEFAULT_ROUTINES),
    customExercises: [],
    logs: {
      days: {},
      sets: [],
      runs5k: [],
      splits: [],
      records: {}
    }
  });

  /* =========================================================
     2. INDEXEDDB STORAGE + LEGACY LOCALSTORAGE MIGRATION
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
        const req = indexedDB.open(this.DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.STORE_NAME)) {
            db.createObjectStore(this.STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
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
        this.showBanner('⚠ Không truy cập được IndexedDB (chế độ ẩn danh hoặc đầy bộ nhớ). Dữ liệu đang lưu tạm trên RAM. / Ошибка хранилища.');
      }
      return this.state;
    },

    mergeSafe(base, incoming) {
      return {
        ...base,
        ...incoming,
        meta: { ...base.meta, ...(incoming.meta || {}) },
        schedule: { ...base.schedule, ...(incoming.schedule || {}) },
        routines: Array.isArray(incoming.routines) && incoming.routines.length ? incoming.routines : base.routines,
        customExercises: Array.isArray(incoming.customExercises) ? incoming.customExercises : [],
        logs: {
          days: (incoming.logs && incoming.logs.days) || {},
          sets: (incoming.logs && Array.isArray(incoming.logs.sets)) ? incoming.logs.sets : [],
          runs5k: (incoming.logs && Array.isArray(incoming.logs.runs5k)) ? incoming.logs.runs5k : [],
          splits: (incoming.logs && Array.isArray(incoming.logs.splits)) ? incoming.logs.splits : [],
          records: (incoming.logs && incoming.logs.records) || {}
        }
      };
    },

    migrateFromLocalStorage() {
      try {
        const raw = localStorage.getItem('hiepnghi');
        if (!raw) return;
        const old = JSON.parse(raw);
        if (old && typeof old === 'object') {
          if (old.days) this.state.logs.days = old.days;
          if (Array.isArray(old.sets)) this.state.logs.sets = old.sets;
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
        }
      } catch (e) {
        console.warn('Bỏ qua dữ liệu localStorage cũ bị hỏng:', e);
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

    save() {
      if (!this.db) return Promise.resolve(false);
      return new Promise((resolve) => {
        try {
          const tx = this.db.transaction(this.STORE_NAME, 'readwrite');
          tx.objectStore(this.STORE_NAME).put(this.state, this.KEY);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => {
            this.showBanner('⚠ Bộ nhớ trình duyệt đã đầy, không thể lưu thêm ảnh lớn. / Память заполнена.');
            resolve(false);
          };
        } catch (err) {
          this.showBanner('⚠ Lỗi ghi dữ liệu vào bộ nhớ máy. / Ошибка записи.');
          resolve(false);
        }
      });
    }
  };

  /* =========================================================
     3. AUDIO, HAPTICS & SCREEN WAKE LOCK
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

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && WakeLockMgr.activeWanted) {
      WakeLockMgr.set(true);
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
      const q = [{ t: 'prep', s: 5, label: '' }];
      for (let k = 1; k <= n; k++) {
        q.push({ t: 'work', s: w, k, n, label: '' });
        if (r > 0 && k < n) {
          q.push({ t: 'rest', s: r, k, n, label: '' });
        }
      }
      return q;
    },

    buildRoutineQueue(routine) {
      const q = [{ t: 'prep', s: 5, label: routine.name }];
      routine.steps.forEach((step, sIdx) => {
        for (let k = 1; k <= step.rounds; k++) {
          q.push({
            t: 'work',
            s: step.work,
            k,
            n: step.rounds,
            label: `${sIdx + 1}/${routine.steps.length}: ${step.name}`,
            exId: step.exId
          });
          const isVeryLast = sIdx === routine.steps.length - 1 && k === step.rounds;
          if (step.rest > 0 && !isVeryLast) {
            q.push({
              t: 'rest',
              s: step.rest,
              k,
              n: step.rounds,
              label: `Tiếp: ${step.name}`,
              exId: step.exId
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
      void el.offsetWidth; // trigger reflow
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
      this.run();
      this.draw();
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
        await Store.save();
        UI.renderStats();
      }
      this.idx++;
      if (this.idx >= this.queue.length) {
        this.queue = [];
        this.stopInterval();
        this.lastPhase = 'done';
        Feedback.beep(1046, 0.45);
        Feedback.vibrate([120, 80, 200]);
        $('clock').className = 'clock-card done';
        $('phase').textContent = 'Hoàn thành! Молодец!';
        $('time').textContent = '00:00';
        $('info').textContent = 'Đã lưu vào nhật ký hôm nay / Сохранено';
        $('fill').style.width = '100%';
        return;
      }
      const nxt = this.queue[this.idx];
      if (nxt.exId) UI.showExerciseVisual(nxt.exId);
      this.leftMs = nxt.s * 1000;
      this.endTs = Date.now() + this.leftMs;
      if (nxt.t === 'work') {
        Feedback.beep(980, 0.32);
        Feedback.vibrate([150, 60, 150]);
      } else {
        Feedback.beep(440, 0.35);
        Feedback.vibrate(220);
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
      await Store.save();
      UI.renderStats();
      UI.renderRecords();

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
     5. USER INTERFACE CONTROLLERS
     ========================================================= */
  const UI = {
    selectedDow: new Date().getDay(),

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
      return [...BASE_EXERCISES, ...Store.state.customExercises];
    },

    renderArtwork(ex) {
      if (ex.img) {
        const img = new Image();
        img.src = ex.img;
        img.alt = ex.name;
        return img;
      }
      const wrap = document.createElement('div');
      wrap.innerHTML = ex.x
        ? `<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="${ex.x}" cy="${ex.y}" r="7"/><path d="${ex.path}"/></svg>`
        : '<svg viewBox="0 0 120 80" aria-hidden="true"></svg>';
      return wrap.firstChild;
    },

    showExerciseVisual(exId) {
      const ex = this.getAllExercises().find((item) => item.id === exId);
      if (!ex) return;
      const cap = document.createElement('figcaption');
      cap.textContent = ex.name;
      $('pic').replaceChildren(this.renderArtwork(ex), cap);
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
      $('today-desc').textContent = routine.desc;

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

      // Render 7-day grid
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
            Timer.reset();
            $('pic').replaceChildren();
            $('info').textContent = label;
          };
          return b;
        })
      );
    },

    renderLibrary() {
      const all = this.getAllExercises();
      $('lib').replaceChildren(
        ...all.map((ex) => {
          const fig = document.createElement('figure');
          const chooseBtn = document.createElement('button');
          chooseBtn.type = 'button';
          chooseBtn.textContent = ex.name;
          chooseBtn.onclick = () => {
            $('w').value = ex.w;
            $('r').value = ex.r;
            $('n').value = ex.n;
            $('ex').value = ex.name;
            Timer.reset();
            this.showExerciseVisual(ex.id);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
          fig.append(this.renderArtwork(ex), chooseBtn);

          if (Store.state.customExercises.some((c) => c.id === ex.id)) {
            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'btn-del';
            del.textContent = 'Xóa / Удалить';
            del.onclick = async () => {
              if (del.dataset.sure) {
                Store.state.customExercises = Store.state.customExercises.filter((c) => c.id !== ex.id);
                await Store.save();
                this.renderLibrary();
              } else {
                del.dataset.sure = '1';
                del.textContent = 'Chạm lại để xóa / Подтвердить';
              }
            };
            fig.append(del);
          }
          return fig;
        })
      );
    },

    renderStats() {
      const hasActivity = (k) => (Store.state.logs.days[k] || 0) > 0 || Store.state.logs.sets.some((s) => s.d === k);
      let streak = 0;
      let back = hasActivity(dayKey(0)) ? 0 : 1;
      while (hasActivity(dayKey(back))) {
        streak++;
        back++;
      }
      $('streak').textContent = `Chuỗi ngày tập / Дней подряд: ${streak} ngày / дн.`;
      $('hdr-streak').textContent = `🔥 ${streak}`;

      const mins = [6, 5, 4, 3, 2, 1, 0].map((b) => [dayKey(b), (Store.state.logs.days[dayKey(b)] || 0) / 60]);
      const max = Math.max(1, ...mins.map((m) => m[1]));
      $('week').replaceChildren(
        ...mins.map(([d, m]) => {
          const col = document.createElement('div');
          const bar = document.createElement('i');
          bar.style.height = `${Math.max(4, (m / max) * 76)}px`;
          col.append(`${Math.round(m)}′`, bar, `${d.slice(8)}/${d.slice(5, 7)}`);
          return col;
        })
      );

      $('sets').replaceChildren(
        ...Store.state.logs.sets.slice(-8).reverse().map((s) => {
          const li = document.createElement('li');
          li.textContent = `${s.d.slice(5)}: ${s.ex} — ${s.kg} kg × ${s.rep}`;
          return li;
        })
      );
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
    }
  };

  /* =========================================================
     6. IMAGE COMPRESSION & EVENT BINDINGS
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

  function bindEvents() {
    // Tab switching
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.onclick = () => UI.switchTab(btn.dataset.tab);
    });

    // Quick theme cycle
    $('theme-toggle').onclick = async () => {
      const order = ['auto', 'light', 'dark'];
      const next = order[(order.indexOf(Store.state.meta.theme) + 1) % order.length];
      Store.state.meta.theme = next;
      UI.applyTheme(next);
      await Store.save();
    };

    // Today CTA buttons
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
      await Store.save();
      UI.renderStats();
      $('today-status').textContent = `✓ Đã ghi nhận "${routine.name}" vào hôm nay! / Засчитано!`;
      Feedback.vibrate(100);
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

    // Add custom exercise
    $('new').onclick = async () => {
      const name = $('nm').value.trim();
      const file = $('img').files[0];
      if (!name) {
        $('nmsg').textContent = 'Hãy nhập tên bài tập / Введите название.';
        return;
      }
      const item = {
        id: `custom-${Date.now()}`,
        name,
        w: numVal('w', 5),
        r: numVal('r', 0),
        n: numVal('n', 1)
      };
      try {
        if (file) item.img = await shrinkImage(file);
      } catch (_) {
        $('nmsg').textContent = 'Không đọc được ảnh JPG/PNG / Ошибка фото.';
        return;
      }
      Store.state.customExercises.push(item);
      const ok = await Store.save();
      $('nmsg').textContent = ok ? 'Đã lưu bài tập / Сохранено.' : 'Lưu tạm (bộ nhớ đầy).';
      $('nm').value = '';
      $('img').value = '';
      UI.renderLibrary();
    };

    // Log weight set
    $('add').onclick = async () => {
      const ex = $('ex').value.trim();
      if (!ex) {
        $('msg').textContent = 'Hãy nhập tên động tác / Введите упражнение.';
        return;
      }
      const kg = Math.max(0, Number($('kg').value) || 0);
      const rep = numVal('rep', 1);
      const old = Store.state.logs.sets.filter((s) => s.ex.toLowerCase() === ex.toLowerCase());
      const isRec = old.length > 0 && kg > Math.max(...old.map((s) => s.kg));
      Store.state.logs.sets.push({ d: dayKey(), ex, kg, rep });
      await Store.save();
      UI.renderStats();
      $('msg').textContent = isRec ? 'Kỷ lục mới! Новый рекорд!' : 'Đã lưu / Сохранено.';
      const sr = numVal('sr', 0);
      if (sr > 0 && !Timer.intervalId) {
        Feedback.unlock();
        UI.switchTab('timer');
        Timer.startQueue([{ t: 'rest', s: sr, label: `Nghỉ sau ${ex}` }]);
      }
    };

    // Settings controls
    $('set-theme').onchange = async (e) => {
      Store.state.meta.theme = e.target.value;
      UI.applyTheme(e.target.value);
      await Store.save();
    };

    $('set-sound').onchange = async (e) => {
      Store.state.meta.sound = e.target.checked;
      await Store.save();
    };

    $('set-vibrate').onchange = async (e) => {
      Store.state.meta.vibrate = e.target.checked;
      await Store.save();
    };
  }

  /* =========================================================
     7. BOOTSTRAP
     ========================================================= */
  async function boot() {
    await Store.init();
    UI.applyTheme(Store.state.meta.theme);
    $('set-sound').checked = Boolean(Store.state.meta.sound);
    $('set-vibrate').checked = Boolean(Store.state.meta.vibrate);

    UI.renderTodayAndWeek();
    UI.renderPresets();
    UI.renderLibrary();
    UI.renderStats();
    UI.renderRecords();
    UI.renderScheduleEditor();
    Timer.draw();
    bindEvents();
  }

  boot();
})();
