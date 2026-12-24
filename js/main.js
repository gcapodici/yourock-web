// ===== Config (change here) =====
// Canal de contacto: "instagram" (mensaje directo) o "whatsapp".
// Cuando exista el número de la empresa: poner CONTACT_CHANNEL = "whatsapp" y completar WHATSAPP_NUMBER.
const CONTACT_CHANNEL = "instagram";
const INSTAGRAM_USER = "yourock.sl";
const WHATSAPP_NUMBER = ""; // código de país + área + número, solo dígitos (ej: 549266XXXXXXX)

// ===== Helpers =====
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const usesInstagram = CONTACT_CHANNEL !== "whatsapp" || !WHATSAPP_NUMBER;
const CONTACT_NAME = usesInstagram ? "Instagram" : "WhatsApp";
const contactLink = (msg) =>
  usesInstagram
    ? `https://ig.me/m/${INSTAGRAM_USER}`
    : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

function setContact(el, msg) {
  el.href = contactLink(msg);
  el.dataset.msg = msg;
  el.target = "_blank";
  el.rel = "noopener";
}
function bindContactLinks(root = document) {
  root.querySelectorAll("[data-contact]").forEach((el) => setContact(el, el.dataset.contact));
}

// Instagram no permite pre-escribir el mensaje: lo copiamos para que lo pegue en el chat.
let toastTimer;
function showToast(text) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-visible"), 5000);
}
function initContact() {
  document.querySelectorAll("[data-contact-name]").forEach((el) => { el.textContent = CONTACT_NAME; });
  document.querySelectorAll(".contact-float").forEach((el) => el.setAttribute("aria-label", `Escribinos por ${CONTACT_NAME}`));
  document.querySelectorAll(`.contact-float [data-icon="${usesInstagram ? "chat" : "instagram"}"]`).forEach((el) => el.remove());
  if (!usesInstagram) document.querySelectorAll("[data-only-instagram]").forEach((el) => el.remove());
  else document.querySelectorAll("[data-hide-instagram]").forEach((el) => el.remove());
  bindContactLinks();
  if (!usesInstagram) return;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-msg]");
    if (!a) return;
    const msg = a.dataset.msg;
    const done = () => showToast("Copiamos el mensaje. Pegalo en el chat de Instagram para enviarlo.");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(done, () => {});
  });
}

// ===== Shirt drawing =====
// side: "front" (gallery) or "back" (try-on, with name + number)
let shirtCount = 0;
function shirtSVG(model, { side = "front", name = "", number = "" } = {}) {
  const id = `s${shirtCount++}`;
  const neck = side === "back" ? "Q200 60 265 38" : "Q200 96 265 38";
  const outline = `M135 38 L52 78 L22 150 L78 176 L102 142 L102 366 L298 366 L298 142 L322 176 L378 150 L348 78 L265 38 ${neck} Z`;
  const neckLine = `M135 38 ${neck}`;
  const lettering = side === "back" ? `
      <text x="200" y="128" text-anchor="middle" fill="${model.ink}"
        ${name.length > 8 ? 'textLength="170" lengthAdjust="spacingAndGlyphs"' : ""}
        style="font: 900 30px var(--numerals); letter-spacing: 2px; text-transform: uppercase">${escapeHtml(name)}</text>
      <text x="200" y="296" text-anchor="middle" fill="${model.ink}"
        style="font: 900 170px var(--numerals)">${escapeHtml(number)}</text>` : "";
  // Fabric shading: edge falloff, vertical light, sleeve/underarm shadows, soft folds, weave noise.
  return `
    <svg viewBox="0 0 400 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Camiseta modelo ${escapeHtml(model.name)}">
      <defs>
        <clipPath id="${id}c"><path d="${outline}"/></clipPath>
        <filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
        <filter id="${id}n" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/>
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .6 0"/>
        </filter>
        <linearGradient id="${id}h" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".22" stop-color="#000" stop-opacity=".04"/>
          <stop offset=".45" stop-color="#fff" stop-opacity=".16"/><stop offset=".78" stop-color="#000" stop-opacity=".05"/>
          <stop offset="1" stop-color="#000" stop-opacity=".36"/>
        </linearGradient>
        <linearGradient id="${id}v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/>
          <stop offset="1" stop-color="#000" stop-opacity=".2"/>
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="372" rx="120" ry="9" fill="rgba(23,32,51,.34)" filter="url(#${id}b)"/>
      <g class="shirt">
        <g clip-path="url(#${id}c)" class="shirt-body">
          <image href="${model.pattern}" x="0" y="0" width="400" height="400" preserveAspectRatio="xMidYMid slice"/>
          ${lettering}
          <rect width="400" height="400" fill="url(#${id}h)"/>
          <rect width="400" height="400" fill="url(#${id}v)"/>
          <path d="M135 38 L52 78 L22 150 L78 176 L102 142 Z M265 38 L348 78 L378 150 L322 176 L298 142 Z" fill="#000" opacity=".06"/>
          <g filter="url(#${id}b)">
            <ellipse cx="102" cy="152" rx="16" ry="36" fill="#000" opacity=".16"/>
            <ellipse cx="298" cy="152" rx="16" ry="36" fill="#000" opacity=".16"/>
            <path d="M102 236 Q146 252 188 236" stroke="#000" stroke-opacity=".09" stroke-width="16" fill="none"/>
            <path d="M298 254 Q254 272 214 256" stroke="#000" stroke-opacity=".08" stroke-width="16" fill="none"/>
            <path d="M112 312 Q160 326 204 314" stroke="#000" stroke-opacity=".06" stroke-width="20" fill="none"/>
            <path d="M150 110 Q166 200 152 300" stroke="#fff" stroke-opacity=".16" stroke-width="22" fill="none"/>
            <path d="M250 120 Q262 190 250 280" stroke="#fff" stroke-opacity=".09" stroke-width="18" fill="none"/>
          </g>
          <rect width="400" height="400" filter="url(#${id}n)" opacity=".16" style="mix-blend-mode:multiply"/>
          <path d="M102 352 L298 352" stroke="#000" stroke-opacity=".16" stroke-width="2"/>
        </g>
        <path d="${outline}" fill="none" stroke="rgba(23,32,51,.28)" stroke-width="2" stroke-linejoin="round"/>
        <path d="${neckLine}" fill="none" stroke="rgba(0,0,0,.42)" stroke-width="9" stroke-linecap="round"/>
        <path d="${neckLine}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2" stroke-linecap="round" transform="translate(0 -3)"/>
      </g>
    </svg>`;
}

