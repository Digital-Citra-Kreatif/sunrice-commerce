import { i as c, d, u, a as r, j as h, b as a, P as m, c as s, S as o } from "./main-DV7jFbZN.js";
import { D as f } from "./DataTable-De0xOZTE.js";
function x(e) {
  const { Button: i } = s, { Link: n } = c;
  return d(), u([{ label: "Shop", href: r("commerce") }, { label: e.title }]), /* @__PURE__ */ h("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      m,
      {
        title: e.title,
        description: e.description,
        primary: e.createUrl ? /* @__PURE__ */ a(i, { asChild: !0, children: /* @__PURE__ */ a(n, { href: r(e.createUrl), children: e.createLabel ?? "New" }) }) : void 0,
        menu: e.exportUrl ? [{ label: "Export CSV", href: e.exportUrl + window.location.search, download: !0 }] : void 0
      }
    ),
    /* @__PURE__ */ a(
      f,
      {
        ...e,
        bulkUrl: e.bulkUrl ? r(e.bulkUrl) : void 0,
        rowHref: (l) => l.href ? r(l.href) : null,
        emptyAction: e.createUrl ? /* @__PURE__ */ a(i, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ a(n, { href: r(e.createUrl), children: e.createLabel ?? "New" }) }) : void 0,
        renderCell: (l, t) => t.type === "badge" && l[t.key] != null ? /* @__PURE__ */ a(o, { tone: l[`${t.key}_tone`] ?? "neutral", children: String(l[t.key]) }) : void 0
      }
    )
  ] });
}
export {
  x as default
};
