/* Proposal Kit — offline cache.
 *
 * After the site is opened once over HTTPS, this makes the whole thing work
 * with no internet: the chooser, all three templates, the CSS/JS, and every
 * photo. Bump CACHE whenever you change the site so phones pick up the new
 * version instead of the old cached one.
 */
var CACHE = "proposal-kit-v1";

var PATHS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./templates/forever.html",
  "./templates/frames.html",
  "./templates/adventure.html",
  "./assets/css/base.css",
  "./assets/js/proposal.js",
  "./assets/js/pwa.js",
  "./assets/favicon.svg",
  "./assets/icon-180.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",

  "./assets/photos/beach.jpg",
  "./assets/photos/beach-sm.jpg",
  "./assets/photos/birthday.jpg",
  "./assets/photos/birthday-sm.jpg",
  "./assets/photos/car.jpg",
  "./assets/photos/car-sm.jpg",
  "./assets/photos/closeup.jpg",
  "./assets/photos/closeup-sm.jpg",
  "./assets/photos/forest.jpg",
  "./assets/photos/forest-sm.jpg",
  "./assets/photos/hero-field.jpg",
  "./assets/photos/hero-field-sm.jpg",
  "./assets/photos/joyful.jpg",
  "./assets/photos/joyful-sm.jpg",
  "./assets/photos/lavender.jpg",
  "./assets/photos/lavender-sm.jpg",
  "./assets/photos/lights.jpg",
  "./assets/photos/lights-sm.jpg",
  "./assets/photos/moraine.jpg",
  "./assets/photos/moraine-sm.jpg",
  "./assets/photos/night.jpg",
  "./assets/photos/night-sm.jpg",
  "./assets/photos/plane.jpg",
  "./assets/photos/plane-sm.jpg",
  "./assets/photos/platform.jpg",
  "./assets/photos/platform-sm.jpg",
  "./assets/photos/playful.jpg",
  "./assets/photos/playful-sm.jpg",
  "./assets/photos/pyramid.jpg",
  "./assets/photos/pyramid-sm.jpg",
  "./assets/photos/roses.jpg",
  "./assets/photos/roses-sm.jpg",
  "./assets/photos/sunny.jpg",
  "./assets/photos/sunny-sm.jpg",
  "./assets/photos/trail.jpg",
  "./assets/photos/trail-sm.jpg",
  "./assets/photos/travel.jpg",
  "./assets/photos/travel-sm.jpg",
  "./assets/photos/valley.jpg",
  "./assets/photos/valley-sm.jpg"
];

var ASSETS = PATHS.map(function (path) {
  return new URL(path, self.location).href;
});
var INDEX = new URL("./index.html", self.location).href;

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return cache.addAll(ASSETS);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) {
              return key !== CACHE;
            })
            .map(function (key) {
              return caches.delete(key);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;

      return fetch(request)
        .then(function (response) {
          if (response && response.status === 200 && response.type === "basic") {
            var copy = response.clone();
            caches.open(CACHE).then(function (cache) {
              cache.put(request, copy);
            });
          }
          return response;
        })
        .catch(function () {
          if (request.mode === "navigate") return caches.match(INDEX);
          return new Response("", { status: 504, statusText: "Offline" });
        });
    })
  );
});
