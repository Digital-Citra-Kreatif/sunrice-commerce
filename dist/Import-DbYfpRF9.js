import { i as k, u as y, a as n, t, j as l, b as c, P as v, c as C, F as S } from "./main-DO-x7dVz.js";
import { I } from "./InputError-rs1LJGpc.js";
const p = (a) => a === null || a === "" ? "—" : typeof a == "boolean" ? a ? "yes" : "no" : String(a);
function D(a) {
  const { Button: d, Input: f, Label: b } = C, { useForm: N, router: x, Link: w } = k;
  y([{ label: t("Shop"), href: n("commerce") }, { label: t("Products"), href: n("commerce/products") }, { label: t("Import") }]);
  const r = N({ file: null, create: !1, publish: !1 }), i = a.preview ?? [], m = i.filter((e) => e.error === null && e.create), u = new Set(m.map((e) => e.create.product.toLowerCase())).size, s = i.filter((e) => e.error === null && (Object.keys(e.changes).length > 0 || e.create)), h = i.filter((e) => e.error !== null);
  return /* @__PURE__ */ l("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ c(v, { title: t("Import products") }),
    a.result && /* @__PURE__ */ l("section", { className: "cm:grid cm:gap-2 cm:rounded-lg cm:border cm:p-4", "aria-labelledby": "import-result-title", children: [
      /* @__PURE__ */ c("h2", { id: "import-result-title", className: "cm:font-semibold", children: t("Import results") }),
      /* @__PURE__ */ l("p", { className: "cm:text-sm", children: [
        a.result.summary,
        " ",
        t("Some changes were skipped.")
      ] }),
      /* @__PURE__ */ c("ul", { className: "cm:list-disc cm:space-y-1 cm:pl-5 cm:text-sm", children: a.result.skipped.map((e, o) => /* @__PURE__ */ l("li", { children: [
        t("Line :line", { line: e.line }),
        " · ",
        /* @__PURE__ */ c("strong", { children: e.sku }),
        " · ",
        e.reason
      ] }, o)) })
    ] }),
    /* @__PURE__ */ l("form", { className: "cm:grid cm:max-w-xl cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), r.post(n("commerce/products/import"), { forceFormData: !0 });
    }, children: [
      /* @__PURE__ */ c(b, { htmlFor: "import-file", children: t("CSV file") }),
      /* @__PURE__ */ c(
        f,
        {
          id: "import-file",
          type: "file",
          accept: ".csv,text/csv",
          "aria-describedby": "import-help",
          onChange: (e) => r.setData("file", e.target.files?.[0] ?? null)
        }
      ),
      /* @__PURE__ */ l("p", { id: "import-help", className: "cm:text-sm cm:text-muted-foreground", children: [
        /* @__PURE__ */ c("a", { className: "cm:underline", href: n("commerce/products/import/template"), children: t("Download the template") }),
        a.canExport ? /* @__PURE__ */ l(S, { children: [
          " ",
          t("or start from"),
          " ",
          /* @__PURE__ */ c("a", { className: "cm:underline", href: n("commerce/products/export"), children: t("the export") }),
          ". "
        ] }) : ". ",
        t("Rows are matched by SKU; blank cells keep the value. Up to :max rows.", { max: a.maxRows.toLocaleString() })
      ] }),
      /* @__PURE__ */ l("details", { className: "cm:text-sm", children: [
        /* @__PURE__ */ c("summary", { className: "cm:cursor-pointer cm:font-medium", children: t("Columns") }),
        /* @__PURE__ */ c("dl", { className: "cm:mt-2 cm:grid cm:gap-1", children: a.columns.map((e) => /* @__PURE__ */ l("div", { children: [
          /* @__PURE__ */ c("dt", { className: "cm:inline cm:font-mono", children: e.columns }),
          " ",
          /* @__PURE__ */ c("dd", { className: "cm:inline cm:text-muted-foreground", children: e.note })
        ] }, e.columns)) })
      ] }),
      a.canCreate && /* @__PURE__ */ l("div", { className: "cm:grid cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ l("label", { className: "cm:flex cm:items-start cm:gap-2", children: [
          /* @__PURE__ */ c("input", { type: "checkbox", className: "cm:mt-1", checked: r.data.create, onChange: (e) => r.setData("create", e.target.checked) }),
          /* @__PURE__ */ c("span", { children: t("Create products for new SKUs (upload their photos to Media first)") })
        ] }),
        r.data.create && /* @__PURE__ */ l("label", { className: "cm:flex cm:items-center cm:gap-2 cm:pl-6", children: [
          /* @__PURE__ */ c("input", { type: "checkbox", checked: r.data.publish, onChange: (e) => r.setData("publish", e.target.checked) }),
          /* @__PURE__ */ c("span", { children: t("Publish new products (otherwise they're drafts)") })
        ] })
      ] }),
      /* @__PURE__ */ c(I, { message: r.errors.file }),
      /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(d, { type: "submit", disabled: r.processing || r.data.file === null, children: t("Preview changes") }) })
    ] }),
    a.preview !== null && /* @__PURE__ */ l("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "preview-title", children: [
      /* @__PURE__ */ l("h2", { id: "preview-title", className: "cm:text-lg cm:font-semibold", children: [
        s.length - m.length === 1 ? t(":count variant changes", { count: s.length - m.length }) : t(":count variants change", { count: s.length - m.length }),
        u > 0 ? ", " + t(":products new products (:variants variants)", { products: u, variants: m.length }) : "",
        h.length > 0 ? ", " + (h.length === 1 ? t("1 row can't be used") : t(":count rows can't be used", { count: h.length })) : ""
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:overflow-x-auto cm:rounded-lg cm:border", children: /* @__PURE__ */ l("table", { className: "cm:w-full cm:text-sm", children: [
        /* @__PURE__ */ c("thead", { children: /* @__PURE__ */ l("tr", { className: "cm:border-b cm:text-left", children: [
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Line") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("SKU") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Product") }),
          /* @__PURE__ */ c("th", { className: "cm:p-2", children: t("Changes") })
        ] }) }),
        /* @__PURE__ */ c("tbody", { children: i.filter((e) => e.error !== null || Object.keys(e.changes).length > 0 || e.create).map((e) => /* @__PURE__ */ l("tr", { className: "cm:border-b cm:align-top", children: [
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.line }),
          /* @__PURE__ */ c("td", { className: "cm:p-2 cm:font-mono", children: e.sku || "—" }),
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.product || "—" }),
          /* @__PURE__ */ c("td", { className: "cm:p-2", children: e.error !== null ? /* @__PURE__ */ c("span", { className: "cm:text-destructive", children: e.error }) : e.create ? /* @__PURE__ */ l("span", { children: [
            /* @__PURE__ */ c("strong", { children: t("New") }),
            " · ",
            t("price :amount", { amount: p(e.create.price) }),
            e.create.stock !== null ? " · " + t("stock :count", { count: e.create.stock }) : "",
            e.create.images?.length ? " · " + (e.create.images.length === 1 ? t("1 photo") : t(":count photos", { count: e.create.images.length })) : "",
            e.create.description ? " · " + t("description") : ""
          ] }) : /* @__PURE__ */ c("ul", { children: Object.entries(e.changes).map(([o, g]) => /* @__PURE__ */ l("li", { children: [
            o,
            ": ",
            p(g.from),
            " → ",
            /* @__PURE__ */ c("strong", { children: p(g.to) })
          ] }, o)) }) })
        ] }, e.line)) })
      ] }) }),
      /* @__PURE__ */ l("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ c(d, { type: "button", disabled: s.length === 0, onClick: () => x.post(n("commerce/products/import/apply"), { token: a.token }), children: s.length === 1 ? t("Apply 1 change") : t("Apply :count changes", { count: s.length }) }),
        /* @__PURE__ */ c(d, { asChild: !0, variant: "outline", children: /* @__PURE__ */ c(w, { href: n("commerce/products"), children: t("Cancel") }) })
      ] })
    ] })
  ] });
}
export {
  D as default
};
