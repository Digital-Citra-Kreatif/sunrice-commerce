const a = (t, e) => t.trim().toLocaleLowerCase() === e.trim().toLocaleLowerCase();
function u(t) {
  const e = [{ kind: "status", status: t.status, label: t.status_label }];
  return t.type !== "order" || (a(t.payment_label, t.status_label) || e.push({ kind: "payment", status: t.payment_status, label: t.payment_label }), t.fulfillment_status !== "not_required" && !e.some((l) => a(l.label, t.fulfillment_label)) && e.push({ kind: "fulfillment", status: t.fulfillment_status, label: t.fulfillment_label })), e;
}
function i(t, e) {
  const l = /* @__PURE__ */ new Set();
  return t.filter((n) => {
    const s = e(n)?.trim().toLocaleLowerCase();
    return !s || l.has(s) ? !1 : (l.add(s), !0);
  });
}
export {
  i as d,
  u as o
};
