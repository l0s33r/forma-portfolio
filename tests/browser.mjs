import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
const port = 8770,
  base = "http://127.0.0.1:" + port;
const proc = spawn(
  "python",
  [
    "-m",
    "http.server",
    String(port),
    "--bind",
    "127.0.0.1",
    "--directory",
    "docs",
  ],
  { stdio: "inherit" },
);
let browser;
await mkdir("test-results", { recursive: true });
try {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  browser = await chromium.launch({ headless: true });
  for (const viewport of [
    { width: 1366, height: 900 },
    { width: 390, height: 844 },
    { width: 768, height: 900 },
  ]) {
    const context = await browser.newContext({
      viewport,
      reducedMotion: "reduce",
    });
    const page = await context.newPage(),
      errors = [],
      external = [],
      writes = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("request", (r) => {
      if (!r.url().startsWith(base + "/")) external.push(r.url());
      if (r.method() !== "GET") writes.push(r.method());
    });
    await page.goto(base + "/booking.html");
    await page
      .getByRole("heading", { name: "The appointment sandbox" })
      .waitFor();
    assert.equal(await page.locator("#active-count").textContent(), "0");
    await page.screenshot({
      path: "test-results/start-" + viewport.width + ".png",
      fullPage: true,
    });
    await page.locator("#slots [data-start='600']").click();
    assert.match(
      await page.locator("#selection-text").textContent(),
      /10:00–11:00/,
    );
    await page.getByRole("button", { name: "Client B", exact: true }).click();
    await page.locator("#slots [data-start='600']").click();
    await page.getByRole("button", { name: "Client A", exact: true }).click();
    await page.getByRole("button", { name: "Hold demo slot" }).click();
    assert.equal(await page.locator("#active-count").textContent(), "1");
    assert.match(
      await page.locator('[data-client="A"] .status-badge').textContent(),
      /HELD/,
    );
    await page.getByRole("button", { name: "Client B", exact: true }).click();
    assert.match(await page.locator("#view-revision").textContent(), /STALE/);
    await page.getByRole("button", { name: "Hold demo slot" }).click();
    assert.match(await page.locator("#feedback").textContent(), /Rejected/);
    assert.match(
      await page.locator('[data-client="B"] .status-badge').textContent(),
      /CONFLICT/,
    );
    assert.equal(await page.locator("#active-count").textContent(), "1");
    await page.screenshot({
      path: "test-results/conflict-" + viewport.width + ".png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "Refresh calendar" }).click();
    assert.equal(
      await page.locator("#slots [data-start='600']").isDisabled(),
      true,
    );
    await page
      .locator('[data-client="A"]')
      .getByRole("button", { name: "Confirm mock appointment" })
      .click();
    assert.match(
      await page.locator('[data-client="A"] .status-badge').textContent(),
      /CONFIRMED/,
    );
    await page
      .locator('[data-client="A"]')
      .getByRole("button", { name: "Cancel", exact: true })
      .click();
    assert.equal(await page.locator("#active-count").textContent(), "0");
    await page.getByRole("button", { name: "Refresh calendar" }).click();
    assert.equal(
      await page.locator("#slots [data-start='600']").isEnabled(),
      true,
    );
    await page.locator("#slots [data-start='600']").click();
    await page.getByRole("button", { name: "Hold demo slot" }).click();
    await page.getByRole("button", { name: "Advance 15 min" }).click();
    assert.equal(await page.locator("#active-count").textContent(), "0");
    assert.match(
      await page.locator('[data-client="B"] .status-badge').textContent(),
      /EXPIRED/,
    );
    await page.getByRole("button", { name: "Reset sandbox" }).click();
    await page.locator("#duration-80").click();
    assert.equal(
      await page.locator("#slots [data-start='600']").isDisabled(),
      true,
    );
    await page.locator("#slots [data-start='540']").click();
    await page.getByRole("button", { name: "Hold demo slot" }).click();
    await page
      .getByRole("button", { name: "Run a double-booking scenario" })
      .click();
    assert.match(await page.locator("#feedback").textContent(), /rejected/);
    assert.equal(await page.locator("#active-count").textContent(), "1");
    const separate = await browser.newContext();
    const p2 = await separate.newPage();
    await p2.goto(base + "/booking.html");
    assert.equal(await p2.locator("#active-count").textContent(), "0");
    await separate.close();
    assert.deepEqual(
      await page.evaluate(() => [localStorage.length, sessionStorage.length]),
      [0, 0],
    );
    await page.reload();
    assert.equal(await page.locator("#active-count").textContent(), "0");
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      ),
      false,
    );
    assert.equal(await page.locator("input,textarea,form").count(), 0);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    assert.deepEqual(writes, []);
    // Gallery routes and controls
    await page.goto(base);
    assert.equal(await page.locator("article").count(), 15);
    await page.locator(".save").first().click();
    await page.locator("#likes").click();
    assert.equal(await page.locator("article:visible").count(), 1);
    await page.locator("#likes").click();
    const links = await page
      .locator("article a")
      .evaluateAll((els) => els.map((el) => el.href));
    assert.equal(new Set(links).size, 15);
    for (const link of links) {
      await page.goto(link);
      await page.locator("#config").waitFor();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      assert.equal(await page.locator("img").count(), 3);
      assert.equal(await page.locator(".feature").count(), 1);
      if (viewport.width <= 820) {
        await page.locator(".toggle").click();
        await page.locator(".bar nav a").nth(1).click();
        assert.equal(
          await page.locator(".toggle").getAttribute("aria-expanded"),
          "false",
        );
      }
      assert.equal(await page.locator("main h1").count(), 1);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        link,
      );
      await page.locator(".offers button").nth(1).click();
      assert.equal(
        await page
          .locator('[data-key="choice"]')
          .nth(1)
          .getAttribute("aria-pressed"),
        "true",
      );
      await page.locator('[data-key="extra"]').nth(1).click();
      const add = page.locator(".add");
      if (await add.count()) {
        await add.click();
        await add.click();
        await page.locator("[data-delete]").first().click();
        assert.equal(await page.locator("[data-delete]").count(), 1);
      }
      assert.ok(await page.locator(".confirm").isDisabled());
      await page.locator("[type=checkbox]").check();
      await page.locator(".confirm").click();
      assert.match(await page.locator("[role=status]").innerText(), /₽/);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        link,
      );
      await page.locator("[role=status] button").click();
      await page.locator("summary").first().click();
      assert.ok(await page.locator("details p").first().isVisible());
      assert.equal(await page.locator("[data-doc]").count(), 4);
      for (const btn of await page.locator("[data-doc]").all()) {
        await btn.click();
        assert.equal(
          await page.locator("#docTitle").textContent(),
          await btn.textContent(),
        );
        await page.keyboard.press("Escape");
      }
      console.log("Landing passed", link, viewport.width);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    assert.deepEqual(writes, []);
    console.log("Gallery passed", viewport);
    await context.close();
    console.log("Browser passed", viewport);
  }
} finally {
  await browser?.close();
  proc.kill();
}
