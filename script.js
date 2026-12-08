/* Batchlist landing - bildirim formu + scroll reveal + odeme linki yamasi.
   Kural: kullanici verisi asla innerHTML ile basilmaz; tum metin textContent ile
   yazilir (XSS yuzeyi yok). */
(function () {
  "use strict";

  var CONTACT = window.BATCHLIST_CONTACT || "info@ai2eo.com";
  var FORMSPREE = window.BATCHLIST_FORMSPREE || "";
  var CHECKOUT = window.BATCHLIST_CHECKOUT || "";

  function setStatus(node, message, isError) {
    if (!node) return;
    node.textContent = message || "";
    node.classList.toggle("error", !!isError);
    node.hidden = !message;
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
  }

  /* --- checkout linki: config.js doluysa sayfadaki yer tutucuyu degistir --- */
  function wireCheckout() {
    if (!CHECKOUT) return;
    var links = document.querySelectorAll('a[href="CHECKOUT_URL"]');
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute("href", CHECKOUT);
    }
  }

  /* --- bildirim formu --- */
  function wireNotify() {
    var form = document.getElementById("notify-form");
    if (!form) return;
    var input = document.getElementById("notify-email");
    var button = document.getElementById("notify-submit");
    var error = document.getElementById("notify-error");
    var ok = document.getElementById("notify-ok");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      setStatus(error, "");
      setStatus(ok, "");

      /* bot tuzagi doluysa sessizce dur */
      var honey = form.querySelector('input[name="_gotcha"]');
      if (honey && honey.value) return;

      var email = (input.value || "").trim();
      if (!validEmail(email)) {
        setStatus(error, "That email does not look right. Check it and try again.", true);
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");

      if (!FORMSPREE) {
        /* Uc tanimli degil: mail uygulamasini ac, lead kaybolmesin. */
        var subject = "Batchlist: notify me when the next batch is out";
        var body = "Email: " + email + "\n\nSend me one message when the next YC batch list is ready.";
        window.location.href =
          "mailto:" + CONTACT +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);
        setStatus(ok, "Opening your mail app. If nothing opens, write to " + CONTACT + ".");
        return;
      }

      button.disabled = true;
      button.textContent = "Sending...";

      fetch(FORMSPREE, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email, source: "batchlist-next-batch" })
      })
        .then(function (response) {
          if (!response.ok) throw new Error("http " + response.status);
          form.reset();
          setStatus(ok, "You are on the list. One email when the next batch is published.");
        })
        .catch(function () {
          setStatus(
            error,
            "That did not go through. Write to " + CONTACT + " and I will add you by hand.",
            true
          );
        })
        .then(function () {
          button.disabled = false;
          button.textContent = "Notify me";
        });
    });
  }

  /* --- scroll reveal: JS yoksa veya IO yoksa hicbir sey gizlenmez --- */
  function wireReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var nodes = document.querySelectorAll(".step, .alert-card, .trust-item");
    if (!nodes.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.05 }
    );

    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.add("reveal");
      observer.observe(nodes[i]);
    }
  }

  function wireYear() {
    var node = document.getElementById("year");
    if (node) node.textContent = String(new Date().getFullYear());
  }

  function init() {
    wireCheckout();
    wireNotify();
    wireReveal();
    wireYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
