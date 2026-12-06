import { R as p, j as t, c as C, b as r, a as c, i as x, d as k, u as F, P as N, F as D, m as P } from "./main-Bkr5k2IM.js";
function B({ codes: a }) {
  const { Card: f, CardHeader: s, CardTitle: d, CardDescription: i, CardContent: v, Button: l, Input: m, Label: n } = C, [h, g] = p.useState("100"), [o, e] = p.useState(a.prefix ?? ""), [y, b] = p.useState(!1), S = (u) => {
    u.preventDefault(), b(!0), x.router.post(c(a.generateUrl), { count: Number(h), prefix: o }, { preserveScroll: !0, onFinish: () => b(!1) });
  };
  return /* @__PURE__ */ t(f, { children: [
    /* @__PURE__ */ t(s, { children: [
      /* @__PURE__ */ r(d, { children: "Single-use codes" }),
      /* @__PURE__ */ r(i, { children: a.total > 0 ? `${a.total} codes, ${a.used} used. Each works once; only these codes apply${a.enabled ? "" : " once “Single-use codes only” is on"}.` : "Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions." })
    ] }),
    /* @__PURE__ */ r(v, { children: /* @__PURE__ */ t("form", { onSubmit: S, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ r(n, { htmlFor: "voucher-codes-count", children: "How many" }),
        /* @__PURE__ */ r(m, { id: "voucher-codes-count", type: "number", min: 1, max: a.max, value: h, onChange: (u) => g(u.target.value), className: "cm:w-28" })
      ] }),
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ r(n, { htmlFor: "voucher-codes-prefix", children: "Prefix" }),
        /* @__PURE__ */ r(m, { id: "voucher-codes-prefix", value: o, onChange: (u) => e(u.target.value.toUpperCase()), className: "cm:w-44" })
      ] }),
      /* @__PURE__ */ r(l, { type: "submit", disabled: y, children: "Generate codes" }),
      a.total > 0 && /* @__PURE__ */ r(l, { type: "button", variant: "outline", onClick: () => {
        window.location.href = c(a.exportUrl);
      }, children: "Download CSV" })
    ] }) })
  ] });
}
const w = "commerce-schema-form";
function j({ title: a, description: f, form: s, breadcrumbs: d = [], deleteUrl: i, deleteConfirm: v, codes: l, actions: m = [] }) {
  const { Button: n } = C;
  k(), F([...d.map((e) => ({ ...e, href: e.href ? c(e.href) : void 0 })), { label: a }]);
  const [h, g] = p.useState(!1), o = [...d].reverse().find((e) => e.href && e.href !== "commerce");
  return /* @__PURE__ */ t("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      N,
      {
        title: a,
        description: f,
        back: o?.href ? { href: c(o.href), label: `Back to ${o.label.toLowerCase()}` } : void 0,
        actions: i || m.length > 0 ? /* @__PURE__ */ t(D, { children: [
          m.map((e) => /* @__PURE__ */ r(
            n,
            {
              type: "button",
              variant: "outline",
              onClick: () => (!e.confirm || window.confirm(e.confirm)) && x.router.visit(c(e.url), { method: e.method ?? "post", preserveScroll: !0 }),
              children: e.label
            },
            e.url
          )),
          i && /* @__PURE__ */ r(
            n,
            {
              type: "button",
              variant: "outline",
              className: "cm:text-destructive",
              onClick: () => window.confirm(v ?? "Delete this?") && x.router.delete(c(i)),
              children: "Delete"
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ r(n, { type: "submit", form: w, disabled: h, children: s.submitLabel })
      }
    ),
    /* @__PURE__ */ r(P, { form: s, id: w, onProcessing: g, storageKey: `commerce:form:${s.action.replace(/\/\d+/g, "")}` }),
    l ? /* @__PURE__ */ r(B, { codes: l }) : null
  ] });
}
export {
  j as default
};
