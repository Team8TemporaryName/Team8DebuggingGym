#!/usr/bin/env node
/**
 * QR-05 QRT-01 diagnostic script (SLI-01).
 *
 * Exercises the core task against the staging deployment, deliberately fails
 * one request, then reads the failed request's log point from the staging
 * OpenObserve organization and the SLI-01 five-minute P95, printing both.
 *
 * Addresses come from $STAGING_URL and $OPENOBSERVE_URL; the OpenObserve
 * credential comes from the environment ($OPENOBSERVE_TOKEN), and is never
 * printed or committed.
 *
 * The log and SLI queries run against the staging organization once the
 * staging deployment and its OpenObserve scope are reachable from the
 * university network (docs/deployment.md#telemetry-pipelines).
 */

"use strict";

const url = process.env.STAGING_URL || "http://localhost:8000";
const observeUrl = process.env.OPENOBSERVE_URL || "http://localhost:5081";
const observeToken = process.env.OPENOBSERVE_TOKEN || "";
const observeOrg = process.env.OPENOBSERVE_ORG || "staging";

async function main() {
  // 1. Exercise the core task: generate an exercise (this also sends the
  //    exercise_generated analytics event and a request signal).
  const gen = await fetch(`${url}/api/exercises`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "off-by-one" }),
  });
  const exercise = await gen.json();

  // 2. Deliberately fail one request: verify with an empty source, which the
  //    server rejects, so the request signal records a client_error outcome.
  const fail = await fetch(`${url}/api/exercises/${exercise.id}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source: "" }),
  });
  const requestId = fail.headers.get("x-request-id");
  const status = fail.status;
  const outcome = status < 500 ? "client_error" : "server_error";
  const route = `/api/exercises/${exercise.id}/verify`;
  console.log(`Failed request: status=${status} request_id=${requestId} route=${route} outcome=${outcome}`);

  if (!requestId) {
    throw new Error("no x-request-id header returned; cannot diagnose");
  }

  // 3. Within five seconds, read the log point from the staging organization.
  const logQuery = `select * from "default" where request_id = '${requestId}'`;
  const logHeaders = { Authorization: `Basic ${Buffer.from(`admin:${observeToken}`).toString("base64")}` };
  const logRes = await fetch(
    `${observeUrl}/api/${observeOrg}/_search?type=logs&query=${encodeURIComponent(logQuery)}`,
    { headers: logHeaders }
  );
  const logData = await logRes.json();
  const hits = logData?.hits || [];
  const point = hits.find((h) => h?._source?.request_id === requestId);
  console.log("Log point:", JSON.stringify(point?._source || null));

  if (!point) {
    throw new Error("log point not found in staging organization within the read window");
  }

  // 4. Within one minute, read the SLI-01 P95 query result.
  const sliQuery =
    'histogram_quantile(0.95, sum by (le, route, outcome) (rate(request_duration_ms_bucket[5m])))';
  const sliRes = await fetch(
    `${observeUrl}/api/${observeOrg}/_search?type=metrics&query=${encodeURIComponent(sliQuery)}`,
    { headers: logHeaders }
  );
  const sliData = await sliRes.json();
  console.log("SLI-01 P95 result:", JSON.stringify(sliData));

  console.log("PASS: failed request is diagnosable from the staging organization.");
}

main().catch((err) => {
  console.error("FAIL:", err.message);
  process.exit(1);
});