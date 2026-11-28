# HANDOFF — APEX//EVOLUTION

Дата: 2026-11-28 · Ветка сессии: `arena/9b51294e-apex-evolution` · Основная ветка: `main`

---

## 1. Что сделано

| Задача | Статус |
|---|---|
| Доступ к репозиторию `APEX-EVOLUTION` | ✅ есть (`admin: true`, push в `main` работает) |
| Приложение в репозитории (`evolution/index.html`) | ✅ запушено |
| README обновлён | ✅ |
| GitHub Pages | ⏳ **нужен один клик в UI** — у токена нет права `pages` |
| GOD-EYE / PR #5 | ✅ не тронуто (только чтение метаданных репозитория) |

Важно: файла `evolution/index.html` из предыдущего чата в песочнице не было,
поэтому приложение **собрано заново по описанию задачи** (все 10 экранов и функции).

---

## 2. Ссылки

- Репозиторий: https://github.com/anime-void-app/APEX-EVOLUTION
- Приложение в репо: https://github.com/anime-void-app/APEX-EVOLUTION/blob/main/evolution/index.html
- Прямое открытие файла (если Pages включён): `https://anime-void-app.github.io/APEX-EVOLUTION/evolution/`
- Прежний лендинг: `/landing.html`

---

## 3. Что внутри `evolution/index.html`

Один файл (~118 КБ), без зависимостей, всё состояние в `localStorage` (ключ `apex_evolution_v1`).

1. **База** — уровень, серия, кольцо прогресса дня, фокус под цель.
2. **Цели** — 8 направлений, до 4 одновременно → программа, недельный объём, фокус.
3. **Тело** — ИМТ (кольцо + категория), BMR/TDEE по Миффлину — Сан Жеору, калории под цель
   (снижение / рекомпозиция / поддержание / набор), БЖУ, белок, вода, реалистичный срок.
4. **Тренировки** — генератор: зал / дом / улица × новичок-средний-продвинутый × 2–5 дней;
   сплиты Push/Pull/Legs, Upper/Lower, Full Body; схемы подходов/повторов/отдыха; «Пересобрать».
5. **Питание** — нормы из калькулятора, день питания по приёмам, вариант без мяса, правило тарелки.
6. **Сон** — окно сна по времени подъёма и 90-минутным циклам, хронотип, конструктор дня
   (рабочий / свободный) с таймлайном.
7. **Внешность** — 5 чек-листов (кожа, волосы, тело, осанка, стиль), индекс в %, уход утро/вечер, капсула.
8. **Интеллект** — 3 тренажёра: реакция (мс + оценка), память (6 пар, счёт ходов),
   математика (60 сек, клавиатура + физическая), история результатов.
9. **90 дней** — 4 фазы с диапазонами, полоса из 90 дней, текущий день, следующий шаг.
10. **Трекер** — 6 привычек/день, XP и уровни (100 XP = уровень), серия (день = 4+ привычки),
    30-дневная полоса, награды, сброс прогресса через модалку.

Проверено: jsdom-тесты всех вкладок и интеракций — 0 ошибок в консоли; респонсив 360–1440 px;
`prefers-reduced-motion`.

---

## 4. Что осталось сделать (1 действие)

GitHub Pages нельзя включить с токеном этой сессии (`403 Resource not accessible by integration`,
у App нет права `pages`). Включи любым из способов:

**Вариант A (быстрый, без Actions)**
1. Settings → Pages
2. Source: **Deploy from a branch** → Branch: `main`, папка **`/ (root)`** → Save
3. Через 1–2 минуты: `https://anime-void-app.github.io/APEX-EVOLUTION/`
   (корневой `index.html` — редирект на `evolution/`, поэтому всё сработает как есть)

**Вариант B (через workflow, уже в репо)**
1. Settings → Pages
2. Source: **GitHub Actions**
3. Actions → «Deploy APEX//EVOLUTION to GitHub Pages» → Run workflow

> Workflow `.github/workflows/pages.yml` уже определяет, включён ли Pages, и пока не включён —
> завершается успешно с предупреждением, а не красным крестом.

---

## 5. Структура репозитория сейчас

```
index.html                  # редирект → evolution/ (для Pages из /root)
landing.html                # прежний лендинг (сохранён)
assets/css|js|img           # ассеты лендинга
evolution/index.html        # ★ приложение APEX//EVOLUTION
.github/workflows/pages.yml # деплой на Pages
README.md                   # описание проекта и разделов
HANDOFF-APEX.md             # этот файл
.gitignore
```

---

## 6. Коммиты

```
d9aa9da ci: skip Pages deploy with a clear warning while Pages is not enabled
b6f8dd4 chore(pages): root redirect to evolution/, keep landing at /landing.html
d40bd00 feat(evolution): APEX//EVOLUTION app + GitHub Pages deploy
c9128a7 Initial commit
```

---

## 7. Если нужен прежний файл из старого чата

Если у тебя на руках оригинальный `evolution/index.html` — просто замени файл и запушь:

```bash
cd APEX-EVOLUTION
cp /путь/к/index.html evolution/index.html
git add evolution/index.html
git commit -m "feat(evolution): replace with original build"
git push origin main
```

Всё остальное (Pages-редирект, workflow, README) останется рабочим.
