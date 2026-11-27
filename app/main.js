// Wires the board together: reads the filter state from the URL hash,
// renders the list or one deal's page, and keeps the toolbar controls in
// step with the state. No network calls anywhere — the deals live in data.js.

import { deals } from "./data.js";
import { distinctValues, readState, stateToHash, applyAll } from "./filters.js";
import { boardHtml, detailHtml, esc } from "./render.js";

const app = document.getElementById("app");
const searchBox = document.getElementById("search");
const categoryBox = document.getElementById("category");
const storeBox = document.getElementById("store");
const discountBox = document.getElementById("discount");
const sortBox = document.getElementById("sort");
const statsLine = document.getElementById("stats");

function fillSelect(box, values, keep) {
  box.innerHTML = "";
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    box.appendChild(option);
  }
  box.value = keep;
}

fillSelect(categoryBox, ["All", ...distinctValues(deals, "category")], "All");
fillSelect(storeBox, ["All", ...distinctValues(deals, "store")], "All");

function statsText() {
  const stores = distinctValues(deals, "store").join(", ");
  const cats = distinctValues(deals, "category").length;
  return `${deals.length} checked deals · ${cats} categories · ${stores} · every price checked Nov 27, 2026`;
}

function render() {
  const state = readState(location.hash);
  statsLine.textContent = statsText();
  searchBox.value = state.query;
  categoryBox.value = state.category;
  storeBox.value = state.store;
  discountBox.value = String(state.min);
  sortBox.value = state.sort;
  if (state.view === "detail") {
    const deal = deals.find((candidate) => candidate.id === state.id);
    if (!deal) {
      app.innerHTML = `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>`;
      return;
    }
    const same = deals.filter((candidate) => candidate.category === deal.category);
    app.innerHTML = detailHtml(deal, same);
    return;
  }
  app.innerHTML = boardHtml(applyAll(deals, state), deals.length);
}

function pushState(patch) {
  const state = readState(location.hash);
  Object.assign(state, patch);
  state.view = "list";
  state.id = "";
  const next = stateToHash(state);
  if (next === location.hash) render();
  else location.hash = next;
}

let searchTimer = 0;
searchBox.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => pushState({ query: searchBox.value }), 200);
});
categoryBox.addEventListener("change", () => pushState({ category: categoryBox.value }));
storeBox.addEventListener("change", () => pushState({ store: storeBox.value }));
discountBox.addEventListener("change", () => pushState({ min: Number(discountBox.value) }));
sortBox.addEventListener("change", () => pushState({ sort: sortBox.value }));
window.addEventListener("hashchange", render);

document.getElementById("clear-filters").addEventListener("click", () => {
  location.hash = "#/";
});

render();
