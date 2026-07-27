const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "qa-secret-that-is-long-enough-and-never-production";
process.env.ALLOWED_ORIGINS = "http://127.0.0.1:5175";
process.env.ADMIN_EMAIL = "qa-admin@example.com";
process.env.ADMIN_PASSWORD = "qa-admin-password-123";

const { createApp } = require("../server");
const seedContent = require("../services/seedService");
const Order = require("../models/Order");

const clientDir = path.resolve(__dirname, "../../client");
const viteEntry = path.join(clientDir, "node_modules/vite/bin/vite.js");
const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

const waitForHttp = async (url, attempts = 60) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Keep polling until the local dev server is ready.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
};

class CdpClient {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.nextId = 1;
    this.pending = new Map();
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !this.pending.has(message.id)) return;
      const { resolve, reject } = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    }
    return result.result.value;
  }

  close() { this.socket.close(); }
}

const run = async () => {
  const chromePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));
  if (!chromePath) throw new Error("Chrome/Edge executable not found; set CHROME_PATH");

  let mongo;
  let apiServer;
  let vite;
  let chrome;
  let cdp;
  try {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    await seedContent();
    apiServer = await new Promise((resolve) => {
      const server = createApp().listen(5055, "127.0.0.1", () => resolve(server));
    });

    vite = spawn(process.execPath, [viteEntry, "--host", "127.0.0.1", "--port", "5175"], {
      cwd: clientDir,
      env: { ...process.env, VITE_API_URL: "http://127.0.0.1:5055/api" },
      stdio: "ignore",
    });
    await waitForHttp("http://127.0.0.1:5175");

    const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cafe-chaliye-qa-"));
    chrome = spawn(chromePath, [
      "--headless=new",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=9223",
      "--remote-allow-origins=*",
      `--user-data-dir=${profile}`,
      "about:blank",
    ], { stdio: "ignore" });
    await waitForHttp("http://127.0.0.1:9223/json/version");

    const targetResponse = await fetch(
      `http://127.0.0.1:9223/json/new?${encodeURIComponent("http://127.0.0.1:5175")}`,
      { method: "PUT" },
    );
    const target = await targetResponse.json();
    cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.open();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    const retryEvaluate = async (expression) => {
      let lastError;
      for (let attempt = 0; attempt < 20; attempt += 1) {
        try { return await cdp.evaluate(expression); }
        catch (error) {
          lastError = error;
          if (!error.message.includes("Execution context was destroyed")) throw error;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      }
      throw lastError;
    };

    await retryEvaluate(`new Promise((resolve, reject) => {
      const deadline = Date.now() + 15000;
      const check = () => {
        const add = [...document.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Add');
        if (add) { add.click(); return resolve(true); }
        if (Date.now() > deadline) return reject(new Error('Menu Add button not found'));
        setTimeout(check, 100);
      };
      check();
    })`);
    await cdp.send("Page.navigate", { url: "http://127.0.0.1:5175/cart" });
    await new Promise((resolve) => setTimeout(resolve, 750));

    await retryEvaluate(`new Promise((resolve, reject) => {
      const deadline = Date.now() + 10000;
      const check = () => {
        const name = document.querySelector('input[placeholder="Full name"]');
        const phone = document.querySelector('input[placeholder="10-digit mobile number"]');
        if (name && phone) {
          const set = (element, value) => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, value);
            element.dispatchEvent(new Event('input', { bubbles: true }));
            element.dispatchEvent(new Event('change', { bubbles: true }));
          };
          set(name, 'Browser QA User');
          set(phone, '9876543210');
          return resolve(true);
        }
        if (Date.now() > deadline) return reject(new Error('Checkout form not found'));
        setTimeout(check, 100);
      };
      check();
    })`);
    await new Promise((resolve) => setTimeout(resolve, 500));
    await retryEvaluate(`([...document.querySelectorAll('button')].find((button) => button.textContent.trim() === 'pickup')).click()`);
    await new Promise((resolve) => setTimeout(resolve, 250));
    await retryEvaluate(`([...document.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Place order')).click()`);

    const confirmation = await retryEvaluate(`new Promise((resolve, reject) => {
      const deadline = Date.now() + 15000;
      const check = () => {
        if (document.body.textContent.includes('Your order is saved')) return resolve(document.body.textContent);
        if (Date.now() > deadline) return reject(new Error('Order confirmation not rendered: ' + document.body.innerText.slice(-1200)));
        setTimeout(check, 100);
      };
      check();
    })`);
    const saved = await Order.findOne({ customerName: "Browser QA User" }).lean();
    if (!confirmation.includes(String(saved._id))) throw new Error("UI reference does not match MongoDB order");
    if (saved.total !== saved.subtotal || saved.items.length !== 1) {
      throw new Error("Saved browser order has unexpected server totals");
    }

    console.log(JSON.stringify({
      status: "PASS",
      flow: "React UI -> HTTP API -> MongoDB",
      orderId: String(saved._id),
      total: saved.total,
      linePrice: saved.items[0].price,
    }));
  } finally {
    if (cdp) cdp.close();
    if (chrome) chrome.kill();
    if (vite) vite.kill();
    if (apiServer) await new Promise((resolve) => apiServer.close(resolve));
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  }
};

run().catch((error) => {
  console.error(`Browser QA failed: ${error.message}`);
  process.exitCode = 1;
});
