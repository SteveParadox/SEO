// Replace the retired advertising worker without intercepting requests.
// Keep the neutral worker installed if unsubscribe fails. An operator can
// disable push at the provider, and users can revoke browser permissions.
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    try {
      const subscription = await self.registration.pushManager?.getSubscription();
      if (subscription && !(await subscription.unsubscribe())) {
        // A concurrent removal is harmless; confirm no subscription remains.
        if (await self.registration.pushManager.getSubscription()) return;
      }
      await self.registration.unregister();
    } catch {
      // Fail neutral: do not restore the old ad script or unregister while
      // there may still be an active subscription.
    }
  })());
});
