import { i as k, R as g, d as _, u as D, a as p, t as a, j as c, b as t, P as S, c as N, k as q, S as C, l as $, p as F } from "./main-CdOvQdCk.js";
import { D as I } from "./DataTable-BpyV5IMA.js";
const L = { in_stock: "ok", out_of_stock: "error", backorder: "warning" };
function A({ row: r, reasons: u, onClose: d }) {
  const { Dialog: o, DialogContent: l, DialogHeader: s, DialogTitle: i, DialogDescription: x, DialogFooter: b, Button: v, Input: f, Label: m } = N, n = k.useForm({ mode: "add", quantity: 0, reason: "manual", note: "" }), [h, y] = g.useState(null);
  g.useEffect(() => {
    $(p(`commerce/inventory/${r.id}/history`)).then((e) => y(e.data)).catch(() => y([]));
  }, [r.id]);
  const j = n.data.mode === "set" ? n.data.quantity : (r.stock_quantity ?? 0) + n.data.quantity;
  return /* @__PURE__ */ t(o, { open: !0, onOpenChange: (e) => !e && d(), children: /* @__PURE__ */ c(l, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ c(s, { children: [
      /* @__PURE__ */ t(i, { children: a("Adjust stock") }),
      /* @__PURE__ */ c(x, { children: [
        r.product_title,
        r.sku ? ` · ${r.sku}` : "",
        ". ",
        a("Now: :stock.", { stock: r.track_stock ? r.stock_quantity ?? 0 : a("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ c("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", onSubmit: (e) => {
      e.preventDefault(), n.post(p(`commerce/inventory/${r.id}/adjust`), { preserveScroll: !0, onSuccess: d });
    }, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-mode", children: a("Change") }),
          /* @__PURE__ */ c("select", { id: "adjust-mode", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: n.data.mode, onChange: (e) => n.setData("mode", e.target.value), children: [
            /* @__PURE__ */ t("option", { value: "add", children: a("Add or remove") }),
            /* @__PURE__ */ t("option", { value: "set", children: a("Set to") })
          ] })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-quantity", children: n.data.mode === "set" ? a("New stock") : a("Units (+/−)") }),
          /* @__PURE__ */ t(f, { id: "adjust-quantity", type: "number", value: n.data.quantity, onChange: (e) => n.setData("quantity", Number(e.target.value)) }),
          n.errors.quantity && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-destructive", children: n.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-reason", children: a("Reason") }),
          /* @__PURE__ */ t("select", { id: "adjust-reason", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: n.data.reason, onChange: (e) => n.setData("reason", e.target.value), children: u.map((e) => /* @__PURE__ */ t("option", { value: e, children: e[0].toUpperCase() + e.slice(1) }, e)) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(m, { htmlFor: "adjust-note", children: a("Note") }),
          /* @__PURE__ */ t(f, { id: "adjust-note", value: n.data.note, onChange: (e) => n.setData("note", e.target.value) })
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
          new Date(e.at).toLocaleString(F())
        ] })
      ] }, e.id))
    ] }),
    /* @__PURE__ */ c(b, { children: [
      /* @__PURE__ */ t(v, { variant: "outline", type: "button", onClick: d, children: a("Cancel") }),
      /* @__PURE__ */ t(v, { type: "submit", form: "adjust-stock", disabled: n.processing, children: a("Save") })
    ] })
  ] }) });
}
function H(r) {
  const { Button: u } = N, { Link: d } = k, [o, l] = g.useState(null);
  return _(), D([{ label: a("Shop"), href: p("commerce") }, { label: a("Inventory") }]), /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(S, { title: a("Inventory"), description: a("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ t(
      I,
      {
        ...r,
        searchPlaceholder: a("Search products or SKUs…"),
        onRowClick: r.can.adjust ? (s) => l(s) : void 0,
        renderCell: (s, i) => {
          if (i.key === "product_title" && s.edit_url) return /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:items-center cm:gap-2", children: [
            s.product_title,
            /* @__PURE__ */ t(u, { asChild: !0, variant: "ghost", size: "icon", className: "cm:size-8 cm:shrink-0", children: /* @__PURE__ */ t(d, { href: s.edit_url, title: a("Edit product"), "aria-label": a("Edit product :name", { name: s.product_title }), children: /* @__PURE__ */ t(q, {}) }) })
          ] });
          if (i.key === "status") return /* @__PURE__ */ t(C, { tone: s.low ? "warning" : L[s.status], children: s.low ? a("Low") : s.status.replace(/_/g, " ") });
          if (i.key === "stock_quantity") return s.track_stock ? s.stock_quantity : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: "—" });
        }
      }
    ),
    o && /* @__PURE__ */ t(A, { row: o, reasons: r.reasons, onClose: () => l(null) })
  ] });
}
export {
  H as default
};
