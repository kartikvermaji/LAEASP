// controller/optimizer.js
// Placeholder optimizer: aggregates latency per service and makes naive decision
function decidePlacement(reports) {
  // reports: array of parsed payload objects
  const byService = {};
  for (const r of reports) {
    const sid = r.service_id || 'svc';
    if (!byService[sid]) byService[sid] = [];
    byService[sid].push(r.latency_ms || 0);
  }
  const plan = {};
  for (const [sid, arr] of Object.entries(byService)) {
    const avg = arr.reduce((a,b)=>a+b,0)/arr.length;
    // naive: if avg > 200 choose 'edge_b' else 'edge_a'
    plan[sid] = avg > 200 ? 'edge_b' : 'edge_a';
  }
  return plan;
}

module.exports = { decidePlacement };
