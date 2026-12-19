// --- CONFIGURATION ---
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyVwQL48uk27ApqlWu71qcm-12xilkSkiULCKOAAo0ZKWfAbSok9UGa9PhDByGm0I93/exec";

// Route from entrance: always shown under the result box; set true to also show it in the Seat Plan popup / downloaded pass
const SHOW_ROUTE_IN_PLAN_MODAL = false;
const SHOW_ROUTE_IN_PASS = false;

let allData = { headers: [], rows: [] };
let layout = null;
let uniqueNames = [];
let currentLang = 'EN';

// What the guest found (language independent; text is rebuilt from this)
let state = { guestName: null, table: null, guests: [] };
let guestListOpen = false;

const textLibrary = {
  EN: {
    mainHeading: "Find Your Seat",
    placeholder: "Type your name...",
    findBtn: "Find Table",
    linkHelp: "How To Use",
    closeHelpBtn: "Got it!",
    linkPlan: "Seat Plan",
    linkMissing: "Missing?",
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
    mapLegend: "Follow the walking guide from the entrance to your table",
    kicker: "Seat check-in", ticketBoarding: "BOARDING PASS", ticketFrom: "From", ticketTo: "To", ticketEntrance: "Entrance",
    ticketTable: "Table", ticketGuest: "Guest", ticketPax: "Pax", ticketStatus: "Status", ticketConfirmed: "CONFIRMED", ticketRoute: "Your route"
  },
  BM: {
    mainHeading: "Cari Tempat Duduk Anda",
    placeholder: "Taip nama anda...",
    findBtn: "Cari Meja",
    linkHelp: "Cara Penggunaan",
    closeHelpBtn: "Faham!",
    linkPlan: "Pelan Tempat Duduk",
    linkMissing: "Tiada?",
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
    mapLegend: "Ikut pemandu yang berjalan dari pintu masuk ke meja anda",
    kicker: "Daftar masuk tempat duduk", ticketBoarding: "BOARDING PASS", ticketFrom: "Dari", ticketTo: "Ke", ticketEntrance: "Pintu masuk",
    ticketTable: "Meja", ticketGuest: "Tetamu", ticketPax: "Orang", ticketStatus: "Status", ticketConfirmed: "DISAHKAN", ticketRoute: "Laluan anda"
  },
  SWK: {
    mainHeading: "Carik Meja Kitak",
    placeholder: "Taip nama kitak...",
    findBtn: "Carik Meja",
    linkHelp: "Camne Guna",
    closeHelpBtn: "Faham dah!",
    linkPlan: "Pelan Tempat Dudok",
    linkMissing: "Sikda?",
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
    mapLegend: "Ikut orang bejalan tok dari pintu masok ke meja kitak",
    kicker: "Daftar masok tempat dudok", ticketBoarding: "BOARDING PASS", ticketFrom: "Dari", ticketTo: "Ke", ticketEntrance: "Pintu masok",
    ticketTable: "Meja", ticketGuest: "Pengunjung", ticketPax: "Orang", ticketStatus: "Status", ticketConfirmed: "DAH CONFIRM", ticketRoute: "Jalan kitak"
  }
};

const searchInput = document.getElementById('search-input');
const suggestionsBox = document.getElementById('suggestions-box');
const seatingDisplay = document.getElementById('seating-display');
const userAssignmentText = document.getElementById('user-assignment');
const viewMoreBtn = document.getElementById('view-more-btn');
const guestListBox = document.getElementById('guest-list');
const mapCard = document.getElementById('map-card');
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
    .catch(err => console.error("Error loading Sheet rows securely:", err));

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
  document.getElementById('close-plan-btn').textContent = langPack.closeBtn;
  document.getElementById('download-pass-btn').textContent = langPack.downloadPassBtn;
  document.getElementById('help-title').textContent = langPack.helpTitle;
  document.getElementById('help-note').textContent = langPack.helpNote;
  document.getElementById('close-help-btn').textContent = langPack.closeHelpBtn;
  document.getElementById('contact-title').textContent = langPack.contactTitle;
  document.getElementById('close-contact-btn').textContent = langPack.closeBtn;
  viewMoreBtn.textContent = guestListOpen ? langPack.viewLess : langPack.viewMore;
  mapLegend.textContent = langPack.mapLegend;
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText('kicker', langPack.kicker);
  setText('t-boarding', langPack.ticketBoarding);
  setText('t-from', langPack.ticketFrom);
  setText('t-to', langPack.ticketTo);
  setText('t-entrance', langPack.ticketEntrance);
  setText('t-tablelbl', langPack.ticketTable);
  setText('t-guest', langPack.ticketGuest);
  setText('t-pax', langPack.ticketPax);
  setText('t-status', langPack.ticketStatus);
  setText('ticket-status', langPack.ticketConfirmed);
  setText('t-route', langPack.ticketRoute);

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
      };
      suggestionsBox.appendChild(div);
    });
    suggestionsBox.style.display = 'block';
  } else {
    suggestionsBox.style.display = 'none';
  }
});

