import { R as j, i as H, c as t, d as K, j as c, t as e, M as he, q as me, b as v, F as G, h as w, S as A, k as _, u as ke, a as _e, m as we, g as Ce, P as Se, C as $e, A as P } from "./main-BpGCN7dO.js";
import { a as oe, P as De } from "./PaymentConfirmationDialog-dXrImNqp.js";
import { S as qe } from "./StoreTimeNote-BD7iPBNA.js";
import { o as Pe } from "./orderBadges-D7bCVwSq.js";
function fe(a) {
  return a.filter((n) => n.unfulfilled > 0);
}
function Me(a) {
  return fe(a).reduce((n, l) => n + l.unfulfilled, 0);
}
function je(a) {
  return a.components.map((n) => {
    const l = a.quantity > 0 ? n.quantity / a.quantity : n.quantity;
    return Number.isInteger(l) && l > 1 ? `${l} × ${n.piece}` : n.piece;
  }).join(", ");
}
function Y(a) {
  const n = a.trim();
  return /^\d+$/.test(n) ? Number(n) : n === "" ? null : NaN;
}
function ge(a, n) {
  const l = Y(a);
  return l === null ? null : Number.isNaN(l) || l < 0 ? "whole" : l > n ? "max" : null;
}
function Re(a, n) {
  return a ? { all: !0, items: [] } : { all: !1, items: n.map((l) => ({ order_item_id: l.order_item_id, quantity: Y(l.quantity) ?? 0 })) };
}
function ae(a) {
  return Math.max(0, a.quantity - a.refunded_quantity);
}
function Fe(a) {
  return a.filter((n) => ae(n) > 0);
}
function Be(a) {
  return a.reduce((n, l) => {
    const i = Y(l.quantity);
    return n + (i === null || Number.isNaN(i) ? 0 : i);
  }, 0);
}
function de(a, n, l) {
  const i = Y(a), p = i === null || Number.isNaN(i) ? 0 : i;
  return String(Math.min(l, Math.max(0, p + n)));
}
function Te(a, n) {
  return a === null || a <= 0 ? "empty" : a > n ? "max" : null;
}
function Ie(a, n, l, i) {
  const p = i.map((d) => ({ order_item_id: d.order_item_id, quantity: Y(d.quantity) ?? 0 })).filter((d) => !Number.isNaN(d.quantity) && d.quantity > 0);
  return { amount: a, reason: n.trim() === "" ? null : n.trim(), restock: l && p.length > 0, items: p };
}
function Le({ order: a, couriers: n, onClose: l }) {
  const { Dialog: i, DialogContent: p, DialogFooter: d, DialogHeader: m, DialogTitle: b, Button: C, Input: x, Label: M } = K, [q] = j.useState(() => fe(a.items)), R = Me(q), F = q.length > 1, h = j.useId(), Q = () => q.map((s) => ({ order_item_id: s.id, quantity: String(s.unfulfilled) })), u = H.useForm({
    courier: n[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    cost: null,
    all: !0,
    rows: Q()
  }), [B, J] = j.useState(!1), k = u.errors, V = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", D = u.data.rows.map((s, y) => ge(s.quantity, q[y]?.unfulfilled ?? 0)), E = !u.data.all && u.data.rows.every((s) => (Y(s.quantity) ?? 0) === 0), N = (s) => {
    const y = D[s];
    return y === "whole" ? e("Enter a whole number.") : y === "max" ? e("Only :count left to ship.", { count: q[s].unfulfilled }) : k[`items.${s}.quantity`] ?? null;
  }, L = (s) => {
    J(!1), u.clearErrors(), u.setData({ ...u.data, all: s, rows: Q() });
  }, O = (s) => {
    s.preventDefault(), J(!0), !(!u.data.all && (E || D.some((y) => y !== null))) && (u.transform((y) => {
      const { rows: S, all: T, ...I } = y;
      return { ...I, ...Re(T, S) };
    }), u.post(v(`commerce/orders/${a.id}/shipments`), { preserveScroll: !0, onSuccess: l }));
  }, Z = (s) => `${s.name}${s.variant_title ? ` · ${s.variant_title}` : ""}`, o = (s) => /* @__PURE__ */ c(G, { children: [
    s.twin_label && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: s.twin_label }),
    s.components.length > 0 && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: je(s) })
  ] }), g = q.length === 1 ? q[0] : null;
  return /* @__PURE__ */ t(i, { open: !0, onOpenChange: (s) => !s && l(), children: /* @__PURE__ */ c(p, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ t(m, { children: /* @__PURE__ */ t(b, { children: e("Add a shipment") }) }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: O, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(M, { htmlFor: "s-courier", children: e("Courier") }),
        /* @__PURE__ */ c("select", { id: "s-courier", className: V, value: u.data.courier, onChange: (s) => u.setData("courier", s.target.value), children: [
          n.map((s) => /* @__PURE__ */ t("option", { value: s.key, children: s.name }, s.key)),
          /* @__PURE__ */ t("option", { value: "", children: e("Other…") })
        ] })
      ] }),
      u.data.courier === "" && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(M, { htmlFor: "s-name", children: e("Courier name") }),
        /* @__PURE__ */ t(x, { id: "s-name", value: u.data.courier_name, onChange: (s) => u.setData("courier_name", s.target.value) }),
        k.courier_name && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: k.courier_name })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(M, { htmlFor: "s-service", children: e("Service") }),
        /* @__PURE__ */ t(x, { id: "s-service", placeholder: e("REG, YES…"), value: u.data.service, onChange: (s) => u.setData("service", s.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(M, { htmlFor: "s-tracking", children: e("Tracking number") }),
        /* @__PURE__ */ t(x, { id: "s-tracking", value: u.data.tracking_number, onChange: (s) => u.setData("tracking_number", s.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(M, { htmlFor: "s-cost", children: e("Shipping cost (optional)") }),
        /* @__PURE__ */ t(he, { id: "s-cost", value: u.data.cost, onChange: (s) => u.setData("cost", s), invalid: !!k.cost }),
        k.cost ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: k.cost }) : /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("What the courier charged for this parcel, for your records.") })
      ] }),
      /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${h}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ t("span", { id: `${h}-label`, className: "cm:text-sm cm:font-medium", children: e("In this parcel") }),
          F && /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-expanded": !u.data.all,
              "aria-controls": h,
              onClick: () => L(!u.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                u.data.all ? e("Ship only some items") : e("Ship all remaining items"),
                /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        u.data.all && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "M20 6 9 17l-5-5" }) }),
          g ? /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
            Z(g),
            " × ",
            g.unfulfilled,
            o(g)
          ] }) : /* @__PURE__ */ t("span", { children: e("Ship all remaining items (:count)", { count: R }) })
        ] }),
        /* @__PURE__ */ t("ul", { id: h, hidden: u.data.all, className: "cm:grid cm:gap-3", children: q.map((s, y) => {
          const S = u.data.all ? null : N(y), T = `${h}-q${s.id}`;
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ c("label", { htmlFor: T, children: [
                Z(s),
                " ",
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("(:count left)", { count: s.unfulfilled }) })
              ] }),
              o(s),
              S && /* @__PURE__ */ t("p", { id: `${T}-error`, className: "cm:text-xs cm:text-destructive", children: S })
            ] }),
            /* @__PURE__ */ t(
              x,
              {
                id: T,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: s.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: u.data.rows[y].quantity,
                "aria-invalid": S ? !0 : void 0,
                "aria-describedby": S ? `${T}-error` : void 0,
                onChange: (I) => u.setData("rows", u.data.rows.map(($, te) => te === y ? { ...$, quantity: I.target.value } : $))
              }
            )
          ] }, s.id);
        }) }),
        B && E && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: e("Choose what is in this parcel.") }),
        k.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: k.items })
      ] }),
      /* @__PURE__ */ c(d, { children: [
        /* @__PURE__ */ t(C, { type: "button", variant: "outline", onClick: l, children: e("Cancel") }),
        /* @__PURE__ */ t(C, { type: "submit", disabled: u.processing, children: e("Save shipment") })
      ] })
    ] })
  ] }) });
}
function ze({ id: a, value: n, max: l, invalid: i, describedBy: p, label: d, onChange: m }) {
  const b = Y(n), C = "cm:flex cm:w-8 cm:sm:w-9 cm:shrink-0 cm:items-center cm:justify-center cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-inset cm:focus-visible:ring-ring cm:disabled:pointer-events-none cm:disabled:opacity-40";
  return /* @__PURE__ */ c("div", { className: `cm:flex cm:h-9 cm:w-24 cm:sm:w-[7.25rem] cm:shrink-0 cm:items-stretch cm:overflow-hidden cm:rounded-md cm:border cm:bg-background ${i ? "cm:border-destructive" : "cm:border-input"}`, children: [
    /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        className: C,
        "aria-label": e("Remove one: :item", { item: d }),
        "aria-controls": a,
        disabled: b === null || Number.isNaN(b) || b <= 0,
        onClick: () => m(de(n, -1, l)),
        children: /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", children: /* @__PURE__ */ t("path", { d: "M5 12h14" }) })
      }
    ),
    /* @__PURE__ */ t(
      "input",
      {
        id: a,
        type: "text",
        inputMode: "numeric",
        pattern: "[0-9]*",
        autoComplete: "off",
        value: n,
        "aria-invalid": i || void 0,
        "aria-describedby": p,
        className: "cm:w-0 cm:min-w-0 cm:flex-1 cm:border-x cm:border-input cm:bg-transparent cm:text-center cm:text-sm cm:tabular-nums cm:outline-none cm:focus-visible:bg-muted/50",
        onFocus: (x) => x.target.select(),
        onChange: (x) => m(x.target.value)
      }
    ),
    /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        className: C,
        "aria-label": e("Add one: :item", { item: d }),
        "aria-controls": a,
        disabled: b !== null && !Number.isNaN(b) && b >= l,
        onClick: () => m(de(n, 1, l)),
        children: /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", children: /* @__PURE__ */ t("path", { d: "M12 5v14M5 12h14" }) })
      }
    )
  ] });
}
function Ae({ order: a, onClose: n }) {
  const { Dialog: l, DialogContent: i, DialogFooter: p, DialogHeader: d, DialogTitle: m, DialogDescription: b, Button: C, Label: x, Checkbox: M, Textarea: q } = K, [R] = j.useState(() => Fe(a.items)), F = a.totals.refundable, h = H.useForm({
    amount: F,
    reason: "",
    restock: !1,
    rows: R.map((o) => ({ order_item_id: o.id, quantity: "0" }))
  }), [Q, u] = j.useState(!1), B = h.errors, J = j.useId(), k = Be(h.data.rows), V = R.some((o) => o.image), D = h.data.rows.map((o, g) => ge(o.quantity, ae(R[g]))), E = Te(h.data.amount, F), N = (Q && E === "empty" ? e("Enter the amount you returned.") : null) ?? (E === "max" ? e("At most :amount can be refunded.", { amount: me(F) }) : null) ?? B.amount ?? null, L = (o) => {
    const g = D[o];
    return g === "whole" ? e("Enter a whole number.") : g === "max" ? e("Only :count can be returned.", { count: ae(R[o]) }) : B[`items.${o}.quantity`] ?? null;
  }, O = (o, g) => h.setData("rows", h.data.rows.map((s, y) => y === o ? { ...s, quantity: g } : s)), Z = (o) => {
    o.preventDefault(), u(!0), !(E !== null || D.some((g) => g !== null)) && (h.transform((g) => Ie(g.amount, g.reason, g.restock, g.rows)), h.post(v(`commerce/orders/${a.id}/refunds`), { preserveScroll: !0, onSuccess: n }));
  };
  return /* @__PURE__ */ t(l, { open: !0, onOpenChange: (o) => !o && n(), children: /* @__PURE__ */ c(i, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ c(d, { children: [
      /* @__PURE__ */ t(m, { children: e("Refund") }),
      /* @__PURE__ */ t(b, { children: e("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-5", onSubmit: Z, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(x, { htmlFor: "r-amount", children: e("Amount") }),
        /* @__PURE__ */ t(he, { id: "r-amount", symbol: !0, value: h.data.amount, onChange: (o) => h.setData("amount", o), invalid: !!N, describedBy: "r-amount-hint" }),
        N ? /* @__PURE__ */ t("p", { id: "r-amount-hint", className: "cm:text-sm cm:text-destructive", children: N }) : /* @__PURE__ */ c("p", { id: "r-amount-hint", className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:text-xs cm:text-muted-foreground", children: [
          /* @__PURE__ */ t("span", { children: e("Up to :amount can be refunded.", { amount: me(F) }) }),
          h.data.amount !== F && /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              onClick: () => h.setData("amount", F),
              className: "cm:rounded-sm cm:font-medium cm:text-primary cm:underline cm:underline-offset-4 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              children: e("Refund the full amount")
            }
          )
        ] })
      ] }),
      R.length > 0 && /* @__PURE__ */ c("fieldset", { className: "cm:grid cm:min-w-0 cm:gap-2", children: [
        /* @__PURE__ */ c("legend", { className: "cm:mb-2 cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-3", children: [
          /* @__PURE__ */ t("span", { className: "cm:text-sm cm:font-medium", children: e("Items returned (optional)") }),
          /* @__PURE__ */ t("span", { className: "cm:shrink-0 cm:text-xs cm:font-normal cm:text-muted-foreground cm:tabular-nums", "aria-live": "polite", children: k > 0 ? e(":count selected", { count: k }) : e("None selected") })
        ] }),
        /* @__PURE__ */ t("ul", { className: "cm:max-h-[min(22rem,45dvh)] cm:divide-y cm:divide-border cm:overflow-y-auto cm:overscroll-contain cm:rounded-md cm:border cm:border-border", children: R.map((o, g) => {
          const s = ae(o), y = `${J}-q${o.id}`, S = L(g), T = [
            o.twin_label,
            e(":count can be returned", { count: s }),
            o.refunded_quantity > 0 ? e(":count already refunded", { count: o.refunded_quantity }) : null
          ].filter((I) => !!I);
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:gap-2.5 cm:px-2.5 cm:py-2.5 cm:sm:gap-3 cm:sm:px-3", children: [
            V && /* @__PURE__ */ t("span", { className: "cm:size-10 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:border-border cm:bg-muted", children: o.image && /* @__PURE__ */ t("img", { src: o.image, alt: "", width: 40, height: 40, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
            /* @__PURE__ */ c("div", { className: "cm:min-w-0 cm:flex-1", children: [
              /* @__PURE__ */ t("label", { htmlFor: y, className: "cm:line-clamp-2 cm:text-sm cm:font-medium cm:leading-snug cm:[overflow-wrap:anywhere] cm:sm:line-clamp-1", title: o.name, children: o.name }),
              o.variant_title && /* @__PURE__ */ t("p", { className: "cm:line-clamp-2 cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:sm:line-clamp-1", title: o.variant_title, children: o.variant_title }),
              S ? /* @__PURE__ */ t("p", { id: `${y}-error`, className: "cm:text-xs cm:leading-snug cm:text-destructive", children: S }) : /* @__PURE__ */ t("p", { className: "cm:truncate cm:text-xs cm:leading-snug cm:text-muted-foreground", children: T.join(" · ") })
            ] }),
            /* @__PURE__ */ t(
              ze,
              {
                id: y,
                value: h.data.rows[g].quantity,
                max: s,
                invalid: !!S,
                describedBy: S ? `${y}-error` : void 0,
                label: o.variant_title ? `${o.name}, ${o.variant_title}` : o.name,
                onChange: (I) => O(g, I)
              }
            )
          ] }, o.id);
        }) }),
        B.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: B.items }),
        /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:pt-1", children: [
          /* @__PURE__ */ t(
            M,
            {
              id: "r-restock",
              checked: h.data.restock && k > 0,
              disabled: k === 0,
              "aria-describedby": "r-restock-hint",
              onCheckedChange: (o) => h.setData("restock", o === !0),
              className: "cm:mt-0.5"
            }
          ),
          /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ t(x, { htmlFor: "r-restock", className: k === 0 ? "cm:text-muted-foreground" : void 0, children: e("Put the returned items back in stock") }),
            /* @__PURE__ */ t("p", { id: "r-restock-hint", className: "cm:text-xs cm:text-muted-foreground", children: k === 0 ? e("Choose the items that came back first.") : e("Adds the returned units back to the product stock.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(x, { htmlFor: "r-reason", children: e("Reason (optional)") }),
        /* @__PURE__ */ t(
          q,
          {
            id: "r-reason",
            rows: 3,
            maxLength: 255,
            className: "cm:min-h-20 cm:resize-y",
            placeholder: e("For example: arrived damaged, customer changed their mind"),
            value: h.data.reason,
            onChange: (o) => h.setData("reason", o.target.value)
          }
        ),
        B.reason && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: B.reason })
      ] }),
      /* @__PURE__ */ c(p, { children: [
        /* @__PURE__ */ t(C, { type: "button", variant: "outline", onClick: n, children: e("Cancel") }),
        /* @__PURE__ */ t(C, { type: "submit", disabled: h.processing, children: e("Record refund") })
      ] })
    ] })
  ] }) });
}
const Ee = (a) => a !== "" && !Number.isNaN(Date.parse(a)) ? _(a) : a, Oe = (a) => ({ delivered: "ok", shipped: "info", in_transit: "info", returned: "warning", cancelled: "neutral" })[a] ?? "neutral";
function U({ label: a, children: n, wide: l }) {
  return /* @__PURE__ */ c("div", { className: `cm:grid cm:min-w-0 cm:gap-0.5${l ? " cm:sm:col-span-2" : ""}`, children: [
    /* @__PURE__ */ t("dt", { className: "cm:text-xs cm:text-muted-foreground", children: a }),
    /* @__PURE__ */ t("dd", { className: "cm:min-w-0 cm:[overflow-wrap:anywhere]", children: n })
  ] });
}
function We({ text: a }) {
  const { Button: n } = K, [l, i] = j.useState(!1);
  return /* @__PURE__ */ t(n, { type: "button", size: "sm", variant: "ghost", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: async () => {
    try {
      await navigator.clipboard.writeText(a), i(!0), window.setTimeout(() => i(!1), 1500);
    } catch {
    }
  }, children: l ? e("Copied") : e("Copy") });
}
function ue({ order: a, canManage: n, canAdd: l, onAdd: i }) {
  const { Button: p } = K, { router: d } = H, m = a.shipping_progress, b = a.shipments.length;
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-shipments": !0, children: [
    /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
        m && /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
          e(":shipped of :total items shipped", { shipped: w(m.shipped), total: w(m.total) }),
          m.left > 0 && m.shipped > 0 ? ` · ${e(":count left to ship", { count: w(m.left) })}` : ""
        ] }),
        a.shipping_method?.label && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Customer chose: :method", { method: [a.shipping_method.label, a.shipping_method.eta].filter(Boolean).join(" · ") }) })
      ] }),
      l && m !== null && m.left > 0 && /* @__PURE__ */ t(p, { size: "sm", variant: "outline", onClick: i, children: e("Add shipment") })
    ] }),
    b === 0 && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Nothing shipped yet.") }),
    a.shipments.map((C) => /* @__PURE__ */ t(
      Ue,
      {
        shipment: C,
        total: b,
        canManage: n,
        onDelivered: () => d.post(v(`commerce/orders/${a.id}/shipments/${C.id}/delivered`), {}, { preserveScroll: !0 })
      },
      C.id
    ))
  ] });
}
function Ue({ shipment: a, total: n, canManage: l, onDelivered: i }) {
  const { Button: p } = K, d = !["delivered", "cancelled", "returned"].includes(a.status);
  return /* @__PURE__ */ c("article", { className: `cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3${a.status === "cancelled" ? " cm:opacity-60" : ""}`, "data-shipment": a.id, "aria-label": e("Parcel :number", { number: a.position }), children: [
    /* @__PURE__ */ c("header", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
        n > 1 ? e("Parcel :number of :total", { number: a.position, total: n }) : e("Parcel"),
        /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
          " · ",
          e(":count items", { count: w(a.units) })
        ] })
      ] }),
      /* @__PURE__ */ t(A, { tone: Oe(a.status), children: a.status_label })
    ] }),
    /* @__PURE__ */ c("dl", { className: "cm:grid cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ t(U, { label: a.pickup ? e("Handed over at") : e("Courier"), children: [a.courier, a.service].filter(Boolean).join(" · ") || "—" }),
      !a.pickup && /* @__PURE__ */ t(U, { label: e("Tracking number"), children: a.tracking_number ? /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:flex-wrap cm:items-center cm:gap-1", children: [
        a.tracking_url ? /* @__PURE__ */ t("a", { href: a.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:font-medium cm:tabular-nums cm:underline cm:underline-offset-4", children: a.tracking_number }) : /* @__PURE__ */ t("span", { className: "cm:font-medium cm:tabular-nums", children: a.tracking_number }),
        /* @__PURE__ */ t(We, { text: a.tracking_number })
      ] }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("None yet") }) }),
      /* @__PURE__ */ t(U, { label: e("Shipped"), children: a.shipped_at ? _(a.shipped_at) : "—" }),
      /* @__PURE__ */ t(U, { label: e("Delivered"), children: a.delivered_at ? _(a.delivered_at) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Not yet") }) }),
      a.tracking_status && /* @__PURE__ */ c(U, { label: e("Carrier update"), wide: !0, children: [
        a.tracking_status,
        a.tracking_checked_at && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
          " · ",
          e("checked :date", { date: _(a.tracking_checked_at) })
        ] })
      ] }),
      a.cost_formatted && /* @__PURE__ */ t(U, { label: e("Shipping cost"), children: a.cost_formatted }),
      a.recipient && /* @__PURE__ */ t(U, { label: e("Recipient"), children: [a.recipient.name, a.recipient.phone].filter(Boolean).join(" · ") || "—" }),
      a.address && /* @__PURE__ */ t(U, { label: e("Address"), wide: !0, children: /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: a.address }) })
    ] }),
    a.items.length > 0 && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:border-t cm:border-dashed cm:pt-2", children: [
      /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:text-muted-foreground", children: e("In this parcel") }),
      /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-1", children: a.items.map((m) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-baseline cm:gap-2", children: [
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
          (m.sku || m.ordered !== null) && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: [m.sku ? e("SKU :sku", { sku: m.sku }) : null, m.ordered !== null && m.ordered !== m.quantity ? e(":count of :total ordered", { count: m.quantity, total: m.ordered }) : null].filter(Boolean).join(" · ") })
        ] })
      ] }, m.order_item_id)) })
    ] }),
    a.tracking_history.length > 0 && /* @__PURE__ */ c("details", { className: "cm:text-xs", children: [
      /* @__PURE__ */ t("summary", { className: "cm:cursor-pointer cm:text-muted-foreground", children: e("Tracking history (:count)", { count: a.tracking_history.length }) }),
      /* @__PURE__ */ t("ol", { className: "cm:mt-2 cm:grid cm:gap-1 cm:border-l-2 cm:pl-3", children: a.tracking_history.map((m, b) => /* @__PURE__ */ c("li", { children: [
        /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: Ee(m.at) }),
        " · ",
        m.status,
        m.location ? ` · ${m.location}` : ""
      ] }, b)) })
    ] }),
    l && d && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(p, { size: "sm", variant: "outline", onClick: i, children: e("Mark as delivered") }) })
  ] });
}
function He({ loyalty: a, customerHref: n }) {
  const { Link: l } = H, i = [];
  return a.state === "earned" && i.push([e("Earned"), /* @__PURE__ */ c(G, { children: [
    e(":count points", { count: w(a.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      a.earn_value,
      ")"
    ] })
  ] })]), a.state === "pending" && i.push([e("Earns on completion"), /* @__PURE__ */ c(G, { children: [
    e(":count points", { count: w(a.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      a.earn_value,
      ")"
    ] })
  ] })]), a.bonus > 0 && i.push([e("First order bonus"), e(":count points", { count: w(a.bonus) })]), a.used > 0 && i.push([e("Paid with points"), /* @__PURE__ */ c(G, { children: [
    e(":count points", { count: w(a.used) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      a.used_value,
      ")"
    ] })
  ] })]), a.returned > 0 && i.push([e("Given back"), e(":count points", { count: w(a.returned) })]), a.revoked > 0 && i.push([e("Taken back after refunds"), e(":count points", { count: w(a.revoked) })]), /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-loyalty": a.state, children: [
    i.length > 0 && /* @__PURE__ */ t("dl", { className: "cm:grid cm:gap-2", children: i.map(([p, d]) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ t("dt", { className: "cm:text-xs cm:text-muted-foreground", children: p }),
      /* @__PURE__ */ t("dd", { className: "cm:font-medium cm:tabular-nums", children: d })
    ] }, p)) }),
    a.state === "pending" && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Credited to the customer when the order is completed.") }),
    a.guest && a.state === "none" && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Guest orders don't earn points.") }),
    a.balance !== null && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:pt-2", children: [
      /* @__PURE__ */ t("span", { children: e("Customer balance: :count points", { count: w(a.balance) }) }),
      n && /* @__PURE__ */ t(l, { href: v(n), className: "cm:text-xs cm:underline cm:underline-offset-4", children: e("View customer") })
    ] })
  ] });
}
function Ge(a) {
  if (a.state === "earned") return e(":count points earned", { count: w(a.earn) });
  if (a.state === "pending") return e(":count points on completion", { count: w(a.earn) });
  if (a.used > 0) return e(":count points used", { count: w(a.used) });
}
function Qe(a, n) {
  const l = a.price_source.label, i = a.price_source.type !== "base" && l && l !== a.twin_label ? l : null;
  let p = null;
  if (a.requires_shipping && n) {
    const d = Math.min(a.fulfilled_quantity, a.quantity), m = d >= a.quantity ? "all" : d > 0 ? "some" : "none";
    p = { state: m, tone: { all: "ok", some: "info", none: "neutral" }[m], done: d, total: a.quantity };
  }
  return { priceSource: i, shipping: p, refunded: a.refunded_quantity };
}
const pe = (a) => ({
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
})[a] ?? "neutral";
function et(a) {
  const { order: n, transitions: l, can: i, panels: p } = a, {
    Button: d,
    Textarea: m,
    Label: b,
    Checkbox: C,
    Input: x,
    Dialog: M,
    DialogContent: q,
    DialogFooter: R,
    DialogHeader: F,
    DialogTitle: h,
    DialogDescription: Q,
    DropdownMenu: u,
    DropdownMenuTrigger: B,
    DropdownMenuContent: J,
    DropdownMenuItem: k
  } = K, { Link: V, router: D } = H, E = K.useUnsavedChanges;
  ke(), _e([{ label: e("Shop"), href: v("commerce") }, { label: e("Orders"), href: v("commerce/orders") }, { label: n.number }]);
  const N = `commerce/orders/${n.id}`, [L, O] = j.useState(null), [Z, o] = j.useState(""), [g, s] = j.useState(!1), [y, S] = j.useState(!1), [T, I] = j.useState(!1), $ = H.useForm({ message: "", customer: !1 }), te = () => {
    $.processing || $.data.message.trim() === "" || $.post(v(`${N}/notes`), { preserveScroll: !0, onSuccess: () => $.reset() });
  };
  E($.data.message.trim() !== "", $.data.customer ? void 0 : te);
  const W = H.useForm({ reference: "", paid_at: "", account: "" }), be = we.orderPanels(), [ne, xe] = Ce(), ce = n.type === "quote", ie = l.filter((r) => r.permission && r.allowed), se = n.items.reduce((r, f) => r + f.quantity, 0), ve = n.items.some((r) => r.image), X = [n.customer.name, n.customer.email && n.customer.name ? `(${n.customer.email})` : n.customer.email].filter(Boolean).join(" ") || e("the customer"), ee = (r, f, Ne = !1) => ne({ title: e("Are you sure?"), description: r, confirmLabel: f, destructive: Ne }), re = (r, f = {}) => D.post(v(`${N}/${r}`), f, { preserveScroll: !0 }), ye = async (r, f) => {
    f === "resend" && !await ee(e("Email :customer the links to their downloads again?", { customer: X }), e("Resend")) || f === "revoke" && !await ee(e(`Take ":file" away from :customer? They can't download it anymore, until you choose "Reset count".`, { file: r.name, customer: X }), e("Revoke"), !0) || re(`downloads/${r.id}`, { action: f });
  }, le = (r, f) => D.post(v(`${N}/transition`), { to: r, reason: f ?? null }, { preserveScroll: !0, onFinish: () => O(null) });
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ c(
      Se,
      {
        title: n.type === "quote" ? e("Quote :number", { number: n.number }) : e("Order :number", { number: n.number }),
        description: /* @__PURE__ */ c(G, { children: [
          e("Placed :date", { date: _(n.placed_at) }),
          " · ",
          n.channel_label ?? n.channel,
          n.trashed ? " · " + e("In the trash") : ""
        ] }),
        back: { href: v("commerce/orders"), label: e("Back to orders") },
        actions: /* @__PURE__ */ c(G, { children: [
          ie.length > 0 && /* @__PURE__ */ c(u, { children: [
            /* @__PURE__ */ t(B, { asChild: !0, children: /* @__PURE__ */ t(d, { type: "button", variant: "outline", children: e("Change status") }) }),
            /* @__PURE__ */ t(J, { align: "end", children: ie.map((r) => /* @__PURE__ */ t(k, { variant: r.to === "cancelled" ? "destructive" : "default", onSelect: async () => {
              r.to === "cancelled" || r.to === "on_hold" ? (o(""), O(r)) : (r.to !== "completed" || await ee(e("Mark order :number as completed? :customer gets an email about it, unless that email is switched off.", { number: n.number, customer: X }), e("Mark as completed"))) && le(r.to);
            }, children: r.to === "cancelled" ? e("Cancel order…") : r.to === "on_hold" ? e("Put on hold…") : e("Mark as :status", { status: r.label.toLowerCase() }) }, r.to)) })
          ] }),
          i.mark_paid && /* @__PURE__ */ t(d, { variant: "outline", onClick: () => s(!0), children: e("Mark as paid") }),
          i.pickup_ready && /* @__PURE__ */ t(d, { variant: "outline", onClick: async () => {
            await ee(e("Mark order :number as ready for pickup? :customer gets an email about it, unless that email is switched off.", { number: n.number, customer: X }), e("Mark as ready for pickup")) && re("pickup-ready");
          }, children: e("Mark as ready for pickup") }),
          i.picked_up && /* @__PURE__ */ t(d, { variant: "outline", onClick: async () => {
            await ne({ title: e("Mark everything left as picked up by the customer?"), confirmLabel: e("Mark as picked up") }) && D.post(v(`${N}/picked-up`), {}, { preserveScroll: !0 });
          }, children: e("Mark as picked up") }),
          i.add_shipment && !n.pickup && n.items.some((r) => r.unfulfilled > 0) && /* @__PURE__ */ t(d, { variant: "outline", onClick: () => S(!0), children: e("Add shipment") })
        ] }),
        primary: i.respond_quote ? /* @__PURE__ */ t(d, { asChild: !0, children: /* @__PURE__ */ t(V, { href: v(`${N}/quote`), children: n.status === "quoted" ? e("Edit quote") : e("Send a quote") }) }) : void 0,
        menu: [
          { label: e("Preview as customer"), href: n.storefront_url, external: !0 },
          ...i.edit_items ? [{ label: e("Edit items"), href: v(`${N}/edit`) }] : [],
          ...i.refund ? [{ label: e("Refund…"), onSelect: () => I(!0) }] : [],
          ...i.send_link ? [{ label: e("Send payment link"), onSelect: async () => {
            await ee(e("Email :customer the link to pay for order :number?", { customer: X, number: n.number }), e("Send payment link")) && re("payment-link");
          } }] : [],
          ...i.delete && !n.trashed ? [{ label: e("Move to trash"), destructive: !0, group: e("Delete"), onSelect: async () => {
            await ne({ title: ce ? e("Move this quote to the trash?") : e("Move this order to the trash?"), description: e("You can restore it from the trash."), confirmLabel: e("Move to trash"), destructive: !0 }) && D.delete(v(N));
          } }] : [],
          ...i.delete && n.trashed ? [{ label: e("Restore"), group: e("Delete"), onSelect: () => D.post(v(`${N}/restore`)) }] : [],
          ...i.force_delete ? [{ label: e("Permanently delete"), destructive: !0, group: e("Delete"), onSelect: async () => {
            await ne({ title: ce ? e("Permanently delete quote :number?", { number: n.number }) : e("Permanently delete order :number?", { number: n.number }), description: e("This can't be undone."), confirmLabel: e("Permanently delete"), destructive: !0 }) && D.delete(v(`${N}/force`));
          } }] : []
        ],
        children: [
          /* @__PURE__ */ t("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: Pe(n).map((r) => {
            const f = { status: e("Status"), payment: e("Payment"), fulfillment: e("Shipping") }[r.kind];
            return /* @__PURE__ */ c("span", { title: `${f}: ${r.label}`, "data-badge": r.kind, className: "cm:inline-flex", children: [
              /* @__PURE__ */ c("span", { className: "cm:sr-only", children: [
                f,
                ": "
              ] }),
              /* @__PURE__ */ t(A, { tone: pe(r.status), children: r.label })
            ] }, r.kind);
          }) }),
          /* @__PURE__ */ t(qe, { className: "cm:mt-1.5" })
        ]
      }
    ),
    /* @__PURE__ */ t($e, { page: "orders", initial: a.collapsed, children: /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(P, { id: "items", collapsible: !0, title: e("Items"), summary: `${se === 1 ? e("1 item") : e(":count items", { count: w(se) })} · ${n.totals.total}`, contentClassName: "cm:grid cm:grid-cols-[minmax(0,1fr)] cm:gap-5", children: [
          /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: n.items.map((r) => /* @__PURE__ */ t(Ve, { item: r, withPhotos: ve, shipped: n.fulfillment_status !== "not_required" }, r.id)) }),
          /* @__PURE__ */ c("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ t(z, { label: e("Subtotal"), value: n.totals.subtotal }),
            n.adjustments.filter((r) => r.kind !== "tax").map((r, f) => /* @__PURE__ */ t(z, { label: `${r.label}${r.code ? ` (${r.code})` : ""}`, value: r.amount, muted: !0 }, f)),
            n.totals.shipping !== null && /* @__PURE__ */ t(z, { label: `${e("Shipping")}${n.shipping_method?.label ? ` · ${n.shipping_method.label}` : ""}`, value: n.totals.shipping }),
            n.adjustments.filter((r) => r.kind === "tax").map((r, f) => /* @__PURE__ */ t(z, { label: `${r.label}${r.included ? " " + e("(included)") : ""}`, value: r.amount, muted: !0 }, `t${f}`)),
            /* @__PURE__ */ t(z, { label: e("Total"), value: n.totals.total, strong: !0 }),
            n.type === "order" && /* @__PURE__ */ t(z, { label: e("Paid"), value: n.totals.paid, muted: !0 }),
            n.totals.refunded && /* @__PURE__ */ t(z, { label: e("Refunded"), value: `−${n.totals.refunded}`, muted: !0 }),
            n.totals.deposit && /* @__PURE__ */ t(z, { label: e("Deposit asked"), value: n.totals.deposit, muted: !0 }),
            n.totals.balance && /* @__PURE__ */ t(z, { label: n.totals.balance_due_at ? e("Balance, due :date", { date: _(n.totals.balance_due_at) }) : e("Balance"), value: n.totals.balance })
          ] })
        ] }),
        (n.payments.length > 0 || n.confirmations.length > 0) && /* @__PURE__ */ c(P, { id: "payments", collapsible: !0, title: e("Payments"), summary: n.payment_label, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          n.payments.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ c("div", { children: [
              /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
                r.method,
                " · ",
                r.amount
              ] }),
              /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                r.reference && /* @__PURE__ */ c(G, { children: [
                  e("Ref :reference", { reference: r.reference }),
                  " · "
                ] }),
                r.paid_at ? e("Paid :date", { date: _(r.paid_at) }) : r.expires_at ? e("Due :date", { date: _(r.expires_at) }) : "",
                r.refunded && " · " + e("refunded :amount", { amount: r.refunded })
              ] })
            ] }),
            /* @__PURE__ */ t(A, { tone: pe(r.status), children: r.status_label })
          ] }, r.id)),
          n.confirmations.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-dashed cm:p-3", "data-confirmation": r.id, children: [
            /* @__PURE__ */ c("span", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3", children: [
              r.proof_url && !r.proof_is_pdf && /* @__PURE__ */ t(oe, { url: r.proof_url, pdf: !1, compact: !0, alt: e("Transfer proof for :number", { number: n.number }) }),
              /* @__PURE__ */ c("span", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
                /* @__PURE__ */ c("span", { children: [
                  e("Confirmation from :sender", { sender: r.sender_name + (r.sender_bank ? ` (${r.sender_bank})` : "") }),
                  " · ",
                  r.amount
                ] }),
                r.proof_url && r.proof_is_pdf && /* @__PURE__ */ t(oe, { url: r.proof_url, pdf: !0, alt: e("Transfer proof for :number", { number: n.number }) }),
                !r.proof_url && /* @__PURE__ */ t("span", { className: "cm:text-xs cm:text-muted-foreground", children: e("No proof attached.") })
              ] })
            ] }),
            /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(A, { tone: r.status === "approved" ? "ok" : r.status === "rejected" ? "error" : "warning", children: r.status_label }),
              r.review && /* @__PURE__ */ t(De, { confirmation: r.review })
            ] })
          ] }, r.id))
        ] }),
        n.shipping_progress !== null && !n.pickup && n.type === "order" && (n.shipments.length > 0 || i.add_shipment) && /* @__PURE__ */ t(P, { id: "shipments", collapsible: !0, title: e("Shipments"), summary: `${n.shipments.length === 1 ? e("1 shipment") : e(":count shipments", { count: w(n.shipments.length) })} · ${n.fulfillment_label}`, children: /* @__PURE__ */ t(ue, { order: n, canManage: i.shipments, canAdd: i.add_shipment, onAdd: () => S(!0) }) }),
        n.pickup && n.shipments.length > 0 && /* @__PURE__ */ t(P, { id: "shipments", collapsible: !0, title: e("Pickups"), summary: n.fulfillment_label, children: /* @__PURE__ */ t(ue, { order: n, canManage: !1, canAdd: !1, onAdd: () => S(!0) }) }),
        n.downloads.length > 0 && /* @__PURE__ */ t(P, { id: "downloads", collapsible: !0, title: e("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.downloads.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ c("span", { children: [
            /* @__PURE__ */ t("span", { className: "cm:font-medium", children: r.name }),
            " · ",
            e(":count downloaded", { count: r.count }),
            r.remaining !== null ? " · " + e(":count left", { count: r.remaining }) : "",
            r.expires_at ? " · " + e("until :date", { date: _(r.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ t(A, { tone: r.state === "active" ? "ok" : "warning", children: r.state_label }),
            i.edit && ["resend", "extend", "reset", "revoke"].map((f) => /* @__PURE__ */ t(d, { size: "sm", variant: "ghost", onClick: () => ye(r, f), children: { resend: e("Resend"), extend: e("+7 days"), reset: e("Reset count"), revoke: e("Revoke") }[f] }, f))
          ] })
        ] }, r.id)) }),
        n.refunds.length > 0 && /* @__PURE__ */ t(P, { id: "refunds", collapsible: !0, title: e("Refunds"), summary: n.totals.refunded ?? void 0, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.refunds.map((r) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ c("span", { children: [
              r.amount,
              " · ",
              _(r.created_at),
              r.reason ? ` · ${r.reason}` : "",
              r.restock ? " · " + e("restocked") : ""
            ] }),
            r.status === "pending" && /* @__PURE__ */ t(A, { tone: "warning", children: r.stale ? e("Not confirmed") : e("Waiting for the provider") }),
            r.status === "failed" && /* @__PURE__ */ t(A, { tone: "error", children: e("Not made") })
          ] }),
          r.status === "pending" && r.stale && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ t("p", { children: e("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            i.refund && /* @__PURE__ */ c("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ t(d, { size: "sm", variant: "outline", onClick: () => D.post(v(`${N}/refunds/${r.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: e("It went through") }),
              /* @__PURE__ */ t(d, { size: "sm", variant: "ghost", onClick: () => D.post(v(`${N}/refunds/${r.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: e("It didn't") })
            ] })
          ] })
        ] }, r.id)) }),
        p.map((r) => {
          const f = be[r.key];
          return f ? /* @__PURE__ */ t(P, { id: `panel-${r.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: r.label, children: /* @__PURE__ */ t(f, { order: n, data: r.data }) }, r.key) : null;
        }),
        /* @__PURE__ */ c(P, { id: "timeline", collapsible: !0, title: e("Timeline"), summary: n.timeline.length === 1 ? e("1 event") : e(":count events", { count: w(n.timeline.length) }), contentClassName: "cm:grid cm:gap-4", children: [
          i.edit && /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-2", onSubmit: (r) => {
            r.preventDefault(), te();
          }, children: [
            /* @__PURE__ */ t(b, { htmlFor: "o-note", className: "cm:sr-only", children: e("Note") }),
            /* @__PURE__ */ t(m, { id: "o-note", placeholder: e("Add a note…"), value: $.data.message, onChange: (r) => $.setData("message", r.target.value) }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(C, { checked: $.data.customer, onCheckedChange: (r) => $.setData("customer", r === !0) }),
                " ",
                e("Send to the customer")
              ] }),
              /* @__PURE__ */ t(d, { size: "sm", type: "submit", disabled: $.processing || $.data.message.trim() === "", children: $.data.customer ? e("Send note") : e("Add note") })
            ] })
          ] }),
          /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: n.timeline.map((r) => /* @__PURE__ */ c("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: r.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
            /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: r.message }),
            /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
              _(r.created_at),
              " · ",
              r.actor ?? r.source_label,
              r.visibility === "customer" ? " · " + e("to the customer") : ""
            ] })
          ] }, r.id)) })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(P, { id: "customer", collapsible: !0, title: e("Customer"), summary: n.customer.name ?? n.customer.email ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("p", { className: "cm:font-medium", children: n.customer.href ? /* @__PURE__ */ t(V, { href: v(n.customer.href), className: "cm:hover:underline", children: n.customer.name ?? n.customer.email }) : n.customer.name ?? n.customer.email }),
          n.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${n.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: n.customer.email }),
          n.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${n.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: n.customer.phone }),
          n.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("No account yet: the order joins theirs when they sign in with this email") })
        ] }),
        /* @__PURE__ */ c(
          P,
          {
            id: "addresses",
            collapsible: !0,
            title: e("Addresses"),
            summary: n.pickup ? e("Pickup") : n.shipping_address?.city ?? void 0,
            actions: i.edit_addresses ? /* @__PURE__ */ t(d, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(V, { href: v(`${N}/addresses`), children: e("Edit") }) }) : void 0,
            contentClassName: "cm:grid cm:gap-3 cm:text-sm",
            children: [
              n.pickup && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Pickup") }),
                /* @__PURE__ */ c("p", { children: [
                  n.pickup.name,
                  /* @__PURE__ */ t("br", {}),
                  n.pickup.address
                ] }),
                n.pickup.ready_at && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Ready for pickup since :date", { date: _(n.pickup.ready_at) }) })
              ] }),
              n.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Shipping") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: n.shipping_address_text }),
                n.shipping_pin?.thumbnail && /* @__PURE__ */ t(Ze, { thumbnail: n.shipping_pin.thumbnail, label: e("Delivery pin") }),
                n.shipping_pin && /* @__PURE__ */ c("p", { className: "cm:mt-1", children: [
                  /* @__PURE__ */ t("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: n.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: e("Open in Google Maps") }),
                  n.shipping_pin.source && /* @__PURE__ */ t("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: n.shipping_pin.source === "gps" ? e("Pin from the customer's location") : n.shipping_pin.source === "geocoded" ? e("Pin from the address, confirmed by the customer") : e("Pin placed by the customer") })
                ] })
              ] }),
              n.billing_address_text && n.billing_address_text !== n.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Billing") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: n.billing_address_text })
              ] }),
              n.dropship && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Dropshipper") }),
                /* @__PURE__ */ c("p", { children: [
                  n.dropship.name,
                  " · ",
                  n.dropship.phone
                ] })
              ] }),
              !n.shipping_address_text && !n.billing_address_text && !n.pickup && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("No address.") })
            ]
          }
        ),
        (n.customer_note || n.fields && Object.keys(n.fields).length > 0) && /* @__PURE__ */ c(P, { id: "from-customer", collapsible: !0, title: e("From the customer"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          n.customer_note && /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: n.customer_note }),
          n.fields && Object.entries(n.fields).map(([r, f]) => /* @__PURE__ */ c("p", { children: [
            /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
              r.replace(/_/g, " "),
              ":"
            ] }),
            " ",
            String(f ?? "")
          ] }, r))
        ] }),
        /* @__PURE__ */ c(P, { id: "details", collapsible: !0, title: e("Details"), summary: n.payment_method_title ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          n.payment_method_title && /* @__PURE__ */ t("p", { children: e("Payment: :method", { method: n.payment_method_title }) }),
          n.expires_at && n.payment_status === "unpaid" && /* @__PURE__ */ t("p", { children: e("Pay before :date", { date: _(n.expires_at) }) }),
          n.paid_at && /* @__PURE__ */ t("p", { children: e("Paid :date", { date: _(n.paid_at) }) }),
          n.completed_at && /* @__PURE__ */ t("p", { children: e("Completed :date", { date: _(n.completed_at) }) }),
          n.cancelled_at && /* @__PURE__ */ c("p", { children: [
            e("Cancelled :date", { date: _(n.cancelled_at) }),
            n.cancel_reason ? ` — ${n.cancel_reason}` : ""
          ] }),
          n.quote_valid_until && /* @__PURE__ */ t("p", { children: e("Quote valid until :date", { date: _(n.quote_valid_until) }) }),
          n.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: n.documents.map((r) => /* @__PURE__ */ t(d, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noreferrer", children: [
            r.label,
            r.number ? ` ${r.number}` : ""
          ] }) }, r.type)) })
        ] }),
        n.loyalty && /* @__PURE__ */ t(P, { id: "loyalty", collapsible: !0, title: e("Loyalty points"), summary: Ge(n.loyalty), children: /* @__PURE__ */ t(He, { loyalty: n.loyalty, customerHref: n.customer.href }) })
      ] })
    ] }) }),
    /* @__PURE__ */ t(M, { open: L !== null, onOpenChange: (r) => !r && O(null), children: /* @__PURE__ */ c(q, { children: [
      /* @__PURE__ */ c(F, { children: [
        /* @__PURE__ */ t(h, { children: L?.to === "cancelled" ? e("Cancel this order?") : e("Put this order on hold?") }),
        /* @__PURE__ */ t(Q, { children: L?.to === "cancelled" ? e("Stock, flash sale quantities and voucher uses are given back.") : e("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(b, { htmlFor: "o-reason", children: e("Reason (on the timeline)") }),
        /* @__PURE__ */ t(x, { id: "o-reason", value: Z, onChange: (r) => o(r.target.value) })
      ] }),
      /* @__PURE__ */ c(R, { children: [
        /* @__PURE__ */ t(d, { variant: "outline", onClick: () => O(null), children: e("Back") }),
        /* @__PURE__ */ t(d, { onClick: () => L && le(L.to, Z), children: e("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(M, { open: g, onOpenChange: s, children: /* @__PURE__ */ c(q, { children: [
      /* @__PURE__ */ c(F, { children: [
        /* @__PURE__ */ t(h, { children: e("Mark as paid") }),
        /* @__PURE__ */ t(Q, { children: e("Record a payment you received outside the store (:amount).", { amount: n.totals.total }) })
      ] }),
      /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: (r) => {
        r.preventDefault(), W.post(v(`${N}/mark-paid`), { preserveScroll: !0, onSuccess: () => s(!1) });
      }, children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(b, { htmlFor: "p-ref", children: e("Reference") }),
          /* @__PURE__ */ t(x, { id: "p-ref", value: W.data.reference, onChange: (r) => W.setData("reference", r.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(b, { htmlFor: "p-date", children: e("Paid on") }),
          /* @__PURE__ */ t(x, { id: "p-date", type: "datetime-local", value: W.data.paid_at, onChange: (r) => W.setData("paid_at", r.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(b, { htmlFor: "p-acc", children: e("Into account") }),
          /* @__PURE__ */ t(x, { id: "p-acc", value: W.data.account, onChange: (r) => W.setData("account", r.target.value) })
        ] }),
        /* @__PURE__ */ t(R, { children: /* @__PURE__ */ t(d, { type: "submit", disabled: W.processing, children: e("Record payment") }) })
      ] })
    ] }) }),
    y && /* @__PURE__ */ t(Le, { order: n, couriers: a.couriers, onClose: () => S(!1) }),
    T && /* @__PURE__ */ t(Ae, { order: n, onClose: () => I(!1) }),
    xe
  ] });
}
function z({ label: a, value: n, muted: l, strong: i }) {
  const p = i ? "cm:text-base cm:font-semibold" : l ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ c(G, { children: [
    i && /* @__PURE__ */ t("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ t("dt", { className: `cm:min-w-0 ${p}`, children: a }),
    /* @__PURE__ */ t("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${p}`, children: n })
  ] });
}
function Ve({ item: a, withPhotos: n, shipped: l }) {
  const { Link: i } = H, p = Qe(a, l), d = p.priceSource, m = p.shipping && { tone: p.shipping.tone, label: p.shipping.state === "none" ? e("Not shipped") : e("Shipped :done/:total", { done: p.shipping.done, total: p.shipping.total }) }, b = a.twin_label !== null && a.twin_label === a.details.join(", "), C = d !== null || m !== null || a.refunded_quantity > 0;
  return /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": a.id, children: [
    n && /* @__PURE__ */ t("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: a.image && /* @__PURE__ */ t("img", { src: a.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          a.product_href ? /* @__PURE__ */ t(i, { href: v(a.product_href), className: "cm:hover:underline", children: a.name }) : /* @__PURE__ */ t("span", { children: a.name }),
          a.twin_label && !b && /* @__PURE__ */ t("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: a.twin_label })
        ] }),
        a.variant_title && /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: a.variant_title }),
        a.details.map((x) => /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: x }, x)),
        a.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", "aria-label": e("In this set"), children: a.components.map((x, M) => /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ c("span", { className: "cm:tabular-nums", children: [
            x.quantity,
            "×"
          ] }),
          /* @__PURE__ */ t("span", { className: "cm:min-w-0", children: x.piece })
        ] }, M)) }),
        a.sku && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", "data-line-sku": !0, children: e("SKU :sku", { sku: a.sku }) }),
        C && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:gap-1.5 cm:pt-1", "data-line-badges": !0, children: [
          d && /* @__PURE__ */ t("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:text-muted-foreground", "data-line-price-source": !0, children: d }),
          m && /* @__PURE__ */ t("span", { "data-line-shipping": !0, children: /* @__PURE__ */ t(A, { tone: m.tone, children: m.label }) }),
          a.refunded_quantity > 0 && /* @__PURE__ */ t("span", { "data-line-refunded": !0, children: /* @__PURE__ */ t(A, { tone: "error", children: e("Refunded :count", { count: a.refunded_quantity }) }) })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-x-3 cm:gap-y-1 cm:sm:flex-nowrap cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-0.5", children: [
        /* @__PURE__ */ c("p", { className: "cm:grid cm:gap-0.5 cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:justify-items-end", "data-line-price": !0, children: [
          /* @__PURE__ */ c("span", { className: "cm:flex cm:flex-wrap cm:gap-x-1 cm:sm:justify-end", children: [
            /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap", children: [
              a.quantity,
              " ×"
            ] }),
            a.regular_unit_price && /* @__PURE__ */ t("del", { className: "cm:whitespace-nowrap", "aria-label": e("Regular price"), children: a.regular_unit_price }),
            /* @__PURE__ */ t("span", { className: "cm:whitespace-nowrap", children: a.unit_price_formatted })
          ] }),
          a.saving && /* @__PURE__ */ t("span", { className: "cm:whitespace-nowrap cm:text-emerald-700 cm:dark:text-emerald-400", "data-line-saving": !0, children: e("Save :amount", { amount: a.saving }) })
        ] }),
        /* @__PURE__ */ t("p", { className: "cm:ml-auto cm:font-medium cm:tabular-nums cm:whitespace-nowrap cm:sm:pt-1", "data-line-amount": !0, children: a.subtotal })
      ] })
    ] })
  ] });
}
function Ze({ thumbnail: a, label: n }) {
  return /* @__PURE__ */ c("a", { href: a.url, target: "_blank", rel: "noopener noreferrer", "aria-label": n, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ t("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${a.offset_x}px)`, top: `calc(50% - ${a.offset_y}px)`, width: 768, height: 512 }, children: a.tiles.map((l) => /* @__PURE__ */ t("img", { src: l.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: l.left, top: l.top, width: 256, height: 256 } }, l.url)) }),
    /* @__PURE__ */ t("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ t("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    a.attribution && /* @__PURE__ */ t("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: a.attribution })
  ] });
}
export {
  et as default
};
