// --- CONFIGURATION ---
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyVwQL48uk27ApqlWu71qcm-12xilkSkiULCKOAAo0ZKWfAbSok9UGa9PhDByGm0I93/exec";

// Route from entrance: always shown under the result box; set true to also show it in the Seat Plan popup / downloaded pass
const SHOW_ROUTE_IN_PLAN_MODAL = true;
const SHOW_ROUTE_IN_PASS = false;

// Shown on the boarding pass
const EVENT_INFO = { date: "01 MAY 2027", time: "10:00 AM", venue: "Grand Ballroom" };

// "Event Details" link: paste the link to your PDF here (Google Drive: Share > Anyone with the link > Copy link)
const EVENT_DETAILS_PDF = "https://drive.google.com/file/d/1JYc-kNqOdwc96-rmJBoVPhq5nfSofaMl/view?usp=sharing";

let dataLoaded = false;
let allData = { headers: [], rows: [] };
let layout = null;
let uniqueNames = [];
let currentLang = 'EN';

// What the guest found (language independent; text is rebuilt from this)
let state = { guestName: null, table: null, pax: 1, guests: [] };
let guestListOpen = false;
let planZoom = 1;

const textLibrary = {
EN: {
mainHeading: "Find Your Seat",
placeholder: "Type your name...",
findBtn: "Find Table",
linkHelp: "How To Use",
closeHelpBtn: "Got it!",
linkPlan: "Seat Plan",
linkMissing: "Missing?",
linkEvent: "Event Details",
guestPlan: "Guest Plan",
fallbackStatus: "Please select your name first to find your table.",
tablePrefix: "You are seated at Table ",
closeBtn: "Close",
downloadPassBtn: "Download Pass",
helpTitle: "How to Use",
helpSteps: ["Type your name as per RSVP", "Select from suggestions", "Click \"Find Table\"", "Click \"Seat Plan\" for layout"],
helpNote: "*Names are not case-sensitive",
contactTitle: "Contact",
alertNoRecord: "No record found. Please select your name directly from the suggestions dropdown list or contact us.",
alertSetUrl: "Please set up a valid floor plan image URL first.",
viewMore: "View more",
viewLess: "View less",
guestsTitle: "Seated at this table",
paxUnit: "pax",
mapLegend: "Follow the red person from the entrance to your table",
boardingPass: "BOARDING PASS",
passenger: "Passenger",
date: "Date",
time: "Time",
venue: "Venue",
tableLbl: "Table",
paxLbl: "Pax",
viewLarger: "View larger",
loading: "Still loading, please try again in a moment."
},
BM: {
mainHeading: "Cari Tempat Duduk Anda",
placeholder: "Taip nama anda...",
findBtn: "Cari Meja",
linkHelp: "Cara Penggunaan",
closeHelpBtn: "Faham!",
linkPlan: "Pelan Tempat Duduk",
linkMissing: "Tiada?",
linkEvent: "Butiran Majlis",
guestPlan: "Pelan Tetamu",
fallbackStatus: "Sila cari nama anda terlebih dahulu untuk melihat meja anda.",
tablePrefix: "Anda ditempatkan di Meja ",
closeBtn: "Tutup",
downloadPassBtn: "Muat Turun Pas",
helpTitle: "Cara Penggunaan",
helpSteps: ["Taip nama anda seperti dalam RSVP", "Pilih nama daripada cadangan", "Klik butang \"Cari Meja\"", "Klik \"Pelan Tempat Duduk\" untuk melihat susun atur"],
helpNote: "*Nama tidak membezakan huruf besar dan kecil",
contactTitle: "Hubungi",
alertNoRecord: "Rekod tidak ditemui. Sila pilih nama anda terus daripada senarai cadangan di bawah kotak carian atau hubungi kami.",
alertSetUrl: "Sila sediakan pautan URL imej pelan lantai yang sah terlebih dahulu.",
viewMore: "Lihat lagi",
viewLess: "Tutup",
guestsTitle: "Tetamu di meja ini",
paxUnit: "orang",
mapLegend: "Ikut orang merah dari pintu masuk ke meja anda",
boardingPass: "PAS MENAIKI",
passenger: "Penumpang",
date: "Tarikh",
time: "Masa",
venue: "Lokasi",
tableLbl: "Meja",
paxLbl: "Pax",
viewLarger: "Lihat besar",
loading: "Sedang dimuatkan, sila cuba sebentar lagi."
},
SWK: {
mainHeading: "Carik Meja Kitak",
placeholder: "Taip nama kitak...",
findBtn: "Carik Meja",
linkHelp: "Camne Guna",
closeHelpBtn: "Faham dah!",
linkPlan: "Pelan Tempat Dudok",
linkMissing: "Sikda?",
linkEvent: "Info Majlis",
guestPlan: "Pelan Pengunjung",
fallbackStatus: "Sila carik nama kitak dolok untuk nangga meja.",
tablePrefix: "Kitak dudok rah Meja ",
closeBtn: "Tutup",
downloadPassBtn: "Muat Turun Pas",
helpTitle: "Camne guna?",
helpSteps: ["Taip nama kitak ikut RSVP", "Pilih nama nok ada dalam list", "Ketek butang \"Carik Meja\"", "Klik \"Pelan Tempat Dudok\" untuk nangga susun atur"],
helpNote: "*Carian nama sik kesah huruf besar kah kecik",
contactTitle: "Kontak",
alertNoRecord: "Nama sik jumpa. Sila pilih nama kitak terus dari senarai cadangan di bawah atau kontak kamek",
alertSetUrl: "Sila sediakan pautan URL imej pelan lantai yang sah dolok.",
viewMore: "Nangga lagi",
viewLess: "Tutup",
guestsTitle: "Orang dudok rah meja tok",
paxUnit: "orang",
mapLegend: "Ikut orang merah dari pintu masok ke meja kitak",
boardingPass: "PAS NAIK",
passenger: "Penumpang",
date: "Tarikh",
time: "Masa",
venue: "Tempat",
tableLbl: "Meja",
paxLbl: "Pax",
viewLarger: "Nangga besar",
loading: "Agik loading, cuba lagi kejap."
}
};

