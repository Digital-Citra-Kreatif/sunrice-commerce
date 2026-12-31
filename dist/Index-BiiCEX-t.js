import { i as p, u as f, a as x, b as c, t as r, j as l, c as t, P as g, d as b, S as n } from "./main-DshkFoqQ.js";
import { D as C } from "./DataTable--HRO0zWW.js";
const P = { published: "ok", trashed: "error" };
function y(a) {
  const { Button: s, DropdownMenu: o, DropdownMenuTrigger: i, DropdownMenuContent: u, DropdownMenuItem: m } = b, { Link: d } = p;
  return f(), x([{ label: r("Shop"), href: c("commerce") }, { label: r("Products") }]), /* @__PURE__ */ l("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      g,
      {
        title: r("Products"),
        description: r("Products are entries: opening one goes to the editor."),
        primary: a.create.length === 1 ? /* @__PURE__ */ t(s, { asChild: !0, children: /* @__PURE__ */ t(d, { href: c(a.create[0].url), children: r("New product") }) }) : a.create.length > 1 ? (
          // Several product collections: choose which the product goes in.
          /* @__PURE__ */ l(o, { children: [
            /* @__PURE__ */ t(i, { asChild: !0, children: /* @__PURE__ */ t(s, { children: r("New product") }) }),
            /* @__PURE__ */ t(u, { align: "end", children: a.create.map((e) => /* @__PURE__ */ t(m, { asChild: !0, children: /* @__PURE__ */ t(d, { href: c(e.url), children: e.label }) }, e.url)) })
          ] })
        ) : void 0,
        menu: [
          ...a.canExport ? [{ label: r("Export CSV"), href: c("commerce/products/export"), download: !0 }] : [],
          ...a.canImport ? [{ label: r("Import CSV"), href: c("commerce/products/import") }] : []
        ]
      }
    ),
    /* @__PURE__ */ t(
      C,
      {
        ...a,
        items: r("Products").toLowerCase(),
        searchPlaceholder: r("Search titles or SKUs…"),
        rowHref: (e) => c(e.href),
        renderCell: (e, h) => {
          switch (h.key) {
            case "product_title":
              return /* @__PURE__ */ l("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1", children: [
                /* @__PURE__ */ t("span", { className: "cm:min-w-0 cm:max-w-full cm:truncate cm:font-medium cm:max-lg:whitespace-normal", children: e.product_title }),
                e.featured && /* @__PURE__ */ t(n, { tone: "outline", children: r("Featured") }),
                e.sync_failed && /* @__PURE__ */ t("span", { title: e.sync_error ?? "", children: /* @__PURE__ */ t(n, { tone: "error", children: r("Can't be bought") }) })
              ] });
            case "state":
              return /* @__PURE__ */ t(n, { tone: P[e.state], children: e.state_label });
            case "stock":
              return e.stock === null ? "—" : /* @__PURE__ */ t("span", { className: e.in_stock === !1 ? "cm:text-destructive" : "", children: e.stock });
            case "type":
              return /* @__PURE__ */ t(n, { tone: "outline", children: e.type });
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
