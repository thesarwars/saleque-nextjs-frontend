/* Saleque service worker — Web Push delivery (EPIC-26 / STORY-070).
 *
 * Receives encrypted Web Push messages and renders them as system
 * notifications, then routes clicks to the notification's deep link.
 */

self.addEventListener("install", () => {
  // Activate immediately so a freshly-registered SW can receive pushes.
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {};
  }

  const title = data.title || "Saleque";
  const options = {
    body: data.body || "",
    tag: data.id || undefined,
    data: { deep_link: data.deep_link || "/", id: data.id },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link =
    (event.notification.data && event.notification.data.deep_link) || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client) {
              client.navigate(link);
            }
            return undefined;
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(link);
        }
        return undefined;
      })
  );
});
