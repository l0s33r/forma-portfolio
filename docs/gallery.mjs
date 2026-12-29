import { art } from "./art.mjs";
const categories = ["Все", "Еда", "Авто", "Досуг", "Услуги", "Магазины"];
const items = [
  [
    "brew",
    "Бодро!",
    "Кофейня",
    1,
    "ff572e 341616 ffeaaf",
    "Кофе с собой",
    "Эспрессо|Капучино|Флэт уайт",
    [150, 220, 260],
    "В корзину",
  ],
  [
    "drive",
    "VELOCE",
    "Автосалон",
    2,
    "182124 eaece9 f14c31",
    "Выберите свою модель",
    "GT 240|S 310|R 500",
    [3200000, 4750000, 6500000],
    "На тест-драйв",
  ],
  [
    "tire",
    "ПИТСТОП",
    "Шиномонтаж",
    2,
    "ffda27 171717 ff572e",
    "Расчёт за 4 колеса",
    "R15|R17|R19|R21",
    [2200, 3000, 3800, 4900],
    "Записаться",
  ],
  [
    "play",
    "BYTE/01",
    "Компьютерный клуб",
    3,
    "241649 c9fc50 8545ff",
    "Займи своё место",
    "Стандарт|Pro|VIP",
    [110, 160, 220],
    "Занять ПК",
  ],
  [
    "flora",
    "Лепесток",
    "Цветочная лавка",
    5,
    "ffd4e4 7b123b ff648d",
    "Соберите букет",
    "Пионы|Розы|Тюльпаны",
    [490, 220, 150],
    "Добавить букет",
  ],
  [
    "light",
    "FRAME",
    "Фотостудия",
    4,
    "efefeb 121212 e2ff37",
    "Забронировать зал",
    "Циклорама|Лофт|Дневной свет",
    [1800, 2200, 2600],
    "Выбрать зал",
  ],
  [
    "mount",
    "Высота",
    "Горные туры",
    3,
    "c7e4ff 10372d 669e68",
    "В горы на выходные",
    "Алтай|Кавказ|Урал",
    [24000, 21000, 15000],
    "Выбрать маршрут",
  ],
  [
    "pizza",
    "TONDO",
    "Пиццерия",
    1,
    "ad2017 ffe7c6 ffac28",
    "Пицца из печи",
    "Пепперони|Маргарита|Четыре сыра",
    [630, 490, 740],
    "В заказ",
  ],
  [
    "fit",
    "РЫВОК",
    "Фитнес-клуб",
    3,
    "c4fa34 181818 ffffff",
    "Свой ритм тренировок",
    "Утро|Полный день|Безлимит + СПА",
    [1900, 2800, 4200],
    "Выбрать карту",
  ],
  [
    "home",
    "Берег",
    "Жилой квартал",
    4,
    "163c38 f4e4c7 af886f",
    "Квартиры у реки",
    "Студия · 29 м²|Евродвушка · 46 м²|Семейная · 72 м²",
    [5800000, 8100000, 12400000],
    "Запланировать просмотр",
  ],
  [
    "vinyl",
    "SIDE B",
    "Магазин винила",
    5,
    "ff894e 181818 d4b5ff",
    "Полка недели",
    "Soft Rain / Jazz|Orbit / House|Echo / Dub",
    [3200, 4100, 2800],
    "В коллекцию",
  ],
  [
    "clay",
    "Глина",
    "Мастерская керамики",
    3,
    "f4e5cf 983c24 efac47",
    "Слепите вручную",
    "Чашка|Ваза|Тарелка",
    [2100, 3100, 2500],
    "Занять места",
  ],
  [
    "pets",
    "Лапки",
    "Груминг",
    4,
    "a6b5ff 342068 ffd678",
    "Уход за питомцем",
    "Купание|Стрижка|Полный уход",
    [900, 1400, 2000],
    "Выбрать уход",
  ],
  [
    "form",
    "Модуль",
    "Магазин дизайна",
    5,
    "243bf6 ffffff ff684c",
    "Свет для дома",
    "Торшер|Подвес|Бра",
    [18000, 12500, 8900],
    "В корзину",
  ],
  ["booking", "between.", "Онлайн-запись · EN", 4, "d6eadf 175444 e8b488"],
];
const main = document.querySelector("main");
const theme = (i) =>
  items[i][4]
    .split(" ")
    .map((v, j) => "--" + "bca"[j] + ":#" + v)
    .join(";");
