// DealLedger entry point. Hash routes: "#/" is the board, "#/deal/<id>" is
// one deal's page. Board filters live in a single `filters` object and the
// board re-renders from it on every change; all data comes from data.js,
// the page itself requests nothing from the network.
import { DEALS } from "./data.js";
import { boardPage, dealPage, headStats, missingPage, pctOff } from "./views.js";

const appEl = document.getElementById("app");
document.getElementById("masthead-stats").innerHTML = headStats(DEALS);

const allCategories = [...new Set(DEALS.map((d) => d.category))].sort();
const allStores = [...new Set(DEALS.map((d) => d.store))].sort();

const filters = { q: "", category: "All", store: "All stores", minoff: 0, grade: "any", sort: "off" };

const SORTERS = {
  off: (a, b) => pctOff(b) - pctOff(a),
  save: (a, b) => b.was - b.price - (a.was - a.price),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

function applyFilters() {
  const needle = filters.q.trim().toLowerCase();
  const kept = DEALS.filter((d) => {
    if (filters.category !== "All" && d.category !== filters.category) return false;
    if (filters.store !== "All stores" && d.store !== filters.store) return false;
    if (filters.grade !== "any" && d.grade !== filters.grade) return false;
    if (pctOff(d) < filters.minoff) return false;
    if (needle && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(needle)) return false;
    return true;
  });
  return kept.sort(SORTERS[filters.sort]);
}

function paintBoard() {
  appEl.innerHTML = boardPage(applyFilters(), filters, allCategories, allStores);
}

// One delegated listener set for the whole board: typing in the search box,
// changing any select, or tapping a category chip updates `filters` and
// repaints. The search box is refocused after a repaint so typing flows.
appEl.addEventListener("input", (e) => {
  if (e.target.id !== "q") return;
  filters.q = e.target.value;
  paintBoard();
  const box = document.getElementById("q");
  box.focus();
  box.setSelectionRange(box.value.length, box.value.length);
});
appEl.addEventListener("change", (e) => {
  const id = e.target.id;
  if (id === "store") filters.store = e.target.value;
  else if (id === "minoff") filters.minoff = Number(e.target.value);
  else if (id === "verdict") filters.grade = e.target.value;
  else if (id === "sort") filters.sort = e.target.value;
  else return;
  paintBoard();
});
appEl.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  filters.category = chip.dataset.cat;
  paintBoard();
});

// A deal route names a full id ("dyson-v9-walmart"); a bare product slug
// ("dyson-v9") also resolves when exactly one deal id starts with it.
function findDeal(slug) {
  const wanted = decodeURIComponent(slug);
  return DEALS.find((d) => d.id === wanted) ?? DEALS.find((d) => d.id.startsWith(wanted + "-"));
}

function route() {
  const m = (location.hash || "#/").match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = findDeal(m[1]);
    appEl.innerHTML = deal ? dealPage(deal, DEALS) : missingPage();
    window.scrollTo(0, 0);
  } else {
    paintBoard();
  }
}

window.addEventListener("hashchange", route);
route();
