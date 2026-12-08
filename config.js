/* Batchlist landing - runtime config (no build step).
   Statik sayfa. Odeme ve bildirim uclari buradan verilir; kod degismez.

   BOS BIRAKILAN IKI ALAN VAR, ikisi de calismayi engellemez:
     BATCHLIST_FORMSPREE  bos ise form mailto: ile acilir, lead kaybolmaz.
     BATCHLIST_CHECKOUT   bos ise sayfa yine acilir; odeme linki index.html
                          icindeki CHECKOUT_URL alanina da yazilabilir. */
(function () {
  var host = location.hostname || "";
  var isLocal = host === "localhost" || host === "127.0.0.1" || host === "";

  window.BATCHLIST_CONTACT = "info@ai2eo.com";

  /* EDIT ME: Formspree form id, ornek "https://formspree.io/f/xxxxxxx" */
  window.BATCHLIST_FORMSPREE = "";

  /* EDIT ME: hosted checkout url, ornek "https://tachyon80.gumroad.com/l/xxxxxx" */
  window.BATCHLIST_CHECKOUT = "";

  window.BATCHLIST_IS_LOCAL = isLocal;
})();
