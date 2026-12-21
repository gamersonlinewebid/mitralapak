(function () {
  var path = location.pathname.replace(/\.html$/, "");
  if (path === "/care") return;

  var API = "https://mitralapak-care.imvtd7d59.workers.dev";
  var KEY = "ml_care_chat";
  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { hist = []; }

  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "care-fab";
  fab.setAttribute("aria-label", "Buka Mitra Lapak Care");
  fab.innerHTML = "💬 <span>Care</span>";

  var panel = document.createElement("div");
  panel.className = "care-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Mitra Lapak Care");
  panel.innerHTML =
    '<header><span>💬 Mitra Lapak Care</span><button type="button" aria-label="Tutup">✕</button></header>' +
    '<div class="mini-log" aria-live="polite"></div>' +
    '<form class="mini-form"><input type="text" placeholder="Tulis pertanyaan…" aria-label="Pesan untuk Care" maxlength="500" autocomplete="off"><button type="submit">Kirim</button></form>' +
    '<p class="mini-note">Jawaban AI bisa salah - cek harga dan detail di Shopee. Jangan kirim data pribadi.</p>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  var log = panel.querySelector(".mini-log");
  var form = panel.querySelector(".mini-form");
  var input = form.querySelector("input");
  var sendBtn = form.querySelector("button");

  function add(role, text) {
    var d = document.createElement("div");
    d.className = "msg " + role;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-20))); } catch (e) {}
  }

  if (!hist.length) add("bot", "Halo! Ada yang bisa dibantu soal belanja di Mitra Lapak? 🙂");
  else hist.forEach(function (m) { add(m.role === "user" ? "user" : "bot", m.content); });

  function ask(text) {
    text = String(text || "").trim();
    if (!text || sendBtn.disabled) return;
    add("user", text);
    hist.push({ role: "user", content: text });
    save();
    input.value = "";
    sendBtn.disabled = true;
    var typing = add("bot typing", "Care sedang mengetik…");
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: hist.slice(-8) })
    }).then(function (r) { return r.json(); }).then(function (d) {
      typing.remove();
      if (d && d.reply) {
        add("bot", d.reply);
        hist.push({ role: "assistant", content: d.reply });
        save();
      } else {
        add("bot", "Maaf, asisten sedang tidak tersedia. Coba lagi atau email contact@mitralapak.my.id 🙂");
      }
    }).catch(function () {
      typing.remove();
      add("bot", "Koneksi gagal. Coba lagi atau email contact@mitralapak.my.id 🙂");
    }).then(function () {
      sendBtn.disabled = false;
      input.focus();
    });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
  fab.addEventListener("click", function () {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) input.focus();
  });
  panel.querySelector("header button").addEventListener("click", function () {
    panel.classList.remove("open");
  });
})();
