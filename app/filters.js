// Filtering and sorting for the deal board. The board state lives in the
// URL hash so a filtered view can be linked and screenshotted: for example
// #/search/dyson or #/?category=Audio&store=Best+Buy&min=40&sort=discount.
// `readState` parses the hash; `applyAll` returns the deals to show.

import { discountPct } from "./verdict.js";

export function distinctValues(deals, key) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal[key])) seen.push(deal[key]);
  }
  return seen.sort();
}

export function emptyState() {
  return { query: "", category: "All", store: "All", min: 0, sort: "discount", view: "list", id: "" };
}

export function readState(hash) {
  const state = emptyState();
  const clean = (hash || "").replace(/^#\/?/, "");
  if (clean.startsWith("deal/")) {
    state.view = "detail";
    state.id = decodeURIComponent(clean.slice(5));
    return state;
  }
  if (clean.startsWith("search/")) {
    state.query = decodeURIComponent(clean.slice(7));
    return state;
  }
  const queryPart = clean.split("?")[1] || "";
  for (const pair of queryPart.split("&")) {
    if (!pair) continue;
    const [rawKey, rawVal] = pair.split("=");
    const value = decodeURIComponent(rawVal || "");
    if (rawKey === "q") state.query = value;
    if (rawKey === "category") state.category = value;
    if (rawKey === "store") state.store = value;
    if (rawKey === "min") state.min = Number(value) || 0;
    if (rawKey === "sort") state.sort = value;
  }
  return state;
}

export function stateToHash(state) {
  if (state.view === "detail") return `#/deal/${encodeURIComponent(state.id)}`;
  const parts = [];
  if (state.query) parts.push(`q=${encodeURIComponent(state.query)}`);
  if (state.category !== "All") parts.push(`category=${encodeURIComponent(state.category)}`);
  if (state.store !== "All") parts.push(`store=${encodeURIComponent(state.store)}`);
  if (state.min) parts.push(`min=${state.min}`);
  if (state.sort !== "discount") parts.push(`sort=${encodeURIComponent(state.sort)}`);
  return parts.length ? `#/?${parts.join("&")}` : "#/";
}

export function applyAll(deals, state) {
  const needle = state.query.trim().toLowerCase();
  const kept = deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.min) return false;
    if (needle) {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
  const sorted = [...kept];
  if (state.sort === "price-low") sorted.sort((a, b) => a.price - b.price);
  else if (state.sort === "price-high") sorted.sort((a, b) => b.price - a.price);
  else if (state.sort === "saving") sorted.sort((a, b) => (b.was - b.price) - (a.was - a.price));
  else sorted.sort((a, b) => discountPct(b) - discountPct(a) || a.price - b.price);
  return sorted;
}
