import { i as q, R as m, u as A, a as $, b as N, t, j as s, c as a, P as F, S as T, d as _, h as d, w as L, x as H, k as I } from "./main-B3DbN54_.js";
import { D as B } from "./DataTable-DMnbJSR-.js";
import { S as P } from "./StoreTimeNote-DYHaWgVl.js";
import { s as R } from "./stockStatus-D_KFREk5.js";
function S(r) {
  const o = r.trim().replace(/^[−–]/, "-");
  return /^[+-]?\d+$/.test(o) ? Number(o) : null;
}
function E(r, o, l) {
  if (o !== "set" && r.trim() === "") return l;
  const i = S(r);
  return i === null ? null : o === "set" ? i : l + i;
}
const U = { in_stock: "ok", out_of_stock: "warning" };
function z({ row: r, reasons: o, origin: l, onClose: i }) {
  const { Dialog: h, DialogContent: f, DialogHeader: g, DialogTitle: n, DialogDescription: u, DialogFooter: C, Button: v, Input: j, Label: p } = _, c = q.useForm({ mode: "add", quantity: "", reason: "manual", note: "" }), [y, k] = m.useState(null), b = m.useCallback(() => {
    k(null), H(N(`commerce/inventory/${r.id}/history`)).then((e) => k(e.data)).catch(() => k("failed"));
  }, [r.id]);
  m.useEffect(b, [b]);
  const x = E(c.data.quantity, c.data.mode, r.stock_quantity ?? 0), D = () => {
    c.transform((e) => ({ ...e, quantity: S(e.quantity) ?? e.quantity })), c.post(N(`commerce/inventory/${r.id}/adjust`), { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ a(h, { open: !0, onOpenChange: (e) => !e && i(), children: /* @__PURE__ */ s(f, { className: "cm:max-w-lg", onCloseAutoFocus: (e) => {
    e.preventDefault(), l?.isConnected && l.focus();
  }, children: [
    /* @__PURE__ */ s(g, { children: [
      /* @__PURE__ */ a(n, { children: t("Adjust stock") }),
      /* @__PURE__ */ s(u, { children: [
        r.product_title,
        r.sku ? ` · ${r.sku}` : "",
        ". ",
        t("Now: :stock.", { stock: r.track_stock ? d(r.stock_quantity ?? 0) : t("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ s("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", noValidate: !0, onSubmit: (e) => {
      e.preventDefault(), D();
    }, children: [
      /* @__PURE__ */ s("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ s("div", { className: "cm:grid cm:content-start cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-mode", children: t("Change") }),
          /* @__PURE__ */ s("select", { id: "adjust-mode", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: c.data.mode, onChange: (e) => c.setData("mode", e.target.value), children: [
            /* @__PURE__ */ a("option", { value: "add", children: t("Add or remove") }),
            /* @__PURE__ */ a("option", { value: "set", children: t("Set to") })
          ] })
        ] }),
        /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-quantity", children: c.data.mode === "set" ? t("New stock") : t("Units (+/−)") }),
          /* @__PURE__ */ a(
            j,
            {
              id: "adjust-quantity",
              type: "text",
              inputMode: c.data.mode === "set" ? "numeric" : "text",
              autoComplete: "off",
              placeholder: c.data.mode === "set" ? void 0 : t("5 or -5"),
              value: c.data.quantity,
              onChange: (e) => c.setData("quantity", e.target.value),
              "aria-invalid": c.errors.quantity ? !0 : void 0,
              "aria-describedby": c.errors.quantity ? "adjust-quantity-error" : void 0
            }
          ),
          c.errors.quantity && /* @__PURE__ */ a("p", { id: "adjust-quantity-error", role: "alert", className: "cm:text-xs cm:text-destructive", children: c.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ s("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-reason", children: t("Reason") }),
          /* @__PURE__ */ a("select", { id: "adjust-reason", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: c.data.reason, onChange: (e) => c.setData("reason", e.target.value), children: o.map((e) => /* @__PURE__ */ a("option", { value: e.value, children: e.label }, e.value)) })
        ] }),
        /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-note", children: t("Note") }),
          /* @__PURE__ */ a(j, { id: "adjust-note", value: c.data.note, onChange: (e) => c.setData("note", e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ s("p", { className: "cm:text-sm", children: [
        t("Stock after:"),
        " ",
        /* @__PURE__ */ a("strong", { children: x === null ? "—" : d(x) })
      ] })
    ] }),
    /* @__PURE__ */ s("div", { className: "cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm", children: [
      /* @__PURE__ */ a("p", { className: "cm:font-medium", children: t("History") }),
      /* @__PURE__ */ a(P, {}),
      y === null ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: t("Loading…") }) : y === "failed" ? /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", role: "alert", children: [
        /* @__PURE__ */ a("span", { children: t("The history couldn't be loaded.") }),
        /* @__PURE__ */ a(v, { type: "button", variant: "outline", size: "sm", onClick: b, children: t("Try again") })
      ] }) : y.length === 0 ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: t("No changes yet.") }) : y.map((e) => /* @__PURE__ */ s("div", { className: "cm:flex cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ s("span", { children: [
          e.delta > 0 ? "+" : "",
          d(e.delta),
          " → ",
          e.quantity_after === null ? "—" : d(e.quantity_after),
          " · ",
          e.reason,
          e.reference ? ` (${e.reference.type} #${e.reference.id})` : "",
          e.note ? ` · ${e.note}` : ""
        ] }),
        /* @__PURE__ */ s("span", { className: "cm:whitespace-nowrap cm:text-muted-foreground", children: [
          e.user ? `${e.user}, ` : "",
          I(e.at)
        ] })
      ] }, e.id))
    ] }),
    /* @__PURE__ */ s(C, { children: [
      /* @__PURE__ */ a(v, { variant: "outline", type: "button", onClick: i, children: t("Cancel") }),
      /* @__PURE__ */ a(v, { type: "submit", form: "adjust-stock", disabled: c.processing, children: t("Save") })
    ] })
  ] }) });
}
function V(r) {
  const { Link: o } = q, { Button: l } = _, [i, h] = m.useState(null), f = m.useRef(null), g = (n) => {
    f.current = L(), h(n);
  };
  return A(), $([{ label: t("Shop"), href: N("commerce") }, { label: t("Inventory") }]), /* @__PURE__ */ s("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(F, { title: t("Inventory"), description: t("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ a(
      B,
      {
        ...r,
        searchPlaceholder: t("Search products or SKUs…"),
        items: t("Products").toLowerCase(),
        rowMenu: (n) => [
          ...r.can.adjust ? [{ label: t("Adjust stock"), onSelect: () => g(n) }] : [],
          ...n.edit_url ? [{ label: t("Edit product"), href: n.edit_url }] : []
        ],
        renderCell: (n, u) => {
          if (u.key === "product_title" && n.edit_url) return /* @__PURE__ */ a(o, { href: n.edit_url, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: n.product_title });
          if (u.key === "status") return /* @__PURE__ */ a(T, { tone: n.low ? "warning" : U[n.status], children: n.low ? t("Low") : R(n.status) });
          if (u.key === "stock_quantity")
            return !n.track_stock || n.stock_quantity === null ? /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: "—" }) : r.can.adjust ? /* @__PURE__ */ a(
              l,
              {
                type: "button",
                variant: "outline",
                size: "sm",
                "aria-label": t("Adjust stock of :name: :count", { name: n.product_title, count: d(n.stock_quantity) }),
                title: t("Adjust stock"),
                onClick: () => g(n),
                children: d(n.stock_quantity)
              }
            ) : d(n.stock_quantity);
        }
      }
    ),
    i && /* @__PURE__ */ a(z, { row: i, reasons: r.reasons, origin: f.current, onClose: () => h(null) })
  ] });
}
export {
  V as default
};
