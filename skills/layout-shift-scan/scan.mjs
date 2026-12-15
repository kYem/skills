#!/usr/bin/env node
// Usage: node scan.mjs <config.mjs> <label> [--flows] [--only a,b] [--viewports desktop,mobile,tallD,tallM] [--out dir]
// Run from the app's package directory so Playwright resolves from its node_modules (or set PLAYWRIGHT_FROM to a package.json).
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    flows: { type: "boolean", default: false },
    only: { type: "string" },
    viewports: { type: "string", default: "desktop,mobile" },
    out: { type: "string", default: "layout-shift" },
  },
});
const [configPath, label = "before"] = positionals;
if (!configPath) {
  console.error("usage: node scan.mjs <config.mjs> <label> [--flows] [--only a,b] [--viewports desktop,mobile] [--out dir]");
  process.exit(1);
}
const flowsMode = opts.flows;
const only = opts.only?.split(",");
const viewports = opts.viewports.split(",");
const outDir = resolve(opts.out);

const config = (await import(pathToFileURL(resolve(configPath)).href)).default;
const requireFrom = createRequire(process.env.PLAYWRIGHT_FROM ?? resolve("package.json"));
const { chromium } = (() => {
  try {
    return requireFrom("@playwright/test");
  } catch {
    return requireFrom("playwright");
  }
})();

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  tallD: { viewport: { width: 1440, height: 3000 } },
  tallM: { viewport: { width: 390, height: 3000 }, isMobile: true, hasTouch: true },
};
const network = {
  latency: config.network?.latency ?? 400,
  downloadThroughput: ((config.network?.downMbps ?? 4) * 1024 * 1024) / 8,
  uploadThroughput: ((config.network?.upMbps ?? 1) * 1024 * 1024) / 8,
};

function observer() {
  window.__shifts = [];
  window.__mark = "load";
  const describe = (n) => {
    if (!n || n.nodeType !== 1) {
      return n?.nodeName ?? "?";
    }
    let s = n.tagName.toLowerCase();
    if (n.id) {
      s += `#${n.id}`;
    }
    const cls = (n.getAttribute("class") ?? "").split(/\s+/).slice(0, 4).join(".");
    if (cls) {
      s += `.${cls}`;
    }
    const text = (n.textContent ?? "").trim().slice(0, 50);
    return text ? `${s} "${text}"` : s;
  };
  const rect = (r) => [r.x, r.y, r.width, r.height].map(Math.round);
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      window.__shifts.push({
        mark: window.__mark,
        t: Math.round(e.startTime),
        value: +e.value.toFixed(4),
        hadRecentInput: e.hadRecentInput,
        sources: (e.sources ?? []).map((s) => ({ node: describe(s.node), from: rect(s.previousRect), to: rect(s.currentRect) })),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
}

async function settle(page, ms) {
  await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(ms);
}

const targets = flowsMode
  ? Object.entries(config.flows ?? {}).map(([name, flow]) => ({ name, path: flow.path, steps: flow.steps }))
  : Object.entries(config.pages ?? {}).map(([name, path]) => ({ name, path, steps: [] }));

const browser = await chromium.launch();
const results = {};
const videoDir = `${outDir}/video/${flowsMode ? "flows-" : ""}${label}`;
mkdirSync(videoDir, { recursive: true });

for (const { name, path, steps } of targets) {
  if (only && !only.includes(name)) {
    continue;
  }
  for (const vp of viewports) {
    const context = await browser.newContext({
      ...VIEWPORTS[vp],
      baseURL: config.baseURL,
      storageState: config.storageState,
      recordVideo: { dir: videoDir, size: VIEWPORTS[vp].viewport },
    });
    for (const script of config.initScripts ?? []) {
      await context.addInitScript(script);
    }
    await context.addInitScript(observer);
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => {
      if (m.type() === "error" || /hydrat/i.test(m.text())) {
        errors.push(`${m.type()}: ${m.text().slice(0, 300)}`);
      }
    });
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`));
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, ...network });

    const started = Date.now();
    await page.goto(path, { waitUntil: "load", timeout: 180_000 }).catch((e) => errors.push(`goto: ${e.message}`));
    await settle(page, 2500);
    for (const [step, run] of steps) {
      await page.evaluate((m) => {
        window.__mark = m;
      }, step);
      await run(page).catch((e) => errors.push(`${step}: ${e.message.split("\n")[0]}`));
      await settle(page, 1500);
    }

    const all = await page.evaluate(() => window.__shifts).catch(() => []);
    const shifts = flowsMode ? all.filter((s) => s.mark !== "load") : all;
    const cls = shifts.filter((s) => !s.hadRecentInput).reduce((sum, s) => sum + s.value, 0);
    results[`${name}@${vp}`] = { path, finalPath: new URL(page.url()).pathname, ms: Date.now() - started, cls: +cls.toFixed(4), shifts, errors };
    console.log(`${name}@${vp} CLS=${cls.toFixed(4)} shifts=${shifts.length} ${Date.now() - started}ms ${new URL(page.url()).pathname}`);
    for (const e of errors) {
      console.log(`   ERR ${e}`);
    }
    const video = page.video();
    await context.close();
    renameSync(await video.path(), `${videoDir}/${name}-${vp}.webm`);
  }
}

const file = `${outDir}/${flowsMode ? "flows" : "shifts"}-${label}${only ? `-${only.join("_")}` : ""}.json`;
writeFileSync(file, JSON.stringify(results, null, 1));
console.log(file);
await browser.close();