const searchInput = document.getElementById('search-input');
const suggestionsBox = document.getElementById('suggestions-box');
const ticket = document.getElementById('ticket');
const tName = document.getElementById('t-name');
const tPax = document.getElementById('t-pax');
const tPaxUnit = document.getElementById('t-pax-unit');
const tableIconBox = document.getElementById('table-icon');
const miniPlanWrap = document.getElementById('mini-plan-wrap');
const viewMoreBtn = document.getElementById('view-more-btn');
const guestListBox = document.getElementById('guest-list');
const mapContainer = document.getElementById('map-container');
const mapLegend = document.getElementById('map-legend');

const planModal = document.getElementById('plan-modal');
const helpModal = document.getElementById('help-modal');
const contactModal = document.getElementById('contact-modal');

const popupNameElement = document.getElementById('popup-user-name');
const popupTableElement = document.getElementById('popup-user-table');
const floorPlanImg = document.getElementById('floor-plan-img');
const planSvgContainer = document.getElementById('plan-svg-container');

const toggleContainer = document.getElementById('lang-toggle');
const pill = document.getElementById('glass-pill');

let isDragging = false;
let startX = 0;
let currentTranslateX = 3;
let minX = 3;
let maxX = 93;

const languageSlots = { 'EN': 3, 'BM': 48, 'SWK': 93 };

