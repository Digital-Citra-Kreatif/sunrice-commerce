import { i as k, u as y, a as s, t, j as a, b as c, P as v, c as C, F as S } from "./main-CdOvQdCk.js";
import { I as j } from "./InputError-DQPv8Hec.js";
const h = (r) => r === null || r === "" ? "—" : typeof r == "boolean" ? r ? "yes" : "no" : String(r);
function D(r) {
  const { Button: d, Input: f, Label: b } = C, { useForm: x, router: N, Link: w } = k;
  y([{ label: t("Shop"), href: s("commerce") }, { label: t("Products"), href: s("commerce/products") }, { label: t("Import") }]);
  const l = x({ file: null, create: !1, publish: !1 }), m = r.preview ?? [], i = m.filter((e) => e.error === null && e.create), u = new Set(i.map((e) => e.create.product.toLowerCase())).size, n = m.filter((e) => e.error === null && (Object.keys(e.changes).length > 0 || e.create)), p = m.filter((e) => e.error !== null);
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ c(v, { title: t("Import products"), description: t("Change prices, stock and more from a CSV: rows are matched by SKU, and blank cells keep the value.") }),
    r.result && /* @__PURE__ */ a("section", { className: "cm:grid cm:gap-2 cm:rounded-lg cm:border cm:p-4", "aria-labelledby": "import-result-title", children: [
      /* @__PURE__ */ c("h2", { id: "import-result-title", className: "cm:font-semibold", children: t("Import results") }),
      /* @__PURE__ */ a("p", { className: "cm:text-sm", children: [
        r.result.summary,
        " ",
        t("Some changes were skipped.")
      ] }),
      /* @__PURE__ */ c("ul", { className: "cm:list-disc cm:space-y-1 cm:pl-5 cm:text-sm", children: r.result.skipped.map((e, o) => /* @__PURE__ */ a("li", { children: [
        t("Line :line", { line: e.line }),
        " · ",
        /* @__PURE__ */ c("strong", { children: e.sku }),
        " · ",
        e.reason
      ] }, o)) })
    ] }),
    /* @__PURE__ */ a("form", { className: "cm:grid cm:max-w-xl cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), l.post(s("commerce/products/import"), { forceFormData: !0 });
    }, children: [
      /* @__PURE__ */ c(b, { htmlFor: "import-file", children: t("CSV file") }),
      /* @__PURE__ */ c(
        f,
        {
          id: "import-file",
          type: "file",
          accept: ".csv,text/csv",
          "aria-describedby": "import-help",
          onChange: (e) => l.setData("file", e.target.files?.[0] ?? null)
        }
      ),
      /* @__PURE__ */ a("p", { id: "import-help", className: "cm:text-sm cm:text-muted-foreground", children: [
        r.canExport && /* @__PURE__ */ a(S, { children: [
          t("Start from"),
          " ",
          /* @__PURE__ */ c("a", { className: "cm:underline", href: s("commerce/products/export"), children: t("the export") }),
          ". "
        ] }),
        t("Columns: :columns; the import changes :changeable. Amounts in the store's currency with a dot for decimals; 0 clears a compare-at price or cost. Up to :max rows.", {
          columns: r.columns.join(", "),
          changeable: r.changeable.filter((e) => e !== "stock" || r.canAdjustStock).join(", "),
          max: r.maxRows
        })
      ] }),
      r.canCreate && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ a("label", { className: "cm:flex cm:items-start cm:gap-2", children: [
          /* @__PURE__ */ c("input", { type: "checkbox", className: "cm:mt-1", checked: l.data.create, onChange: (e) => l.setData("create", e.target.checked) }),
          /* @__PURE__ */ c("span", { children: t("Create products for SKUs no product has. Rows with the same product become one product, their variant (S, M…) its variants; option names them (Size by default) and category files the product under a category. Each new row needs a price.") })
        ] }),
        l.data.create && /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:gap-2 cm:pl-6", children: [
          /* @__PURE__ */ c("input", { type: "checkbox", checked: l.data.publish, onChange: (e) => l.setData("publish", e.target.checked) }),
          /* @__PURE__ */ c("span", { children: t("Publish new products (otherwise they're drafts, to add photos first)") })
        ] })
      ] }),
      /* @__PURE__ */ c(j, { message: l.errors.file }),
      /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(d, { type: "submit", disabled: l.processing || l.data.file === null, children: t("Preview changes") }) })
    ] }),
    r.preview !== null && /* @__PURE__ */ a("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "preview-title", children: [
      /* @__PURE__ */ a("h2", { id: "preview-title", className: "cm:text-lg cm:font-semibold", children: [
        n.length - i.length === 1 ? t(":count variant changes", { count: n.length - i.length }) : t(":count variants change", { count: n.length - i.length }),
        u > 0 ? ", " + t(":products new products (:variants variants)", { products: u, variants: i.length }) : "",
        p.length > 0 ? ", " + t(":count rows can't be used", { count: p.length }) : ""
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto cm:rounded-lg cm:border", children: /* @__PURE__ */ a("table", { className: "cm:w-full cm:text-sm", children: [
        /* @__PURE__ */ c("thead", { children: /* @__PURE__ */ a("tr", { className: "cm:border-b cm:text-left", children: [
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Line") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("SKU") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Product") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Changes") })
        ] }) }),
        /* @__PURE__ */ c("tbody", { children: m.filter((e) => e.error !== null || Object.keys(e.changes).length > 0 || e.create).map((e) => /* @__PURE__ */ a("tr", { className: "cm:border-b cm:align-top", children: [
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.line }),
          /* @__PURE__ */ c("td", { className: "cm:p-2 cm:font-mono", children: e.sku || "—" }),
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.product || "—" }),
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.error !== null ? /* @__PURE__ */ c("span", { className: "cm:text-destructive", children: e.error }) : e.create ? /* @__PURE__ */ a("span", { children: [
            /* @__PURE__ */ c("strong", { children: t("New") }),
            " · ",
            t("price :amount", { amount: h(e.create.price) }),
            e.create.stock !== null ? " · " + t("stock :count", { count: e.create.stock }) : ""
          ] }) : /* @__PURE__ */ c("ul", { children: Object.entries(e.changes).map(([o, g]) => /* @__PURE__ */ a("li", { children: [
            o,
            ": ",
            h(g.from),
            " → ",
            /* @__PURE__ */ c("strong", { children: h(g.to) })
          ] }, o)) }) })
        ] }, e.line)) })
      ] }) }),
      /* @__PURE__ */ a("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ a(d, { type: "button", disabled: n.length === 0, onClick: () => N.post(s("commerce/products/import/apply"), { token: r.token }), children: [
          "Apply ",
          n.length,
          " ",
          n.length === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ c(d, { asChild: !0, variant: "outline", children: /* @__PURE__ */ c(w, { href: s("commerce/products"), children: t("Cancel") }) })
      ] })
    ] })
  ] });
}
export {
  D as default
};
