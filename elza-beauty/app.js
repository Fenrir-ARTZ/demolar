// Elza Beauty Center demo: hizmet listesi + site içi randevu akışı.
// Demo modunda talep hiçbir yere gönderilmez; satıştan sonra WhatsApp/e-posta bildirimi bağlanır.

const SERVICES = [
  // [id, kategori, ad, min, max]  fiyat yoksa min=null  (kaynak: kolayrandevu, 07.12.2026)
  ["igne-gorusme", "İğneli Epilasyon", "İğneli Epilasyon Ön Görüşme", null],
  ["igne-10", "İğneli Epilasyon", "İğneli Epilasyon · 10 dk", 300, 600],
  ["igne-20", "İğneli Epilasyon", "İğneli Epilasyon · 20 dk", 600, 900],
  ["igne-30", "İğneli Epilasyon", "İğneli Epilasyon · 30 dk", 900, 1200],
  ["igne-40", "İğneli Epilasyon", "İğneli Epilasyon · 40 dk", 1200, 1500],
  ["igne-50", "İğneli Epilasyon", "İğneli Epilasyon · 50 dk", 1500, 1800],
  ["igne-60", "İğneli Epilasyon", "İğneli Epilasyon · 60 dk", 1800, 2100],
  ["igne-80", "İğneli Epilasyon", "İğneli Epilasyon · 80 dk", 2400, 2700],
  ["igne-yuz", "İğneli Epilasyon", "İğneli Epilasyon (Yüz)", null],
  ["igne-vucut", "İğneli Epilasyon", "İğneli Epilasyon (Vücut)", null],
  ["lazer-gorusme", "Lazer Epilasyon", "Lazer Epilasyon Ön Görüşme", null],
  ["lazer-bacak", "Lazer Epilasyon", "Bacak", 800, 4000],
  ["lazer-yarim-bacak", "Lazer Epilasyon", "Yarım Bacak", null],
  ["lazer-tum", "Lazer Epilasyon", "Tüm Vücut", null],
  ["lazer-koltuk", "Lazer Epilasyon", "Koltuk Altı", null],
  ["lazer-bikini", "Lazer Epilasyon", "Bikini Bölgesi", null],
  ["lazer-kol", "Lazer Epilasyon", "Kol", null],
  ["lazer-yarim-kol", "Lazer Epilasyon", "Yarım Kol", null],
  ["lazer-yuz", "Lazer Epilasyon", "Yüz", null],
  ["lazer-dudak", "Lazer Epilasyon", "Dudak Üstü", null],
  ["lazer-cene", "Lazer Epilasyon", "Çene", null],
  ["lazer-boyun", "Lazer Epilasyon", "Boyun", null],
  ["lazer-ense", "Lazer Epilasyon", "Ense", null],
  ["lazer-sirt", "Lazer Epilasyon", "Sırt", null],
  ["lazer-gogus", "Lazer Epilasyon", "Göğüs", null],
  ["lazer-kemer", "Lazer Epilasyon", "Kemer Üstü", null],
  ["hydrafacial", "Cilt Bakımı", "HydraFacial", 1800, 2200],
  ["cilt", "Cilt Bakımı", "Klasik Cilt Bakımı", 1800, 2200],
  ["yosun", "Cilt Bakımı", "Yosun Peeling", 3500, 5000],
  ["dermapen", "Cilt Bakımı", "Dermapen", 4000, 4000],
  ["hifu", "Cilt Bakımı", "Hifu", 7500, 7500],
  ["dermaflash", "Cilt Bakımı", "Dermaflash", null],
  ["magic-crush", "Cilt Bakımı", "Magic Crush", null],
  ["kavitasyon", "Vücut & İncelme", "Kavitasyon", 3500, 3500],
  ["lenf", "Vücut & İncelme", "Lenf Drenaj Masajı", 2500, 2500],
  ["g5", "Vücut & İncelme", "G5 Masajı", 2900, 4500],
  ["bolgesel", "Vücut & İncelme", "Bölgesel İncelme", null],
  ["incelme-paket", "Vücut & İncelme", "İncelme & Sıkılaşma Paketi", 9900, 9900],
  ["zayiflama-paket", "Vücut & İncelme", "Zayıflama Full Paket", 10000, 10000],
  ["kas", "Kaş, Kirpik & Tırnak", "Kaş Alma", 450, 450],
  ["kas-rotus", "Kaş, Kirpik & Tırnak", "Kaş Rötuş", null],
  ["kirpik-lifting", "Kaş, Kirpik & Tırnak", "Kirpik Lifting", 1000, 1000],
  ["ipek-kirpik", "Kaş, Kirpik & Tırnak", "İpek Kirpik", null],
  ["ipek-3d", "Kaş, Kirpik & Tırnak", "3D İpek Kirpik", null],
  ["ipek-bakim", "Kaş, Kirpik & Tırnak", "İpek Kirpik Bakımı", null],
  ["manikur", "Kaş, Kirpik & Tırnak", "Manikür", 550, 550],
  ["protez", "Kaş, Kirpik & Tırnak", "Protez Tırnak", 1100, 1100],
  ["e-hydrafacial", "Erkek", "HydraFacial (Erkek)", 950, 1450],
  ["e-kas", "Erkek", "Kaş Alma (Erkek)", 150, 150],
  ["e-igne", "Erkek", "İğneli Epilasyon (Erkek)", null],
  ["e-lazer", "Erkek", "Lazer Epilasyon (Erkek)", null],
  ["e-dermapen", "Erkek", "Dermapen (Erkek)", 4000, 4000],
  ["e-lenf", "Erkek", "Lenf Drenaj Masajı (Erkek)", 2500, 2500],
].map(([id, cat, name, min, max]) => ({ id, cat, name, min, max: max ?? min }));

