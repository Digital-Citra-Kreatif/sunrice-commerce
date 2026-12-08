import { R as O, i as G, b as e, c as J, j as n, t as a, M as se, a as u, F as P, d as de, u as oe, e as me, P as ue, S, n as he } from "./main-D98rNy4H.js";
import { P as pe } from "./PaymentConfirmationDialog-Dxp0MiNc.js";
import { u as ge } from "./ConfirmDialog-DgXatX0w.js";
function ne(i) {
  return i.filter((r) => r.unfulfilled > 0);
}
function fe(i) {
  return ne(i).reduce((r, s) => r + s.unfulfilled, 0);
}
function ve(i) {
  return i.components.map((r) => {
    const s = i.quantity > 0 ? r.quantity / i.quantity : r.quantity;
    return Number.isInteger(s) && s > 1 ? `${s} × ${r.piece}` : r.piece;
  }).join(", ");
}
function X(i) {
  const r = i.trim();
  return /^\d+$/.test(r) ? Number(r) : r === "" ? null : NaN;
}
function be(i, r) {
  const s = X(i);
  return s === null ? null : Number.isNaN(s) || s < 0 ? "whole" : s > r ? "max" : null;
}
function xe(i, r) {
  return i ? { all: !0, items: [] } : { all: !1, items: r.map((s) => ({ order_item_id: s.order_item_id, quantity: X(s.quantity) ?? 0 })) };
}
function _e({ order: i, couriers: r, onClose: s }) {
  const { Dialog: h, DialogContent: A, DialogFooter: b, DialogHeader: x, DialogTitle: _, Button: g, Input: o, Label: C } = J, f = ne(i.items), v = fe(f), D = f.length > 1, d = O.useId(), R = () => f.map((c) => ({ order_item_id: c.id, quantity: String(c.unfulfilled) })), l = G.useForm({
    courier: r[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    all: !0,
    rows: R()
  }), [B, L] = O.useState(!1), j = l.errors, V = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", Q = l.data.rows.map((c, N) => be(c.quantity, f[N].unfulfilled)), U = !l.data.all && l.data.rows.every((c) => (X(c.quantity) ?? 0) === 0), Y = (c) => {
    const N = Q[c];
    return N === "whole" ? a("Enter a whole number.") : N === "max" ? a("Only :count left to ship.", { count: f[c].unfulfilled }) : j[`items.${c}.quantity`] ?? null;
  }, z = (c) => {
    L(!1), l.clearErrors(), l.setData({ ...l.data, all: c, rows: R() });
  }, y = (c) => {
    c.preventDefault(), L(!0), !(!l.data.all && (U || Q.some((N) => N !== null))) && (l.transform((N) => {
      const { rows: M, all: w, ...E } = N;
      return { ...E, ...xe(w, M) };
    }), l.post(u(`commerce/orders/${i.id}/shipments`), { preserveScroll: !0, onSuccess: s }));
  }, p = (c) => `${c.name}${c.variant_title ? ` · ${c.variant_title}` : ""}`, F = (c) => /* @__PURE__ */ n(P, { children: [
    c.twin_label && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: c.twin_label }),
    c.components.length > 0 && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: ve(c) })
  ] }), $ = f.length === 1 ? f[0] : null;
  return /* @__PURE__ */ e(h, { open: !0, onOpenChange: (c) => !c && s(), children: /* @__PURE__ */ n(A, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ e(x, { children: /* @__PURE__ */ e(_, { children: a("Add a shipment") }) }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: y, noValidate: !0, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(C, { htmlFor: "s-courier", children: a("Courier") }),
        /* @__PURE__ */ n("select", { id: "s-courier", className: V, value: l.data.courier, onChange: (c) => l.setData("courier", c.target.value), children: [
          r.map((c) => /* @__PURE__ */ e("option", { value: c.key, children: c.name }, c.key)),
          /* @__PURE__ */ e("option", { value: "", children: a("Other…") })
        ] })
      ] }),
      l.data.courier === "" && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(C, { htmlFor: "s-name", children: a("Courier name") }),
        /* @__PURE__ */ e(o, { id: "s-name", value: l.data.courier_name, onChange: (c) => l.setData("courier_name", c.target.value) }),
        j.courier_name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: j.courier_name })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(C, { htmlFor: "s-service", children: a("Service") }),
        /* @__PURE__ */ e(o, { id: "s-service", placeholder: a("REG, YES…"), value: l.data.service, onChange: (c) => l.setData("service", c.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(C, { htmlFor: "s-tracking", children: a("Tracking number") }),
        /* @__PURE__ */ e(o, { id: "s-tracking", value: l.data.tracking_number, onChange: (c) => l.setData("tracking_number", c.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${d}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ e("span", { id: `${d}-label`, className: "cm:text-sm cm:font-medium", children: a("In this parcel") }),
          D && /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-expanded": !l.data.all,
              "aria-controls": d,
              onClick: () => z(!l.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                l.data.all ? a("Ship only some items") : a("Ship all remaining items"),
                /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ e("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        l.data.all && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) }),
          $ ? /* @__PURE__ */ n("span", { className: "cm:min-w-0", children: [
            p($),
            " × ",
            $.unfulfilled,
            F($)
          ] }) : /* @__PURE__ */ e("span", { children: a("Ship all remaining items (:count)", { count: v }) })
        ] }),
        /* @__PURE__ */ e("ul", { id: d, hidden: l.data.all, className: "cm:grid cm:gap-3", children: f.map((c, N) => {
          const M = l.data.all ? null : Y(N), w = `${d}-q${c.id}`;
          return /* @__PURE__ */ n("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ n("label", { htmlFor: w, children: [
                p(c),
                " ",
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: a("(:count left)", { count: c.unfulfilled }) })
              ] }),
              F(c),
              M && /* @__PURE__ */ e("p", { id: `${w}-error`, className: "cm:text-xs cm:text-destructive", children: M })
            ] }),
            /* @__PURE__ */ e(
              o,
              {
                id: w,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: c.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: l.data.rows[N].quantity,
                "aria-invalid": M ? !0 : void 0,
                "aria-describedby": M ? `${w}-error` : void 0,
                onChange: (E) => l.setData("rows", l.data.rows.map((H, Z) => Z === N ? { ...H, quantity: E.target.value } : H))
              }
            )
          ] }, c.id);
        }) }),
        B && U && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: a("Choose what is in this parcel.") }),
        j.items && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: j.items })
      ] }),
      /* @__PURE__ */ n(b, { children: [
        /* @__PURE__ */ e(g, { type: "button", variant: "outline", onClick: s, children: a("Cancel") }),
        /* @__PURE__ */ e(g, { type: "submit", disabled: l.processing, children: a("Save shipment") })
      ] })
    ] })
  ] }) });
}
function Ne({ order: i, onClose: r }) {
  const { Dialog: s, DialogContent: h, DialogFooter: A, DialogHeader: b, DialogTitle: x, DialogDescription: _, Button: g, Input: o, Label: C, Checkbox: f } = J, v = G.useForm({
    amount: i.totals.refundable,
    reason: "",
    restock: !1,
    items: i.items.map((d) => ({ order_item_id: d.id, quantity: 0 }))
  }), D = v.errors;
  return /* @__PURE__ */ e(s, { open: !0, onOpenChange: (d) => !d && r(), children: /* @__PURE__ */ n(h, { children: [
    /* @__PURE__ */ n(b, { children: [
      /* @__PURE__ */ e(x, { children: a("Refund") }),
      /* @__PURE__ */ e(_, { children: a("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (d) => {
      d.preventDefault(), v.post(u(`commerce/orders/${i.id}/refunds`), { preserveScroll: !0, onSuccess: r });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(C, { htmlFor: "r-amount", children: a("Amount") }),
        /* @__PURE__ */ e(se, { id: "r-amount", value: v.data.amount, onChange: (d) => v.setData("amount", d) }),
        D.amount && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: D.amount })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ e("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: a("Items returned (optional)") }),
        i.items.map((d, R) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            d.name,
            d.variant_title ? ` · ${d.variant_title}` : ""
          ] }),
          /* @__PURE__ */ e(
            o,
            {
              type: "number",
              min: 0,
              max: d.quantity - d.refunded_quantity,
              className: "cm:w-20",
              value: v.data.items[R].quantity,
              onChange: (l) => v.setData("items", v.data.items.map((B, L) => L === R ? { ...B, quantity: Number(l.target.value) } : B))
            }
          )
        ] }, d.id))
      ] }),
      /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ e(f, { checked: v.data.restock, onCheckedChange: (d) => v.setData("restock", d === !0) }),
        " ",
        a("Put the returned items back in stock")
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(C, { htmlFor: "r-reason", children: a("Reason") }),
        /* @__PURE__ */ e(o, { id: "r-reason", value: v.data.reason, onChange: (d) => v.setData("reason", d.target.value) })
      ] }),
      /* @__PURE__ */ n(A, { children: [
        /* @__PURE__ */ e(g, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ e(g, { type: "submit", disabled: v.processing, children: a("Record refund") })
      ] })
    ] })
  ] }) });
}
const k = (i) => he(i), W = (i) => ({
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
})[i] ?? "neutral";
function De(i) {
  const { order: r, transitions: s, can: h, panels: A } = i, {
    Card: b,
    CardContent: x,
    CardHeader: _,
    CardTitle: g,
    Button: o,
    Textarea: C,
    Label: f,
    Checkbox: v,
    Input: D,
    Dialog: d,
    DialogContent: R,
    DialogFooter: l,
    DialogHeader: B,
    DialogTitle: L,
    DialogDescription: j,
    DropdownMenu: V,
    DropdownMenuTrigger: Q,
    DropdownMenuContent: U,
    DropdownMenuItem: Y
  } = J, { Link: z, router: y } = G;
  de(), oe([{ label: a("Shop"), href: u("commerce") }, { label: a("Orders"), href: u("commerce/orders") }, { label: r.number }]);
  const p = `commerce/orders/${r.id}`, [F, $] = O.useState(null), [c, N] = O.useState(""), [M, w] = O.useState(!1), [E, H] = O.useState(!1), [Z, ee] = O.useState(!1), I = G.useForm({ message: "", customer: !1 }), T = G.useForm({ reference: "", paid_at: "", account: "" }), ce = me.orderPanels(), [K, ie] = ge(), te = r.type === "quote", re = s.filter((t) => t.permission && t.allowed), ae = (t, m) => y.post(u(`${p}/transition`), { to: t, reason: m ?? null }, { preserveScroll: !0, onFinish: () => $(null) });
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      ue,
      {
        title: r.type === "quote" ? a("Quote :number", { number: r.number }) : a("Order :number", { number: r.number }),
        description: /* @__PURE__ */ n(P, { children: [
          a("Placed :date", { date: k(r.placed_at) }),
          " · ",
          r.channel_label ?? r.channel,
          r.trashed ? " · " + a("in the trash") : ""
        ] }),
        back: { href: u("commerce/orders"), label: a("Back to orders") },
        actions: /* @__PURE__ */ n(P, { children: [
          re.length > 0 && /* @__PURE__ */ n(V, { children: [
            /* @__PURE__ */ e(Q, { asChild: !0, children: /* @__PURE__ */ e(o, { type: "button", variant: "outline", children: a("Change status") }) }),
            /* @__PURE__ */ e(U, { align: "end", children: re.map((t) => /* @__PURE__ */ e(Y, { variant: t.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              t.to === "cancelled" || t.to === "on_hold" ? (N(""), $(t)) : ae(t.to);
            }, children: t.to === "cancelled" ? a("Cancel order…") : t.to === "on_hold" ? a("Put on hold…") : a("Mark :status", { status: t.label.toLowerCase() }) }, t.to)) })
          ] }),
          h.mark_paid && /* @__PURE__ */ e(o, { variant: "outline", onClick: () => w(!0), children: a("Mark paid") }),
          h.pickup_ready && /* @__PURE__ */ e(o, { variant: "outline", onClick: () => y.post(u(`${p}/pickup-ready`), {}, { preserveScroll: !0 }), children: a("Mark ready for pickup") }),
          h.picked_up && /* @__PURE__ */ e(o, { variant: "outline", onClick: async () => {
            await K({ title: a("Mark everything left as picked up by the customer?"), confirmLabel: a("Mark picked up") }) && y.post(u(`${p}/picked-up`), {}, { preserveScroll: !0 });
          }, children: a("Mark picked up") }),
          h.shipments && !r.pickup && r.items.some((t) => t.unfulfilled > 0) && /* @__PURE__ */ e(o, { variant: "outline", onClick: () => H(!0), children: a("Add shipment") })
        ] }),
        primary: h.respond_quote ? /* @__PURE__ */ e(o, { asChild: !0, children: /* @__PURE__ */ e(z, { href: u(`${p}/quote`), children: r.status === "quoted" ? a("Edit quote") : a("Send a quote") }) }) : void 0,
        menu: [
          { label: a("Preview as customer"), href: r.storefront_url, external: !0 },
          ...h.edit_items ? [{ label: a("Edit items"), href: u(`${p}/edit`) }] : [],
          ...h.refund ? [{ label: a("Refund…"), onSelect: () => ee(!0) }] : [],
          ...h.send_link ? [{ label: a("Send payment link"), onSelect: () => y.post(u(`${p}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...h.delete && !r.trashed ? [{ label: a("Move to trash"), destructive: !0, group: a("Delete"), onSelect: async () => {
            await K({ title: te ? a("Move this quote to the trash?") : a("Move this order to the trash?"), description: a("You can restore it from the trash."), confirmLabel: a("Move to trash"), destructive: !0 }) && y.delete(u(p));
          } }] : [],
          ...h.delete && r.trashed ? [{ label: a("Restore"), group: a("Delete"), onSelect: () => y.post(u(`${p}/restore`)) }] : [],
          ...h.force_delete ? [{ label: a("Delete for good"), destructive: !0, group: a("Delete"), onSelect: async () => {
            await K({ title: te ? a("Delete quote :number for good?", { number: r.number }) : a("Delete order :number for good?", { number: r.number }), description: a("This can't be undone."), confirmLabel: a("Delete for good"), destructive: !0 }) && y.delete(u(`${p}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
          /* @__PURE__ */ e(S, { tone: W(r.status), children: r.status_label }),
          r.type === "order" && /* @__PURE__ */ e(S, { tone: W(r.payment_status), children: r.payment_label }),
          r.type === "order" && r.fulfillment_status !== "not_required" && /* @__PURE__ */ e(S, { tone: W(r.fulfillment_status), children: r.fulfillment_label })
        ] })
      }
    ),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Items") }) }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border", children: r.items.map((t) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-1 cm:py-3 cm:first:pt-0 cm:sm:grid-cols-[1fr_auto] cm:sm:gap-4", children: [
              /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
                /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                  t.product_href ? /* @__PURE__ */ e(z, { href: u(t.product_href), className: "cm:hover:underline", children: t.name }) : t.name,
                  t.variant_title && /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                    " · ",
                    t.variant_title
                  ] })
                ] }),
                t.details.map((m) => /* @__PURE__ */ e("p", { className: "cm:text-sm", children: m }, m)),
                /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  t.sku && /* @__PURE__ */ n(P, { children: [
                    a("SKU :sku", { sku: t.sku }),
                    " · "
                  ] }),
                  t.price_source.label,
                  t.requires_shipping && r.fulfillment_status !== "not_required" && /* @__PURE__ */ n(P, { children: [
                    " · ",
                    a("shipped :done/:total", { done: t.fulfilled_quantity, total: t.quantity })
                  ] }),
                  t.refunded_quantity > 0 && /* @__PURE__ */ n(P, { children: [
                    " · ",
                    a("refunded :count", { count: t.refunded_quantity })
                  ] })
                ] }),
                t.components.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:mt-1 cm:text-xs cm:text-muted-foreground", children: t.components.map((m, le) => /* @__PURE__ */ n("li", { children: [
                  m.quantity,
                  " × ",
                  m.name
                ] }, le)) })
              ] }),
              /* @__PURE__ */ n("div", { className: "cm:text-sm cm:sm:text-right", children: [
                /* @__PURE__ */ n("p", { children: [
                  t.quantity,
                  " × ",
                  t.regular_unit_price && /* @__PURE__ */ e("del", { className: "cm:text-muted-foreground", children: t.regular_unit_price }),
                  " ",
                  t.unit_price_formatted
                ] }),
                t.discount && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  "−",
                  t.discount
                ] }),
                /* @__PURE__ */ e("p", { className: "cm:font-medium", children: t.total })
              ] })
            ] }, t.id)) }),
            /* @__PURE__ */ n("dl", { className: "cm:grid cm:gap-1 cm:border-t cm:pt-3 cm:text-sm", children: [
              /* @__PURE__ */ e(q, { label: a("Subtotal"), value: r.totals.subtotal }),
              r.adjustments.filter((t) => t.kind !== "tax").map((t, m) => /* @__PURE__ */ e(q, { label: `${t.label}${t.code ? ` (${t.code})` : ""}`, value: t.amount, muted: !0 }, m)),
              r.totals.shipping !== null && /* @__PURE__ */ e(q, { label: `${a("Shipping")}${r.shipping_method?.label ? ` · ${r.shipping_method.label}` : ""}`, value: r.totals.shipping }),
              r.adjustments.filter((t) => t.kind === "tax").map((t, m) => /* @__PURE__ */ e(q, { label: `${t.label}${t.included ? " " + a("(included)") : ""}`, value: t.amount, muted: !0 }, `t${m}`)),
              /* @__PURE__ */ e(q, { label: a("Total"), value: r.totals.total, strong: !0 }),
              r.type === "order" && /* @__PURE__ */ e(q, { label: a("Paid"), value: r.totals.paid, muted: !0 }),
              r.totals.refunded && /* @__PURE__ */ e(q, { label: a("Refunded"), value: `−${r.totals.refunded}`, muted: !0 }),
              r.totals.deposit && /* @__PURE__ */ e(q, { label: a("Deposit asked"), value: r.totals.deposit, muted: !0 }),
              r.totals.balance && /* @__PURE__ */ e(q, { label: r.totals.balance_due_at ? a("Balance, due :date", { date: k(r.totals.balance_due_at) }) : a("Balance"), value: r.totals.balance })
            ] })
          ] })
        ] }),
        (r.payments.length > 0 || r.confirmations.length > 0) && /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Payments") }) }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            r.payments.map((t) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
              /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                  t.method,
                  " · ",
                  t.amount
                ] }),
                /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  t.reference && /* @__PURE__ */ n(P, { children: [
                    a("Ref :reference", { reference: t.reference }),
                    " · "
                  ] }),
                  t.paid_at ? a("Paid :date", { date: k(t.paid_at) }) : t.expires_at ? a("Due :date", { date: k(t.expires_at) }) : "",
                  t.refunded && " · " + a("refunded :amount", { amount: t.refunded })
                ] })
              ] }),
              /* @__PURE__ */ e(S, { tone: W(t.status), children: t.status.replace(/_/g, " ") })
            ] }, t.id)),
            r.confirmations.map((t) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-dashed cm:p-3", children: [
              /* @__PURE__ */ n("span", { children: [
                a("Confirmation from :sender", { sender: t.sender_name + (t.sender_bank ? ` (${t.sender_bank})` : "") }),
                " · ",
                t.amount,
                t.proof_url && /* @__PURE__ */ n(P, { children: [
                  " · ",
                  /* @__PURE__ */ e("a", { href: t.proof_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: a("proof") })
                ] })
              ] }),
              /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ e(S, { tone: t.status === "approved" ? "ok" : t.status === "rejected" ? "error" : "warning", children: t.status }),
                t.review && /* @__PURE__ */ e(pe, { confirmation: t.review })
              ] })
            ] }, t.id))
          ] })
        ] }),
        r.shipments.length > 0 && /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Shipments") }) }),
          /* @__PURE__ */ e(x, { className: "cm:grid cm:gap-2 cm:text-sm", children: r.shipments.map((t) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between", children: [
              /* @__PURE__ */ n("span", { className: "cm:font-medium", children: [
                t.courier,
                t.service ? ` ${t.service}` : "",
                t.tracking_number && /* @__PURE__ */ n(P, { children: [
                  " · ",
                  t.tracking_url ? /* @__PURE__ */ e("a", { href: t.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: t.tracking_number }) : t.tracking_number
                ] })
              ] }),
              /* @__PURE__ */ e(S, { tone: W(t.status), children: t.status.replace(/_/g, " ") })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              t.items.map((m) => `${m.quantity} × ${m.name}`).join(", "),
              " · ",
              a("shipped :date", { date: k(t.shipped_at) }),
              t.delivered_at ? " · " + a("delivered :date", { date: k(t.delivered_at) }) : ""
            ] }),
            h.shipments && t.status !== "delivered" && /* @__PURE__ */ e("div", { children: /* @__PURE__ */ e(o, { size: "sm", variant: "outline", onClick: () => y.post(u(`${p}/shipments/${t.id}/delivered`), {}, { preserveScroll: !0 }), children: a("Mark delivered") }) })
          ] }, t.id)) })
        ] }),
        r.downloads.length > 0 && /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Downloads") }) }),
          /* @__PURE__ */ e(x, { className: "cm:grid cm:gap-2 cm:text-sm", children: r.downloads.map((t) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("span", { children: [
              /* @__PURE__ */ e("span", { className: "cm:font-medium", children: t.name }),
              " · ",
              a(":count downloaded", { count: t.count }),
              t.remaining !== null ? " · " + a(":count left", { count: t.remaining }) : "",
              t.expires_at ? " · " + a("until :date", { date: k(t.expires_at) }) : ""
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ e(S, { tone: t.state === "active" ? "ok" : "warning", children: t.state.replace("_", " ") }),
              h.edit && ["resend", "extend", "reset", "revoke"].map((m) => /* @__PURE__ */ e(o, { size: "sm", variant: "ghost", onClick: () => y.post(u(`${p}/downloads/${t.id}`), { action: m }, { preserveScroll: !0 }), children: { resend: a("Resend"), extend: a("+7 days"), reset: a("Reset count"), revoke: a("Revoke") }[m] }, m))
            ] })
          ] }, t.id)) })
        ] }),
        r.refunds.length > 0 && /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Refunds") }) }),
          /* @__PURE__ */ e(x, { className: "cm:grid cm:gap-1 cm:text-sm", children: r.refunds.map((t) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ n("span", { children: [
                t.amount,
                " · ",
                k(t.created_at),
                t.reason ? ` · ${t.reason}` : "",
                t.restock ? " · " + a("restocked") : ""
              ] }),
              t.status === "pending" && /* @__PURE__ */ e(S, { tone: "warning", children: t.stale ? a("Not confirmed") : a("Waiting for the provider") }),
              t.status === "failed" && /* @__PURE__ */ e(S, { tone: "error", children: a("Not made") })
            ] }),
            t.status === "pending" && t.stale && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
              /* @__PURE__ */ e("p", { children: a("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
              h.refund && /* @__PURE__ */ n("span", { className: "cm:flex cm:gap-2", children: [
                /* @__PURE__ */ e(o, { size: "sm", variant: "outline", onClick: () => y.post(u(`${p}/refunds/${t.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: a("It went through") }),
                /* @__PURE__ */ e(o, { size: "sm", variant: "ghost", onClick: () => y.post(u(`${p}/refunds/${t.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: a("It didn't") })
              ] })
            ] })
          ] }, t.id)) })
        ] }),
        A.map((t) => {
          const m = ce[t.key];
          return m ? /* @__PURE__ */ n(b, { children: [
            /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: t.label }) }),
            /* @__PURE__ */ e(x, { children: /* @__PURE__ */ e(m, { order: r, data: t.data }) })
          ] }, t.key) : null;
        }),
        /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Timeline") }) }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-4", children: [
            h.edit && /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-2", onSubmit: (t) => {
              t.preventDefault(), I.post(u(`${p}/notes`), { preserveScroll: !0, onSuccess: () => I.reset() });
            }, children: [
              /* @__PURE__ */ e(f, { htmlFor: "o-note", className: "cm:sr-only", children: a("Note") }),
              /* @__PURE__ */ e(C, { id: "o-note", placeholder: a("Add a note…"), value: I.data.message, onChange: (t) => I.setData("message", t.target.value) }),
              /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
                /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                  /* @__PURE__ */ e(v, { checked: I.data.customer, onCheckedChange: (t) => I.setData("customer", t === !0) }),
                  " ",
                  a("Send to the customer")
                ] }),
                /* @__PURE__ */ e(o, { size: "sm", type: "submit", disabled: I.processing || I.data.message.trim() === "", children: a("Add note") })
              ] })
            ] }),
            /* @__PURE__ */ e("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: r.timeline.map((t) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: t.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
              /* @__PURE__ */ e("span", { className: "cm:whitespace-pre-line", children: t.message }),
              /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
                k(t.created_at),
                " · ",
                t.actor ?? t.source,
                t.visibility === "customer" ? " · " + a("to the customer") : ""
              ] })
            ] }, t.id)) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Customer") }) }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            /* @__PURE__ */ e("p", { className: "cm:font-medium", children: r.customer.href ? /* @__PURE__ */ e(z, { href: u(r.customer.href), className: "cm:hover:underline", children: r.customer.name ?? r.customer.email }) : r.customer.name ?? r.customer.email }),
            r.customer.email && /* @__PURE__ */ e("a", { href: `mailto:${r.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: r.customer.email }),
            r.customer.phone && /* @__PURE__ */ e("a", { href: `https://wa.me/${r.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: r.customer.phone }),
            r.customer.guest && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: a("No account yet: the order joins theirs when they sign in with this email") })
          ] })
        ] }),
        /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ n(_, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between", children: [
            /* @__PURE__ */ e(g, { children: a("Addresses") }),
            h.edit_addresses && /* @__PURE__ */ e(o, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(z, { href: u(`${p}/addresses`), children: a("Edit") }) })
          ] }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            r.pickup && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Pickup") }),
              /* @__PURE__ */ n("p", { children: [
                r.pickup.name,
                /* @__PURE__ */ e("br", {}),
                r.pickup.address
              ] }),
              r.pickup.ready_at && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: a("Ready for pickup since :date", { date: k(r.pickup.ready_at) }) })
            ] }),
            r.shipping_address_text && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Shipping") }),
              /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: r.shipping_address_text }),
              r.shipping_pin?.thumbnail && /* @__PURE__ */ e(ke, { thumbnail: r.shipping_pin.thumbnail, label: a("Delivery pin") }),
              r.shipping_pin && /* @__PURE__ */ n("p", { className: "cm:mt-1", children: [
                /* @__PURE__ */ e("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: r.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: a("Open in Google Maps") }),
                r.shipping_pin.source && /* @__PURE__ */ e("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: r.shipping_pin.source === "gps" ? a("Pin from the customer's location") : r.shipping_pin.source === "geocoded" ? a("Pin from the address, confirmed by the customer") : a("Pin placed by the customer") })
              ] })
            ] }),
            r.billing_address_text && r.billing_address_text !== r.shipping_address_text && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Billing") }),
              /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: r.billing_address_text })
            ] }),
            r.dropship && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Dropshipper") }),
              /* @__PURE__ */ n("p", { children: [
                r.dropship.name,
                " · ",
                r.dropship.phone
              ] })
            ] }),
            !r.shipping_address_text && !r.billing_address_text && !r.pickup && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: a("No address.") })
          ] })
        ] }),
        (r.customer_note || r.fields && Object.keys(r.fields).length > 0) && /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("From the customer") }) }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            r.customer_note && /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: r.customer_note }),
            r.fields && Object.entries(r.fields).map(([t, m]) => /* @__PURE__ */ n("p", { children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                t.replace(/_/g, " "),
                ":"
              ] }),
              " ",
              String(m ?? "")
            ] }, t))
          ] })
        ] }),
        /* @__PURE__ */ n(b, { children: [
          /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(g, { children: a("Details") }) }),
          /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            r.payment_method_title && /* @__PURE__ */ e("p", { children: a("Payment: :method", { method: r.payment_method_title }) }),
            r.expires_at && r.payment_status === "unpaid" && /* @__PURE__ */ e("p", { children: a("Pay before :date", { date: k(r.expires_at) }) }),
            r.paid_at && /* @__PURE__ */ e("p", { children: a("Paid :date", { date: k(r.paid_at) }) }),
            r.completed_at && /* @__PURE__ */ e("p", { children: a("Completed :date", { date: k(r.completed_at) }) }),
            r.cancelled_at && /* @__PURE__ */ n("p", { children: [
              a("Cancelled :date", { date: k(r.cancelled_at) }),
              r.cancel_reason ? ` — ${r.cancel_reason}` : ""
            ] }),
            r.quote_valid_until && /* @__PURE__ */ e("p", { children: a("Quote valid until :date", { date: k(r.quote_valid_until) }) }),
            r.documents.length > 0 && /* @__PURE__ */ e("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: r.documents.map((t) => /* @__PURE__ */ e(o, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ n("a", { href: t.url, target: "_blank", rel: "noreferrer", children: [
              t.label,
              t.number ? ` ${t.number}` : ""
            ] }) }, t.type)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e(d, { open: F !== null, onOpenChange: (t) => !t && $(null), children: /* @__PURE__ */ n(R, { children: [
      /* @__PURE__ */ n(B, { children: [
        /* @__PURE__ */ e(L, { children: F?.to === "cancelled" ? a("Cancel this order?") : a("Put this order on hold?") }),
        /* @__PURE__ */ e(j, { children: F?.to === "cancelled" ? a("Stock, flash sale quantities and voucher uses are given back.") : a("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(f, { htmlFor: "o-reason", children: a("Reason (on the timeline)") }),
        /* @__PURE__ */ e(D, { id: "o-reason", value: c, onChange: (t) => N(t.target.value) })
      ] }),
      /* @__PURE__ */ n(l, { children: [
        /* @__PURE__ */ e(o, { variant: "outline", onClick: () => $(null), children: a("Back") }),
        /* @__PURE__ */ e(o, { onClick: () => F && ae(F.to, c), children: a("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ e(d, { open: M, onOpenChange: w, children: /* @__PURE__ */ n(R, { children: [
      /* @__PURE__ */ n(B, { children: [
        /* @__PURE__ */ e(L, { children: a("Mark as paid") }),
        /* @__PURE__ */ e(j, { children: a("Record a payment you received outside the store (:amount).", { amount: r.totals.total }) })
      ] }),
      /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (t) => {
        t.preventDefault(), T.post(u(`${p}/mark-paid`), { preserveScroll: !0, onSuccess: () => w(!1) });
      }, children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(f, { htmlFor: "p-ref", children: a("Reference") }),
          /* @__PURE__ */ e(D, { id: "p-ref", value: T.data.reference, onChange: (t) => T.setData("reference", t.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(f, { htmlFor: "p-date", children: a("Paid on") }),
          /* @__PURE__ */ e(D, { id: "p-date", type: "datetime-local", value: T.data.paid_at, onChange: (t) => T.setData("paid_at", t.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(f, { htmlFor: "p-acc", children: a("Into account") }),
          /* @__PURE__ */ e(D, { id: "p-acc", value: T.data.account, onChange: (t) => T.setData("account", t.target.value) })
        ] }),
        /* @__PURE__ */ e(l, { children: /* @__PURE__ */ e(o, { type: "submit", disabled: T.processing, children: a("Record payment") }) })
      ] })
    ] }) }),
    E && /* @__PURE__ */ e(_e, { order: r, couriers: i.couriers, onClose: () => H(!1) }),
    Z && /* @__PURE__ */ e(Ne, { order: r, onClose: () => ee(!1) }),
    ie
  ] });
}
function q({ label: i, value: r, muted: s, strong: h }) {
  return /* @__PURE__ */ n("div", { className: `cm:flex cm:justify-between cm:gap-4 ${s ? "cm:text-muted-foreground" : ""} ${h ? "cm:text-base cm:font-semibold" : ""}`, children: [
    /* @__PURE__ */ e("dt", { children: i }),
    /* @__PURE__ */ e("dd", { children: r })
  ] });
}
function ke({ thumbnail: i, label: r }) {
  return /* @__PURE__ */ n("a", { href: i.url, target: "_blank", rel: "noopener noreferrer", "aria-label": r, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ e("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${i.offset_x}px)`, top: `calc(50% - ${i.offset_y}px)`, width: 768, height: 512 }, children: i.tiles.map((s) => /* @__PURE__ */ e("img", { src: s.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: s.left, top: s.top, width: 256, height: 256 } }, s.url)) }),
    /* @__PURE__ */ e("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ e("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    i.attribution && /* @__PURE__ */ e("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: i.attribution })
  ] });
}
export {
  De as default
};
