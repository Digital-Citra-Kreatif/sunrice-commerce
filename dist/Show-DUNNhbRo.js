import { R, i as A, b as t, c as U, j as c, t as e, M as me, a as p, F as M, p as oe, S as E, e as K, d as he, u as ge, h as fe, P as be, C as xe, A as w } from "./main-D3-CB_K-.js";
import { a as ie, P as ve } from "./PaymentConfirmationDialog-BF29O2Z4.js";
import { u as Ne } from "./ConfirmDialog-B53vO_JX.js";
import { o as _e } from "./orderBadges-D7bCVwSq.js";
function de(n) {
  return n.filter((a) => a.unfulfilled > 0);
}
function ye(n) {
  return de(n).reduce((a, s) => a + s.unfulfilled, 0);
}
function ke(n) {
  return n.components.map((a) => {
    const s = n.quantity > 0 ? a.quantity / n.quantity : a.quantity;
    return Number.isInteger(s) && s > 1 ? `${s} × ${a.piece}` : a.piece;
  }).join(", ");
}
function te(n) {
  const a = n.trim();
  return /^\d+$/.test(a) ? Number(a) : a === "" ? null : NaN;
}
function we(n, a) {
  const s = te(n);
  return s === null ? null : Number.isNaN(s) || s < 0 ? "whole" : s > a ? "max" : null;
}
function Ce(n, a) {
  return n ? { all: !0, items: [] } : { all: !1, items: a.map((s) => ({ order_item_id: s.order_item_id, quantity: te(s.quantity) ?? 0 })) };
}
function $e({ order: n, couriers: a, onClose: s }) {
  const { Dialog: l, DialogContent: b, DialogFooter: d, DialogHeader: m, DialogTitle: h, Button: _, Input: $, Label: S } = U, [y] = R.useState(() => de(n.items)), x = ye(y), z = y.length > 1, u = R.useId(), T = () => y.map((i) => ({ order_item_id: i.id, quantity: String(i.unfulfilled) })), o = A.useForm({
    courier: a[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    cost: null,
    all: !0,
    rows: T()
  }), [H, W] = R.useState(!1), P = o.errors, V = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", k = o.data.rows.map((i, v) => we(i.quantity, y[v]?.unfulfilled ?? 0)), f = !o.data.all && o.data.rows.every((i) => (te(i.quantity) ?? 0) === 0), O = (i) => {
    const v = k[i];
    return v === "whole" ? e("Enter a whole number.") : v === "max" ? e("Only :count left to ship.", { count: y[i].unfulfilled }) : P[`items.${i}.quantity`] ?? null;
  }, G = (i) => {
    W(!1), o.clearErrors(), o.setData({ ...o.data, all: i, rows: T() });
  }, Q = (i) => {
    i.preventDefault(), W(!0), !(!o.data.all && (f || k.some((v) => v !== null))) && (o.transform((v) => {
      const { rows: I, all: j, ...D } = v;
      return { ...D, ...Ce(j, I) };
    }), o.post(p(`commerce/orders/${n.id}/shipments`), { preserveScroll: !0, onSuccess: s }));
  }, Z = (i) => `${i.name}${i.variant_title ? ` · ${i.variant_title}` : ""}`, Y = (i) => /* @__PURE__ */ c(M, { children: [
    i.twin_label && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: i.twin_label }),
    i.components.length > 0 && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: ke(i) })
  ] }), B = y.length === 1 ? y[0] : null;
  return /* @__PURE__ */ t(l, { open: !0, onOpenChange: (i) => !i && s(), children: /* @__PURE__ */ c(b, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ t(m, { children: /* @__PURE__ */ t(h, { children: e("Add a shipment") }) }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: Q, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "s-courier", children: e("Courier") }),
        /* @__PURE__ */ c("select", { id: "s-courier", className: V, value: o.data.courier, onChange: (i) => o.setData("courier", i.target.value), children: [
          a.map((i) => /* @__PURE__ */ t("option", { value: i.key, children: i.name }, i.key)),
          /* @__PURE__ */ t("option", { value: "", children: e("Other…") })
        ] })
      ] }),
      o.data.courier === "" && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "s-name", children: e("Courier name") }),
        /* @__PURE__ */ t($, { id: "s-name", value: o.data.courier_name, onChange: (i) => o.setData("courier_name", i.target.value) }),
        P.courier_name && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: P.courier_name })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "s-service", children: e("Service") }),
        /* @__PURE__ */ t($, { id: "s-service", placeholder: e("REG, YES…"), value: o.data.service, onChange: (i) => o.setData("service", i.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "s-tracking", children: e("Tracking number") }),
        /* @__PURE__ */ t($, { id: "s-tracking", value: o.data.tracking_number, onChange: (i) => o.setData("tracking_number", i.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "s-cost", children: e("Shipping cost (optional)") }),
        /* @__PURE__ */ t(me, { id: "s-cost", value: o.data.cost, onChange: (i) => o.setData("cost", i), invalid: !!P.cost }),
        P.cost ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: P.cost }) : /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("What the courier charged for this parcel, for your records.") })
      ] }),
      /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${u}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ t("span", { id: `${u}-label`, className: "cm:text-sm cm:font-medium", children: e("In this parcel") }),
          z && /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-expanded": !o.data.all,
              "aria-controls": u,
              onClick: () => G(!o.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                o.data.all ? e("Ship only some items") : e("Ship all remaining items"),
                /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        o.data.all && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "M20 6 9 17l-5-5" }) }),
          B ? /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
            Z(B),
            " × ",
            B.unfulfilled,
            Y(B)
          ] }) : /* @__PURE__ */ t("span", { children: e("Ship all remaining items (:count)", { count: x }) })
        ] }),
        /* @__PURE__ */ t("ul", { id: u, hidden: o.data.all, className: "cm:grid cm:gap-3", children: y.map((i, v) => {
          const I = o.data.all ? null : O(v), j = `${u}-q${i.id}`;
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ c("label", { htmlFor: j, children: [
                Z(i),
                " ",
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("(:count left)", { count: i.unfulfilled }) })
              ] }),
              Y(i),
              I && /* @__PURE__ */ t("p", { id: `${j}-error`, className: "cm:text-xs cm:text-destructive", children: I })
            ] }),
            /* @__PURE__ */ t(
              $,
              {
                id: j,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: i.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: o.data.rows[v].quantity,
                "aria-invalid": I ? !0 : void 0,
                "aria-describedby": I ? `${j}-error` : void 0,
                onChange: (D) => o.setData("rows", o.data.rows.map((q, J) => J === v ? { ...q, quantity: D.target.value } : q))
              }
            )
          ] }, i.id);
        }) }),
        H && f && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: e("Choose what is in this parcel.") }),
        P.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: P.items })
      ] }),
      /* @__PURE__ */ c(d, { children: [
        /* @__PURE__ */ t(_, { type: "button", variant: "outline", onClick: s, children: e("Cancel") }),
        /* @__PURE__ */ t(_, { type: "submit", disabled: o.processing, children: e("Save shipment") })
      ] })
    ] })
  ] }) });
}
function De({ order: n, onClose: a }) {
  const { Dialog: s, DialogContent: l, DialogFooter: b, DialogHeader: d, DialogTitle: m, DialogDescription: h, Button: _, Input: $, Label: S, Checkbox: y } = U, x = A.useForm({
    amount: n.totals.refundable,
    reason: "",
    restock: !1,
    items: n.items.map((u) => ({ order_item_id: u.id, quantity: 0 }))
  }), z = x.errors;
  return /* @__PURE__ */ t(s, { open: !0, onOpenChange: (u) => !u && a(), children: /* @__PURE__ */ c(l, { children: [
    /* @__PURE__ */ c(d, { children: [
      /* @__PURE__ */ t(m, { children: e("Refund") }),
      /* @__PURE__ */ t(h, { children: e("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: (u) => {
      u.preventDefault(), x.post(p(`commerce/orders/${n.id}/refunds`), { preserveScroll: !0, onSuccess: a });
    }, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "r-amount", children: e("Amount") }),
        /* @__PURE__ */ t(me, { id: "r-amount", value: x.data.amount, onChange: (u) => x.setData("amount", u) }),
        z.amount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: z.amount })
      ] }),
      /* @__PURE__ */ c("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: e("Items returned (optional)") }),
        n.items.map((u, T) => /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ c("span", { children: [
            u.name,
            u.variant_title ? ` · ${u.variant_title}` : ""
          ] }),
          /* @__PURE__ */ t(
            $,
            {
              type: "number",
              min: 0,
              max: u.quantity - u.refunded_quantity,
              className: "cm:w-20",
              value: x.data.items[T].quantity,
              onChange: (o) => x.setData("items", x.data.items.map((H, W) => W === T ? { ...H, quantity: Number(o.target.value) } : H))
            }
          )
        ] }, u.id))
      ] }),
      /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ t(y, { checked: x.data.restock, onCheckedChange: (u) => x.setData("restock", u === !0) }),
        " ",
        e("Put the returned items back in stock")
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(S, { htmlFor: "r-reason", children: e("Reason") }),
        /* @__PURE__ */ t($, { id: "r-reason", value: x.data.reason, onChange: (u) => x.setData("reason", u.target.value) })
      ] }),
      /* @__PURE__ */ c(b, { children: [
        /* @__PURE__ */ t(_, { type: "button", variant: "outline", onClick: a, children: e("Cancel") }),
        /* @__PURE__ */ t(_, { type: "submit", disabled: x.processing, children: e("Record refund") })
      ] })
    ] })
  ] }) });
}
const Se = (n) => n !== "" && !Number.isNaN(Date.parse(n)) ? K(n) : n, N = (n) => new Intl.NumberFormat(oe()).format(n), qe = (n) => ({ delivered: "ok", shipped: "info", in_transit: "info", returned: "warning", cancelled: "neutral" })[n] ?? "neutral";
function L({ label: n, children: a, wide: s }) {
  return /* @__PURE__ */ c("div", { className: `cm:grid cm:min-w-0 cm:gap-0.5${s ? " cm:sm:col-span-2" : ""}`, children: [
    /* @__PURE__ */ t("dt", { className: "cm:text-xs cm:text-muted-foreground", children: n }),
    /* @__PURE__ */ t("dd", { className: "cm:min-w-0 cm:[overflow-wrap:anywhere]", children: a })
  ] });
}
function Pe({ text: n }) {
  const { Button: a } = U, [s, l] = R.useState(!1);
  return /* @__PURE__ */ t(a, { type: "button", size: "sm", variant: "ghost", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: async () => {
    try {
      await navigator.clipboard.writeText(n), l(!0), window.setTimeout(() => l(!1), 1500);
    } catch {
    }
  }, children: s ? e("Copied") : e("Copy") });
}
function le({ order: n, canManage: a, canAdd: s, onAdd: l }) {
  const { Button: b } = U, { router: d } = A, m = n.shipping_progress, h = n.shipments.length;
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-shipments": !0, children: [
    /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
        m && /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
          e(":shipped of :total items shipped", { shipped: N(m.shipped), total: N(m.total) }),
          m.left > 0 && m.shipped > 0 ? ` · ${e(":count left to ship", { count: N(m.left) })}` : ""
        ] }),
        n.shipping_method?.label && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Customer chose: :method", { method: [n.shipping_method.label, n.shipping_method.eta].filter(Boolean).join(" · ") }) })
      ] }),
      s && m !== null && m.left > 0 && /* @__PURE__ */ t(b, { size: "sm", variant: "outline", onClick: l, children: e("Add shipment") })
    ] }),
    h === 0 && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Nothing shipped yet.") }),
    n.shipments.map((_) => /* @__PURE__ */ t(
      je,
      {
        shipment: _,
        total: h,
        canManage: a,
        onDelivered: () => d.post(p(`commerce/orders/${n.id}/shipments/${_.id}/delivered`), {}, { preserveScroll: !0 })
      },
      _.id
    ))
  ] });
}
function je({ shipment: n, total: a, canManage: s, onDelivered: l }) {
  const { Button: b } = U, d = !["delivered", "cancelled", "returned"].includes(n.status);
  return /* @__PURE__ */ c("article", { className: `cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3${n.status === "cancelled" ? " cm:opacity-60" : ""}`, "data-shipment": n.id, "aria-label": e("Parcel :number", { number: n.position }), children: [
    /* @__PURE__ */ c("header", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
        a > 1 ? e("Parcel :number of :total", { number: n.position, total: a }) : e("Parcel"),
        /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
          " · ",
          e(":count items", { count: N(n.units) })
        ] })
      ] }),
      /* @__PURE__ */ t(E, { tone: qe(n.status), children: n.status_label })
    ] }),
    /* @__PURE__ */ c("dl", { className: "cm:grid cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ t(L, { label: n.pickup ? e("Handed over at") : e("Courier"), children: [n.courier, n.service].filter(Boolean).join(" · ") || "—" }),
      !n.pickup && /* @__PURE__ */ t(L, { label: e("Tracking number"), children: n.tracking_number ? /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:flex-wrap cm:items-center cm:gap-1", children: [
        n.tracking_url ? /* @__PURE__ */ t("a", { href: n.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:font-medium cm:tabular-nums cm:underline cm:underline-offset-4", children: n.tracking_number }) : /* @__PURE__ */ t("span", { className: "cm:font-medium cm:tabular-nums", children: n.tracking_number }),
        /* @__PURE__ */ t(Pe, { text: n.tracking_number })
      ] }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("None yet") }) }),
      /* @__PURE__ */ t(L, { label: e("Shipped"), children: n.shipped_at ? K(n.shipped_at) : "—" }),
      /* @__PURE__ */ t(L, { label: e("Delivered"), children: n.delivered_at ? K(n.delivered_at) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Not yet") }) }),
      n.tracking_status && /* @__PURE__ */ c(L, { label: e("Carrier update"), wide: !0, children: [
        n.tracking_status,
        n.tracking_checked_at && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
          " · ",
          e("checked :date", { date: K(n.tracking_checked_at) })
        ] })
      ] }),
      n.cost_formatted && /* @__PURE__ */ t(L, { label: e("Shipping cost"), children: n.cost_formatted }),
      n.recipient && /* @__PURE__ */ t(L, { label: e("Recipient"), children: [n.recipient.name, n.recipient.phone].filter(Boolean).join(" · ") || "—" }),
      n.address && /* @__PURE__ */ t(L, { label: e("Address"), wide: !0, children: /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: n.address }) })
    ] }),
    n.items.length > 0 && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:border-t cm:border-dashed cm:pt-2", children: [
      /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:text-muted-foreground", children: e("In this parcel") }),
      /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-1", children: n.items.map((m) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-baseline cm:gap-2", children: [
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
    n.tracking_history.length > 0 && /* @__PURE__ */ c("details", { className: "cm:text-xs", children: [
      /* @__PURE__ */ t("summary", { className: "cm:cursor-pointer cm:text-muted-foreground", children: e("Tracking history (:count)", { count: n.tracking_history.length }) }),
      /* @__PURE__ */ t("ol", { className: "cm:mt-2 cm:grid cm:gap-1 cm:border-l-2 cm:pl-3", children: n.tracking_history.map((m, h) => /* @__PURE__ */ c("li", { children: [
        /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: Se(m.at) }),
        " · ",
        m.status,
        m.location ? ` · ${m.location}` : ""
      ] }, h)) })
    ] }),
    s && d && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(b, { size: "sm", variant: "outline", onClick: l, children: e("Mark delivered") }) })
  ] });
}
function Fe({ loyalty: n, customerHref: a }) {
  const { Link: s } = A, l = [];
  return n.state === "earned" && l.push([e("Earned"), /* @__PURE__ */ c(M, { children: [
    e(":count points", { count: N(n.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      n.earn_value,
      ")"
    ] })
  ] })]), n.state === "pending" && l.push([e("Earns on completion"), /* @__PURE__ */ c(M, { children: [
    e(":count points", { count: N(n.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      n.earn_value,
      ")"
    ] })
  ] })]), n.bonus > 0 && l.push([e("First order bonus"), e(":count points", { count: N(n.bonus) })]), n.used > 0 && l.push([e("Paid with points"), /* @__PURE__ */ c(M, { children: [
    e(":count points", { count: N(n.used) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      n.used_value,
      ")"
    ] })
  ] })]), n.returned > 0 && l.push([e("Given back"), e(":count points", { count: N(n.returned) })]), n.revoked > 0 && l.push([e("Taken back after refunds"), e(":count points", { count: N(n.revoked) })]), /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-loyalty": n.state, children: [
    l.length > 0 && /* @__PURE__ */ t("dl", { className: "cm:grid cm:gap-2", children: l.map(([b, d]) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ t("dt", { className: "cm:text-xs cm:text-muted-foreground", children: b }),
      /* @__PURE__ */ t("dd", { className: "cm:font-medium cm:tabular-nums", children: d })
    ] }, b)) }),
    n.state === "pending" && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Credited to the customer when the order is completed.") }),
    n.guest && n.state === "none" && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Guest orders don't earn points.") }),
    n.balance !== null && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:pt-2", children: [
      /* @__PURE__ */ t("span", { children: e("Customer balance: :count points", { count: N(n.balance) }) }),
      a && /* @__PURE__ */ t(s, { href: p(a), className: "cm:text-xs cm:underline cm:underline-offset-4", children: e("View customer") })
    ] })
  ] });
}
function Re(n) {
  if (n.state === "earned") return e(":count points earned", { count: N(n.earn) });
  if (n.state === "pending") return e(":count points on completion", { count: N(n.earn) });
  if (n.used > 0) return e(":count points used", { count: N(n.used) });
}
const C = (n) => K(n), se = (n) => ({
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
})[n] ?? "neutral", ee = (n) => new Intl.NumberFormat(oe()).format(n);
function ze(n) {
  const { order: a, transitions: s, can: l, panels: b } = n, {
    Button: d,
    Textarea: m,
    Label: h,
    Checkbox: _,
    Input: $,
    Dialog: S,
    DialogContent: y,
    DialogFooter: x,
    DialogHeader: z,
    DialogTitle: u,
    DialogDescription: T,
    DropdownMenu: o,
    DropdownMenuTrigger: H,
    DropdownMenuContent: W,
    DropdownMenuItem: P
  } = U, { Link: V, router: k } = A;
  he(), ge([{ label: e("Shop"), href: p("commerce") }, { label: e("Orders"), href: p("commerce/orders") }, { label: a.number }]);
  const f = `commerce/orders/${a.id}`, [O, G] = R.useState(null), [Q, Z] = R.useState(""), [Y, B] = R.useState(!1), [i, v] = R.useState(!1), [I, j] = R.useState(!1), D = A.useForm({ message: "", customer: !1 }), q = A.useForm({ reference: "", paid_at: "", account: "" }), J = fe.orderPanels(), [X, ue] = Ne(), ae = a.type === "quote", ne = s.filter((r) => r.permission && r.allowed), re = a.items.reduce((r, g) => r + g.quantity, 0), pe = a.items.some((r) => r.image), ce = (r, g) => k.post(p(`${f}/transition`), { to: r, reason: g ?? null }, { preserveScroll: !0, onFinish: () => G(null) });
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      be,
      {
        title: a.type === "quote" ? e("Quote :number", { number: a.number }) : e("Order :number", { number: a.number }),
        description: /* @__PURE__ */ c(M, { children: [
          e("Placed :date", { date: C(a.placed_at) }),
          " · ",
          a.channel_label ?? a.channel,
          a.trashed ? " · " + e("in the trash") : ""
        ] }),
        back: { href: p("commerce/orders"), label: e("Back to orders") },
        actions: /* @__PURE__ */ c(M, { children: [
          ne.length > 0 && /* @__PURE__ */ c(o, { children: [
            /* @__PURE__ */ t(H, { asChild: !0, children: /* @__PURE__ */ t(d, { type: "button", variant: "outline", children: e("Change status") }) }),
            /* @__PURE__ */ t(W, { align: "end", children: ne.map((r) => /* @__PURE__ */ t(P, { variant: r.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              r.to === "cancelled" || r.to === "on_hold" ? (Z(""), G(r)) : ce(r.to);
            }, children: r.to === "cancelled" ? e("Cancel order…") : r.to === "on_hold" ? e("Put on hold…") : e("Mark :status", { status: r.label.toLowerCase() }) }, r.to)) })
          ] }),
          l.mark_paid && /* @__PURE__ */ t(d, { variant: "outline", onClick: () => B(!0), children: e("Mark paid") }),
          l.pickup_ready && /* @__PURE__ */ t(d, { variant: "outline", onClick: () => k.post(p(`${f}/pickup-ready`), {}, { preserveScroll: !0 }), children: e("Mark ready for pickup") }),
          l.picked_up && /* @__PURE__ */ t(d, { variant: "outline", onClick: async () => {
            await X({ title: e("Mark everything left as picked up by the customer?"), confirmLabel: e("Mark picked up") }) && k.post(p(`${f}/picked-up`), {}, { preserveScroll: !0 });
          }, children: e("Mark picked up") }),
          l.add_shipment && !a.pickup && a.items.some((r) => r.unfulfilled > 0) && /* @__PURE__ */ t(d, { variant: "outline", onClick: () => v(!0), children: e("Add shipment") })
        ] }),
        primary: l.respond_quote ? /* @__PURE__ */ t(d, { asChild: !0, children: /* @__PURE__ */ t(V, { href: p(`${f}/quote`), children: a.status === "quoted" ? e("Edit quote") : e("Send a quote") }) }) : void 0,
        menu: [
          { label: e("Preview as customer"), href: a.storefront_url, external: !0 },
          ...l.edit_items ? [{ label: e("Edit items"), href: p(`${f}/edit`) }] : [],
          ...l.refund ? [{ label: e("Refund…"), onSelect: () => j(!0) }] : [],
          ...l.send_link ? [{ label: e("Send payment link"), onSelect: () => k.post(p(`${f}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...l.delete && !a.trashed ? [{ label: e("Move to trash"), destructive: !0, group: e("Delete"), onSelect: async () => {
            await X({ title: ae ? e("Move this quote to the trash?") : e("Move this order to the trash?"), description: e("You can restore it from the trash."), confirmLabel: e("Move to trash"), destructive: !0 }) && k.delete(p(f));
          } }] : [],
          ...l.delete && a.trashed ? [{ label: e("Restore"), group: e("Delete"), onSelect: () => k.post(p(`${f}/restore`)) }] : [],
          ...l.force_delete ? [{ label: e("Delete for good"), destructive: !0, group: e("Delete"), onSelect: async () => {
            await X({ title: ae ? e("Delete quote :number for good?", { number: a.number }) : e("Delete order :number for good?", { number: a.number }), description: e("This can't be undone."), confirmLabel: e("Delete for good"), destructive: !0 }) && k.delete(p(`${f}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ t("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: _e(a).map((r) => {
          const g = { status: e("Status"), payment: e("Payment"), fulfillment: e("Shipping") }[r.kind];
          return /* @__PURE__ */ c("span", { title: `${g}: ${r.label}`, "data-badge": r.kind, className: "cm:inline-flex", children: [
            /* @__PURE__ */ c("span", { className: "cm:sr-only", children: [
              g,
              ": "
            ] }),
            /* @__PURE__ */ t(E, { tone: se(r.status), children: r.label })
          ] }, r.kind);
        }) })
      }
    ),
    /* @__PURE__ */ t(xe, { page: "orders", initial: n.collapsed, children: /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(w, { id: "items", collapsible: !0, title: e("Items"), summary: `${re === 1 ? e("1 item") : e(":count items", { count: ee(re) })} · ${a.totals.total}`, contentClassName: "cm:grid cm:gap-5", children: [
          /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: a.items.map((r) => /* @__PURE__ */ t(Me, { item: r, withPhotos: pe, shipped: a.fulfillment_status !== "not_required" }, r.id)) }),
          /* @__PURE__ */ c("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ t(F, { label: e("Subtotal"), value: a.totals.subtotal }),
            a.adjustments.filter((r) => r.kind !== "tax").map((r, g) => /* @__PURE__ */ t(F, { label: `${r.label}${r.code ? ` (${r.code})` : ""}`, value: r.amount, muted: !0 }, g)),
            a.totals.shipping !== null && /* @__PURE__ */ t(F, { label: `${e("Shipping")}${a.shipping_method?.label ? ` · ${a.shipping_method.label}` : ""}`, value: a.totals.shipping }),
            a.adjustments.filter((r) => r.kind === "tax").map((r, g) => /* @__PURE__ */ t(F, { label: `${r.label}${r.included ? " " + e("(included)") : ""}`, value: r.amount, muted: !0 }, `t${g}`)),
            /* @__PURE__ */ t(F, { label: e("Total"), value: a.totals.total, strong: !0 }),
            a.type === "order" && /* @__PURE__ */ t(F, { label: e("Paid"), value: a.totals.paid, muted: !0 }),
            a.totals.refunded && /* @__PURE__ */ t(F, { label: e("Refunded"), value: `−${a.totals.refunded}`, muted: !0 }),
            a.totals.deposit && /* @__PURE__ */ t(F, { label: e("Deposit asked"), value: a.totals.deposit, muted: !0 }),
            a.totals.balance && /* @__PURE__ */ t(F, { label: a.totals.balance_due_at ? e("Balance, due :date", { date: C(a.totals.balance_due_at) }) : e("Balance"), value: a.totals.balance })
          ] })
        ] }),
        (a.payments.length > 0 || a.confirmations.length > 0) && /* @__PURE__ */ c(w, { id: "payments", collapsible: !0, title: e("Payments"), summary: a.payment_label, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          a.payments.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ c("div", { children: [
              /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
                r.method,
                " · ",
                r.amount
              ] }),
              /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                r.reference && /* @__PURE__ */ c(M, { children: [
                  e("Ref :reference", { reference: r.reference }),
                  " · "
                ] }),
                r.paid_at ? e("Paid :date", { date: C(r.paid_at) }) : r.expires_at ? e("Due :date", { date: C(r.expires_at) }) : "",
                r.refunded && " · " + e("refunded :amount", { amount: r.refunded })
              ] })
            ] }),
            /* @__PURE__ */ t(E, { tone: se(r.status), children: r.status.replace(/_/g, " ") })
          ] }, r.id)),
          a.confirmations.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-dashed cm:p-3", "data-confirmation": r.id, children: [
            /* @__PURE__ */ c("span", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3", children: [
              r.proof_url && !r.proof_is_pdf && /* @__PURE__ */ t(ie, { url: r.proof_url, pdf: !1, compact: !0, alt: e("Transfer proof for :number", { number: a.number }) }),
              /* @__PURE__ */ c("span", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
                /* @__PURE__ */ c("span", { children: [
                  e("Confirmation from :sender", { sender: r.sender_name + (r.sender_bank ? ` (${r.sender_bank})` : "") }),
                  " · ",
                  r.amount
                ] }),
                r.proof_url && r.proof_is_pdf && /* @__PURE__ */ t(ie, { url: r.proof_url, pdf: !0, alt: e("Transfer proof for :number", { number: a.number }) }),
                !r.proof_url && /* @__PURE__ */ t("span", { className: "cm:text-xs cm:text-muted-foreground", children: e("No proof attached.") })
              ] })
            ] }),
            /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(E, { tone: r.status === "approved" ? "ok" : r.status === "rejected" ? "error" : "warning", children: r.status }),
              r.review && /* @__PURE__ */ t(ve, { confirmation: r.review })
            ] })
          ] }, r.id))
        ] }),
        a.shipping_progress !== null && !a.pickup && a.type === "order" && (a.shipments.length > 0 || l.add_shipment) && /* @__PURE__ */ t(w, { id: "shipments", collapsible: !0, title: e("Shipments"), summary: `${a.shipments.length === 1 ? e("1 shipment") : e(":count shipments", { count: ee(a.shipments.length) })} · ${a.fulfillment_label}`, children: /* @__PURE__ */ t(le, { order: a, canManage: l.shipments, canAdd: l.add_shipment, onAdd: () => v(!0) }) }),
        a.pickup && a.shipments.length > 0 && /* @__PURE__ */ t(w, { id: "shipments", collapsible: !0, title: e("Pickups"), summary: a.fulfillment_label, children: /* @__PURE__ */ t(le, { order: a, canManage: !1, canAdd: !1, onAdd: () => v(!0) }) }),
        a.downloads.length > 0 && /* @__PURE__ */ t(w, { id: "downloads", collapsible: !0, title: e("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: a.downloads.map((r) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ c("span", { children: [
            /* @__PURE__ */ t("span", { className: "cm:font-medium", children: r.name }),
            " · ",
            e(":count downloaded", { count: r.count }),
            r.remaining !== null ? " · " + e(":count left", { count: r.remaining }) : "",
            r.expires_at ? " · " + e("until :date", { date: C(r.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ t(E, { tone: r.state === "active" ? "ok" : "warning", children: r.state.replace("_", " ") }),
            l.edit && ["resend", "extend", "reset", "revoke"].map((g) => /* @__PURE__ */ t(d, { size: "sm", variant: "ghost", onClick: () => k.post(p(`${f}/downloads/${r.id}`), { action: g }, { preserveScroll: !0 }), children: { resend: e("Resend"), extend: e("+7 days"), reset: e("Reset count"), revoke: e("Revoke") }[g] }, g))
          ] })
        ] }, r.id)) }),
        a.refunds.length > 0 && /* @__PURE__ */ t(w, { id: "refunds", collapsible: !0, title: e("Refunds"), summary: a.totals.refunded ?? void 0, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: a.refunds.map((r) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ c("span", { children: [
              r.amount,
              " · ",
              C(r.created_at),
              r.reason ? ` · ${r.reason}` : "",
              r.restock ? " · " + e("restocked") : ""
            ] }),
            r.status === "pending" && /* @__PURE__ */ t(E, { tone: "warning", children: r.stale ? e("Not confirmed") : e("Waiting for the provider") }),
            r.status === "failed" && /* @__PURE__ */ t(E, { tone: "error", children: e("Not made") })
          ] }),
          r.status === "pending" && r.stale && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ t("p", { children: e("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            l.refund && /* @__PURE__ */ c("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ t(d, { size: "sm", variant: "outline", onClick: () => k.post(p(`${f}/refunds/${r.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: e("It went through") }),
              /* @__PURE__ */ t(d, { size: "sm", variant: "ghost", onClick: () => k.post(p(`${f}/refunds/${r.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: e("It didn't") })
            ] })
          ] })
        ] }, r.id)) }),
        b.map((r) => {
          const g = J[r.key];
          return g ? /* @__PURE__ */ t(w, { id: `panel-${r.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: r.label, children: /* @__PURE__ */ t(g, { order: a, data: r.data }) }, r.key) : null;
        }),
        /* @__PURE__ */ c(w, { id: "timeline", collapsible: !0, title: e("Timeline"), summary: a.timeline.length === 1 ? e("1 event") : e(":count events", { count: ee(a.timeline.length) }), contentClassName: "cm:grid cm:gap-4", children: [
          l.edit && /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-2", onSubmit: (r) => {
            r.preventDefault(), D.post(p(`${f}/notes`), { preserveScroll: !0, onSuccess: () => D.reset() });
          }, children: [
            /* @__PURE__ */ t(h, { htmlFor: "o-note", className: "cm:sr-only", children: e("Note") }),
            /* @__PURE__ */ t(m, { id: "o-note", placeholder: e("Add a note…"), value: D.data.message, onChange: (r) => D.setData("message", r.target.value) }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(_, { checked: D.data.customer, onCheckedChange: (r) => D.setData("customer", r === !0) }),
                " ",
                e("Send to the customer")
              ] }),
              /* @__PURE__ */ t(d, { size: "sm", type: "submit", disabled: D.processing || D.data.message.trim() === "", children: e("Add note") })
            ] })
          ] }),
          /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: a.timeline.map((r) => /* @__PURE__ */ c("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: r.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
            /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: r.message }),
            /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
              C(r.created_at),
              " · ",
              r.actor ?? r.source,
              r.visibility === "customer" ? " · " + e("to the customer") : ""
            ] })
          ] }, r.id)) })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(w, { id: "customer", collapsible: !0, title: e("Customer"), summary: a.customer.name ?? a.customer.email ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("p", { className: "cm:font-medium", children: a.customer.href ? /* @__PURE__ */ t(V, { href: p(a.customer.href), className: "cm:hover:underline", children: a.customer.name ?? a.customer.email }) : a.customer.name ?? a.customer.email }),
          a.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${a.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: a.customer.email }),
          a.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${a.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: a.customer.phone }),
          a.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("No account yet: the order joins theirs when they sign in with this email") })
        ] }),
        /* @__PURE__ */ c(
          w,
          {
            id: "addresses",
            collapsible: !0,
            title: e("Addresses"),
            summary: a.pickup ? e("Pickup") : a.shipping_address?.city ?? void 0,
            actions: l.edit_addresses ? /* @__PURE__ */ t(d, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(V, { href: p(`${f}/addresses`), children: e("Edit") }) }) : void 0,
            contentClassName: "cm:grid cm:gap-3 cm:text-sm",
            children: [
              a.pickup && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Pickup") }),
                /* @__PURE__ */ c("p", { children: [
                  a.pickup.name,
                  /* @__PURE__ */ t("br", {}),
                  a.pickup.address
                ] }),
                a.pickup.ready_at && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Ready for pickup since :date", { date: C(a.pickup.ready_at) }) })
              ] }),
              a.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Shipping") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.shipping_address_text }),
                a.shipping_pin?.thumbnail && /* @__PURE__ */ t(Te, { thumbnail: a.shipping_pin.thumbnail, label: e("Delivery pin") }),
                a.shipping_pin && /* @__PURE__ */ c("p", { className: "cm:mt-1", children: [
                  /* @__PURE__ */ t("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: a.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: e("Open in Google Maps") }),
                  a.shipping_pin.source && /* @__PURE__ */ t("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: a.shipping_pin.source === "gps" ? e("Pin from the customer's location") : a.shipping_pin.source === "geocoded" ? e("Pin from the address, confirmed by the customer") : e("Pin placed by the customer") })
                ] })
              ] }),
              a.billing_address_text && a.billing_address_text !== a.shipping_address_text && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Billing") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.billing_address_text })
              ] }),
              a.dropship && /* @__PURE__ */ c("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: e("Dropshipper") }),
                /* @__PURE__ */ c("p", { children: [
                  a.dropship.name,
                  " · ",
                  a.dropship.phone
                ] })
              ] }),
              !a.shipping_address_text && !a.billing_address_text && !a.pickup && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("No address.") })
            ]
          }
        ),
        (a.customer_note || a.fields && Object.keys(a.fields).length > 0) && /* @__PURE__ */ c(w, { id: "from-customer", collapsible: !0, title: e("From the customer"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          a.customer_note && /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.customer_note }),
          a.fields && Object.entries(a.fields).map(([r, g]) => /* @__PURE__ */ c("p", { children: [
            /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
              r.replace(/_/g, " "),
              ":"
            ] }),
            " ",
            String(g ?? "")
          ] }, r))
        ] }),
        /* @__PURE__ */ c(w, { id: "details", collapsible: !0, title: e("Details"), summary: a.payment_method_title ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          a.payment_method_title && /* @__PURE__ */ t("p", { children: e("Payment: :method", { method: a.payment_method_title }) }),
          a.expires_at && a.payment_status === "unpaid" && /* @__PURE__ */ t("p", { children: e("Pay before :date", { date: C(a.expires_at) }) }),
          a.paid_at && /* @__PURE__ */ t("p", { children: e("Paid :date", { date: C(a.paid_at) }) }),
          a.completed_at && /* @__PURE__ */ t("p", { children: e("Completed :date", { date: C(a.completed_at) }) }),
          a.cancelled_at && /* @__PURE__ */ c("p", { children: [
            e("Cancelled :date", { date: C(a.cancelled_at) }),
            a.cancel_reason ? ` — ${a.cancel_reason}` : ""
          ] }),
          a.quote_valid_until && /* @__PURE__ */ t("p", { children: e("Quote valid until :date", { date: C(a.quote_valid_until) }) }),
          a.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: a.documents.map((r) => /* @__PURE__ */ t(d, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noreferrer", children: [
            r.label,
            r.number ? ` ${r.number}` : ""
          ] }) }, r.type)) })
        ] }),
        a.loyalty && /* @__PURE__ */ t(w, { id: "loyalty", collapsible: !0, title: e("Loyalty points"), summary: Re(a.loyalty), children: /* @__PURE__ */ t(Fe, { loyalty: a.loyalty, customerHref: a.customer.href }) })
      ] })
    ] }) }),
    /* @__PURE__ */ t(S, { open: O !== null, onOpenChange: (r) => !r && G(null), children: /* @__PURE__ */ c(y, { children: [
      /* @__PURE__ */ c(z, { children: [
        /* @__PURE__ */ t(u, { children: O?.to === "cancelled" ? e("Cancel this order?") : e("Put this order on hold?") }),
        /* @__PURE__ */ t(T, { children: O?.to === "cancelled" ? e("Stock, flash sale quantities and voucher uses are given back.") : e("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(h, { htmlFor: "o-reason", children: e("Reason (on the timeline)") }),
        /* @__PURE__ */ t($, { id: "o-reason", value: Q, onChange: (r) => Z(r.target.value) })
      ] }),
      /* @__PURE__ */ c(x, { children: [
        /* @__PURE__ */ t(d, { variant: "outline", onClick: () => G(null), children: e("Back") }),
        /* @__PURE__ */ t(d, { onClick: () => O && ce(O.to, Q), children: e("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(S, { open: Y, onOpenChange: B, children: /* @__PURE__ */ c(y, { children: [
      /* @__PURE__ */ c(z, { children: [
        /* @__PURE__ */ t(u, { children: e("Mark as paid") }),
        /* @__PURE__ */ t(T, { children: e("Record a payment you received outside the store (:amount).", { amount: a.totals.total }) })
      ] }),
      /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: (r) => {
        r.preventDefault(), q.post(p(`${f}/mark-paid`), { preserveScroll: !0, onSuccess: () => B(!1) });
      }, children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(h, { htmlFor: "p-ref", children: e("Reference") }),
          /* @__PURE__ */ t($, { id: "p-ref", value: q.data.reference, onChange: (r) => q.setData("reference", r.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(h, { htmlFor: "p-date", children: e("Paid on") }),
          /* @__PURE__ */ t($, { id: "p-date", type: "datetime-local", value: q.data.paid_at, onChange: (r) => q.setData("paid_at", r.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(h, { htmlFor: "p-acc", children: e("Into account") }),
          /* @__PURE__ */ t($, { id: "p-acc", value: q.data.account, onChange: (r) => q.setData("account", r.target.value) })
        ] }),
        /* @__PURE__ */ t(x, { children: /* @__PURE__ */ t(d, { type: "submit", disabled: q.processing, children: e("Record payment") }) })
      ] })
    ] }) }),
    i && /* @__PURE__ */ t($e, { order: a, couriers: n.couriers, onClose: () => v(!1) }),
    I && /* @__PURE__ */ t(De, { order: a, onClose: () => j(!1) }),
    ue
  ] });
}
function F({ label: n, value: a, muted: s, strong: l }) {
  const b = l ? "cm:text-base cm:font-semibold" : s ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ c(M, { children: [
    l && /* @__PURE__ */ t("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ t("dt", { className: `cm:min-w-0 ${b}`, children: n }),
    /* @__PURE__ */ t("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${b}`, children: a })
  ] });
}
function Me({ item: n, withPhotos: a, shipped: s }) {
  const { Link: l } = A, b = n.price_source.label && n.price_source.label !== n.twin_label ? n.price_source.label : null, d = [
    n.sku ? e("SKU :sku", { sku: n.sku }) : null,
    b,
    n.requires_shipping && s ? e("shipped :done/:total", { done: n.fulfilled_quantity, total: n.quantity }) : null,
    n.refunded_quantity > 0 ? e("refunded :count", { count: n.refunded_quantity }) : null
  ].filter((h) => !!h), m = n.twin_label !== null && n.twin_label === n.details.join(", ");
  return /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": n.id, children: [
    a && /* @__PURE__ */ t("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: n.image && /* @__PURE__ */ t("img", { src: n.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          n.product_href ? /* @__PURE__ */ t(l, { href: p(n.product_href), className: "cm:hover:underline", children: n.name }) : /* @__PURE__ */ t("span", { children: n.name }),
          n.twin_label && !m && /* @__PURE__ */ t("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: n.twin_label })
        ] }),
        n.variant_title && /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: n.variant_title }),
        n.details.map((h) => /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: h }, h)),
        n.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: n.components.map((h, _) => /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ c("span", { className: "cm:tabular-nums", children: [
            h.quantity,
            "×"
          ] }),
          /* @__PURE__ */ t("span", { className: "cm:min-w-0", children: h.piece })
        ] }, _)) }),
        d.length > 0 && /* @__PURE__ */ t("p", { className: "cm:pt-0.5 cm:text-xs cm:leading-snug cm:text-muted-foreground", children: d.join(" · ") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-row-reverse cm:items-baseline cm:justify-between cm:gap-3 cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-1", children: [
        /* @__PURE__ */ t("p", { className: "cm:font-medium cm:tabular-nums cm:whitespace-nowrap", children: n.total }),
        /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:text-right", children: [
          /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap", children: [
            n.quantity,
            " × ",
            n.regular_unit_price && /* @__PURE__ */ c(M, { children: [
              /* @__PURE__ */ t("del", { children: n.regular_unit_price }),
              " "
            ] }),
            n.unit_price_formatted
          ] }),
          n.discount && /* @__PURE__ */ c("span", { className: "cm:block", children: [
            "−",
            n.discount
          ] })
        ] })
      ] })
    ] })
  ] });
}
function Te({ thumbnail: n, label: a }) {
  return /* @__PURE__ */ c("a", { href: n.url, target: "_blank", rel: "noopener noreferrer", "aria-label": a, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ t("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${n.offset_x}px)`, top: `calc(50% - ${n.offset_y}px)`, width: 768, height: 512 }, children: n.tiles.map((s) => /* @__PURE__ */ t("img", { src: s.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: s.left, top: s.top, width: 256, height: 256 } }, s.url)) }),
    /* @__PURE__ */ t("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ t("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    n.attribution && /* @__PURE__ */ t("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: n.attribution })
  ] });
}
export {
  ze as default
};