// --- HELPERS ---
function esc(s) {
return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function norm(s) { return String(s == null ? '' : s).trim().toLowerCase(); }
function getDisplayName() { return state.guestName || textLibrary[currentLang].guestPlan; }
function getTableMessage() {
const lp = textLibrary[currentLang];
return state.table === null ? lp.fallbackStatus : lp.tablePrefix + state.table;
}
function hasLayout() { return !!(layout && Array.isArray(layout.tables) && layout.tables.length > 0); }

// --- RUN ENGINE ON LOAD ---
window.onload = function() {
fetch(WEB_APP_URL)
.then(response => response.json())
.then(data => {
if (data && data.rows) {
allData = data;
layout = data.layout || null;
uniqueNames = [...new Set(data.rows.map(row => row[0].toString().trim()))].sort();
}
})
.catch(err => console.error("Error loading Sheet rows securely:", err))
.finally(() => {
dataLoaded = true;
if (planModal.style.display === 'flex') openPlanModal();   // refresh if guest opened it early
});

applyLanguageUI();
setupDraggablePill();
};

// --- LANGUAGE TOGGLE ---
function setupDraggablePill() {
if (!pill || !toggleContainer) return;
pill.addEventListener('pointerdown', dragStart);
window.addEventListener('pointermove', dragMove);
window.addEventListener('pointerup', dragEnd);

toggleContainer.addEventListener('click', function(e) {
if (e.target === pill) return;
const rect = toggleContainer.getBoundingClientRect();
const clickX = e.clientX - rect.left;
let targetLang = 'EN';
if (clickX > 46 && clickX <= 92) targetLang = 'BM';
if (clickX > 92) targetLang = 'SWK';
snapToLanguage(targetLang);
});
}

function dragStart(e) {
isDragging = true;
e.preventDefault();
startX = e.pageX - currentTranslateX;
pill.classList.remove('snap-transition');
pill.setPointerCapture(e.pointerId);
}

function dragMove(e) {
if (!isDragging) return;
let computedX = e.pageX - startX;
if (computedX < minX) computedX = minX;
if (computedX > maxX) computedX = maxX;
currentTranslateX = computedX;
pill.style.transform = `translateX(${currentTranslateX - minX}px)`;
}

function dragEnd(e) {
if (!isDragging) return;
isDragging = false;
pill.classList.add('snap-transition');
let closestLang = 'EN';
let shortestDistance = Infinity;
for (const [lang, slotPos] of Object.entries(languageSlots)) {
let distance = Math.abs(currentTranslateX - slotPos);
if (distance < shortestDistance) {
shortestDistance = distance;
closestLang = lang;
}
}
snapToLanguage(closestLang);
}

function snapToLanguage(targetLang) {
currentTranslateX = languageSlots[targetLang];
pill.style.transform = `translateX(${currentTranslateX - minX}px)`;
setLanguage(targetLang);
}

function setLanguage(selectedLang) {
if (currentLang === selectedLang) return;
currentLang = selectedLang;
toggleContainer.setAttribute('data-active-lang', selectedLang);
applyLanguageUI();
if (state.table !== null) renderResultText();
}

function applyLanguageUI() {
const langPack = textLibrary[currentLang];
document.getElementById('main-heading').textContent = langPack.mainHeading;
searchInput.placeholder = langPack.placeholder;
document.getElementById('find-btn').textContent = langPack.findBtn;
document.getElementById('link-help').textContent = langPack.linkHelp;
document.getElementById('link-plan').textContent = langPack.linkPlan;
document.getElementById('link-missing').textContent = langPack.linkMissing;
const eventLink = document.getElementById('link-event');
if (eventLink) {
eventLink.textContent = langPack.linkEvent;
const ok = /^https?:\/\//i.test(EVENT_DETAILS_PDF);
eventLink.href = ok ? EVENT_DETAILS_PDF : '#';
eventLink.style.display = ok ? '' : 'none';                      // hidden until a link is set
if (eventLink.previousElementSibling) eventLink.previousElementSibling.style.display = ok ? '' : 'none';
}
document.getElementById('close-plan-btn').textContent = langPack.closeBtn;
document.getElementById('download-pass-btn').textContent = langPack.downloadPassBtn;
document.getElementById('help-title').textContent = langPack.helpTitle;
document.getElementById('help-note').textContent = langPack.helpNote;
document.getElementById('close-help-btn').textContent = langPack.closeHelpBtn;
document.getElementById('contact-title').textContent = langPack.contactTitle;
document.getElementById('close-contact-btn').textContent = langPack.closeBtn;
viewMoreBtn.textContent = guestListOpen ? langPack.viewLess : langPack.viewMore;
mapLegend.textContent = langPack.mapLegend;
document.getElementById('t-boarding').textContent = langPack.boardingPass;
document.getElementById('lbl-passenger').textContent = langPack.passenger;
document.getElementById('lbl-date').textContent = langPack.date;
document.getElementById('lbl-time').textContent = langPack.time;
document.getElementById('lbl-venue').textContent = langPack.venue;
document.getElementById('lbl-table').textContent = langPack.tableLbl;
document.getElementById('lbl-pax').textContent = langPack.paxLbl;
document.getElementById('expand-label').textContent = langPack.viewLarger;
tPaxUnit.textContent = langPack.paxUnit;
document.getElementById('t-date').textContent = EVENT_INFO.date;
document.getElementById('t-time').textContent = EVENT_INFO.time;
document.getElementById('t-venue').textContent = EVENT_INFO.venue;

const helpStepsList = document.getElementById('help-steps');
helpStepsList.innerHTML = '';
langPack.helpSteps.forEach(stepText => {
const li = document.createElement('li');
li.textContent = stepText;
helpStepsList.appendChild(li);
});
}

// --- SEARCH SUGGESTIONS ---
searchInput.addEventListener('input', function() {
const query = this.value.toLowerCase().trim();
suggestionsBox.innerHTML = '';
if (!query) {
suggestionsBox.style.display = 'none';
return;
}
const filteredNames = uniqueNames.filter(name => name.toLowerCase().includes(query));
if (filteredNames.length > 0) {
filteredNames.forEach(name => {
const div = document.createElement('div');
div.textContent = name;
div.onclick = function() {
searchInput.value = name;
suggestionsBox.style.display = 'none';
searchInput.blur();
displayUserData();          // show the boarding pass straight away
};
suggestionsBox.appendChild(div);
});
suggestionsBox.style.display = 'block';
} else {
suggestionsBox.style.display = 'none';
}
});

searchInput.addEventListener('keydown', function(e) {
if (e.key === 'Enter') { e.preventDefault(); suggestionsBox.style.display = 'none'; searchInput.blur(); displayUserData(); }
});

document.addEventListener('click', function(e) {
if (!searchInput.contains(e.target)) suggestionsBox.style.display = 'none';
});

// --- MODALS ---
function openPlanModal() {
planZoom = 1;
planSvgContainer.style.width = '100%';
popupNameElement.textContent = getDisplayName();
popupTableElement.textContent = getTableMessage();
if (hasLayout()) {
planSvgContainer.innerHTML = buildFloorPlanSVG(state.table, SHOW_ROUTE_IN_PLAN_MODAL && state.table !== null);
planSvgContainer.style.display = 'block';
floorPlanImg.style.display = 'none';
} else if (!dataLoaded) {
planSvgContainer.innerHTML = '<p style="text-align:center;color:#6c757d;padding:40px 0">Loading…</p>';
planSvgContainer.style.display = 'block';
floorPlanImg.style.display = 'none';
} else {
planSvgContainer.style.display = 'none';
floorPlanImg.style.display = '';
}
planModal.style.display = 'flex';
}
// Zoom the big seat plan (useful on phones); the box scrolls when zoomed in
function zoomPlan(step) {
planZoom = Math.min(3, Math.max(1, planZoom + step * 0.5));
planSvgContainer.style.width = (planZoom * 100) + '%';
}

function openHelpModal() { helpModal.style.display = 'flex'; }
function openContactModal() { contactModal.style.display = 'flex'; }

document.onkeydown = function(evt) {
evt = evt || window.event;
if (evt.keyCode == 27) {
planModal.style.display = 'none';
helpModal.style.display = 'none';
contactModal.style.display = 'none';
}
};

function closeOutsideModal(event, id) {
const targetModal = document.getElementById(id);
if (event.target === targetModal) targetModal.style.display = 'none';
}

// --- FIND TABLE ---
function displayUserData() {
if (!dataLoaded) { alert(textLibrary[currentLang].loading); return; }
const selectedName = searchInput.value.trim().toLowerCase();
const langPack = textLibrary[currentLang];
ticket.classList.remove('show');
guestListOpen = false;
state = { guestName: null, table: null, pax: 1, guests: [] };

if (!selectedName || !allData.rows) return;
const tableColumnIndex = allData.headers.findIndex(header => header.toString().trim().toLowerCase() === 'table');
if (tableColumnIndex === -1) {
alert("Error: Could not find a column named 'Table'.");
return;
}
const matchedRow = allData.rows.find(row => row[0].toString().trim().toLowerCase() === selectedName);
if (matchedRow) {
const tableName = String(matchedRow[tableColumnIndex]).trim();
state.guestName = matchedRow[0];
state.table = tableName || 'TBD';
state.guests = tableName ? getGuestsAtTable(tableName, tableColumnIndex) : [];
const paxIdx = allData.headers.findIndex(h => /pax/i.test(String(h)));
state.pax = paxIdx > -1 ? (parseInt(matchedRow[paxIdx], 10) || 1) : 1;
renderResultText();
renderMap();
void ticket.offsetWidth;            // restart the entrance animation
ticket.classList.add('show');
if (window.innerWidth < 900) setTimeout(() => ticket.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
} else {
alert(langPack.alertNoRecord);
}
}

// Everyone on the same table (+ pax if the Seat sheet has a column with "pax" in its header, otherwise 1 each)
function getGuestsAtTable(tableName, tableIdx) {
const paxIdx = allData.headers.findIndex(h => /pax/i.test(String(h)));
return allData.rows
.filter(r => norm(r[tableIdx]) === norm(tableName))
.map(r => ({
name: String(r[0]).trim(),
pax: paxIdx > -1 ? (parseInt(r[paxIdx], 10) || 1) : 1
}));
}

function renderResultText() {
tName.textContent = state.guestName || '';
tableIconBox.innerHTML = tableIconSVG(state.table);
tPax.textContent = state.pax;
tPaxUnit.textContent = textLibrary[currentLang].paxUnit;
document.getElementById('t-code').textContent = ('TABLE ' + String(state.table || '') + ' ' + String(state.guestName || '')).toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 36);
const hasGuests = state.guests.length > 0;
viewMoreBtn.style.display = hasGuests ? 'block' : 'none';
guestListBox.classList.toggle('open', hasGuests && guestListOpen);
viewMoreBtn.textContent = guestListOpen ? textLibrary[currentLang].viewLess : textLibrary[currentLang].viewMore;
renderGuestList();
}

function renderGuestList() {
const lp = textLibrary[currentLang];
const total = state.guests.reduce((sum, g) => sum + g.pax, 0);
let html = `<div class="guest-list-head">${esc(lp.guestsTitle)} &middot; ${total} ${esc(lp.paxUnit)}</div><ul>`;
state.guests.forEach(g => {
const me = norm(g.name) === norm(state.guestName);
html += `<li class="${me ? 'me' : ''}"><span>${esc(g.name)}</span>` +
`<span class="pax">${g.pax} ${esc(lp.paxUnit)}</span></li>`;
});
html += '</ul>';
guestListBox.innerHTML = html;
}

function toggleGuestList() {
guestListOpen = !guestListOpen;
renderResultText();
}

// Floor plan under the result box (highlight + route from entrance)
function renderMap() {
if (!hasLayout() || state.table === null || !findTable(state.table)) {
miniPlanWrap.style.display = 'none';
return;
}
mapContainer.innerHTML = buildFloorPlanSVG(state.table, true);
mapLegend.textContent = textLibrary[currentLang].mapLegend;
miniPlanWrap.style.display = 'block';
}

// Table icon for the boarding pass: same shape as in the admin layout, label inside
function tableIconSVG(id) {
const t = id ? findTable(id) : null;
const label = String(t ? (t.label || t.id) : (id || '-'));
const rect = t && t.shape === 'rect';
const seats = Math.max(4, Math.min(12, (t && t.seats) || 10));
const fs = label.length <= 2 ? 30 : label.length <= 4 ? 22 : label.length <= 7 ? 15 : 11;
let s = `<svg class="table-icon" viewBox="0 0 100 100" role="img" aria-label="Table ${esc(label)}">` +
`<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9bb4f"/><stop offset="1" stop-color="#a5850c"/></linearGradient></defs>`;
if (rect) {
const top = Math.ceil(seats / 2), bot = seats - top;
for (let i = 0; i < top; i++) s += `<circle cx="${(16 + 68 * (i + 0.5) / top).toFixed(1)}" cy="24" r="5.5" fill="#e8d79a"/>`;
for (let i = 0; i < bot; i++) s += `<circle cx="${(16 + 68 * (i + 0.5) / bot).toFixed(1)}" cy="76" r="5.5" fill="#e8d79a"/>`;
s += `<rect x="12" y="32" width="76" height="36" rx="9" fill="url(#tg)" stroke="#7a6208" stroke-width="2"/>`;
} else {
for (let i = 0; i < seats; i++) {
const a = (2 * Math.PI * i) / seats - Math.PI / 2;
s += `<circle cx="${(50 + 41 * Math.cos(a)).toFixed(1)}" cy="${(50 + 41 * Math.sin(a)).toFixed(1)}" r="6" fill="#e8d79a"/>`;
}
s += `<circle cx="50" cy="50" r="31" fill="url(#tg)" stroke="#7a6208" stroke-width="2"/>`;
}
s += `<text x="50" y="51" text-anchor="middle" dominant-baseline="middle" font-family="-apple-system, Segoe UI, Roboto, Arial, sans-serif" font-size="${fs}" font-weight="800" fill="#fff">${esc(label)}</text></svg>`;
return s;
}

// --- FLOOR PLAN (SVG) ---
function findTable(id) {
return layout && layout.tables ? layout.tables.find(t => norm(t.id) === norm(id)) : null;
}

function buildFloorPlanSVG(highlightId, withRoute, exportScale) {
const L = layout;
const hl = highlightId !== null && highlightId !== undefined ? findTable(highlightId) : null;
const sz = exportScale ? ` width="${L.w * exportScale}" height="${L.h * exportScale}"` : '';
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}"${sz} font-family="Arial, Helvetica, sans-serif">`;
s += `<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#e03131"/></marker></defs>`;
s += `<style>@keyframes dash{to{stroke-dashoffset:-36}}.route{animation:dash 1.2s linear infinite}@keyframes pulse{50%{opacity:.25}}.pulse{animation:pulse 1.4s ease-in-out infinite}</style>`;
s += `<rect width="${L.w}" height="${L.h}" rx="12" fill="#fafafa" stroke="#dee2e6"/>`;
(L.decor || []).forEach(d => { s += carpetSVG(d); });
if (L.stage) s += labelBox(L.stage, '#e9ecef', '#495057', '#ced4da');
if (L.entrance) s += labelBox(L.entrance, '#212529', '#ffffff', '#212529');

L.tables.forEach(t => { if (t !== hl) s += tableSVG(t, false); });

if (hl && withRoute) {
const pts = findRoute(L, hl);
if (pts) s += walkerSVG(pts);
}
if (hl) s += tableSVG(hl, true);

return s + '</svg>';
}

