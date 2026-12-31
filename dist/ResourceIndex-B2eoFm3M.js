import { i as h, u as m, a as u, b as i, t as l, c as t, Q as g, j as f, P as b, d as v, S as U } from "./main-BvhVSF-m.js";
import { D as x } from "./DataTable-Bk4WDg9W.js";
function S(e) {
  const { Button: c, TrashBanner: s } = v, { Link: d, router: o } = h, r = e.trash?.on === !0;
  return m(), u([{ label: l("Shop"), href: i("commerce") }, ...e.settingsNavigation ? [{ label: l("Store settings"), href: i("commerce/settings") }] : [], { label: e.title }]), /* @__PURE__ */ t(g, { settingsNavigation: e.settingsNavigation, children: /* @__PURE__ */ f("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      b,
      {
        title: e.title,
        trashed: r,
        description: r ? void 0 : e.description,
        primary: e.createUrl && !r ? /* @__PURE__ */ t(c, { asChild: !0, children: /* @__PURE__ */ t(d, { href: i(e.createUrl), children: e.createLabel ?? l("New") }) }) : void 0,
        menu: e.exportUrl && !r ? [{ label: l("Export CSV"), href: e.exportUrl + window.location.search, download: !0 }] : void 0
      }
    ),
    r && /* @__PURE__ */ t(s, { items: e.title.toLowerCase(), onBack: () => o.get(window.location.pathname) }),
    /* @__PURE__ */ t(
      x,
      {
        ...e,
        items: e.title.toLowerCase(),
        bulkUrl: e.bulkUrl ? i(e.bulkUrl) : void 0,
        rowHref: (a) => a.href ? i(a.href) : null,
        emptyAction: e.createUrl ? /* @__PURE__ */ t(c, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ t(d, { href: i(e.createUrl), children: e.createLabel ?? l("New") }) }) : void 0,
        renderCell: (a, n) => n.type === "badge" && a[n.key] != null ? /* @__PURE__ */ t(U, { tone: a[`${n.key}_tone`] ?? "neutral", children: String(a[n.key]) }) : void 0
      }
    )
  ] }) });
}
export {
  S as default
};