const STAFF = [
  { id: "any", name: "Fark etmez", sub: "İlk müsait uzman" },
  { id: "esma", name: "Esma", sub: "Epilasyon uzmanı" },
  { id: "gozde", name: "Gözde", sub: "Epilasyon uzmanı" },
  { id: "sevde", name: "Sevde", sub: "Epilasyon uzmanı" },
  { id: "nur", name: "Nur", sub: "Cilt bakımı" },
];

const OPEN_MIN = 9 * 60, LAST_SLOT_MIN = 18 * 60, STEP_MIN = 30, LEAD_MIN = 60, DAYS_AHEAD = 14;

const tl = n => n.toLocaleString("tr-TR") + " TL";
function formatPrice(s) {
  if (s.min == null) return "Fiyat için danışın";
  return s.min === s.max ? tl(s.min) : `${tl(s.min)} – ${tl(s.max)}`;
}

// Seçilen hizmetlerin tahmini toplamı; fiyatı olmayan varsa open=true.
function estimate(list) {
  let min = 0, max = 0, open = false;
  for (const s of list) { if (s.min == null) open = true; else { min += s.min; max += s.max; } }
  return { min, max, open };
}

// Bir gün için saat dilimleri; bugünse en az LEAD_MIN sonrası seçilebilir.
function buildSlots(day, now) {
  const sameDay = day.toDateString() === now.toDateString();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out = [];
  for (let m = OPEN_MIN; m <= LAST_SLOT_MIN; m += STEP_MIN) {
    const label = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    out.push({ label, disabled: sameDay && m < nowMin + LEAD_MIN });
  }
  return out;
}

// TR cep telefonu: 5xx xxx xx xx (başında 0 veya +90 olabilir)
function normalizePhone(v) {
  let d = String(v).replace(/\D/g, "");
  if (d.startsWith("90") && d.length === 12) d = d.slice(2);
  if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^5\d{9}$/.test(d) ? d : null;
}

if (typeof module !== "undefined") module.exports = { SERVICES, formatPrice, estimate, buildSlots, normalizePhone };

