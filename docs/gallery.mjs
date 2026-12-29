import { feature } from "./features.mjs";
import { sites } from "./sites.mjs";
import { setupOrder } from "./order.mjs";
import { documents } from "./legal.mjs";
const main = document.querySelector("main");
const arrow =
  '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 17 17 3M4 3h13v13"/></svg>';
const heart =
  '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6"><path d="M12 21 3.5 12C-2 5 7 0 12 6 17 0 26 5 20.5 12Z"/></svg>';
const url = (s) => "?site=" + s.id;
const theme = (s) =>
  s.palette
    .split(" ")
    .map((c, j) => "--" + ["bg", "ink", "accent", "btn", "soft"][j] + ":#" + c)
    .join(";") +
  ";--display:" +
  s.font;
const img = (s, i) =>
  `<img src="images/${s.id}-${i}.webp" alt="${s.photos[i]}" width="408" height="408" ${i ? 'loading="lazy"' : ""}>`;

const hero = (s) => `<div class="hero">
<div class="copy"><small>${s.kind} &nbsp; / &nbsp; ${s.id === "booking" ? "Взрослым" : s.address.split(" · ")[0]}</small><h1>${s.title}</h1><p>${s.lead}</p><a href="#order" class="cta">${s.action} ${arrow}</a></div>
<div class="visual">${img(s, 0)}</div></div>`;
const bar = (s) =>
  `<div class="bar"><a href="#top" class="brand">${s.name}</a><nav><a href="#about">О нас</a><a href="#pricing">Цены</a><a href="#faq">Вопросы</a><a href="#contacts">Контакты</a></nav><a href="#order" class="barLink">${s.action} ${arrow}</a><button class="toggle" aria-expanded="false">Меню</button></div>`.replace(
    "О нас",
    s.id === "booking" ? "Обо мне" : "О нас",
  );

