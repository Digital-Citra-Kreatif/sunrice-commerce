import { i as I, b as t, c as E, j as n, t as r, a as s, M as ae, d as ne, u as ce, R as M, e as le, P as ie, S as C, F as $, n as de } from "./main-rIBSsQkt.js";
import { P as se } from "./PaymentConfirmationDialog-C4YNjKoL.js";
function me({ order: h, couriers: a, onClose: k }) {
  const { Dialog: m, DialogContent: P, DialogFooter: g, DialogHeader: f, DialogTitle: v, Button: u, Input: i, Label: y } = E, x = h.items.filter((c) => c.unfulfilled > 0), l = I.useForm({
    courier: a[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    items: x.map((c) => ({ order_item_id: c.id, quantity: c.unfulfilled }))
  }), N = l.errors;
  return /* @__PURE__ */ t(m, { open: !0, onOpenChange: (c) => !c && k(), children: /* @__PURE__ */ n(P, { children: [
    /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(v, { children: r("Add a shipment") }) }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (c) => {
      c.preventDefault(), l.post(s(`commerce/orders/${h.id}/shipments`), { preserveScroll: !0, onSuccess: k });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-courier", children: r("Courier") }),
        /* @__PURE__ */ n("select", { id: "s-courier", className: "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", value: l.data.courier, onChange: (c) => l.setData("courier", c.target.value), children: [
          a.map((c) => /* @__PURE__ */ t("option", { value: c.key, children: c.name }, c.key)),
          /* @__PURE__ */ t("option", { value: "", children: r("Other…") })
        ] })
      ] }),
      l.data.courier === "" && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-name", children: r("Courier name") }),
        /* @__PURE__ */ t(i, { id: "s-name", value: l.data.courier_name, onChange: (c) => l.setData("courier_name", c.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-service", children: r("Service") }),
        /* @__PURE__ */ t(i, { id: "s-service", placeholder: r("REG, YES…"), value: l.data.service, onChange: (c) => l.setData("service", c.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "s-tracking", children: r("Tracking number") }),
        /* @__PURE__ */ t(i, { id: "s-tracking", value: l.data.tracking_number, onChange: (c) => l.setData("tracking_number", c.target.value) })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: r("In this parcel") }),
        x.map((c, q) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            c.name,
            c.variant_title ? ` · ${c.variant_title}` : "",
            " ",
            /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: r("(:count left)", { count: c.unfulfilled }) })
          ] }),
          /* @__PURE__ */ t(
            i,
            {
              type: "number",
              min: 0,
              max: c.unfulfilled,
              className: "cm:w-20",
              value: l.data.items[q].quantity,
              onChange: (R) => l.setData("items", l.data.items.map((F, O) => O === q ? { ...F, quantity: Number(R.target.value) } : F))
            }
          )
        ] }, c.id)),
        N.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: N.items })
      ] }),
      /* @__PURE__ */ n(g, { children: [
        /* @__PURE__ */ t(u, { type: "button", variant: "outline", onClick: k, children: r("Cancel") }),
        /* @__PURE__ */ t(u, { type: "submit", disabled: l.processing, children: r("Save shipment") })
      ] })
    ] })
  ] }) });
}
function oe({ order: h, onClose: a }) {
  const { Dialog: k, DialogContent: m, DialogFooter: P, DialogHeader: g, DialogTitle: f, DialogDescription: v, Button: u, Input: i, Label: y, Checkbox: x } = E, l = I.useForm({
    amount: h.totals.refundable,
    reason: "",
    restock: !1,
    items: h.items.map((o) => ({ order_item_id: o.id, quantity: 0 }))
  }), N = l.errors;
  return /* @__PURE__ */ t(k, { open: !0, onOpenChange: (o) => !o && a(), children: /* @__PURE__ */ n(m, { children: [
    /* @__PURE__ */ n(g, { children: [
      /* @__PURE__ */ t(f, { children: r("Refund") }),
      /* @__PURE__ */ t(v, { children: r("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (o) => {
      o.preventDefault(), l.post(s(`commerce/orders/${h.id}/refunds`), { preserveScroll: !0, onSuccess: a });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "r-amount", children: r("Amount") }),
        /* @__PURE__ */ t(ae, { id: "r-amount", value: l.data.amount, onChange: (o) => l.setData("amount", o) }),
        N.amount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: N.amount })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: r("Items returned (optional)") }),
        h.items.map((o, c) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            o.name,
            o.variant_title ? ` · ${o.variant_title}` : ""
          ] }),
          /* @__PURE__ */ t(
            i,
            {
              type: "number",
              min: 0,
              max: o.quantity - o.refunded_quantity,
              className: "cm:w-20",
              value: l.data.items[c].quantity,
              onChange: (q) => l.setData("items", l.data.items.map((R, F) => F === c ? { ...R, quantity: Number(q.target.value) } : R))
            }
          )
        ] }, o.id))
      ] }),
      /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ t(x, { checked: l.data.restock, onCheckedChange: (o) => l.setData("restock", o === !0) }),
        " ",
        r("Put the returned items back in stock")
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(y, { htmlFor: "r-reason", children: r("Reason") }),
        /* @__PURE__ */ t(i, { id: "r-reason", value: l.data.reason, onChange: (o) => l.setData("reason", o.target.value) })
      ] }),
      /* @__PURE__ */ n(P, { children: [
        /* @__PURE__ */ t(u, { type: "button", variant: "outline", onClick: a, children: r("Cancel") }),
        /* @__PURE__ */ t(u, { type: "submit", disabled: l.processing, children: r("Record refund") })
      ] })
    ] })
  ] }) });
}
const _ = (h) => de(h), T = (h) => ({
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
})[h] ?? "neutral";
function pe(h) {
  const { order: a, transitions: k, can: m, panels: P } = h, {
    Card: g,
    CardContent: f,
    CardHeader: v,
    CardTitle: u,
    Button: i,
    Textarea: y,
    Label: x,
    Checkbox: l,
    Input: N,
    Dialog: o,
    DialogContent: c,
    DialogFooter: q,
    DialogHeader: R,
    DialogTitle: F,
    DialogDescription: O,
    DropdownMenu: W,
    DropdownMenuTrigger: Y,
    DropdownMenuContent: J,
    DropdownMenuItem: V
  } = E, { Link: B, router: b } = I;
  ne(), ce([{ label: r("Shop"), href: s("commerce") }, { label: r("Orders"), href: s("commerce/orders") }, { label: a.number }]);
  const p = `commerce/orders/${a.id}`, [j, z] = M.useState(null), [H, L] = M.useState(""), [X, A] = M.useState(!1), [Z, G] = M.useState(!1), [ee, Q] = M.useState(!1), D = I.useForm({ message: "", customer: !1 }), S = I.useForm({ reference: "", paid_at: "", account: "" }), te = le.orderPanels(), U = k.filter((e) => e.permission && e.allowed), K = (e, d) => b.post(s(`${p}/transition`), { to: e, reason: d ?? null }, { preserveScroll: !0, onFinish: () => z(null) });
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      ie,
      {
        title: a.type === "quote" ? r("Quote :number", { number: a.number }) : r("Order :number", { number: a.number }),
        description: /* @__PURE__ */ n($, { children: [
          r("Placed :date", { date: _(a.placed_at) }),
          " · ",
          a.channel_label ?? a.channel,
          a.trashed ? " · " + r("in the trash") : ""
        ] }),
        back: { href: s("commerce/orders"), label: r("Back to orders") },
        actions: /* @__PURE__ */ n($, { children: [
          U.length > 0 && /* @__PURE__ */ n(W, { children: [
            /* @__PURE__ */ t(Y, { asChild: !0, children: /* @__PURE__ */ t(i, { type: "button", variant: "outline", children: r("Change status") }) }),
            /* @__PURE__ */ t(J, { align: "end", children: U.map((e) => /* @__PURE__ */ t(V, { variant: e.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              e.to === "cancelled" || e.to === "on_hold" ? (L(""), z(e)) : K(e.to);
            }, children: e.to === "cancelled" ? r("Cancel order…") : e.to === "on_hold" ? r("Put on hold…") : r("Mark :status", { status: e.label.toLowerCase() }) }, e.to)) })
          ] }),
          m.mark_paid && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => A(!0), children: r("Mark paid") }),
          m.pickup_ready && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => b.post(s(`${p}/pickup-ready`), {}, { preserveScroll: !0 }), children: r("Mark ready for pickup") }),
          m.picked_up && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => {
            window.confirm(r("Mark everything left as picked up by the customer?")) && b.post(s(`${p}/picked-up`), {}, { preserveScroll: !0 });
          }, children: r("Mark picked up") }),
          m.shipments && !a.pickup && a.items.some((e) => e.unfulfilled > 0) && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => G(!0), children: r("Add shipment") })
        ] }),
        primary: m.respond_quote ? /* @__PURE__ */ t(i, { asChild: !0, children: /* @__PURE__ */ t(B, { href: s(`${p}/quote`), children: a.status === "quoted" ? r("Edit quote") : r("Send a quote") }) }) : void 0,
        menu: [
          { label: r("Customer view"), href: a.storefront_url, external: !0 },
          ...m.edit_items ? [{ label: r("Edit items"), href: s(`${p}/edit`) }] : [],
          ...m.refund ? [{ label: r("Refund…"), onSelect: () => Q(!0) }] : [],
          ...m.send_link ? [{ label: r("Send payment link"), onSelect: () => b.post(s(`${p}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...m.delete && !a.trashed ? [{ label: r("Move to trash"), destructive: !0, group: r("Delete"), onSelect: () => {
            window.confirm(r("Move this order to the trash?")) && b.delete(s(p));
          } }] : [],
          ...m.delete && a.trashed ? [{ label: r("Restore"), group: r("Delete"), onSelect: () => b.post(s(`${p}/restore`)) }] : [],
          ...m.force_delete ? [{ label: r("Delete for good"), destructive: !0, group: r("Delete"), onSelect: () => {
            window.confirm(r("Delete this order for good? This can't be undone.")) && b.delete(s(`${p}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
          /* @__PURE__ */ t(C, { tone: T(a.status), children: a.status_label }),
          a.type === "order" && /* @__PURE__ */ t(C, { tone: T(a.payment_status), children: a.payment_label }),
          a.type === "order" && a.fulfillment_status !== "not_required" && /* @__PURE__ */ t(C, { tone: T(a.fulfillment_status), children: a.fulfillment_label })
        ] })
      }
    ),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Items") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: a.items.map((e) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-1 cm:py-3 cm:first:pt-0 cm:sm:grid-cols-[1fr_auto] cm:sm:gap-4", children: [
              /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
                /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                  e.product_href ? /* @__PURE__ */ t(B, { href: s(e.product_href), className: "cm:hover:underline", children: e.name }) : e.name,
                  e.variant_title && /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                    " · ",
                    e.variant_title
                  ] })
                ] }),
                e.details.map((d) => /* @__PURE__ */ t("p", { className: "cm:text-sm", children: d }, d)),
                /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  e.sku && /* @__PURE__ */ n($, { children: [
                    r("SKU :sku", { sku: e.sku }),
                    " · "
                  ] }),
                  e.price_source.label,
                  e.requires_shipping && a.fulfillment_status !== "not_required" && /* @__PURE__ */ n($, { children: [
                    " · ",
                    r("shipped :done/:total", { done: e.fulfilled_quantity, total: e.quantity })
                  ] }),
                  e.refunded_quantity > 0 && /* @__PURE__ */ n($, { children: [
                    " · ",
                    r("refunded :count", { count: e.refunded_quantity })
                  ] })
                ] }),
                e.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:mt-1 cm:text-xs cm:text-muted-foreground", children: e.components.map((d, re) => /* @__PURE__ */ n("li", { children: [
                  d.quantity,
                  " × ",
                  d.name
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
              /* @__PURE__ */ t(w, { label: r("Subtotal"), value: a.totals.subtotal }),
              a.adjustments.filter((e) => e.kind !== "tax").map((e, d) => /* @__PURE__ */ t(w, { label: `${e.label}${e.code ? ` (${e.code})` : ""}`, value: e.amount, muted: !0 }, d)),
              a.totals.shipping !== null && /* @__PURE__ */ t(w, { label: `${r("Shipping")}${a.shipping_method?.label ? ` · ${a.shipping_method.label}` : ""}`, value: a.totals.shipping }),
              a.adjustments.filter((e) => e.kind === "tax").map((e, d) => /* @__PURE__ */ t(w, { label: `${e.label}${e.included ? " " + r("(included)") : ""}`, value: e.amount, muted: !0 }, `t${d}`)),
              /* @__PURE__ */ t(w, { label: r("Total"), value: a.totals.total, strong: !0 }),
              a.type === "order" && /* @__PURE__ */ t(w, { label: r("Paid"), value: a.totals.paid, muted: !0 }),
              a.totals.refunded && /* @__PURE__ */ t(w, { label: r("Refunded"), value: `−${a.totals.refunded}`, muted: !0 }),
              a.totals.deposit && /* @__PURE__ */ t(w, { label: r("Deposit asked"), value: a.totals.deposit, muted: !0 }),
              a.totals.balance && /* @__PURE__ */ t(w, { label: a.totals.balance_due_at ? r("Balance, due :date", { date: _(a.totals.balance_due_at) }) : r("Balance"), value: a.totals.balance })
            ] })
          ] })
        ] }),
        (a.payments.length > 0 || a.confirmations.length > 0) && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Payments") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            a.payments.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
              /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                  e.method,
                  " · ",
                  e.amount
                ] }),
                /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  e.reference && /* @__PURE__ */ n($, { children: [
                    r("Ref :reference", { reference: e.reference }),
                    " · "
                  ] }),
                  e.paid_at ? r("Paid :date", { date: _(e.paid_at) }) : e.expires_at ? r("Due :date", { date: _(e.expires_at) }) : "",
                  e.refunded && " · " + r("refunded :amount", { amount: e.refunded })
                ] })
              ] }),
              /* @__PURE__ */ t(C, { tone: T(e.status), children: e.status.replace(/_/g, " ") })
            ] }, e.id)),
            a.confirmations.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-dashed cm:p-3", children: [
              /* @__PURE__ */ n("span", { children: [
                r("Confirmation from :sender", { sender: e.sender_name + (e.sender_bank ? ` (${e.sender_bank})` : "") }),
                " · ",
                e.amount,
                e.proof_url && /* @__PURE__ */ n($, { children: [
                  " · ",
                  /* @__PURE__ */ t("a", { href: e.proof_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: r("proof") })
                ] })
              ] }),
              /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ t(C, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "error" : "warning", children: e.status }),
                e.review && /* @__PURE__ */ t(se, { confirmation: e.review })
              ] })
            ] }, e.id))
          ] })
        ] }),
        a.shipments.length > 0 && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Shipments") }) }),
          /* @__PURE__ */ t(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: a.shipments.map((e) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between", children: [
              /* @__PURE__ */ n("span", { className: "cm:font-medium", children: [
                e.courier,
                e.service ? ` ${e.service}` : "",
                e.tracking_number && /* @__PURE__ */ n($, { children: [
                  " · ",
                  e.tracking_url ? /* @__PURE__ */ t("a", { href: e.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: e.tracking_number }) : e.tracking_number
                ] })
              ] }),
              /* @__PURE__ */ t(C, { tone: T(e.status), children: e.status.replace(/_/g, " ") })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              e.items.map((d) => `${d.quantity} × ${d.name}`).join(", "),
              " · ",
              r("shipped :date", { date: _(e.shipped_at) }),
              e.delivered_at ? " · " + r("delivered :date", { date: _(e.delivered_at) }) : ""
            ] }),
            m.shipments && e.status !== "delivered" && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => b.post(s(`${p}/shipments/${e.id}/delivered`), {}, { preserveScroll: !0 }), children: r("Mark delivered") }) })
          ] }, e.id)) })
        ] }),
        a.downloads.length > 0 && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Downloads") }) }),
          /* @__PURE__ */ t(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: a.downloads.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("span", { children: [
              /* @__PURE__ */ t("span", { className: "cm:font-medium", children: e.name }),
              " · ",
              r(":count downloaded", { count: e.count }),
              e.remaining !== null ? " · " + r(":count left", { count: e.remaining }) : "",
              e.expires_at ? " · " + r("until :date", { date: _(e.expires_at) }) : ""
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ t(C, { tone: e.state === "active" ? "ok" : "warning", children: e.state.replace("_", " ") }),
              m.edit && ["resend", "extend", "reset", "revoke"].map((d) => /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => b.post(s(`${p}/downloads/${e.id}`), { action: d }, { preserveScroll: !0 }), children: { resend: r("Resend"), extend: r("+7 days"), reset: r("Reset count"), revoke: r("Revoke") }[d] }, d))
            ] })
          ] }, e.id)) })
        ] }),
        a.refunds.length > 0 && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Refunds") }) }),
          /* @__PURE__ */ t(f, { className: "cm:grid cm:gap-1 cm:text-sm", children: a.refunds.map((e) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ n("span", { children: [
                e.amount,
                " · ",
                _(e.created_at),
                e.reason ? ` · ${e.reason}` : "",
                e.restock ? " · " + r("restocked") : ""
              ] }),
              e.status === "pending" && /* @__PURE__ */ t(C, { tone: "warning", children: e.stale ? r("Not confirmed") : r("Waiting for the provider") }),
              e.status === "failed" && /* @__PURE__ */ t(C, { tone: "error", children: r("Not made") })
            ] }),
            e.status === "pending" && e.stale && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
              /* @__PURE__ */ t("p", { children: r("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
              m.refund && /* @__PURE__ */ n("span", { className: "cm:flex cm:gap-2", children: [
                /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => b.post(s(`${p}/refunds/${e.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: r("It went through") }),
                /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => b.post(s(`${p}/refunds/${e.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: r("It didn't") })
              ] })
            ] })
          ] }, e.id)) })
        ] }),
        P.map((e) => {
          const d = te[e.key];
          return d ? /* @__PURE__ */ n(g, { children: [
            /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: e.label }) }),
            /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(d, { order: a, data: e.data }) })
          ] }, e.key) : null;
        }),
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Timeline") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-4", children: [
            m.edit && /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-2", onSubmit: (e) => {
              e.preventDefault(), D.post(s(`${p}/notes`), { preserveScroll: !0, onSuccess: () => D.reset() });
            }, children: [
              /* @__PURE__ */ t(x, { htmlFor: "o-note", className: "cm:sr-only", children: r("Note") }),
              /* @__PURE__ */ t(y, { id: "o-note", placeholder: r("Add a note…"), value: D.data.message, onChange: (e) => D.setData("message", e.target.value) }),
              /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
                /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                  /* @__PURE__ */ t(l, { checked: D.data.customer, onCheckedChange: (e) => D.setData("customer", e === !0) }),
                  " ",
                  r("Send to the customer")
                ] }),
                /* @__PURE__ */ t(i, { size: "sm", type: "submit", disabled: D.processing || D.data.message.trim() === "", children: r("Add note") })
              ] })
            ] }),
            /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: a.timeline.map((e) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: e.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
              /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: e.message }),
              /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
                _(e.created_at),
                " · ",
                e.actor ?? e.source,
                e.visibility === "customer" ? " · " + r("to the customer") : ""
              ] })
            ] }, e.id)) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Customer") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            /* @__PURE__ */ t("p", { className: "cm:font-medium", children: a.customer.href ? /* @__PURE__ */ t(B, { href: s(a.customer.href), className: "cm:hover:underline", children: a.customer.name ?? a.customer.email }) : a.customer.name ?? a.customer.email }),
            a.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${a.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: a.customer.email }),
            a.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${a.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: a.customer.phone }),
            a.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: r("No account yet: the order joins theirs when they sign in with this email") })
          ] })
        ] }),
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ n(v, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between", children: [
            /* @__PURE__ */ t(u, { children: r("Addresses") }),
            m.edit_addresses && /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(B, { href: s(`${p}/addresses`), children: r("Edit") }) })
          ] }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            a.pickup && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: r("Pickup") }),
              /* @__PURE__ */ n("p", { children: [
                a.pickup.name,
                /* @__PURE__ */ t("br", {}),
                a.pickup.address
              ] }),
              a.pickup.ready_at && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: r("Ready for pickup since :date", { date: _(a.pickup.ready_at) }) })
            ] }),
            a.shipping_address_text && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: r("Shipping") }),
              /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.shipping_address_text }),
              a.shipping_pin && /* @__PURE__ */ n("p", { className: "cm:mt-1", children: [
                /* @__PURE__ */ t("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: a.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: r("Open in Google Maps") }),
                a.shipping_pin.source && /* @__PURE__ */ t("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: a.shipping_pin.source === "gps" ? r("Pin from the customer's location") : a.shipping_pin.source === "geocoded" ? r("Pin from the address, confirmed by the customer") : r("Pin placed by the customer") })
              ] })
            ] }),
            a.billing_address_text && a.billing_address_text !== a.shipping_address_text && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: r("Billing") }),
              /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.billing_address_text })
            ] }),
            a.dropship && /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: r("Dropshipper") }),
              /* @__PURE__ */ n("p", { children: [
                a.dropship.name,
                " · ",
                a.dropship.phone
              ] })
            ] }),
            !a.shipping_address_text && !a.billing_address_text && !a.pickup && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: r("No address.") })
          ] })
        ] }),
        (a.customer_note || a.fields && Object.keys(a.fields).length > 0) && /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("From the customer") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            a.customer_note && /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.customer_note }),
            a.fields && Object.entries(a.fields).map(([e, d]) => /* @__PURE__ */ n("p", { children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                e.replace(/_/g, " "),
                ":"
              ] }),
              " ",
              String(d ?? "")
            ] }, e))
          ] })
        ] }),
        /* @__PURE__ */ n(g, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(u, { children: r("Details") }) }),
          /* @__PURE__ */ n(f, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            a.payment_method_title && /* @__PURE__ */ t("p", { children: r("Payment: :method", { method: a.payment_method_title }) }),
            a.expires_at && a.payment_status === "unpaid" && /* @__PURE__ */ t("p", { children: r("Pay before :date", { date: _(a.expires_at) }) }),
            a.paid_at && /* @__PURE__ */ t("p", { children: r("Paid :date", { date: _(a.paid_at) }) }),
            a.completed_at && /* @__PURE__ */ t("p", { children: r("Completed :date", { date: _(a.completed_at) }) }),
            a.cancelled_at && /* @__PURE__ */ n("p", { children: [
              r("Cancelled :date", { date: _(a.cancelled_at) }),
              a.cancel_reason ? ` — ${a.cancel_reason}` : ""
            ] }),
            a.quote_valid_until && /* @__PURE__ */ t("p", { children: r("Quote valid until :date", { date: _(a.quote_valid_until) }) }),
            a.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: a.documents.map((e) => /* @__PURE__ */ t(i, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ n("a", { href: e.url, target: "_blank", rel: "noreferrer", children: [
              e.label,
              e.number ? ` ${e.number}` : ""
            ] }) }, e.type)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(o, { open: j !== null, onOpenChange: (e) => !e && z(null), children: /* @__PURE__ */ n(c, { children: [
      /* @__PURE__ */ n(R, { children: [
        /* @__PURE__ */ t(F, { children: j?.to === "cancelled" ? r("Cancel this order?") : r("Put this order on hold?") }),
        /* @__PURE__ */ t(O, { children: j?.to === "cancelled" ? r("Stock, flash sale quantities and voucher uses are given back.") : r("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(x, { htmlFor: "o-reason", children: r("Reason (on the timeline)") }),
        /* @__PURE__ */ t(N, { id: "o-reason", value: H, onChange: (e) => L(e.target.value) })
      ] }),
      /* @__PURE__ */ n(q, { children: [
        /* @__PURE__ */ t(i, { variant: "outline", onClick: () => z(null), children: r("Back") }),
        /* @__PURE__ */ t(i, { onClick: () => j && K(j.to, H), children: r("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(o, { open: X, onOpenChange: A, children: /* @__PURE__ */ n(c, { children: [
      /* @__PURE__ */ n(R, { children: [
        /* @__PURE__ */ t(F, { children: r("Mark as paid") }),
        /* @__PURE__ */ t(O, { children: r("Record a payment you received outside the store (:amount).", { amount: a.totals.total }) })
      ] }),
      /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), S.post(s(`${p}/mark-paid`), { preserveScroll: !0, onSuccess: () => A(!1) });
      }, children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(x, { htmlFor: "p-ref", children: r("Reference") }),
          /* @__PURE__ */ t(N, { id: "p-ref", value: S.data.reference, onChange: (e) => S.setData("reference", e.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(x, { htmlFor: "p-date", children: r("Paid on") }),
          /* @__PURE__ */ t(N, { id: "p-date", type: "datetime-local", value: S.data.paid_at, onChange: (e) => S.setData("paid_at", e.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(x, { htmlFor: "p-acc", children: r("Into account") }),
          /* @__PURE__ */ t(N, { id: "p-acc", value: S.data.account, onChange: (e) => S.setData("account", e.target.value) })
        ] }),
        /* @__PURE__ */ t(q, { children: /* @__PURE__ */ t(i, { type: "submit", disabled: S.processing, children: r("Record payment") }) })
      ] })
    ] }) }),
    Z && /* @__PURE__ */ t(me, { order: a, couriers: h.couriers, onClose: () => G(!1) }),
    ee && /* @__PURE__ */ t(oe, { order: a, onClose: () => Q(!1) })
  ] });
}
function w({ label: h, value: a, muted: k, strong: m }) {
  return /* @__PURE__ */ n("div", { className: `cm:flex cm:justify-between cm:gap-4 ${k ? "cm:text-muted-foreground" : ""} ${m ? "cm:text-base cm:font-semibold" : ""}`, children: [
    /* @__PURE__ */ t("dt", { children: h }),
    /* @__PURE__ */ t("dd", { children: a })
  ] });
}
export {
  pe as default
};
