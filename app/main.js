// DealLedger entry point: hash routing between the board (#/) and a deal's
// detail page (#/deal/<id>), plus the board's filter state. Everything is
// computed from the checked data in data.js — the site makes no network
// requests of its own.
import { deals } from "./data.js";
import { boardHtml, detailHtml, notFoundHtml, offPct, statsHtml } from "./views.js";

const app = document.getElementById("app");
document.getElementById("masthead-stats").innerHTML = statsHtml(deals);

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { q: "", category: "All", store: "All stores", minoff: 0, verdict: "any", sort: "off" };

function visible() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (offPct(d) < state.minoff) return false;
    if (state.verdict !== "any" && d.verdict !== state.verdict) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    off: (a, b) => offPct(b) - offPct(a),
    save: (a, b) => b.was - b.price - (a.was - a.price),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  out = out.slice().sort(by);
  return out;
}

function renderBoard() {
  app.innerHTML = boardHtml(visible(), state, categories, stores);
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.q = q.value;
    renderBoard();
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderBoard();
  });
  document.getElementById("minoff").addEventListener("change", (e) => {
    state.minoff = Number(e.target.value);
    renderBoard();
  });
  document.getElementById("verdict").addEventListener("change", (e) => {
    state.verdict = e.target.value;
    renderBoard();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderBoard();
  });
  app.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat;
      renderBoard();
    })
  );
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = deals.find((d) => d.id === decodeURIComponent(m[1]));
    app.innerHTML = deal ? detailHtml(deal, deals) : notFoundHtml();
    window.scrollTo(0, 0);
  } else {
    renderBoard();
  }
}

window.addEventListener("hashchange", route);
route();
