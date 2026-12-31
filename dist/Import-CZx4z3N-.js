import { i as P, u as j, a as I, b as s, t, j as r, c, P as L, d as f, F as D, k as m, r as k } from "./main-C-H9m538.js";
import { I as F } from "./InputError-DFIbSIJy.js";
const U = ["price", "compare_at_price", "cost"], B = (a) => ({ price: t("Price"), compare_at_price: t("Compare-at price"), cost: t("Cost"), stock: t("Stock"), weight: t("Weight (g)"), active: t("Active") })[a] ?? a, x = (a, l) => l === null || l === "" ? "—" : typeof l == "boolean" ? l ? t("Yes") : t("No") : typeof l == "number" ? U.includes(a) ? k(l) : m(l) : l;
function _(a) {
  const { Button: l, Card: p, CardContent: u, Input: w, Label: C } = f, { useForm: y, router: v, Link: S } = P;
  j(), I([{ label: t("Shop"), href: s("commerce") }, { label: t("Products"), href: s("commerce/products") }, { label: t("Import") }]);
  const n = y({ file: null, create: !1, publish: !1 }), d = a.preview ?? [], h = d.filter((e) => e.error === null && e.create), b = new Set(h.map((e) => e.create.product.toLowerCase())).size, o = d.filter((e) => e.error === null && (Object.keys(e.changes).length > 0 || e.create)), g = d.filter((e) => e.error !== null);
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ c(L, { title: t("Import products"), back: { href: s("commerce/products"), label: t("Back") } }),
    a.result && /* @__PURE__ */ c(p, { children: /* @__PURE__ */ c(u, { children: /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-2", "aria-labelledby": "import-result-title", children: [
      /* @__PURE__ */ c("h2", { id: "import-result-title", className: "cm:font-semibold", children: t("Import results") }),
      /* @__PURE__ */ r("p", { className: "cm:text-sm", children: [
        a.result.summary,
        " ",
        t("Some changes were skipped.")
      ] }),
      /* @__PURE__ */ c("ul", { className: "cm:list-disc cm:space-y-1 cm:pl-5 cm:text-sm", children: a.result.skipped.map((e, i) => /* @__PURE__ */ r("li", { children: [
        t("Line :line", { line: e.line }),
        " · ",
        /* @__PURE__ */ c("strong", { children: e.sku }),
        " · ",
        e.reason
      ] }, i)) })
    ] }) }) }),
    /* @__PURE__ */ c(p, { children: /* @__PURE__ */ c(u, { children: /* @__PURE__ */ r("form", { className: "cm:grid cm:max-w-xl cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), n.post(s("commerce/products/import"), { forceFormData: !0 });
    }, children: [
      /* @__PURE__ */ c(C, { htmlFor: "import-file", children: t("CSV file") }),
      /* @__PURE__ */ c(
        w,
        {
          id: "import-file",
          type: "file",
          accept: ".csv,text/csv",
          "aria-describedby": "import-help",
          onChange: (e) => n.setData("file", e.target.files?.[0] ?? null)
        }
      ),
      /* @__PURE__ */ r("p", { id: "import-help", className: "cm:text-sm cm:text-muted-foreground", children: [
        t("Start from one of these files:"),
        " ",
        /* @__PURE__ */ c("a", { className: "cm:underline", href: s("commerce/products/import/template"), children: t("Empty template") }),
        a.canExport && /* @__PURE__ */ r(D, { children: [
          " · ",
          /* @__PURE__ */ c("a", { className: "cm:underline", href: s("commerce/products/export"), children: t("Your products (CSV)") })
        ] }),
        /* @__PURE__ */ c("br", {}),
        t("Rows are matched by SKU; blank cells keep the value. Up to :max rows.", { max: m(a.maxRows) })
      ] }),
      /* @__PURE__ */ r("details", { className: "cm:text-sm", children: [
        /* @__PURE__ */ c("summary", { className: "cm:cursor-pointer cm:font-medium", children: t("Columns") }),
        /* @__PURE__ */ c("dl", { className: "cm:mt-2 cm:grid cm:gap-1", children: a.columns.map((e) => /* @__PURE__ */ r("div", { children: [
          /* @__PURE__ */ c("dt", { className: "cm:inline cm:font-mono", children: e.columns }),
          " ",
          /* @__PURE__ */ c("dd", { className: "cm:inline cm:text-muted-foreground", children: e.note })
        ] }, e.columns)) })
      ] }),
      a.canCreate && /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ r("label", { className: "cm:flex cm:items-start cm:gap-2", children: [
          /* @__PURE__ */ c(f.Checkbox, { className: "cm:mt-1", checked: n.data.create, onCheckedChange: (e) => n.setData("create", e === !0) }),
          /* @__PURE__ */ c("span", { children: t("Create products for new SKUs (upload their photos to Media first)") })
        ] }),
        n.data.create && /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:pl-6", children: [
          /* @__PURE__ */ c(f.Checkbox, { checked: n.data.publish, onCheckedChange: (e) => n.setData("publish", e === !0) }),
          /* @__PURE__ */ c("span", { children: t("Publish new products (otherwise they're drafts)") })
        ] })
      ] }),
      /* @__PURE__ */ c(F, { message: n.errors.file }),
      /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(l, { type: "submit", disabled: n.processing || n.data.file === null, children: t("Preview changes") }) })
    ] }) }) }),
    a.preview !== null && /* @__PURE__ */ c(p, { children: /* @__PURE__ */ c(u, { children: /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "preview-title", children: [
      /* @__PURE__ */ c("h2", { id: "preview-title", className: "cm:text-lg cm:font-semibold", children: [
        o.length - h.length === 1 ? t("1 variant changes") : t(":count variants change", { count: m(o.length - h.length) }),
        b > 0 && t(":products new products (:variants variants)", { products: m(b), variants: m(h.length) }),
        g.length > 0 && (g.length === 1 ? t("1 row can't be used") : t(":count rows can't be used", { count: m(g.length) }))
      ].filter(Boolean).join(" · ") }),
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto cm:rounded-lg cm:border", children: /* @__PURE__ */ r("table", { className: "cm:w-full cm:text-sm", children: [
        /* @__PURE__ */ c("thead", { children: /* @__PURE__ */ r("tr", { className: "cm:border-b cm:text-left", children: [
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Line") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("SKU") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Product") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Changes") })
        ] }) }),
        /* @__PURE__ */ c("tbody", { children: d.filter((e) => e.error !== null || Object.keys(e.changes).length > 0 || e.create).map((e) => /* @__PURE__ */ r("tr", { className: "cm:border-b cm:align-top", children: [
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.line }),
          /* @__PURE__ */ c("td", { className: "cm:p-2 cm:font-mono", children: e.sku || "—" }),
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.product || "—" }),
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.error !== null ? /* @__PURE__ */ c("span", { className: "cm:text-destructive", children: e.error }) : e.create ? /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ c("strong", { children: t("New") }),
            " · ",
            t("price :amount", { amount: k(e.create.price) }),
            e.create.stock !== null ? " · " + t("stock :count", { count: m(e.create.stock) }) : "",
            e.create.images?.length ? " · " + (e.create.images.length === 1 ? t("1 photo") : t(":count photos", { count: e.create.images.length })) : "",
            e.create.description ? " · " + t("description") : ""
          ] }) : /* @__PURE__ */ c("ul", { children: Object.entries(e.changes).map(([i, N]) => /* @__PURE__ */ r("li", { children: [
            B(i),
            ": ",
            x(i, N.from),
            " → ",
            /* @__PURE__ */ c("strong", { children: x(i, N.to) })
          ] }, i)) }) })
        ] }, e.line)) })
      ] }) }),
      /* @__PURE__ */ r("div", { className: "cm:flex cm:gap-2", children: [
        o.length > 0 && /* @__PURE__ */ c(l, { type: "button", onClick: () => v.post(s("commerce/products/import/apply"), { token: a.token }), children: o.length === 1 ? t("Apply 1 change") : t("Apply :count changes", { count: m(o.length) }) }),
        /* @__PURE__ */ c(l, { asChild: !0, variant: "outline", children: /* @__PURE__ */ c(S, { href: s("commerce/products"), children: t("Cancel") }) })
      ] })
    ] }) }) })
  ] });
}
export {
  _ as default
};
