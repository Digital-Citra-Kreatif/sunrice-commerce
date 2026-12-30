import { i as g, j as c, G as f, b as t, E as k, t as a, c as x, a as r, S } from "./main-DXEaJfph.js";
function w(n) {
  return new RegExp("^\\p{Lu}(?!\\p{Lu})", "u").test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n;
}
function N({ sections: n, methods: i, instanceTypes: d }) {
  const { Card: h, CardContent: p, Button: l, Switch: u } = x, { Link: y, router: m } = g, o = (e, s) => m.post(r("commerce/settings/payments/move"), { key: e, direction: s }, { preserveScroll: !0 });
  return /* @__PURE__ */ c(f, { sections: n, current: "payments", title: a("Payments"), description: a("Payment methods offered at checkout and on the pay page, in this order."), children: [
    i.length === 0 && /* @__PURE__ */ t(k, { title: a("No payment methods"), description: a("Switch on Bank transfer, QRIS and cash on delivery in Features, or install a gateway package.") }),
    i.length > 0 && /* @__PURE__ */ t(h, { children: /* @__PURE__ */ t(p, { className: "cm:p-0", children: /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: i.map((e, s) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:px-4 cm:py-3", children: [
      /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
        /* @__PURE__ */ t(y, { href: r(e.edit_url), className: "cm:font-medium cm:hover:underline", children: e.title }),
        /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
          e.type,
          e.instance ? ` · ${e.key}` : ""
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
        !e.active && /* @__PURE__ */ t(S, { children: a("Off") }),
        /* @__PURE__ */ t(l, { variant: "ghost", size: "sm", "aria-label": a("Move :name up", { name: e.title }), disabled: s === 0, onClick: () => o(e.key, "up"), children: "↑" }),
        /* @__PURE__ */ t(l, { variant: "ghost", size: "sm", "aria-label": a("Move :name down", { name: e.title }), disabled: s === i.length - 1, onClick: () => o(e.key, "down"), children: "↓" }),
        /* @__PURE__ */ t(
          u,
          {
            checked: e.active,
            "aria-label": a(":name active", { name: e.title }),
            onCheckedChange: (v) => m.put(r(`commerce/settings/payments/${e.key}/active`), { active: v }, { preserveScroll: !0 })
          }
        )
      ] })
    ] }, e.key)) }) }) }),
    d.length > 0 && /* @__PURE__ */ t("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: d.map((e) => /* @__PURE__ */ t(l, { variant: "outline", onClick: () => m.post(r("commerce/settings/payments/instances"), { type: e.key }), children: a("Add :method", { method: w(e.label) }) }, e.key)) })
  ] });
}
export {
  N as default
};
