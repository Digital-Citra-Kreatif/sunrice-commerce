import { i as d, d as u, u as h, a as r, t as i, j as m, b as a, P as s, c as o, S as f } from "./main-C1TKZkro.js";
import { D as b } from "./DataTable-ocBhqhgo.js";
function k(e) {
  const { Button: n } = o, { Link: c } = d;
  return u(), h([{ label: i("Shop"), href: r("commerce") }, { label: e.title }]), /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      s,
      {
        title: e.title,
        description: e.description,
        primary: e.createUrl ? /* @__PURE__ */ a(n, { asChild: !0, children: /* @__PURE__ */ a(c, { href: r(e.createUrl), children: e.createLabel ?? i("New") }) }) : void 0,
        menu: e.exportUrl ? [{ label: i("Export CSV"), href: e.exportUrl + window.location.search, download: !0 }] : void 0
      }
    ),
    /* @__PURE__ */ a(
      b,
      {
        ...e,
        bulkUrl: e.bulkUrl ? r(e.bulkUrl) : void 0,
        rowHref: (l) => l.href ? r(l.href) : null,
        emptyAction: e.createUrl ? /* @__PURE__ */ a(n, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ a(c, { href: r(e.createUrl), children: e.createLabel ?? i("New") }) }) : void 0,
        renderCell: (l, t) => t.type === "badge" && l[t.key] != null ? /* @__PURE__ */ a(f, { tone: l[`${t.key}_tone`] ?? "neutral", children: String(l[t.key]) }) : void 0
      }
    )
  ] });
}
export {
  k as default
};
