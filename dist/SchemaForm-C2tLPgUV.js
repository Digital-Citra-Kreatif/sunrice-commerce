import { R as v, j as o, c as S, b as t, t as r, a as c, i as C, d as D, u as F, P as N, F as P, o as B } from "./main-BvQXxWqS.js";
import { u as L } from "./ConfirmDialog-DTrmy9M7.js";
function j({ codes: a }) {
  const { Card: g, CardHeader: s, CardTitle: f, CardDescription: l, CardContent: b, Button: i, Input: u, Label: n } = S, [p, x] = v.useState("100"), [m, y] = v.useState(a.prefix ?? ""), [d, e] = v.useState(!1), k = (h) => {
    h.preventDefault(), e(!0), C.router.post(c(a.generateUrl), { count: Number(p), prefix: m }, { preserveScroll: !0, onFinish: () => e(!1) });
  };
  return /* @__PURE__ */ o(g, { children: [
    /* @__PURE__ */ o(s, { children: [
      /* @__PURE__ */ t(f, { children: r("Single-use codes") }),
      /* @__PURE__ */ t(l, { children: a.total > 0 ? a.enabled ? r(":total codes, :used used. Each works once; only these codes apply.", { total: a.total, used: a.used }) : r(":total codes, :used used. Each works once; only these codes apply once “Single-use codes only” is on.", { total: a.total, used: a.used }) : r("Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions.") })
    ] }),
    /* @__PURE__ */ t(b, { children: /* @__PURE__ */ o("form", { onSubmit: k, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", children: [
      /* @__PURE__ */ o("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(n, { htmlFor: "voucher-codes-count", children: r("How many") }),
        /* @__PURE__ */ t(u, { id: "voucher-codes-count", type: "number", min: 1, max: a.max, value: p, onChange: (h) => x(h.target.value), className: "cm:w-28" })
      ] }),
      /* @__PURE__ */ o("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(n, { htmlFor: "voucher-codes-prefix", children: r("Prefix") }),
        /* @__PURE__ */ t(u, { id: "voucher-codes-prefix", value: m, onChange: (h) => y(h.target.value.toUpperCase()), className: "cm:w-44" })
      ] }),
      /* @__PURE__ */ t(i, { type: "submit", disabled: d, children: r("Generate codes") }),
      a.total > 0 && /* @__PURE__ */ t(i, { type: "button", variant: "outline", onClick: () => {
        window.location.href = c(a.exportUrl);
      }, children: r("Download CSV") })
    ] }) })
  ] });
}
const w = "commerce-schema-form";
function R({ title: a, description: g, form: s, breadcrumbs: f = [], deleteUrl: l, deleteConfirm: b, codes: i, actions: u = [] }) {
  const { Button: n } = S;
  D(), F([...f.map((e) => ({ ...e, href: e.href ? c(e.href) : void 0 })), { label: a }]);
  const [p, x] = v.useState(!1), [m, y] = L(), d = [...f].reverse().find((e) => e.href && e.href !== "commerce");
  return /* @__PURE__ */ o("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      N,
      {
        title: a,
        description: g,
        back: d?.href ? { href: c(d.href), label: r("Back to :page", { page: d.label.toLowerCase() }) } : void 0,
        actions: l || u.length > 0 ? /* @__PURE__ */ o(P, { children: [
          u.map((e) => /* @__PURE__ */ t(
            n,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                e.confirm && !await m(e.confirm, { confirmLabel: e.label }) || C.router.visit(c(e.url), { method: e.method ?? "post", preserveScroll: !0 });
              },
              children: e.label
            },
            e.url
          )),
          l && /* @__PURE__ */ t(
            n,
            {
              type: "button",
              variant: "outline",
              className: "cm:text-destructive",
              onClick: async () => {
                await m(b || r("Delete this?"), { confirmLabel: r("Delete"), destructive: !0 }) && C.router.delete(c(l));
              },
              children: r("Delete")
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ t(n, { type: "submit", form: w, disabled: p, children: s.submitLabel })
      }
    ),
    /* @__PURE__ */ t(B, { form: s, id: w, onProcessing: x, storageKey: `commerce:form:${s.action.replace(/\/\d+/g, "")}` }),
    i ? /* @__PURE__ */ t(j, { codes: i }) : null,
    y
  ] });
}
export {
  R as default
};
