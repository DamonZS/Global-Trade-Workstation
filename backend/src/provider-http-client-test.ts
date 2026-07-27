import assert from "node:assert/strict";
import dnsPromises from "node:dns/promises";
import { syncBuiltinESMExports } from "node:module";
import { createProviderHttpClient } from "./provider-http-client.js";

type RequestOutcome =
  | { status: "resolved" }
  | { status: "rejected"; error: unknown }
  | { status: "pending" };

const originalLookup = dnsPromises.lookup;
let releaseDnsLookup: () => void = () => undefined;
const pendingDnsLookup = new Promise<Array<{ address: string; family: number }>>((resolve) => {
  releaseDnsLookup = () => resolve([{ address: "203.0.113.1", family: 4 }]);
});

dnsPromises.lookup = (() => pendingDnsLookup) as unknown as typeof dnsPromises.lookup;
syncBuiltinESMExports();

let request: Promise<Response> | undefined;
try {
  const controller = new AbortController();
  const client = createProviderHttpClient({
    allowedHosts: ["api.example.com"],
    allowedPathPrefixes: ["/v1/"],
    allowedMethods: ["GET"],
    timeoutMs: 1_000
  });

  request = client.fetch("https://api.example.com/v1/search", {
    signal: controller.signal
  });
  controller.abort();

  const outcome = await Promise.race<RequestOutcome>([
    request.then<RequestOutcome>(
      () => ({ status: "resolved" }),
      (error: unknown) => ({ status: "rejected", error })
    ),
    new Promise<RequestOutcome>((resolve) => {
      setImmediate(() => resolve({ status: "pending" }));
    })
  ]);

  assert.equal(
    outcome.status,
    "rejected",
    "AbortSignal must reject before the DNS safety preflight finishes"
  );
  if (outcome.status !== "rejected") {
    throw new Error("Provider request did not reject while DNS was pending");
  }
  assert.match(String(outcome.error), /aborted/i);
} finally {
  releaseDnsLookup();
  await request?.catch(() => undefined);
  dnsPromises.lookup = originalLookup;
  syncBuiltinESMExports();
}

console.log(JSON.stringify({
  ok: true,
  abortSignalCancelsDnsPreflight: true
}, null, 2));
