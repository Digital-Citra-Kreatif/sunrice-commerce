import { i as _, R as m, u as $, a as F, b as j, t as e, j as c, c as a, P as T, S as L, d as C, k as d, x as H, y as I, l as B } from "./main-D53EuzU1.js";
import { C as x } from "./Choice-CZkn0fkV.js";
import { D as P } from "./DataTable-D9ZPQnI_.js";
import { S as R } from "./StoreTimeNote-DOQ_wwdM.js";
import { s as E } from "./stockStatus-CS_0VV3H.js";
function S(r) {
  const o = r.trim().replace(/^[−–]/, "-");
  return /^[+-]?\d+$/.test(o) ? Number(o) : null;
}
function U(r, o, l) {
  if (o !== "set" && r.trim() === "") return l;
  const i = S(r);
  return i === null ? null : o === "set" ? i : l + i;
}
const z = { in_stock: "ok", out_of_stock: "warning" };
function M({ row: r, reasons: o, origin: l, onClose: i }) {
  const { Dialog: h, DialogContent: f, DialogHeader: g, DialogTitle: n, DialogDescription: u, DialogFooter: D, Button: v, Input: b, Label: p } = C, s = _.useForm({ mode: "add", quantity: "", reason: "manual", note: "" }), [y, k] = m.useState(null), N = m.useCallback(() => {
    k(null), I(j(`commerce/inventory/${r.id}/history`)).then((t) => k(t.data)).catch(() => k("failed"));
  }, [r.id]);
  m.useEffect(N, [N]);
  const q = U(s.data.quantity, s.data.mode, r.stock_quantity ?? 0), A = () => {
    s.transform((t) => ({ ...t, quantity: S(t.quantity) ?? t.quantity })), s.post(j(`commerce/inventory/${r.id}/adjust`), { preserveScroll: !0, onSuccess: i });
  };
  return /* @__PURE__ */ a(h, { open: !0, onOpenChange: (t) => !t && i(), children: /* @__PURE__ */ c(f, { className: "cm:max-w-lg", onCloseAutoFocus: (t) => {
    t.preventDefault(), l?.isConnected && l.focus();
  }, children: [
    /* @__PURE__ */ c(g, { children: [
      /* @__PURE__ */ a(n, { children: e("Adjust stock") }),
      /* @__PURE__ */ c(u, { children: [
        r.product_title,
        r.sku ? ` · ${r.sku}` : "",
        ". ",
        e("Now: :stock.", { stock: r.track_stock ? d(r.stock_quantity ?? 0) : e("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ c("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", noValidate: !0, onSubmit: (t) => {
      t.preventDefault(), A();
    }, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-mode", children: e("Change") }),
          /* @__PURE__ */ a(
            x,
            {
              id: "adjust-mode",
              value: s.data.mode,
              onChange: (t) => s.setData("mode", t),
              options: [["add", e("Add or remove")], ["set", e("Set to")]]
            }
          )
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-quantity", children: s.data.mode === "set" ? e("New stock") : e("Units (+/−)") }),
          /* @__PURE__ */ a(
            b,
            {
              id: "adjust-quantity",
              type: "text",
              inputMode: s.data.mode === "set" ? "numeric" : "text",
              autoComplete: "off",
              placeholder: s.data.mode === "set" ? void 0 : e("5 or -5"),
              value: s.data.quantity,
              onChange: (t) => s.setData("quantity", t.target.value),
              "aria-invalid": s.errors.quantity ? !0 : void 0,
              "aria-describedby": s.errors.quantity ? "adjust-quantity-error" : void 0
            }
          ),
          s.errors.quantity && /* @__PURE__ */ a("p", { id: "adjust-quantity-error", role: "alert", className: "cm:text-xs cm:text-destructive", children: s.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-reason", children: e("Reason") }),
          /* @__PURE__ */ a(
            x,
            {
              id: "adjust-reason",
              value: s.data.reason,
              onChange: (t) => s.setData("reason", t),
              options: o.map((t) => [t.value, t.label])
            }
          )
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "adjust-note", children: e("Note") }),
          /* @__PURE__ */ a(b, { id: "adjust-note", value: s.data.note, onChange: (t) => s.setData("note", t.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
        e("Stock after:"),
        " ",
        /* @__PURE__ */ a("strong", { children: q === null ? "—" : d(q) })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm", children: [
      /* @__PURE__ */ a("p", { className: "cm:font-medium", children: e("History") }),
      /* @__PURE__ */ a(R, {}),
      y === null ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: e("Loading…") }) : y === "failed" ? /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", role: "alert", children: [
        /* @__PURE__ */ a("span", { children: e("The history couldn't be loaded.") }),
        /* @__PURE__ */ a(v, { type: "button", variant: "outline", size: "sm", onClick: N, children: e("Try again") })
      ] }) : y.length === 0 ? /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: e("No changes yet.") }) : y.map((t) => /* @__PURE__ */ c("div", { className: "cm:flex cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ c("span", { children: [
          t.delta > 0 ? "+" : "",
          d(t.delta),
          " → ",
          t.quantity_after === null ? "—" : d(t.quantity_after),
          " · ",
          t.reason,
          t.reference ? ` (${t.reference.type} #${t.reference.id})` : "",
          t.note ? ` · ${t.note}` : ""
        ] }),
        /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap cm:text-muted-foreground", children: [
          t.user ? `${t.user}, ` : "",
          B(t.at)
        ] })
      ] }, t.id))
    ] }),
    /* @__PURE__ */ c(D, { children: [
      /* @__PURE__ */ a(v, { variant: "outline", type: "button", onClick: i, children: e("Cancel") }),
      /* @__PURE__ */ a(v, { type: "submit", form: "adjust-stock", disabled: s.processing, children: e("Save") })
    ] })
  ] }) });
}
function Q(r) {
  const { Link: o } = _, { Button: l } = C, [i, h] = m.useState(null), f = m.useRef(null), g = (n) => {
    f.current = H(), h(n);
  };
  return $(), F([{ label: e("Shop"), href: j("commerce") }, { label: e("Inventory") }]), /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(T, { title: e("Inventory"), description: e("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ a(
      P,
      {
        ...r,
        searchPlaceholder: e("Search products or SKUs…"),
        items: e("Products").toLowerCase(),
        rowMenu: (n) => [
          ...r.can.adjust ? [{ label: e("Adjust stock"), onSelect: () => g(n) }] : [],
          ...n.edit_url ? [{ label: e("Edit product"), href: n.edit_url }] : []
        ],
        renderCell: (n, u) => {
          if (u.key === "product_title" && n.edit_url) return /* @__PURE__ */ a(o, { href: n.edit_url, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: n.product_title });
          if (u.key === "status") return /* @__PURE__ */ a(L, { tone: n.low ? "warning" : z[n.status], children: n.low ? e("Low") : E(n.status) });
          if (u.key === "stock_quantity")
            return !n.track_stock || n.stock_quantity === null ? /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: "—" }) : r.can.adjust ? /* @__PURE__ */ a(
              l,
              {
                type: "button",
                variant: "outline",
                size: "sm",
                "aria-label": e("Adjust stock of :name: :count", { name: n.product_title, count: d(n.stock_quantity) }),
                title: e("Adjust stock"),
                onClick: () => g(n),
                children: d(n.stock_quantity)
              }
            ) : d(n.stock_quantity);
        }
      }
    ),
    i && /* @__PURE__ */ a(M, { row: i, reasons: r.reasons, origin: f.current, onClose: () => h(null) })
  ] });
}
export {
  Q as default
};
