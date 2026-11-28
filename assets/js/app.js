/* =========================================================
   APEX EVOLUTION — app.js
   Ванильный JS, без зависимостей
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */
  const preloader = $('#preloader');
  const bar = $('.preloader__bar span');
  let pct = 0;
  const tick = setInterval(() => {
    pct = Math.min(100, pct + Math.random() * 22);
    if (bar) bar.style.width = pct + '%';
    if (pct >= 100) clearInterval(tick);
  }, 140);
  const finishLoad = () => {
    if (bar) bar.style.width = '100%';
    setTimeout(() => preloader && preloader.classList.add('is-done'), reduceMotion ? 0 : 380);
    document.body.classList.add('is-loaded');
  };
  window.addEventListener('load', finishLoad);
  setTimeout(finishLoad, 2600); // страховка

  /* ---------- Год ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header / scroll progress / to top ---------- */
  const header = $('#header');
  const progress = $('#scrollProgress');
  const toTop = $('#toTop');

  const onScroll = () => {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    updateRoadmap();
    updateActiveNav();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Мобильное меню ---------- */
  const burger = $('#burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    if (!nav || !burger) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('is-locked', open);
  };
  if (burger) {
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  }
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 940) setMenu(false);
  });

  /* ---------- Курсор-подсветка ---------- */
  const glow = $('#cursorGlow');
  let gx = window.innerWidth / 2, gy = window.innerHeight / 2, cxp = gx, cyp = gy;
  if (glow && window.matchMedia('(hover: hover)').matches) {
    document.body.classList.add('has-pointer');
    window.addEventListener('mousemove', (e) => { gx = e.clientX; gy = e.clientY; }, { passive: true });
    const loop = () => {
      cxp += (gx - cxp) * 0.08;
      cyp += (gy - cyp) * 0.08;
      glow.style.transform = `translate(${cxp}px, ${cyp}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    if (!reduceMotion) loop();
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.delay || 0);
        setTimeout(() => el.classList.add('is-in'), reduceMotion ? 0 : delay);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Активная навигация ---------- */
  const navLinks = $$('.nav__link');
  const sections = navLinks
    .map((l) => ({ link: l, el: $(l.getAttribute('href')) }))
    .filter((s) => s.el);

  function updateActiveNav() {
    const mid = window.innerHeight * 0.35;
    let current = null;
    sections.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) current = s;
    });
    navLinks.forEach((l) => l.classList.remove('is-active'));
    if (current) current.link.classList.add('is-active');
  }

  /* ---------- Дорожная карта: заполнение линии ---------- */
  const roadmap = $('.roadmap');
  const roadmapFill = $('#roadmapFill');
  function updateRoadmap() {
    if (!roadmap || !roadmapFill) return;
    const r = roadmap.getBoundingClientRect();
    const viewed = clamp((window.innerHeight * 0.6 - r.top) / r.height, 0, 1);
    roadmapFill.style.height = viewed * 100 + '%';
  }

  /* ---------- Дашборд: задачи ---------- */
  const taskList = $('#taskList');
  const ringBar = $('.ring .ring__bar');
  const ringValue = $('#ringValue');
  const xpValue = $('#xpValue');
  const dashDay = $('#dashDay');
  const streakValue = $('#streakValue');
  const RING_LEN = 2 * Math.PI * 52;

  const dashState = { total: 5, done: 3, xp: 480 };

  function renderDash() {
    if (!taskList) return;
    const tasks = $$('.task', taskList);
    dashState.total = tasks.length;
    dashState.done = tasks.filter((t) => t.classList.contains('is-done')).length;

    const pct = dashState.total ? Math.round((dashState.done / dashState.total) * 100) : 0;
    if (ringBar) {
      ringBar.style.strokeDasharray = RING_LEN;
      ringBar.style.strokeDashoffset = RING_LEN - (RING_LEN * pct) / 100;
      // цвет по прогрессу
      ringBar.style.stroke = pct >= 80 ? '#c8ff3d' : pct >= 40 ? '#d7f05a' : '#8b93a5';
    }
    if (ringValue) ringValue.textContent = pct;
    dashState.xp = 240 + dashState.done * 80;
    if (xpValue) xpValue.textContent = dashState.xp;
    if (dashDay) dashDay.textContent = String(27 + (dashState.done >= dashState.total ? 1 : 0));
    if (streakValue) streakValue.textContent = String(12 + (dashState.done >= dashState.total ? 1 : 0));
  }

  if (taskList) {
    taskList.addEventListener('click', (e) => {
      const btn = e.target.closest('.task__check');
      if (!btn) return;
      const li = btn.closest('.task');
      li.classList.toggle('is-done');
      btn.setAttribute('aria-pressed', String(li.classList.contains('is-done')));
      renderDash();
      if (li.classList.contains('is-done')) {
        toast('Задача закрыта. Дисциплина — это счётчик, а не настроение.');
      }
    });
    setTimeout(renderDash, 500);
  }

  /* ---------- Tilt карточки ---------- */
  $$('[data-tilt]').forEach((card) => {
    if (reduceMotion || !window.matchMedia('(hover: hover)').matches) return;
    const inner = card.firstElementChild;
    const target = card.querySelector('.dash') || inner;
    if (!target) return;
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      target.style.transform = `rotateY(${px * 7}deg) rotateX(${-py * 7}deg) translateZ(0)`;
    });
    card.addEventListener('mouseleave', () => {
      target.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  });

  /* ---------- Марафон цифр ---------- */
  const counters = $$('[data-count]');
  function animateCount(el) {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const decimals = (String(el.dataset.count).split('.')[1] || '').length;
    const prefix = el.dataset.prefix || '';
    const dur = 1500;
    const start = performance.now();
    const step = (now) => {
      const p = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      const str = decimals
        ? val.toFixed(decimals).replace('.', ',')
        : Math.round(val).toLocaleString('ru-RU');
      el.textContent = prefix + str + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          animateCount(en.target);
          cio.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Табы опор ---------- */
  const PILLARS = {
    body: {
      kicker: 'ОПОРА 01 · ТЕЛО',
      title: 'Энергия — валюта любого роста',
      text: 'Без ресурса любая дисциплина превращается в насилие над собой. Мы собираем базу: сон, силовые, кардио, питание и восстановление — в измеримые метрики, а не в обещания.',
      list: ['Протокол сна 7–8 часов с трекингом качества', '3 силовые + 2 кардио в неделю по прогрессии', 'Питание под задачу: энергия, а не диета'],
      stat: '+34%', statLabel: 'к уровню энергии за 30 дней', core: '01',
      tags: ['СОН', 'СИЛА', 'ПУЛЬС']
    },
    mind: {
      kicker: 'ОПОРА 02 · РАЗУМ',
      title: 'Фокус — навык, который тренируется',
      text: 'Внимание — дефицитный ресурс. Мы учим мозг держать глубину: убираем переключатели, вводим ритуалы входа и измеряем часы реальной работы, а не занятости.',
      list: ['2–3 часа глубокой работы ежедневно', 'Дневник решений: что и почему', 'Еженедельный обзор и чистка задач'],
      stat: '+41%', statLabel: 'к продуктивности за 90 дней', core: '02',
      tags: ['ФОКУС', 'ЯСНОСТЬ', 'ВНИМАНИЕ']
    },
    will: {
      kicker: 'ОПОРА 03 · ДИСЦИПЛИНА',
      title: 'Воля — это протокол, а не характер',
      text: 'Мы не ждём прилива мотивации. Есть правила на случай плохого дня, минимальное действие для сохранения серии и протокол возврата после срыва.',
      list: ['Якорное действие при любом раскладе', 'Протокол срыва без чувства вины', 'Микро-вызовы для тренировки воли'],
      stat: '87%', statLabel: 'доходят до 90-го дня', core: '03',
      tags: ['РЕЖИМ', 'СЕРИЯ', 'ВЫЗОВ']
    },
    env: {
      kicker: 'ОПОРА 04 · СРЕДА',
      title: 'Среда сильнее мотивации',
      text: 'Окружение задаёт норму. Мы перестраиваем пространство, чистим цифровой шум и подключаем людей, рядом с которыми расти — обычное дело.',
      list: ['Аудит окружения и цифрового шума', 'Закрытое сообщество участников', 'Наставник и регулярная обратная связь'],
      stat: '×2,4', statLabel: 'вероятность дойти до цели', core: '04',
      tags: ['КРУГ', 'СВЯЗИ', 'СРЕДА']
    }
  };

  const tabs = $$('.pillar-tab');
  const pKicker = $('#pillarKicker');
  const pTitle = $('#pillarTitle');
  const pText = $('#pillarText');
  const pList = $('#pillarList');
  const pStat = $('#pillarStat');
  const pStatLabel = $('#pillarStatLabel');
  const pContent = $('#pillarContent');
  const hudCore = $('#hudCore');
  const hudTags = [$('#hudTagA'), $('#hudTagB'), $('#hudTagC')];

  function renderPillar(key) {
    const d = PILLARS[key];
    if (!d) return;
    if (pContent) {
      pContent.style.animation = 'none';
      void pContent.offsetWidth; // reflow
      pContent.style.animation = '';
    }
    if (pKicker) pKicker.textContent = d.kicker;
    if (pTitle) pTitle.textContent = d.title;
    if (pText) pText.textContent = d.text;
    if (pList) pList.innerHTML = d.list.map((li) => `<li>${li}</li>`).join('');
    if (pStat) pStat.textContent = d.stat;
    if (pStatLabel) pStatLabel.textContent = d.statLabel;
    if (hudCore) hudCore.textContent = d.core;
    hudTags.forEach((t, i) => { if (t) t.textContent = d.tags[i] || ''; });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderPillar(tab.dataset.pillar);
    });
    tab.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(tab);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        next.focus(); next.click();
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus(); prev.click();
      }
    });
  });

  /* ---------- Квиз ---------- */
  const quizCard = $('.quiz__card');
  const steps = $$('.quiz__step');
  const resultBox = $('.quiz__result');
  const quizBar = $('#quizBar');
  const answers = [];
  let step = 0;

  function showStep(i) {
    steps.forEach((s, idx) => s.classList.toggle('is-active', idx === i));
    if (resultBox) resultBox.classList.remove('is-active');
    if (quizBar) quizBar.style.width = ((i + 1) / (steps.length + 1)) * 100 + '%';
    step = i;
  }

  function finishQuiz() {
    steps.forEach((s) => s.classList.remove('is-active'));
    if (quizBar) quizBar.style.width = '100%';
    const total = answers.reduce((a, b) => a + b, 0);
    const max = 15;
    const pct = Math.round((total / max) * 100);

    const ring = $('#quizRing');
    if (ring) {
      ring.style.strokeDasharray = RING_LEN;
      ring.style.strokeDashoffset = RING_LEN;
      setTimeout(() => { ring.style.strokeDashoffset = RING_LEN - (RING_LEN * pct) / 100; }, 60);
    }
    const scoreEl = $('#quizScore');
    if (scoreEl) {
      let cur = 0;
      const t = setInterval(() => {
        cur += 1;
        if (cur >= total) { cur = total; clearInterval(t); }
        scoreEl.textContent = cur;
      }, 45);
    }

    const level = $('#quizLevel');
    const title = $('#quizTitle');
    const text = $('#quizText');

    let data;
    if (total <= 7) {
      data = {
        level: 'УРОВЕНЬ: ФУНДАМЕНТ',
        title: 'Ты в точке, где система даст максимальный рывок',
        text: 'Ресурс и фокус пока держатся на силе воли, а не на структуре. Начинать надо не с новых целей, а с восстановления энергии и трёх базовых привычек. Программа «Фундамент» рассчитана ровно на этот случай.'
      };
    } else if (total <= 11) {
      data = {
        level: 'УРОВЕНЬ: СИСТЕМА В СБОРКЕ',
        title: 'Основа есть — не хватает устойчивости',
        text: 'Ты уже что-то делаешь регулярно, но прогресс идёт рывками. Главный рычаг — убрать утечки внимания и закрепить ежедневный цикл, чтобы результат перестал зависеть от настроения.'
      };
    } else {
      data = {
        level: 'УРОВЕНЬ: ВЫСОКАЯ МОЩНОСТЬ',
        title: 'Ты готов к нагрузке, а не к азам',
        text: 'База в порядке: тело, фокус и режим работают. Тебе нужен объём и сложность — фаза «Нагрузка» и проект с дедлайном. Осторожно с перегрузом: следи за восстановлением.'
      };
    }
    if (level) level.textContent = data.level;
    if (title) title.textContent = data.title;
    if (text) text.textContent = data.text;
    if (resultBox) resultBox.classList.add('is-active');
    if (quizCard) quizCard.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  }

  if (steps.length) {
    steps.forEach((s, idx) => {
      $$('.opt', s).forEach((opt) => {
        opt.addEventListener('click', () => {
          answers[idx] = Number(opt.dataset.score || 0);
          if (idx + 1 < steps.length) showStep(idx + 1);
          else finishQuiz();
        });
      });
    });
    showStep(0);

    const restart = $('#quizRestart');
    if (restart) {
      restart.addEventListener('click', () => {
        answers.length = 0;
        if (resultBox) resultBox.classList.remove('is-active');
        showStep(0);
      });
    }
  }

  // Якоря на квиз
  $$('[data-quiz-jump]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      setMenu(false);
      const target = $('#diagnostic');
      if (!target) return;
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      const firstStep = $('.quiz__step.is-active');
      if (firstStep) setTimeout(() => firstStep.querySelector('.opt')?.focus({ preventScroll: true }), 700);
    });
  });

  /* ---------- Тарифы: переключатель ---------- */
  const billingBtns = $$('.billing__btn');
  const priceVals = $$('.plan__val');
  const perLabels = $$('[data-per]');

  function fmt(n) { return n.toLocaleString('ru-RU'); }

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.billing;
      billingBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      priceVals.forEach((v) => {
        const val = Number(v.dataset[mode] || 0);
        v.style.opacity = '0';
        setTimeout(() => {
          v.textContent = val === 0 ? '0' : fmt(val);
          v.style.opacity = '1';
        }, 140);
      });
      perLabels.forEach((p) => {
        p.textContent = mode === 'year' ? 'в месяц · при оплате года' : 'в месяц';
      });
    });
  });

  /* ---------- FAQ: закрываем остальные ---------- */
  const faqItems = $$('.faq__item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) faqItems.forEach((i) => { if (i !== item) i.open = false; });
    });
  });

  /* ---------- Форма ---------- */
  const form = $('#signupForm');
  const hint = $('#formHint');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#email');
      const valid = input && /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/.test(input.value.trim());
      if (!valid) {
        form.classList.add('is-error');
        if (hint) { hint.textContent = 'Похоже, в адресе опечатка. Проверь и попробуй снова.'; hint.classList.remove('is-ok'); }
        setTimeout(() => form.classList.remove('is-error'), 700);
        input && input.focus();
        return;
      }
      if (hint) {
        hint.textContent = 'Готово. Первое письмо с планом старта уже летит на ' + input.value.trim();
        hint.classList.add('is-ok');
      }
      toast('Добро пожаловать в APEX. Твой первый шаг принят.');
      form.reset();
    });
  }

  /* ---------- Тарифы: кнопки ---------- */
  $$('[data-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toast(`Тариф «${btn.dataset.plan}» выбран. Следующий шаг — диагностика.`);
      const target = $('#diagnostic');
      if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- Toast ---------- */
  let toastTimer;
  const toastEl = $('#toast');
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3800);
  }
  window.apexToast = toast;

  /* ---------- Плавный скролл для всех внутренних ссылок ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (!id || id === '#' || a.hasAttribute('data-quiz-jump')) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    setMenu(false);
    const top = el.getBoundingClientRect().top + window.scrollY - 74;
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Параллакс сетки в hero ---------- */
  const heroGrid = $('.hero__grid');
  const heroImg = $('.hero__img');
  if (heroGrid && !reduceMotion) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      heroGrid.style.transform = `translateY(${y * 0.12}px)`;
      if (heroImg) heroImg.style.translate = `0 ${y * 0.06}px`;
    }, { passive: true });
  }

  /* ---------- Стартовый рендер ---------- */
  onScroll();
  setTimeout(() => { if (ringBar) renderDash(); }, 700);
})();