// Little person that walks entrance -> table, pauses, fades, loops
function walkerSVG(pts) {
let len = 0;
for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
const SPEED = 120;                       // floor units per second (lower = slower)
const walk = Math.max(3, len / SPEED);
const total = walk + 1.5;                // 1.5s pause at the table before looping
const f = (walk / total).toFixed(3);
const d = 'M' + pts.map(p => p.join(',')).join(' L');
return `<g>
   <g>
     <ellipse cx="0" cy="12" rx="9" ry="3" fill="#000" opacity=".18"/>
     <rect x="-7" y="-6" width="14" height="18" rx="7" fill="#e03131" stroke="#fff" stroke-width="2"/>
     <circle cx="0" cy="-13" r="7" fill="#e03131" stroke="#fff" stroke-width="2"/>
     <animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0" dur="0.5s" repeatCount="indefinite"/>
   </g>
   <animateMotion dur="${total.toFixed(1)}s" repeatCount="indefinite" path="${d}" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${f};1"/>
   <animate attributeName="opacity" values="1;1;0" keyTimes="0;${f};1" dur="${total.toFixed(1)}s" repeatCount="indefinite"/>
 </g>`;
}

function carpetSVG(d) {
let cx = d.x + d.w / 2, cy = d.y + d.h / 2;
const col = /^#[0-9a-f]{6}$/i.test(d.color || '') ? d.color : '#c92a2a';
const n = parseInt(col.slice(1), 16);
const light = (((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000) > 150;
const attrs = ` fill="${col}" fill-opacity=".85" stroke="rgba(0,0,0,.25)" stroke-width="1.5"`;
let shp;
if (d.shape === 'freeform' && Array.isArray(d.pts) && d.pts.length > 2) {
let a = 0, sx = 0, sy = 0;
for (let i = 0; i < d.pts.length; i++) {
const p = d.pts[i], q = d.pts[(i + 1) % d.pts.length], f = p[0] * q[1] - q[0] * p[1];
a += f; sx += (p[0] + q[0]) * f; sy += (p[1] + q[1]) * f;
}
if (Math.abs(a) > 1e-6) { cx = d.x + sx / (3 * a); cy = d.y + sy / (3 * a); }
shp = `<polygon transform="translate(${d.x} ${d.y})" points="${d.pts.map(q => q.join(',')).join(' ')}" stroke-linejoin="round"${attrs}/>`;
} else if (d.shape === 'oval') {
shp = `<ellipse cx="${cx}" cy="${cy}" rx="${d.w / 2}" ry="${d.h / 2}"${attrs}/>`;
} else {
const rad = d.shape === 'rounded' ? Math.min(d.radius == null ? 24 : d.radius, Math.min(d.w, d.h) / 2) : 0;
shp = `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="${rad}"${attrs}/>`;
}
const fs = Math.max(12, Math.min(22, Math.min(d.w, d.h) * 0.3));
const txt = d.label ? `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="${fs}" font-weight="600" fill="${light ? '#212529' : '#ffffff'}">${esc(d.label)}</text>` : '';
return `<g transform="rotate(${d.r || 0} ${d.x + d.w / 2} ${d.y + d.h / 2})">${shp}</g>${txt}`;
}

function labelBox(o, fill, textColor, stroke) {
return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` +
`<text x="${o.x + o.w / 2}" y="${o.y + o.h / 2}" text-anchor="middle" dominant-baseline="middle" font-size="18" font-weight="600" fill="${textColor}">${esc(o.label)}</text>`;
}

function tableSVG(t, hl) {
const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
const fill = hl ? '#b59410' : '#ffffff';
const stroke = hl ? '#7a6208' : '#adb5bd';
const txt = hl ? '#ffffff' : '#495057';
const seatFill = hl ? '#d9c35b' : '#ced4da';
let out = t.r ? `<g transform="rotate(${t.r} ${cx} ${cy})">` : '';

if (hl) {
out += t.shape === 'rect'
? `<rect class="pulse" x="${t.x - 14}" y="${t.y - 22}" width="${t.w + 28}" height="${t.h + 44}" rx="18" fill="#b59410" opacity=".35"/>`
: `<ellipse class="pulse" cx="${cx}" cy="${cy}" rx="${t.w / 2 + 20}" ry="${t.h / 2 + 20}" fill="#b59410" opacity=".35"/>`;
}

const n = t.seats || 0;
if (t.shape === 'rect') {
const top = Math.ceil(n / 2), bot = n - top;
for (let i = 0; i < top; i++) out += `<circle cx="${(t.x + t.w * (i + 0.5) / top).toFixed(1)}" cy="${t.y - 8}" r="5" fill="${seatFill}"/>`;
for (let i = 0; i < bot; i++) out += `<circle cx="${(t.x + t.w * (i + 0.5) / bot).toFixed(1)}" cy="${t.y + t.h + 8}" r="5" fill="${seatFill}"/>`;
} else {
for (let i = 0; i < n; i++) {
const a = (2 * Math.PI * i) / n - Math.PI / 2;
out += `<circle cx="${(cx + (t.w / 2 + 9) * Math.cos(a)).toFixed(1)}" cy="${(cy + (t.h / 2 + 9) * Math.sin(a)).toFixed(1)}" r="5" fill="${seatFill}"/>`;
}
}

out += t.shape === 'rect'
? `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${hl ? 4 : 2}"/>`
: `<ellipse cx="${cx}" cy="${cy}" rx="${t.w / 2}" ry="${t.h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="${hl ? 4 : 2}"/>`;

const fs = Math.max(12, Math.min(t.w, t.h) * 0.38);
if (t.r) out += '</g>';
out += `<text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="middle" font-size="${fs}" font-weight="700" fill="${txt}">${esc(t.label || t.id)}</text>`;
return out;
}

// Shortest route from the entrance to the table that walks around other tables and the stage
// (A* on a 10px grid, small penalty for turns so the path stays tidy)
function bbox(t) {
const r = (t.r || 0) * Math.PI / 180;
if (!r) return t;
const c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
const w = t.w * c + t.h * s, h = t.w * s + t.h * c;
return { x: t.x + t.w / 2 - w / 2, y: t.y + t.h / 2 - h / 2, w: w, h: h };
}

// Is point (x, y) on / within `pad` of a carpet?
function inCarpet(d, x, y, pad) {
  if (d.shape === 'freeform' && Array.isArray(d.pts) && d.pts.length > 2) {
    const px = x - d.x, py = y - d.y, P = d.pts;
    let inside = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i], b = P[j];
      if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
      let t = len2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      if (Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy)) <= pad) return true;
    }
    return inside;
  }
  const th = -(d.r || 0) * Math.PI / 180, cx = d.x + d.w / 2, cy = d.y + d.h / 2;
  const u = (x - cx) * Math.cos(th) - (y - cy) * Math.sin(th);
  const v = (x - cx) * Math.sin(th) + (y - cy) * Math.cos(th);
  if (d.shape === 'oval') return (u / (d.w / 2 + pad)) ** 2 + (v / (d.h / 2 + pad)) ** 2 <= 1;
  return Math.abs(u) <= d.w / 2 + pad && Math.abs(v) <= d.h / 2 + pad;
}