if (typeof document !== "undefined") {
  const $ = s => document.querySelector(s);
  const cats = [...new Set(SERVICES.map(s => s.cat))];
  const byId = Object.fromEntries(SERVICES.map(s => [s.id, s]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---- hizmet listesi (sayfa) ---- */
  let activeCat = cats[0];
  function renderTabs() {
    $("#svcTabs").innerHTML = cats.map(c =>
      `<button class="tab" role="tab" aria-selected="${c === activeCat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }
  function renderList() {
    $("#svcList").innerHTML = SERVICES.filter(s => s.cat === activeCat).map(s =>
      `<li class="svc"><span class="svc-name">${esc(s.name)}</span>
        <span class="svc-price${s.min == null ? " ask" : ""}">${formatPrice(s)}</span>
        <button class="btn btn-ghost" data-book="${s.id}">Randevu</button></li>`).join("");
  }
  $("#svcTabs").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    activeCat = b.dataset.cat; renderTabs(); renderList();
  });
  renderTabs(); renderList();

  /* ---- galeri ---- */
  // Instagram gönderi kapakları, her biri kendi gönderisine gider
  const POSTS = [
    ["00", "reel/DIeA1wrNXh4", "İğneli epilasyon kesin çözüm müdür?"],
    ["04", "reel/Dd9Q-ksNG7W", "HydraFacial cilt bakımı"],
    ["11", "reel/DaN5twyN1ul", "Kalıcı kaş tasarımı"],
    ["10", "reel/DaN7azaNB5U", "İğneli epilasyon kampanyası"],
    ["03", "p/De7PMVzNuNs", "İğneli epilasyon ilerlemesi"],
    ["05", "p/DdExA-MDdQa", "Dövme üzerine epilasyon yapılır mı?"],
    ["08", "reel/Db0sC4vNdNg", "İğneli epilasyon uygulaması"],
    ["07", "reel/DcEl0IwN8gs", "Yüz bölgesinde tüylenme"],
  ];
  $("#gallery").innerHTML = POSTS.map(([n, path, title]) =>
    `<a class="post" href="https://www.instagram.com/elza.beauty0/${path}/" target="_blank" rel="noopener" aria-label="${esc(title)} (Instagram'da aç)">
      <img src="img/ig-${n}.jpg" alt="" loading="lazy" width="360" height="640"><span>▶ İzle</span></a>`).join("");

  /* ---- randevu akışı ---- */
  const TITLES = ["Hizmet seçin", "Uzman seçin", "Gün ve saat", "Bilgileriniz", "Talebiniz alındı"];
  const st = { step: 0, svc: new Set(), staff: "any", day: null, time: null, name: "", phone: "", note: "", kvkk: false };
  let lastFocus = null, query = "";
  const bk = $("#booking"), body = $("#bkBody");

  function days() {
    const out = [], base = new Date(); base.setHours(0, 0, 0, 0);
    for (let i = 0; i < DAYS_AHEAD; i++) { const d = new Date(base); d.setDate(base.getDate() + i); out.push(d); }
    return out;
  }
  const dayFmt = d => d.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });

  function canNext() {
    return [st.svc.size > 0, true, !!(st.day && st.time),
      st.name.trim().length >= 3 && !!normalizePhone(st.phone) && st.kvkk][st.step];
  }

  function render() {
    $("#bkTitle").textContent = TITLES[st.step];
    $("#bkStepLabel").textContent = st.step < 4 ? `Adım ${st.step + 1} / 4` : "Tamamlandı";
    $("#bkBar").style.width = ((st.step + 1) / 4 * 100) + "%";
    body.innerHTML = [stepServices, stepStaff, stepTime, stepInfo, stepDone][st.step]();
    body.scrollTop = 0;
    const done = st.step === 4;
    $("#bkBack").hidden = st.step === 0 || done;
    $("#bkNext").textContent = done ? "Kapat" : st.step === 3 ? "Randevuyu Onayla" : "Devam";
    $("#bkNext").disabled = !done && !canNext();
    renderSum();
  }

  function renderSum() {
    const list = [...st.svc].map(id => byId[id]);
    if (!list.length || st.step === 4) { $("#bkSum").innerHTML = ""; return; }
    const e = estimate(list);
    const price = e.min ? (e.min === e.max ? tl(e.min) : `${tl(e.min)} – ${tl(e.max)}`) + (e.open ? " +" : "") : "Salonda belirlenir";
    $("#bkSum").innerHTML = `<strong>${list.length} hizmet</strong> · tahmini ${price}`;
  }

  function stepServices() {
    const q = query.toLocaleLowerCase("tr");
    const groups = cats.map(c => {
      const items = SERVICES.filter(s => s.cat === c && s.name.toLocaleLowerCase("tr").includes(q));
      if (!items.length) return "";
      return `<p class="bk-cat">${esc(c)}</p>` + items.map(s =>
        `<button class="opt" data-svc="${s.id}" aria-pressed="${st.svc.has(s.id)}"><span class="tick">✓</span>
          <span class="o-name">${esc(s.name)}</span><span class="o-price">${s.min == null ? "" : formatPrice(s)}</span></button>`).join("");
    }).join("");
    return `<input class="bk-search" id="bkSearch" type="search" placeholder="Hizmet ara (ör. hydrafacial, koltuk altı)" value="${esc(query)}" aria-label="Hizmet ara">`
      + (groups || `<p class="muted">Sonuç bulunamadı.</p>`)
      + `<p class="muted small">Birden fazla hizmet seçebilirsiniz.</p>`;
  }
  function stepStaff() {
    return STAFF.map(p => `<button class="opt" data-staff="${p.id}" aria-pressed="${st.staff === p.id}"><span class="tick">✓</span>
      <span class="o-name">${esc(p.name)}<span class="o-sub">${esc(p.sub)}</span></span></button>`).join("");
  }
  function stepTime() {
    const now = new Date();
    const ds = days();
    if (!st.day) st.day = ds.find(d => buildSlots(d, now).some(s => !s.disabled)) || ds[1];
    const slots = buildSlots(st.day, now);
    return `<div class="days" role="group" aria-label="Gün seçin">` + ds.map((d, i) =>
      `<button class="day" data-day="${i}" aria-pressed="${d.toDateString() === st.day.toDateString()}">
        <small>${i === 0 ? "Bugün" : d.toLocaleDateString("tr-TR", { weekday: "short" })}</small><b>${d.getDate()}</b>
        <small>${d.toLocaleDateString("tr-TR", { month: "short" })}</small></button>`).join("") + `</div>
      <p class="muted small">${esc(dayFmt(st.day))}</p>
      <div class="slots" role="group" aria-label="Saat seçin">` + slots.map(s =>
        `<button class="slot" data-time="${s.label}" ${s.disabled ? "disabled" : ""} aria-pressed="${st.time === s.label}">${s.label}</button>`).join("") + `</div>`;
  }
  function stepInfo() {
    const phoneBad = st.phone && !normalizePhone(st.phone);
    return `<div class="field"><label for="fName">Ad soyad</label><input id="fName" autocomplete="name" value="${esc(st.name)}" required></div>
      <div class="field"><label for="fPhone">Cep telefonu</label><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05xx xxx xx xx" value="${esc(st.phone)}" required>
        <div class="err" id="phoneErr">${phoneBad ? "Geçerli bir cep telefonu girin." : ""}</div></div>
      <div class="field"><label for="fNote">Not (isteğe bağlı)</label><textarea id="fNote" rows="2" placeholder="Uygulama bölgesi, ilk seansınız mı vb.">${esc(st.note)}</textarea></div>
      <label class="check"><input type="checkbox" id="fKvkk" ${st.kvkk ? "checked" : ""}> Randevumun onayı için telefonla aranmayı ve kişisel verilerimin bu amaçla işlenmesini kabul ediyorum.</label>`;
  }
  function stepDone() {
    const list = [...st.svc].map(id => byId[id].name).join(", ");
    const staff = STAFF.find(p => p.id === st.staff).name;
    return `<div class="done"><div class="ok">✓</div>
      <p>Teşekkürler <strong>${esc(st.name.trim().split(" ")[0])}</strong>. Merkezimiz randevunuzu onaylamak için kısa süre içinde sizi arayacak.</p>
      <div class="summary">
        <div><span>Hizmet</span><span>${esc(list)}</span></div>
        <div><span>Uzman</span><span>${esc(staff)}</span></div>
        <div><span>Tarih</span><span>${esc(dayFmt(st.day))}</span></div>
        <div><span>Saat</span><span>${st.time}</span></div>
        <div><span>Telefon</span><span>${esc(st.phone)}</span></div>
      </div>
      <span class="demo-flag">Tanıtım sürümü: bu talep merkeze iletilmedi.</span></div>`;
  }

  function open(svcId) {
    lastFocus = document.activeElement;
    if (svcId && byId[svcId]) st.svc.add(svcId);
    st.step = st.svc.size && svcId ? 1 : 0;
    bk.hidden = false; document.body.style.overflow = "hidden";
    render(); $("#bkNext").focus();
  }
  function close() {
    bk.hidden = true; document.body.style.overflow = "";
    if (st.step === 4) Object.assign(st, { step: 0, svc: new Set(), staff: "any", day: null, time: null, note: "", kvkk: false });
    lastFocus && lastFocus.focus();
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-book]");
    if (b) { open(b.dataset.book); return; }
    if (e.target.closest("[data-close]")) close();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !bk.hidden) close(); });

  body.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.svc) { st.svc.has(t.dataset.svc) ? st.svc.delete(t.dataset.svc) : st.svc.add(t.dataset.svc); t.setAttribute("aria-pressed", st.svc.has(t.dataset.svc)); }
    else if (t.dataset.staff) st.staff = t.dataset.staff;
    else if (t.dataset.day) { st.day = days()[+t.dataset.day]; st.time = null; }
    else if (t.dataset.time) st.time = t.dataset.time;
    else return;
    if (t.dataset.svc) { renderSum(); $("#bkNext").disabled = !canNext(); } else render();
  });
  body.addEventListener("input", e => {
    const id = e.target.id;
    if (id === "bkSearch") { query = e.target.value; const pos = e.target.selectionStart; render(); const s = $("#bkSearch"); s.focus(); s.setSelectionRange(pos, pos); return; }
    if (id === "fName") st.name = e.target.value;
    if (id === "fPhone") { st.phone = e.target.value; $("#phoneErr").textContent = st.phone.replace(/\D/g, "").length >= 10 && !normalizePhone(st.phone) ? "Geçerli bir cep telefonu girin." : ""; }
    if (id === "fNote") st.note = e.target.value;
    if (id === "fKvkk") st.kvkk = e.target.checked;
    $("#bkNext").disabled = !canNext();
  });
  body.addEventListener("change", e => { if (e.target.id === "fKvkk") { st.kvkk = e.target.checked; $("#bkNext").disabled = !canNext(); } });

  $("#bkNext").addEventListener("click", () => {
    if (st.step === 4) return close();
    if (!canNext()) return;
    st.step++; render();
  });
  $("#bkBack").addEventListener("click", () => { if (st.step > 0) { st.step--; render(); } });
}
