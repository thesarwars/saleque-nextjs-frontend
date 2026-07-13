/**
 * Unit tests for the mapOverview snake→camel mapper (lib/analytics/types.ts).
 *
 * Written without an external test-runner dependency since the webapp has no
 * jest/vitest configuration yet.  Run with:
 *
 *   node --import tsx/esm lib/analytics/__tests__/mapOverview.test.ts
 *
 * (or add vitest/jest and replace the assert() calls with expect())
 *
 * Coverage:
 *  - Revenue current/previous/delta are mapped as raw cents (no division).
 *  - "Unknown" source value passes through unchanged.
 *  - snake_case nested keys (deals_closed, new_leads, conversion_rate,
 *    stage_id, actor_user_id, full_name, occurred_at, created_at,
 *    parent_kind, parent_id, amount_cents, workspace_id) are camelCased.
 *  - Null optional fields remain null in the UI type.
 *  - Empty arrays are preserved as empty arrays.
 */

import type { AnalyticsOverviewApiResponse } from "@/lib/analytics/types";
import { mapOverview } from "@/lib/analytics/types";

// ─── Minimal assertion helper (no external deps) ─────────────────────────────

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

function assertClose(a: number, b: number, label: string, eps = 1e-9): void {
  assert(Math.abs(a - b) < eps, label);
}

// ─── Minimal fixture builder ──────────────────────────────────────────────────

function makeRaw(
  overrides: Partial<AnalyticsOverviewApiResponse> = {}
): AnalyticsOverviewApiResponse {
  return {
    currency: "USD",
    kpis: {
      revenue: { current: 500000, previous: 400000, delta: 100000, currency: "USD" },
      deals_closed: { current: 10, previous: 8, delta: 2 },
      new_leads: { current: 50, previous: 45, delta: 5 },
      conversion_rate: { current: 20.0, previous: 17.8, delta: 2.2 },
    },
    periodStart: "2026-06-01T00:00:00Z",
    periodEnd: "2026-07-01T00:00:00Z",
    revenueSeries: {
      points: [
        { date: "2026-06-01", amount_cents: 150000 },
        { date: "2026-06-02", amount_cents: 350000 },
      ],
      currency: "USD",
    },
    leadsBySource: [
      { source: "Unknown", count: 3 },
      { source: "Organic Search", count: 12 },
    ],
    dealsByStage: [
      {
        stage_id: "018f1234-5678-7abc-def0-123456789abc",
        label: "Qualified",
        count: 7,
      },
    ],
    recentActivity: [
      {
        id: "018f1234-5678-7abc-def0-000000000001",
        workspace_id: "018f1234-5678-7abc-def0-000000000002",
        actor_user_id: "018f1234-5678-7abc-def0-000000000003",
        actor: {
          id: "018f1234-5678-7abc-def0-000000000003",
          full_name: "Alice Doe",
          email: "alice@example.com",
        },
        parent_kind: "deal",
        parent_id: "018f1234-5678-7abc-def0-000000000004",
        kind: "note",
        direction: null,
        subject: "Follow-up",
        body: "Called the client.",
        payload: null,
        occurred_at: "2026-06-15T10:00:00Z",
        created_at: "2026-06-15T10:00:01Z",
      },
    ],
    ...overrides,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

console.log("\nmapOverview — snake→camel mapper tests\n");

// currency
{
  const r = mapOverview(makeRaw({ currency: "EUR" }));
  assert(r.currency === "EUR", "passes top-level currency through");
}

// kpis.revenue — raw cents (no division)
{
  const r = mapOverview(makeRaw());
  assert(r.kpis.revenue.currentCents === 500000, "revenue.currentCents is raw cents (500000, not 5000)");
  assert(r.kpis.revenue.previousCents === 400000, "revenue.previousCents is raw cents");
  assert(r.kpis.revenue.deltaCents === 100000, "revenue.deltaCents is raw cents");
  assert(r.kpis.revenue.currency === "USD", "revenue.currency maps through");
}

// kpis snake_case → camelCase
{
  const r = mapOverview(makeRaw());
  assert(r.kpis.dealsClosed.current === 10, "deals_closed → dealsClosed.current");
  assert(r.kpis.dealsClosed.previous === 8, "deals_closed → dealsClosed.previous");
  assert(r.kpis.dealsClosed.delta === 2, "deals_closed → dealsClosed.delta");
  assert(r.kpis.newLeads.current === 50, "new_leads → newLeads.current");
  assertClose(r.kpis.conversionRate.current, 20.0, "conversion_rate → conversionRate.current");
}

// revenueSeries
{
  const r = mapOverview(makeRaw());
  assert(r.revenueSeries.points[0].amountCents === 150000, "amount_cents → amountCents (point 0)");
  assert(r.revenueSeries.points[1].amountCents === 350000, "amount_cents → amountCents (point 1)");
  assert(r.revenueSeries.points[0].date === "2026-06-01", "series date passes through");
  assert(r.revenueSeries.currency === "USD", "series currency passes through");
}

// revenueSeries — empty points
{
  const r = mapOverview(makeRaw({ revenueSeries: { points: [], currency: "USD" } }));
  assert(r.revenueSeries.points.length === 0, "empty revenueSeries.points → []");
}

// leadsBySource — "Unknown" passes through
{
  const r = mapOverview(makeRaw());
  assert(r.leadsBySource[0].source === "Unknown", "'Unknown' source passes through unchanged");
  assert(r.leadsBySource[1].source === "Organic Search", "named source passes through unchanged");
}

// leadsBySource — empty
{
  const r = mapOverview(makeRaw({ leadsBySource: [] }));
  assert(r.leadsBySource.length === 0, "empty leadsBySource → []");
}

// dealsByStage
{
  const r = mapOverview(makeRaw());
  assert(r.dealsByStage[0].stageId === "018f1234-5678-7abc-def0-123456789abc", "stage_id → stageId");
  assert(r.dealsByStage[0].label === "Qualified", "stage label passes through");
  assert(r.dealsByStage[0].count === 7, "stage count passes through");
}

// recentActivity
{
  const r = mapOverview(makeRaw());
  const item = r.recentActivity[0];
  assert(item.workspaceId === "018f1234-5678-7abc-def0-000000000002", "workspace_id → workspaceId");
  assert(item.actorUserId === "018f1234-5678-7abc-def0-000000000003", "actor_user_id → actorUserId");
  assert(item.actor?.fullName === "Alice Doe", "actor.full_name → actor.fullName");
  assert(item.actor?.email === "alice@example.com", "actor.email passes through");
  assert(item.parentKind === "deal", "parent_kind → parentKind");
  assert(item.parentId === "018f1234-5678-7abc-def0-000000000004", "parent_id → parentId");
  assert(item.occurredAt === "2026-06-15T10:00:00Z", "occurred_at → occurredAt");
  assert(item.createdAt === "2026-06-15T10:00:01Z", "created_at → createdAt");
  assert(item.direction === null, "null direction remains null");
}

// null actor
{
  const raw = makeRaw();
  raw.recentActivity[0].actor_user_id = null;
  raw.recentActivity[0].actor = null;
  const r = mapOverview(raw);
  assert(r.recentActivity[0].actorUserId === null, "null actor_user_id → null actorUserId");
  assert(r.recentActivity[0].actor === null, "null actor remains null");
}

// empty recentActivity
{
  const r = mapOverview(makeRaw({ recentActivity: [] }));
  assert(r.recentActivity.length === 0, "empty recentActivity → []");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
