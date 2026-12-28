// Keeps a copy of the page's own files so the tool opens without a connection. The network always comes first, so a new
// version is never hidden by an old copy. It only sees this folder's files: what the person loads never passes here.
const CACHE = "job-committee", SCOPE = new URL(self.registration.scope);
const FILES = ["./", "app.css", "app.js", "committee.js", "data.json", "design/i18n.js", "design/strumenti.css",
  "design/table.js", "design/values.js", "design/docx.js", "design/workfile.js", "design/xlsx.js", "docx.js", "engine.js", "fonts/cabin-latin-ext-wght-normal.woff2",
  "fonts/cabin-latin-wght-normal.woff2", "icon.svg", "index.html", "manifest.webmanifest", "one/app.js", "one/index.html",
  "sample_case.json", "sample_roles.csv", "shelf/peek.js", "shelf/shelf.css", "shelf/shelf.js", "shelf/strip.js",
  "template_roles.csv", "text-docs.js", "text.js", "workfile.js",
  "ws/committee.js", "ws/differences.js", "ws/documents.js", "ws/meeting.js", "ws/result.js", "ws/roles.js",
  "ws/sheet.js", "ws/sheets.js"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(f)))));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(url.origin + url.pathname, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