document.addEventListener('click', function(e) {
  if (!searchInput.contains(e.target)) suggestionsBox.style.display = 'none';
});

// --- MODALS ---
function openPlanModal() {
  popupNameElement.textContent = getDisplayName();
  popupTableElement.textContent = getTableMessage();
  if (hasLayout()) {
    planSvgContainer.innerHTML = buildFloorPlanSVG(state.table, SHOW_ROUTE_IN_PLAN_MODAL && state.table !== null);
    planSvgContainer.style.display = 'block';
    floorPlanImg.style.display = 'none';
  } else {
    planSvgContainer.style.display = 'none';
    floorPlanImg.style.display = '';
  }
  planModal.style.display = 'flex';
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
  const selectedName = searchInput.value.trim().toLowerCase();
  const langPack = textLibrary[currentLang];
  seatingDisplay.style.display = 'none';
  mapCard.style.display = 'none';
  userAssignmentText.textContent = '';
  guestListOpen = false;
  state = { guestName: null, table: null, guests: [] };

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
    renderResultText();
    seatingDisplay.style.display = 'block';
    renderMap();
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
  userAssignmentText.textContent = getTableMessage();
  const hasGuests = state.guests.length > 0;
  viewMoreBtn.style.display = hasGuests ? 'inline-block' : 'none';
  guestListBox.classList.toggle('open', hasGuests && guestListOpen);
  viewMoreBtn.textContent = guestListOpen ? textLibrary[currentLang].viewLess : textLibrary[currentLang].viewMore;
  renderTicket();
  renderGuestList();
}

function getPaxFor(name) {
  const paxIdx = allData.headers.findIndex(h => /pax/i.test(String(h)));
  if (paxIdx === -1) return 1;
  const row = allData.rows.find(r => norm(r[0]) === norm(name));
  return row ? (parseInt(row[paxIdx], 10) || 1) : 1;
}

// Fill in the boarding pass
function renderTicket() {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const tableText = state.table === null ? '—' : String(state.table);
  set('ticket-name', state.guestName || '—');
  set('ticket-table', tableText);
  set('ticket-pax', state.guestName ? getPaxFor(state.guestName) : '—');
  const tEl = document.getElementById('ticket-table');
  if (tEl) tEl.classList.toggle('long', tableText.length > 3);
  drawBarcode((state.guestName || '') + '|' + tableText);
}

