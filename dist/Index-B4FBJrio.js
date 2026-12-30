import { i as f, u as p, a as b, b as c, t, j as l, c as r, P as g, d as x, S as n } from "./main-D4lGpoEA.js";
import { D as C } from "./DataTable-CAnt-xbH.js";
const S = { published: "ok", draft: "neutral", scheduled: "info", trashed: "error" };
function y(a) {
  const { Button: d, DropdownMenu: i, DropdownMenuTrigger: o, DropdownMenuContent: u, DropdownMenuItem: h } = x, { Link: s } = f;
  return p(), b([{ label: t("Shop"), href: c("commerce") }, { label: t("Products") }]), /* @__PURE__ */ l("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      g,
      {
        title: t("Products"),
        description: t("Products are entries: opening one goes to the editor."),
        primary: a.create.length === 1 ? /* @__PURE__ */ r(d, { asChild: !0, children: /* @__PURE__ */ r(s, { href: c(a.create[0].url), children: t("New product") }) }) : a.create.length > 1 ? (
          // Several product collections: choose which the product goes in.
          /* @__PURE__ */ l(i, { children: [
            /* @__PURE__ */ r(o, { asChild: !0, children: /* @__PURE__ */ r(d, { children: t("New product") }) }),
            /* @__PURE__ */ r(u, { align: "end", children: a.create.map((e) => /* @__PURE__ */ r(h, { asChild: !0, children: /* @__PURE__ */ r(s, { href: c(e.url), children: e.label }) }, e.url)) })
          ] })
        ) : void 0,
        menu: [
          ...a.canExport ? [{ label: t("Export CSV"), href: c("commerce/products/export"), download: !0 }] : [],
          ...a.canImport ? [{ label: t("Import CSV"), href: c("commerce/products/import") }] : []
        ]
      }
    ),
    /* @__PURE__ */ r(
      C,
      {
        ...a,
        searchPlaceholder: t("Search titles or SKUs…"),
        rowHref: (e) => c(e.href),
        renderCell: (e, m) => {
          switch (m.key) {
            case "product_title":
              return /* @__PURE__ */ l("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ r("span", { className: "cm:font-medium", children: e.product_title }),
                e.featured && /* @__PURE__ */ r(n, { tone: "info", children: t("Featured") }),
                e.sync_failed && /* @__PURE__ */ r("span", { title: e.sync_error ?? "", children: /* @__PURE__ */ r(n, { tone: "error", children: t("Can't be bought") }) })
              ] });
            case "state":
              return /* @__PURE__ */ r(n, { tone: S[e.state], children: e.state_label });
            case "stock":
              return e.stock === null ? "—" : /* @__PURE__ */ r("span", { className: e.in_stock === !1 ? "cm:text-destructive" : "", children: e.stock });
            case "type":
              return /* @__PURE__ */ r(n, { children: e.type });
            default:
              return;
          }
        }
      }
    )
  ] });
}
export {
  y as default
};