const logo = '<a class="logo" href="./"><span>✳︎</span> форма</a>';
let category = 0,
  only = false;
const fav = new Set(JSON.parse(sessionStorage.getItem("likes") || "[]"));
function gallery() {
  main.innerHTML = `<header>${logo}<button id="likes" aria-pressed="${only}">♡ Избранное · ${fav.size}</button></header>
<section><h1>Каталог шаблонов<sup>15</sup></h1>
<p>Выберите сайт и попробуйте его в деле. Все заказы и записи — демонстрационные.</p>
<nav>${categories.map((c, i) => `<button aria-pressed="${category === i}">${c}</button>`).join("")}</nav>
<div class="grid">${items.map(([slug, name, title, group], i) => ((category && group !== category) || (only && !fav.has(i)) ? "" : `<article class="t${i}" style="${theme(i)}"><a href="${i === 14 ? "booking.html" : "#" + slug}"><div class="cover"><strong>${name}</strong>${art(i)}</div><h2>${title} <span class="arrow"></span></h2></a><button data-like="${i}" aria-label="В избранное — ${title}" aria-pressed="${fav.has(i)}">${fav.has(i) ? "♥" : "♡"}</button></article>`)).join("")}</div></section>`;
  main.querySelector("#likes").onclick = () => {
    only = !only;
    category = 0;
    gallery();
  };
  main.querySelectorAll("nav button").forEach(
    (el, i) =>
      (el.onclick = () => {
        category = i;
        gallery();
      }),
  );
  main.querySelectorAll("article button").forEach(
    (el) =>
      (el.onclick = () => {
        const i = +el.dataset.like;
        fav.has(i) ? fav.delete(i) : fav.add(i);
        sessionStorage.setItem("likes", JSON.stringify([...fav]));
        gallery();
      }),
  );
}
const money = (n) => Math.round(n).toLocaleString("ru") + " ₽";
function demo(i) {
  const [slug, name, title, , colors, heading, list, prices, cta] = items[i];
  document.title = name + " — " + title;
  const time = ["11:00", "13:30", "17:00"];
  const extras = [
    ["Молоко", ["Обычное", "Овсяное +50 ₽", "Без лактозы +30 ₽"], [0, 50, 30]],
    ["Тест-драйв завтра", time],
    ["Услуга", ["Замена комплекта", "С балансировкой +800 ₽"], [0, 800]],
    ["Часов", [1, 2, 3, 5]],
    ["Стеблей", [5, 9, 15, 25]],
    ["Аренда завтра", ["10–11", "13–15", "17–20"], [1, 2, 3]],
    ["Участников", [1, 2, 3, 4]],
    ["Размер", ["25 см", "30 см", "40 см"], [1, 1.3, 1.7]],
    ["Месяцев", [1, 3, 12]],
    ["Просмотр в субботу", time],
    ["Скорость", ["33 RPM", "45 RPM"]],
    ["Гостей в воскресенье", [1, 2, 3, 4]],
    ["Питомец", ["Кошка", "Маленькая собака", "Крупная собака"], [1, 1.2, 2]],
    ["Отделка", ["Хром", "Графит", "Медь +900 ₽"], [0, 0, 900]],
  ];
  const [label, opts, factors] = extras[i];
  const groups = [list.split("|"), opts];
  if (i === 3) groups.push(["01", "02", "03", "04", "05", "06", "07", "08"]);
  if (i === 2 || i === 12) groups.push(time);
  const state = [0, 0, 0],
    basket = [];
  main.innerHTML = `<header><a href="./">← Все шаблоны</a><small>ДЕМО · ${title}</small><a href="#${items[(i + 1) % 14][0]}">Далее →</a></header>
<div class="demo t${i}" style="${theme(i)}"><aside><strong>${name}</strong>${art(i)}</aside><section><h1>${heading}</h1>
${groups.map((group, g) => `<fieldset><legend>${[title, label, i === 3 ? "Схема зала · ПК" : "Завтра"][g]}</legend>${group.map((s, j) => `<button data-g="${g}" data-j="${j}" ${g === 2 && i === 3 && [1, 4].includes(j) ? "disabled" : ""}>${s}</button>`).join("")}</fieldset>`).join("")}
<div class="price"></div><button class="action">${cta} <span class="arrow"></span></button><div role="status"></div></section></div>`;
  const status = main.querySelector("[role=status]");
  const buttons = main.querySelectorAll("fieldset button");
  const cost = () => {
    let [x, y] = state,
      p = prices[x],
      f = factors?.[y] ?? opts[y];
    if ([0, 2, 13].includes(i)) return p + f;
    if ([1, 9, 10].includes(i)) return p;
    return Math.round(p * f * (i === 8 ? [1, 0.95, 0.8][y] : 1));
  };
  function update() {
    buttons.forEach((btn) =>
      btn.setAttribute("aria-pressed", state[btn.dataset.g] === +btn.dataset.j),
    );
    main.querySelector(".price").innerHTML =
      (i === 1 ? "Цена авто · " : i === 9 ? "Стоимость · " : "") +
      money(cost()) +
      ([
        "",
        [" · 240 л. с.", " · 310 л. с.", " · 500 л. с."][state[0]],
        "",
        "",
        "",
        "",
        [" · 18 км", " · 14 км", " · 9 км"][state[0]],
        "",
        ["", " · −5%", " · −20%"][state[1]],
        "",
        "",
      ][i] || "");
    if (i === 9) {
      const rate = +main.querySelector("input").value;
      main.querySelector("output").textContent =
        rate + "% · В кредит " + money(cost() * (1 - rate / 100));
    }
    const art = main.querySelector("svg");
    if (i === 10) art.style.animationDuration = state[1] ? "1.33s" : "1.82s";
    if (i === 1)
      art
        .querySelector("path")
        .setAttribute("fill", ["#fff4dc", "#aac5fc", "#ff9d29"][state[0]]);
    if (i === 4 || i === 7 || i === 13)
      main
        .querySelector("aside")
        .style.setProperty(
          "--a",
          {
            4: ["#ff648d", "#ed3535", "#ffaa24"],
            7: ["#ffac28", "#ffdc94", "#fff1be"],
            13: ["#cfdbe5", "#303039", "#d78957"],
          }[i][i === 13 ? state[1] : state[0]],
        );
    art.style.transform =
      "rotate(" +
      (state[0] - 1) * 6 +
      "deg) scale(" +
      (1 + state[1] * 0.03) +
      ")";
  }
  if (i === 9) {
    main
      .querySelector(".price")
      .insertAdjacentHTML(
        "beforebegin",
        '<label>Первый взнос <input type="range" min="10" max="90" step="5" value="30"></label><output></output>',
      );
    main.querySelector("input").oninput = update;
  }
  buttons.forEach(
    (btn) =>
      (btn.onclick = () => {
        state[btn.dataset.g] = +btn.dataset.j;
        update();
      }),
  );
  main.querySelector(".action").onclick = () => {
    const line = groups
      .map((g, j) => (j === 2 && i === 3 ? "ПК " : "") + g[state[j]])
      .join(" · ");
    if (![0, 4, 7, 10, 13].includes(i)) basket.length = 0;
    basket.push({ line, value: cost() });
    status.innerHTML =
      "<h3>Демо · " +
      (basket.length > 1
        ? "Итого " + money(basket.reduce((n, b) => n + b.value, 0))
        : "Ваш выбор") +
      "</h3>" +
      basket
        .map((b) => "<p>" + b.line + " — " + money(b.value) + "</p>")
        .join("") +
      "<button>Очистить</button>";
    status.querySelector("button").onclick = () => {
      basket.length = 0;
      status.innerHTML = "";
    };
    status.scrollIntoView({ block: "nearest" });
  };
  update();
}
function route() {
  const i = items.findIndex((d) => "#" + d[0] === location.hash);
  if (i >= 0 && i < 14) demo(i);
  else {
    document.title = "Форма — каталог шаблонов";
    gallery();
  }
  window.scrollTo(0, 0);
}
window.onhashchange = route;
route();
