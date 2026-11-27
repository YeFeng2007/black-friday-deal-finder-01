// Turns deals into HTML. Two views: the board (a grid of deal cards) and
// one deal's page (the full story: verdict, evidence, source, check time and
// the link to the store). All text that came from the data file is escaped
// before it is put on the page.

import { discountPct, dollarsSaved, verdictFor } from "./verdict.js";

export function money(amount) {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

function verdictPill(deal) {
  const verdict = verdictFor(deal);
  return `<span class="pill pill-${verdict.tone}">${esc(verdict.label)}</span>`;
}

export function cardHtml(deal) {
  const pct = discountPct(deal);
  return `<article class="card">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
    </div>
    <h2><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h2>
    <div class="prices">
      <span class="now">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">-${pct}%</span>
    </div>
    <div class="save">Save ${money(dollarsSaved(deal))}</div>
    <div class="verdict">${verdictPill(deal)}<span class="why">${esc(verdictFor(deal).why)}</span></div>
    <div class="meta">Checked ${checkedLabel(deal.checked)}</div>
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a>
  </article>`;
}

export function boardHtml(shown, total) {
  if (!shown.length) {
    return `<p class="empty">No deals match those filters. Loosen the discount or clear the search and try again.</p>`;
  }
  return `<p class="count">Showing ${shown.length} of ${total} deals, best discount first.</p>
  <div class="grid">${shown.map(cardHtml).join("")}</div>`;
}

export function detailHtml(deal, sameCategory) {
  const pct = discountPct(deal);
  const verdict = verdictFor(deal);
  const others = sameCategory
    .filter((other) => other.id !== deal.id)
    .slice(0, 3)
    .map(
      (other) =>
        `<li><a href="#/deal/${esc(other.id)}">${esc(other.title)}</a> — ${esc(other.store)}, ${money(other.price)} <span class="off">-${discountPct(other)}%</span></li>`,
    )
    .join("");
  return `<p class="back"><a href="#/">&larr; Back to all deals</a></p>
  <article class="detail">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
    </div>
    <h1>${esc(deal.title)}</h1>
    <div class="prices big">
      <span class="now">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">-${pct}%</span>
    </div>
    <p class="save">You save ${money(dollarsSaved(deal))} off the usual price of ${money(deal.was)}.</p>
    <h2>Is it really a deal?</h2>
    <p class="verdict-line">${verdictPill(deal)} <strong>${esc(verdict.why)}</strong></p>
    ${deal.note ? `<p class="note">Evidence: ${esc(deal.note)}</p>` : ""}
    <h2>Where this price was read</h2>
    <p class="source">Source: ${esc(deal.source)}</p>
    <p class="source">Price checked ${checkedLabel(deal.checked)}.</p>
    <a class="buy big" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a>
    <p class="warn">Prices move during Black Friday — check the price at checkout before you buy.</p>
    ${others ? `<h2>More ${esc(deal.category)} deals</h2><ul class="more">${others}</ul>` : ""}
  </article>`;
}
