/* Batchlist landing - runtime config (no build step).
   Statik sayfa. Odeme, bildirim ve olcum uclari buradan verilir; HTML'e
   dokunmadan degistirilebilir.

   BOS ALANLAR CALISMAYI ENGELLEMEZ:
     BATCHLIST_CHECKOUT   bos ise satin alma butonu mailto: ile acilir
                          (sayfa 404'e gitmez, siparis e-postayla gelir).
     BATCHLIST_FORMSPREE  bos ise form mailto: ile acilir, lead kaybolmaz.
     BATCHLIST_ANALYTICS  bos ise hicbir olcum kodu yuklenmez (cerez yok). */
(function () {
  var host = location.hostname || "";
  var isLocal = host === "localhost" || host === "127.0.0.1" || host === "";

  window.BATCHLIST_CONTACT = "info@ai2eo.com";

  /* Formspree formu: "sonraki batch" bildirim listesi. Bos ise form
     mailto: ile acilir, lead kaybolmaz ama kullanici mail atmadan kayit olmaz. */
  window.BATCHLIST_FORMSPREE = "https://formspree.io/f/xdezargp";

  /* Gumroad urun linki (tek takim lisansi, 47 $ lansman).
     Bos birakilirsa buton mailto: ile acilir, sayfa 404'e gitmez. */
  window.BATCHLIST_CHECKOUT = "https://tachyon80.gumroad.com/l/ulyqdl";

  /* Takim lisansi (197 $, en fazla 10 kisi) Gumroad urunu.
     Bos birakilirsa buton mailto: ile acilir. */
  window.BATCHLIST_CHECKOUT_TEAM = "https://tachyon80.gumroad.com/l/htqjw";

  /* Fiyat: sayfadaki metinle ayni olmali. verify_site.py bunu kontrol eder. */
  window.BATCHLIST_PRICE = 47;
  window.BATCHLIST_PRICE_REGULAR = 97;

  /* EDIT ME: olcum ucu (Plausible veya Umami). Bos ise hic yuklenmez.
     Ornek: "https://plausible.io/js/script.js" */
  window.BATCHLIST_ANALYTICS = "";
  window.BATCHLIST_ANALYTICS_DOMAIN = "batchlist.ai2eo.com";

  window.BATCHLIST_IS_LOCAL = isLocal;
})();
