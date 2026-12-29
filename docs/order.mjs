const rub = (n) => Math.round(n).toLocaleString("ru") + " ₽";
export function setupOrder(s, main, openDoc) {
  const box = main.querySelector("#config");
  let choice = 0,
    extra = 0,
    slot = 0,
    seat = 0,
    down = 30;
  const cart = [];
  const times = ["10:00", "13:00", "16:00"];
  const rooms = [
    ["01", "02", "03", "04"],
    ["05", "06"],
    ["07", "08"],
  ];
  const isClub = s.id === "play";
  const field = (label, items, key, selected) =>
    `<fieldset><legend>${label}</legend>${items.map((name, i) => `<button data-key="${key}" data-value="${i}" aria-pressed="${selected === i}" ${key === "seat" && name === "02" ? "disabled" : ""}>${name}</button>`).join("")}</fieldset>`;
  function draw(focused) {
    const [name, price] = s.offers[choice];
    const total = Math.round(
      price * (s.multiply ? s.options[extra] : (s.factor?.[extra] ?? 1)) +
        (s.plus?.[extra] || 0),
    );
    const info = [name, s.extra + ": " + s.options[extra]];
    if (s.slots) info.push("Завтра " + times[slot]);
    if (isClub) info.push("ПК " + rooms[choice][seat]);
    const subtotal = cart.reduce((sum, row) => sum + row.total, 0);
    box.innerHTML =
      field(
        s.menu,
        s.offers.map((a) => a[0]),
        "choice",
        choice,
      ) +
      field(
        s.extra,
        s.options.map((v, j) => v + (s.plus?.[j] ? " +" + rub(s.plus[j]) : "")),
        "extra",
        extra,
      ) +
      (s.slots ? field("Свободно завтра", times, "slot", slot) : "") +
      (isClub
        ? field("Номер ПК · ближайший час", rooms[choice], "seat", seat)
        : "") +
      (s.id === "home"
        ? '<label>Первый взнос<input aria-label="Первый взнос" type="range" min="10" max="90" step="5" value="' +
          down +
          '"><output></output></label>'
        : "") +
      `<div class="amount">${s.id === "drive" ? "Автомобиль · " : s.id === "home" ? "Квартира · " : ""}${rub(total)}</div>
 ${s.id === "drive" ? "<p>Тест-драйв бесплатно</p>" : ""}
 ${s.cart ? '<button class="add cta">Добавить в заказ +</button>' : ""}
 <div class="basket">${cart.map((row, i) => `<div>${row.info} · ${rub(row.total)} <button data-delete="${i}" aria-label="Убрать позицию">×</button></div>`).join("")}${cart.length ? "<b>Итого " + rub(subtotal) + "</b>" : ""}</div>
 ${!s.cart || cart.length ? '<label class="check"><input type="checkbox"> Я понимаю, что это демо</label><button class="terms">Условия использования</button><button class="confirm cta" disabled>Подтвердить выбор</button>' : ""}
 <div role="status" tabindex="-1"></div>`;
    const slider = box.querySelector("[type=range]");
    if (slider) {
      slider.oninput = () => {
        down = +slider.value;
        box.querySelector("output").textContent =
          down +
          "% · " +
          rub((total * down) / 100) +
          " · Остаток " +
          rub((total * (100 - down)) / 100);
      };
      slider.oninput();
    }
    box.querySelectorAll("[data-key]").forEach(
      (b) =>
        (b.onclick = () => {
          const key = b.dataset.key,
            n = +b.dataset.value;
          if (key === "choice") {
            choice = n;
            seat = 0;
          }
          if (key === "extra") extra = n;
          if (key === "slot") slot = n;
          if (key === "seat") seat = n;
          draw('[data-key="' + key + '"][data-value="' + n + '"]');
        }),
    );
    if (s.cart)
      box.querySelector(".add").onclick = () => {
        cart.push({ info: info.join(" · "), total });
        draw(".add");
        box.querySelector(".basket").scrollIntoView({ block: "nearest" });
      };
    box.querySelectorAll("[data-delete]").forEach(
      (b) =>
        (b.onclick = () => {
          cart.splice(+b.dataset.delete, 1);
          draw(".add");
        }),
    );
    const confirm = box.querySelector(".confirm");
    if (confirm) {
      const check = box.querySelector("[type=checkbox]");
      check.onchange = () => (confirm.disabled = !check.checked);
      box.querySelector(".terms").onclick = () => openDoc(0);
      confirm.onclick = () => {
        const status = box.querySelector("[role=status]");
        status.innerHTML =
          "<h3>Пробная заявка готова</h3><p>" +
          (s.cart ? cart.map((r) => r.info).join("<br>") : info.join(" · ")) +
          "</p><b>" +
          rub(s.cart ? subtotal : total) +
          "</b><p>Заявка никуда не отправлена.</p><button>Начать заново</button>";
        status.querySelector("button").onclick = () => {
          cart.length = 0;
          choice = extra = slot = seat = 0;
          down = 30;
          draw();
          location.hash = "order";
          box.scrollIntoView({ block: "start" });
        };
        status.focus();
      };
    }
    if (focused) box.querySelector(focused)?.focus({ preventScroll: true });
  }
  main.querySelectorAll("[data-pick]").forEach(
    (b) =>
      (b.onclick = () => {
        choice = +b.dataset.pick;
        seat = 0;
        draw();
        location.hash = "order";
        main.querySelector("#order").scrollIntoView();
      }),
  );
  draw();
}
