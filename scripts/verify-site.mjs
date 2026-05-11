import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const baseUrl = process.env.SUPERCYCLE_SITE_URL ?? process.argv[2] ?? "http://localhost:3001";
const outputDir = path.resolve(".verification");
const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const pages = [
  {
    name: "home-desktop",
    path: "/",
    viewport: { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false },
    expectedText: ["SuperCycle", "Current Stage Curve", "Deployment pending"],
  },
  {
    name: "home-mobile",
    path: "/",
    viewport: { width: 390, height: 900, deviceScaleFactor: 2, mobile: true },
    expectedText: ["SuperCycle", "Current Stage Curve", "Buy SC"],
  },
  {
    name: "whitepaper-desktop",
    path: "/whitepaper",
    viewport: { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false },
    expectedText: ["SuperCycle Whitepaper", "Fixed-Supply Canonical v4 Curve", "Canonical Route"],
  },
];

function findChrome() {
  const found = chromeCandidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error("Chrome or Edge executable was not found. Set CHROME_PATH to run browser verification.");
  }
  return found;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
  });
}

function fetchJson(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const request = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: `${parsed.pathname}${parsed.search}`,
        method: options.method ?? "GET",
      },
      (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => {
        body += chunk;
      });
      response.on("end", () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`GET ${url} returned ${response.statusCode}: ${body}`));
          return;
        }
        try {
          resolve(JSON.parse(body));
        } catch (error) {
          reject(new Error(`GET ${url} did not return JSON: ${body}`, { cause: error }));
        }
      });
    });
    request.on("error", reject);
    request.end();
  });
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const request = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port,
        path: `${parsed.pathname}${parsed.search}`,
        method: "GET",
      },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => resolve(body));
      },
    );
    request.on("error", reject);
    request.end();
  });
}

async function waitForDevTools(port) {
  const deadline = Date.now() + 10_000;
  let lastError;
  while (Date.now() < deadline) {
    try {
      return await fetchJson(`http://127.0.0.1:${port}/json/version`);
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  throw lastError ?? new Error("Chrome DevTools endpoint did not become ready.");
}

async function openTarget(port, url) {
  const target = await fetchJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {
    method: "PUT",
  });
  if (!target.webSocketDebuggerUrl) {
    throw new Error(`Chrome did not return a page WebSocket URL for ${url}.`);
  }
  return target;
}

function createCdpClient(webSocketUrl) {
  const ws = new WebSocket(webSocketUrl);
  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();

  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) {
        reject(new Error(`${message.error.message}: ${message.error.data ?? ""}`));
      } else {
        resolve(message.result ?? {});
      }
      return;
    }
    const callbacks = listeners.get(message.method) ?? [];
    for (const callback of callbacks) callback(message.params ?? {});
  });

  return {
    ready: new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    }),
    on(method, callback) {
      const callbacks = listeners.get(method) ?? [];
      callbacks.push(callback);
      listeners.set(method, callbacks);
    },
    send(method, params = {}) {
      const id = nextId;
      nextId += 1;
      ws.send(JSON.stringify({ id, method, params }));
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
      });
    },
    close() {
      ws.close();
    },
  };
}

async function verifyPage(port, page) {
  const url = new URL(page.path, baseUrl).toString();
  const target = await openTarget(port, url);
  const cdp = createCdpClient(target.webSocketDebuggerUrl);
  await cdp.ready;

  const errors = [];
  cdp.on("Runtime.consoleAPICalled", (params) => {
    if (params.type === "error") {
      const text = params.args?.map((arg) => arg.value ?? arg.description ?? "").join(" ");
      errors.push(`console.error: ${text}`);
    }
  });
  cdp.on("Runtime.exceptionThrown", (params) => {
    errors.push(`exception: ${params.exceptionDetails?.text ?? "Runtime exception"}`);
  });
  cdp.on("Log.entryAdded", (params) => {
    if (params.entry?.level === "error") {
      errors.push(`log error: ${params.entry.text}`);
    }
  });

  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");
  await cdp.send("Log.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", page.viewport);
  await cdp.send("Page.navigate", { url });
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, 5_000);
    cdp.on("Page.loadEventFired", () => {
      clearTimeout(timer);
      setTimeout(resolve, 500);
    });
  });

  const textResult = await cdp.send("Runtime.evaluate", {
    expression: "document.body.innerText",
    returnByValue: true,
  });
  const bodyText = textResult.result?.value ?? "";
  const normalizedBodyText = bodyText.toLowerCase();
  for (const expected of page.expectedText) {
    if (!normalizedBodyText.includes(expected.toLowerCase())) {
      errors.push(`missing text: ${expected}`);
    }
  }

  const overlayResult = await cdp.send("Runtime.evaluate", {
    expression:
      "Boolean(document.querySelector('[data-nextjs-dialog], .nextjs-toast-errors-parent, .vite-error-overlay, #webpack-dev-server-client-overlay'))",
    returnByValue: true,
  });
  if (overlayResult.result?.value) {
    errors.push("framework error overlay detected");
  }

  const overflowResult = await cdp.send("Runtime.evaluate", {
    expression:
      "Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth",
    returnByValue: true,
  });
  if ((overflowResult.result?.value ?? 0) > 2) {
    errors.push(`horizontal overflow: ${overflowResult.result.value}px`);
  }

  const screenshot = await cdp.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });
  const screenshotPath = path.join(outputDir, `${page.name}.png`);
  fs.writeFileSync(screenshotPath, Buffer.from(screenshot.data, "base64"));

  cdp.close();
  await fetchText(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => null);

  return { page: page.name, url, screenshotPath, errors };
}

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });
  const chrome = findChrome();
  const port = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "supercycle-chrome-"));
  const chromeProcess = spawn(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "about:blank",
  ]);

  let stderr = "";
  chromeProcess.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  try {
    await waitForDevTools(port);
    const results = [];
    for (const page of pages) {
      results.push(await verifyPage(port, page));
    }
    const failures = results.flatMap((result) => result.errors.map((error) => `${result.page}: ${error}`));
    console.log(JSON.stringify(results, null, 2));
    if (failures.length > 0) {
      throw new Error(`Site verification failed:\n${failures.join("\n")}`);
    }
  } finally {
    chromeProcess.kill();
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 1_000);
      chromeProcess.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
    });
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch (error) {
      console.warn(`Warning: could not remove Chrome temp profile ${userDataDir}: ${error.message}`);
    }
  }

  if (stderr.includes("DevTools listening")) {
    return;
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