// ===== Try-on (hero) =====
const tryon = { model: null, models: [] };

function renderTryon() {
  const form = document.getElementById("tryon-form");
  const m = tryon.model;
  const photo = !m.pattern; // only a front mockup: no surname/number printing yet
  const name = form.name.value.trim().toUpperCase() || "APELLIDO";
  const number = form.number.value.replace(/\D/g, "") || "0";
  form.classList.toggle("is-photo", photo);
  const shirt = document.getElementById("tryon-shirt");
  shirt.classList.toggle("is-photo", photo);
  shirt.innerHTML = photo
    ? `<img src="${m.image}" alt="Camiseta ${escapeHtml(m.name)} de frente">`
    : shirtSVG(m, { side: "back", name, number });
  document.getElementById("tryon-caption").innerHTML =
    `<strong>${escapeHtml(m.name)}</strong> <span>${m.id}</span>${m.description ? `<br>${escapeHtml(m.description)}` : ""}`;
  setContact(
    document.getElementById("tryon-cta"),
    photo
      ? `Hola! Quiero hacer camisetas con el modelo ${m.id} (${m.name}).`
      : `Hola! Quiero hacer camisetas con el modelo ${m.id} (${m.name}). Ejemplo: ${name} ${number}.`
  );
  document.querySelectorAll(".swatch").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === tryon.model.id));
}

function selectModel(id) {
  tryon.model = tryon.models.find((m) => m.id === id) || tryon.models[0];
  renderTryon();
}

