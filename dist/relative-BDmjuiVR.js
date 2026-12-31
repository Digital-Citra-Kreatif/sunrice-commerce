function i(m, a = {}) {
  if (!m) return "—";
  const t = new Date(m);
  if (Number.isNaN(t.getTime())) return "—";
  const e = o(a.now ?? /* @__PURE__ */ new Date(), a.timeZone) - o(t, a.timeZone);
  let n;
  try {
    n = new Intl.RelativeTimeFormat(a.locale, { numeric: "auto" });
  } catch {
    n = new Intl.RelativeTimeFormat(void 0, { numeric: "auto" });
  }
  const r = Math.max(0, e);
  return r < 7 ? n.format(-r, "day") : r < 30 ? n.format(-Math.floor(r / 7), "week") : r < 365 ? n.format(-Math.floor(r / 30), "month") : n.format(-Math.floor(r / 365), "year");
}
function o(m, a) {
  let t;
  try {
    t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: a, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(m).map((e) => [e.type, e.value]));
  } catch {
    t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(m).map((e) => [e.type, e.value]));
  }
  return Math.round(Date.UTC(Number(t.year), Number(t.month) - 1, Number(t.day)) / 864e5);
}
export {
  i as r
};