// Route that stays off the carpets. If the carpets make that impossible
// (e.g. an aisle splits the room), it falls back to crossing them as little as possible.
function findRoute(L, target) {
  return routeAStar(L, target, false) || routeAStar(L, target, true);
}

function routeAStar(L, target, crossCarpet) {
const ent = L.entrance;
if (!ent) return null;
const S = 10, cols = Math.ceil(L.w / S), rows = Math.ceil(L.h / S);
const blocked = new Uint8Array(cols * rows);
const mark = (o, pad) => {
const c0 = Math.max(0, Math.floor((o.x - pad) / S)), c1 = Math.min(cols - 1, Math.floor((o.x + o.w + pad) / S));
const r0 = Math.max(0, Math.floor((o.y - pad) / S)), r1 = Math.min(rows - 1, Math.floor((o.y + o.h + pad) / S));
for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) blocked[r * cols + c] = 1;
};
L.tables.forEach(t => { if (t !== target) mark(bbox(t), 16); });
if (L.stage) mark(L.stage, 4);

  // carpets: cells the walker should not step on (free zone around the entrance and the target table)
  const carpet = new Uint8Array(cols * rows);
  const tb = bbox(target);
  const near = (o, x, y, pad) => x >= o.x - pad && x <= o.x + o.w + pad && y >= o.y - pad && y <= o.y + o.h + pad;
  (L.decor || []).forEach(d => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * S + S / 2, y = r * S + S / 2;
      if (inCarpet(d, x, y, 6) && !near(ent, x, y, 20) && !near(tb, x, y, 30)) carpet[r * cols + c] = 1;
    }
  });
  if (!crossCarpet) for (let i = 0; i < carpet.length; i++) if (carpet[i]) blocked[i] = 1;

