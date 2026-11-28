// DealLedger views: pure string builders for the board page, one deal's
// detail page, and the not-found page. main.js feeds them state; nothing
// here touches the DOM or the network.
import { GRADES, READ_ON } from "./data.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const usd = (n) => {
  const fixed = n.toFixed(2);
  return "$" + (fixed.endsWith(".00") ? fixed.slice(0, -3) : fixed.replace(/0$/, ""));
};

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const dayStamp = (iso) => {
  const t = new Date(iso);
  return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
};

const stampFor = (grade) => `<span class="stamp ${grade}">${esc(GRADES[grade].name)}</span>`;

// One-line summary in the masthead: board size, store count, deepest cut,
// how many deals sit at a recorded new low, and the day the board was read.
export function headStats(deals) {
  const storeCount = new Set(deals.map((d) => d.store)).size;
  let deepest = deals[0];
  for (const d of deals) if (pctOff(d) > pctOff(deepest)) deepest = d;
  const lows = deals.filter((d) => d.grade === "new-low").length;
  const bits = [
    `<span><b>${deals.length}</b> deals checked</span>`,
    `<span><b>${storeCount}</b> stores</span>`,
    `<span>biggest cut <b>${pctOff(deepest)}% off</b> (${esc(deepest.title)})</span>`,
    `<span><b>${lows}</b> at a new low</span>`,
    `<span>board read <b>${dayStamp(READ_ON)}</b></span>`,
  ];
  return bits.join("");
}

function cardFor(d) {
  const off = pctOff(d);
  const sourceName = d.src.split(" (")[0];
  return [
    `<article class="card">`,
    `<div class="card-top"><span class="card-store">${esc(d.store)}</span><span class="card-cat">${esc(d.category)}</span></div>`,
    `<h2><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h2>`,
    `<div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">−${off}%</span></div>`,
    `<p class="save-line">You save ${usd(d.was - d.price)} against the usual price</p>`,
    stampFor(d.grade),
    `<p class="card-evidence">${esc(d.why)}</p>`,
    `<div class="card-foot"><span class="checked">Checked ${dayStamp(READ_ON)} · ${esc(sourceName)}</span>`,
    `<a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">At ${esc(d.store)} →</a></div>`,
    `</article>`,
  ].join("\n");
}

function optionList(values, current, labelOf) {
  return values
    .map((v) => `<option value="${esc(v)}"${v === current ? " selected" : ""}>${esc(labelOf(v))}</option>`)
    .join("");
}

// The board: search box, four filter selects, category chips, the result
// count, the card grid (or an empty note), and the grading explainer.
export function boardPage(shown, f, categories, stores) {
  const chipRow = ["All", ...categories]
    .map((c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${f.category === c}">${esc(c)}</button>`)
    .join("");
  const gradeValues = ["any", ...Object.keys(GRADES)];
  const gradeLabel = (k) => (k === "any" ? "Any grade" : GRADES[k].name);
  const grid = shown.length
    ? `<div class="grid">${shown.map(cardFor).join("\n")}</div>`
    : `<p class="empty">No deals match that search. Loosen a filter — the board is small and every entry on it was checked by hand.</p>`;
  const explainer = Object.entries(GRADES)
    .map(([k, g]) => `<li>${stampFor(k)}<br>${esc(g.note)}</li>`)
    .join("");
  return `
  <section class="controls">
    <input type="search" id="q" placeholder="Search products, brands, stores…" value="${esc(f.q)}" aria-label="Search deals">
    <select id="store" aria-label="Store">${optionList(["All stores", ...stores], f.store, (s) => s)}</select>
    <select id="minoff" aria-label="Minimum discount">${optionList(["0", "25", "40", "55"], String(f.minoff), (v) => (v === "0" ? "Any discount" : `${v}% off or more`))}</select>
    <select id="verdict" aria-label="Grade">${optionList(gradeValues, f.grade, gradeLabel)}</select>
    <select id="sort" aria-label="Sort">${optionList(["off", "save", "low", "high"], f.sort, (v) => ({ off: "Biggest % off", save: "Biggest $ saved", low: "Lowest price", high: "Highest price" })[v])}</select>
  </section>
  <nav class="chips" aria-label="Categories">${chipRow}</nav>
  <p class="result-line">${shown.length} of the checked deals shown</p>
  ${grid}
  <section class="grading">
    <h2>How we grade a deal</h2>
    <ul>${explainer}</ul>
  </section>`;
}

// The detail page: headline price block, then the evidence ledger — grade,
// the source's own evidence, where the price was read, when it was checked,
// and the store link — plus any other checked store selling the same title.
export function dealPage(d, all) {
  const off = pctOff(d);
  const others = all.filter((x) => x.title === d.title && x.id !== d.id);
  const alsoBlock = others.length
    ? `<div class="also"><h3>The same product at other stores we checked</h3><table>${others
        .map((s) => `<tr><td>${esc(s.store)}</td><td>${stampFor(s.grade)}</td><td>${usd(s.price)} <span class="was">${usd(s.was)}</span></td></tr>`)
        .join("")}</table></div>`
    : "";
  const rows = [
    ["Our grade", `${stampFor(d.grade)}<br>${esc(GRADES[d.grade].note)}`],
    ["Evidence", esc(d.why)],
    ["Price read in", esc(d.src)],
    ["Checked", `${dayStamp(READ_ON)} (UTC) — Black Friday prices move hourly; confirm at the store.`],
    ["Store link", `<a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} →</a>`],
  ];
  const ledger = rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
  return `
  <a class="back" href="#/">← Back to the board</a>
  <article class="detail">
    <div class="card-top"><span class="card-store">${esc(d.store)}</span><span class="card-cat">${esc(d.category)}</span></div>
    <h1>${esc(d.title)}</h1>
    <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">−${off}%</span></div>
    <p class="save-line">You save ${usd(d.was - d.price)} against the usual price of ${usd(d.was)}.</p>
    <table class="ledger">${ledger}</table>
    ${alsoBlock}
  </article>`;
}

export function missingPage() {
  return `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>`;
}