// models: whole catalog (any of them can be shown). swatchModels: the few offered as quick picks.
function initTryon(models, swatchModels) {
  tryon.models = models;
  const box = document.getElementById("swatches");
  box.insertAdjacentHTML("beforeend", swatchModels.map((m) => `
    <button type="button" class="swatch" data-id="${m.id}" aria-pressed="false"
      style="background-image:url('${m.pattern || m.image}')" aria-label="Modelo ${escapeHtml(m.name)}" title="${escapeHtml(m.name)}"></button>`).join(""));
  box.addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (b) selectModel(b.dataset.id);
  });
  const form = document.getElementById("tryon-form");
  form.addEventListener("input", (e) => {
    if (e.target.name === "number") e.target.value = e.target.value.replace(/\D/g, "");
    renderTryon();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("focusin", (e) => e.target.select?.());
  // modelos.html links here as index.html?modelo=F05
  const requested = new URLSearchParams(location.search).get("modelo");
  selectModel(requested || swatchModels[0]?.id);
}

// ===== 3D tilt: the shirt follows the pointer =====
function initTilt() {
  if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
  const hero = document.querySelector(".hero");
  const shirt = document.getElementById("tryon-shirt");
  hero.addEventListener("pointermove", (e) => {
    const r = shirt.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
    shirt.style.transform = `rotateY(${dx * 16}deg) rotateX(${-dy * 9}deg)`;
  });
  hero.addEventListener("pointerleave", () => (shirt.style.transform = ""));
}

// ===== Kit wall (gallery) =====
// Home shows a short list as is. The catalog page adds category filter, search and "show more".
const PAGE_SIZE = 24;
const wall = { models: [], category: "Todos", query: "", shown: Infinity, paged: false };

const normalize = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function wallMatches() {
  const q = normalize(wall.query.trim());
  return wall.models.filter((m) =>
    (wall.category === "Todos" || m.category === wall.category) &&
    (!q || normalize(`${m.id} ${m.name} ${m.family || ""} ${m.description || ""}`).includes(q)));
}

function kitCard(m) {
  return `
    <li class="kit">
      <button type="button" class="kit-try" data-id="${m.id}" aria-label="Ver el modelo ${escapeHtml(m.name)} en grande">
        ${m.image ? `<img src="${m.image}" alt="" loading="lazy" width="450" height="460">` : shirtSVG(m)}
      </button>
      <div class="kit-info">
        <span class="kit-name">${escapeHtml(m.name)} <span class="kit-code">${escapeHtml(m.id)}</span></span>
        <span class="kit-cat">${m.description ? escapeHtml(m.description) : escapeHtml(m.category)}</span>
      </div>
      <div class="kit-actions">
        <button type="button" class="kit-try-link" data-id="${m.id}">${m.pattern ? "Probar con mi apellido" : "Ver en grande"}</button>
        <a data-contact="Hola! Me interesa el modelo ${m.id} (${m.name}) para mi equipo.">Pedir este</a>
      </div>
    </li>`;
}

function renderKitWall() {
  const list = document.getElementById("kit-wall");
  const matches = wallMatches();
  const visible = matches.slice(0, wall.shown);
  if (!matches.length) {
    const categoryIsEmpty = wall.category !== "Todos" && !wall.models.some((m) => m.category === wall.category) && !wall.query.trim();
    list.innerHTML = `<li class="kit-empty">${categoryIsEmpty
      ? `<strong>Estamos preparando esta categoría.</strong> Pronto vas a poder pedir camisetas con diseños de equipos. Si ya tenés uno en mente, <a data-contact="Hola! Quiero una camiseta con el diseño de un equipo.">escribinos</a>.`
      : `<strong>No encontramos ese modelo.</strong> Probá con otro nombre o con el código completo, por ejemplo YR-045.`}</li>`;
  } else {
    list.innerHTML = visible.map(kitCard).join("");
  }
  bindContactLinks(list);
  const more = document.getElementById("load-more");
  if (more) more.hidden = visible.length >= matches.length;
  const count = document.getElementById("result-count");
  if (count) count.textContent = matches.length ? `Mostrando ${visible.length} de ${matches.length} modelos` : "";
}

function initKitWall(models, { categories = null, onHome = false } = {}) {
  wall.models = models;
  wall.paged = !onHome;
  wall.shown = onHome ? Infinity : PAGE_SIZE;

  const filters = document.getElementById("filters");
  if (categories && filters) {
    filters.innerHTML = ["Todos", ...categories]
      .map((c, i) => `<button type="button" class="filter" aria-pressed="${i === 0}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      filters.querySelectorAll(".filter").forEach((f) => f.setAttribute("aria-pressed", f === b));
      wall.category = b.dataset.cat;
      wall.shown = PAGE_SIZE;
      renderKitWall();
    });
  }
  const search = document.getElementById("search");
  if (search) {
    search.addEventListener("input", () => {
      wall.query = search.value;
      wall.shown = PAGE_SIZE;
      renderKitWall();
    });
  }
  const more = document.getElementById("load-more");
  if (more) more.addEventListener("click", () => { wall.shown += PAGE_SIZE; renderKitWall(); });

  document.getElementById("kit-wall").addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]");
    if (!b) return;
    if (!onHome) {
      location.href = `index.html?modelo=${encodeURIComponent(b.dataset.id)}`;
      return;
    }
    selectModel(b.dataset.id);
    document.querySelector(".hero").scrollIntoView({ behavior: "smooth" });
    const target = tryon.model.pattern ? '#tryon-form [name="name"]' : "#tryon-cta";
    document.querySelector(target).focus({ preventScroll: true });
  });
  renderKitWall();
}

// ===== Sizes =====
const KIDS = ["4", "6", "8", "10", "12", "14", "16"];
function renderSizes({ unit, sizes }) {
  const row = (s) => `<tr><td>${s.size}</td><td>${s.width} ${unit}</td><td>${s.height} ${unit}</td></tr>`;
  document.getElementById("sizes-kids").innerHTML = sizes.filter((s) => KIDS.includes(s.size)).map(row).join("");
  document.getElementById("sizes-adults").innerHTML = sizes.filter((s) => !KIDS.includes(s.size)).map(row).join("");
}

// ===== Init =====
function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".site-header")) setOpen(false); });
}

async function init() {
  initContact();
  initNav();
  const catalog = await fetch("data/models.json").then((r) => r.json());
  const all = catalog.models;
  const featured = all.filter((m) => m.featured);
  const picks = featured.length ? featured : all.slice(0, 8);

  if (document.getElementById("tryon-form")) {
    // Home: a short selection; the full catalog lives in modelos.html
    initTryon(all, picks);
    initTilt();
    initKitWall(picks, { onHome: true });
    const seeAll = document.getElementById("see-all");
    if (seeAll) seeAll.textContent = `Ver los ${all.length} modelos`;
    renderSizes(await fetch("data/sizes.json").then((r) => r.json()));
  } else {
    initKitWall(all, { categories: catalog.categories });
  }
}
init().catch((err) => console.error("No se pudieron cargar los datos. ¿Abriste la página con un servidor local?", err));
