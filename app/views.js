// Rendering for DealLedger: the board (search + filters + cards), the deal
// detail page, and the grading explainer. Pure functions of the data and
// the current filter state; main.js owns the state and the routing.
import { VERDICTS } from "./data.js";

export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
}

export function offPct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function checkedDay(iso) {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function stamp(verdict) {
  const v = VERDICTS[verdict];
  return `<span class="stamp ${verdict}">${esc(v.label)}</span>`;
}

export function statsHtml(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const best = deals.reduce((a, b) => (offPct(b) > offPct(a) ? b : a), deals[0]);
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  return (
    `<span><b>${deals.length}</b> deals checked</span>` +
    `<span><b>${stores}</b> stores</span>` +
    `<span>biggest cut <b>${offPct(best)}% off</b> (${esc(best.title)})</span>` +
    `<span><b>${lows}</b> at a new low</b></span>` +
    `<span>board read <b>28 Nov 2026</b></span>`
  );
}

export function cardHtml(d) {
  const off = offPct(d);
  return `<article class="card">
    <div class="card-top"><span class="card-store">${esc(d.store)}</span><span class="card-cat">${esc(d.category)}</span></div>
    <h2><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h2>
    <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">−${off}%</span></div>
    <p class="save-line">You save ${money(d.was - d.price)} against the usual price</p>
    ${stamp(d.verdict)}
    <p class="card-evidence">${esc(d.evidence)}</p>
    <div class="card-foot">
      <span class="checked">Checked ${checkedDay(d.checked)} · ${esc(d.source.split(" (")[0])}</span>
      <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">At ${esc(d.store)} →</a>
    </div>
  </article>`;
}

export function boardHtml(deals, state, categories, stores) {
  const chips = ["All", ...categories]
    .map(
      (c) =>
        `<button class="chip" data-cat="${esc(c)}" aria-pressed="${state.category === c}">${esc(c)}</button>`
    )
    .join("");
  const storeOpts = ["All stores", ...stores]
    .map((s) => `<option ${state.store === s ? "selected" : ""}>${esc(s)}</option>`)
    .join("");
  const verdictOpts = [["any", "Any grade"], ...Object.entries(VERDICTS).map(([k, v]) => [k, v.label])]
    .map(([k, label]) => `<option value="${k}" ${state.verdict === k ? "selected" : ""}>${esc(label)}</option>`)
    .join("");
  const cards = deals.length
    ? `<div class="grid">${deals.map(cardHtml).join("")}</div>`
    : `<p class="empty">No deals match that search. Loosen a filter — the board is small and every entry on it was checked by hand.</p>`;
  return `
  <section class="controls">
    <input type="search" id="q" placeholder="Search products, brands, stores…" value="${esc(state.q)}" aria-label="Search deals">
    <select id="store" aria-label="Store">${storeOpts}</select>
    <select id="minoff" aria-label="Minimum discount">
      <option value="0" ${state.minoff === 0 ? "selected" : ""}>Any discount</option>
      <option value="25" ${state.minoff === 25 ? "selected" : ""}>25% off or more</option>
      <option value="40" ${state.minoff === 40 ? "selected" : ""}>40% off or more</option>
      <option value="55" ${state.minoff === 55 ? "selected" : ""}>55% off or more</option>
    </select>
    <select id="verdict" aria-label="Grade">${verdictOpts}</select>
    <select id="sort" aria-label="Sort">
      <option value="off" ${state.sort === "off" ? "selected" : ""}>Biggest % off</option>
      <option value="save" ${state.sort === "save" ? "selected" : ""}>Biggest $ saved</option>
      <option value="low" ${state.sort === "low" ? "selected" : ""}>Lowest price</option>
      <option value="high" ${state.sort === "high" ? "selected" : ""}>Highest price</option>
    </select>
  </section>
  <nav class="chips" aria-label="Categories">${chips}</nav>
  <p class="result-line">${deals.length} of the checked deals shown</p>
  ${cards}
  <section class="grading">
    <h2>How we grade a deal</h2>
    <ul>
      ${Object.entries(VERDICTS)
        .map(([k, v]) => `<li>${stamp(k)}<br>${esc(v.blurb)}</li>`)
        .join("")}
    </ul>
  </section>`;
}

export function detailHtml(d, all) {
  const off = offPct(d);
  const siblings = all.filter((x) => x.title === d.title && x.id !== d.id);
  const also = siblings.length
    ? `<div class="also"><h3>The same product at other stores we checked</h3><table>${siblings
        .map(
          (s) =>
            `<tr><td>${esc(s.store)}</td><td>${stamp(s.verdict)}</td><td>${money(s.price)} <span class="was">${money(s.was)}</span></td></tr>`
        )
        .join("")}</table></div>`
    : "";
  return `
  <a class="back" href="#/">← Back to the board</a>
  <article class="detail">
    <div class="card-top"><span class="card-store">${esc(d.store)}</span><span class="card-cat">${esc(d.category)}</span></div>
    <h1>${esc(d.title)}</h1>
    <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">−${off}%</span></div>
    <p class="save-line">You save ${money(d.was - d.price)} against the usual price of ${money(d.was)}.</p>
    <table class="ledger">
      <tr><th>Our grade</th><td>${stamp(d.verdict)}<br>${esc(VERDICTS[d.verdict].blurb)}</td></tr>
      <tr><th>Evidence</th><td>${esc(d.evidence)}</td></tr>
      <tr><th>Price read in</th><td>${esc(d.source)}</td></tr>
      <tr><th>Checked</th><td>${checkedDay(d.checked)} (UTC) — Black Friday prices move hourly; confirm at the store.</td></tr>
      <tr><th>Store link</th><td><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} →</a></td></tr>
    </table>
    ${also}
  </article>`;
}

export function notFoundHtml() {
  return `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>`;
}
