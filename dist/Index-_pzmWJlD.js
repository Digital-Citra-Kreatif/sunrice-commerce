import { i as b, R as g, d as D, u as S, a as v, t, j as r, b as a, P as $, c as N, o as I, S as F, q as T, e as A } from "./main-CPvfkP4e.js";
import { D as H } from "./DataTable-CybFersK.js";
function x(c) {
  const i = c.trim().replace(/^[−–]/, "-");
  return /^[+-]?\d+$/.test(i) ? Number(i) : null;
}
function B(c, i, o) {
  if (i !== "set" && c.trim() === "") return o;
  const d = x(c);
  return d === null ? null : i === "set" ? d : o + d;
}
const E = { in_stock: "ok", out_of_stock: "error", backorder: "warning" }, L = (c) => ({ in_stock: t("In stock"), out_of_stock: t("Out of stock"), backorder: t("On backorder") })[c] ?? c.replace(/_/g, " ");
function P({ row: c, reasons: i, onClose: o }) {
  const { Dialog: d, DialogContent: u, DialogHeader: s, DialogTitle: l, DialogDescription: j, DialogFooter: q, Button: p, Input: k, Label: m } = N, n = b.useForm({ mode: "add", quantity: "", reason: "manual", note: "" }), [h, f] = g.useState(null), y = g.useCallback(() => {
    f(null), T(v(`commerce/inventory/${c.id}/history`)).then((e) => f(e.data)).catch(() => f("failed"));
  }, [c.id]);
  g.useEffect(y, [y]);
  const _ = B(n.data.quantity, n.data.mode, c.stock_quantity ?? 0), C = () => {
    n.transform((e) => ({ ...e, quantity: x(e.quantity) ?? e.quantity })), n.post(v(`commerce/inventory/${c.id}/adjust`), { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ a(d, { open: !0, onOpenChange: (e) => !e && o(), children: /* @__PURE__ */ r(u, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ r(s, { children: [
      /* @__PURE__ */ a(l, { children: t("Adjust stock") }),
      /* @__PURE__ */ r(j, { children: [
        c.product_title,
        c.sku ? ` · ${c.sku}` : "",
        ". ",
        t("Now: :stock.", { stock: c.track_stock ? c.stock_quantity ?? 0 : t("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ r("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", noValidate: !0, onSubmit: (e) => {
      e.preventDefault(), C();
    }, children: [
      /* @__PURE__ */ r("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1", children: [
          /* @__PURE__ */ a(m, { htmlFor: "adjust-mode", children: t("Change") }),
          /* @__PURE__ */ r("select", { id: "adjust-mode", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: n.data.mode, onChange: (e) => n.setData("mode", e.target.value), children: [
            /* @__PURE__ */ a("option", { value: "add", children: t("Add or remove") }),
            /* @__PURE__ */ a("option", { value: "set", children: t("Set to") })
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(m, { htmlFor: "adjust-quantity", children: n.data.mode === "set" ? t("New stock") : t("Units (+/−)") }),
          /* @__PURE__ */ a(
            k,
            {
              id: "adjust-quantity",
              type: "text",
              inputMode: n.data.mode === "set" ? "numeric" : "text",
              autoComplete: "off",
              placeholder: n.data.mode === "set" ? void 0 : t("5 or -5"),
              value: n.data.quantity,
              onChange: (e) => n.setData("quantity", e.target.value),
              "aria-invalid": n.errors.quantity ? !0 : void 0,
              "aria-describedby": n.errors.quantity ? "adjust-quantity-error" : void 0
            }
          ),
          n.errors.quantity && /* @__PURE__ */ a("p", { id: "adjust-quantity-error", role: "alert", className: "cm:text-xs cm:text-destructive", children: n.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(m, { htmlFor: "adjust-reason", children: t("Reason") }),
          /* @__PURE__ */ a("select", { id: "adjust-reason", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: n.data.reason, onChange: (e) => n.setData("reason", e.target.value), children: i.map((e) => /* @__PURE__ */ a("option", { value: e, children: e[0].toUpperCase() + e.slice(1) }, e)) })
        ] }),
        /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(m, { htmlFor: "adjust-note", children: t("Note") }),
          /* @__PURE__ */ a(k, { id: "adjust-note", value: n.data.note, onChange: (e) => n.setData("note", e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ r("p", { className: "cm:text-sm", children: [
        t("Stock after:"),
        " ",
        /* @__PURE__ */ a("strong", { children: _ ?? "—" })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm", children: [
      /* @__PURE__ */ a("p", { className: "cm:font-medium", children: t("History") }),
      h === null ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: t("Loading…") }) : h === "failed" ? /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", role: "alert", children: [
        /* @__PURE__ */ a("span", { children: t("The history couldn't be loaded.") }),
        /* @__PURE__ */ a(p, { type: "button", variant: "outline", size: "sm", onClick: y, children: t("Try again") })
      ] }) : h.length === 0 ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: t("No changes yet.") }) : h.map((e) => /* @__PURE__ */ r("div", { className: "cm:flex cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ r("span", { children: [
          e.delta > 0 ? `+${e.delta}` : e.delta,
          " → ",
          e.quantity_after,
          " · ",
          e.reason,
          e.reference ? ` (${e.reference.type} #${e.reference.id})` : "",
          e.note ? ` · ${e.note}` : ""
        ] }),
        /* @__PURE__ */ r("span", { className: "cm:whitespace-nowrap cm:text-muted-foreground", children: [
          e.user ? `${e.user}, ` : "",
          A(e.at)
        ] })
      ] }, e.id))
    ] }),
    /* @__PURE__ */ r(q, { children: [
      /* @__PURE__ */ a(p, { variant: "outline", type: "button", onClick: o, children: t("Cancel") }),
      /* @__PURE__ */ a(p, { type: "submit", form: "adjust-stock", disabled: n.processing, children: t("Save") })
    ] })
  ] }) });
}
function z(c) {
  const { Button: i } = N, { Link: o } = b, [d, u] = g.useState(null);
  return D(), S([{ label: t("Shop"), href: v("commerce") }, { label: t("Inventory") }]), /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a($, { title: t("Inventory"), description: t("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ a(
      H,
      {
        ...c,
        searchPlaceholder: t("Search products or SKUs…"),
        onRowClick: c.can.adjust ? (s) => u(s) : void 0,
        renderCell: (s, l) => {
          if (l.key === "product_title" && s.edit_url) return /* @__PURE__ */ r("span", { className: "cm:inline-flex cm:items-center cm:gap-2", children: [
            s.product_title,
            /* @__PURE__ */ a(i, { asChild: !0, variant: "ghost", size: "icon", className: "cm:size-8 cm:shrink-0", children: /* @__PURE__ */ a(o, { href: s.edit_url, title: t("Edit product"), "aria-label": t("Edit product :name", { name: s.product_title }), children: /* @__PURE__ */ a(I, {}) }) })
          ] });
          if (l.key === "status") return /* @__PURE__ */ a(F, { tone: s.low ? "warning" : E[s.status], children: s.low ? t("Low") : L(s.status) });
          if (l.key === "stock_quantity") return s.track_stock ? s.stock_quantity : /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: "—" });
        }
      }
    ),
    d && /* @__PURE__ */ a(P, { row: d, reasons: c.reasons, onClose: () => u(null) })
  ] });
}
export {
  z as default
};
