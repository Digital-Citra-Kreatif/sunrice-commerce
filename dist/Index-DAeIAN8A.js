import { i as y, R as g, d as _, u as D, a as p, t as a, j as c, b as t, P as S, c as N, o as q, S as C, q as $, e as I } from "./main-C1TKZkro.js";
import { D as F } from "./DataTable-ocBhqhgo.js";
const A = { in_stock: "ok", out_of_stock: "error", backorder: "warning" }, B = (n) => ({ in_stock: a("In stock"), out_of_stock: a("Out of stock"), backorder: a("On backorder") })[n] ?? n.replace(/_/g, " ");
function E({ row: n, reasons: u, onClose: d }) {
  const { Dialog: i, DialogContent: l, DialogHeader: r, DialogTitle: o, DialogDescription: b, DialogFooter: x, Button: f, Input: k, Label: m } = N, s = y.useForm({ mode: "add", quantity: 0, reason: "manual", note: "" }), [h, v] = g.useState(null);
  g.useEffect(() => {
    $(p(`commerce/inventory/${n.id}/history`)).then((e) => v(e.data)).catch(() => v([]));
  }, [n.id]);
  const j = s.data.mode === "set" ? s.data.quantity : (n.stock_quantity ?? 0) + s.data.quantity;
  return /* @__PURE__ */ t(i, { open: !0, onOpenChange: (e) => !e && d(), children: /* @__PURE__ */ c(l, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ c(r, { children: [
      /* @__PURE__ */ t(o, { children: a("Adjust stock") }),
      /* @__PURE__ */ c(b, { children: [
        n.product_title,
        n.sku ? ` · ${n.sku}` : "",
        ". ",
        a("Now: :stock.", { stock: n.track_stock ? n.stock_quantity ?? 0 : a("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ c("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), s.post(p(`commerce/inventory/${n.id}/adjust`), { preserveScroll: !0, onSuccess: d });
    }, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-mode", children: a("Change") }),
          /* @__PURE__ */ c("select", { id: "adjust-mode", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: s.data.mode, onChange: (e) => s.setData("mode", e.target.value), children: [
            /* @__PURE__ */ t("option", { value: "add", children: a("Add or remove") }),
            /* @__PURE__ */ t("option", { value: "set", children: a("Set to") })
          ] })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-quantity", children: s.data.mode === "set" ? a("New stock") : a("Units (+/−)") }),
          /* @__PURE__ */ t(k, { id: "adjust-quantity", type: "number", value: s.data.quantity, onChange: (e) => s.setData("quantity", Number(e.target.value)) }),
          s.errors.quantity && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-destructive", children: s.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-reason", children: a("Reason") }),
          /* @__PURE__ */ t("select", { id: "adjust-reason", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: s.data.reason, onChange: (e) => s.setData("reason", e.target.value), children: u.map((e) => /* @__PURE__ */ t("option", { value: e, children: e[0].toUpperCase() + e.slice(1) }, e)) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-note", children: a("Note") }),
          /* @__PURE__ */ t(k, { id: "adjust-note", value: s.data.note, onChange: (e) => s.setData("note", e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
        a("Stock after:"),
        " ",
        /* @__PURE__ */ t("strong", { children: j })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm", children: [
      /* @__PURE__ */ t("p", { className: "cm:font-medium", children: a("History") }),
      h === null ? /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("Loading…") }) : h.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("No changes yet.") }) : h.map((e) => /* @__PURE__ */ c("div", { className: "cm:flex cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ c("span", { children: [
          e.delta > 0 ? `+${e.delta}` : e.delta,
          " → ",
          e.quantity_after,
          " · ",
          e.reason,
          e.reference ? ` (${e.reference.type} #${e.reference.id})` : "",
          e.note ? ` · ${e.note}` : ""
        ] }),
        /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap cm:text-muted-foreground", children: [
          e.user ? `${e.user}, ` : "",
          I(e.at)
        ] })
      ] }, e.id))
    ] }),
    /* @__PURE__ */ c(x, { children: [
      /* @__PURE__ */ t(f, { variant: "outline", type: "button", onClick: d, children: a("Cancel") }),
      /* @__PURE__ */ t(f, { type: "submit", form: "adjust-stock", disabled: s.processing, children: a("Save") })
    ] })
  ] }) });
}
function P(n) {
  const { Button: u } = N, { Link: d } = y, [i, l] = g.useState(null);
  return _(), D([{ label: a("Shop"), href: p("commerce") }, { label: a("Inventory") }]), /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(S, { title: a("Inventory"), description: a("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ t(
      F,
      {
        ...n,
        searchPlaceholder: a("Search products or SKUs…"),
        onRowClick: n.can.adjust ? (r) => l(r) : void 0,
        renderCell: (r, o) => {
          if (o.key === "product_title" && r.edit_url) return /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:items-center cm:gap-2", children: [
            r.product_title,
            /* @__PURE__ */ t(u, { asChild: !0, variant: "ghost", size: "icon", className: "cm:size-8 cm:shrink-0", children: /* @__PURE__ */ t(d, { href: r.edit_url, title: a("Edit product"), "aria-label": a("Edit product :name", { name: r.product_title }), children: /* @__PURE__ */ t(q, {}) }) })
          ] });
          if (o.key === "status") return /* @__PURE__ */ t(C, { tone: r.low ? "warning" : A[r.status], children: r.low ? a("Low") : B(r.status) });
          if (o.key === "stock_quantity") return r.track_stock ? r.stock_quantity : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: "—" });
        }
      }
    ),
    i && /* @__PURE__ */ t(E, { row: i, reasons: n.reasons, onClose: () => l(null) })
  ] });
}
export {
  P as default
};
