/* ============================================================================
   EduCircle — service worker (v19.8.301)
   شغله الوحيد: يستقبل إشعار الدفع ويظهره، ويفتح المنصة على الشاشة الصح
   لما المستخدم يضغط عليه. مفيش أي تخزين مؤقت هنا: الصفحة هي اللي بتدير
   تحديث نفسها، ولو الـSW خزّن الـHTML كان هيرجّع نسخة قديمة.
   ============================================================================ */

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

function ecxPushData(event) {
  var data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_e) {
    try { data = { body: event.data ? event.data.text() : '' }; } catch (_e2) { data = {}; }
  }
  if (!data || typeof data !== 'object') data = {};
  return data;
}

self.addEventListener('push', function (event) {
  var data = ecxPushData(event);
  var title = String(data.title || 'الريحاني اكاديمي');
  var body = String(data.body || '');
  var url = String(data.url || '/');
  var tag = String(data.tag || 'ecx');
  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      tag: tag,
      renotify: true,
      requireInteraction: true,
      dir: 'rtl',
      lang: 'ar',
      vibrate: [90, 60, 90],
      data: { url: url, at: Date.now() },
    }),
  );
});

self.addEventListener('notificationclick', function (event) {
  try { event.notification.close(); } catch (_e) {}
  var url = '/';
  try {
    url = (event.notification.data && event.notification.data.url) || '/';
  } catch (_e) {}
  event.waitUntil(
    (async function () {
      var list = [];
      try { list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); } catch (_e) {}
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        try {
          if (c.url && c.url.indexOf(self.location.origin) === 0) {
            try { await c.focus(); } catch (_e1) {}
            try { await c.navigate(url); return; } catch (_e2) {}
            try { c.postMessage({ ecxgo: url }); } catch (_e3) {}
            return;
          }
        } catch (_e4) {}
      }
      try { if (self.clients.openWindow) await self.clients.openWindow(url); } catch (_e5) {}
    })(),
  );
});
