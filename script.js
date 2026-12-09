/* Batchlist landing - bildirim formu + scroll reveal + odeme linki yamasi.
   Kural: kullanici verisi asla innerHTML ile basilmaz; tum metin textContent ile
   yazilir (XSS yuzeyi yok). */
(function () {
  "use strict";

  var CONTACT = window.BATCHLIST_CONTACT || "info@ai2eo.com";
  var FORMSPREE = window.BATCHLIST_FORMSPREE || "";
  var CHECKOUT = window.BATCHLIST_CHECKOUT || "";
  var CHECKOUT_TEAM = window.BATCHLIST_CHECKOUT_TEAM || "";
  var PRICE = window.BATCHLIST_PRICE || 0;
  var ANALYTICS = window.BATCHLIST_ANALYTICS || "";
  var ANALYTICS_DOMAIN = window.BATCHLIST_ANALYTICS_DOMAIN || "";

  function setStatus(node, message, isError) {
    if (!node) return;
    node.textContent = message || "";
    node.classList.toggle("error", !!isError);
    node.hidden = !message;
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
  }

  /* Satin alma linki yoksa buton 404'e gitmemeli. Siparisi e-postaya cevirir:
     lead kaybolmaz, kullanici bos sayfa gormez. */
  function mailtoOrder(kind) {
    var subject = kind === "team"
      ? "Batchlist team licence"
      : "Batchlist order" + (PRICE ? " ($" + PRICE + ")" : "");
    var body = "Hi, I would like to buy the Batchlist file"
      + (kind === "team" ? " (team licence)." : ".")
      + "\n\nCompany:\nName:\nBilling email:\n";
    return "mailto:" + CONTACT
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(body);
  }

  /* --- checkout linki: config doluysa gercek link, bos ise mailto --- */
  function wireCheckout() {
    var links = document.querySelectorAll("a[data-checkout], a[href='CHECKOUT_URL']");
    if (!links.length) return;
    for (var i = 0; i < links.length; i++) {
      var kind = links[i].getAttribute("data-checkout") || "";
      var url = kind === "team" ? CHECKOUT_TEAM : CHECKOUT;
      if (url) {
        links[i].setAttribute("href", url);
        links[i].setAttribute("target", "_blank");
        links[i].setAttribute("rel", "noopener nofollow");
        continue;
      }
      links[i].setAttribute("href", mailtoOrder(kind));
      links[i].removeAttribute("target");
      links[i].setAttribute("rel", "nofollow");
      links[i].setAttribute("data-order-fallback", "1");
    }
    var notes = document.querySelectorAll("[data-order-note]");
    for (var j = 0; j < notes.length; j++) {
      if (CHECKOUT) {
        notes[j].hidden = true;
      } else {
        notes[j].hidden = false;
      }
    }
  }

  /* --- olcum: yalnizca config'te adres varsa ve yerelde degilse --- */
  function wireAnalytics() {
    if (!ANALYTICS || window.BATCHLIST_IS_LOCAL) return;
    var s = document.createElement("script");
    s.defer = true;
    s.src = ANALYTICS;
    if (ANALYTICS.indexOf("plausible") !== -1 && ANALYTICS_DOMAIN) {
      s.setAttribute("data-domain", ANALYTICS_DOMAIN);
    }
    document.head.appendChild(s);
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
    wireAnalytics();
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
