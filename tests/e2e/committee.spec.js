import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

// Every test also fails on a script error, a console error or a request that leaves the page's own address.
test.beforeEach(async ({ page }) => {
  page.trouble = [];
  page.on("pageerror", (e) => page.trouble.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") page.trouble.push(m.text()); });
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1:4173|blob:|data:)/.test(r.url())) page.trouble.push(`left the page: ${r.url()}`); });
});
test.afterEach(async ({ page }) => { expect(page.trouble).toEqual([]); });

const stop = (page, v) => page.locator(`#line [data-v="${v}"]`).click();
const saved = async (page, click) => { const [d] = await Promise.all([page.waitForEvent("download"), click()]); return { name: d.suggestedFilename(), path: await d.path(), body: await readFile(await d.path()) }; };
const file = (x, name) => ({ name: name || x.name, mimeType: "application/octet-stream", buffer: x.body });
async function sample(page, lang = "en") {
  await page.goto(`/index.html?lang=${lang}`);
  await page.locator("#sample:enabled").click();
  await expect(page.locator("#role-list li")).toHaveCount(36);
}
const ROLES = "Role;Family;Level;Profile;Women;Men\nPacker;Site;L1;Packs goods;9;1\nDriver;Site;L1;Drives a van;1;9\nBuyer;Office;L3;Buys materials;3;3\n";
async function own(page) {
  await page.goto("/index.html?lang=en");
  await page.locator("#load:enabled").setInputFiles({ name: "roles.csv", mimeType: "text/csv", buffer: Buffer.from(ROLES) });
  await expect(page.locator("#role-list li")).toHaveCount(3);
  await page.locator("#go").click();
  for (const name of ["Ada", "Bo"]) {
    await page.locator("[data-add]").click();
    const last = page.locator(".person").last();
    await last.locator('[data-f="name"]').fill(name);
  }
  await page.locator("[data-go]").click();
  await expect(page.locator(".card-row")).toHaveCount(2);
}
// scores the open sheet: the same level everywhere unless a role and criterion say otherwise
async function score(page, level, other = {}) {
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 14; i++) {
      const box = page.locator(`fieldset.crit[data-i="${i}"]`);
      await box.locator(`input[value="${other[`${r}.${i}`] ?? level}"]`).click();
      await expect(box).toHaveCount(0);
    }
    if (r < 2) await page.locator("#sheet-end [data-role]").click();
  }
}

test("a committee goes from the sample's differences to the signed minutes", async ({ page }) => {
  await sample(page);
  await stop(page, "differences");
  await expect(page.locator(".answer")).toHaveText("97 points to discuss out of 504: 15 could change a grade.");
  await expect(page.locator("#v-differences .s-kpi .v").nth(1)).toHaveText("99.9%"); // not 100%: two points are further apart
  await stop(page, "result");
  await expect(page.locator(".gate")).toBeVisible();
  await expect(page.locator("svg.ladder")).toHaveCount(0);
  await page.locator('.gate [data-to="meeting"]').click();
  await page.locator("[data-together]").click();
  // whatever is left, parked points included: the level the majority gave, with a reason
  for (let k = 0; k < 40; k++) {
    if (await page.locator("#nav-meeting").isHidden()) break;
    const role = page.locator(".agenda ol button.is-left, .agenda ol button.is-wait").first();
    await role.click();
    while (await page.locator(".point:not(.is-done)").count()) {
      const p = page.locator(".point:not(.is-done)").first(), at = await p.getAttribute("data-p"), box = page.locator(`article[data-p="${at}"]`);
      if (await box.locator("[data-undo]").count() && !(await box.locator(".levels").count())) await box.locator("[data-undo]").click();
      if (await box.locator('[data-f="reason"]').count() === 0) await box.locator(".levels input").first().check();
      await box.locator('[data-f="reason"]').fill("The profile says so.");
      await expect(box).toHaveClass(/is-done/);
    }
  }
  await stop(page, "result");
  await expect(page.locator("svg.ladder .stop")).toHaveCount(36);
  await expect(page.locator("#v-result .answer")).toContainText("36 roles in");
  await stop(page, "documents");
  await expect(page.locator("#v-documents .warn")).toHaveCount(0);
  await page.locator("#d-date").fill("2027-01-14");
  for (const b of await page.locator(".doc button.is-primary").all()) {
    const d = await saved(page, () => b.click());
    if (/\.(docx|xlsx)$/.test(d.name)) expect(d.body.subarray(0, 2).toString()).toBe("PK");
    else expect(d.body.toString().trim().split("\n")).toHaveLength(37);
  }
});

