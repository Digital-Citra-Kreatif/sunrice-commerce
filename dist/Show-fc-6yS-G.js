import { i as I, b as t, c as A, j as a, a as d, M as re, d as ae, u as ne, R as P, e as ce, P as le, S as y, F as S } from "./main-DGzhCpgl.js";
import { P as ie } from "./PaymentConfirmationDialog-BDk-T78J.js";
function se({ order: o, couriers: r, onClose: x }) {
  const { Dialog: m, DialogContent: F, DialogFooter: h, DialogHeader: p, DialogTitle: g, Button: u, Input: i, Label: N } = A, _ = o.items.filter((n) => n.unfulfilled > 0), c = I.useForm({
    courier: r[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    items: _.map((n) => ({ order_item_id: n.id, quantity: n.unfulfilled }))
  }), b = c.errors;
  return /* @__PURE__ */ t(m, { open: !0, onOpenChange: (n) => !n && x(), children: /* @__PURE__ */ a(F, { children: [
    /* @__PURE__ */ t(p, { children: /* @__PURE__ */ t(g, { children: "Add a shipment" }) }),
    /* @__PURE__ */ a("form", { className: "cm:grid cm:gap-3", onSubmit: (n) => {
      n.preventDefault(), c.post(d(`commerce/orders/${o.id}/shipments`), { preserveScroll: !0, onSuccess: x });
    }, children: [
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "s-courier", children: "Courier" }),
        /* @__PURE__ */ a("select", { id: "s-courier", className: "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", value: c.data.courier, onChange: (n) => c.setData("courier", n.target.value), children: [
          r.map((n) => /* @__PURE__ */ t("option", { value: n.key, children: n.name }, n.key)),
          /* @__PURE__ */ t("option", { value: "", children: "Other…" })
        ] })
      ] }),
      c.data.courier === "" && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "s-name", children: "Courier name" }),
        /* @__PURE__ */ t(i, { id: "s-name", value: c.data.courier_name, onChange: (n) => c.setData("courier_name", n.target.value) })
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "s-service", children: "Service" }),
        /* @__PURE__ */ t(i, { id: "s-service", placeholder: "REG, YES…", value: c.data.service, onChange: (n) => c.setData("service", n.target.value) })
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "s-tracking", children: "Tracking number" }),
        /* @__PURE__ */ t(i, { id: "s-tracking", value: c.data.tracking_number, onChange: (n) => c.setData("tracking_number", n.target.value) })
      ] }),
      /* @__PURE__ */ a("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: "In this parcel" }),
        _.map((n, $) => /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ a("span", { children: [
            n.name,
            n.variant_title ? ` · ${n.variant_title}` : "",
            " ",
            /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: [
              "(",
              n.unfulfilled,
              " left)"
            ] })
          ] }),
          /* @__PURE__ */ t(
            i,
            {
              type: "number",
              min: 0,
              max: n.unfulfilled,
              className: "cm:w-20",
              value: c.data.items[$].quantity,
              onChange: (q) => c.setData("items", c.data.items.map((R, M) => M === $ ? { ...R, quantity: Number(q.target.value) } : R))
            }
          )
        ] }, n.id)),
        b.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: b.items })
      ] }),
      /* @__PURE__ */ a(h, { children: [
        /* @__PURE__ */ t(u, { type: "button", variant: "outline", onClick: x, children: "Cancel" }),
        /* @__PURE__ */ t(u, { type: "submit", disabled: c.processing, children: "Save shipment" })
      ] })
    ] })
  ] }) });
}
function de({ order: o, onClose: r }) {
  const { Dialog: x, DialogContent: m, DialogFooter: F, DialogHeader: h, DialogTitle: p, DialogDescription: g, Button: u, Input: i, Label: N, Checkbox: _ } = A, c = I.useForm({
    amount: o.totals.refundable,
    reason: "",
    restock: !1,
    items: o.items.map((s) => ({ order_item_id: s.id, quantity: 0 }))
  }), b = c.errors;
  return /* @__PURE__ */ t(x, { open: !0, onOpenChange: (s) => !s && r(), children: /* @__PURE__ */ a(m, { children: [
    /* @__PURE__ */ a(h, { children: [
      /* @__PURE__ */ t(p, { children: "Refund" }),
      /* @__PURE__ */ t(g, { children: "Record money you returned to the customer." })
    ] }),
    /* @__PURE__ */ a("form", { className: "cm:grid cm:gap-3", onSubmit: (s) => {
      s.preventDefault(), c.post(d(`commerce/orders/${o.id}/refunds`), { preserveScroll: !0, onSuccess: r });
    }, children: [
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "r-amount", children: "Amount" }),
        /* @__PURE__ */ t(re, { id: "r-amount", value: c.data.amount, onChange: (s) => c.setData("amount", s) }),
        b.amount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: b.amount })
      ] }),
      /* @__PURE__ */ a("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: "Items returned (optional)" }),
        o.items.map((s, n) => /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ a("span", { children: [
            s.name,
            s.variant_title ? ` · ${s.variant_title}` : ""
          ] }),
          /* @__PURE__ */ t(
            i,
            {
              type: "number",
              min: 0,
              max: s.quantity - s.refunded_quantity,
              className: "cm:w-20",
              value: c.data.items[n].quantity,
              onChange: ($) => c.setData("items", c.data.items.map((q, R) => R === n ? { ...q, quantity: Number($.target.value) } : q))
            }
          )
        ] }, s.id))
      ] }),
      /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ t(_, { checked: c.data.restock, onCheckedChange: (s) => c.setData("restock", s === !0) }),
        " Put the returned items back in stock"
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(N, { htmlFor: "r-reason", children: "Reason" }),
        /* @__PURE__ */ t(i, { id: "r-reason", value: c.data.reason, onChange: (s) => c.setData("reason", s.target.value) })
      ] }),
      /* @__PURE__ */ a(F, { children: [
        /* @__PURE__ */ t(u, { type: "button", variant: "outline", onClick: r, children: "Cancel" }),
        /* @__PURE__ */ t(u, { type: "submit", disabled: c.processing, children: "Record refund" })
      ] })
    ] })
  ] }) });
}
const v = (o) => o ? new Date(o).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" }) : "—", T = (o) => ({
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
})[o] ?? "neutral";
function ue(o) {
  const { order: r, transitions: x, can: m, panels: F } = o, {
    Card: h,
    CardContent: p,
    CardHeader: g,
    CardTitle: u,
    Button: i,
    Textarea: N,
    Label: _,
    Checkbox: c,
    Input: b,
    Dialog: s,
    DialogContent: n,
    DialogFooter: $,
    DialogHeader: q,
    DialogTitle: R,
    DialogDescription: M,
    DropdownMenu: K,
    DropdownMenuTrigger: W,
    DropdownMenuContent: Y,
    DropdownMenuItem: J
  } = A, { Link: B, router: k } = I;
  ae(), ne([{ label: "Shop", href: d("commerce") }, { label: "Orders", href: d("commerce/orders") }, { label: r.number }]);
  const f = `commerce/orders/${r.id}`, [j, O] = P.useState(null), [L, E] = P.useState(""), [V, z] = P.useState(!1), [X, H] = P.useState(!1), [Z, Q] = P.useState(!1), w = I.useForm({ message: "", customer: !1 }), D = I.useForm({ reference: "", paid_at: "", account: "" }), ee = ce.orderPanels(), U = x.filter((e) => e.permission && e.allowed), G = (e, l) => k.post(d(`${f}/transition`), { to: e, reason: l ?? null }, { preserveScroll: !0, onFinish: () => O(null) });
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      le,
      {
        title: `${r.type === "quote" ? "Quote" : "Order"} ${r.number}`,
        description: /* @__PURE__ */ a(S, { children: [
          "Placed ",
          v(r.placed_at),
          " · ",
          r.channel,
          r.trashed ? " · in the trash" : ""
        ] }),
        back: { href: d("commerce/orders"), label: "Back to orders" },
        actions: /* @__PURE__ */ a(S, { children: [
          U.length > 0 && /* @__PURE__ */ a(K, { children: [
            /* @__PURE__ */ t(W, { asChild: !0, children: /* @__PURE__ */ t(i, { type: "button", variant: "outline", children: "Change status" }) }),
            /* @__PURE__ */ t(Y, { align: "end", children: U.map((e) => /* @__PURE__ */ t(J, { variant: e.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              e.to === "cancelled" || e.to === "on_hold" ? (E(""), O(e)) : G(e.to);
            }, children: e.to === "cancelled" ? "Cancel order…" : e.to === "on_hold" ? "Put on hold…" : `Mark ${e.label.toLowerCase()}` }, e.to)) })
          ] }),
          m.mark_paid && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => z(!0), children: "Mark paid" }),
          m.shipments && r.items.some((e) => e.unfulfilled > 0) && /* @__PURE__ */ t(i, { variant: "outline", onClick: () => H(!0), children: "Add shipment" })
        ] }),
        primary: m.respond_quote ? /* @__PURE__ */ t(i, { asChild: !0, children: /* @__PURE__ */ t(B, { href: d(`${f}/quote`), children: r.status === "quoted" ? "Edit quote" : "Send a quote" }) }) : void 0,
        menu: [
          { label: "Customer view", href: r.storefront_url, external: !0 },
          ...m.edit_items ? [{ label: "Edit items", href: d(`${f}/edit`) }] : [],
          ...m.refund ? [{ label: "Refund…", onSelect: () => Q(!0) }] : [],
          ...m.send_link ? [{ label: "Send payment link", onSelect: () => k.post(d(`${f}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...m.delete && !r.trashed ? [{ label: "Move to trash", destructive: !0, group: "Delete", onSelect: () => {
            window.confirm("Move this order to the trash?") && k.delete(d(f));
          } }] : [],
          ...m.delete && r.trashed ? [{ label: "Restore", group: "Delete", onSelect: () => k.post(d(`${f}/restore`)) }] : [],
          ...m.force_delete ? [{ label: "Delete for good", destructive: !0, group: "Delete", onSelect: () => {
            window.confirm("Delete this order for good? This can't be undone.") && k.delete(d(`${f}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
          /* @__PURE__ */ t(y, { tone: T(r.status), children: r.status_label }),
          r.type === "order" && /* @__PURE__ */ t(y, { tone: T(r.payment_status), children: r.payment_label }),
          r.type === "order" && r.fulfillment_status !== "not_required" && /* @__PURE__ */ t(y, { tone: T(r.fulfillment_status), children: r.fulfillment_label })
        ] })
      }
    ),
    /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ a("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Items" }) }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: r.items.map((e) => /* @__PURE__ */ a("li", { className: "cm:grid cm:gap-1 cm:py-3 cm:first:pt-0 cm:sm:grid-cols-[1fr_auto] cm:sm:gap-4", children: [
              /* @__PURE__ */ a("div", { className: "cm:min-w-0", children: [
                /* @__PURE__ */ a("p", { className: "cm:font-medium", children: [
                  e.product_href ? /* @__PURE__ */ t(B, { href: d(e.product_href), className: "cm:hover:underline", children: e.name }) : e.name,
                  e.variant_title && /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: [
                    " · ",
                    e.variant_title
                  ] })
                ] }),
                e.details.map((l) => /* @__PURE__ */ t("p", { className: "cm:text-sm", children: l }, l)),
                /* @__PURE__ */ a("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  e.sku && /* @__PURE__ */ a(S, { children: [
                    "SKU ",
                    e.sku,
                    " · "
                  ] }),
                  e.price_source.label,
                  e.requires_shipping && r.fulfillment_status !== "not_required" && /* @__PURE__ */ a(S, { children: [
                    " · shipped ",
                    e.fulfilled_quantity,
                    "/",
                    e.quantity
                  ] }),
                  e.refunded_quantity > 0 && /* @__PURE__ */ a(S, { children: [
                    " · refunded ",
                    e.refunded_quantity
                  ] })
                ] }),
                e.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:mt-1 cm:text-xs cm:text-muted-foreground", children: e.components.map((l, te) => /* @__PURE__ */ a("li", { children: [
                  l.quantity,
                  " × ",
                  l.name
                ] }, te)) })
              ] }),
              /* @__PURE__ */ a("div", { className: "cm:text-sm cm:sm:text-right", children: [
                /* @__PURE__ */ a("p", { children: [
                  e.quantity,
                  " × ",
                  e.regular_unit_price && /* @__PURE__ */ t("del", { className: "cm:text-muted-foreground", children: e.regular_unit_price }),
                  " ",
                  e.unit_price_formatted
                ] }),
                e.discount && /* @__PURE__ */ a("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  "−",
                  e.discount
                ] }),
                /* @__PURE__ */ t("p", { className: "cm:font-medium", children: e.total })
              ] })
            ] }, e.id)) }),
            /* @__PURE__ */ a("dl", { className: "cm:grid cm:gap-1 cm:border-t cm:pt-3 cm:text-sm", children: [
              /* @__PURE__ */ t(C, { label: "Subtotal", value: r.totals.subtotal }),
              r.adjustments.filter((e) => e.kind !== "tax").map((e, l) => /* @__PURE__ */ t(C, { label: `${e.label}${e.code ? ` (${e.code})` : ""}`, value: e.amount, muted: !0 }, l)),
              r.totals.shipping !== null && /* @__PURE__ */ t(C, { label: `Shipping${r.shipping_method?.label ? ` · ${r.shipping_method.label}` : ""}`, value: r.totals.shipping }),
              r.adjustments.filter((e) => e.kind === "tax").map((e, l) => /* @__PURE__ */ t(C, { label: `${e.label}${e.included ? " (included)" : ""}`, value: e.amount, muted: !0 }, `t${l}`)),
              /* @__PURE__ */ t(C, { label: "Total", value: r.totals.total, strong: !0 }),
              r.type === "order" && /* @__PURE__ */ t(C, { label: "Paid", value: r.totals.paid, muted: !0 }),
              r.totals.refunded && /* @__PURE__ */ t(C, { label: "Refunded", value: `−${r.totals.refunded}`, muted: !0 }),
              r.totals.deposit && /* @__PURE__ */ t(C, { label: "Deposit asked", value: r.totals.deposit, muted: !0 }),
              r.totals.balance && /* @__PURE__ */ t(C, { label: r.totals.balance_due_at ? `Balance, due ${v(r.totals.balance_due_at)}` : "Balance", value: r.totals.balance })
            ] })
          ] })
        ] }),
        (r.payments.length > 0 || r.confirmations.length > 0) && /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Payments" }) }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            r.payments.map((e) => /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
              /* @__PURE__ */ a("div", { children: [
                /* @__PURE__ */ a("p", { className: "cm:font-medium", children: [
                  e.method,
                  " · ",
                  e.amount
                ] }),
                /* @__PURE__ */ a("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  e.reference && /* @__PURE__ */ a(S, { children: [
                    "Ref ",
                    e.reference,
                    " · "
                  ] }),
                  e.paid_at ? `Paid ${v(e.paid_at)}` : e.expires_at ? `Due ${v(e.expires_at)}` : "",
                  e.refunded && ` · refunded ${e.refunded}`
                ] })
              ] }),
              /* @__PURE__ */ t(y, { tone: T(e.status), children: e.status.replace(/_/g, " ") })
            ] }, e.id)),
            r.confirmations.map((e) => /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-dashed cm:p-3", children: [
              /* @__PURE__ */ a("span", { children: [
                "Confirmation from ",
                e.sender_name,
                e.sender_bank ? ` (${e.sender_bank})` : "",
                " · ",
                e.amount,
                e.proof_url && /* @__PURE__ */ a(S, { children: [
                  " · ",
                  /* @__PURE__ */ t("a", { href: e.proof_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: "proof" })
                ] })
              ] }),
              /* @__PURE__ */ a("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ t(y, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "error" : "warning", children: e.status }),
                e.review && /* @__PURE__ */ t(ie, { confirmation: e.review })
              ] })
            ] }, e.id))
          ] })
        ] }),
        r.shipments.length > 0 && /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Shipments" }) }),
          /* @__PURE__ */ t(p, { className: "cm:grid cm:gap-2 cm:text-sm", children: r.shipments.map((e) => /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:justify-between", children: [
              /* @__PURE__ */ a("span", { className: "cm:font-medium", children: [
                e.courier,
                e.service ? ` ${e.service}` : "",
                e.tracking_number && /* @__PURE__ */ a(S, { children: [
                  " · ",
                  e.tracking_url ? /* @__PURE__ */ t("a", { href: e.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: e.tracking_number }) : e.tracking_number
                ] })
              ] }),
              /* @__PURE__ */ t(y, { tone: T(e.status), children: e.status.replace(/_/g, " ") })
            ] }),
            /* @__PURE__ */ a("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              e.items.map((l) => `${l.quantity} × ${l.name}`).join(", "),
              " · shipped ",
              v(e.shipped_at),
              e.delivered_at ? ` · delivered ${v(e.delivered_at)}` : ""
            ] }),
            m.shipments && e.status !== "delivered" && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => k.post(d(`${f}/shipments/${e.id}/delivered`), {}, { preserveScroll: !0 }), children: "Mark delivered" }) })
          ] }, e.id)) })
        ] }),
        r.downloads.length > 0 && /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Downloads" }) }),
          /* @__PURE__ */ t(p, { className: "cm:grid cm:gap-2 cm:text-sm", children: r.downloads.map((e) => /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ a("span", { children: [
              /* @__PURE__ */ t("span", { className: "cm:font-medium", children: e.name }),
              " · ",
              e.count,
              " downloaded",
              e.remaining !== null ? ` · ${e.remaining} left` : "",
              e.expires_at ? ` · until ${v(e.expires_at)}` : ""
            ] }),
            /* @__PURE__ */ a("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ t(y, { tone: e.state === "active" ? "ok" : "warning", children: e.state.replace("_", " ") }),
              m.edit && ["resend", "extend", "reset", "revoke"].map((l) => /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => k.post(d(`${f}/downloads/${e.id}`), { action: l }, { preserveScroll: !0 }), children: { resend: "Resend", extend: "+7 days", reset: "Reset count", revoke: "Revoke" }[l] }, l))
            ] })
          ] }, e.id)) })
        ] }),
        r.refunds.length > 0 && /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Refunds" }) }),
          /* @__PURE__ */ t(p, { className: "cm:grid cm:gap-1 cm:text-sm", children: r.refunds.map((e) => /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ a("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
              /* @__PURE__ */ a("span", { children: [
                e.amount,
                " · ",
                v(e.created_at),
                e.reason ? ` · ${e.reason}` : "",
                e.restock ? " · restocked" : ""
              ] }),
              e.status === "pending" && /* @__PURE__ */ t(y, { tone: "warning", children: e.stale ? "Not confirmed" : "Waiting for the provider" }),
              e.status === "failed" && /* @__PURE__ */ t(y, { tone: "error", children: "Not made" })
            ] }),
            e.status === "pending" && e.stale && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
              /* @__PURE__ */ t("p", { children: "The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened." }),
              m.refund && /* @__PURE__ */ a("span", { className: "cm:flex cm:gap-2", children: [
                /* @__PURE__ */ t(i, { size: "sm", variant: "outline", onClick: () => k.post(d(`${f}/refunds/${e.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: "It went through" }),
                /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", onClick: () => k.post(d(`${f}/refunds/${e.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: "It didn't" })
              ] })
            ] })
          ] }, e.id)) })
        ] }),
        F.map((e) => {
          const l = ee[e.key];
          return l ? /* @__PURE__ */ a(h, { children: [
            /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: e.label }) }),
            /* @__PURE__ */ t(p, { children: /* @__PURE__ */ t(l, { order: r, data: e.data }) })
          ] }, e.key) : null;
        }),
        /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Timeline" }) }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-4", children: [
            m.edit && /* @__PURE__ */ a("form", { className: "cm:grid cm:gap-2", onSubmit: (e) => {
              e.preventDefault(), w.post(d(`${f}/notes`), { preserveScroll: !0, onSuccess: () => w.reset() });
            }, children: [
              /* @__PURE__ */ t(_, { htmlFor: "o-note", className: "cm:sr-only", children: "Note" }),
              /* @__PURE__ */ t(N, { id: "o-note", placeholder: "Add a note…", value: w.data.message, onChange: (e) => w.setData("message", e.target.value) }),
              /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
                /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                  /* @__PURE__ */ t(c, { checked: w.data.customer, onCheckedChange: (e) => w.setData("customer", e === !0) }),
                  " Send to the customer"
                ] }),
                /* @__PURE__ */ t(i, { size: "sm", type: "submit", disabled: w.processing || w.data.message.trim() === "", children: "Add note" })
              ] })
            ] }),
            /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: r.timeline.map((e) => /* @__PURE__ */ a("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: e.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
              /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: e.message }),
              /* @__PURE__ */ a("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
                v(e.created_at),
                " · ",
                e.actor ?? e.source,
                e.visibility === "customer" ? " · to the customer" : ""
              ] })
            ] }, e.id)) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Customer" }) }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            /* @__PURE__ */ t("p", { className: "cm:font-medium", children: r.customer.href ? /* @__PURE__ */ t(B, { href: d(r.customer.href), className: "cm:hover:underline", children: r.customer.name ?? r.customer.email }) : r.customer.name ?? r.customer.email }),
            r.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${r.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: r.customer.email }),
            r.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${r.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: r.customer.phone }),
            r.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: "No account yet: the order joins theirs when they sign in with this email" })
          ] })
        ] }),
        /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ a(g, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between", children: [
            /* @__PURE__ */ t(u, { children: "Addresses" }),
            m.edit_addresses && /* @__PURE__ */ t(i, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(B, { href: d(`${f}/addresses`), children: "Edit" }) })
          ] }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            r.pickup && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: "Pickup" }),
              /* @__PURE__ */ a("p", { children: [
                r.pickup.name,
                /* @__PURE__ */ t("br", {}),
                r.pickup.address
              ] })
            ] }),
            r.shipping_address_text && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: "Shipping" }),
              /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: r.shipping_address_text })
            ] }),
            r.billing_address_text && r.billing_address_text !== r.shipping_address_text && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: "Billing" }),
              /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: r.billing_address_text })
            ] }),
            r.dropship && /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: "Dropshipper" }),
              /* @__PURE__ */ a("p", { children: [
                r.dropship.name,
                " · ",
                r.dropship.phone
              ] })
            ] }),
            !r.shipping_address_text && !r.billing_address_text && !r.pickup && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: "No address." })
          ] })
        ] }),
        (r.customer_note || r.fields && Object.keys(r.fields).length > 0) && /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "From the customer" }) }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            r.customer_note && /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: r.customer_note }),
            r.fields && Object.entries(r.fields).map(([e, l]) => /* @__PURE__ */ a("p", { children: [
              /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: [
                e.replace(/_/g, " "),
                ":"
              ] }),
              " ",
              String(l ?? "")
            ] }, e))
          ] })
        ] }),
        /* @__PURE__ */ a(h, { children: [
          /* @__PURE__ */ t(g, { children: /* @__PURE__ */ t(u, { children: "Details" }) }),
          /* @__PURE__ */ a(p, { className: "cm:grid cm:gap-1 cm:text-sm", children: [
            r.payment_method_title && /* @__PURE__ */ a("p", { children: [
              "Payment: ",
              r.payment_method_title
            ] }),
            r.expires_at && r.payment_status === "unpaid" && /* @__PURE__ */ a("p", { children: [
              "Pay before ",
              v(r.expires_at)
            ] }),
            r.paid_at && /* @__PURE__ */ a("p", { children: [
              "Paid ",
              v(r.paid_at)
            ] }),
            r.completed_at && /* @__PURE__ */ a("p", { children: [
              "Completed ",
              v(r.completed_at)
            ] }),
            r.cancelled_at && /* @__PURE__ */ a("p", { children: [
              "Cancelled ",
              v(r.cancelled_at),
              r.cancel_reason ? ` — ${r.cancel_reason}` : ""
            ] }),
            r.quote_valid_until && /* @__PURE__ */ a("p", { children: [
              "Quote valid until ",
              v(r.quote_valid_until)
            ] }),
            r.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: r.documents.map((e) => /* @__PURE__ */ t(i, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ a("a", { href: e.url, target: "_blank", rel: "noreferrer", children: [
              e.label,
              e.number ? ` ${e.number}` : ""
            ] }) }, e.type)) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(s, { open: j !== null, onOpenChange: (e) => !e && O(null), children: /* @__PURE__ */ a(n, { children: [
      /* @__PURE__ */ a(q, { children: [
        /* @__PURE__ */ t(R, { children: j?.to === "cancelled" ? "Cancel this order?" : "Put this order on hold?" }),
        /* @__PURE__ */ t(M, { children: j?.to === "cancelled" ? "Stock, flash sale quantities and voucher uses are given back." : "It can go back to its status later." })
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(_, { htmlFor: "o-reason", children: "Reason (on the timeline)" }),
        /* @__PURE__ */ t(b, { id: "o-reason", value: L, onChange: (e) => E(e.target.value) })
      ] }),
      /* @__PURE__ */ a($, { children: [
        /* @__PURE__ */ t(i, { variant: "outline", onClick: () => O(null), children: "Back" }),
        /* @__PURE__ */ t(i, { onClick: () => j && G(j.to, L), children: "Confirm" })
      ] })
    ] }) }),
    /* @__PURE__ */ t(s, { open: V, onOpenChange: z, children: /* @__PURE__ */ a(n, { children: [
      /* @__PURE__ */ a(q, { children: [
        /* @__PURE__ */ t(R, { children: "Mark as paid" }),
        /* @__PURE__ */ a(M, { children: [
          "Record a payment you received outside the store (",
          r.totals.total,
          ")."
        ] })
      ] }),
      /* @__PURE__ */ a("form", { className: "cm:grid cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), D.post(d(`${f}/mark-paid`), { preserveScroll: !0, onSuccess: () => z(!1) });
      }, children: [
        /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(_, { htmlFor: "p-ref", children: "Reference" }),
          /* @__PURE__ */ t(b, { id: "p-ref", value: D.data.reference, onChange: (e) => D.setData("reference", e.target.value) })
        ] }),
        /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(_, { htmlFor: "p-date", children: "Paid on" }),
          /* @__PURE__ */ t(b, { id: "p-date", type: "datetime-local", value: D.data.paid_at, onChange: (e) => D.setData("paid_at", e.target.value) })
        ] }),
        /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(_, { htmlFor: "p-acc", children: "Into account" }),
          /* @__PURE__ */ t(b, { id: "p-acc", value: D.data.account, onChange: (e) => D.setData("account", e.target.value) })
        ] }),
        /* @__PURE__ */ t($, { children: /* @__PURE__ */ t(i, { type: "submit", disabled: D.processing, children: "Record payment" }) })
      ] })
    ] }) }),
    X && /* @__PURE__ */ t(se, { order: r, couriers: o.couriers, onClose: () => H(!1) }),
    Z && /* @__PURE__ */ t(de, { order: r, onClose: () => Q(!1) })
  ] });
}
function C({ label: o, value: r, muted: x, strong: m }) {
  return /* @__PURE__ */ a("div", { className: `cm:flex cm:justify-between cm:gap-4 ${x ? "cm:text-muted-foreground" : ""} ${m ? "cm:text-base cm:font-semibold" : ""}`, children: [
    /* @__PURE__ */ t("dt", { children: o }),
    /* @__PURE__ */ t("dd", { children: r })
  ] });
}
export {
  ue as default
};