const cellOf = (x, y) => Math.min(rows - 1, Math.max(0, Math.floor(y / S))) * cols + Math.min(cols - 1, Math.max(0, Math.floor(x / S)));
const start = cellOf(ent.x + ent.w / 2, ent.y + ent.h / 2);
const goal = cellOf(target.x + target.w / 2, target.y + target.h / 2);
blocked[start] = 0;

const gx = goal % cols, gy = Math.floor(goal / cols);
const hFn = c => Math.abs(c % cols - gx) + Math.abs(Math.floor(c / cols) - gy);
const key = (c, d) => c * 5 + d + 1;
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const best = new Map(), came = new Map(), heap = [];
const push = n => {
heap.push(n);
let i = heap.length - 1;
while (i > 0) {
const p = (i - 1) >> 1;
if (heap[p][0] <= heap[i][0]) break;
[heap[p], heap[i]] = [heap[i], heap[p]];
i = p;
}
};
const pop = () => {
const top = heap[0], last = heap.pop();
if (heap.length) {
heap[0] = last;
let i = 0;
for (;;) {
const l = 2 * i + 1, r = l + 1;
let m = i;
if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
if (m === i) break;
[heap[m], heap[i]] = [heap[i], heap[m]];
i = m;
}
}
return top;
};

best.set(key(start, -1), 0);
push([hFn(start), 0, start, -1]);
let endKey = null;
while (heap.length) {
const [, g, c, d] = pop();
if (g > (best.has(key(c, d)) ? best.get(key(c, d)) : Infinity)) continue;
if (c === goal) { endKey = key(c, d); break; }
for (let nd = 0; nd < 4; nd++) {
const nx = c % cols + dirs[nd][0], ny = Math.floor(c / cols) + dirs[nd][1];
if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
const nc = ny * cols + nx;
if (blocked[nc]) continue;
      const ng = g + 1 + (d !== -1 && d !== nd ? 4 : 0) + (carpet[nc] ? 25 : 0);
const nk = key(nc, nd);
if (ng < (best.has(nk) ? best.get(nk) : Infinity)) {
best.set(nk, ng);
came.set(nk, key(c, d));
push([ng + hFn(nc), ng, nc, nd]);
}
}
}
if (endKey === null) return null;

const cells = [];
for (let k = endKey; k !== undefined; k = came.get(k)) cells.push(Math.floor(k / 5));
cells.reverse();

  // stop the arrow just before the table (and its seats)
const m = 12;
const inTarget = (x, y) => x >= tb.x - m && x <= tb.x + tb.w + m && y >= tb.y - m && y <= tb.y + tb.h + m;
const pts = [];
for (const c of cells) {
const x = (c % cols) * S + S / 2, y = Math.floor(c / cols) * S + S / 2;
if (inTarget(x, y)) break;
pts.push([x, y]);
}
if (pts.length < 2) return null;

  // drop points that sit on a straight line
const out = [pts[0]];
for (let i = 1; i < pts.length - 1; i++) {
const a = pts[i - 1], b = pts[i], c = pts[i + 1];
if ((b[0] - a[0]) * (c[1] - b[1]) !== (b[1] - a[1]) * (c[0] - b[0])) out.push(b);
}
out.push(pts[pts.length - 1]);
return out;
}

// --- DOWNLOAD PASS (draws the same boarding pass as on screen, without the walking person) ---
const PLANE_PATH = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";
const HEART_PATH = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace';

