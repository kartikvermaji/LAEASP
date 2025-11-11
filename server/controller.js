// server/controller.js
const express = require("express");
const crypto = require("crypto");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 9000;
const SHARED_KEY = process.env.SHARED_KEY || "supersecretkey123";

function verifySignature(payload, signature) {
  const expected = crypto
    .createHmac("sha256", SHARED_KEY)
    .update(JSON.stringify(payload))
    .digest("hex");
  return expected === signature;
}

// Temporary in-memory DB of reports
let reports = [];

app.post("/report", (req, res) => {
  const { payload, signature } = req.body;
  if (!payload || !signature)
    return res.status(400).json({ error: "invalid" });

  if (!verifySignature(payload, signature)) {
    console.log("❌ bad signature from", payload.client_id);
    return res.status(403).json({ error: "unauthorized" });
  }

  reports.push(payload);

  // Simple running averages
  const avgLatency =
    reports.reduce((a, r) => a + r.latency_ms, 0) / reports.length;
  const avgEnergy =
    reports.reduce((a, r) => a + r.stall_count, 0) / reports.length;

  console.log(
    `✅ Received from ${payload.client_id} | latency=${payload.latency_ms}ms | avg=${avgLatency.toFixed(
      1
    )} | energy=${avgEnergy.toFixed(2)}`
  );

  res.json({ status: "accepted", avgLatency, avgEnergy });
});
app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`🚀 Controller listening on port ${PORT}`);
});
