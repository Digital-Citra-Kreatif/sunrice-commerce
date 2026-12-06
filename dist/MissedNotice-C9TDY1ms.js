import { i as h, j as i, b as c, t as a, n as p, c as g, a as m } from "./main-A0oUyx4Z.js";
const w = (e) => globalThis.Sunrice?.t?.(e) ?? e;
function x(e) {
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
function y(e) {
  const r = [];
  for (const [t, n] of Object.entries(e)) {
    let s = r.find(([u]) => u === n.group);
    s || (s = [n.group, []], r.push(s)), s[1].push([t, n]);
  }
  return r;
}
function b(e, r) {
  return e.rules.every((t) => {
    const n = r[t.rule];
    return n ? n.input === "none" ? !0 : n.input === "products" || n.input === "categories" ? Array.isArray(t.value) && t.value.length > 0 : n.input === "days" || n.input === "number" || n.input === "money" ? t.value !== "" && t.value !== null && Number(t.value) >= 0 : String(t.value ?? "").trim() !== "" : !1;
  });
}
function k(e, r, t, n) {
  const s = `{${r}}`, u = t ?? e.length, o = n ?? u;
  return { text: e.slice(0, u) + s + e.slice(o), cursor: u + s.length };
}
function N(e, r) {
  const t = /* @__PURE__ */ new Set();
  for (const n of e.matchAll(/\{([a-z_]+)(?:\|[^{}]*)?\}/g))
    r.includes(n[1]) || t.add(n[1]);
  return [...t];
}
function S(e, r) {
  return r > 0 ? `${Math.round(e / r * 1e3) / 10}%` : "—";
}
function T(e) {
  return e === "" ? e : w(e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "));
}
function j({ id: e, name: r, due: t, graceMinutes: n, disabled: s = !1, onReschedule: u }) {
  const { Button: o } = g, { router: l, Link: d } = h;
  if (e === null) return null;
  const f = () => {
    window.confirm(a('Send ":name" now? It goes to everyone who matches the audience today.', { name: r })) && l.post(m(`commerce/marketing/${e}/send`), {}, { preserveScroll: !0 });
  };
  return /* @__PURE__ */ i("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-amber-500/40 cm:bg-amber-500/10 cm:px-4 cm:py-3 cm:text-sm", children: [
    /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ c("strong", { children: a("Not sent: due :date", { date: p(t) }) }),
      /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: n == null ? a("The store's scheduler or queue was down when it was due.") : a("The store's scheduler or queue was down when it was due, and it was reached more than :minutes minutes late, so it was not sent.", { minutes: Math.max(n, 2) }) })
    ] }),
    /* @__PURE__ */ i("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
      u ? /* @__PURE__ */ c(o, { size: "sm", variant: "outline", disabled: s, onClick: u, children: a("Reschedule") }) : /* @__PURE__ */ c(o, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ c(d, { href: m(`commerce/marketing/${e}/edit`), children: a("Reschedule") }) }),
      /* @__PURE__ */ c(o, { size: "sm", disabled: s, title: s ? a("Save first") : void 0, onClick: f, children: a("Send now") })
    ] })
  ] });
}
export {
  j as M,
  b as a,
  x as d,
  y as g,
  k as i,
  S as r,
  T as s,
  N as u
};
