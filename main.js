/* ==========================================================================
   TDSS for the Ontario SPCA: page behaviour

   Donation link, fundraising totals and approved supporters.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var C = window.CAMPAIGN || {};
  var SUPPORTERS = Array.isArray(window.SUPPORTERS) ? window.SUPPORTERS : [];

  var money = new Intl.NumberFormat("en-CA", {
    style: "currency", currency: "CAD", maximumFractionDigits: 0
  });

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function text(v) { return typeof v === "string" ? v.trim() : ""; }

  /* A supporter logo must be a file on this site (e.g. assets/supporters/x.png).
     Anything else (another site, data:, javascript:) is ignored. */
  function localAsset(v) {
    var raw = text(v);
    if (!raw) return "";
    try {
      var u = new URL(raw, document.baseURI);
      return u.origin === location.origin && /^https?:$/.test(u.protocol) ? u.href : "";
    } catch (e) {
      return "";
    }
  }

  /* A supporter website must be a plain https:// address. */
  function httpsUrl(v) {
    var raw = text(v);
    if (!raw) return "";
    try {
      var u = new URL(raw);
      return u.protocol === "https:" ? u.href : "";
    } catch (e) {
      return "";
    }
  }

  /* ------------------------------------------------------------------------
     Donation link: campaign.js supplies the team page URL.
     Only the Ontario SPCA's own site is accepted.
     ------------------------------------------------------------------------ */
  function donateUrl() {
    var raw = text(C.donateUrl);
    if (!raw) return "";
    try {
      var u = new URL(raw);
      var host = u.hostname.toLowerCase();
      var ok = u.protocol === "https:" && (host === "ontariospca.ca" || host.slice(-15) === ".ontariospca.ca");
      if (!ok) {
        console.warn("campaign.js: donateUrl must be an https link on ontariospca.ca. Ignoring:", raw);
        return "";
      }
      return u.href;
    } catch (e) {
      console.warn("campaign.js: donateUrl is not a valid link. Ignoring:", raw);
      return "";
    }
  }

  var url = donateUrl();

  $all("[data-when]").forEach(function (el) {
    el.hidden = el.getAttribute("data-when") !== (url ? "url" : "no-url");
  });

  if (url) {
    $all("a[data-donate]").forEach(function (a) {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", "Donate on the Ontario SPCA site (opens in a new tab)");
    });
  }

  /* ------------------------------------------------------------------------
     Goal and amount raised. The total only appears when it is confirmed.
     ------------------------------------------------------------------------ */
  var goal = Number(C.goal) > 0 ? Number(C.goal) : 1000;
  $all("[data-goal]").forEach(function (el) { el.textContent = money.format(goal); });

  var raised = C.raised;
  if (typeof raised === "number" && isFinite(raised) && raised >= 0) {
    var box = $("[data-raised]");
    if (box) {
      $("[data-raised-amount]", box).textContent = money.format(raised);
      var pct = Math.max(0, Math.min(1, raised / goal));
      $("[data-raised-bar]", box).style.width = (pct * 100).toFixed(1) + "%";
      var asOf = text(C.raisedAsOf);
      $("[data-raised-date]", box).textContent = asOf ? "Updated " + asOf : "";
      box.hidden = false;
    }
  }

  /* ------------------------------------------------------------------------
     Thank-you list. Only names that were approved go in supporters.js.
     ------------------------------------------------------------------------ */
  var list = SUPPORTERS.filter(function (s) { return s && text(s.name); });
  var thanks = $("#thanks");
  var ul = $("[data-supporters]");

  if (list.length && thanks && ul) {
    list.forEach(function (s) {
      var li = document.createElement("li");
      li.className = "supporter";

      var logo = localAsset(s.logo);
      if (text(s.logo) && !logo) console.warn("supporters.js: logo must be a file on this site. Ignoring:", s.logo);
      if (logo) {
        var img = document.createElement("img");
        img.className = "supporter__logo";
        img.src = logo;
        img.alt = text(s.name) + " logo";
        img.loading = "lazy";
        img.addEventListener("error", function () { img.remove(); });
        li.appendChild(img);
      }

      var name = document.createElement("p");
      name.className = "supporter__name";
      var site = httpsUrl(s.url);
      if (site) {
        var a = document.createElement("a");
        a.href = site;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = text(s.name);
        name.appendChild(a);
      } else {
        name.textContent = text(s.name);
      }
      li.appendChild(name);

      var meta = [];
      if (typeof s.amount === "number" && isFinite(s.amount) && s.amount > 0) {
        var amt = document.createElement("span");
        amt.className = "supporter__amount";
        amt.textContent = money.format(s.amount);
        meta.push(amt);
      }
      if (text(s.gave)) {
        var gave = document.createElement("span");
        gave.textContent = text(s.gave);
        meta.push(gave);
      }
      if (meta.length) {
        var m = document.createElement("p");
        m.className = "supporter__meta";
        meta.forEach(function (n) { m.appendChild(n); });
        li.appendChild(m);
      }

      ul.appendChild(li);
    });
    thanks.hidden = false;
  }
})();
