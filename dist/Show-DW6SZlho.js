import { R as j, i as H, c as t, d as G, j as c, t as e, M as fe, r as oe, b as g, F as Q, k as C, S as I, l as w, u as ke, a as we, n as Ce, g as Se, P as $e, C as De, A as M } from "./main-BvhVSF-m.js";
import { a as de, P as qe } from "./PaymentConfirmationDialog-B6H2fgEq.js";
import { S as Pe } from "./StoreTimeNote-Blq00Gme.js";
import { C as Me } from "./Choice-C6tMIeB3.js";
function ge(a) {
  return a.filter((n) => n.unfulfilled > 0);
}
function je(a) {
  return ge(a).reduce((n, m) => n + m.unfulfilled, 0);
}
function Re(a) {
  return a.components.map((n) => {
    const m = a.quantity > 0 ? n.quantity / a.quantity : n.quantity;
    return Number.isInteger(m) && m > 1 ? `${m} × ${n.piece}` : n.piece;
  }).join(", ");
}
function K(a) {
  const n = a.trim();
  return /^\d+$/.test(n) ? Number(n) : n === "" ? null : NaN;
}
function be(a, n) {
  const m = K(a);
  return m === null ? null : Number.isNaN(m) || m < 0 ? "whole" : m > n ? "max" : null;
}
function Fe(a, n) {
  return a ? { all: !0, items: [] } : { all: !1, items: n.map((m) => ({ order_item_id: m.order_item_id, quantity: K(m.quantity) ?? 0 })) };
}
function ae(a) {
  return Math.max(0, a.quantity - a.refunded_quantity);
}
function Be(a) {
  return a.filter((n) => ae(n) > 0);
}
function Le(a) {
  return a.reduce((n, m) => {
    const l = K(m.quantity);
    return n + (l === null || Number.isNaN(l) ? 0 : l);
  }, 0);
}
function ue(a, n, m) {
  const l = K(a), u = l === null || Number.isNaN(l) ? 0 : l;
  return String(Math.min(m, Math.max(0, u + n)));
}
function Te(a, n) {
  return a === null || a <= 0 ? "empty" : a > n ? "max" : null;
}
function Ie(a, n, m, l) {
  const u = l.map((p) => ({ order_item_id: p.order_item_id, quantity: K(p.quantity) ?? 0 })).filter((p) => !Number.isNaN(p.quantity) && p.quantity > 0);
  return { amount: a, reason: n.trim() === "" ? null : n.trim(), restock: m && u.length > 0, items: u };
}
function ze({ order: a, couriers: n, onClose: m }) {
  const { Dialog: l, DialogContent: u, DialogFooter: p, DialogHeader: i, DialogTitle: y, Button: b, Input: x, Label: $ } = G, [D] = j.useState(() => ge(a.items)), R = je(D), F = D.length > 1, h = j.useId(), V = () => D.map((s) => ({ order_item_id: s.id, quantity: String(s.unfulfilled) })), d = H.useForm({
    courier: n[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    cost: null,
    all: !0,
    rows: V()
  }), [B, Y] = j.useState(!1), N = d.errors, J = d.data.rows.map((s, v) => be(s.quantity, D[v]?.unfulfilled ?? 0)), z = !d.data.all && d.data.rows.every((s) => (K(s.quantity) ?? 0) === 0), S = (s) => {
    const v = J[s];
    return v === "whole" ? e("Enter a whole number.") : v === "max" ? e("Only :count left to ship.", { count: D[s].unfulfilled }) : N[`items.${s}.quantity`] ?? null;
  }, Z = (s) => {
    Y(!1), d.clearErrors(), d.setData({ ...d.data, all: s, rows: V() });
  }, _ = (s) => {
    s.preventDefault(), Y(!0), !(!d.data.all && (z || J.some((v) => v !== null))) && (d.transform((v) => {
      const { rows: k, all: q, ...T } = v;
      return { ...T, ...Fe(q, k) };
    }), d.post(g(`commerce/orders/${a.id}/shipments`), { preserveScroll: !0, onSuccess: m }));
  }, L = (s) => `${s.name}${s.variant_title ? ` · ${s.variant_title}` : ""}`, A = (s) => /* @__PURE__ */ c(Q, { children: [
    s.twin_label && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: s.twin_label }),
    s.components.length > 0 && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: Re(s) })
  ] }), o = D.length === 1 ? D[0] : null;
  return /* @__PURE__ */ t(l, { open: !0, onOpenChange: (s) => !s && m(), children: /* @__PURE__ */ c(u, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ t(i, { children: /* @__PURE__ */ t(y, { children: e("Add a shipment") }) }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: _, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-courier", children: e("Courier") }),
        /* @__PURE__ */ t(
          Me,
          {
            id: "s-courier",
            value: d.data.courier,
            onChange: (s) => d.setData("courier", s),
            options: [...n.map((s) => [s.key, s.name]), ["", e("Other…")]]
          }
        )
      ] }),
      d.data.courier === "" && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-name", children: e("Courier name") }),
        /* @__PURE__ */ t(x, { id: "s-name", value: d.data.courier_name, onChange: (s) => d.setData("courier_name", s.target.value) }),
        N.courier_name && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: N.courier_name })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-service", children: e("Service") }),
        /* @__PURE__ */ t(x, { id: "s-service", placeholder: e("REG, YES…"), value: d.data.service, onChange: (s) => d.setData("service", s.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-tracking", children: e("Tracking number") }),
        /* @__PURE__ */ t(x, { id: "s-tracking", value: d.data.tracking_number, onChange: (s) => d.setData("tracking_number", s.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-cost", children: e("Shipping cost (optional)") }),
        /* @__PURE__ */ t(fe, { id: "s-cost", value: d.data.cost, onChange: (s) => d.setData("cost", s), invalid: !!N.cost }),
        N.cost ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: N.cost }) : /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("What the courier charged for this parcel, for your records.") })
      ] }),
      /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${h}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ t("span", { id: `${h}-label`, className: "cm:text-sm cm:font-medium", children: e("In this parcel") }),
          F && /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-expanded": !d.data.all,
              "aria-controls": h,
              onClick: () => Z(!d.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                d.data.all ? e("Ship only some items") : e("Ship all remaining items"),
                /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        d.data.all && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "M20 6 9 17l-5-5" }) }),
          o ? /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
            L(o),
            " × ",
            o.unfulfilled,
            A(o)
          ] }) : /* @__PURE__ */ t("span", { children: e("Ship all remaining items (:count)", { count: R }) })
        ] }),
        /* @__PURE__ */ t("ul", { id: h, hidden: d.data.all, className: "cm:grid cm:gap-3", children: D.map((s, v) => {
          const k = d.data.all ? null : S(v), q = `${h}-q${s.id}`;
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ c("label", { htmlFor: q, children: [
                L(s),
                " ",
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("(:count left)", { count: s.unfulfilled }) })
              ] }),
              A(s),
              k && /* @__PURE__ */ t("p", { id: `${q}-error`, className: "cm:text-xs cm:text-destructive", children: k })
            ] }),
            /* @__PURE__ */ t(
              x,
              {
                id: q,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: s.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: d.data.rows[v].quantity,
                "aria-invalid": k ? !0 : void 0,
                "aria-describedby": k ? `${q}-error` : void 0,
                onChange: (T) => d.setData("rows", d.data.rows.map((O, te) => te === v ? { ...O, quantity: T.target.value } : O))
              }
            )
          ] }, s.id);
        }) }),
        B && z && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: e("Choose what is in this parcel.") }),
        N.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: N.items })
      ] }),
      /* @__PURE__ */ c(p, { children: [
        /* @__PURE__ */ t(b, { type: "button", variant: "outline", onClick: m, children: e("Cancel") }),
        /* @__PURE__ */ t(b, { type: "submit", disabled: d.processing, children: e("Save shipment") })
      ] })
    ] })
  ] }) });
}
function Ae({ id: a, value: n, max: m, invalid: l, describedBy: u, label: p, onChange: i }) {
  const y = K(n), b = "cm:flex cm:w-8 cm:sm:w-9 cm:shrink-0 cm:items-center cm:justify-center cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-inset cm:focus-visible:ring-ring cm:disabled:pointer-events-none cm:disabled:opacity-40";
  return /* @__PURE__ */ c("div", { className: `cm:flex cm:h-9 cm:w-24 cm:sm:w-[7.25rem] cm:shrink-0 cm:items-stretch cm:overflow-hidden cm:rounded-md cm:border cm:bg-background ${l ? "cm:border-destructive" : "cm:border-input"}`, children: [
    /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        className: b,
        "aria-label": e("Remove one: :item", { item: p }),
        "aria-controls": a,
        disabled: y === null || Number.isNaN(y) || y <= 0,
        onClick: () => i(ue(n, -1, m)),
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
        "aria-invalid": l || void 0,
        "aria-describedby": u,
        className: "cm:w-0 cm:min-w-0 cm:flex-1 cm:border-x cm:border-input cm:bg-transparent cm:text-center cm:text-sm cm:tabular-nums cm:outline-none cm:focus-visible:bg-muted/50",
        onFocus: (x) => x.target.select(),
        onChange: (x) => i(x.target.value)
      }
    ),
    /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        className: b,
        "aria-label": e("Add one: :item", { item: p }),
        "aria-controls": a,
        disabled: y !== null && !Number.isNaN(y) && y >= m,
        onClick: () => i(ue(n, 1, m)),
        children: /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", children: /* @__PURE__ */ t("path", { d: "M12 5v14M5 12h14" }) })
      }
    )
  ] });
}
function Ee({ order: a, onClose: n }) {
  const { Dialog: m, DialogContent: l, DialogFooter: u, DialogHeader: p, DialogTitle: i, DialogDescription: y, Button: b, Label: x, Checkbox: $, Textarea: D } = G, [R] = j.useState(() => Be(a.items)), F = a.totals.refundable, h = H.useForm({
    amount: F,
    reason: "",
    restock: !1,
    rows: R.map((o) => ({ order_item_id: o.id, quantity: "0" }))
  }), [V, d] = j.useState(!1), B = h.errors, Y = j.useId(), N = Le(h.data.rows), J = R.some((o) => o.image), z = h.data.rows.map((o, s) => be(o.quantity, ae(R[s]))), S = Te(h.data.amount, F), Z = (V && S === "empty" ? e("Enter the amount you returned.") : null) ?? (S === "max" ? e("At most :amount can be refunded.", { amount: oe(F) }) : null) ?? B.amount ?? null, _ = (o) => {
    const s = z[o];
    return s === "whole" ? e("Enter a whole number.") : s === "max" ? e("Only :count can be returned.", { count: ae(R[o]) }) : B[`items.${o}.quantity`] ?? null;
  }, L = (o, s) => h.setData("rows", h.data.rows.map((v, k) => k === o ? { ...v, quantity: s } : v)), A = (o) => {
    o.preventDefault(), d(!0), !(S !== null || z.some((s) => s !== null)) && (h.transform((s) => Ie(s.amount, s.reason, s.restock, s.rows)), h.post(g(`commerce/orders/${a.id}/refunds`), { preserveScroll: !0, onSuccess: n }));
  };
  return /* @__PURE__ */ t(m, { open: !0, onOpenChange: (o) => !o && n(), children: /* @__PURE__ */ c(l, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ c(p, { children: [
      /* @__PURE__ */ t(i, { children: e("Refund") }),
      /* @__PURE__ */ t(y, { children: e("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-5", onSubmit: A, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(x, { htmlFor: "r-amount", children: e("Amount") }),
        /* @__PURE__ */ t(fe, { id: "r-amount", symbol: !0, value: h.data.amount, onChange: (o) => h.setData("amount", o), invalid: !!Z, describedBy: "r-amount-hint" }),
        Z ? /* @__PURE__ */ t("p", { id: "r-amount-hint", className: "cm:text-sm cm:text-destructive", children: Z }) : /* @__PURE__ */ c("p", { id: "r-amount-hint", className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:text-xs cm:text-muted-foreground", children: [
          /* @__PURE__ */ t("span", { children: e("Up to :amount can be refunded.", { amount: oe(F) }) }),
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
          /* @__PURE__ */ t("span", { className: "cm:shrink-0 cm:text-xs cm:font-normal cm:text-muted-foreground cm:tabular-nums", "aria-live": "polite", children: N > 0 ? e(":count selected", { count: N }) : e("None selected") })
        ] }),
        /* @__PURE__ */ t("ul", { className: "cm:max-h-[min(22rem,45dvh)] cm:divide-y cm:divide-border cm:overflow-y-auto cm:overscroll-contain cm:rounded-md cm:border cm:border-border", children: R.map((o, s) => {
          const v = ae(o), k = `${Y}-q${o.id}`, q = _(s), T = [
            o.twin_label,
            e(":count can be returned", { count: v }),
            o.refunded_quantity > 0 ? e(":count already refunded", { count: o.refunded_quantity }) : null
          ].filter((O) => !!O);
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:gap-2.5 cm:px-2.5 cm:py-2.5 cm:sm:gap-3 cm:sm:px-3", children: [
            J && /* @__PURE__ */ t("span", { className: "cm:size-10 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:border-border cm:bg-muted", children: o.image && /* @__PURE__ */ t("img", { src: o.image, alt: "", width: 40, height: 40, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
            /* @__PURE__ */ c("div", { className: "cm:min-w-0 cm:flex-1", children: [
              /* @__PURE__ */ t("label", { htmlFor: k, className: "cm:line-clamp-2 cm:text-sm cm:font-medium cm:leading-snug cm:[overflow-wrap:anywhere] cm:sm:line-clamp-1", title: o.name, children: o.name }),
              o.variant_title && /* @__PURE__ */ t("p", { className: "cm:line-clamp-2 cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:sm:line-clamp-1", title: o.variant_title, children: o.variant_title }),
              q ? /* @__PURE__ */ t("p", { id: `${k}-error`, className: "cm:text-xs cm:leading-snug cm:text-destructive", children: q }) : /* @__PURE__ */ t("p", { className: "cm:truncate cm:text-xs cm:leading-snug cm:text-muted-foreground", children: T.join(" · ") })
            ] }),
            /* @__PURE__ */ t(
              Ae,
              {
                id: k,
                value: h.data.rows[s].quantity,
                max: v,
                invalid: !!q,
                describedBy: q ? `${k}-error` : void 0,
                label: o.variant_title ? `${o.name}, ${o.variant_title}` : o.name,
                onChange: (O) => L(s, O)
              }
            )
          ] }, o.id);
        }) }),
        B.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: B.items }),
        /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:pt-1", children: [
          /* @__PURE__ */ t(
            $,
            {
              id: "r-restock",
              checked: h.data.restock && N > 0,
              disabled: N === 0,
              "aria-describedby": "r-restock-hint",
              onCheckedChange: (o) => h.setData("restock", o === !0),
              className: "cm:mt-0.5"
            }
          ),
          /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ t(x, { htmlFor: "r-restock", className: N === 0 ? "cm:text-muted-foreground" : void 0, children: e("Put the returned items back in stock") }),
            /* @__PURE__ */ t("p", { id: "r-restock-hint", className: "cm:text-xs cm:text-muted-foreground", children: N === 0 ? e("Choose the items that came back first.") : e("Adds the returned units back to the product stock.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ t(x, { htmlFor: "r-reason", children: e("Reason (optional)") }),
        /* @__PURE__ */ t(
          D,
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
      /* @__PURE__ */ c(u, { children: [
        /* @__PURE__ */ t(b, { type: "button", variant: "outline", onClick: n, children: e("Cancel") }),
        /* @__PURE__ */ t(b, { type: "submit", disabled: h.processing, children: e("Record refund") })
      ] })
    ] })
  ] }) });
}
const Oe = (a) => a !== "" && !Number.isNaN(Date.parse(a)) ? w(a) : a, We = (a) => ({ delivered: "ok", returned: "warning" })[a] ?? "neutral";
function U({ label: a, children: n, wide: m }) {
  return /* @__PURE__ */ c("div", { className: `cm:grid cm:min-w-0 cm:gap-0.5${m ? " cm:sm:col-span-2" : ""}`, children: [
    /* @__PURE__ */ t("dt", { className: "cm:text-xs cm:text-muted-foreground", children: a }),
    /* @__PURE__ */ t("dd", { className: "cm:min-w-0 cm:[overflow-wrap:anywhere]", children: n })
  ] });
}
function Ue({ text: a }) {
  const { Button: n } = G, [m, l] = j.useState(!1);
  return /* @__PURE__ */ t(n, { type: "button", size: "sm", variant: "ghost", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: async () => {
    try {
      await navigator.clipboard.writeText(a), l(!0), window.setTimeout(() => l(!1), 1500);
    } catch {
    }
  }, children: m ? e("Copied") : e("Copy") });
}
function pe({ order: a, canManage: n, canAdd: m, onAdd: l }) {
  const { Button: u } = G, { router: p } = H, i = a.shipping_progress, y = a.shipments.length;
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-shipments": !0, children: [
    /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
        i && /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
          e(":shipped of :total items shipped", { shipped: C(i.shipped), total: C(i.total) }),
          i.left > 0 && i.shipped > 0 ? ` · ${e(":count left to ship", { count: C(i.left) })}` : ""
        ] }),
        a.shipping_method?.label && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Customer chose: :method", { method: [a.shipping_method.label, a.shipping_method.eta].filter(Boolean).join(" · ") }) })
      ] }),
      m && i !== null && i.left > 0 && /* @__PURE__ */ t(u, { size: "sm", variant: "outline", onClick: l, children: e("Add shipment") })
    ] }),
    y === 0 && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Nothing shipped yet.") }),
    a.shipments.map((b) => /* @__PURE__ */ t(
      He,
      {
        shipment: b,
        total: y,
        canManage: n,
        onDelivered: () => p.post(g(`commerce/orders/${a.id}/shipments/${b.id}/delivered`), {}, { preserveScroll: !0 })
      },
      b.id
    ))
  ] });
}
function He({ shipment: a, total: n, canManage: m, onDelivered: l }) {
  const { Button: u } = G, p = !["delivered", "cancelled", "returned"].includes(a.status);
  return /* @__PURE__ */ c("article", { className: `cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3${a.status === "cancelled" ? " cm:opacity-60" : ""}`, "data-shipment": a.id, "aria-label": e("Parcel :number", { number: a.position }), children: [
    /* @__PURE__ */ c("header", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
        n > 1 ? e("Parcel :number of :total", { number: a.position, total: n }) : e("Parcel"),
        /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
          " · ",
          e(":count items", { count: C(a.units) })
        ] })
      ] }),
      /* @__PURE__ */ t(I, { tone: We(a.status), children: a.status_label })
    ] }),
    /* @__PURE__ */ c("dl", { className: "cm:grid cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ t(U, { label: a.pickup ? e("Handed over at") : e("Courier"), children: [a.courier, a.service].filter(Boolean).join(" · ") || "—" }),
      !a.pickup && /* @__PURE__ */ t(U, { label: e("Tracking number"), children: a.tracking_number ? /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:flex-wrap cm:items-center cm:gap-1", children: [
        a.tracking_url ? /* @__PURE__ */ t("a", { href: a.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:font-medium cm:tabular-nums cm:underline cm:underline-offset-4", children: a.tracking_number }) : /* @__PURE__ */ t("span", { className: "cm:font-medium cm:tabular-nums", children: a.tracking_number }),
        /* @__PURE__ */ t(Ue, { text: a.tracking_number })
      ] }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("None yet") }) }),
      /* @__PURE__ */ t(U, { label: e("Shipped"), children: a.shipped_at ? w(a.shipped_at) : "—" }),
      /* @__PURE__ */ t(U, { label: e("Delivered"), children: a.delivered_at ? w(a.delivered_at) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Not yet") }) }),
      a.tracking_status && /* @__PURE__ */ c(U, { label: e("Carrier update"), wide: !0, children: [
        a.tracking_status,
        a.tracking_checked_at && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
          " · ",
          e("checked :date", { date: w(a.tracking_checked_at) })
        ] })
      ] }),
      a.cost_formatted && /* @__PURE__ */ t(U, { label: e("Shipping cost"), children: a.cost_formatted }),
      a.recipient && /* @__PURE__ */ t(U, { label: e("Recipient"), children: [a.recipient.name, a.recipient.phone].filter(Boolean).join(" · ") || "—" }),
      a.address && /* @__PURE__ */ t(U, { label: e("Address"), wide: !0, children: /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: a.address }) })
    ] }),
    a.items.length > 0 && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:border-t cm:border-dashed cm:pt-2", children: [
      /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:text-muted-foreground", children: e("In this parcel") }),
      /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-1", children: a.items.map((i) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-baseline cm:gap-2", children: [
        /* @__PURE__ */ c("span", { className: "cm:w-10 cm:shrink-0 cm:text-right cm:tabular-nums", children: [
          i.quantity,
          " ×"
        ] }),
        /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
          i.name,
          i.variant && /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
            " · ",
            i.variant
          ] }),
          (i.sku || i.ordered !== null) && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: [i.sku ? e("SKU :sku", { sku: i.sku }) : null, i.ordered !== null && i.ordered !== i.quantity ? e(":count of :total ordered", { count: i.quantity, total: i.ordered }) : null].filter(Boolean).join(" · ") })
        ] })
      ] }, i.order_item_id)) })
    ] }),
    a.tracking_history.length > 0 && /* @__PURE__ */ c("details", { className: "cm:text-xs", children: [
      /* @__PURE__ */ t("summary", { className: "cm:cursor-pointer cm:text-muted-foreground", children: e("Tracking history (:count)", { count: a.tracking_history.length }) }),
      /* @__PURE__ */ t("ol", { className: "cm:mt-2 cm:grid cm:gap-1 cm:border-l-2 cm:pl-3", children: a.tracking_history.map((i, y) => /* @__PURE__ */ c("li", { children: [
        /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: Oe(i.at) }),
        " · ",
        i.status,
        i.location ? ` · ${i.location}` : ""
      ] }, y)) })
    ] }),
    m && p && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(u, { size: "sm", variant: "outline", onClick: l, children: e("Mark as delivered") }) })
  ] });
}
function Ge({ loyalty: a, customerHref: n }) {
  const { Link: m } = H, l = [];
  return a.state === "earned" && l.push([e("Earned"), /* @__PURE__ */ c(Q, { children: [
    e(":count points", { count: C(a.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      a.earn_value,
      ")"
    ] })
  ] })]), a.state === "pending" && l.push([e("Earns on completion"), /* @__PURE__ */ c(Q, { children: [
    e(":count points", { count: C(a.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      a.earn_value,
      ")"
    ] })
  ] })]), a.bonus > 0 && l.push([e("First order bonus"), e(":count points", { count: C(a.bonus) })]), a.used > 0 && l.push([e("Paid with points"), /* @__PURE__ */ c(Q, { children: [
    e(":count points", { count: C(a.used) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      a.used_value,
      ")"
    ] })
  ] })]), a.returned > 0 && l.push([e("Given back"), e(":count points", { count: C(a.returned) })]), a.revoked > 0 && l.push([e("Taken back after refunds"), e(":count points", { count: C(a.revoked) })]), /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-loyalty": a.state, children: [
    l.length > 0 && /* @__PURE__ */ t("dl", { className: "cm:grid cm:gap-2", children: l.map(([u, p]) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ t("dt", { className: "cm:text-xs cm:text-muted-foreground", children: u }),
      /* @__PURE__ */ t("dd", { className: "cm:font-medium cm:tabular-nums", children: p })
    ] }, u)) }),
    a.state === "pending" && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Credited to the customer when the order is completed.") }),
    a.guest && a.state === "none" && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Guest orders don't earn points.") }),
    a.balance !== null && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:pt-2", children: [
      /* @__PURE__ */ t("span", { children: e("Customer balance: :count points", { count: C(a.balance) }) }),
      n && /* @__PURE__ */ t(m, { href: g(n), className: "cm:text-xs cm:underline cm:underline-offset-4", children: e("View customer") })
    ] })
  ] });
}
function Qe(a) {
  if (a.state === "earned") return e(":count points earned", { count: C(a.earn) });
  if (a.state === "pending") return e(":count points on completion", { count: C(a.earn) });
  if (a.used > 0) return e(":count points used", { count: C(a.used) });
}
const he = (a, n) => a.trim().toLocaleLowerCase() === n.trim().toLocaleLowerCase();
function Ve(a) {
  const n = [{ kind: "status", label: a.status_label }];
  return a.type !== "order" || (he(a.payment_label, a.status_label) || n.push({ kind: "payment", label: a.payment_label }), a.fulfillment_status !== "not_required" && !n.some((m) => he(m.label, a.fulfillment_label)) && n.push({ kind: "fulfillment", label: a.fulfillment_label })), n;
}
function Ze(a, n) {
  const m = a.price_source.label, l = a.price_source.type !== "base" && m && m !== a.twin_label ? m : null;
  let u = null;
  if (a.requires_shipping && n) {
    const p = Math.min(a.fulfilled_quantity, a.quantity), i = p >= a.quantity ? "all" : p > 0 ? "some" : "none";
    u = { state: i, tone: { all: "ok", some: "warning", none: "neutral" }[i], done: p, total: a.quantity };
  }
  return { priceSource: l, shipping: u, refunded: a.refunded_quantity };
}
function nt(a) {
  const { order: n, transitions: m, can: l, panels: u } = a, p = (r) => a.tones[r] ?? "neutral", {
    Button: i,
    Textarea: y,
    Label: b,
    Checkbox: x,
    Input: $,
    Dialog: D,
    DialogContent: R,
    DialogFooter: F,
    DialogHeader: h,
    DialogTitle: V,
    DialogDescription: d,
    DropdownMenu: B,
    DropdownMenuTrigger: Y,
    DropdownMenuContent: N,
    DropdownMenuItem: J
  } = G, { Link: z, router: S } = H, Z = G.useUnsavedChanges;
  ke(), we([{ label: e("Shop"), href: g("commerce") }, { label: e("Orders"), href: g("commerce/orders") }, { label: n.number }]);
  const _ = `commerce/orders/${n.id}`, [L, A] = j.useState(null), [o, s] = j.useState(""), [v, k] = j.useState(!1), [q, T] = j.useState(!1), [O, te] = j.useState(!1), P = H.useForm({ message: "", customer: !1 }), ce = () => {
    P.processing || P.data.message.trim() === "" || P.post(g(`${_}/notes`), { preserveScroll: !0, onSuccess: () => P.reset() });
  };
  Z(P.data.message.trim() !== "", P.data.customer ? void 0 : ce);
  const W = H.useForm({ reference: "", paid_at: "", account: "" }), xe = Ce.orderPanels(), [ne, ve] = Se(), se = n.type === "quote", ie = m.filter((r) => r.permission && r.allowed), le = n.items.reduce((r, f) => r + f.quantity, 0), ye = n.items.some((r) => r.image), X = [n.customer.name, n.customer.email && n.customer.name ? `(${n.customer.email})` : n.customer.email].filter(Boolean).join(" ") || e("the customer"), ee = (r, f, _e = !1) => ne({ title: e("Are you sure?"), description: r, confirmLabel: f, destructive: _e }), re = (r, f = {}) => S.post(g(`${_}/${r}`), f, { preserveScroll: !0 }), Ne = async (r, f) => {
    f === "resend" && !await ee(e("Email :customer the links to their downloads again?", { customer: X }), e("Resend")) || f === "revoke" && !await ee(e(`Take ":file" away from :customer? They can't download it anymore, until you choose "Reset count".`, { file: r.name, customer: X }), e("Revoke"), !0) || re(`downloads/${r.id}`, { action: f });
  }, me = (r, f) => S.post(g(`${_}/transition`), { to: r, reason: f ?? null }, { preserveScroll: !0, onFinish: () => A(null) });
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ c(
      $e,
      {
        title: n.type === "quote" ? e("Quote :number", { number: n.number }) : e("Order :number", { number: n.number }),
        description: /* @__PURE__ */ c(Q, { children: [
          e("Placed :date", { date: w(n.placed_at) }),
          " · ",
          n.channel_label ?? n.channel
        ] }),
        back: { href: g("commerce/orders"), label: e("Back to orders") },
        actions: /* @__PURE__ */ c(Q, { children: [
          ie.length > 0 && /* @__PURE__ */ c(B, { children: [
            /* @__PURE__ */ t(Y, { asChild: !0, children: /* @__PURE__ */ t(i, { type: "button", variant: "outline", children: e("Change status") }) }),
            /* @__PURE__ */ t(N, { align: "end", children: ie.map((r) => /* @__PURE__ */ t(J, { variant: r.to === "cancelled" ? "destructive" : "default", onSelect: async () => {
              r.to === "cancelled" || r.to === "on_hold" ? (s(""), A(r)) : (r.to !== "completed" || await ee(e("Mark order :number as completed? :customer gets an email about it, unless that email is switched off.", { number: n.number, customer: X }), e("Mark as completed"))) && me(r.to);
            }, children: r.to === "cancelled" ? e("Cancel order…") : r.to === "on_hold" ? e("Put on hold…") : e("Mark as :status", { status: r.label.toLowerCase() }) }, r.to)) })
          ] }),
          l.mark_paid && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => k(!0), children: e("Mark as paid") }),
          l.pickup_ready && /* @__PURE__ */ t(i, { variant: "outline", onClick: async () => {
            await ee(e("Mark order :number as ready for pickup? :customer gets an email about it, unless that email is switched off.", { number: n.number, customer: X }), e("Mark as ready for pickup")) && re("pickup-ready");
          }, children: e("Mark as ready for pickup") }),
          l.picked_up && /* @__PURE__ */ t(i, { variant: "outline", onClick: async () => {
            await ne({ title: e("Mark everything left as picked up by the customer?"), confirmLabel: e("Mark as picked up") }) && S.post(g(`${_}/picked-up`), {}, { preserveScroll: !0 });
          }, children: e("Mark as picked up") }),
          l.add_shipment && !n.pickup && n.items.some((r) => r.unfulfilled > 0) && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => T(!0), children: e("Add shipment") })
        ] }),
        primary: l.respond_quote ? /* @__PURE__ */ t(i, { asChild: !0, children: /* @__PURE__ */ t(z, { href: g(`${_}/quote`), children: n.status === "quoted" ? e("Edit quote") : e("Send a quote") }) }) : void 0,
        menu: [
          { label: e("Preview as customer"), href: n.storefront_url, external: !0 },
          ...l.edit_items ? [{ label: e("Edit items"), href: g(`${_}/edit`) }] : [],
          ...l.refund ? [{ label: e("Refund…"), onSelect: () => te(!0) }] : [],
          ...l.send_link ? [{ label: e("Send payment link"), onSelect: async () => {
            await ee(e("Email :customer the link to pay for order :number?", { customer: X, number: n.number }), e("Send payment link")) && re("payment-link");
          } }] : [],
          ...l.delete && !n.trashed ? [{ label: e("Move to trash"), destructive: !0, group: e("Delete"), onSelect: async () => {
            await ne({ title: se ? e("Move this quote to the trash?") : e("Move this order to the trash?"), description: e("You can restore it from the trash."), confirmLabel: e("Move to trash"), destructive: !0 }) && S.delete(g(_));
          } }] : [],
          ...l.delete && n.trashed ? [{ label: e("Restore"), group: e("Delete"), onSelect: () => S.post(g(`${_}/restore`)) }] : [],
          ...l.force_delete ? [{ label: e("Permanently delete"), destructive: !0, group: e("Delete"), onSelect: async () => {
            await ne({ title: se ? e("Permanently delete quote :number?", { number: n.number }) : e("Permanently delete order :number?", { number: n.number }), description: e("This can't be undone."), confirmLabel: e("Permanently delete"), destructive: !0 }) && S.delete(g(`${_}/force`));
          } }] : []
        ],
        children: [
          /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            n.trashed && /* @__PURE__ */ t(I, { tone: "error", children: e("In the trash") }),
            Ve(n).map((r) => {
              const f = { status: e("Status"), payment: e("Payment"), fulfillment: e("Shipping") }[r.kind];
              return /* @__PURE__ */ c("span", { title: `${f}: ${r.label}`, "data-badge": r.kind, className: "cm:inline-flex", children: [
                /* @__PURE__ */ c("span", { className: "cm:sr-only", children: [
                  f,
                  ": "
                ] }),
                /* @__PURE__ */ t(I, { tone: n.tones[r.kind], children: r.label })
              ] }, r.kind);
            })
          ] }),
          /* @__PURE__ */ t(Pe, { className: "cm:mt-1.5" })
        ]
      }
    ),
    /* @__PURE__ */ t(De, { page: "orders", initial: a.collapsed, children: /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(M, { id: "items", collapsible: !0, title: e("Items"), summary: `${le === 1 ? e("1 item") : e(":count items", { count: C(le) })} · ${n.totals.total}`, contentClassName: "cm:grid cm:grid-cols-[minmax(0,1fr)] cm:gap-5", children: [
          /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: n.items.map((r) => /* @__PURE__ */ t(Ke, { item: r, withPhotos: ye, shipped: n.fulfillment_status !== "not_required" }, r.id)) }),
          /* @__PURE__ */ c("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ t(E, { label: e("Subtotal"), value: n.totals.subtotal }),
            n.adjustments.filter((r) => r.kind !== "tax").map((r, f) => /* @__PURE__ */ t(E, { label: `${r.label}${r.code ? ` (${r.code})` : ""}`, value: r.amount, muted: !0 }, f)),
            n.totals.shipping !== null && /* @__PURE__ */ t(E, { label: `${e("Shipping")}${n.shipping_method?.label ? ` · ${n.shipping_method.label}` : ""}`, value: n.totals.shipping }),
            n.adjustments.filter((r) => r.kind === "tax").map((r, f) => /* @__PURE__ */ t(E, { label: `${r.label}${r.included ? " " + e("(included)") : ""}`, value: r.amount, muted: !0 }, `t${f}`)),
            /* @__PURE__ */ t(E, { label: e("Total"), value: n.totals.total, strong: !0 }),
            n.type === "order" && /* @__PURE__ */ t(E, { label: e("Paid"), value: n.totals.paid, muted: !0 }),
            n.totals.refunded && /* @__PURE__ */ t(E, { label: e("Refunded"), value: `−${n.totals.refunded}`, muted: !0 }),
            n.totals.deposit && /* @__PURE__ */ t(E, { label: e("Deposit asked"), value: n.totals.deposit, muted: !0 }),
            n.totals.balance && /* @__PURE__ */ t(E, { label: n.totals.balance_due_at ? e("Balance, due :date", { date: w(n.totals.balance_due_at) }) : e("Balance"), value: n.totals.balance })
          ] })
        ] }),
        (n.payments.length > 0 || n.confirmations.length > 0) && /* @__PURE__ */ c(M, { id: "payments", collapsible: !0, title: e("Payments"), summary: n.payment_label, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          n.payments.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ c("div", { children: [
              /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
                r.method,
                " · ",
                r.amount
              ] }),
              /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                r.reference && /* @__PURE__ */ c(Q, { children: [
                  e("Ref :reference", { reference: r.reference }),
                  " · "
                ] }),
                r.paid_at ? e("Paid :date", { date: w(r.paid_at) }) : r.expires_at ? e("Due :date", { date: w(r.expires_at) }) : "",
                r.refunded && " · " + e("refunded :amount", { amount: r.refunded })
              ] })
            ] }),
            /* @__PURE__ */ t(I, { tone: p(r.status), children: r.status_label })
          ] }, r.id)),
          n.confirmations.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-dashed cm:p-3", "data-confirmation": r.id, children: [
            /* @__PURE__ */ c("span", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3", children: [
              r.proof_url && !r.proof_is_pdf && /* @__PURE__ */ t(de, { url: r.proof_url, pdf: !1, compact: !0, alt: e("Transfer proof for :number", { number: n.number }) }),
              /* @__PURE__ */ c("span", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
                /* @__PURE__ */ c("span", { children: [
                  e("Confirmation from :sender", { sender: r.sender_name + (r.sender_bank ? ` (${r.sender_bank})` : "") }),
                  " · ",
                  r.amount
                ] }),
                r.proof_url && r.proof_is_pdf && /* @__PURE__ */ t(de, { url: r.proof_url, pdf: !0, alt: e("Transfer proof for :number", { number: n.number }) }),
                !r.proof_url && /* @__PURE__ */ t("span", { className: "cm:text-xs cm:text-muted-foreground", children: e("No proof attached.") })
              ] })
            ] }),
            /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(I, { tone: r.status === "approved" ? "ok" : r.status === "rejected" ? "neutral" : "warning", children: r.status_label }),
              r.review && /* @__PURE__ */ t(qe, { confirmation: r.review })
            ] })
          ] }, r.id))
        ] }),
        n.shipping_progress !== null && !n.pickup && n.type === "order" && (n.shipments.length > 0 || l.add_shipment) && /* @__PURE__ */ t(M, { id: "shipments", collapsible: !0, title: e("Shipments"), summary: `${n.shipments.length === 1 ? e("1 shipment") : e(":count shipments", { count: C(n.shipments.length) })} · ${n.fulfillment_label}`, children: /* @__PURE__ */ t(pe, { order: n, canManage: l.shipments, canAdd: l.add_shipment, onAdd: () => T(!0) }) }),
        n.pickup && n.shipments.length > 0 && /* @__PURE__ */ t(M, { id: "shipments", collapsible: !0, title: e("Pickups"), summary: n.fulfillment_label, children: /* @__PURE__ */ t(pe, { order: n, canManage: !1, canAdd: !1, onAdd: () => T(!0) }) }),
        n.downloads.length > 0 && /* @__PURE__ */ t(M, { id: "downloads", collapsible: !0, title: e("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.downloads.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ c("span", { children: [
            /* @__PURE__ */ t("span", { className: "cm:font-medium", children: r.name }),
            " · ",
            e(":count downloaded", { count: r.count }),
            r.remaining !== null ? " · " + e(":count left", { count: r.remaining }) : "",
            r.expires_at ? " · " + e("until :date", { date: w(r.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ t(I, { tone: r.state === "active" ? "ok" : "neutral", children: r.state_label }),
            l.edit && ["resend", "extend", "reset", "revoke"].map((f) => /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => Ne(r, f), children: { resend: e("Resend"), extend: e("+7 days"), reset: e("Reset count"), revoke: e("Revoke") }[f] }, f))
          ] })
        ] }, r.id)) }),
        n.refunds.length > 0 && /* @__PURE__ */ t(M, { id: "refunds", collapsible: !0, title: e("Refunds"), summary: n.totals.refunded ?? void 0, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.refunds.map((r) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ c("span", { children: [
              r.amount,
              " · ",
              w(r.created_at),
              r.reason ? ` · ${r.reason}` : "",
              r.restock ? " · " + e("restocked") : ""
            ] }),
            r.status === "pending" && /* @__PURE__ */ t(I, { tone: "warning", children: r.stale ? e("Not confirmed") : e("Waiting for the provider") }),
            r.status === "failed" && /* @__PURE__ */ t(I, { tone: "error", children: e("Not made") })
          ] }),
          r.status === "pending" && r.stale && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ t("p", { children: e("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            l.refund && /* @__PURE__ */ c("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => S.post(g(`${_}/refunds/${r.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: e("It went through") }),
              /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => S.post(g(`${_}/refunds/${r.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: e("It didn't") })
            ] })
          ] })
        ] }, r.id)) }),
        u.map((r) => {
          const f = xe[r.key];
          return f ? /* @__PURE__ */ t(M, { id: `panel-${r.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: r.label, children: /* @__PURE__ */ t(f, { order: n, data: r.data }) }, r.key) : null;
        }),
        /* @__PURE__ */ c(M, { id: "timeline", collapsible: !0, title: e("Timeline"), summary: n.timeline.length === 1 ? e("1 event") : e(":count events", { count: C(n.timeline.length) }), contentClassName: "cm:grid cm:gap-4", children: [
          l.edit && /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-2", onSubmit: (r) => {
            r.preventDefault(), ce();
          }, children: [
            /* @__PURE__ */ t(b, { htmlFor: "o-note", className: "cm:sr-only", children: e("Note") }),
            /* @__PURE__ */ t(y, { id: "o-note", placeholder: e("Add a note…"), value: P.data.message, onChange: (r) => P.setData("message", r.target.value) }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(x, { checked: P.data.customer, onCheckedChange: (r) => P.setData("customer", r === !0) }),
                " ",
                e("Send to the customer")
              ] }),
              /* @__PURE__ */ t(i, { size: "sm", type: "submit", disabled: P.processing || P.data.message.trim() === "", children: P.data.customer ? e("Send note") : e("Add note") })
            ] })
          ] }),
          /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: n.timeline.map((r) => /* @__PURE__ */ c("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: r.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
            /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: r.message }),
            /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
              w(r.created_at),
              " · ",
              r.actor ?? r.source_label,
              r.visibility === "customer" ? " · " + e("to the customer") : ""
            ] })
          ] }, r.id)) })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(M, { id: "customer", collapsible: !0, title: e("Customer"), summary: n.customer.name ?? n.customer.email ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("p", { className: "cm:font-medium", children: n.customer.href ? /* @__PURE__ */ t(z, { href: g(n.customer.href), className: "cm:hover:underline", children: n.customer.name ?? n.customer.email }) : n.customer.name ?? n.customer.email }),
          n.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${n.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: n.customer.email }),
          n.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${n.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: n.customer.phone }),
          n.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("No account yet: the order joins theirs when they sign in with this email") })
        ] }),
        /* @__PURE__ */ c(
          M,
          {
            id: "addresses",
            collapsible: !0,
            title: e("Addresses"),
            summary: n.pickup ? e("Pickup") : n.shipping_address?.city ?? void 0,
            actions: l.edit_addresses ? /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(z, { href: g(`${_}/addresses`), children: e("Edit") }) }) : void 0,
            contentClassName: "cm:grid cm:gap-3 cm:text-sm",
            children: [
              n.pickup && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Pickup") }),
                /* @__PURE__ */ c("p", { children: [
                  n.pickup.name,
                  /* @__PURE__ */ t("br", {}),
                  n.pickup.address
                ] }),
                n.pickup.ready_at && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Ready for pickup since :date", { date: w(n.pickup.ready_at) }) })
              ] }),
              n.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Shipping") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: n.shipping_address_text }),
                n.shipping_pin?.thumbnail && /* @__PURE__ */ t(Ye, { thumbnail: n.shipping_pin.thumbnail, label: e("Delivery pin") }),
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
        (n.customer_note || n.fields && Object.keys(n.fields).length > 0) && /* @__PURE__ */ c(M, { id: "from-customer", collapsible: !0, title: e("From the customer"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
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
        /* @__PURE__ */ c(M, { id: "details", collapsible: !0, title: e("Details"), summary: n.payment_method_title ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          n.payment_method_title && /* @__PURE__ */ t("p", { children: e("Payment: :method", { method: n.payment_method_title }) }),
          n.expires_at && n.payment_status === "unpaid" && /* @__PURE__ */ t("p", { children: e("Pay before :date", { date: w(n.expires_at) }) }),
          n.paid_at && /* @__PURE__ */ t("p", { children: e("Paid :date", { date: w(n.paid_at) }) }),
          n.completed_at && /* @__PURE__ */ t("p", { children: e("Completed :date", { date: w(n.completed_at) }) }),
          n.cancelled_at && /* @__PURE__ */ c("p", { children: [
            e("Cancelled :date", { date: w(n.cancelled_at) }),
            n.cancel_reason ? ` — ${n.cancel_reason}` : ""
          ] }),
          n.quote_valid_until && /* @__PURE__ */ t("p", { children: e("Quote valid until :date", { date: w(n.quote_valid_until) }) }),
          n.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: n.documents.map((r) => /* @__PURE__ */ t(i, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noreferrer", children: [
            r.label,
            r.number ? ` ${r.number}` : ""
          ] }) }, r.type)) })
        ] }),
        n.loyalty && /* @__PURE__ */ t(M, { id: "loyalty", collapsible: !0, title: e("Loyalty points"), summary: Qe(n.loyalty), children: /* @__PURE__ */ t(Ge, { loyalty: n.loyalty, customerHref: n.customer.href }) })
      ] })
    ] }) }),
    /* @__PURE__ */ t(D, { open: L !== null, onOpenChange: (r) => !r && A(null), children: /* @__PURE__ */ c(R, { children: [
      /* @__PURE__ */ c(h, { children: [
        /* @__PURE__ */ t(V, { children: L?.to === "cancelled" ? e("Cancel this order?") : e("Put this order on hold?") }),
        /* @__PURE__ */ t(d, { children: L?.to === "cancelled" ? e("Stock, flash sale quantities and voucher uses are given back.") : e("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(b, { htmlFor: "o-reason", children: e("Reason (on the timeline)") }),
        /* @__PURE__ */ t($, { id: "o-reason", value: o, onChange: (r) => s(r.target.value) })
      ] }),
      /* @__PURE__ */ c(F, { children: [
        /* @__PURE__ */ t(i, { variant: "outline", onClick: () => A(null), children: e("Back") }),
        /* @__PURE__ */ t(i, { onClick: () => L && me(L.to, o), children: e("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(D, { open: v, onOpenChange: k, children: /* @__PURE__ */ c(R, { children: [
      /* @__PURE__ */ c(h, { children: [
        /* @__PURE__ */ t(V, { children: e("Mark as paid") }),
        /* @__PURE__ */ t(d, { children: e("Record a payment you received outside the store (:amount).", { amount: n.totals.total }) })
      ] }),
      /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: (r) => {
        r.preventDefault(), W.post(g(`${_}/mark-paid`), { preserveScroll: !0, onSuccess: () => k(!1) });
      }, children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(b, { htmlFor: "p-ref", children: e("Reference") }),
          /* @__PURE__ */ t($, { id: "p-ref", value: W.data.reference, onChange: (r) => W.setData("reference", r.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(b, { htmlFor: "p-date", children: e("Paid on") }),
          /* @__PURE__ */ t(G.DatePicker, { id: "p-date", withTime: !0, value: W.data.paid_at, onChange: (r) => W.setData("paid_at", r ?? "") })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(b, { htmlFor: "p-acc", children: e("Into account") }),
          /* @__PURE__ */ t($, { id: "p-acc", value: W.data.account, onChange: (r) => W.setData("account", r.target.value) })
        ] }),
        /* @__PURE__ */ t(F, { children: /* @__PURE__ */ t(i, { type: "submit", disabled: W.processing, children: e("Record payment") }) })
      ] })
    ] }) }),
    q && /* @__PURE__ */ t(ze, { order: n, couriers: a.couriers, onClose: () => T(!1) }),
    O && /* @__PURE__ */ t(Ee, { order: n, onClose: () => te(!1) }),
    ve
  ] });
}
function E({ label: a, value: n, muted: m, strong: l }) {
  const u = l ? "cm:text-base cm:font-semibold" : m ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ c(Q, { children: [
    l && /* @__PURE__ */ t("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ t("dt", { className: `cm:min-w-0 ${u}`, children: a }),
    /* @__PURE__ */ t("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${u}`, children: n })
  ] });
}
function Ke({ item: a, withPhotos: n, shipped: m }) {
  const { Link: l } = H, u = Ze(a, m), p = u.priceSource, i = u.shipping && { tone: u.shipping.tone, label: u.shipping.state === "none" ? e("Not shipped") : e("Shipped :done/:total", { done: u.shipping.done, total: u.shipping.total }) }, y = a.twin_label !== null && a.twin_label === a.details.join(", "), b = p !== null || i !== null || a.refunded_quantity > 0;
  return /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": a.id, children: [
    n && /* @__PURE__ */ t("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: a.image && /* @__PURE__ */ t("img", { src: a.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          a.product_href ? /* @__PURE__ */ t(l, { href: g(a.product_href), className: "cm:hover:underline", children: a.name }) : /* @__PURE__ */ t("span", { children: a.name }),
          a.twin_label && !y && /* @__PURE__ */ t("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: a.twin_label })
        ] }),
        a.variant_title && /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: a.variant_title }),
        a.details.map((x) => /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: x }, x)),
        a.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", "aria-label": e("In this set"), children: a.components.map((x, $) => /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ c("span", { className: "cm:tabular-nums", children: [
            x.quantity,
            "×"
          ] }),
          /* @__PURE__ */ t("span", { className: "cm:min-w-0", children: x.piece })
        ] }, $)) }),
        a.sku && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", "data-line-sku": !0, children: e("SKU :sku", { sku: a.sku }) }),
        b && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:gap-1.5 cm:pt-1", "data-line-badges": !0, children: [
          p && /* @__PURE__ */ t("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:text-muted-foreground", "data-line-price-source": !0, children: p }),
          i && /* @__PURE__ */ t("span", { "data-line-shipping": !0, children: /* @__PURE__ */ t(I, { tone: i.tone, children: i.label }) }),
          a.refunded_quantity > 0 && /* @__PURE__ */ t("span", { "data-line-refunded": !0, children: /* @__PURE__ */ t(I, { children: e("Refunded :count", { count: a.refunded_quantity }) }) })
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
function Ye({ thumbnail: a, label: n }) {
  return /* @__PURE__ */ c("a", { href: a.url, target: "_blank", rel: "noopener noreferrer", "aria-label": n, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ t("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${a.offset_x}px)`, top: `calc(50% - ${a.offset_y}px)`, width: 768, height: 512 }, children: a.tiles.map((m) => /* @__PURE__ */ t("img", { src: m.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: m.left, top: m.top, width: 256, height: 256 } }, m.url)) }),
    /* @__PURE__ */ t("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ t("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    a.attribution && /* @__PURE__ */ t("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: a.attribution })
  ] });
}
export {
  nt as default
};
