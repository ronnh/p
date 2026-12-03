/* Registers the offline cache used by the "add to home screen" version.
   It only runs on HTTPS or localhost, so opening the files directly from
   disk is unaffected. */
(function () {
  if (!("serviceWorker" in navigator)) return;

  // Only the deployed HTTPS site should cache itself. Local previews must
  // always show the latest files, so never register there.
  if (location.protocol !== "https:") return;

  var script = document.currentScript;
  var swUrl = script ? new URL("../../sw.js", script.src) : new URL("sw.js", location.href);

  navigator.serviceWorker.register(swUrl).catch(function () {
    /* Offline support is a bonus; never break the page over it. */
  });
})();