function loadSvgImage(svgString) {
return new Promise((resolve, reject) => {
if (!/xmlns=/.test(svgString)) svgString = svgString.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
const img = new Image();
img.onload = () => resolve(img);
img.onerror = reject;
img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
});
}

function txt(ctx, text, x, y, font, color, align, spacing) {
ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
if ('letterSpacing' in ctx) ctx.letterSpacing = (spacing || 0) + 'px';
ctx.fillText(text, x, y);
if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}
function wrapLines(ctx, text, font, maxW) {
ctx.font = font;
const words = String(text).split(/\s+/), lines = [];
let line = '';
words.forEach(w => {
const test = line ? line + ' ' + w : w;
if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
});
if (line) lines.push(line);
return lines;
}
function rrect(ctx, x, y, w, h, r) {
ctx.beginPath();
ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function icon(ctx, path, x, y, size, color, rotateDeg) {
ctx.save(); ctx.translate(x, y);
if (rotateDeg) { ctx.translate(size / 2, size / 2); ctx.rotate(rotateDeg * Math.PI / 180); ctx.translate(-size / 2, -size / 2); }
ctx.scale(size / 24, size / 24); ctx.fillStyle = color; ctx.fill(new Path2D(path)); ctx.restore();
}
// Ticket outline with half-circle notches at the tear line
function ticketPath(ctx, x, y, w, h, r, tearY, n) {
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.arcTo(x + w, y, x + w, y + h, r);
ctx.lineTo(x + w, tearY - n);
ctx.arc(x + w, tearY, n, -Math.PI / 2, Math.PI / 2, true);
ctx.arcTo(x + w, y + h, x, y + h, r);
ctx.arcTo(x, y + h, x, y, r);
ctx.lineTo(x, tearY + n);
ctx.arc(x, tearY, n, Math.PI / 2, -Math.PI / 2, true);
ctx.arcTo(x, y, x + w, y, r);
ctx.closePath();
}

async function buildPassCanvas() {
const lp = textLibrary[currentLang];
const S = 2.5;                         // export scale (480 wide -> 1200 px)
const W = 480, X = 20, TW = 440, P = 22; // page width, ticket x, ticket width, inner padding
const inner = TW - P * 2;

// measure first so the canvas height fits the content
const probe = document.createElement('canvas').getContext('2d');
const nameFont = `700 21px ${SANS}`;
const nameLines = wrapLines(probe, state.guestName || '', nameFont, inner);
const hasPlan = hasLayout() && state.table !== null && !!findTable(state.table);
const planW = TW - 32, planH = hasPlan ? planW * layout.h / layout.w : 0;

const top = 20;
const yName = top + 152;
const yFields = yName + (nameLines.length - 1) * 26 + 34;
const ySeat = yFields + 44;
const seatH = 150;
const tearY = ySeat + seatH + 26;
const yPlan = tearY + 22;
const yBar = yPlan + (hasPlan ? planH + 22 : 6);
const ticketBottom = yBar + 70;
const H = ticketBottom + 56;

const canvas = document.createElement('canvas');
canvas.width = W * S; canvas.height = Math.ceil(H * S);
const ctx = canvas.getContext('2d');
ctx.scale(S, S);

// background: pastel blue -> lilac -> pink, with soft blobs
const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
bg.addColorStop(0, '#eaf2fd'); bg.addColorStop(0.5, '#f3f1fa'); bg.addColorStop(1, '#fcedf3');
ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
[[40, 40, 260, 'rgba(169,203,245,.55)'], [W - 30, H - 40, 260, 'rgba(247,188,208,.55)'], [W * 0.8, H * 0.45, 200, 'rgba(201,216,255,.40)']].forEach(([cx, cy, r, c]) => {
const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)');
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
});

// ticket body
ctx.save();
ctx.shadowColor = 'rgba(31,38,56,.14)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
ticketPath(ctx, X, top, TW, ticketBottom - top, 24, tearY, 13);
ctx.fillStyle = 'rgba(255,255,255,.80)'; ctx.fill();
ctx.restore();
ticketPath(ctx, X, top, TW, ticketBottom - top, 24, tearY, 13);
ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.2; ctx.stroke();

const L0 = X + P, R0 = X + TW - P;
const gold = '#b59410', goldDeep = '#7a6208', ink = '#15171c', muted = '#6b7280', faint = '#9aa1ad', pink = '#e8799b';

// header
icon(ctx, PLANE_PATH, L0, top + 19, 14, gold);
txt(ctx, lp.boardingPass, L0 + 20, top + 31, `800 11px ${SANS}`, goldDeep, 'left', 2.4);
const tag = (document.querySelector('.t-tag') || {}).textContent || '';
txt(ctx, tag, R0, top + 31, `500 11px ${MONO}`, muted, 'right', 1);

// route  MAL ♥ FIRA
const codes = [...document.querySelectorAll('.t-city .code')].map(e => e.textContent);
const subs = [...document.querySelectorAll('.t-city .sub')].map(e => e.textContent);
txt(ctx, codes[0] || 'MAL', L0, top + 84, `800 31px ${SANS}`, ink, 'left', -0.5);
txt(ctx, codes[1] || 'FIRA', R0, top + 84, `800 31px ${SANS}`, ink, 'right', -0.5);
txt(ctx, subs[0] || '', L0, top + 103, `400 11.5px ${SANS}`, muted, 'left');
txt(ctx, subs[1] || '', R0, top + 103, `400 11.5px ${SANS}`, muted, 'right');
ctx.font = `800 31px ${SANS}`;
const lx1 = L0 + ctx.measureText(codes[0] || 'MAL').width + 14, lx2 = R0 - ctx.measureText(codes[1] || 'FIRA').width - 14;
const midX = (lx1 + lx2) / 2, lineY = top + 73;
ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = 'rgba(232,121,155,.6)'; ctx.lineWidth = 1.5;
ctx.beginPath(); ctx.moveTo(lx1, lineY); ctx.lineTo(midX - 18, lineY); ctx.moveTo(midX + 18, lineY); ctx.lineTo(lx2, lineY); ctx.stroke(); ctx.restore();
icon(ctx, HEART_PATH, midX - 12, lineY - 12, 24, pink);

// passenger
txt(ctx, lp.passenger.toUpperCase(), L0, yName - 26, `700 9.5px ${SANS}`, faint, 'left', 1.6);
nameLines.forEach((ln, i) => txt(ctx, ln, L0, yName + i * 26, nameFont, ink));

// date / time / venue
const colW = inner / 3;
[[lp.date, EVENT_INFO.date], [lp.time, EVENT_INFO.time], [lp.venue, EVENT_INFO.venue]].forEach(([l, v], i) => {
const cx = L0 + colW * i;
txt(ctx, l.toUpperCase(), cx, yFields, `700 9.5px ${SANS}`, faint, 'left', 1.6);
const vl = wrapLines(ctx, v, `600 12.5px ${MONO}`, colW - 8);
vl.forEach((t, k) => txt(ctx, t, cx, yFields + 18 + k * 15, `600 12.5px ${MONO}`, ink));
});

// seat row: table icon | pax
rrect(ctx, L0, ySeat, inner, seatH, 18);
ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
ctx.strokeStyle = 'rgba(21,23,28,.06)'; ctx.lineWidth = 1; ctx.stroke();
const half = inner / 2;
ctx.fillStyle = 'rgba(21,23,28,.10)'; ctx.fillRect(L0 + half, ySeat + 18, 1, seatH - 36);
txt(ctx, lp.tableLbl.toUpperCase(), L0 + half / 2, ySeat + 24, `700 9.5px ${SANS}`, faint, 'center', 1.6);
const tIcon = await loadSvgImage(tableIconSVG(state.table));
ctx.drawImage(tIcon, L0 + half / 2 - 50, ySeat + 34, 100, 100);
const px = L0 + half + half / 2;
txt(ctx, lp.paxLbl.toUpperCase(), px, ySeat + 40, `700 9.5px ${SANS}`, faint, 'center', 1.6);
txt(ctx, String(state.pax), px, ySeat + 100, `800 54px ${SANS}`, ink, 'center', -2);
txt(ctx, lp.paxUnit, px, ySeat + 124, `600 12px ${SANS}`, muted, 'center');

// tear line
ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(21,23,28,.18)'; ctx.lineWidth = 2;
ctx.beginPath(); ctx.moveTo(X + 22, tearY); ctx.lineTo(X + TW - 22, tearY); ctx.stroke(); ctx.restore();

// seat plan (still image, no walking person)
if (hasPlan) {
const px0 = X + 16;
rrect(ctx, px0, yPlan, planW, planH, 16);
ctx.fillStyle = '#ffffff'; ctx.fill();
const plan = await loadSvgImage(buildFloorPlanSVG(state.table, false, 3));
ctx.save(); rrect(ctx, px0, yPlan, planW, planH, 16); ctx.clip();
ctx.drawImage(plan, px0, yPlan, planW, planH);
ctx.restore();
}

// barcode
let bx = L0 + 6;
const pattern = [2, 2, 1, 3, 3, 1, 1, 4, 2, 1, 1, 2, 3, 2, 1, 1];
let k = 0, dark = true;
ctx.fillStyle = 'rgba(21,23,28,.82)';
while (bx < R0 - 6) {
const w = pattern[k % pattern.length]; k++;
if (dark) ctx.fillRect(bx, yBar, Math.min(w, R0 - 6 - bx), 38);
bx += w; dark = !dark;
}
const code = (document.getElementById('t-code') || {}).textContent || '';
txt(ctx, code, X + TW / 2, yBar + 56, `500 10px ${MONO}`, muted, 'center', 3);

// footer
txt(ctx, '#MALamarFIRA', W / 2, ticketBottom + 34, `700 11px ${SANS}`, gold, 'center', 1.5);

return canvas;
}

