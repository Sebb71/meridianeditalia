// ===== Pagina "Scegli un comune": solo i comuni con meridiane (data/index.json) =====
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  // confronto senza accenti, maiuscole, apostrofi e trattini
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’\-\s]+/g, " ").trim();
  let comuni = [];

  function mostra() {
    const q = norm($("search").value);
    const trovati = comuni.filter(c => norm(c.nome).includes(q));
    const gruppi = new Map();                       // provincia -> comuni
    trovati.forEach(c => {
      const g = c.provincia ? `Provincia di ${c.provincia}` : "Altri";
      if (!gruppi.has(g)) gruppi.set(g, []);
      gruppi.get(g).push(c);
    });
    $("elenco").innerHTML = [...gruppi.keys()].sort((a, b) => a.localeCompare(b, "it")).map(g =>
      `<h2 class="eyebrow browse-label">${esc(g)}</h2><ul class="comuni-list">` + gruppi.get(g).map(c =>
        `<li><a class="comune-btn" href="index.html#c=${encodeURIComponent(c.slug)}">
          <span class="comune-name">${esc(c.nome)}</span><span class="badge">${esc(c.n)}</span><span class="chev">›</span></a></li>`).join("") + `</ul>`).join("");
    $("esito").textContent = !trovati.length ? "Nessun comune con meridiane corrisponde alla ricerca."
      : trovati.length === 1 ? "1 comune" : `${trovati.length} comuni`;
  }

  async function avvia() {
    try {
      const r = await fetch("data/index.json");
      if (!r.ok) throw new Error("indice");
      const idx = await r.json();
      comuni = idx.comuni.slice().sort((a, b) => a.nome.localeCompare(b.nome, "it"));
      if (idx.copyright_sito) $("footer-copy").textContent = idx.copyright_sito;
    } catch (_) {
      $("esito").textContent = "Non riesco a caricare l'elenco. Ricarica la pagina tra poco.";
      return;
    }
    $("search").addEventListener("input", mostra);
    $("search").addEventListener("keydown", (e) => {          // Invio apre il primo risultato
      const primo = document.querySelector("#elenco a");
      if (e.key === "Enter" && $("search").value.trim() && primo) { e.preventDefault(); location.href = primo.href; }
    });
    mostra();
    fetch("data/config-form.json").then(r => (r.ok ? r.json() : null))
      .then(f => { if (f && f.attivo) $("form-link-foot").hidden = false; }).catch(() => {});
  }
  avvia();
})();
