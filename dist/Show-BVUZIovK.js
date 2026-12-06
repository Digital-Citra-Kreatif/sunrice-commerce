import { i as I, b as t, c as E, j as n, t as a, a as m, M as ae, d as ne, u as ce, R as M, e as le, P as ie, S as w, F as $, n as de } from "./main-CAtX-zZD.js";
import { P as se } from "./PaymentConfirmationDialog-BOMscRRN.js";
function me({ order: d, couriers: r, onClose: _ }) {
  const { Dialog: o, DialogContent: F, DialogFooter: g, DialogHeader: f, DialogTitle: v, Button: h, Input: i, Label: y } = E, N = d.items.filter((c) => c.unfulfilled > 0), l = I.useForm({
    courier: r[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    items: N.map((c) => ({ order_item_id: c.id, quantity: c.unfulfilled }))
  }), k = l.errors;
  return /* @__PURE__ */ t(o, { open: !0, onOpenChange: (c) => !c && _(), children: /* @__PURE__ */ n(F, { children: [
    /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(v, { children: a("Add a shipment") }) }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (c) => {
      c.preventDefault(), l.post(m(`commerce/orders/${d.id}/shipments`), { preserveScroll: !0, onSuccess: _ });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-courier", children: a("Courier") }),
        /* @__PURE__ */ n("select", { id: "s-courier", className: "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", value: l.data.courier, onChange: (c) => l.setData("courier", c.target.value), children: [
          r.map((c) => /* @__PURE__ */ t("option", { value: c.key, children: c.name }, c.key)),
          /* @__PURE__ */ t("option", { value: "", children: a("Other…") })
        ] })
      ] }),
      l.data.courier === "" && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-name", children: a("Courier name") }),
        /* @__PURE__ */ t(i, { id: "s-name", value: l.data.courier_name, onChange: (c) => l.setData("courier_name", c.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-service", children: a("Service") }),
        /* @__PURE__ */ t(i, { id: "s-service", placeholder: a("REG, YES…"), value: l.data.service, onChange: (c) => l.setData("service", c.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-tracking", children: a("Tracking number") }),
        /* @__PURE__ */ t(i, { id: "s-tracking", value: l.data.tracking_number, onChange: (c) => l.setData("tracking_number", c.target.value) })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: a("In this parcel") }),
        N.map((c, q) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            c.name,
            c.variant_title ? ` · ${c.variant_title}` : "",
            " ",
            /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: a("(:count left)", { count: c.unfulfilled }) })
          ] }),
          /* @__PURE__ */ t(
            i,
            {
              type: "number",
              min: 0,
              max: c.unfulfilled,
              className: "cm:w-20",
              value: l.data.items[q].quantity,
              onChange: (P) => l.setData("items", l.data.items.map((R, B) => B === q ? { ...R, quantity: Number(P.target.value) } : R))
            }
          )
        ] }, c.id)),
        k.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: k.items })
      ] }),
      /* @__PURE__ */ n(g, { children: [
        /* @__PURE__ */ t(h, { type: "button", variant: "outline", onClick: _, children: a("Cancel") }),
        /* @__PURE__ */ t(h, { type: "submit", disabled: l.processing, children: a("Save shipment") })
      ] })
    ] })
  ] }) });
}
function oe({ order: d, onClose: r }) {
  const { Dialog: _, DialogContent: o, DialogFooter: F, DialogHeader: g, DialogTitle: f, DialogDescription: v, Button: h, Input: i, Label: y, Checkbox: N } = E, l = I.useForm({
    amount: d.totals.refundable,
    reason: "",
    restock: !1,
    items: d.items.map((u) => ({ order_item_id: u.id, quantity: 0 }))
  }), k = l.errors;
  return /* @__PURE__ */ t(_, { open: !0, onOpenChange: (u) => !u && r(), children: /* @__PURE__ */ n(o, { children: [
    /* @__PURE__ */ n(g, { children: [
      /* @__PURE__ */ t(f, { children: a("Refund") }),
      /* @__PURE__ */ t(v, { children: a("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (u) => {
      u.preventDefault(), l.post(m(`commerce/orders/${d.id}/refunds`), { preserveScroll: !0, onSuccess: r });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "r-amount", children: a("Amount") }),
        /* @__PURE__ */ t(ae, { id: "r-amount", value: l.data.amount, onChange: (u) => l.setData("amount", u) }),
        k.amount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: k.amount })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: a("Items returned (optional)") }),
        d.items.map((u, c) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            u.name,
            u.variant_title ? ` · ${u.variant_title}` : ""
          ] }),
          /* @__PURE__ */ t(
            i,
            {
              type: "number",
              min: 0,
              max: u.quantity - u.refunded_quantity,
              className: "cm:w-20",
              value: l.data.items[c].quantity,
              onChange: (q) => l.setData("items", l.data.items.map((P, R) => R === c ? { ...P, quantity: Number(q.target.value) } : P))
            }
          )
        ] }, u.id))
      ] }),
      /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ t(N, { checked: l.data.restock, onCheckedChange: (u) => l.setData("restock", u === !0) }),
        " ",
        a("Put the returned items back in stock")
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "r-reason", children: a("Reason") }),
        /* @__PURE__ */ t(i, { id: "r-reason", value: l.data.reason, onChange: (u) => l.setData("reason", u.target.value) })
      ] }),
      /* @__PURE__ */ n(F, { children: [
        /* @__PURE__ */ t(h, { type: "button", variant: "outline", onClick: r, children: a("Cancel") }),
        /* @__PURE__ */ t(h, { type: "submit", disabled: l.processing, children: a("Record refund") })
      ] })
    ] })
  ] }) });
}
const b = (d) => de(d), T = (d) => ({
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
})[d] ?? "neutral";
function ge(d) {
  const { order: r, transitions: _, can: o, panels: F } = d, {
    Card: g,
    CardContent: f,
    CardHeader: v,
    CardTitle: h,
    Button: i,
    Textarea: y,
    Label: N,
    Checkbox: l,
    Input: k,
    Dialog: u,
    DialogContent: c,
    DialogFooter: q,
    DialogHeader: P,
    DialogTitle: R,
    DialogDescription: B,
    DropdownMenu: Z,
    DropdownMenuTrigger: K,
    DropdownMenuContent: Y,
    DropdownMenuItem: J
  } = E, { Link: O, router: x } = I;
  ne(), ce([{ label: a("Shop"), href: m("commerce") }, { label: a("Orders"), href: m("commerce/orders") }, { label: r.number }]);
  const p = `commerce/orders/${r.id}`, [j, z] = M.useState(null), [H, L] = M.useState(""), [V, A] = M.useState(!1), [X, G] = M.useState(!1), [ee, Q] = M.useState(!1), D = I.useForm({ message: "", customer: !1 }), S = I.useForm({ reference: "", paid_at: "", account: "" }), te = le.orderPanels(), U = _.filter((e) => e.permission && e.allowed), W = (e, s) => x.post(m(`${p}/transition`), { to: e, reason: s ?? null }, { preserveScroll: !0, onFinish: () => z(null) });
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      ie,
      {
        title: r.type === "quote" ? a("Quote :number", { number: r.number }) : a("Order :number", { number: r.number }),
        description: /* @__PURE__ */ n($, { children: [
          a("Placed :date", { date: b(r.placed_at) }),
          " · ",
          r.channel_label ?? r.channel,
          r.trashed ? " · " + a("in the trash") : ""
        ] }),
        back: { href: m("commerce/orders"), label: a("Back to orders") },
        actions: /* @__PURE__ */ n($, { children: [
          U.length > 0 && /* @__PURE__ */ n(Z, { children: [
            /* @__PURE__ */ t(K, { asChild: !0, children: /* @__PURE__ */ t(i, { type: "button", variant: "outline", children: a("Change status") }) }),
            /* @__PURE__ */ t(Y, { align: "end", children: U.map((e) => /* @__PURE__ */ t(J, { variant: e.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              e.to === "cancelled" || e.to === "on_hold" ? (L(""), z(e)) : W(e.to);
            }, children: e.to === "cancelled" ? a("Cancel order…") : e.to === "on_hold" ? a("Put on hold…") : a("Mark :status", { status: e.label.toLowerCase() }) }, e.to)) })
          ] }),
          o.mark_paid && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => A(!0), children: a("Mark paid") }),
          o.pickup_ready && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => x.post(m(`${p}/pickup-ready`), {}, { preserveScroll: !0 }), children: a("Mark ready for pickup") }),
          o.picked_up && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => {
            window.confirm(a("Mark everything left as picked up by the customer?")) && x.post(m(`${p}/picked-up`), {}, { preserveScroll: !0 });
          }, children: a("Mark picked up") }),
          o.shipments && !r.pickup && r.items.some((e) => e.unfulfilled > 0) && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => G(!0), children: a("Add shipment") })
        ] }),
        primary: o.respond_quote ? /* @__PURE__ */ t(i, { asChild: !0, children: /* @__PURE__ */ t(O, { href: m(`${p}/quote`), children: r.status === "quoted" ? a("Edit quote") : a("Send a quote") }) }) : void 0,
        menu: [
          { label: a("Customer view"), href: r.storefront_url, external: !0 },
          ...o.edit_items ? [{ label: a("Edit items"), href: m(`${p}/edit`) }] : [],
          ...o.refund ? [{ label: a("Refund…"), onSelect: () => Q(!0) }] : [],
          ...o.send_link ? [{ label: a("Send payment link"), onSelect: () => x.post(m(`${p}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...o.delete && !r.trashed ? [{ label: a("Move to trash"), destructive: !0, group: a("Delete"), onSelect: () => {
            window.confirm(a("Move this order to the trash?")) && x.delete(m(p));
          } }] : [],
          ...o.delete && r.trashed ? [{ label: a("Restore"), group: a("Delete"), onSelect: () => x.post(m(`${p}/restore`)) }] : [],
          ...o.force_delete ? [{ label: a("Delete for good"), destructive: !0, group: a("Delete"), onSelect: () => {
            window.confirm(a("Delete this order for good? This can't be undone.")) && x.delete(m(`${p}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
          /* @__PURE__ */ t(w, { tone: T(r.status), children: r.status_label }),
          r.type === "order" && /* @__PURE__ */ t(w, { tone: T(r.payment_status), children: r.payment_label }),
          r.type === "order" && r.fulfillment_status !== "not_required" && /* @__PURE__ */ t(w, { tone: T(r.fulfillment_status), children: r.fulfillment_label })
        ] })
      }
    ),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Items") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: r.items.map((e) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-1 cm:py-3 cm:first:pt-0 cm:sm:grid-cols-[1fr_auto] cm:sm:gap-4", children: [
              /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
                /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                  e.product_href ? /* @__PURE__ */ t(O, { href: m(e.product_href), className: "cm:hover:underline", children: e.name }) : e.name,
                  e.variant_title && /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                    " · ",
                    e.variant_title
                  ] })
                ] }),
                e.details.map((s) => /* @__PURE__ */ t("p", { className: "cm:text-sm", children: s }, s)),
                /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  e.sku && /* @__PURE__ */ n($, { children: [
                    a("SKU :sku", { sku: e.sku }),
                    " · "
                  ] }),
                  e.price_source.label,
                  e.requires_shipping && r.fulfillment_status !== "not_required" && /* @__PURE__ */ n($, { children: [
                    " · ",
                    a("shipped :done/:total", { done: e.fulfilled_quantity, total: e.quantity })
                  ] }),
                  e.refunded_quantity > 0 && /* @__PURE__ */ n($, { children: [
                    " · ",
                    a("refunded :count", { count: e.refunded_quantity })
                  ] })
                ] }),
                e.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:mt-1 cm:text-xs cm:text-muted-foreground", children: e.components.map((s, re) => /* @__PURE__ */ n("li", { children: [
                  s.quantity,
                  " × ",
                  s.name
                ] }, re)) })
              ] }),
              /* @__PURE__ */ n("div", { className: "cm:text-sm cm:sm:text-right", children: [
                /* @__PURE__ */ n("p", { children: [
                  e.quantity,
                  " × ",
                  e.regular_unit_price && /* @__PURE__ */ t("del", { className: "cm:text-muted-foreground", children: e.regular_unit_price }),
                  " ",
                  e.unit_price_formatted
                ] }),
                e.discount && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  "−",
                  e.discount
                ] }),
                /* @__PURE__ */ t("p", { className: "cm:font-medium", children: e.total })
              ] })
            ] }, e.id)) }),
            /* @__PURE__ */ n("dl", { className: "cm:grid cm:gap-1 cm:border-t cm:pt-3 cm:text-sm", children: [
              /* @__PURE__ */ t(C, { label: a("Subtotal"), value: r.totals.subtotal }),
              r.adjustments.filter((e) => e.kind !== "tax").map((e, s) => /* @__PURE__ */ t(C, { label: `${e.label}${e.code ? ` (${e.code})` : ""}`, value: e.amount, muted: !0 }, s)),
              r.totals.shipping !== null && /* @__PURE__ */ t(C, { label: `${a("Shipping")}${r.shipping_method?.label ? ` · ${r.shipping_method.label}` : ""}`, value: r.totals.shipping }),
              r.adjustments.filter((e) => e.kind === "tax").map((e, s) => /* @__PURE__ */ t(C, { label: `${e.label}${e.included ? " " + a("(included)") : ""}`, value: e.amount, muted: !0 }, `t${s}`)),
              /* @__PURE__ */ t(C, { label: a("Total"), value: r.totals.total, strong: !0 }),
              r.type === "order" && /* @__PURE__ */ t(C, { label: a("Paid"), value: r.totals.paid, muted: !0 }),
              r.totals.refunded && /* @__PURE__ */ t(C, { label: a("Refunded"), value: `−${r.totals.refunded}`, muted: !0 }),
              r.totals.deposit && /* @__PURE__ */ t(C, { label: a("Deposit asked"), value: r.totals.deposit, muted: !0 }),
              r.totals.balance && /* @__PURE__ */ t(C, { label: r.totals.balance_due_at ? a("Balance, due :date", { date: b(r.totals.balance_due_at) }) : a("Balance"), value: r.totals.balance })
            ] })
          ] })
        ] }),
        (r.payments.length > 0 || r.confirmations.length > 0) && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Payments") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            r.payments.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
              /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                  e.method,
                  " · ",
                  e.amount
                ] }),
                /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  e.reference && /* @__PURE__ */ n($, { children: [
                    a("Ref :reference", { reference: e.reference }),
                    " · "
                  ] }),
                  e.paid_at ? a("Paid :date", { date: b(e.paid_at) }) : e.expires_at ? a("Due :date", { date: b(e.expires_at) }) : "",
                  e.refunded && " · " + a("refunded :amount", { amount: e.refunded })
                ] })
              ] }),
              /* @__PURE__ */ t(w, { tone: T(e.status), children: e.status.replace(/_/g, " ") })
            ] }, e.id)),
            r.confirmations.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-dashed cm:p-3", children: [
              /* @__PURE__ */ n("span", { children: [
                a("Confirmation from :sender", { sender: e.sender_name + (e.sender_bank ? ` (${e.sender_bank})` : "") }),
                " · ",
                e.amount,
                e.proof_url && /* @__PURE__ */ n($, { children: [
                  " · ",
                  /* @__PURE__ */ t("a", { href: e.proof_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: a("proof") })
                ] })
              ] }),
              /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ t(w, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "error" : "warning", children: e.status }),
                e.review && /* @__PURE__ */ t(se, { confirmation: e.review })
              ] })
            ] }, e.id))
          ] })
        ] }),
        r.shipments.length > 0 && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Shipments") }) }),
          /* @__PURE__ */ t(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: r.shipments.map((e) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between", children: [
              /* @__PURE__ */ n("span", { className: "cm:font-medium", children: [
                e.courier,
                e.service ? ` ${e.service}` : "",
                e.tracking_number && /* @__PURE__ */ n($, { children: [
                  " · ",
                  e.tracking_url ? /* @__PURE__ */ t("a", { href: e.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: e.tracking_number }) : e.tracking_number
                ] })
              ] }),
              /* @__PURE__ */ t(w, { tone: T(e.status), children: e.status.replace(/_/g, " ") })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              e.items.map((s) => `${s.quantity} × ${s.name}`).join(", "),
              " · ",
              a("shipped :date", { date: b(e.shipped_at) }),
              e.delivered_at ? " · " + a("delivered :date", { date: b(e.delivered_at) }) : ""
            ] }),
            o.shipments && e.status !== "delivered" && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => x.post(m(`${p}/shipments/${e.id}/delivered`), {}, { preserveScroll: !0 }), children: a("Mark delivered") }) })
          ] }, e.id)) })
        ] }),
        r.downloads.length > 0 && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Downloads") }) }),
          /* @__PURE__ */ t(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: r.downloads.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("span", { children: [
              /* @__PURE__ */ t("span", { className: "cm:font-medium", children: e.name }),
              " · ",
              a(":count downloaded", { count: e.count }),
              e.remaining !== null ? " · " + a(":count left", { count: e.remaining }) : "",
              e.expires_at ? " · " + a("until :date", { date: b(e.expires_at) }) : ""
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ t(w, { tone: e.state === "active" ? "ok" : "warning", children: e.state.replace("_", " ") }),
              o.edit && ["resend", "extend", "reset", "revoke"].map((s) => /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => x.post(m(`${p}/downloads/${e.id}`), { action: s }, { preserveScroll: !0 }), children: { resend: a("Resend"), extend: a("+7 days"), reset: a("Reset count"), revoke: a("Revoke") }[s] }, s))
            ] })
          ] }, e.id)) })
        ] }),
        r.refunds.length > 0 && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Refunds") }) }),
          /* @__PURE__ */ t(f, { className: "cm:grid cm:gap-1 cm:text-sm", children: r.refunds.map((e) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ n("span", { children: [
                e.amount,
                " · ",
                b(e.created_at),
                e.reason ? ` · ${e.reason}` : "",
                e.restock ? " · " + a("restocked") : ""
              ] }),
              e.status === "pending" && /* @__PURE__ */ t(w, { tone: "warning", children: e.stale ? a("Not confirmed") : a("Waiting for the provider") }),
              e.status === "failed" && /* @__PURE__ */ t(w, { tone: "error", children: a("Not made") })
            ] }),
            e.status === "pending" && e.stale && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
              /* @__PURE__ */ t("p", { children: a("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
              o.refund && /* @__PURE__ */ n("span", { className: "cm:flex cm:gap-2", children: [
                /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => x.post(m(`${p}/refunds/${e.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: a("It went through") }),
                /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => x.post(m(`${p}/refunds/${e.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: a("It didn't") })
              ] })
            ] })
          ] }, e.id)) })
        ] }),
        F.map((e) => {
          const s = te[e.key];
          return s ? /* @__PURE__ */ n(g, { children: [
            /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: e.label }) }),
            /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(s, { order: r, data: e.data }) })
          ] }, e.key) : null;
        }),
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Timeline") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-4", children: [
            o.edit && /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-2", onSubmit: (e) => {
              e.preventDefault(), D.post(m(`${p}/notes`), { preserveScroll: !0, onSuccess: () => D.reset() });
            }, children: [
              /* @__PURE__ */ t(N, { htmlFor: "o-note", className: "cm:sr-only", children: a("Note") }),
              /* @__PURE__ */ t(y, { id: "o-note", placeholder: a("Add a note…"), value: D.data.message, onChange: (e) => D.setData("message", e.target.value) }),
              /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
                /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                  /* @__PURE__ */ t(l, { checked: D.data.customer, onCheckedChange: (e) => D.setData("customer", e === !0) }),
                  " ",
                  a("Send to the customer")
                ] }),
                /* @__PURE__ */ t(i, { size: "sm", type: "submit", disabled: D.processing || D.data.message.trim() === "", children: a("Add note") })
              ] })
            ] }),
            /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: r.timeline.map((e) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: e.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
              /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: e.message }),
              /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
                b(e.created_at),
                " · ",
                e.actor ?? e.source,
                e.visibility === "customer" ? " · " + a("to the customer") : ""
              ] })
            ] }, e.id)) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Customer") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            /* @__PURE__ */ t("p", { className: "cm:font-medium", children: r.customer.href ? /* @__PURE__ */ t(O, { href: m(r.customer.href), className: "cm:hover:underline", children: r.customer.name ?? r.customer.email }) : r.customer.name ?? r.customer.email }),
            r.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${r.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: r.customer.email }),
            r.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${r.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: r.customer.phone }),
            r.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: a("No account yet: the order joins theirs when they sign in with this email") })
          ] })
        ] }),
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ n(v, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between", children: [
            /* @__PURE__ */ t(h, { children: a("Addresses") }),
            o.edit_addresses && /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(O, { href: m(`${p}/addresses`), children: a("Edit") }) })
          ] }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            r.pickup && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Pickup") }),
              /* @__PURE__ */ n("p", { children: [
                r.pickup.name,
                /* @__PURE__ */ t("br", {}),
                r.pickup.address
              ] }),
              r.pickup.ready_at && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("Ready for pickup since :date", { date: b(r.pickup.ready_at) }) })
            ] }),
            r.shipping_address_text && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Shipping") }),
              /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: r.shipping_address_text }),
              r.shipping_pin?.thumbnail && /* @__PURE__ */ t(ue, { thumbnail: r.shipping_pin.thumbnail, label: a("Delivery pin") }),
              r.shipping_pin && /* @__PURE__ */ n("p", { className: "cm:mt-1", children: [
                /* @__PURE__ */ t("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: r.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: a("Open in Google Maps") }),
                r.shipping_pin.source && /* @__PURE__ */ t("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: r.shipping_pin.source === "gps" ? a("Pin from the customer's location") : r.shipping_pin.source === "geocoded" ? a("Pin from the address, confirmed by the customer") : a("Pin placed by the customer") })
              ] })
            ] }),
            r.billing_address_text && r.billing_address_text !== r.shipping_address_text && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Billing") }),
              /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: r.billing_address_text })
            ] }),
            r.dropship && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: a("Dropshipper") }),
              /* @__PURE__ */ n("p", { children: [
                r.dropship.name,
                " · ",
                r.dropship.phone
              ] })
            ] }),
            !r.shipping_address_text && !r.billing_address_text && !r.pickup && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("No address.") })
          ] })
        ] }),
        (r.customer_note || r.fields && Object.keys(r.fields).length > 0) && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("From the customer") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            r.customer_note && /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: r.customer_note }),
            r.fields && Object.entries(r.fields).map(([e, s]) => /* @__PURE__ */ n("p", { children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                e.replace(/_/g, " "),
                ":"
              ] }),
              " ",
              String(s ?? "")
            ] }, e))
          ] })
        ] }),
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(h, { children: a("Details") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            r.payment_method_title && /* @__PURE__ */ t("p", { children: a("Payment: :method", { method: r.payment_method_title }) }),
            r.expires_at && r.payment_status === "unpaid" && /* @__PURE__ */ t("p", { children: a("Pay before :date", { date: b(r.expires_at) }) }),
            r.paid_at && /* @__PURE__ */ t("p", { children: a("Paid :date", { date: b(r.paid_at) }) }),
            r.completed_at && /* @__PURE__ */ t("p", { children: a("Completed :date", { date: b(r.completed_at) }) }),
            r.cancelled_at && /* @__PURE__ */ n("p", { children: [
              a("Cancelled :date", { date: b(r.cancelled_at) }),
              r.cancel_reason ? ` — ${r.cancel_reason}` : ""
            ] }),
            r.quote_valid_until && /* @__PURE__ */ t("p", { children: a("Quote valid until :date", { date: b(r.quote_valid_until) }) }),
            r.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: r.documents.map((e) => /* @__PURE__ */ t(i, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ n("a", { href: e.url, target: "_blank", rel: "noreferrer", children: [
              e.label,
              e.number ? ` ${e.number}` : ""
            ] }) }, e.type)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(u, { open: j !== null, onOpenChange: (e) => !e && z(null), children: /* @__PURE__ */ n(c, { children: [
      /* @__PURE__ */ n(P, { children: [
        /* @__PURE__ */ t(R, { children: j?.to === "cancelled" ? a("Cancel this order?") : a("Put this order on hold?") }),
        /* @__PURE__ */ t(B, { children: j?.to === "cancelled" ? a("Stock, flash sale quantities and voucher uses are given back.") : a("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "o-reason", children: a("Reason (on the timeline)") }),
        /* @__PURE__ */ t(k, { id: "o-reason", value: H, onChange: (e) => L(e.target.value) })
      ] }),
      /* @__PURE__ */ n(q, { children: [
        /* @__PURE__ */ t(i, { variant: "outline", onClick: () => z(null), children: a("Back") }),
        /* @__PURE__ */ t(i, { onClick: () => j && W(j.to, H), children: a("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(u, { open: V, onOpenChange: A, children: /* @__PURE__ */ n(c, { children: [
      /* @__PURE__ */ n(P, { children: [
        /* @__PURE__ */ t(R, { children: a("Mark as paid") }),
        /* @__PURE__ */ t(B, { children: a("Record a payment you received outside the store (:amount).", { amount: r.totals.total }) })
      ] }),
      /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), S.post(m(`${p}/mark-paid`), { preserveScroll: !0, onSuccess: () => A(!1) });
      }, children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(N, { htmlFor: "p-ref", children: a("Reference") }),
          /* @__PURE__ */ t(k, { id: "p-ref", value: S.data.reference, onChange: (e) => S.setData("reference", e.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(N, { htmlFor: "p-date", children: a("Paid on") }),
          /* @__PURE__ */ t(k, { id: "p-date", type: "datetime-local", value: S.data.paid_at, onChange: (e) => S.setData("paid_at", e.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(N, { htmlFor: "p-acc", children: a("Into account") }),
          /* @__PURE__ */ t(k, { id: "p-acc", value: S.data.account, onChange: (e) => S.setData("account", e.target.value) })
        ] }),
        /* @__PURE__ */ t(q, { children: /* @__PURE__ */ t(i, { type: "submit", disabled: S.processing, children: a("Record payment") }) })
      ] })
    ] }) }),
    X && /* @__PURE__ */ t(me, { order: r, couriers: d.couriers, onClose: () => G(!1) }),
    ee && /* @__PURE__ */ t(oe, { order: r, onClose: () => Q(!1) })
  ] });
}
function C({ label: d, value: r, muted: _, strong: o }) {
  return /* @__PURE__ */ n("div", { className: `cm:flex cm:justify-between cm:gap-4 ${_ ? "cm:text-muted-foreground" : ""} ${o ? "cm:text-base cm:font-semibold" : ""}`, children: [
    /* @__PURE__ */ t("dt", { children: d }),
    /* @__PURE__ */ t("dd", { children: r })
  ] });
}
function ue({ thumbnail: d, label: r }) {
  return /* @__PURE__ */ n("a", { href: d.url, target: "_blank", rel: "noopener noreferrer", "aria-label": r, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ t("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${d.offset_x}px)`, top: `calc(50% - ${d.offset_y}px)`, width: 768, height: 512 }, children: d.tiles.map((_) => /* @__PURE__ */ t("img", { src: _.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: _.left, top: _.top, width: 256, height: 256 } }, _.url)) }),
    /* @__PURE__ */ t("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ t("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    d.attribution && /* @__PURE__ */ t("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: d.attribution })
  ] });
}
export {
  ge as default
};
