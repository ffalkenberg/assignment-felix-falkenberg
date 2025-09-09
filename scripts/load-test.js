import http from 'k6/http';
import { check } from 'k6';

// Load test: 5 users for 15 seconds
export let options = { vus: 5, duration: '15s' };

const hosts = ['http://foo.localhost', 'http://bar.localhost'];

// Test function - randomly hit endpoints
export default function () {
  const res = http.get(hosts[Math.floor(Math.random() * hosts.length)]);
  check(res, { 'status 200': (r) => r.status === 200 });
}

// Generate markdown summary for PR
export function handleSummary(data) {
  const m = data.metrics;
  const failed = m.http_req_failed?.values.rate || 0;
  const passed = failed === 0;

  const dur = m.http_req_duration.values;

  const summary = `
  ${passed ? '✅ **Load Test Passed**' : '❌ **Load Test Failed**'}

  | Metric       | Value |
  |--------------|-------|
  | Requests     | ${m.http_reqs.values.count} |
  | Req/s        | ${m.http_reqs.values.rate.toFixed(1)} |
  | Min duration | ${dur.min.toFixed(2)} ms |
  | p50 (median) | ${dur.med.toFixed(2)} ms |
  | Avg duration | ${dur.avg.toFixed(2)} ms |
  | p90 duration | ${dur['p(90)'].toFixed(2)} ms |
  | p95 duration | ${dur['p(95)'].toFixed(2)} ms |
  | Max duration | ${dur.max.toFixed(2)} ms |
  | Failures     | ${(failed * 100).toFixed(1)}% |
  `;

  if (!passed) process.exit(1);
  return { 'summary.txt': summary };
}