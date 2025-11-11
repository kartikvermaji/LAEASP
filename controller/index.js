// controller/index.js
const express = require('express');
const bodyParser = require('body-parser');
const { verifyPayload } = require('./auth');
const { decidePlacement } = require('./optimizer');

const app = express();
app.use(bodyParser.json());

let REPORTS = []; // in-memory for prototype

app.post('/report', (req, res) => {
  const { payload, signature } = req.body || {};
  if (!payload || !signature) return res.status(400).json({ error: 'missing payload/signature' });

  // Verify HMAC
  const ok = verifyPayload(JSON.stringify(payload), signature);
  if (!ok) return res.status(403).json({ error: 'auth failed' });

  // payload expected to be an object already; if string parse
  const report = (typeof payload === 'string') ? JSON.parse(payload) : payload;

  // freshness check (optional)
  const now = Date.now()/1000;
  if (report.ts && Math.abs(now - report.ts) > 60) {
    // allow but you can reject or mark stale
    console.log('stale report ignored', report.client_id);
  }

  REPORTS.push(report);
  if (REPORTS.length % 10 === 0) {
    const plan = decidePlacement(REPORTS);
    console.log('=== Optimizer plan ===\n', plan);
    // TODO: send plan to migrator / enact changes
  }

  res.json({ status: 'accepted' });
});

app.get('/reports', (req, res) => res.json({ count: REPORTS.length, sample: REPORTS.slice(-5) }));

const port = process.env.PORT || 9000;
app.listen(port, ()=>console.log(`controller listening on ${port}`));
