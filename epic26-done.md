# EPIC-26 — Realtime Notifications (Frontend) — DONE & how to test

**Branch:** `epic26-realtime-notifications-28-06-2026`
**Commit:** `ac69c56` (realtime client + web push opt-in)
**Status:** Built + verified 2026-06-28 (tsc clean except 1 pre-existing unrelated Tasks error; eslint clean). **Not yet pushed.**

Pairs with backend `epic26-realtime-notifications-28-06-2026` (see `backend/epic26-done.md`).

---

## What was built

- **`hooks/useRealtime.ts`** — fetches a ticket → opens the WS → reconnects with exponential backoff (1–30s). On a server event it dispatches:
  - a window **`data-refresh`** event, and
  - a typed **`realtime:record_update`** event.
- **`providers/RealtimeProvider.tsx`** — mounts the hook **once**, wired into `components/modules/dashboard/DashboardShell.tsx`. So every authenticated page gets a live socket automatically.
- **No extra wiring needed for live updates:** the notification bell (`useNotificationPolling`) and the deals Kanban (`DealsKanbanBoard`) already listen for `data-refresh`, so they refresh live.
- **`lib/realtime/api.ts`** — ticket fetch. **`lib/realtime/push.ts`** — VAPID subscribe/unsubscribe. **`public/sw.js`** — service worker (handles `push` + `notificationclick`).
- **`lib/api/config.ts` → `getRealtimeWsUrl()`** — WS endpoint. The browser connects to the backend **directly** (the Next.js `/api/backend` proxy can't upgrade WebSockets).
- **Push opt-in toggle** in `ReminderComponent` — enabled only when the backend reports push is available; wired to subscribe/unsubscribe.

---

## Prerequisites

1. **Backend up** (see `backend/epic26-done.md`): `docker compose -f docker-compose.local.yml up -d` → confirm `curl http://localhost:8000/health`.
2. **`.env.local`** has the direct WS URL (already set):
   ```
   NEXT_PUBLIC_REALTIME_WS_URL=ws://localhost:8000/api/internal/ws
   ```
   (Defaults to `ws://localhost:8000/api/internal/ws` if unset.)
3. **For Web Push:** the backend container must have been rebuilt to include `pywebpush` (see backend doc). WebSocket live updates work **without** this — only actual push *delivery* needs it.

Start the webapp:
```bash
cd webapp
pnpm dev   # http://localhost:3000
```

---

## How to test in the frontend

### A. WebSocket live updates (the main feature — no push rebuild needed)
1. Log in at `http://localhost:3000`.
2. Open **DevTools → Network → WS**. You should see a connection to `…/api/internal/ws?ticket=…` in status **101 Switching Protocols**. (DevTools → Console should be quiet — no reconnect spam.)
3. **Two-tab live test:**
   - Open the app in **two browser tabs** (same user, or two users in the same workspace).
   - In tab A, change a deal — drag it to **Won/Lost** on the Kanban, or trigger anything that creates an in-app notification.
   - In tab B (without refreshing): the **deals board updates live** and/or the **notification bell count/list updates** within ~1s.
4. **Reconnect check:** stop the backend container, watch the WS drop, restart it (`docker restart backend-api-1`) → the socket reconnects automatically (backoff 1–30s).

### B. Web Push opt-in (requires pywebpush in the backend container)
1. Go to the **reminder / notification preferences** (the `ReminderComponent` toggle). If push is available, the **Push** toggle is enabled.
2. Toggle it on → the browser prompts for **notification permission** → Allow. This registers `public/sw.js` and POSTs the subscription to `POST /api/internal/push/subscribe`.
   - Verify in DevTools → Application → **Service Workers** (sw.js active) and **Network** (subscribe call 200).
3. **Offline-only delivery:** push only fires when you have **no** live socket (presence = offline). To test: close all app tabs (or go offline), then have another user trigger a notification for you → you get a system push notification. Clicking it (handled by `sw.js` `notificationclick`) focuses/opens the app.
4. Toggle off → `DELETE /api/internal/push/subscribe` removes it.

> Tip: Web Push needs a secure context. `http://localhost` is treated as secure by browsers, so local testing works without HTTPS.

---

## Quick troubleshooting
- **WS never reaches 101 / keeps retrying:** backend not up, or `NEXT_PUBLIC_REALTIME_WS_URL` wrong. Confirm `curl http://localhost:8000/health`. Restart `pnpm dev` after editing `.env.local` (Next inlines `NEXT_PUBLIC_*` at build).
- **Tab B doesn't update:** confirm both tabs hold an open WS (Network → WS), and that you changed a deal / created a notification (those are the wired publish sources).
- **Push toggle disabled:** backend `push_enabled` is false (VAPID keys missing) or the container lacks `pywebpush` — rebuild per backend doc.
- **No push received while a tab is open:** expected — push is **offline-only** by design; close all tabs to test.
