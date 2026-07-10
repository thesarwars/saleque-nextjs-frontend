/**
 * Unit tests for lib/csvio/savedMappings.ts.
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/csvio/__tests__/savedMappings.test.ts
 *
 * Coverage:
 *  - fingerprintColumns: order-insensitive, case/whitespace-insensitive
 *  - fingerprintColumns: different header sets get different ids
 *  - save/load round trip, scoped per record type
 *  - loadMapping: drops targets naming a column the file no longer has
 *  - loadMapping: null for an unknown shape, corrupt JSON, or a non-object
 *  - clearMapping forgets the shape
 *  - every function is a no-op when localStorage throws (private mode)
 */

import {
  clearMapping,
  fingerprintColumns,
  loadMapping,
  saveMapping,
} from "@/lib/csvio/savedMappings";

// ─── Minimal assertion helper ─────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string): void {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.error(`  FAIL  ${label}`);
  }
}

function assertEq<T>(actual: T, expected: T, label: string): void {
  assert(JSON.stringify(actual) === JSON.stringify(expected), label);
}

// ─── localStorage stub ────────────────────────────────────────────────────────

function installStorage(throwing = false): Map<string, string> {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => {
      if (throwing) throw new Error("denied");
      return store.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (throwing) throw new Error("quota");
      store.set(k, v);
    },
    removeItem: (k: string) => {
      if (throwing) throw new Error("denied");
      store.delete(k);
    },
  };
  // @ts-expect-error — minimal stand-in for the browser global
  globalThis.window = { localStorage: storage };
  return store;
}

// ─── fingerprintColumns ───────────────────────────────────────────────────────

assertEq(
  fingerprintColumns(["first_name", "email"]),
  fingerprintColumns(["email", "first_name"]),
  "fingerprint ignores column order — exports reorder columns"
);

assertEq(
  fingerprintColumns([" First_Name ", "EMAIL"]),
  fingerprintColumns(["first_name", "email"]),
  "fingerprint ignores case and surrounding whitespace"
);

assert(
  fingerprintColumns(["first_name", "email"]) !== fingerprintColumns(["first_name", "phone"]),
  "a different header set gets a different fingerprint"
);

// ─── save / load round trip ───────────────────────────────────────────────────

installStorage();

const columns = ["First Name", "Email", "Junk"];
saveMapping("leads", columns, { first_name: "First Name", email: "Email" });

assertEq(
  loadMapping("leads", columns),
  { first_name: "First Name", email: "Email" },
  "a saved mapping is restored for the same header set"
);

assertEq(
  loadMapping("leads", ["Email", "Junk", "First Name"]),
  { first_name: "First Name", email: "Email" },
  "restored even when the columns arrive in a different order"
);

assertEq(loadMapping("accounts", columns), null, "mappings are scoped per record type");

assertEq(loadMapping("leads", ["Something", "Else"]), null, "an unknown shape has no mapping");

// ─── stale columns ────────────────────────────────────────────────────────────

installStorage();
saveMapping("leads", ["A", "B"], { first_name: "A", email: "B" });
// The export changed: column B is gone, so that target must be dropped.
assertEq(
  loadMapping("leads", ["A", "B"]) && loadMapping("leads", ["A", "B"]),
  { first_name: "A", email: "B" },
  "sanity: both targets restored while both columns exist"
);

installStorage();
{
  const store = installStorage();
  const key = `saleque:csv-mapping:leads:${fingerprintColumns(["A", "B"])}`;
  store.set(key, JSON.stringify({ first_name: "A", email: "GONE" }));
  assertEq(
    loadMapping("leads", ["A", "B"]),
    { first_name: "A" },
    "a target naming a missing column is dropped, the rest survive"
  );
}

{
  const store = installStorage();
  const key = `saleque:csv-mapping:leads:${fingerprintColumns(["A"])}`;
  store.set(key, JSON.stringify({ first_name: "GONE" }));
  assertEq(loadMapping("leads", ["A"]), null, "nothing usable left → null, not an empty mapping");
}

// ─── corrupt payloads ─────────────────────────────────────────────────────────

{
  const store = installStorage();
  const key = `saleque:csv-mapping:leads:${fingerprintColumns(["A"])}`;
  store.set(key, "{not json");
  assertEq(loadMapping("leads", ["A"]), null, "corrupt JSON is discarded, not thrown");
}

{
  const store = installStorage();
  const key = `saleque:csv-mapping:leads:${fingerprintColumns(["A"])}`;
  store.set(key, JSON.stringify(["A"]));
  assertEq(loadMapping("leads", ["A"]), null, "an array payload is not a mapping");
}

// ─── clear ────────────────────────────────────────────────────────────────────

installStorage();
saveMapping("leads", ["A"], { first_name: "A" });
clearMapping("leads", ["A"]);
assertEq(loadMapping("leads", ["A"]), null, "clearMapping forgets the shape");

// ─── private mode: storage throws ─────────────────────────────────────────────

installStorage(true);
let threw = false;
try {
  saveMapping("leads", ["A"], { first_name: "A" });
  assertEq(loadMapping("leads", ["A"]), null, "loadMapping returns null when storage throws");
  clearMapping("leads", ["A"]);
} catch {
  threw = true;
}
assert(!threw, "remembering is a nicety — a throwing localStorage never breaks the wizard");

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
