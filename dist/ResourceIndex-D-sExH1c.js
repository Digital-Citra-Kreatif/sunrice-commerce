import { i as h, u, a as m, b as l, t as n, j as f, c as t, P as b, d as U, S as x } from "./main-CwOdAg3C.js";
import { D as k } from "./DataTable-DiOW7DEo.js";
function C(e) {
  const { Button: c, TrashBanner: o } = U, { Link: d, router: s } = h, r = e.trash?.on === !0;
  return u(), m([{ label: n("Shop"), href: l("commerce") }, { label: e.title }]), /* @__PURE__ */ f("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      b,
      {
        title: e.title,
        trashed: r,
        description: r ? void 0 : e.description,
        primary: e.createUrl && !r ? /* @__PURE__ */ t(c, { asChild: !0, children: /* @__PURE__ */ t(d, { href: l(e.createUrl), children: e.createLabel ?? n("New") }) }) : void 0,
        menu: e.exportUrl && !r ? [{ label: n("Export CSV"), href: e.exportUrl + window.location.search, download: !0 }] : void 0
      }
    ),
    r && /* @__PURE__ */ t(o, { items: e.title.toLowerCase(), onBack: () => s.get(window.location.pathname) }),
    /* @__PURE__ */ t(
      k,
      {
        ...e,
        items: e.title.toLowerCase(),
        bulkUrl: e.bulkUrl ? l(e.bulkUrl) : void 0,
        rowHref: (a) => a.href ? l(a.href) : null,
        emptyAction: e.createUrl ? /* @__PURE__ */ t(c, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ t(d, { href: l(e.createUrl), children: e.createLabel ?? n("New") }) }) : void 0,
        renderCell: (a, i) => i.type === "badge" && a[i.key] != null ? /* @__PURE__ */ t(x, { tone: a[`${i.key}_tone`] ?? "neutral", children: String(a[i.key]) }) : void 0
      }
    )
  ] });
}
export {
  C as default
};