function savePassCanvas(canvas) {
const fileName = 'Boarding_Pass_' + getDisplayName().replace(/[^a-z0-9]/gi, '_') + '.png';
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
(navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform));

canvas.toBlob(async function(blob) {
if (!blob) { alert("Could not create the pass. Please take a screenshot instead."); return; }
const file = new File([blob], fileName, { type: 'image/png' });

// Phones: open the share sheet -> "Save Image" / Photos / Gallery
if (isMobile && navigator.canShare && navigator.canShare({ files: [file] })) {
try {
await navigator.share({ files: [file], title: getDisplayName() });
return;
} catch (err) {
if (err && err.name === 'AbortError') return;   // guest closed the sheet
}
}

// Phone without share support (e.g. in-app browsers): show image to press and hold
if (isMobile) { showPassOverlay(URL.createObjectURL(blob)); return; }

// Desktop: normal download
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url; a.download = fileName;
document.body.appendChild(a); a.click(); document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 5000);
}, 'image/png');
}

function showPassOverlay(url) {
const o = document.createElement('div');
o.style.cssText = 'position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
o.innerHTML = '<img src="' + url + '" style="max-width:100%;max-height:75vh;border-radius:12px">' +
'<p style="color:#fff;font-size:14px;text-align:center;margin:14px 0">Press and hold the image, then choose "Save to Photos" / "Download image"</p>' +
'<button style="padding:10px 28px;border:none;border-radius:10px;font-size:15px">Close</button>';
o.querySelector('button').onclick = () => document.body.removeChild(o);
document.body.appendChild(o);
}

async function downloadSeatingPassImage() {
const lp = textLibrary[currentLang];
if (!dataLoaded) { alert(lp.loading); return; }
if (state.table === null) { alert(lp.fallbackStatus); return; }   // pass needs a guest
try {
savePassCanvas(await buildPassCanvas());
} catch (err) {
console.error(err);
alert("Could not create the pass. Please take a screenshot instead.");
}
}
