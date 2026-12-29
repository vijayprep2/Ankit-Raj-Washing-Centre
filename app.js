const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", () => mainNav.classList.toggle("open"));

const firebaseConfig = window.APP_CONFIG?.firebase;
const isConfigured = firebaseConfig && firebaseConfig.apiKey && !String(firebaseConfig.apiKey).includes("PASTE_");
if (isConfigured) {
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
    const { getFirestore, doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const snap = await getDoc(doc(db, "siteContent", "public"));
    if (snap.exists()) applyContent(snap.data());
  } catch (err) { console.warn("Online content could not be loaded; showing default site content.", err); }
}
function applyContent(data) {
  const setText = (id, value) => { const el = document.getElementById(id); if (el && typeof value === "string") el.textContent = value; };
  setText("heroDescription", data.heroDescription);
  setText("aboutTitle", data.aboutTitle);
  setText("aboutDescription", data.aboutDescription);
  if (Array.isArray(data.services)) {
    const grid = document.getElementById("serviceGrid");
    if (grid) grid.innerHTML = data.services.map(s => `<article class="service-card"><div class="service-icon">${escapeHtml(s.icon || "✦")}</div><h3>${escapeHtml(s.name || "")}</h3><p>${escapeHtml(s.description || "")}</p><b>${escapeHtml(s.price || "")}</b></article>`).join("");
  }
  if (Array.isArray(data.gallery)) {
    const grid = document.getElementById("galleryGrid");
    if (grid) grid.innerHTML = data.gallery.map(g => `<figure><img src="${safeUrl(g.url)}" alt="${escapeHtml(g.title || "Gallery photo")}"><figcaption>${escapeHtml(g.title || "")}${g.description ? " — " + escapeHtml(g.description) : ""}</figcaption></figure>`).join("");
  }
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function safeUrl(s) { return /^https:\/\/|^assets\//.test(String(s)) ? s : ""; }
window.applyContent = applyContent;
