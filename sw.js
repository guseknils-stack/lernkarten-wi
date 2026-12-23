// Service Worker: sorgt dafür, dass die App auch ohne Internet funktioniert.
// Offline-Unterstützung: zuerst Netz (damit Updates ankommen), sonst Cache.
const CACHE = "paukbaer-v20";
const DATEIEN = [
  "./", "index.html", "style.css", "app.js", "python.js", "vorlesungen.js", "aufgaben.js", "touren.js", "kopfrechnen.js", "bear.js", "bilder.js", "manifest.webmanifest",
  "data/faecher.json", "data/logistik.json", "data/python.json",
  "data/logistik-vl01.json", "data/logistik-vl02.json", "data/logistik-vl03.json", "data/logistik-vl04.json", "data/logistik-vl05.json",
  "data/bpm-msim.json",
  "data/bpm-msim-b1.json", "data/bpm-msim-b2.json", "data/bpm-msim-b3.json", "data/bpm-msim-b4.json", "data/bpm-msim-b5.json", "data/bpm-msim-b6.json", "data/bpm-msim-b7.json",
  "data/bpm-msim-b8.json", "data/bpm-msim-b9.json",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((antwort) => {
        const kopie = antwort.clone();
        caches.open(CACHE).then((c) => c.put(e.request, kopie));
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
