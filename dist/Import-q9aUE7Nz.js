import { i as k, u as v, a as n, t as c, j as r, b as t, P as C, c as S, F as f } from "./main-Bsqb591A.js";
import { I as j } from "./InputError-Z5E1X53t.js";
const h = (a) => a === null || a === "" ? "—" : typeof a == "boolean" ? a ? "yes" : "no" : String(a);
function D(a) {
  const { Button: d, Input: b, Label: x } = S, { useForm: N, router: w, Link: y } = k;
  v([{ label: c("Shop"), href: n("commerce") }, { label: c("Products"), href: n("commerce/products") }, { label: c("Import") }]);
  const l = N({ file: null, create: !1, publish: !1 }), o = a.preview ?? [], i = o.filter((e) => e.error === null && e.create), u = new Set(i.map((e) => e.create.product.toLowerCase())).size, s = o.filter((e) => e.error === null && (Object.keys(e.changes).length > 0 || e.create)), p = o.filter((e) => e.error !== null);
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(C, { title: c("Import products"), description: c("Change prices, stock and more from a CSV: rows are matched by SKU, and blank cells keep the value.") }),
    a.result && /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-2 cm:rounded-lg cm:border cm:p-4", "aria-labelledby": "import-result-title", children: [
      /* @__PURE__ */ t("h2", { id: "import-result-title", className: "cm:font-semibold", children: c("Import results") }),
      /* @__PURE__ */ r("p", { className: "cm:text-sm", children: [
        a.result.summary,
        " ",
        c("Some changes were skipped.")
      ] }),
      /* @__PURE__ */ t("ul", { className: "cm:list-disc cm:space-y-1 cm:pl-5 cm:text-sm", children: a.result.skipped.map((e, m) => /* @__PURE__ */ r("li", { children: [
        c("Line :line", { line: e.line }),
        " · ",
        /* @__PURE__ */ t("strong", { children: e.sku }),
        " · ",
        e.reason
      ] }, m)) })
    ] }),
    /* @__PURE__ */ r("form", { className: "cm:grid cm:max-w-xl cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), l.post(n("commerce/products/import"), { forceFormData: !0 });
    }, children: [
      /* @__PURE__ */ t(x, { htmlFor: "import-file", children: c("CSV file") }),
      /* @__PURE__ */ t(
        b,
        {
          id: "import-file",
          type: "file",
          accept: ".csv,text/csv",
          "aria-describedby": "import-help",
          onChange: (e) => l.setData("file", e.target.files?.[0] ?? null)
        }
      ),
      /* @__PURE__ */ r("p", { id: "import-help", className: "cm:text-sm cm:text-muted-foreground", children: [
        /* @__PURE__ */ t("a", { className: "cm:underline", href: n("commerce/products/import/template"), children: c("Download the template") }),
        a.canExport ? /* @__PURE__ */ r(f, { children: [
          " ",
          c("or start from"),
          " ",
          /* @__PURE__ */ t("a", { className: "cm:underline", href: n("commerce/products/export"), children: c("the export") }),
          ". "
        ] }) : ". ",
        a.canCreate && /* @__PURE__ */ r(f, { children: [
          c("To create products, the template also has option (what the variants are, Size by default) and category."),
          " "
        ] }),
        c("Columns: :columns; the import changes :changeable. Amounts in the store's currency with a dot for decimals; 0 clears a compare-at price or cost. Up to :max rows.", {
          columns: a.columns.join(", "),
          changeable: a.changeable.filter((e) => e !== "stock" || a.canAdjustStock).join(", "),
          max: a.maxRows
        })
      ] }),
      a.canCreate && /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ r("label", { className: "cm:flex cm:items-start cm:gap-2", children: [
          /* @__PURE__ */ t("input", { type: "checkbox", className: "cm:mt-1", checked: l.data.create, onChange: (e) => l.setData("create", e.target.checked) }),
          /* @__PURE__ */ t("span", { children: c("Create products for SKUs no product has. Rows with the same product become one product, their variant (S, M…) its variants; option names them (Size by default) and category files the product under a category. Each new row needs a price.") })
        ] }),
        l.data.create && /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:pl-6", children: [
          /* @__PURE__ */ t("input", { type: "checkbox", checked: l.data.publish, onChange: (e) => l.setData("publish", e.target.checked) }),
          /* @__PURE__ */ t("span", { children: c("Publish new products (otherwise they're drafts, to add photos first)") })
        ] })
      ] }),
      /* @__PURE__ */ t(j, { message: l.errors.file }),
      /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(d, { type: "submit", disabled: l.processing || l.data.file === null, children: c("Preview changes") }) })
    ] }),
    a.preview !== null && /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "preview-title", children: [
      /* @__PURE__ */ r("h2", { id: "preview-title", className: "cm:text-lg cm:font-semibold", children: [
        s.length - i.length === 1 ? c(":count variant changes", { count: s.length - i.length }) : c(":count variants change", { count: s.length - i.length }),
        u > 0 ? ", " + c(":products new products (:variants variants)", { products: u, variants: i.length }) : "",
        p.length > 0 ? ", " + c(":count rows can't be used", { count: p.length }) : ""
      ] }),
      /* @__PURE__ */ t("div", { className: "cm:overflow-x-auto cm:rounded-lg cm:border", children: /* @__PURE__ */ r("table", { className: "cm:w-full cm:text-sm", children: [
        /* @__PURE__ */ t("thead", { children: /* @__PURE__ */ r("tr", { className: "cm:border-b cm:text-left", children: [
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("Line") }),
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("SKU") }),
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("Product") }),
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("Changes") })
        ] }) }),
        /* @__PURE__ */ t("tbody", { children: o.filter((e) => e.error !== null || Object.keys(e.changes).length > 0 || e.create).map((e) => /* @__PURE__ */ r("tr", { className: "cm:border-b cm:align-top", children: [
          /* @__PURE__ */ t("td", { className: "cm:p-2", children: e.line }),
          /* @__PURE__ */ t("td", { className: "cm:p-2 cm:font-mono", children: e.sku || "—" }),
          /* @__PURE__ */ t("td", { className: "cm:p-2", children: e.product || "—" }),
          /* @__PURE__ */ t("td", { className: "cm:p-2", children: e.error !== null ? /* @__PURE__ */ t("span", { className: "cm:text-destructive", children: e.error }) : e.create ? /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ t("strong", { children: c("New") }),
            " · ",
            c("price :amount", { amount: h(e.create.price) }),
            e.create.stock !== null ? " · " + c("stock :count", { count: e.create.stock }) : ""
          ] }) : /* @__PURE__ */ t("ul", { children: Object.entries(e.changes).map(([m, g]) => /* @__PURE__ */ r("li", { children: [
            m,
            ": ",
            h(g.from),
            " → ",
            /* @__PURE__ */ t("strong", { children: h(g.to) })
          ] }, m)) }) })
        ] }, e.line)) })
      ] }) }),
      /* @__PURE__ */ r("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ t(d, { type: "button", disabled: s.length === 0, onClick: () => w.post(n("commerce/products/import/apply"), { token: a.token }), children: s.length === 1 ? c("Apply 1 change") : c("Apply :count changes", { count: s.length }) }),
        /* @__PURE__ */ t(d, { asChild: !0, variant: "outline", children: /* @__PURE__ */ t(y, { href: n("commerce/products"), children: c("Cancel") }) })
      ] })
    ] })
  ] });
}
export {
  D as default
};
