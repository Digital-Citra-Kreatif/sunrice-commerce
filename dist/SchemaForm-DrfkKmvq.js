import { R as f, j as o, c as y, b as t, t as r, a as s, i as b, d as F, u as N, P as D, F as P, o as B } from "./main-BlVzHQtT.js";
function j({ codes: a }) {
  const { Card: v, CardHeader: l, CardTitle: h, CardDescription: i, CardContent: g, Button: u, Input: m, Label: n } = y, [p, x] = f.useState("100"), [c, e] = f.useState(a.prefix ?? ""), [S, w] = f.useState(!1), k = (d) => {
    d.preventDefault(), w(!0), b.router.post(s(a.generateUrl), { count: Number(p), prefix: c }, { preserveScroll: !0, onFinish: () => w(!1) });
  };
  return /* @__PURE__ */ o(v, { children: [
    /* @__PURE__ */ o(l, { children: [
      /* @__PURE__ */ t(h, { children: r("Single-use codes") }),
      /* @__PURE__ */ t(i, { children: a.total > 0 ? a.enabled ? r(":total codes, :used used. Each works once; only these codes apply.", { total: a.total, used: a.used }) : r(":total codes, :used used. Each works once; only these codes apply once “Single-use codes only” is on.", { total: a.total, used: a.used }) : r("Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions.") })
    ] }),
    /* @__PURE__ */ t(g, { children: /* @__PURE__ */ o("form", { onSubmit: k, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", children: [
      /* @__PURE__ */ o("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(n, { htmlFor: "voucher-codes-count", children: r("How many") }),
        /* @__PURE__ */ t(m, { id: "voucher-codes-count", type: "number", min: 1, max: a.max, value: p, onChange: (d) => x(d.target.value), className: "cm:w-28" })
      ] }),
      /* @__PURE__ */ o("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(n, { htmlFor: "voucher-codes-prefix", children: r("Prefix") }),
        /* @__PURE__ */ t(m, { id: "voucher-codes-prefix", value: c, onChange: (d) => e(d.target.value.toUpperCase()), className: "cm:w-44" })
      ] }),
      /* @__PURE__ */ t(u, { type: "submit", disabled: S, children: r("Generate codes") }),
      a.total > 0 && /* @__PURE__ */ t(u, { type: "button", variant: "outline", onClick: () => {
        window.location.href = s(a.exportUrl);
      }, children: r("Download CSV") })
    ] }) })
  ] });
}
const C = "commerce-schema-form";
function H({ title: a, description: v, form: l, breadcrumbs: h = [], deleteUrl: i, deleteConfirm: g, codes: u, actions: m = [] }) {
  const { Button: n } = y;
  F(), N([...h.map((e) => ({ ...e, href: e.href ? s(e.href) : void 0 })), { label: a }]);
  const [p, x] = f.useState(!1), c = [...h].reverse().find((e) => e.href && e.href !== "commerce");
  return /* @__PURE__ */ o("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      D,
      {
        title: a,
        description: v,
        back: c?.href ? { href: s(c.href), label: r("Back to :page", { page: c.label.toLowerCase() }) } : void 0,
        actions: i || m.length > 0 ? /* @__PURE__ */ o(P, { children: [
          m.map((e) => /* @__PURE__ */ t(
            n,
            {
              type: "button",
              variant: "outline",
              onClick: () => (!e.confirm || window.confirm(e.confirm)) && b.router.visit(s(e.url), { method: e.method ?? "post", preserveScroll: !0 }),
              children: e.label
            },
            e.url
          )),
          i && /* @__PURE__ */ t(
            n,
            {
              type: "button",
              variant: "outline",
              className: "cm:text-destructive",
              onClick: () => window.confirm(g ?? r("Delete this?")) && b.router.delete(s(i)),
              children: r("Delete")
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ t(n, { type: "submit", form: C, disabled: p, children: l.submitLabel })
      }
    ),
    /* @__PURE__ */ t(B, { form: l, id: C, onProcessing: x, storageKey: `commerce:form:${l.action.replace(/\/\d+/g, "")}` }),
    u ? /* @__PURE__ */ t(j, { codes: u }) : null
  ] });
}
export {
  H as default
};
