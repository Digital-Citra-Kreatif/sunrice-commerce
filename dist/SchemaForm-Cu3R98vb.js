import { R as f, j as n, c as S, b as e, t as a, a as m, i as y, d as B, u as D, P as L, F as N, S as M, r as F, g as P } from "./main-QNGgbhWP.js";
import { u as V } from "./ConfirmDialog-faSjhhh3.js";
function j({ codes: r }) {
  const { Card: i, CardHeader: o, CardTitle: c, CardDescription: l, CardContent: g, Button: s, Input: v, Label: d } = S, [u, h] = f.useState("100"), [b, w] = f.useState(r.prefix ?? ""), [x, C] = f.useState(!1), p = (t) => {
    t.preventDefault(), C(!0), y.router.post(m(r.generateUrl), { count: Number(u), prefix: b }, { preserveScroll: !0, onFinish: () => C(!1) });
  };
  return /* @__PURE__ */ n(i, { children: [
    /* @__PURE__ */ n(o, { children: [
      /* @__PURE__ */ e(c, { children: a("Single-use codes") }),
      /* @__PURE__ */ e(l, { children: r.total > 0 ? r.enabled ? a(":total codes, :used used. Each works once; only these codes apply.", { total: r.total, used: r.used }) : a(":total codes, :used used. They apply only while “Single-use codes” is chosen.", { total: r.total, used: r.used }) : a("Make a batch of unique codes, for example one per email or WhatsApp contact. Each works once.") })
    ] }),
    /* @__PURE__ */ e(g, { children: /* @__PURE__ */ n("form", { onSubmit: p, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(d, { htmlFor: "voucher-codes-count", children: a("How many") }),
        /* @__PURE__ */ e(v, { id: "voucher-codes-count", type: "number", min: 1, max: r.max, value: u, onChange: (t) => h(t.target.value), className: "cm:w-28" })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(d, { htmlFor: "voucher-codes-prefix", children: a("Prefix") }),
        /* @__PURE__ */ e(v, { id: "voucher-codes-prefix", value: b, onChange: (t) => w(t.target.value.toUpperCase()), className: "cm:w-44" })
      ] }),
      /* @__PURE__ */ e(s, { type: "submit", disabled: x, children: a("Generate codes") }),
      r.total > 0 && /* @__PURE__ */ e(s, { type: "button", variant: "outline", onClick: () => {
        window.location.href = m(r.exportUrl);
      }, children: a("Download CSV") })
    ] }) })
  ] });
}
const k = "commerce-schema-form";
function R({ title: r, description: i, copy: o, status: c, form: l, breadcrumbs: g = [], deleteUrl: s, deleteConfirm: v, codes: d, actions: u = [] }) {
  const { Button: h } = S;
  B(), D([...g.map((t) => ({ ...t, href: t.href ? m(t.href) : void 0 })), { label: r }]);
  const [b, w] = f.useState(!1), [x, C] = V(), p = [...g].reverse().find((t) => t.href && t.href !== "commerce");
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      L,
      {
        title: r,
        description: o || c ? /* @__PURE__ */ n("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
          c && /* @__PURE__ */ e(M, { tone: c.tone, children: c.label }),
          o && /* @__PURE__ */ e(H, { text: o.text, label: o.label }),
          i && /* @__PURE__ */ e("span", { children: i })
        ] }) : i,
        back: p?.href ? { href: m(p.href), label: a("Back to :page", { page: p.label.toLowerCase() }) } : void 0,
        actions: s || u.length > 0 ? /* @__PURE__ */ n(N, { children: [
          u.map((t) => /* @__PURE__ */ e(
            h,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                t.confirm && !await x(t.confirm, { confirmLabel: t.label }) || y.router.visit(m(t.url), { method: t.method ?? "post", preserveScroll: !0 });
              },
              children: t.label
            },
            t.url
          )),
          s && // As the CMS's entry editor: an outline trash icon before Save, with the styled confirm.
          /* @__PURE__ */ e(
            h,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:text-destructive",
              "aria-label": a("Delete"),
              title: a("Delete"),
              onClick: async () => {
                await x(v || a("Delete this?"), { confirmLabel: a("Delete"), destructive: !0 }) && y.router.delete(m(s));
              },
              children: /* @__PURE__ */ e(T, {})
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ e(h, { type: "submit", form: k, disabled: b, children: l.submitLabel })
      }
    ),
    /* @__PURE__ */ e(F, { form: l, id: k, onProcessing: w, storageKey: `commerce:form:${l.action.replace(/\/\d+/g, "")}` }),
    d ? /* @__PURE__ */ e(j, { codes: d }) : null,
    C
  ] });
}
function T() {
  return /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M3 6h18" }),
    /* @__PURE__ */ e("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
    /* @__PURE__ */ e("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
    /* @__PURE__ */ e("path", { d: "M10 11v6" }),
    /* @__PURE__ */ e("path", { d: "M14 11v6" })
  ] });
}
function H({ text: r, label: i }) {
  const [o, c] = f.useState(!1);
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      onClick: () => {
        navigator.clipboard && navigator.clipboard.writeText(r).then(() => {
          c(!0), window.setTimeout(() => c(!1), 1500);
        }, () => P.error(a("Copy failed.")));
      },
      "aria-label": `${i}: ${r}`,
      title: i,
      className: "cm:inline-flex cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:bg-muted/50 cm:px-2 cm:py-0.5 cm:font-mono cm:text-xs cm:font-medium cm:text-foreground cm:hover:bg-muted cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
      children: [
        r,
        /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3.5 cm:text-muted-foreground", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: o ? /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) : /* @__PURE__ */ n(N, { children: [
          /* @__PURE__ */ e("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
          /* @__PURE__ */ e("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
        ] }) }),
        /* @__PURE__ */ e("span", { "aria-live": "polite", className: "cm:sr-only", children: o ? a("Copied") : "" })
      ]
    }
  );
}
export {
  R as default
};