function miniature(s) {
  const template = document.createElement("template");
  template.innerHTML = bar(s) + hero(s);
  template.content.querySelector("button").remove();
  for (const element of template.content.querySelectorAll("a,h1")) {
    const span = document.createElement("span");
    span.className = element.tagName === "H1" ? "mockTitle" : element.className;
    span.append(...element.childNodes);
    element.replaceWith(span);
  }
  return template.innerHTML;
}
function portfolio() {
  const likes = new Set(JSON.parse(sessionStorage.getItem("likes") || "[]"));
  const groups = ["Все", ...new Set(sites.map((s) => s.group))];
  let category = "Все",
    only = false;
  main.className = "portfolio";
  main.innerHTML = `<header><a href="./" class="identity">форма<span>.</span></a><a class="profile" href="https://github.com/l0s33r" target="_blank" rel="noopener">Профиль автора ${arrow}</a></header>
 <div class="intro"><h1>Дизайн сайтов<sup>15</sup></h1><p>Коллекция интерактивных проектов. Откройте любой сайт, изучите услуги и попробуйте оформить заказ.</p></div>
 <div class="filters"><nav>${groups.map((g) => `<button>${g}</button>`).join("")}</nav><button id="likes">${heart} Избранное <span></span></button></div>
 <div class="grid">${sites
   .map(
     (
       s,
     ) => `<article><a href="${url(s)}"><div class="mini" aria-hidden="true"><div class="site ${s.layout} ${s.id}" style="${theme(s)}">${miniature(s)}</div></div>
 <h2>${s.name} ${arrow}</h2><p>${s.kind}</p></a><button class="save" aria-label="В избранное — ${s.name}">${heart}</button></article>`,
   )
   .join(
     "",
   )}</div><p id="empty" hidden>Здесь пока пусто. Нажмите на сердце рядом с понравившимся сайтом.</p>
 <footer>Форма · Все проекты демонстрационные. Фотографии созданы с помощью ИИ.</footer>`;
  const buttons = main.querySelectorAll(".filters nav button"),
    saved = main.querySelector("#likes");
  function update() {
    let count = 0;
    main.querySelectorAll("article").forEach((card, i) => {
      const liked = likes.has(sites[i].id);
      card.hidden =
        (only && !liked) || (category !== "Все" && category !== sites[i].group);
      if (!card.hidden) count++;
      card.querySelector("button").setAttribute("aria-pressed", liked);
    });
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", b.textContent === category),
    );
    saved.setAttribute("aria-pressed", only);
    saved.querySelector("span").textContent = likes.size;
    main.querySelector("#empty").hidden = !!count;
  }
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        category = b.textContent;
        only = false;
        update();
      }),
  );
  saved.onclick = () => {
    only = !only;
    category = "Все";
    update();
  };
  main.querySelectorAll(".save").forEach(
    (b, i) =>
      (b.onclick = () => {
        const id = sites[i].id;
        likes.has(id) ? likes.delete(id) : likes.add(id);
        sessionStorage.setItem("likes", JSON.stringify([...likes]));
        update();
      }),
  );
  update();
}
function landing(s) {
  const docs = documents(s);
  document.title = s.name + " — " + s.kind;
  document.body.style.background = "#" + s.palette.split(" ")[0];
  main.className = "site full " + s.layout + " " + s.id;
  main.style.cssText = theme(s);
  const offers = s.offers
    .map(
      ([name, p, details], i) =>
        `<article><small>0${i + 1}</small><h3>${name}</h3><p>${details}</p><button data-pick="${i}">${p ? p.toLocaleString("ru") + " ₽" : "Бесплатно"} ${arrow}</button></article>`,
    )
    .join("");
  const about = `<section id="about"><div class="story"><small>${s.kind} / ${s.name}</small><h2>${s.about}</h2><p>${s.story}</p><a href="#order">${s.action} ${arrow}</a></div><figure>${img(s, 1)}${img(s, 2)}</figure></section>`;
  const pricing = `<section id="pricing"><small>${s.unit || "Цены в рублях"}</small><h2>${s.menu}</h2><div class="offers">${offers}</div></section>`;
  main.innerHTML = `<div class="ribbon" id="top"><a href="./">← Все сайты</a><span>Демо · ${s.kind}</span><a href="${url(sites[(sites.indexOf(s) + 1) % sites.length])}">Следующий →</a></div>
 <header>${bar(s)}</header>${hero(s)}
 ${s.id === "booking" ? feature(s) + about + pricing : s.cart || s.layout === "edge" ? pricing + about + feature(s) : about + pricing + feature(s)}
 <section id="steps"><h2>${s.cart ? "Как сделать заказ" : s.id === "mount" ? "До старта" : s.id === "booking" ? "Как проходит запись" : "Как это работает"}</h2><ol>${s.steps.map((t) => "<li>" + t + "</li>").join("")}</ol></section>
 <section id="order"><div><small>${s.name} / Демо</small><h2>${s.action}</h2><p>Попробуйте весь процесс. Данные остаются в этой вкладке, оплата и отправка заявки отключены.</p></div><div id="config"></div></section>
 <section id="faq"><h2>Частые вопросы</h2><div>${[...s.faq, ["Как изменить свой выбор?", "Поменяйте параметры в форме и повторите расчёт. После перезагрузки страницы все позиции и выбранное время сбросятся."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
 <footer id="contacts"><small>Контакты</small><h2>${s.name}</h2><div class="contacts"><div>${s.address}<br>${s.hours}</div><div>Почта для примера<br>hello@${s.id}.example</div><a href="#top">Наверх ↑</a></div>
 <div class="legal">${docs.map(([name], i) => `<button data-doc="${i}">${name}</button>`).join("")}</div>
 <p>Демонстрационная страница. Все сведения и цены вымышлены. Изображения созданы с помощью ИИ. Публичной офертой не является.</p></footer>
 <dialog aria-labelledby="docTitle"><form method="dialog"><button aria-label="Закрыть">×</button></form><div></div></dialog>`;
  const dialog = main.querySelector("dialog");
  function openDoc(i) {
    const [name, ...content] = docs[i];
    dialog.querySelector("div").innerHTML =
      `<small>${s.name} / Образец документа</small><h2 id="docTitle">${name}</h2>${content.map(([heading, body]) => `<h3>${heading}</h3><p>${body}</p>`).join("")}<p>Демонстрационный текст. Для запуска реального сайта нужны реквизиты, проверка юристом и описание фактического процесса работы.</p><button class="print">Распечатать / PDF</button>`;
    dialog.querySelector(".print").onclick = () => window.print();
    const paper = document.createElement("article");
    paper.id = "paper";
    paper.innerHTML = dialog.querySelector("div").innerHTML;
    paper.querySelector("button").remove();
    paper.querySelector("h2").removeAttribute("id");
    document.body.append(paper);
    dialog.onclose = () => paper.remove();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  main
    .querySelectorAll("[data-doc]")
    .forEach((b) => (b.onclick = () => openDoc(+b.dataset.doc)));
  const toggle = main.querySelector(".toggle");
  main.querySelector(".bar").onclick = (e) =>
    toggle.setAttribute(
      "aria-expanded",
      e.target === toggle && toggle.getAttribute("aria-expanded") !== "true",
    );
  setupOrder(s, main, openDoc);
  if (location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
const query = new URLSearchParams(location.search).get("site");
const current = sites.find((s) => s.id === (query || location.hash.slice(1)));
if (current) {
  if (!query) history.replaceState(null, "", url(current));
  landing(current);
} else portfolio();
