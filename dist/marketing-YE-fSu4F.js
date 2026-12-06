const a = (e) => globalThis.Sunrice?.t?.(e) ?? e;
function i(e) {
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
function l(e) {
  const r = [];
  for (const [t, n] of Object.entries(e)) {
    let u = r.find(([s]) => s === n.group);
    u || (u = [n.group, []], r.push(u)), u[1].push([t, n]);
  }
  return r;
}
function f(e, r) {
  return e.rules.every((t) => {
    const n = r[t.rule];
    return n ? n.input === "none" ? !0 : n.input === "products" || n.input === "categories" ? Array.isArray(t.value) && t.value.length > 0 : n.input === "days" || n.input === "number" || n.input === "money" ? t.value !== "" && t.value !== null && Number(t.value) >= 0 : String(t.value ?? "").trim() !== "" : !1;
  });
}
function p(e, r, t, n) {
  const u = `{${r}}`, s = t ?? e.length, o = n ?? s;
  return { text: e.slice(0, s) + u + e.slice(o), cursor: s + u.length };
}
function g(e, r) {
  const t = /* @__PURE__ */ new Set();
  for (const n of e.matchAll(/\{([a-z_]+)(?:\|[^{}]*)?\}/g))
    r.includes(n[1]) || t.add(n[1]);
  return [...t];
}
function d(e, r) {
  return r > 0 ? `${Math.round(e / r * 1e3) / 10}%` : "—";
}
function h(e) {
  return e === "" ? e : a(e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "));
}
export {
  f as a,
  i as d,
  l as g,
  p as i,
  d as r,
  h as s,
  g as u
};
