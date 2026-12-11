/* =====================================================================
   EDITABLE CONFIG — update these without touching the rest of the code
   ===================================================================== */
const CONFIG = {
  // To enable live form delivery, set this to an endpoint that accepts a JSON POST
  // (e.g. Formspree, Web3Forms, a Cloudflare Worker or your own API).
  // While empty, "Submit Enquiry" opens the visitor's email app, pre-filled to emailTo.
  formEndpoint: "",
  emailTo: "contact@aharaha.com"
};

/* ===================================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  $("#yr").textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  const nav = $("#nav"), burger = $("#burger");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    nav.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));
  $$("#navlinks a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  matchMedia("(min-width: 961px)").addEventListener("change", e => { if (e.matches) setMenu(false); });

  /* active link highlight */
  const links = $$("#navlinks a:not(.btn)");
  const secs = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(s => spy.observe(s));

  /* ---------- catalogue ---------- */
  const grid = $("#productGrid"), filters = $("#filters"), sel = $("#f-product");
  filters.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", filters).forEach(c => c.setAttribute("aria-pressed", c === b));
    let n = 0;
    $$(".pcard", grid).forEach(card => {
      const show = b.dataset.cat === "all" || card.dataset.cat === b.dataset.cat;
      card.hidden = !show;
      if (show) { card.style.animationDelay = (n++ * 60) + "ms"; card.style.animationName = "none"; void card.offsetWidth; card.style.animationName = ""; }
    });
  });

  // Build the form dropdown and footer list from the product cards in the HTML.
  const names = $$(".pcard h3", grid).map(h => h.textContent.trim());
  sel.innerHTML = '<option value="">Select a product…</option>' + names.map(n => `<option>${esc(n)}</option>`).join("") +
    '<option>Other coir products</option><option>Not sure yet / need advice</option>';
  $("#footProducts").innerHTML = names.slice(0, 6).map(n => `<li><a href="#products">${esc(n)}</a></li>`).join("") + '<li><a href="#products">View all products</a></li>';

  function pick(value, msg) {
    sel.value = value;
    if (msg && !$("#f-msg").value) $("#f-msg").value = msg;
    $("#contact").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    setTimeout(() => $("#f-name").focus({ preventScroll: true }), reduce ? 0 : 700);
  }
  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-product]"); if (!b) return;
    pick(b.dataset.product, "I would like a quote for " + b.dataset.product + ". ");
  });
  $("[data-partner]").addEventListener("click", () => { if (!$("#f-msg").value) $("#f-msg").value = "I am interested in becoming a business partner. "; });

  /* ---------- scroll reveal ---------- */
  const rev = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    rev.forEach(el => io.observe(el));
  } else rev.forEach(el => el.classList.add("in"));

  /* ---------- enquiry form ---------- */
  const form = $("#enquiryForm"), status = $("#formStatus"), btn = $("#submitBtn");
  const rules = {
    name: v => v.trim().length >= 2 || "Please enter your full name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address.",
    phone: v => !v.trim() || /^[+()\-.\s\d]{7,20}$/.test(v.trim()) || "Please enter a valid phone number.",
    country: v => v.trim().length >= 2 || "Please enter your country.",
    product: v => !!v || "Please choose a product.",
    message: v => v.trim().length >= 10 || "Please tell us a little more (at least 10 characters)."
  };
  function check(input) {
    const r = rules[input.name]; if (!r) return true;
    const res = r(input.value), field = input.closest(".field"), err = $(".err", field);
    const ok = res === true;
    field.classList.toggle("bad", !ok);
    input.setAttribute("aria-invalid", !ok);
    err.textContent = ok ? "" : res;
    return ok;
  }
  $$("input,select,textarea", form).forEach(i => {
    i.addEventListener("blur", () => { if (i.value || i.closest(".field").classList.contains("bad")) check(i); });
    i.addEventListener("input", () => { if (i.closest(".field").classList.contains("bad")) check(i); });
  });
  function show(kind, text) { status.className = "status show " + kind; status.textContent = text; }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    status.className = "status";
    const bad = $$("input,select,textarea", form).filter(i => !check(i));
    if (bad.length) { bad[0].focus(); show("fail", "Please correct the highlighted fields and try again."); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) return;           // honeypot: bots only
    delete data.website;

    if (CONFIG.formEndpoint) {
      btn.disabled = true; show("info", "Sending your enquiry…");
      try {
        const res = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error("HTTP " + res.status);
        show("ok", "Thank you — your enquiry has been sent. We’ll be in touch soon.");
        form.reset();
        if (typeof gtag === "function") gtag("event", "generate_lead", { method: "enquiry_form" });
      } catch (err) {
        show("fail", "Sorry, we couldn’t send your enquiry. Please try again, or email " + CONFIG.emailTo + " directly.");
      } finally { btn.disabled = false; }
    } else {
      // No backend configured yet: hand off to the visitor's email client (nothing is claimed as sent).
      const body = [
        "Name: " + data.name, "Company: " + (data.company || "-"), "Email: " + data.email,
        "Phone: " + (data.phone || "-"), "Country: " + data.country, "Product: " + data.product,
        "Estimated requirement: " + (data.requirement || "-"), "", data.message
      ].join("\n");
      location.href = "mailto:" + CONFIG.emailTo + "?subject=" + encodeURIComponent("Enquiry: " + data.product) + "&body=" + encodeURIComponent(body);
      show("info", "Your email app should now open with your enquiry pre-filled — please press send there. If nothing opens, write to " + CONFIG.emailTo + ".");
    }
  });
})();
