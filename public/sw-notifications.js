/* Maloxie Service Worker Notification & Push Handler */
const swTimers = new Map();

function buildNotificationOptions(payload) {
  const kind = payload && payload.kind ? payload.kind : 'reminder';
  const habitId = payload && payload.habitId ? payload.habitId : '';
  const actions = Array.isArray(payload && payload.actions)
    ? payload.actions
    : habitId
      ? [
          { action: 'complete', title: 'Mark Done' },
          { action: 'dismiss', title: 'Dismiss' },
        ]
      : [{ action: 'open', title: 'Open Maloxie' }];

  return {
    body: (payload && payload.body) || 'Time to check in on your habit.',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: (payload && payload.tag) || `maloxie-${kind}-${habitId || 'general'}`,
    renotify: true,
    requireInteraction: kind === 'timer',
    vibrate: kind === 'timer' ? [180, 70, 180, 70, 220] : [140, 60, 140],
    data: {
      url: (payload && payload.url) || '/#habits',
      habitId,
      kind,
    },
    actions,
  };
}

self.addEventListener('push', event => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title = payload.title || 'Maloxie Reminder';
  event.waitUntil(
    self.registration.showNotification(title, buildNotificationOptions(payload))
  );
});

self.addEventListener('pushsubscriptionchange', event => {
  const oldKey = event.oldSubscription && event.oldSubscription.options
    ? event.oldSubscription.options.applicationServerKey
    : null;
  if (!oldKey || !self.registration.pushManager) return;

  event.waitUntil(
    self.registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: oldKey,
    }).catch(() => undefined)
  );
});

self.addEventListener('message', event => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (msg.type === 'SHOW_NOTIFICATION' && msg.payload) {
    const title = msg.payload.title || 'Maloxie';
    event.waitUntil(
      self.registration.showNotification(title, buildNotificationOptions(msg.payload))
    );
    return;
  }

  if (msg.type === 'SCHEDULE_TIMER_NOTIFICATION' && msg.payload) {
    const { timerId, endTimeMs, title, body, habitId, tag } = msg.payload;
    if (!timerId || typeof endTimeMs !== 'number') return;

    const existing = swTimers.get(timerId);
    if (existing) clearTimeout(existing);

    const delay = Math.max(0, endTimeMs - Date.now());
    const handle = setTimeout(() => {
      swTimers.delete(timerId);
      self.registration.showNotification(
        title || 'Focus timer complete',
        buildNotificationOptions({
          body: body || 'Session complete — check in on your habit.',
          habitId,
          kind: 'timer',
          tag: tag || `maloxie-timer-${timerId}`,
        })
      );
    }, delay);

    swTimers.set(timerId, handle);
    return;
  }

  if (msg.type === 'CANCEL_TIMER_NOTIFICATION' && msg.payload && msg.payload.timerId) {
    const existing = swTimers.get(msg.payload.timerId);
    if (existing) {
      clearTimeout(existing);
      swTimers.delete(msg.payload.timerId);
    }
  }
});

self.addEventListener('notificationclick', event => {
  const notification = event.notification;
  const data = notification.data || {};
  const action = event.action || '';
  notification.close();

  if (action === 'dismiss') {
    return;
  }

  const targetUrl = data.url || '/#habits';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      const matchingClient = clientList.find(c => 'focus' in c) || clientList[0];
      if (matchingClient) {
        if (action === 'complete' && data.habitId) {
          matchingClient.postMessage({
            type: 'COMPLETE_HABIT_FROM_NOTIFICATION',
            habitId: data.habitId,
          });
        }
        return matchingClient.focus();
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
