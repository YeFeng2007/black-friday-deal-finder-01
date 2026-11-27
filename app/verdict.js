// The "is it really a deal?" signal. A discount is judged against the
// deal's own usual price, and the note a deal carries (a record low a deals
// source reported, or a same-product price at another store) can lift it.
// Nothing here invents price history: when no history is known, the verdict
// says so by resting on the discount alone.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function dollarsSaved(deal) {
  return Math.max(0, +(deal.was - deal.price).toFixed(2));
}

// Returns { label, tone, why }. Tone picks the pill colour in the CSS:
// "hot" green for a true bargain, "good" amber for a strong price,
// "mild" grey for an ordinary sale.
export function verdictFor(deal) {
  const pct = discountPct(deal);
  const recordLow = /lowest price ever|all-time low|record-low/i.test(deal.note || "");
  if (pct >= 50 || (pct >= 40 && recordLow)) {
    return {
      label: "Real deal",
      tone: "hot",
      why: recordLow
        ? `${pct}% off list — and a deals source calls it a record low.`
        : `${pct}% off list: half price or better.`,
    };
  }
  if (pct >= 30) {
    return {
      label: "Strong price",
      tone: "good",
      why: `${pct}% off list, well above a routine sale.`,
    };
  }
  if (pct >= 15) {
    return {
      label: "Decent saving",
      tone: "good",
      why: `${pct}% off list — worth it if you wanted it anyway.`,
    };
  }
  return {
    label: "Routine sale",
    tone: "mild",
    why: `Only ${pct}% off list. A small cut, not a doorbuster.`,
  };
}
