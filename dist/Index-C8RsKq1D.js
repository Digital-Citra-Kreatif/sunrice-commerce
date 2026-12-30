import { i as N, R as u, d as D, u as S, a as k, t, j as n, b as a, P as $, S as A, o as F, c as I, e as T } from "./main-YsXNeseV.js";
import { D as H } from "./DataTable-DaNUiNjI.js";
import { f as R } from "./ConfirmDialog-BYV5NemD.js";
function j(c) {
  const i = c.trim().replace(/^[−–]/, "-");
  return /^[+-]?\d+$/.test(i) ? Number(i) : null;
}
function L(c, i, d) {
  if (i !== "set" && c.trim() === "") return d;
  const o = j(c);
  return o === null ? null : i === "set" ? o : d + o;
}
const O = { in_stock: "ok", out_of_stock: "error", backorder: "warning" }, U = (c) => ({ in_stock: t("In stock"), out_of_stock: t("Out of stock"), backorder: t("On backorder") })[c] ?? c.replace(/_/g, " ");
function B({ row: c, reasons: i, origin: d, onClose: o }) {
  const { Dialog: m, DialogContent: h, DialogHeader: s, DialogTitle: l, DialogDescription: x, DialogFooter: q, Button: p, Input: b, Label: g } = I, r = N.useForm({ mode: "add", quantity: "", reason: "manual", note: "" }), [f, v] = u.useState(null), y = u.useCallback(() => {
    v(null), F(k(`commerce/inventory/${c.id}/history`)).then((e) => v(e.data)).catch(() => v("failed"));
  }, [c.id]);
  u.useEffect(y, [y]);
  const _ = L(r.data.quantity, r.data.mode, c.stock_quantity ?? 0), C = () => {
    r.transform((e) => ({ ...e, quantity: j(e.quantity) ?? e.quantity })), r.post(k(`commerce/inventory/${c.id}/adjust`), { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ a(m, { open: !0, onOpenChange: (e) => !e && o(), children: /* @__PURE__ */ n(h, { className: "cm:max-w-lg", onCloseAutoFocus: (e) => {
    e.preventDefault(), d?.isConnected && d.focus();
  }, children: [
    /* @__PURE__ */ n(s, { children: [
      /* @__PURE__ */ a(l, { children: t("Adjust stock") }),
      /* @__PURE__ */ n(x, { children: [
        c.product_title,
        c.sku ? ` · ${c.sku}` : "",
        ". ",
        t("Now: :stock.", { stock: c.track_stock ? c.stock_quantity ?? 0 : t("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ n("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", noValidate: !0, onSubmit: (e) => {
      e.preventDefault(), C();
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-1", children: [
          /* @__PURE__ */ a(g, { htmlFor: "adjust-mode", children: t("Change") }),
          /* @__PURE__ */ n("select", { id: "adjust-mode", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: r.data.mode, onChange: (e) => r.setData("mode", e.target.value), children: [
            /* @__PURE__ */ a("option", { value: "add", children: t("Add or remove") }),
            /* @__PURE__ */ a("option", { value: "set", children: t("Set to") })
          ] })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(g, { htmlFor: "adjust-quantity", children: r.data.mode === "set" ? t("New stock") : t("Units (+/−)") }),
          /* @__PURE__ */ a(
            b,
            {
              id: "adjust-quantity",
              type: "text",
              inputMode: r.data.mode === "set" ? "numeric" : "text",
              autoComplete: "off",
              placeholder: r.data.mode === "set" ? void 0 : t("5 or -5"),
              value: r.data.quantity,
              onChange: (e) => r.setData("quantity", e.target.value),
              "aria-invalid": r.errors.quantity ? !0 : void 0,
              "aria-describedby": r.errors.quantity ? "adjust-quantity-error" : void 0
            }
          ),
          r.errors.quantity && /* @__PURE__ */ a("p", { id: "adjust-quantity-error", role: "alert", className: "cm:text-xs cm:text-destructive", children: r.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(g, { htmlFor: "adjust-reason", children: t("Reason") }),
          /* @__PURE__ */ a("select", { id: "adjust-reason", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: r.data.reason, onChange: (e) => r.setData("reason", e.target.value), children: i.map((e) => /* @__PURE__ */ a("option", { value: e, children: e[0].toUpperCase() + e.slice(1) }, e)) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(g, { htmlFor: "adjust-note", children: t("Note") }),
          /* @__PURE__ */ a(b, { id: "adjust-note", value: r.data.note, onChange: (e) => r.setData("note", e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ n("p", { className: "cm:text-sm", children: [
        t("Stock after:"),
        " ",
        /* @__PURE__ */ a("strong", { children: _ ?? "—" })
      ] })
    ] }),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm", children: [
      /* @__PURE__ */ a("p", { className: "cm:font-medium", children: t("History") }),
      f === null ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: t("Loading…") }) : f === "failed" ? /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", role: "alert", children: [
        /* @__PURE__ */ a("span", { children: t("The history couldn't be loaded.") }),
        /* @__PURE__ */ a(p, { type: "button", variant: "outline", size: "sm", onClick: y, children: t("Try again") })
      ] }) : f.length === 0 ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: t("No changes yet.") }) : f.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ n("span", { children: [
          e.delta > 0 ? `+${e.delta}` : e.delta,
          " → ",
          e.quantity_after,
          " · ",
          e.reason,
          e.reference ? ` (${e.reference.type} #${e.reference.id})` : "",
          e.note ? ` · ${e.note}` : ""
        ] }),
        /* @__PURE__ */ n("span", { className: "cm:whitespace-nowrap cm:text-muted-foreground", children: [
          e.user ? `${e.user}, ` : "",
          T(e.at)
        ] })
      ] }, e.id))
    ] }),
    /* @__PURE__ */ n(q, { children: [
      /* @__PURE__ */ a(p, { variant: "outline", type: "button", onClick: o, children: t("Cancel") }),
      /* @__PURE__ */ a(p, { type: "submit", form: "adjust-stock", disabled: r.processing, children: t("Save") })
    ] })
  ] }) });
}
function z(c) {
  const { Link: i } = N, [d, o] = u.useState(null), m = u.useRef(null), h = (s) => {
    m.current = R(), o(s);
  };
  return D(), S([{ label: t("Shop"), href: k("commerce") }, { label: t("Inventory") }]), /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a($, { title: t("Inventory"), description: t("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ a(
      H,
      {
        ...c,
        searchPlaceholder: t("Search products or SKUs…"),
        onRowClick: c.can.adjust ? h : void 0,
        rowMenu: (s) => [
          ...c.can.adjust ? [{ label: t("Adjust stock"), onSelect: () => h(s) }] : [],
          ...s.edit_url ? [{ label: t("Edit product"), href: s.edit_url }] : []
        ],
        renderCell: (s, l) => {
          if (l.key === "product_title" && s.edit_url) return /* @__PURE__ */ a(i, { href: s.edit_url, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: s.product_title });
          if (l.key === "status") return /* @__PURE__ */ a(A, { tone: s.low ? "warning" : O[s.status], children: s.low ? t("Low") : U(s.status) });
          if (l.key === "stock_quantity") return s.track_stock ? s.stock_quantity : /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: "—" });
        }
      }
    ),
    d && /* @__PURE__ */ a(B, { row: d, reasons: c.reasons, origin: m.current, onClose: () => o(null) })
  ] });
}
export {
  z as default
};
