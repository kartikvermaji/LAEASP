// client/sendReport.js
const crypto = require("crypto");
const fetchFn =
  globalThis.fetch || ((...args) => import("node-fetch").then(({ default: f }) => f(...args)));

const CONTROLLER = process.env.CONTROLLER || "http://localhost:9000/report";
const SHARED_KEY = process.env.SHARED_KEY || "supersecretkey123";

function signPayload(payloadObj) {
  const pstr = JSON.stringify(payloadObj);
  return crypto.createHmac("sha256", SHARED_KEY).update(pstr).digest("hex");
}

async function sendReport(clientId = "c1", serviceId = "svc1") {
  const payload = {
    client_id: clientId,
    service_id: serviceId,
    latency_ms: Math.floor(Math.random() * 400) + 20,
    stall_count: Math.floor(Math.random() * 3),
    ts: Math.floor(Date.now() / 1000),
    nonce: Math.floor(Math.random() * 1e9),
  };

  const signature = signPayload(payload);
  const body = { payload, signature };

  try {
    const r = await fetchFn(CONTROLLER, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });

    const j = await r.json();
    console.log("✅ Sent", payload.client_id, "->", j);
  } catch (e) {
    console.error("❌ err", e.message);
  }
}

// 🔁 send 30 reports spaced by 300ms
(async () => {
  for (let i = 0; i < 30; i++) {
    await sendReport("client" + (i % 5), "svc1");
    await new Promise((r) => setTimeout(r, 300));
  }
})();