test("sheets travel as files and as Excel, and only the differences reach the meeting", async ({ page, context }) => {
  test.slow(); // two members score every criterion by hand
  await own(page);
  const ada = await saved(page, () => page.locator('.card-row[data-m="M1"] [data-send]').click());
  expect(ada.body.toString()).not.toMatch(/women|"men"|Bo"/);
  const boBlank = await saved(page, () => page.locator('.card-row[data-m="M2"] [data-xl]').click());
  expect(boBlank.name).toBe("bo.xlsx");

  // Ada opens her sheet on another computer
  const hers = await context.newPage();
  await hers.goto("/index.html?lang=en");
  await expect(hers.locator("#add")).toBeEnabled();
  await hers.locator("#work-file").setInputFiles(file(ada));
  await expect(hers.locator("h1:visible")).toContainText("Ada");
  await expect(hers.locator(".line")).toBeHidden();
  await score(hers, 2);
  const back = await saved(hers, () => hers.locator("[data-down]").click());
  await hers.close();

  await page.locator("#sheets-in").setInputFiles(file(back));
  await expect(page.locator('.card-row[data-m="M1"]')).toContainText("complete");
  // Bo is scored on the chair's computer, one level away on one point of one role
  await page.locator('.card-row[data-m="M2"] [data-here]').click();
  await score(page, 2, { "0.0": 3 });
  await page.locator("[data-back]").click();
  const boFull = await saved(page, () => page.locator('.card-row[data-m="M2"] [data-xl]').click());
  page.on("dialog", (d) => d.accept());
  await page.locator('.card-row[data-m="M2"] [data-reset]').click();
  await expect(page.locator("#nav-sheets")).toHaveText("1/2");
  await page.locator("#sheets-in").setInputFiles(file(boFull));
  await expect(page.locator("#nav-sheets")).toHaveText("2/2");
  await stop(page, "differences");
  await expect(page.locator(".answer")).toContainText("out of 42");
  await expect(page.locator(".grid button.sq:not(.is-same)")).toHaveCount(1);
  await stop(page, "meeting");
  await expect(page.locator(".point")).toHaveCount(1);
  await expect(page.locator("#v-meeting")).not.toContainText(/\bAda\b|\bBo\b/);
  // a level without a reason is not a decision
  await page.locator(".point .levels input").first().check();
  await expect(page.locator("#nav-meeting")).toHaveText("1");
  await page.locator('.point [data-f="reason"]').fill("Learned on the job.");
  await expect(page.locator("#nav-meeting")).toBeHidden();
});

test("a sheet from another evaluation, a broken file and wrong levels are refused in words", async ({ page }) => {
  await own(page);
  const other = await saved(page, () => page.locator('.card-row[data-m="M1"] [data-send]').click());
  const x = { ...JSON.parse(other.body), round: "000000000000" };
  const csv = `Role,${["1.1", "1.2", "1.3", "1.4", "1.5", "2.1", "2.2", "2.3", "2.4", "3.1", "3.2", "3.3", "4.1", "4.2"].join(",")}\nPacker,99,${Array(13).fill(1).join(",")}\nNobody,${Array(14).fill(1).join(",")}\n`;
  await page.locator("#sheets-in").setInputFiles([{ name: "a.jlsheet", mimeType: "", buffer: Buffer.from(JSON.stringify(x)) }, { name: "b.jlsheet", mimeType: "", buffer: Buffer.from("{") }, { name: "c.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }]);
  await expect(page.locator("#sheet-news .warn")).toHaveCount(4);
  await page.locator("#who-0").selectOption("M2");
  await page.locator('[data-take="0"]').click();
  await expect(page.locator('.card-row[data-m="M2"]')).toContainText("0 of 3");
});

test("the working file is unreadable without its password and comes back whole", async ({ page }) => {
  await sample(page);
  await page.locator("#save").click();
  await page.locator("#password").fill("a long password");
  await page.locator("#password-2").fill("a long password");
  const f = await saved(page, () => page.locator("#dialog-ok").click());
  expect(f.body.toString()).not.toContain("Ferri");
  await page.goto("/index.html?lang=en");
  await expect(page.locator("#add")).toBeEnabled();
  await page.locator("#work-file").setInputFiles(file(f));
  await page.locator("#password").fill("another password");
  await page.locator("#dialog-ok").click();
  await expect(page.locator("#dialog-error")).toBeVisible();
  await page.locator("#password").fill("a long password");
  await page.locator("#dialog-ok").click();
  await expect(page.locator("#nav-meeting")).toHaveText("39");
});

for (const [name, viewport] of [["phone", { width: 360, height: 740 }], ["computer", { width: 1280, height: 800 }]]) {
  test(`no stop is wider than a ${name}'s screen, in both languages`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const lang of ["en", "it"]) {
      await sample(page, lang);
      for (const v of ["roles", "committee", "sheets", "differences", "meeting", "result", "documents"]) {
        await stop(page, v);
        if (v === "result") await page.locator("[data-peek]").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${lang} ${v}`).toBeLessThanOrEqual(0);
        await expect(page.locator("main")).not.toContainText(/undefined|NaN|\[object|\{\w+\}/);
      }
    }
  });
}

test("opened once, the page works without a connection; the single-role tool is still there", async ({ page, context }) => {
  await sample(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open("job-committee")).keys()).length)).toBeGreaterThan(28);
  await context.setOffline(true);
  await page.reload();
  await page.locator("#sample:enabled").click();
  await expect(page.locator("#role-list li")).toHaveCount(36);
  await context.setOffline(false);
  await page.goto("/one/index.html");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("undefined");
});
