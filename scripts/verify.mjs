import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const preview = process.env.PREVIEW_URL ?? "http://127.0.0.1:4173";
const desktopFile = `file://${resolve("dist/command-centre-desktop.html")}`;
const outDir = resolve("/tmp/cc-verify");
mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const targets = [
  { name: "web", url: preview },
  { name: "file", url: desktopFile },
];

function attachLogs(page, bucket) {
  page.on("console", (msg) => {
    if (msg.type() === "error") bucket.console.push(msg.text());
  });
  page.on("pageerror", (error) => bucket.page.push(String(error)));
}

async function overflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      overflow: doc.scrollWidth > doc.clientWidth + 1,
    };
  });
}

async function runFlow(page, label) {
  await page.getByRole("heading", { name: "Command Centre" }).waitFor();
  await page.waitForFunction(() => {
    const input = document.querySelector('[aria-label="Workspace title"]');
    return input instanceof HTMLInputElement && input.value.includes("Launch Studio");
  });

  for (const view of ["board", "calendar", "table", "deck"]) {
    await page.getByTestId(`view-${view}`).click();
    await page.waitForTimeout(120);
  }

  await page.keyboard.press("Control+K");
  await page.getByRole("dialog", { name: "Command palette" }).waitFor();
  await page.keyboard.press("Escape");

  await page.getByTestId("add-task").click();
  await page.getByRole("dialog", { name: "Task inspector" }).waitFor();
  await page.getByLabel("Title", { exact: true }).fill("Playwright verification task");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByText("Playwright verification task").first().waitFor();

  await page.getByTestId("view-deck").click();
  const complete = page.getByRole("button", { name: /Complete Playwright verification task/ });
  if (await complete.count()) {
    await complete.click();
  } else {
    await page.getByTestId("view-table").click();
    const row = page.locator("tr", { hasText: "Playwright verification task" });
    await row.locator("select").first().selectOption("done");
  }

  const downloadJson = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export JSON/ }).click();
  const jsonFile = await downloadJson;
  const jsonPath = resolve(outDir, `${label}-export.json`);
  await jsonFile.saveAs(jsonPath);

  await page.getByRole("button", { name: "Start Blank" }).click();
  const chooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: /Import JSON/ }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(jsonPath);
  await page.getByText("Playwright verification task").first().waitFor();

  await page.getByTestId("download-desktop").click();
  await page.getByRole("dialog", { name: "Download desktop app" }).waitFor();
  const desktopDownload = page.waitForEvent("download");
  await page.getByTestId("download-clean").click();
  await desktopDownload;
  await page.keyboard.press("Escape");
}

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--allow-file-access-from-files"],
});

const failures = [];

for (const target of targets) {
  for (const viewport of viewports) {
    const label = `${target.name}-${viewport.name}`;
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      acceptDownloads: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const logs = { console: [], page: [] };
    attachLogs(page, logs);
    try {
      await page.goto(target.url, { waitUntil: "domcontentloaded" });
      await runFlow(page, label);
      const size = await overflow(page);
      await page.screenshot({ path: resolve(outDir, `${label}.png`), fullPage: true });
      if (logs.console.length || logs.page.length || size.overflow) {
        failures.push({ label, logs, size });
      } else {
        console.log(`PASS ${label}`);
      }
    } catch (error) {
      await page.screenshot({ path: resolve(outDir, `${label}-fail.png`), fullPage: true }).catch(() => {});
      failures.push({ label, error: String(error), logs });
    }
    await context.close();
  }
}

await browser.close();

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exit(1);
}

console.log("All verification flows passed.");
