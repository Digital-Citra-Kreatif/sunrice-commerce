import { R as M, i as W, b as e, c as Y, j as c, t, M as ue, m as se, a as b, F as H, p as pe, S as A, e as J, d as xe, u as ve, h as Ne, P as ye, C as _e, A as q } from "./main-DkaWv1hc.js";
import { a as le, P as ke } from "./PaymentConfirmationDialog-DKYf7N6Q.js";
import { u as we } from "./ConfirmDialog-DraKFylz.js";
import { o as Ce } from "./orderBadges-D7bCVwSq.js";
function he(r) {
  return r.filter((n) => n.unfulfilled > 0);
}
function Se(r) {
  return he(r).reduce((n, s) => n + s.unfulfilled, 0);
}
function $e(r) {
  return r.components.map((n) => {
    const s = r.quantity > 0 ? n.quantity / r.quantity : n.quantity;
    return Number.isInteger(s) && s > 1 ? `${s} × ${n.piece}` : n.piece;
  }).join(", ");
}
function V(r) {
  const n = r.trim();
  return /^\d+$/.test(n) ? Number(n) : n === "" ? null : NaN;
}
function fe(r, n) {
  const s = V(r);
  return s === null ? null : Number.isNaN(s) || s < 0 ? "whole" : s > n ? "max" : null;
}
function De(r, n) {
  return r ? { all: !0, items: [] } : { all: !1, items: n.map((s) => ({ order_item_id: s.order_item_id, quantity: V(s.quantity) ?? 0 })) };
}
function X(r) {
  return Math.max(0, r.quantity - r.refunded_quantity);
}
function qe(r) {
  return r.filter((n) => X(n) > 0);
}
function Pe(r) {
  return r.reduce((n, s) => {
    const i = V(s.quantity);
    return n + (i === null || Number.isNaN(i) ? 0 : i);
  }, 0);
}
function me(r, n, s) {
  const i = V(r), p = i === null || Number.isNaN(i) ? 0 : i;
  return String(Math.min(s, Math.max(0, p + n)));
}
function je(r, n) {
  return r === null || r <= 0 ? "empty" : r > n ? "max" : null;
}
function Me(r, n, s, i) {
  const p = i.map((d) => ({ order_item_id: d.order_item_id, quantity: V(d.quantity) ?? 0 })).filter((d) => !Number.isNaN(d.quantity) && d.quantity > 0);
  return { amount: r, reason: n.trim() === "" ? null : n.trim(), restock: s && p.length > 0, items: p };
}
function Fe({ order: r, couriers: n, onClose: s }) {
  const { Dialog: i, DialogContent: p, DialogFooter: d, DialogHeader: m, DialogTitle: x, Button: k, Input: v, Label: j } = Y, [$] = M.useState(() => he(r.items)), F = Se($), R = $.length > 1, h = M.useId(), G = () => $.map((l) => ({ order_item_id: l.id, quantity: String(l.unfulfilled) })), u = W.useForm({
    courier: n[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    cost: null,
    all: !0,
    rows: G()
  }), [T, Z] = M.useState(!1), _ = u.errors, Q = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", w = u.data.rows.map((l, g) => fe(l.quantity, $[g]?.unfulfilled ?? 0)), N = !u.data.all && u.data.rows.every((l) => (V(l.quantity) ?? 0) === 0), B = (l) => {
    const g = w[l];
    return g === "whole" ? t("Enter a whole number.") : g === "max" ? t("Only :count left to ship.", { count: $[l].unfulfilled }) : _[`items.${l}.quantity`] ?? null;
  }, E = (l) => {
    Z(!1), u.clearErrors(), u.setData({ ...u.data, all: l, rows: G() });
  }, K = (l) => {
    l.preventDefault(), Z(!0), !(!u.data.all && (N || w.some((g) => g !== null))) && (u.transform((g) => {
      const { rows: D, all: I, ...C } = g;
      return { ...C, ...De(I, D) };
    }), u.post(b(`commerce/orders/${r.id}/shipments`), { preserveScroll: !0, onSuccess: s }));
  }, U = (l) => `${l.name}${l.variant_title ? ` · ${l.variant_title}` : ""}`, o = (l) => /* @__PURE__ */ c(H, { children: [
    l.twin_label && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: l.twin_label }),
    l.components.length > 0 && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: $e(l) })
  ] }), f = $.length === 1 ? $[0] : null;
  return /* @__PURE__ */ e(i, { open: !0, onOpenChange: (l) => !l && s(), children: /* @__PURE__ */ c(p, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ e(m, { children: /* @__PURE__ */ e(x, { children: t("Add a shipment") }) }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: K, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(j, { htmlFor: "s-courier", children: t("Courier") }),
        /* @__PURE__ */ c("select", { id: "s-courier", className: Q, value: u.data.courier, onChange: (l) => u.setData("courier", l.target.value), children: [
          n.map((l) => /* @__PURE__ */ e("option", { value: l.key, children: l.name }, l.key)),
          /* @__PURE__ */ e("option", { value: "", children: t("Other…") })
        ] })
      ] }),
      u.data.courier === "" && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(j, { htmlFor: "s-name", children: t("Courier name") }),
        /* @__PURE__ */ e(v, { id: "s-name", value: u.data.courier_name, onChange: (l) => u.setData("courier_name", l.target.value) }),
        _.courier_name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: _.courier_name })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(j, { htmlFor: "s-service", children: t("Service") }),
        /* @__PURE__ */ e(v, { id: "s-service", placeholder: t("REG, YES…"), value: u.data.service, onChange: (l) => u.setData("service", l.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(j, { htmlFor: "s-tracking", children: t("Tracking number") }),
        /* @__PURE__ */ e(v, { id: "s-tracking", value: u.data.tracking_number, onChange: (l) => u.setData("tracking_number", l.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(j, { htmlFor: "s-cost", children: t("Shipping cost (optional)") }),
        /* @__PURE__ */ e(ue, { id: "s-cost", value: u.data.cost, onChange: (l) => u.setData("cost", l), invalid: !!_.cost }),
        _.cost ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: _.cost }) : /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("What the courier charged for this parcel, for your records.") })
      ] }),
      /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${h}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ e("span", { id: `${h}-label`, className: "cm:text-sm cm:font-medium", children: t("In this parcel") }),
          R && /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-expanded": !u.data.all,
              "aria-controls": h,
              onClick: () => E(!u.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                u.data.all ? t("Ship only some items") : t("Ship all remaining items"),
                /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ e("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        u.data.all && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) }),
          f ? /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
            U(f),
            " × ",
            f.unfulfilled,
            o(f)
          ] }) : /* @__PURE__ */ e("span", { children: t("Ship all remaining items (:count)", { count: F }) })
        ] }),
        /* @__PURE__ */ e("ul", { id: h, hidden: u.data.all, className: "cm:grid cm:gap-3", children: $.map((l, g) => {
          const D = u.data.all ? null : B(g), I = `${h}-q${l.id}`;
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ c("label", { htmlFor: I, children: [
                U(l),
                " ",
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("(:count left)", { count: l.unfulfilled }) })
              ] }),
              o(l),
              D && /* @__PURE__ */ e("p", { id: `${I}-error`, className: "cm:text-xs cm:text-destructive", children: D })
            ] }),
            /* @__PURE__ */ e(
              v,
              {
                id: I,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: l.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: u.data.rows[g].quantity,
                "aria-invalid": D ? !0 : void 0,
                "aria-describedby": D ? `${I}-error` : void 0,
                onChange: (C) => u.setData("rows", u.data.rows.map((L, ee) => ee === g ? { ...L, quantity: C.target.value } : L))
              }
            )
          ] }, l.id);
        }) }),
        T && N && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: t("Choose what is in this parcel.") }),
        _.items && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: _.items })
      ] }),
      /* @__PURE__ */ c(d, { children: [
        /* @__PURE__ */ e(k, { type: "button", variant: "outline", onClick: s, children: t("Cancel") }),
        /* @__PURE__ */ e(k, { type: "submit", disabled: u.processing, children: t("Save shipment") })
      ] })
    ] })
  ] }) });
}
function Re({ id: r, value: n, max: s, invalid: i, describedBy: p, label: d, onChange: m }) {
  const x = V(n), k = "cm:flex cm:w-8 cm:sm:w-9 cm:shrink-0 cm:items-center cm:justify-center cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-inset cm:focus-visible:ring-ring cm:disabled:pointer-events-none cm:disabled:opacity-40";
  return /* @__PURE__ */ c("div", { className: `cm:flex cm:h-9 cm:w-24 cm:sm:w-[7.25rem] cm:shrink-0 cm:items-stretch cm:overflow-hidden cm:rounded-md cm:border cm:bg-background ${i ? "cm:border-destructive" : "cm:border-input"}`, children: [
    /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: k,
        "aria-label": t("Remove one: :item", { item: d }),
        "aria-controls": r,
        disabled: x === null || Number.isNaN(x) || x <= 0,
        onClick: () => m(me(n, -1, s)),
        children: /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", children: /* @__PURE__ */ e("path", { d: "M5 12h14" }) })
      }
    ),
    /* @__PURE__ */ e(
      "input",
      {
        id: r,
        type: "text",
        inputMode: "numeric",
        pattern: "[0-9]*",
        autoComplete: "off",
        value: n,
        "aria-invalid": i || void 0,
        "aria-describedby": p,
        className: "cm:w-0 cm:min-w-0 cm:flex-1 cm:border-x cm:border-input cm:bg-transparent cm:text-center cm:text-sm cm:tabular-nums cm:outline-none cm:focus-visible:bg-muted/50",
        onFocus: (v) => v.target.select(),
        onChange: (v) => m(v.target.value)
      }
    ),
    /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: k,
        "aria-label": t("Add one: :item", { item: d }),
        "aria-controls": r,
        disabled: x !== null && !Number.isNaN(x) && x >= s,
        onClick: () => m(me(n, 1, s)),
        children: /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) })
      }
    )
  ] });
}
function Be({ order: r, onClose: n }) {
  const { Dialog: s, DialogContent: i, DialogFooter: p, DialogHeader: d, DialogTitle: m, DialogDescription: x, Button: k, Label: v, Checkbox: j, Textarea: $ } = Y, [F] = M.useState(() => qe(r.items)), R = r.totals.refundable, h = W.useForm({
    amount: R,
    reason: "",
    restock: !1,
    rows: F.map((o) => ({ order_item_id: o.id, quantity: "0" }))
  }), [G, u] = M.useState(!1), T = h.errors, Z = M.useId(), _ = Pe(h.data.rows), Q = F.some((o) => o.image), w = h.data.rows.map((o, f) => fe(o.quantity, X(F[f]))), N = je(h.data.amount, R), B = (G && N === "empty" ? t("Enter the amount you returned.") : null) ?? (N === "max" ? t("At most :amount can be refunded.", { amount: se(R) }) : null) ?? T.amount ?? null, E = (o) => {
    const f = w[o];
    return f === "whole" ? t("Enter a whole number.") : f === "max" ? t("Only :count can be returned.", { count: X(F[o]) }) : T[`items.${o}.quantity`] ?? null;
  }, K = (o, f) => h.setData("rows", h.data.rows.map((l, g) => g === o ? { ...l, quantity: f } : l)), U = (o) => {
    o.preventDefault(), u(!0), !(N !== null || w.some((f) => f !== null)) && (h.transform((f) => Me(f.amount, f.reason, f.restock, f.rows)), h.post(b(`commerce/orders/${r.id}/refunds`), { preserveScroll: !0, onSuccess: n }));
  };
  return /* @__PURE__ */ e(s, { open: !0, onOpenChange: (o) => !o && n(), children: /* @__PURE__ */ c(i, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ c(d, { children: [
      /* @__PURE__ */ e(m, { children: t("Refund") }),
      /* @__PURE__ */ e(x, { children: t("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-5", onSubmit: U, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(v, { htmlFor: "r-amount", children: t("Amount") }),
        /* @__PURE__ */ e(ue, { id: "r-amount", symbol: !0, value: h.data.amount, onChange: (o) => h.setData("amount", o), invalid: !!B, describedBy: "r-amount-hint" }),
        B ? /* @__PURE__ */ e("p", { id: "r-amount-hint", className: "cm:text-sm cm:text-destructive", children: B }) : /* @__PURE__ */ c("p", { id: "r-amount-hint", className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:text-xs cm:text-muted-foreground", children: [
          /* @__PURE__ */ e("span", { children: t("Up to :amount can be refunded.", { amount: se(R) }) }),
          h.data.amount !== R && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              onClick: () => h.setData("amount", R),
              className: "cm:rounded-sm cm:font-medium cm:text-primary cm:underline cm:underline-offset-4 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              children: t("Refund the full amount")
            }
          )
        ] })
      ] }),
      F.length > 0 && /* @__PURE__ */ c("fieldset", { className: "cm:grid cm:min-w-0 cm:gap-2", children: [
        /* @__PURE__ */ c("legend", { className: "cm:mb-2 cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-3", children: [
          /* @__PURE__ */ e("span", { className: "cm:text-sm cm:font-medium", children: t("Items returned (optional)") }),
          /* @__PURE__ */ e("span", { className: "cm:shrink-0 cm:text-xs cm:font-normal cm:text-muted-foreground cm:tabular-nums", "aria-live": "polite", children: _ > 0 ? t(":count selected", { count: _ }) : t("None selected") })
        ] }),
        /* @__PURE__ */ e("ul", { className: "cm:max-h-[min(22rem,45dvh)] cm:divide-y cm:divide-border cm:overflow-y-auto cm:overscroll-contain cm:rounded-md cm:border cm:border-border", children: F.map((o, f) => {
          const l = X(o), g = `${Z}-q${o.id}`, D = E(f), I = [
            o.twin_label,
            t(":count can be returned", { count: l }),
            o.refunded_quantity > 0 ? t(":count already refunded", { count: o.refunded_quantity }) : null
          ].filter((C) => !!C);
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:gap-2.5 cm:px-2.5 cm:py-2.5 cm:sm:gap-3 cm:sm:px-3", children: [
            Q && /* @__PURE__ */ e("span", { className: "cm:size-10 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:border-border cm:bg-muted", children: o.image && /* @__PURE__ */ e("img", { src: o.image, alt: "", width: 40, height: 40, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
            /* @__PURE__ */ c("div", { className: "cm:min-w-0 cm:flex-1", children: [
              /* @__PURE__ */ e("label", { htmlFor: g, className: "cm:line-clamp-2 cm:text-sm cm:font-medium cm:leading-snug cm:[overflow-wrap:anywhere] cm:sm:line-clamp-1", title: o.name, children: o.name }),
              o.variant_title && /* @__PURE__ */ e("p", { className: "cm:line-clamp-2 cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:sm:line-clamp-1", title: o.variant_title, children: o.variant_title }),
              D ? /* @__PURE__ */ e("p", { id: `${g}-error`, className: "cm:text-xs cm:leading-snug cm:text-destructive", children: D }) : /* @__PURE__ */ e("p", { className: "cm:truncate cm:text-xs cm:leading-snug cm:text-muted-foreground", children: I.join(" · ") })
            ] }),
            /* @__PURE__ */ e(
              Re,
              {
                id: g,
                value: h.data.rows[f].quantity,
                max: l,
                invalid: !!D,
                describedBy: D ? `${g}-error` : void 0,
                label: o.variant_title ? `${o.name}, ${o.variant_title}` : o.name,
                onChange: (C) => K(f, C)
              }
            )
          ] }, o.id);
        }) }),
        T.items && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: T.items }),
        /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:pt-1", children: [
          /* @__PURE__ */ e(
            j,
            {
              id: "r-restock",
              checked: h.data.restock && _ > 0,
              disabled: _ === 0,
              "aria-describedby": "r-restock-hint",
              onCheckedChange: (o) => h.setData("restock", o === !0),
              className: "cm:mt-0.5"
            }
          ),
          /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ e(v, { htmlFor: "r-restock", className: _ === 0 ? "cm:text-muted-foreground" : void 0, children: t("Put the returned items back in stock") }),
            /* @__PURE__ */ e("p", { id: "r-restock-hint", className: "cm:text-xs cm:text-muted-foreground", children: _ === 0 ? t("Choose the items that came back first.") : t("Adds the returned units back to the product stock.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(v, { htmlFor: "r-reason", children: t("Reason (optional)") }),
        /* @__PURE__ */ e(
          $,
          {
            id: "r-reason",
            rows: 3,
            maxLength: 255,
            className: "cm:min-h-20 cm:resize-y",
            placeholder: t("For example: arrived damaged, customer changed their mind"),
            value: h.data.reason,
            onChange: (o) => h.setData("reason", o.target.value)
          }
        ),
        T.reason && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: T.reason })
      ] }),
      /* @__PURE__ */ c(p, { children: [
        /* @__PURE__ */ e(k, { type: "button", variant: "outline", onClick: n, children: t("Cancel") }),
        /* @__PURE__ */ e(k, { type: "submit", disabled: h.processing, children: t("Record refund") })
      ] })
    ] })
  ] }) });
}
const Ie = (r) => r !== "" && !Number.isNaN(Date.parse(r)) ? J(r) : r, S = (r) => new Intl.NumberFormat(pe()).format(r), Le = (r) => ({ delivered: "ok", shipped: "info", in_transit: "info", returned: "warning", cancelled: "neutral" })[r] ?? "neutral";
function O({ label: r, children: n, wide: s }) {
  return /* @__PURE__ */ c("div", { className: `cm:grid cm:min-w-0 cm:gap-0.5${s ? " cm:sm:col-span-2" : ""}`, children: [
    /* @__PURE__ */ e("dt", { className: "cm:text-xs cm:text-muted-foreground", children: r }),
    /* @__PURE__ */ e("dd", { className: "cm:min-w-0 cm:[overflow-wrap:anywhere]", children: n })
  ] });
}
function Te({ text: r }) {
  const { Button: n } = Y, [s, i] = M.useState(!1);
  return /* @__PURE__ */ e(n, { type: "button", size: "sm", variant: "ghost", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: async () => {
    try {
      await navigator.clipboard.writeText(r), i(!0), window.setTimeout(() => i(!1), 1500);
    } catch {
    }
  }, children: s ? t("Copied") : t("Copy") });
}
function oe({ order: r, canManage: n, canAdd: s, onAdd: i }) {
  const { Button: p } = Y, { router: d } = W, m = r.shipping_progress, x = r.shipments.length;
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-shipments": !0, children: [
    /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
        m && /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
          t(":shipped of :total items shipped", { shipped: S(m.shipped), total: S(m.total) }),
          m.left > 0 && m.shipped > 0 ? ` · ${t(":count left to ship", { count: S(m.left) })}` : ""
        ] }),
        r.shipping_method?.label && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Customer chose: :method", { method: [r.shipping_method.label, r.shipping_method.eta].filter(Boolean).join(" · ") }) })
      ] }),
      s && m !== null && m.left > 0 && /* @__PURE__ */ e(p, { size: "sm", variant: "outline", onClick: i, children: t("Add shipment") })
    ] }),
    x === 0 && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Nothing shipped yet.") }),
    r.shipments.map((k) => /* @__PURE__ */ e(
      ze,
      {
        shipment: k,
        total: x,
        canManage: n,
        onDelivered: () => d.post(b(`commerce/orders/${r.id}/shipments/${k.id}/delivered`), {}, { preserveScroll: !0 })
      },
      k.id
    ))
  ] });
}
function ze({ shipment: r, total: n, canManage: s, onDelivered: i }) {
  const { Button: p } = Y, d = !["delivered", "cancelled", "returned"].includes(r.status);
  return /* @__PURE__ */ c("article", { className: `cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3${r.status === "cancelled" ? " cm:opacity-60" : ""}`, "data-shipment": r.id, "aria-label": t("Parcel :number", { number: r.position }), children: [
    /* @__PURE__ */ c("header", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
        n > 1 ? t("Parcel :number of :total", { number: r.position, total: n }) : t("Parcel"),
        /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
          " · ",
          t(":count items", { count: S(r.units) })
        ] })
      ] }),
      /* @__PURE__ */ e(A, { tone: Le(r.status), children: r.status_label })
    ] }),
    /* @__PURE__ */ c("dl", { className: "cm:grid cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ e(O, { label: r.pickup ? t("Handed over at") : t("Courier"), children: [r.courier, r.service].filter(Boolean).join(" · ") || "—" }),
      !r.pickup && /* @__PURE__ */ e(O, { label: t("Tracking number"), children: r.tracking_number ? /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:flex-wrap cm:items-center cm:gap-1", children: [
        r.tracking_url ? /* @__PURE__ */ e("a", { href: r.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:font-medium cm:tabular-nums cm:underline cm:underline-offset-4", children: r.tracking_number }) : /* @__PURE__ */ e("span", { className: "cm:font-medium cm:tabular-nums", children: r.tracking_number }),
        /* @__PURE__ */ e(Te, { text: r.tracking_number })
      ] }) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("None yet") }) }),
      /* @__PURE__ */ e(O, { label: t("Shipped"), children: r.shipped_at ? J(r.shipped_at) : "—" }),
      /* @__PURE__ */ e(O, { label: t("Delivered"), children: r.delivered_at ? J(r.delivered_at) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Not yet") }) }),
      r.tracking_status && /* @__PURE__ */ c(O, { label: t("Carrier update"), wide: !0, children: [
        r.tracking_status,
        r.tracking_checked_at && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
          " · ",
          t("checked :date", { date: J(r.tracking_checked_at) })
        ] })
      ] }),
      r.cost_formatted && /* @__PURE__ */ e(O, { label: t("Shipping cost"), children: r.cost_formatted }),
      r.recipient && /* @__PURE__ */ e(O, { label: t("Recipient"), children: [r.recipient.name, r.recipient.phone].filter(Boolean).join(" · ") || "—" }),
      r.address && /* @__PURE__ */ e(O, { label: t("Address"), wide: !0, children: /* @__PURE__ */ e("span", { className: "cm:whitespace-pre-line", children: r.address }) })
    ] }),
    r.items.length > 0 && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:border-t cm:border-dashed cm:pt-2", children: [
      /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:text-muted-foreground", children: t("In this parcel") }),
      /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: r.items.map((m) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-baseline cm:gap-2", children: [
        /* @__PURE__ */ c("span", { className: "cm:w-10 cm:shrink-0 cm:text-right cm:tabular-nums", children: [
          m.quantity,
          " ×"
        ] }),
        /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
          m.name,
          m.variant && /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
            " · ",
            m.variant
          ] }),
          (m.sku || m.ordered !== null) && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: [m.sku ? t("SKU :sku", { sku: m.sku }) : null, m.ordered !== null && m.ordered !== m.quantity ? t(":count of :total ordered", { count: m.quantity, total: m.ordered }) : null].filter(Boolean).join(" · ") })
        ] })
      ] }, m.order_item_id)) })
    ] }),
    r.tracking_history.length > 0 && /* @__PURE__ */ c("details", { className: "cm:text-xs", children: [
      /* @__PURE__ */ e("summary", { className: "cm:cursor-pointer cm:text-muted-foreground", children: t("Tracking history (:count)", { count: r.tracking_history.length }) }),
      /* @__PURE__ */ e("ol", { className: "cm:mt-2 cm:grid cm:gap-1 cm:border-l-2 cm:pl-3", children: r.tracking_history.map((m, x) => /* @__PURE__ */ c("li", { children: [
        /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: Ie(m.at) }),
        " · ",
        m.status,
        m.location ? ` · ${m.location}` : ""
      ] }, x)) })
    ] }),
    s && d && /* @__PURE__ */ e("div", { children: /* @__PURE__ */ e(p, { size: "sm", variant: "outline", onClick: i, children: t("Mark delivered") }) })
  ] });
}
function Ae({ loyalty: r, customerHref: n }) {
  const { Link: s } = W, i = [];
  return r.state === "earned" && i.push([t("Earned"), /* @__PURE__ */ c(H, { children: [
    t(":count points", { count: S(r.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      r.earn_value,
      ")"
    ] })
  ] })]), r.state === "pending" && i.push([t("Earns on completion"), /* @__PURE__ */ c(H, { children: [
    t(":count points", { count: S(r.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      r.earn_value,
      ")"
    ] })
  ] })]), r.bonus > 0 && i.push([t("First order bonus"), t(":count points", { count: S(r.bonus) })]), r.used > 0 && i.push([t("Paid with points"), /* @__PURE__ */ c(H, { children: [
    t(":count points", { count: S(r.used) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      r.used_value,
      ")"
    ] })
  ] })]), r.returned > 0 && i.push([t("Given back"), t(":count points", { count: S(r.returned) })]), r.revoked > 0 && i.push([t("Taken back after refunds"), t(":count points", { count: S(r.revoked) })]), /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-loyalty": r.state, children: [
    i.length > 0 && /* @__PURE__ */ e("dl", { className: "cm:grid cm:gap-2", children: i.map(([p, d]) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ e("dt", { className: "cm:text-xs cm:text-muted-foreground", children: p }),
      /* @__PURE__ */ e("dd", { className: "cm:font-medium cm:tabular-nums", children: d })
    ] }, p)) }),
    r.state === "pending" && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Credited to the customer when the order is completed.") }),
    r.guest && r.state === "none" && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Guest orders don't earn points.") }),
    r.balance !== null && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:pt-2", children: [
      /* @__PURE__ */ e("span", { children: t("Customer balance: :count points", { count: S(r.balance) }) }),
      n && /* @__PURE__ */ e(s, { href: b(n), className: "cm:text-xs cm:underline cm:underline-offset-4", children: t("View customer") })
    ] })
  ] });
}
function Ee(r) {
  if (r.state === "earned") return t(":count points earned", { count: S(r.earn) });
  if (r.state === "pending") return t(":count points on completion", { count: S(r.earn) });
  if (r.used > 0) return t(":count points used", { count: S(r.used) });
}
function Oe(r, n) {
  const s = r.price_source.label, i = r.price_source.type !== "base" && s && s !== r.twin_label ? s : null;
  let p = null;
  if (r.requires_shipping && n) {
    const d = Math.min(r.fulfilled_quantity, r.quantity), m = d >= r.quantity ? "all" : d > 0 ? "some" : "none";
    p = { state: m, tone: { all: "ok", some: "info", none: "neutral" }[m], done: d, total: r.quantity };
  }
  return { priceSource: i, shipping: p, refunded: r.refunded_quantity };
}
const P = (r) => J(r), de = (r) => ({
  completed: "ok",
  paid: "ok",
  shipped: "ok",
  delivered: "ok",
  accepted: "ok",
  processing: "info",
  quoted: "info",
  partially_shipped: "info",
  awaiting_confirmation: "info",
  partially_refunded: "info",
  pending: "warning",
  requested: "warning",
  on_hold: "warning",
  unpaid: "warning",
  unfulfilled: "warning",
  cancelled: "error",
  failed: "error",
  refunded: "error",
  declined: "error",
  expired: "error"
})[r] ?? "neutral", ne = (r) => new Intl.NumberFormat(pe()).format(r);
function Ze(r) {
  const { order: n, transitions: s, can: i, panels: p } = r, {
    Button: d,
    Textarea: m,
    Label: x,
    Checkbox: k,
    Input: v,
    Dialog: j,
    DialogContent: $,
    DialogFooter: F,
    DialogHeader: R,
    DialogTitle: h,
    DialogDescription: G,
    DropdownMenu: u,
    DropdownMenuTrigger: T,
    DropdownMenuContent: Z,
    DropdownMenuItem: _
  } = Y, { Link: Q, router: w } = W;
  xe(), ve([{ label: t("Shop"), href: b("commerce") }, { label: t("Orders"), href: b("commerce/orders") }, { label: n.number }]);
  const N = `commerce/orders/${n.id}`, [B, E] = M.useState(null), [K, U] = M.useState(""), [o, f] = M.useState(!1), [l, g] = M.useState(!1), [D, I] = M.useState(!1), C = W.useForm({ message: "", customer: !1 }), L = W.useForm({ reference: "", paid_at: "", account: "" }), ee = Ne.orderPanels(), [te, ge] = we(), re = n.type === "quote", ae = s.filter((a) => a.permission && a.allowed), ce = n.items.reduce((a, y) => a + y.quantity, 0), be = n.items.some((a) => a.image), ie = (a, y) => w.post(b(`${N}/transition`), { to: a, reason: y ?? null }, { preserveScroll: !0, onFinish: () => E(null) });
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      ye,
      {
        title: n.type === "quote" ? t("Quote :number", { number: n.number }) : t("Order :number", { number: n.number }),
        description: /* @__PURE__ */ c(H, { children: [
          t("Placed :date", { date: P(n.placed_at) }),
          " · ",
          n.channel_label ?? n.channel,
          n.trashed ? " · " + t("in the trash") : ""
        ] }),
        back: { href: b("commerce/orders"), label: t("Back to orders") },
        actions: /* @__PURE__ */ c(H, { children: [
          ae.length > 0 && /* @__PURE__ */ c(u, { children: [
            /* @__PURE__ */ e(T, { asChild: !0, children: /* @__PURE__ */ e(d, { type: "button", variant: "outline", children: t("Change status") }) }),
            /* @__PURE__ */ e(Z, { align: "end", children: ae.map((a) => /* @__PURE__ */ e(_, { variant: a.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              a.to === "cancelled" || a.to === "on_hold" ? (U(""), E(a)) : ie(a.to);
            }, children: a.to === "cancelled" ? t("Cancel order…") : a.to === "on_hold" ? t("Put on hold…") : t("Mark :status", { status: a.label.toLowerCase() }) }, a.to)) })
          ] }),
          i.mark_paid && /* @__PURE__ */ e(d, { variant: "outline", onClick: () => f(!0), children: t("Mark paid") }),
          i.pickup_ready && /* @__PURE__ */ e(d, { variant: "outline", onClick: () => w.post(b(`${N}/pickup-ready`), {}, { preserveScroll: !0 }), children: t("Mark ready for pickup") }),
          i.picked_up && /* @__PURE__ */ e(d, { variant: "outline", onClick: async () => {
            await te({ title: t("Mark everything left as picked up by the customer?"), confirmLabel: t("Mark picked up") }) && w.post(b(`${N}/picked-up`), {}, { preserveScroll: !0 });
          }, children: t("Mark picked up") }),
          i.add_shipment && !n.pickup && n.items.some((a) => a.unfulfilled > 0) && /* @__PURE__ */ e(d, { variant: "outline", onClick: () => g(!0), children: t("Add shipment") })
        ] }),
        primary: i.respond_quote ? /* @__PURE__ */ e(d, { asChild: !0, children: /* @__PURE__ */ e(Q, { href: b(`${N}/quote`), children: n.status === "quoted" ? t("Edit quote") : t("Send a quote") }) }) : void 0,
        menu: [
          { label: t("Preview as customer"), href: n.storefront_url, external: !0 },
          ...i.edit_items ? [{ label: t("Edit items"), href: b(`${N}/edit`) }] : [],
          ...i.refund ? [{ label: t("Refund…"), onSelect: () => I(!0) }] : [],
          ...i.send_link ? [{ label: t("Send payment link"), onSelect: () => w.post(b(`${N}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...i.delete && !n.trashed ? [{ label: t("Move to trash"), destructive: !0, group: t("Delete"), onSelect: async () => {
            await te({ title: re ? t("Move this quote to the trash?") : t("Move this order to the trash?"), description: t("You can restore it from the trash."), confirmLabel: t("Move to trash"), destructive: !0 }) && w.delete(b(N));
          } }] : [],
          ...i.delete && n.trashed ? [{ label: t("Restore"), group: t("Delete"), onSelect: () => w.post(b(`${N}/restore`)) }] : [],
          ...i.force_delete ? [{ label: t("Delete for good"), destructive: !0, group: t("Delete"), onSelect: async () => {
            await te({ title: re ? t("Delete quote :number for good?", { number: n.number }) : t("Delete order :number for good?", { number: n.number }), description: t("This can't be undone."), confirmLabel: t("Delete for good"), destructive: !0 }) && w.delete(b(`${N}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: Ce(n).map((a) => {
          const y = { status: t("Status"), payment: t("Payment"), fulfillment: t("Shipping") }[a.kind];
          return /* @__PURE__ */ c("span", { title: `${y}: ${a.label}`, "data-badge": a.kind, className: "cm:inline-flex", children: [
            /* @__PURE__ */ c("span", { className: "cm:sr-only", children: [
              y,
              ": "
            ] }),
            /* @__PURE__ */ e(A, { tone: de(a.status), children: a.label })
          ] }, a.kind);
        }) })
      }
    ),
    /* @__PURE__ */ e(_e, { page: "orders", initial: r.collapsed, children: /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(q, { id: "items", collapsible: !0, title: t("Items"), summary: `${ce === 1 ? t("1 item") : t(":count items", { count: ne(ce) })} · ${n.totals.total}`, contentClassName: "cm:grid cm:grid-cols-[minmax(0,1fr)] cm:gap-5", children: [
          /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border", children: n.items.map((a) => /* @__PURE__ */ e(We, { item: a, withPhotos: be, shipped: n.fulfillment_status !== "not_required" }, a.id)) }),
          /* @__PURE__ */ c("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ e(z, { label: t("Subtotal"), value: n.totals.subtotal }),
            n.adjustments.filter((a) => a.kind !== "tax").map((a, y) => /* @__PURE__ */ e(z, { label: `${a.label}${a.code ? ` (${a.code})` : ""}`, value: a.amount, muted: !0 }, y)),
            n.totals.shipping !== null && /* @__PURE__ */ e(z, { label: `${t("Shipping")}${n.shipping_method?.label ? ` · ${n.shipping_method.label}` : ""}`, value: n.totals.shipping }),
            n.adjustments.filter((a) => a.kind === "tax").map((a, y) => /* @__PURE__ */ e(z, { label: `${a.label}${a.included ? " " + t("(included)") : ""}`, value: a.amount, muted: !0 }, `t${y}`)),
            /* @__PURE__ */ e(z, { label: t("Total"), value: n.totals.total, strong: !0 }),
            n.type === "order" && /* @__PURE__ */ e(z, { label: t("Paid"), value: n.totals.paid, muted: !0 }),
            n.totals.refunded && /* @__PURE__ */ e(z, { label: t("Refunded"), value: `−${n.totals.refunded}`, muted: !0 }),
            n.totals.deposit && /* @__PURE__ */ e(z, { label: t("Deposit asked"), value: n.totals.deposit, muted: !0 }),
            n.totals.balance && /* @__PURE__ */ e(z, { label: n.totals.balance_due_at ? t("Balance, due :date", { date: P(n.totals.balance_due_at) }) : t("Balance"), value: n.totals.balance })
          ] })
        ] }),
        (n.payments.length > 0 || n.confirmations.length > 0) && /* @__PURE__ */ c(q, { id: "payments", collapsible: !0, title: t("Payments"), summary: n.payment_label, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          n.payments.map((a) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ c("div", { children: [
              /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
                a.method,
                " · ",
                a.amount
              ] }),
              /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                a.reference && /* @__PURE__ */ c(H, { children: [
                  t("Ref :reference", { reference: a.reference }),
                  " · "
                ] }),
                a.paid_at ? t("Paid :date", { date: P(a.paid_at) }) : a.expires_at ? t("Due :date", { date: P(a.expires_at) }) : "",
                a.refunded && " · " + t("refunded :amount", { amount: a.refunded })
              ] })
            ] }),
            /* @__PURE__ */ e(A, { tone: de(a.status), children: a.status.replace(/_/g, " ") })
          ] }, a.id)),
          n.confirmations.map((a) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-dashed cm:p-3", "data-confirmation": a.id, children: [
            /* @__PURE__ */ c("span", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3", children: [
              a.proof_url && !a.proof_is_pdf && /* @__PURE__ */ e(le, { url: a.proof_url, pdf: !1, compact: !0, alt: t("Transfer proof for :number", { number: n.number }) }),
              /* @__PURE__ */ c("span", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
                /* @__PURE__ */ c("span", { children: [
                  t("Confirmation from :sender", { sender: a.sender_name + (a.sender_bank ? ` (${a.sender_bank})` : "") }),
                  " · ",
                  a.amount
                ] }),
                a.proof_url && a.proof_is_pdf && /* @__PURE__ */ e(le, { url: a.proof_url, pdf: !0, alt: t("Transfer proof for :number", { number: n.number }) }),
                !a.proof_url && /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("No proof attached.") })
              ] })
            ] }),
            /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ e(A, { tone: a.status === "approved" ? "ok" : a.status === "rejected" ? "error" : "warning", children: a.status }),
              a.review && /* @__PURE__ */ e(ke, { confirmation: a.review })
            ] })
          ] }, a.id))
        ] }),
        n.shipping_progress !== null && !n.pickup && n.type === "order" && (n.shipments.length > 0 || i.add_shipment) && /* @__PURE__ */ e(q, { id: "shipments", collapsible: !0, title: t("Shipments"), summary: `${n.shipments.length === 1 ? t("1 shipment") : t(":count shipments", { count: ne(n.shipments.length) })} · ${n.fulfillment_label}`, children: /* @__PURE__ */ e(oe, { order: n, canManage: i.shipments, canAdd: i.add_shipment, onAdd: () => g(!0) }) }),
        n.pickup && n.shipments.length > 0 && /* @__PURE__ */ e(q, { id: "shipments", collapsible: !0, title: t("Pickups"), summary: n.fulfillment_label, children: /* @__PURE__ */ e(oe, { order: n, canManage: !1, canAdd: !1, onAdd: () => g(!0) }) }),
        n.downloads.length > 0 && /* @__PURE__ */ e(q, { id: "downloads", collapsible: !0, title: t("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.downloads.map((a) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ c("span", { children: [
            /* @__PURE__ */ e("span", { className: "cm:font-medium", children: a.name }),
            " · ",
            t(":count downloaded", { count: a.count }),
            a.remaining !== null ? " · " + t(":count left", { count: a.remaining }) : "",
            a.expires_at ? " · " + t("until :date", { date: P(a.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ e(A, { tone: a.state === "active" ? "ok" : "warning", children: a.state.replace("_", " ") }),
            i.edit && ["resend", "extend", "reset", "revoke"].map((y) => /* @__PURE__ */ e(d, { size: "sm", variant: "ghost", onClick: () => w.post(b(`${N}/downloads/${a.id}`), { action: y }, { preserveScroll: !0 }), children: { resend: t("Resend"), extend: t("+7 days"), reset: t("Reset count"), revoke: t("Revoke") }[y] }, y))
          ] })
        ] }, a.id)) }),
        n.refunds.length > 0 && /* @__PURE__ */ e(q, { id: "refunds", collapsible: !0, title: t("Refunds"), summary: n.totals.refunded ?? void 0, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.refunds.map((a) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ c("span", { children: [
              a.amount,
              " · ",
              P(a.created_at),
              a.reason ? ` · ${a.reason}` : "",
              a.restock ? " · " + t("restocked") : ""
            ] }),
            a.status === "pending" && /* @__PURE__ */ e(A, { tone: "warning", children: a.stale ? t("Not confirmed") : t("Waiting for the provider") }),
            a.status === "failed" && /* @__PURE__ */ e(A, { tone: "error", children: t("Not made") })
          ] }),
          a.status === "pending" && a.stale && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ e("p", { children: t("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            i.refund && /* @__PURE__ */ c("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ e(d, { size: "sm", variant: "outline", onClick: () => w.post(b(`${N}/refunds/${a.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: t("It went through") }),
              /* @__PURE__ */ e(d, { size: "sm", variant: "ghost", onClick: () => w.post(b(`${N}/refunds/${a.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: t("It didn't") })
            ] })
          ] })
        ] }, a.id)) }),
        p.map((a) => {
          const y = ee[a.key];
          return y ? /* @__PURE__ */ e(q, { id: `panel-${a.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: a.label, children: /* @__PURE__ */ e(y, { order: n, data: a.data }) }, a.key) : null;
        }),
        /* @__PURE__ */ c(q, { id: "timeline", collapsible: !0, title: t("Timeline"), summary: n.timeline.length === 1 ? t("1 event") : t(":count events", { count: ne(n.timeline.length) }), contentClassName: "cm:grid cm:gap-4", children: [
          i.edit && /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-2", onSubmit: (a) => {
            a.preventDefault(), C.post(b(`${N}/notes`), { preserveScroll: !0, onSuccess: () => C.reset() });
          }, children: [
            /* @__PURE__ */ e(x, { htmlFor: "o-note", className: "cm:sr-only", children: t("Note") }),
            /* @__PURE__ */ e(m, { id: "o-note", placeholder: t("Add a note…"), value: C.data.message, onChange: (a) => C.setData("message", a.target.value) }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(k, { checked: C.data.customer, onCheckedChange: (a) => C.setData("customer", a === !0) }),
                " ",
                t("Send to the customer")
              ] }),
              /* @__PURE__ */ e(d, { size: "sm", type: "submit", disabled: C.processing || C.data.message.trim() === "", children: t("Add note") })
            ] })
          ] }),
          /* @__PURE__ */ e("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: n.timeline.map((a) => /* @__PURE__ */ c("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: a.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
            /* @__PURE__ */ e("span", { className: "cm:whitespace-pre-line", children: a.message }),
            /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
              P(a.created_at),
              " · ",
              a.actor ?? a.source,
              a.visibility === "customer" ? " · " + t("to the customer") : ""
            ] })
          ] }, a.id)) })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(q, { id: "customer", collapsible: !0, title: t("Customer"), summary: n.customer.name ?? n.customer.email ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ e("p", { className: "cm:font-medium", children: n.customer.href ? /* @__PURE__ */ e(Q, { href: b(n.customer.href), className: "cm:hover:underline", children: n.customer.name ?? n.customer.email }) : n.customer.name ?? n.customer.email }),
          n.customer.email && /* @__PURE__ */ e("a", { href: `mailto:${n.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: n.customer.email }),
          n.customer.phone && /* @__PURE__ */ e("a", { href: `https://wa.me/${n.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: n.customer.phone }),
          n.customer.guest && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("No account yet: the order joins theirs when they sign in with this email") })
        ] }),
        /* @__PURE__ */ c(
          q,
          {
            id: "addresses",
            collapsible: !0,
            title: t("Addresses"),
            summary: n.pickup ? t("Pickup") : n.shipping_address?.city ?? void 0,
            actions: i.edit_addresses ? /* @__PURE__ */ e(d, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(Q, { href: b(`${N}/addresses`), children: t("Edit") }) }) : void 0,
            contentClassName: "cm:grid cm:gap-3 cm:text-sm",
            children: [
              n.pickup && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: t("Pickup") }),
                /* @__PURE__ */ c("p", { children: [
                  n.pickup.name,
                  /* @__PURE__ */ e("br", {}),
                  n.pickup.address
                ] }),
                n.pickup.ready_at && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Ready for pickup since :date", { date: P(n.pickup.ready_at) }) })
              ] }),
              n.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: t("Shipping") }),
                /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: n.shipping_address_text }),
                n.shipping_pin?.thumbnail && /* @__PURE__ */ e(He, { thumbnail: n.shipping_pin.thumbnail, label: t("Delivery pin") }),
                n.shipping_pin && /* @__PURE__ */ c("p", { className: "cm:mt-1", children: [
                  /* @__PURE__ */ e("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: n.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: t("Open in Google Maps") }),
                  n.shipping_pin.source && /* @__PURE__ */ e("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: n.shipping_pin.source === "gps" ? t("Pin from the customer's location") : n.shipping_pin.source === "geocoded" ? t("Pin from the address, confirmed by the customer") : t("Pin placed by the customer") })
                ] })
              ] }),
              n.billing_address_text && n.billing_address_text !== n.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: t("Billing") }),
                /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: n.billing_address_text })
              ] }),
              n.dropship && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: t("Dropshipper") }),
                /* @__PURE__ */ c("p", { children: [
                  n.dropship.name,
                  " · ",
                  n.dropship.phone
                ] })
              ] }),
              !n.shipping_address_text && !n.billing_address_text && !n.pickup && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("No address.") })
            ]
          }
        ),
        (n.customer_note || n.fields && Object.keys(n.fields).length > 0) && /* @__PURE__ */ c(q, { id: "from-customer", collapsible: !0, title: t("From the customer"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          n.customer_note && /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: n.customer_note }),
          n.fields && Object.entries(n.fields).map(([a, y]) => /* @__PURE__ */ c("p", { children: [
            /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
              a.replace(/_/g, " "),
              ":"
            ] }),
            " ",
            String(y ?? "")
          ] }, a))
        ] }),
        /* @__PURE__ */ c(q, { id: "details", collapsible: !0, title: t("Details"), summary: n.payment_method_title ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          n.payment_method_title && /* @__PURE__ */ e("p", { children: t("Payment: :method", { method: n.payment_method_title }) }),
          n.expires_at && n.payment_status === "unpaid" && /* @__PURE__ */ e("p", { children: t("Pay before :date", { date: P(n.expires_at) }) }),
          n.paid_at && /* @__PURE__ */ e("p", { children: t("Paid :date", { date: P(n.paid_at) }) }),
          n.completed_at && /* @__PURE__ */ e("p", { children: t("Completed :date", { date: P(n.completed_at) }) }),
          n.cancelled_at && /* @__PURE__ */ c("p", { children: [
            t("Cancelled :date", { date: P(n.cancelled_at) }),
            n.cancel_reason ? ` — ${n.cancel_reason}` : ""
          ] }),
          n.quote_valid_until && /* @__PURE__ */ e("p", { children: t("Quote valid until :date", { date: P(n.quote_valid_until) }) }),
          n.documents.length > 0 && /* @__PURE__ */ e("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: n.documents.map((a) => /* @__PURE__ */ e(d, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ c("a", { href: a.url, target: "_blank", rel: "noreferrer", children: [
            a.label,
            a.number ? ` ${a.number}` : ""
          ] }) }, a.type)) })
        ] }),
        n.loyalty && /* @__PURE__ */ e(q, { id: "loyalty", collapsible: !0, title: t("Loyalty points"), summary: Ee(n.loyalty), children: /* @__PURE__ */ e(Ae, { loyalty: n.loyalty, customerHref: n.customer.href }) })
      ] })
    ] }) }),
    /* @__PURE__ */ e(j, { open: B !== null, onOpenChange: (a) => !a && E(null), children: /* @__PURE__ */ c($, { children: [
      /* @__PURE__ */ c(R, { children: [
        /* @__PURE__ */ e(h, { children: B?.to === "cancelled" ? t("Cancel this order?") : t("Put this order on hold?") }),
        /* @__PURE__ */ e(G, { children: B?.to === "cancelled" ? t("Stock, flash sale quantities and voucher uses are given back.") : t("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(x, { htmlFor: "o-reason", children: t("Reason (on the timeline)") }),
        /* @__PURE__ */ e(v, { id: "o-reason", value: K, onChange: (a) => U(a.target.value) })
      ] }),
      /* @__PURE__ */ c(F, { children: [
        /* @__PURE__ */ e(d, { variant: "outline", onClick: () => E(null), children: t("Back") }),
        /* @__PURE__ */ e(d, { onClick: () => B && ie(B.to, K), children: t("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ e(j, { open: o, onOpenChange: f, children: /* @__PURE__ */ c($, { children: [
      /* @__PURE__ */ c(R, { children: [
        /* @__PURE__ */ e(h, { children: t("Mark as paid") }),
        /* @__PURE__ */ e(G, { children: t("Record a payment you received outside the store (:amount).", { amount: n.totals.total }) })
      ] }),
      /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: (a) => {
        a.preventDefault(), L.post(b(`${N}/mark-paid`), { preserveScroll: !0, onSuccess: () => f(!1) });
      }, children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(x, { htmlFor: "p-ref", children: t("Reference") }),
          /* @__PURE__ */ e(v, { id: "p-ref", value: L.data.reference, onChange: (a) => L.setData("reference", a.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(x, { htmlFor: "p-date", children: t("Paid on") }),
          /* @__PURE__ */ e(v, { id: "p-date", type: "datetime-local", value: L.data.paid_at, onChange: (a) => L.setData("paid_at", a.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(x, { htmlFor: "p-acc", children: t("Into account") }),
          /* @__PURE__ */ e(v, { id: "p-acc", value: L.data.account, onChange: (a) => L.setData("account", a.target.value) })
        ] }),
        /* @__PURE__ */ e(F, { children: /* @__PURE__ */ e(d, { type: "submit", disabled: L.processing, children: t("Record payment") }) })
      ] })
    ] }) }),
    l && /* @__PURE__ */ e(Fe, { order: n, couriers: r.couriers, onClose: () => g(!1) }),
    D && /* @__PURE__ */ e(Be, { order: n, onClose: () => I(!1) }),
    ge
  ] });
}
function z({ label: r, value: n, muted: s, strong: i }) {
  const p = i ? "cm:text-base cm:font-semibold" : s ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ c(H, { children: [
    i && /* @__PURE__ */ e("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ e("dt", { className: `cm:min-w-0 ${p}`, children: r }),
    /* @__PURE__ */ e("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${p}`, children: n })
  ] });
}
function We({ item: r, withPhotos: n, shipped: s }) {
  const { Link: i } = W, p = Oe(r, s), d = p.priceSource, m = p.shipping && { tone: p.shipping.tone, label: p.shipping.state === "none" ? t("Not shipped") : t("Shipped :done/:total", { done: p.shipping.done, total: p.shipping.total }) }, x = r.twin_label !== null && r.twin_label === r.details.join(", "), k = d !== null || m !== null || r.refunded_quantity > 0;
  return /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": r.id, children: [
    n && /* @__PURE__ */ e("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: r.image && /* @__PURE__ */ e("img", { src: r.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          r.product_href ? /* @__PURE__ */ e(i, { href: b(r.product_href), className: "cm:hover:underline", children: r.name }) : /* @__PURE__ */ e("span", { children: r.name }),
          r.twin_label && !x && /* @__PURE__ */ e("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: r.twin_label })
        ] }),
        r.variant_title && /* @__PURE__ */ e("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: r.variant_title }),
        r.details.map((v) => /* @__PURE__ */ e("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: v }, v)),
        r.components.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", "aria-label": t("In this set"), children: r.components.map((v, j) => /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ c("span", { className: "cm:tabular-nums", children: [
            v.quantity,
            "×"
          ] }),
          /* @__PURE__ */ e("span", { className: "cm:min-w-0", children: v.piece })
        ] }, j)) }),
        r.sku && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", "data-line-sku": !0, children: t("SKU :sku", { sku: r.sku }) }),
        k && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:gap-1.5 cm:pt-1", "data-line-badges": !0, children: [
          d && /* @__PURE__ */ e("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:text-muted-foreground", "data-line-price-source": !0, children: d }),
          m && /* @__PURE__ */ e("span", { "data-line-shipping": !0, children: /* @__PURE__ */ e(A, { tone: m.tone, children: m.label }) }),
          r.refunded_quantity > 0 && /* @__PURE__ */ e("span", { "data-line-refunded": !0, children: /* @__PURE__ */ e(A, { tone: "error", children: t("Refunded :count", { count: r.refunded_quantity }) }) })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-x-3 cm:gap-y-1 cm:sm:flex-nowrap cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-0.5", children: [
        /* @__PURE__ */ c("p", { className: "cm:grid cm:gap-0.5 cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:justify-items-end", "data-line-price": !0, children: [
          /* @__PURE__ */ c("span", { className: "cm:flex cm:flex-wrap cm:gap-x-1 cm:sm:justify-end", children: [
            /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap", children: [
              r.quantity,
              " ×"
            ] }),
            r.regular_unit_price && /* @__PURE__ */ e("del", { className: "cm:whitespace-nowrap", "aria-label": t("Regular price"), children: r.regular_unit_price }),
            /* @__PURE__ */ e("span", { className: "cm:whitespace-nowrap", children: r.unit_price_formatted })
          ] }),
          r.saving && /* @__PURE__ */ e("span", { className: "cm:whitespace-nowrap cm:text-emerald-700 cm:dark:text-emerald-400", "data-line-saving": !0, children: t("Save :amount", { amount: r.saving }) })
        ] }),
        /* @__PURE__ */ e("p", { className: "cm:ml-auto cm:font-medium cm:tabular-nums cm:whitespace-nowrap cm:sm:pt-1", "data-line-amount": !0, children: r.subtotal })
      ] })
    ] })
  ] });
}
function He({ thumbnail: r, label: n }) {
  return /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noopener noreferrer", "aria-label": n, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ e("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${r.offset_x}px)`, top: `calc(50% - ${r.offset_y}px)`, width: 768, height: 512 }, children: r.tiles.map((s) => /* @__PURE__ */ e("img", { src: s.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: s.left, top: s.top, width: 256, height: 256 } }, s.url)) }),
    /* @__PURE__ */ e("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ e("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    r.attribution && /* @__PURE__ */ e("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: r.attribution })
  ] });
}
export {
  Ze as default
};