// Decorative barcode, different for every guest
function drawBarcode(seed) {
  const el = document.getElementById('ticket-barcode');
  if (!el) return;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  if (!h) h = 1;
  const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  let x = 0, bars = '';
  while (x < 230) {
    const w = 1 + Math.floor(rnd() * 3), gap = 1 + Math.floor(rnd() * 3);
    bars += `<rect x="${x}" y="0" width="${w}" height="40"/>`;
    x += w + gap;
  }
  el.innerHTML = `<svg viewBox="0 0 ${x} 40" preserveAspectRatio="none" fill="#0b0b0c">${bars}</svg>`;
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
    mapCard.style.display = 'none';
    return;
  }
  mapContainer.innerHTML = buildFloorPlanSVG(state.table, true);
  mapLegend.textContent = textLibrary[currentLang].mapLegend;
  mapCard.style.display = 'block';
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
  s += `<style>@keyframes pulse{50%{opacity:.25}}.pulse{animation:pulse 1.4s ease-in-out infinite}</style>`;
  s += `<rect width="${L.w}" height="${L.h}" rx="12" fill="#ffffff" stroke="#e2e2e6" stroke-width="2"/>`;

  (L.decor || []).forEach(d => { s += carpetSVG(d); });
  if (L.stage) s += labelBox(L.stage, '#ececef', '#2a2a2d', '#d2d2d7');
  if (L.entrance) s += labelBox(L.entrance, '#0b0b0c', '#ffffff', '#0b0b0c');

  L.tables.forEach(t => { if (t !== hl) s += tableSVG(t, false); });
  if (hl) s += tableSVG(hl, true);

  if (hl && withRoute) {
    const pts = findRoute(L, hl);
    if (pts) s += walkerSVG(pts);
  }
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
      <circle cx="0" cy="0" r="22" fill="#0b0b0c" opacity=".12"/>
      <ellipse cx="0" cy="12" rx="9" ry="3" fill="#000" opacity=".25"/>
      <rect x="-7" y="-6" width="14" height="18" rx="7" fill="#0b0b0c" stroke="#fff" stroke-width="2"/>
      <circle cx="0" cy="-13" r="7" fill="#0b0b0c" stroke="#fff" stroke-width="2"/>
      <animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0" dur="0.5s" repeatCount="indefinite"/>
    </g>
    <animateMotion dur="${total.toFixed(1)}s" repeatCount="indefinite" path="${d}" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${f};1"/>
    <animate attributeName="opacity" values="1;1;0" keyTimes="0;${f};1" dur="${total.toFixed(1)}s" repeatCount="indefinite"/>
  </g>`;
}

// Carpets / floor areas drawn in the admin portal (rectangle, rounded, oval or freeform outline)
function carpetSVG(d) {
  let cx = d.x + d.w / 2, cy = d.y + d.h / 2;
  const col = /^#[0-9a-f]{6}$/i.test(d.color || '') ? d.color : '#8e8e93';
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
  const fill = hl ? '#0b0b0c' : '#ffffff';
  const stroke = hl ? '#0b0b0c' : '#b9b9c0';
  const txt = hl ? '#ffffff' : '#2a2a2d';
  const seatFill = hl ? '#0b0b0c' : '#dcdce0';
  let out = t.r ? `<g transform="rotate(${t.r} ${cx} ${cy})">` : '';

  if (hl) {
    out += t.shape === 'rect'
      ? `<rect class="pulse" x="${t.x - 14}" y="${t.y - 22}" width="${t.w + 28}" height="${t.h + 44}" rx="18" fill="#0b0b0c" opacity=".16"/>`
      : `<ellipse class="pulse" cx="${cx}" cy="${cy}" rx="${t.w / 2 + 20}" ry="${t.h / 2 + 20}" fill="#0b0b0c" opacity=".16"/>`;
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
  if (t.r) out += '</g>';

  const fs = Math.max(12, Math.min(t.w, t.h) * 0.38);
  out += `<text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="middle" font-size="${fs}" font-weight="700" fill="${txt}">${esc(t.label || t.id)}</text>`;
  return out;
}

// Bounding box of a (possibly rotated) table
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
      // close to an edge also counts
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
      const ng = g + 1 + (d !== -1 && d !== nd ? 4 : 0) + (carpet[nc] ? 25 : 0);   // only matters when crossing is allowed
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

// --- DOWNLOAD PASS ---
function loadSvgImage(svgString) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  });
}

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Shrink the font until the text fits the width
function fitFont(ctx, text, maxW, startSize, weight, family) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 14 && ctx.measureText(text).width > maxW) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

// Maroon + gold boarding-pass style image: name, table and the (highlighted) floor plan
function drawPass(source, imgWidth, imgHeight) {
  const lp = textLibrary[currentLang];
  const u = imgWidth / 1000;
  const pad = 36 * u, inner = 24 * u, headH = 110 * u, topBlock = 250 * u, footH = 80 * u;
  const panelW = imgWidth + inner * 2;
  const panelTop = pad + headH;
  const mapY = panelTop + topBlock;
  const panelH = topBlock + imgHeight + inner;
  const W = Math.round(panelW + pad * 2);
  const H = Math.round(panelTop + panelH + footH);
  const SERIF = '"Inter", -apple-system, "Helvetica Neue", Arial, sans-serif';
  const SANS = SERIF;

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#3a3a3e'); bg.addColorStop(1, '#050506');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.1, 0, W * 0.85, H * 0.1, W * 0.7);
  glow.addColorStop(0, 'rgba(255,255,255,.22)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 2 * u;
  rrect(ctx, 14 * u, 14 * u, W - 28 * u, H - 28 * u, 26 * u);
  ctx.stroke();

  // header
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${36 * u}px ${SERIF}`;
  ctx.fillText('MALamarFIRA AIR', pad, pad + 62 * u);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.font = `700 ${22 * u}px ${SANS}`;
  ctx.fillText('BOARDING PASS', W - pad, pad + 60 * u);

  // ticket panel
  const panelBg = ctx.createLinearGradient(0, panelTop, 0, panelTop + panelH);
  panelBg.addColorStop(0, '#ffffff'); panelBg.addColorStop(1, '#ececef');
  ctx.fillStyle = panelBg;
  rrect(ctx, pad, panelTop, panelW, panelH, 28 * u);
  ctx.fill();

  const px = pad + inner, textW = panelW - inner * 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7b7b82';
  ctx.font = `700 ${20 * u}px ${SANS}`;
  ctx.fillText(String(lp.ticketGuest).toUpperCase(), px, panelTop + 62 * u);

  ctx.fillStyle = '#0b0b0c';
  fitFont(ctx, getDisplayName(), textW, 60 * u, '800', SERIF);
  ctx.fillText(getDisplayName(), px, panelTop + 134 * u);

  ctx.fillStyle = '#3a3a3d';
  fitFont(ctx, getTableMessage(), textW, 38 * u, '600', SERIF);
  ctx.fillText(getTableMessage(), px, panelTop + 196 * u);

  ctx.setLineDash([14 * u, 10 * u]);
  ctx.strokeStyle = 'rgba(11,11,12,.3)';
  ctx.lineWidth = 2 * u;
  ctx.beginPath();
  ctx.moveTo(px, mapY - 28 * u);
  ctx.lineTo(px + textW, mapY - 28 * u);
  ctx.stroke();
  ctx.setLineDash([]);

  // floor plan
  ctx.save();
  rrect(ctx, px, mapY, imgWidth, imgHeight, 16 * u);
  ctx.clip();
  ctx.drawImage(source, px, mapY, imgWidth, imgHeight);
  ctx.restore();
  ctx.strokeStyle = 'rgba(11,11,12,.15)';
  ctx.lineWidth = 2 * u;
  rrect(ctx, px, mapY, imgWidth, imgHeight, 16 * u);
  ctx.stroke();

  // footer
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.font = `700 ${28 * u}px ${SERIF}`;
  ctx.fillText('#MALamarFIRA', W / 2, panelTop + panelH + 52 * u);

  const fileName = 'Seating_Pass_' + getDisplayName().replace(/[^a-z0-9]/gi, '_') + '.png';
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
  o.style.cssText = 'position:fixed;inset:0;z-index:3000;background:rgba(5,5,6,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
  o.innerHTML = '<img src="' + url + '" style="max-width:100%;max-height:75vh;border-radius:12px;border:1px solid rgba(255,255,255,.35)">' +
    '<p style="color:#fff;font-size:14px;text-align:center;margin:14px 0">Press and hold the image, then choose "Save to Photos" / "Download image"</p>' +
    '<button style="padding:10px 28px;border:none;border-radius:10px;font-size:15px;font-weight:700;background:#fff;color:#0b0b0c">Close</button>';
  o.querySelector('button').onclick = () => document.body.removeChild(o);
  document.body.appendChild(o);
}

async function downloadSeatingPassImage() {
  const langPack = textLibrary[currentLang];

  if (hasLayout()) {
    try {
      const scale = 2;
      const svgString = buildFloorPlanSVG(state.table, SHOW_ROUTE_IN_PASS && state.table !== null, scale);
      const img = await loadSvgImage(svgString);
      drawPass(img, layout.w * scale, layout.h * scale);
    } catch (err) {
      alert("Could not create the pass. Please take a screenshot instead.");
    }
    return;
  }

  // Fallback: old static floor plan image (used until a layout is saved in the admin portal)
  const imgSource = document.getElementById('floor-plan-img');
  if (!imgSource.src || imgSource.src.includes("YOUR_IMAGE_URL_HERE") || imgSource.src.endsWith('/0')) {
    alert(langPack.alertSetUrl);
    return;
  }
  drawPass(imgSource, imgSource.naturalWidth || 800, imgSource.naturalHeight || 600);
}
