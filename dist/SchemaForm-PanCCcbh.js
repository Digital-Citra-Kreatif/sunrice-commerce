import { R as f, j as r, c as b, b as e, a as l, i as w, d as k, u as N, P as D, m as F } from "./main-CPnxgJhJ.js";
function P({ codes: a }) {
  const { Card: p, CardHeader: c, CardTitle: m, CardDescription: u, CardContent: v, Button: n, Input: o, Label: d } = b, [h, s] = f.useState("100"), [t, C] = f.useState(a.prefix ?? ""), [y, g] = f.useState(!1), S = (i) => {
    i.preventDefault(), g(!0), w.router.post(l(a.generateUrl), { count: Number(h), prefix: t }, { preserveScroll: !0, onFinish: () => g(!1) });
  };
  return /* @__PURE__ */ r(p, { children: [
    /* @__PURE__ */ r(c, { children: [
      /* @__PURE__ */ e(m, { children: "Single-use codes" }),
      /* @__PURE__ */ e(u, { children: a.total > 0 ? `${a.total} codes, ${a.used} used. Each works once; only these codes apply${a.enabled ? "" : " once “Single-use codes only” is on"}.` : "Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions." })
    ] }),
    /* @__PURE__ */ e(v, { children: /* @__PURE__ */ r("form", { onSubmit: S, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", children: [
      /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(d, { htmlFor: "voucher-codes-count", children: "How many" }),
        /* @__PURE__ */ e(o, { id: "voucher-codes-count", type: "number", min: 1, max: a.max, value: h, onChange: (i) => s(i.target.value), className: "cm:w-28" })
      ] }),
      /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(d, { htmlFor: "voucher-codes-prefix", children: "Prefix" }),
        /* @__PURE__ */ e(o, { id: "voucher-codes-prefix", value: t, onChange: (i) => C(i.target.value.toUpperCase()), className: "cm:w-44" })
      ] }),
      /* @__PURE__ */ e(n, { type: "submit", disabled: y, children: "Generate codes" }),
      a.total > 0 && /* @__PURE__ */ e(n, { type: "button", variant: "outline", onClick: () => {
        window.location.href = l(a.exportUrl);
      }, children: "Download CSV" })
    ] }) })
  ] });
}
const x = "commerce-schema-form";
function $({ title: a, description: p, form: c, breadcrumbs: m = [], deleteUrl: u, deleteConfirm: v, codes: n }) {
  const { Button: o } = b;
  k(), N([...m.map((t) => ({ ...t, href: t.href ? l(t.href) : void 0 })), { label: a }]);
  const [d, h] = f.useState(!1), s = [...m].reverse().find((t) => t.href && t.href !== "commerce");
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      D,
      {
        title: a,
        description: p,
        back: s?.href ? { href: l(s.href), label: `Back to ${s.label.toLowerCase()}` } : void 0,
        actions: u ? /* @__PURE__ */ e(
          o,
          {
            type: "button",
            variant: "outline",
            className: "cm:text-destructive",
            onClick: () => window.confirm(v ?? "Delete this?") && w.router.delete(l(u)),
            children: "Delete"
          }
        ) : void 0,
        primary: /* @__PURE__ */ e(o, { type: "submit", form: x, disabled: d, children: c.submitLabel })
      }
    ),
    /* @__PURE__ */ e(F, { form: c, id: x, onProcessing: h, storageKey: `commerce:form:${c.action.replace(/\/\d+/g, "")}` }),
    n ? /* @__PURE__ */ e(P, { codes: n }) : null
  ] });
}
export {
  $ as default
};
