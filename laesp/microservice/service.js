// microservice/service.js
const express = require('express');
const app = express();
app.use(express.json());

app.get('/ping', (req, res) => {
  res.json({ status: 'ok' });
});
 
app.post('/work', (req, res) => {
  const work_units = Number(req.body.work_units) || 1;
  // simulate processing time (10ms per unit)
  const t = 10 * work_units;
  const start = Date.now();
  while (Date.now() - start < t) { /* busy-wait to simulate CPU */ }
  const cpu_used = work_units * (0.8 + Math.random() * 0.4);
  res.json({ processed: true, work_units, cpu_used });
});

const port = process.env.PORT || 8000;
app.listen(port, () => console.log(`microservice listening on ${port}`));
