import { i as v, u as C, a as S, b as m, t as c, j as r, c as t, P, d as j, F as I, h as n, q as b } from "./main-DvbFJ4f3.js";
import { I as L } from "./InputError-CNu2jDo9.js";
const D = ["price", "compare_at_price", "cost"], F = (a) => ({ price: c("Price"), compare_at_price: c("Compare-at price"), cost: c("Cost"), stock: c("Stock"), weight: c("Weight (g)"), active: c("Active") })[a] ?? a, f = (a, l) => l === null || l === "" ? "—" : typeof l == "boolean" ? l ? c("Yes") : c("No") : typeof l == "number" ? D.includes(a) ? b(l) : n(l) : l;
function O(a) {
  const { Button: l, Input: N, Label: x } = j, { useForm: w, router: k, Link: y } = v;
  C(), S([{ label: c("Shop"), href: m("commerce") }, { label: c("Products"), href: m("commerce/products") }, { label: c("Import") }]);
  const s = w({ file: null, create: !1, publish: !1 }), d = a.preview ?? [], h = d.filter((e) => e.error === null && e.create), u = new Set(h.map((e) => e.create.product.toLowerCase())).size, o = d.filter((e) => e.error === null && (Object.keys(e.changes).length > 0 || e.create)), p = d.filter((e) => e.error !== null);
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(P, { title: c("Import products") }),
    a.result && /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-2 cm:rounded-lg cm:border cm:p-4", "aria-labelledby": "import-result-title", children: [
      /* @__PURE__ */ t("h2", { id: "import-result-title", className: "cm:font-semibold", children: c("Import results") }),
      /* @__PURE__ */ r("p", { className: "cm:text-sm", children: [
        a.result.summary,
        " ",
        c("Some changes were skipped.")
      ] }),
      /* @__PURE__ */ t("ul", { className: "cm:list-disc cm:space-y-1 cm:pl-5 cm:text-sm", children: a.result.skipped.map((e, i) => /* @__PURE__ */ r("li", { children: [
        c("Line :line", { line: e.line }),
        " · ",
        /* @__PURE__ */ t("strong", { children: e.sku }),
        " · ",
        e.reason
      ] }, i)) })
    ] }),
    /* @__PURE__ */ r("form", { className: "cm:grid cm:max-w-xl cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), s.post(m("commerce/products/import"), { forceFormData: !0 });
    }, children: [
      /* @__PURE__ */ t(x, { htmlFor: "import-file", children: c("CSV file") }),
      /* @__PURE__ */ t(
        N,
        {
          id: "import-file",
          type: "file",
          accept: ".csv,text/csv",
          "aria-describedby": "import-help",
          onChange: (e) => s.setData("file", e.target.files?.[0] ?? null)
        }
      ),
      /* @__PURE__ */ r("p", { id: "import-help", className: "cm:text-sm cm:text-muted-foreground", children: [
        c("Start from one of these files:"),
        " ",
        /* @__PURE__ */ t("a", { className: "cm:underline", href: m("commerce/products/import/template"), children: c("Empty template") }),
        a.canExport && /* @__PURE__ */ r(I, { children: [
          " · ",
          /* @__PURE__ */ t("a", { className: "cm:underline", href: m("commerce/products/export"), children: c("Your products (CSV)") })
        ] }),
        /* @__PURE__ */ t("br", {}),
        c("Rows are matched by SKU; blank cells keep the value. Up to :max rows.", { max: n(a.maxRows) })
      ] }),
      /* @__PURE__ */ r("details", { className: "cm:text-sm", children: [
        /* @__PURE__ */ t("summary", { className: "cm:cursor-pointer cm:font-medium", children: c("Columns") }),
        /* @__PURE__ */ t("dl", { className: "cm:mt-2 cm:grid cm:gap-1", children: a.columns.map((e) => /* @__PURE__ */ r("div", { children: [
          /* @__PURE__ */ t("dt", { className: "cm:inline cm:font-mono", children: e.columns }),
          " ",
          /* @__PURE__ */ t("dd", { className: "cm:inline cm:text-muted-foreground", children: e.note })
        ] }, e.columns)) })
      ] }),
      a.canCreate && /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ r("label", { className: "cm:flex cm:items-start cm:gap-2", children: [
          /* @__PURE__ */ t("input", { type: "checkbox", className: "cm:mt-1", checked: s.data.create, onChange: (e) => s.setData("create", e.target.checked) }),
          /* @__PURE__ */ t("span", { children: c("Create products for new SKUs (upload their photos to Media first)") })
        ] }),
        s.data.create && /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:pl-6", children: [
          /* @__PURE__ */ t("input", { type: "checkbox", checked: s.data.publish, onChange: (e) => s.setData("publish", e.target.checked) }),
          /* @__PURE__ */ t("span", { children: c("Publish new products (otherwise they're drafts)") })
        ] })
      ] }),
      /* @__PURE__ */ t(L, { message: s.errors.file }),
      /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(l, { type: "submit", disabled: s.processing || s.data.file === null, children: c("Preview changes") }) })
    ] }),
    a.preview !== null && /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "preview-title", children: [
      /* @__PURE__ */ t("h2", { id: "preview-title", className: "cm:text-lg cm:font-semibold", children: [
        o.length - h.length === 1 ? c("1 variant changes") : c(":count variants change", { count: n(o.length - h.length) }),
        u > 0 && c(":products new products (:variants variants)", { products: n(u), variants: n(h.length) }),
        p.length > 0 && (p.length === 1 ? c("1 row can't be used") : c(":count rows can't be used", { count: n(p.length) }))
      ].filter(Boolean).join(" · ") }),
      /* @__PURE__ */ t("div", { className: "cm:overflow-x-auto cm:rounded-lg cm:border", children: /* @__PURE__ */ r("table", { className: "cm:w-full cm:text-sm", children: [
        /* @__PURE__ */ t("thead", { children: /* @__PURE__ */ r("tr", { className: "cm:border-b cm:text-left", children: [
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("Line") }),
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("SKU") }),
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("Product") }),
          /* @__PURE__ */ t("th", { className: "cm:p-2", children: c("Changes") })
        ] }) }),
        /* @__PURE__ */ t("tbody", { children: d.filter((e) => e.error !== null || Object.keys(e.changes).length > 0 || e.create).map((e) => /* @__PURE__ */ r("tr", { className: "cm:border-b cm:align-top", children: [
          /* @__PURE__ */ t("td", { className: "cm:p-2", children: e.line }),
          /* @__PURE__ */ t("td", { className: "cm:p-2 cm:font-mono", children: e.sku || "—" }),
          /* @__PURE__ */ t("td", { className: "cm:p-2", children: e.product || "—" }),
          /* @__PURE__ */ t("td", { className: "cm:p-2", children: e.error !== null ? /* @__PURE__ */ t("span", { className: "cm:text-destructive", children: e.error }) : e.create ? /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ t("strong", { children: c("New") }),
            " · ",
            c("price :amount", { amount: b(e.create.price) }),
            e.create.stock !== null ? " · " + c("stock :count", { count: n(e.create.stock) }) : "",
            e.create.images?.length ? " · " + (e.create.images.length === 1 ? c("1 photo") : c(":count photos", { count: e.create.images.length })) : "",
            e.create.description ? " · " + c("description") : ""
          ] }) : /* @__PURE__ */ t("ul", { children: Object.entries(e.changes).map(([i, g]) => /* @__PURE__ */ r("li", { children: [
            F(i),
            ": ",
            f(i, g.from),
            " → ",
            /* @__PURE__ */ t("strong", { children: f(i, g.to) })
          ] }, i)) }) })
        ] }, e.line)) })
      ] }) }),
      /* @__PURE__ */ r("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ t(l, { type: "button", disabled: o.length === 0, onClick: () => k.post(m("commerce/products/import/apply"), { token: a.token }), children: o.length === 1 ? c("Apply 1 change") : c("Apply :count changes", { count: n(o.length) }) }),
        /* @__PURE__ */ t(l, { asChild: !0, variant: "outline", children: /* @__PURE__ */ t(y, { href: m("commerce/products"), children: c("Cancel") }) })
      ] })
    ] })
  ] });
}
export {
  O as default
};
