import { i as j, R as m, u as C, a as $, b, t as a, j as c, c as t, P as A, S as F, h as u, w as T, x as H, d as I, k as L } from "./main-CU0ioYBL.js";
import { D as R } from "./DataTable-C1Wfozve.js";
import { S as B } from "./StoreTimeNote-BlFqkIo2.js";
import { s as E } from "./stockStatus-CvuSQ_5e.js";
function q(r) {
  const i = r.trim().replace(/^[−–]/, "-");
  return /^[+-]?\d+$/.test(i) ? Number(i) : null;
}
function P(r, i, d) {
  if (i !== "set" && r.trim() === "") return d;
  const o = q(r);
  return o === null ? null : i === "set" ? o : d + o;
}
const U = { in_stock: "ok", out_of_stock: "error", backorder: "warning" };
function M({ row: r, reasons: i, origin: d, onClose: o }) {
  const { Dialog: h, DialogContent: g, DialogHeader: s, DialogTitle: l, DialogDescription: S, DialogFooter: _, Button: v, Input: N, Label: f } = I, n = j.useForm({ mode: "add", quantity: "", reason: "manual", note: "" }), [p, y] = m.useState(null), k = m.useCallback(() => {
    y(null), H(b(`commerce/inventory/${r.id}/history`)).then((e) => y(e.data)).catch(() => y("failed"));
  }, [r.id]);
  m.useEffect(k, [k]);
  const x = P(n.data.quantity, n.data.mode, r.stock_quantity ?? 0), D = () => {
    n.transform((e) => ({ ...e, quantity: q(e.quantity) ?? e.quantity })), n.post(b(`commerce/inventory/${r.id}/adjust`), { preserveScroll: !0, onSuccess: o });
  };
  return /* @__PURE__ */ t(h, { open: !0, onOpenChange: (e) => !e && o(), children: /* @__PURE__ */ c(g, { className: "cm:max-w-lg", onCloseAutoFocus: (e) => {
    e.preventDefault(), d?.isConnected && d.focus();
  }, children: [
    /* @__PURE__ */ c(s, { children: [
      /* @__PURE__ */ t(l, { children: a("Adjust stock") }),
      /* @__PURE__ */ c(S, { children: [
        r.product_title,
        r.sku ? ` · ${r.sku}` : "",
        ". ",
        a("Now: :stock.", { stock: r.track_stock ? u(r.stock_quantity ?? 0) : a("not tracked") })
      ] })
    ] }),
    /* @__PURE__ */ c("form", { id: "adjust-stock", className: "cm:grid cm:gap-3", noValidate: !0, onSubmit: (e) => {
      e.preventDefault(), D();
    }, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-1", children: [
          /* @__PURE__ */ t(f, { htmlFor: "adjust-mode", children: a("Change") }),
          /* @__PURE__ */ c("select", { id: "adjust-mode", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: n.data.mode, onChange: (e) => n.setData("mode", e.target.value), children: [
            /* @__PURE__ */ t("option", { value: "add", children: a("Add or remove") }),
            /* @__PURE__ */ t("option", { value: "set", children: a("Set to") })
          ] })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(f, { htmlFor: "adjust-quantity", children: n.data.mode === "set" ? a("New stock") : a("Units (+/−)") }),
          /* @__PURE__ */ t(
            N,
            {
              id: "adjust-quantity",
              type: "text",
              inputMode: n.data.mode === "set" ? "numeric" : "text",
              autoComplete: "off",
              placeholder: n.data.mode === "set" ? void 0 : a("5 or -5"),
              value: n.data.quantity,
              onChange: (e) => n.setData("quantity", e.target.value),
              "aria-invalid": n.errors.quantity ? !0 : void 0,
              "aria-describedby": n.errors.quantity ? "adjust-quantity-error" : void 0
            }
          ),
          n.errors.quantity && /* @__PURE__ */ t("p", { id: "adjust-quantity-error", role: "alert", className: "cm:text-xs cm:text-destructive", children: n.errors.quantity })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-2 cm:gap-3", children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(f, { htmlFor: "adjust-reason", children: a("Reason") }),
          /* @__PURE__ */ t("select", { id: "adjust-reason", className: "cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm", value: n.data.reason, onChange: (e) => n.setData("reason", e.target.value), children: i.map((e) => /* @__PURE__ */ t("option", { value: e.value, children: e.label }, e.value)) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(f, { htmlFor: "adjust-note", children: a("Note") }),
          /* @__PURE__ */ t(N, { id: "adjust-note", value: n.data.note, onChange: (e) => n.setData("note", e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
        a("Stock after:"),
        " ",
        /* @__PURE__ */ t("strong", { children: x === null ? "—" : u(x) })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm", children: [
      /* @__PURE__ */ t("p", { className: "cm:font-medium", children: a("History") }),
      /* @__PURE__ */ t(B, {}),
      p === null ? /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("Loading…") }) : p === "failed" ? /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", role: "alert", children: [
        /* @__PURE__ */ t("span", { children: a("The history couldn't be loaded.") }),
        /* @__PURE__ */ t(v, { type: "button", variant: "outline", size: "sm", onClick: k, children: a("Try again") })
      ] }) : p.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("No changes yet.") }) : p.map((e) => /* @__PURE__ */ c("div", { className: "cm:flex cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ c("span", { children: [
          e.delta > 0 ? "+" : "",
          u(e.delta),
          " → ",
          e.quantity_after === null ? "—" : u(e.quantity_after),
          " · ",
          e.reason,
          e.reference ? ` (${e.reference.type} #${e.reference.id})` : "",
          e.note ? ` · ${e.note}` : ""
        ] }),
        /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap cm:text-muted-foreground", children: [
          e.user ? `${e.user}, ` : "",
          L(e.at)
        ] })
      ] }, e.id))
    ] }),
    /* @__PURE__ */ c(_, { children: [
      /* @__PURE__ */ t(v, { variant: "outline", type: "button", onClick: o, children: a("Cancel") }),
      /* @__PURE__ */ t(v, { type: "submit", form: "adjust-stock", disabled: n.processing, children: a("Save") })
    ] })
  ] }) });
}
function V(r) {
  const { Link: i } = j, [d, o] = m.useState(null), h = m.useRef(null), g = (s) => {
    h.current = T(), o(s);
  };
  return C(), $([{ label: a("Shop"), href: b("commerce") }, { label: a("Inventory") }]), /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(A, { title: a("Inventory"), description: a("Stock of every product variant. Every change is recorded.") }),
    /* @__PURE__ */ t(
      R,
      {
        ...r,
        searchPlaceholder: a("Search products or SKUs…"),
        onRowClick: r.can.adjust ? g : void 0,
        rowMenu: (s) => [
          ...r.can.adjust ? [{ label: a("Adjust stock"), onSelect: () => g(s) }] : [],
          ...s.edit_url ? [{ label: a("Edit product"), href: s.edit_url }] : []
        ],
        renderCell: (s, l) => {
          if (l.key === "product_title" && s.edit_url) return /* @__PURE__ */ t(i, { href: s.edit_url, className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: s.product_title });
          if (l.key === "status") return /* @__PURE__ */ t(F, { tone: s.low ? "warning" : U[s.status], children: s.low ? a("Low") : E(s.status) });
          if (l.key === "stock_quantity") return s.track_stock && s.stock_quantity !== null ? u(s.stock_quantity) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: "—" });
        }
      }
    ),
    d && /* @__PURE__ */ t(M, { row: d, reasons: r.reasons, origin: h.current, onClose: () => o(null) })
  ] });
}
export {
  V as default
};
