import { i as w, g as _, j as i, c, t as o, k as v, d as b, b as m } from "./main-BpGCN7dO.js";
const y = (e) => globalThis.Sunrice?.t?.(e) ?? e;
function S(e) {
  switch (e?.input) {
    case "days":
      return 30;
    case "number":
      return 1;
    case "money":
      return 0;
    case "select":
      return e.options?.[0]?.value ?? "";
    case "products":
    case "categories":
      return [];
    case "text":
      return "";
    default:
      return null;
  }
}
function j(e) {
  const n = [];
  for (const [r, t] of Object.entries(e)) {
    let s = n.find(([a]) => a === t.group);
    s || (s = [t.group, []], n.push(s)), s[1].push([r, t]);
  }
  return n;
}
function k(e, n) {
  return e.rules.every((r) => {
    const t = n[r.rule];
    return t ? t.input === "none" ? !0 : t.input === "products" || t.input === "categories" ? Array.isArray(r.value) && r.value.length > 0 : t.input === "days" || t.input === "number" || t.input === "money" ? r.value !== "" && r.value !== null && Number(r.value) >= 0 : String(r.value ?? "").trim() !== "" : !1;
  });
}
function N(e, n, r, t) {
  const s = `{${n}}`, a = r ?? e.length, u = t ?? a;
  return { text: e.slice(0, a) + s + e.slice(u), cursor: a + s.length };
}
const d = {
  customer: ["first_name", "name", "email", "orders_count", "total_spent", "days_since_last_order"],
  orders: ["last_order_number", "last_order_date", "order_number", "review_items"],
  cart: ["cart_items", "cart_total", "cart_url", "wishlist_items", "wishlist_url"],
  store: ["store_name", "store_url", "account_url", "unsubscribe_url"],
  voucher: ["voucher_code"]
};
function T(e) {
  const n = new Set(Object.values(d).flat()), r = Object.entries(d).map(([t, s]) => [t, s.filter((a) => a in e).map((a) => [a, e[a]])]);
  return r.push(["other", Object.entries(e).filter(([t]) => !n.has(t))]), r.filter(([, t]) => t.length > 0);
}
function C(e, n) {
  const r = /* @__PURE__ */ new Set();
  for (const t of e.matchAll(/\{([a-z_]+)(?:\|[^{}]*)?\}/g))
    n.includes(t[1]) || r.add(t[1]);
  return [...r];
}
function A(e, n, r = String) {
  return n > 0 ? `${r(Math.round(e / n * 1e3) / 10)}%` : "—";
}
function O(e) {
  return e === "" ? e : y(e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "));
}
function $({ id: e, name: n, due: r, graceMinutes: t, disabled: s = !1, onReschedule: a }) {
  const { Button: u } = b, { router: l, Link: f } = w, [h, p] = _();
  if (e === null) return null;
  const g = async () => {
    await h({ title: o('Send ":name" now?', { name: n }), description: o("It goes to everyone who matches the audience today."), confirmLabel: o("Send now") }) && l.post(m(`commerce/marketing/${e}/send`), {}, { preserveScroll: !0 });
  };
  return /* @__PURE__ */ i("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-amber-500/40 cm:bg-amber-500/10 cm:px-4 cm:py-3 cm:text-sm", children: [
    /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ c("strong", { children: o("Not sent: due :date", { date: v(r) }) }),
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: t == null ? o("The store's scheduler or queue was down when it was due.") : o("The store's scheduler or queue was down when it was due, and it was reached more than :minutes minutes late, so it was not sent.", { minutes: Math.max(t, 2) }) })
    ] }),
    /* @__PURE__ */ i("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
      a ? /* @__PURE__ */ c(u, { size: "sm", variant: "outline", disabled: s, onClick: a, children: o("Reschedule") }) : /* @__PURE__ */ c(u, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ c(f, { href: m(`commerce/marketing/${e}/edit`), children: o("Reschedule") }) }),
      /* @__PURE__ */ c(u, { size: "sm", disabled: s, title: s ? o("Save first") : void 0, onClick: g, children: o("Send now") })
    ] }),
    p
  ] });
}
export {
  $ as M,
  j as a,
  k as b,
  S as d,
  T as g,
  N as i,
  A as r,
  O as s,
  C as u
};
