// Mehmet Aktaş demo: hizmet listesi + site içi randevu akışı.
// Demo modunda talep hiçbir yere gönderilmez; satıştan sonra WhatsApp/e-posta bildirimi bağlanır.

const SERVICES = [
  // [id, kategori, ad, min, max]  fiyat yoksa min=null
  ["kesim", "Saç", "Saç Kesimi", 1000, 1000],
  ["kesim-yon", "Saç", "Saç Kesimi (Mehmet Aktaş)", null],
  ["fon", "Saç", "Fön", 400, 750],
  ["kirik-fon", "Saç", "Kırık Fön", 400, 750],
  ["masa", "Saç", "Maşa", 600, 1000],
  ["yikama", "Saç", "Saç Yıkama", 200, 250],
  ["orgu", "Saç", "Örgü", 200, 1000],
  ["topuz", "Saç", "Topuz", 1000, 1500],
  ["bakim", "Saç", "Saç Bakımı", 1000, 4500],
  ["keratin", "Saç", "Keratin Bakım", 2500, 5000],
  ["brezilya", "Saç", "Brezilya Fönü", 3500, 7000],
  ["perma", "Saç", "Perma", 3000, 6000],
  ["cila", "Saç", "Saç Cilası", 1000, 1000],
  ["kaynak", "Saç", "Saç Kaynağı", 12000, 30000],
  ["simulasyon", "Saç", "Saç Simülasyonu", null],
  ["boya", "Renk", "Saç Boyama", 1000, 5000],
  ["dip", "Renk", "Dip Boya", 1000, 1300],
  ["rofle", "Renk", "Röfle ve Gölge", 4000, 7000],
  ["sombre", "Renk", "Sombre", 4000, 7000],
  ["ombre", "Renk", "Ombre", 5000, 10000],
  ["renk-degisim", "Renk", "Saç Renk Değişimi", 3000, 8000],
  ["gelin", "Özel Gün", "Gelin Başı", 9500, 10000],
  ["nisan", "Özel Gün", "Nişan Saçı", 7000, 8000],
  ["gelin-makyaj", "Özel Gün", "Gelin Makyajı", null],
  ["gece-makyaj", "Özel Gün", "Gece Makyajı", null],
  ["manikur", "Tırnak", "Manikür", 600, 600],
  ["pedikur", "Tırnak", "Pedikür", 700, 700],
  ["oje-el", "Tırnak", "Kalıcı Oje (El)", null],
  ["oje-ayak", "Tırnak", "Kalıcı Oje (Ayak)", null],
  ["keratin-manikur", "Tırnak", "Keratinli Manikür", null],
  ["nail-art", "Tırnak", "Nail Art", null],
  ["protez-cikar", "Tırnak", "Protez Tırnak Çıkarma", 400, 400],
  ["oje-cikar", "Tırnak", "Kalıcı Oje Çıkarma", 400, 400],
  ["batik", "Tırnak", "Batık Tırnak", null],
  ["oje", "Tırnak", "Oje Uygulama", null],
  ["haftalik-oje", "Tırnak", "Haftalık Oje", null],
  ["oje-dizayn", "Tırnak", "Kalıcı Oje Dizayn (tek parmak)", null],
  ["oje-aksesuar", "Tırnak", "Kalıcı Oje Aksesuar (tek parmak)", null],
  ["oje-ilave", "Tırnak", "Kalıcı Oje İlave Hizmet", null],
  ["tirnak-sekil", "Tırnak", "El Tırnak Şekillendirme", null],
  ["bakim-manikur", "Tırnak", "Bakım Manikürü", null],
  ["naturel-el", "Tırnak", "Naturel Bakım (El)", null],
  ["naturel-ayak", "Tırnak", "Naturel Bakım (Ayak)", null],
  ["kas", "Makyaj & Kaş", "Kaş Alma", 300, 300],
  ["kas-boya", "Makyaj & Kaş", "Kaş Boyama", 200, 200],
  ["kas-golge", "Makyaj & Kaş", "Kaş Gölgesi", null],
  ["kalici-kas", "Makyaj & Kaş", "Kalıcı Kaş Bakımı", null],
  ["altin-oran","Makyaj & Kaş", "Altın Oran Kaş Tasarımı", null],
  ["dudak", "Makyaj & Kaş", "Dudak Üstü", 100, 100],
  ["pro-makyaj", "Makyaj & Kaş", "Profesyonel Makyaj", null],
  ["gunluk-makyaj", "Makyaj & Kaş", "Gündelik Makyaj", null],
  ["kirpik", "Makyaj & Kaş", "Haftalık Kirpik", null],
].map(([id, cat, name, min, max]) => ({ id, cat, name, min, max: max ?? min }));

const STAFF = [
  { id: "any", name: "Fark etmez", sub: "İlk müsait uzman" },
  { id: "mehmet", name: "Mehmet Aktaş", sub: "Kurucu · Hair Designer" },
  { id: "cenk", name: "Cenk Arif Kollik", sub: "Kuaför" },
];

const OPEN_MIN = 10 * 60, LAST_SLOT_MIN = 23 * 60, STEP_MIN = 30, LEAD_MIN = 60, DAYS_AHEAD = 14;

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
  $("#gallery").innerHTML = [6, 3, 8, 9, 5, 2, 11, 4, 12, 7, 1, 10].map(n =>
    `<img src="img/calisma-${String(n).padStart(2, "0")}.jpg" alt="Mehmet Aktaş salonunda yapılan saç çalışması" loading="lazy" width="360" height="640">`).join("");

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
    return `<input class="bk-search" id="bkSearch" type="search" placeholder="Hizmet ara (ör. ombre, manikür)" value="${esc(query)}" aria-label="Hizmet ara">`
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
      <div class="field"><label for="fNote">Not (isteğe bağlı)</label><textarea id="fNote" rows="2" placeholder="Saç boyunuz, istediğiniz renk vb.">${esc(st.note)}</textarea></div>
      <label class="check"><input type="checkbox" id="fKvkk" ${st.kvkk ? "checked" : ""}> Randevumun onayı için telefonla aranmayı ve kişisel verilerimin bu amaçla işlenmesini kabul ediyorum.</label>`;
  }
  function stepDone() {
    const list = [...st.svc].map(id => byId[id].name).join(", ");
    const staff = STAFF.find(p => p.id === st.staff).name;
    return `<div class="done"><div class="ok">✓</div>
      <p>Teşekkürler <strong>${esc(st.name.trim().split(" ")[0])}</strong>. Salonumuz randevunuzu onaylamak için kısa süre içinde sizi arayacak.</p>
      <div class="summary">
        <div><span>Hizmet</span><span>${esc(list)}</span></div>
        <div><span>Uzman</span><span>${esc(staff)}</span></div>
        <div><span>Tarih</span><span>${esc(dayFmt(st.day))}</span></div>
        <div><span>Saat</span><span>${st.time}</span></div>
        <div><span>Telefon</span><span>${esc(st.phone)}</span></div>
      </div>
      <span class="demo-flag">Tanıtım sürümü: bu talep salona iletilmedi.</span></div>`;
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
