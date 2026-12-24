// The roles taken from the staff list another HR tool kept on this device: titles, levels and counts, no person.
import { test, expect } from "@playwright/test";

const STAFF = (role) => `id,name,department,${role},level,gender,exit_date\n1,Ada R.,Sales,Agent,L1,F,\n2,Bo S.,Sales,Agent,L1,M,\n3,Cy T.,Sales,Agent,L1,F,\n4,Di U.,Sales,Agent,L2,M,\n5,Ed V.,HR,Advisor,L1,F,2020-01-31\n`;
const PASSWORD = "a long password";
test.beforeEach(async ({ page }) => {
  page.trouble = [];
  page.on("pageerror", (e) => page.trouble.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") page.trouble.push(m.text()); });
});
test.afterEach(async ({ page }) => { expect(page.trouble).toEqual([]); });

async function kept(page, text) {
  await page.goto("/index.html?lang=en");
  await page.evaluate(async ([csv, password]) => {
    const { FIELDS, columns, keep } = await import("./shelf/shelf.js"), { parseCsv } = await import("./design/table.js");
    const table = parseCsv(csv, FIELDS), mapping = Object.fromEntries(columns(table).filter((c) => c.key).map((c) => [c.key, c.header]));
    await keep({ name: "staff.csv", company: "Prova Srl", table, mapping, answers: { snapshot: "2026-12-01" }, headers: columns(table, mapping).filter((c) => c.keep).map((c) => c.header) }, password);
  }, [text, PASSWORD]);
  await page.reload();
  await page.locator("#shelf[data-state=kept] [data-shelf=use]").click();
  await page.locator("#shelf-pass").fill(PASSWORD);
  await page.locator("#shelf-ok").click();
}

test("one role for each title and level, with who holds it counted", async ({ page }) => {
  await kept(page, STAFF("job title"));
  await expect(page.locator("#role-list li")).toHaveCount(2);
  await expect(page.locator("#message")).toContainText("2 roles taken from the staff list");
  await expect(page.locator("#company")).toHaveValue("Prova Srl");
  await page.locator("#role-list [data-edit]").first().click();
  await expect(page.locator("#f-title")).toHaveValue("Agent");
  await expect(page.locator("#f-women")).toHaveValue("2");
  await expect(page.locator("#f-men")).toHaveValue("1");
  await expect(page.locator("main")).not.toContainText("Ada");
});

test("a staff list without job titles says so and changes nothing", async ({ page }) => {
  await kept(page, STAFF("shoe size"));
  await expect(page.locator("#message")).toContainText("no column with the job title");
  await expect(page.locator("#role-list li")).toHaveCount(0);
});
