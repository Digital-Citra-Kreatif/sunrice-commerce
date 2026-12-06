import { i as g, j as c, x as f, b as t, E as k, t as a, c as x, a as s, S as b } from "./main-Dbrx2VDs.js";
function C({ sections: o, methods: n, instanceTypes: d }) {
  const { Card: h, CardContent: p, Button: r, Switch: u } = x, { Link: y, router: l } = g, m = (e, i) => l.post(s("commerce/settings/payments/move"), { key: e, direction: i }, { preserveScroll: !0 });
  return /* @__PURE__ */ c(f, { sections: o, current: "payments", title: a("Payments"), description: a("Payment methods offered at checkout and on the pay page, in this order."), children: [
    n.length === 0 && /* @__PURE__ */ t(k, { title: a("No payment methods"), description: a("Switch on Bank transfer, QRIS and cash on delivery in Features, or install a gateway package.") }),
    n.length > 0 && /* @__PURE__ */ t(h, { children: /* @__PURE__ */ t(p, { className: "cm:p-0", children: /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: n.map((e, i) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:px-4 cm:py-3", children: [
      /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
        /* @__PURE__ */ t(y, { href: s(e.edit_url), className: "cm:font-medium cm:hover:underline", children: e.title }),
        /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
          e.type,
          e.instance ? ` · ${e.key}` : ""
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
        !e.active && /* @__PURE__ */ t(b, { children: a("Off") }),
        /* @__PURE__ */ t(r, { variant: "ghost", size: "sm", "aria-label": a("Move up"), disabled: i === 0, onClick: () => m(e.key, "up"), children: "↑" }),
        /* @__PURE__ */ t(r, { variant: "ghost", size: "sm", "aria-label": a("Move down"), disabled: i === n.length - 1, onClick: () => m(e.key, "down"), children: "↓" }),
        /* @__PURE__ */ t(
          u,
          {
            checked: e.active,
            "aria-label": a(":name active", { name: e.title }),
            onCheckedChange: (v) => l.put(s(`commerce/settings/payments/${e.key}/active`), { active: v }, { preserveScroll: !0 })
          }
        )
      ] })
    ] }, e.key)) }) }) }),
    d.length > 0 && /* @__PURE__ */ t("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: d.map((e) => /* @__PURE__ */ t(r, { variant: "outline", onClick: () => l.post(s("commerce/settings/payments/instances"), { type: e.key }), children: a("Add :method", { method: e.label.toLowerCase() }) }, e.key)) })
  ] });
}
export {
  C as default
};
