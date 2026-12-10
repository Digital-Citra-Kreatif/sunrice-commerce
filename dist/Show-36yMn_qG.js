import { R as B, i as H, b as e, c as J, j as n, t as r, M as ie, a as u, F as R, d as se, u as me, h as de, P as oe, S as z, C as ue, A as w, e as pe, p as he } from "./main-Dg9-k4o0.js";
import { P as ge } from "./PaymentConfirmationDialog-CWSwQ0IR.js";
import { u as fe } from "./ConfirmDialog-CaGWMdTb.js";
import { o as be } from "./orderBadges-D7bCVwSq.js";
function ne(c) {
  return c.filter((t) => t.unfulfilled > 0);
}
function ve(c) {
  return ne(c).reduce((t, s) => t + s.unfulfilled, 0);
}
function xe(c) {
  return c.components.map((t) => {
    const s = c.quantity > 0 ? t.quantity / c.quantity : t.quantity;
    return Number.isInteger(s) && s > 1 ? `${s} × ${t.piece}` : t.piece;
  }).join(", ");
}
function X(c) {
  const t = c.trim();
  return /^\d+$/.test(t) ? Number(t) : t === "" ? null : NaN;
}
function _e(c, t) {
  const s = X(c);
  return s === null ? null : Number.isNaN(s) || s < 0 ? "whole" : s > t ? "max" : null;
}
function ye(c, t) {
  return c ? { all: !0, items: [] } : { all: !1, items: t.map((s) => ({ order_item_id: s.order_item_id, quantity: X(s.quantity) ?? 0 })) };
}
function Ne({ order: c, couriers: t, onClose: s }) {
  const { Dialog: d, DialogContent: C, DialogFooter: o, DialogHeader: M, DialogTitle: g, Button: D, Input: y, Label: $ } = J, _ = ne(c.items), f = ve(_), I = _.length > 1, m = B.useId(), P = () => _.map((l) => ({ order_item_id: l.id, quantity: String(l.unfulfilled) })), i = H.useForm({
    courier: t[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    all: !0,
    rows: P()
  }), [O, A] = B.useState(!1), L = i.errors, W = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", x = i.data.rows.map((l, b) => _e(l.quantity, _[b].unfulfilled)), h = !i.data.all && i.data.rows.every((l) => (X(l.quantity) ?? 0) === 0), T = (l) => {
    const b = x[l];
    return b === "whole" ? r("Enter a whole number.") : b === "max" ? r("Only :count left to ship.", { count: _[l].unfulfilled }) : L[`items.${l}.quantity`] ?? null;
  }, E = (l) => {
    A(!1), i.clearErrors(), i.setData({ ...i.data, all: l, rows: P() });
  }, G = (l) => {
    l.preventDefault(), A(!0), !(!i.data.all && (h || x.some((b) => b !== null))) && (i.transform((b) => {
      const { rows: F, all: S, ...N } = b;
      return { ...N, ...ye(S, F) };
    }), i.post(u(`commerce/orders/${c.id}/shipments`), { preserveScroll: !0, onSuccess: s }));
  }, Z = (l) => `${l.name}${l.variant_title ? ` · ${l.variant_title}` : ""}`, Q = (l) => /* @__PURE__ */ n(R, { children: [
    l.twin_label && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: l.twin_label }),
    l.components.length > 0 && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: xe(l) })
  ] }), j = _.length === 1 ? _[0] : null;
  return /* @__PURE__ */ e(d, { open: !0, onOpenChange: (l) => !l && s(), children: /* @__PURE__ */ n(C, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ e(M, { children: /* @__PURE__ */ e(g, { children: r("Add a shipment") }) }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: G, noValidate: !0, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e($, { htmlFor: "s-courier", children: r("Courier") }),
        /* @__PURE__ */ n("select", { id: "s-courier", className: W, value: i.data.courier, onChange: (l) => i.setData("courier", l.target.value), children: [
          t.map((l) => /* @__PURE__ */ e("option", { value: l.key, children: l.name }, l.key)),
          /* @__PURE__ */ e("option", { value: "", children: r("Other…") })
        ] })
      ] }),
      i.data.courier === "" && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e($, { htmlFor: "s-name", children: r("Courier name") }),
        /* @__PURE__ */ e(y, { id: "s-name", value: i.data.courier_name, onChange: (l) => i.setData("courier_name", l.target.value) }),
        L.courier_name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: L.courier_name })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e($, { htmlFor: "s-service", children: r("Service") }),
        /* @__PURE__ */ e(y, { id: "s-service", placeholder: r("REG, YES…"), value: i.data.service, onChange: (l) => i.setData("service", l.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e($, { htmlFor: "s-tracking", children: r("Tracking number") }),
        /* @__PURE__ */ e(y, { id: "s-tracking", value: i.data.tracking_number, onChange: (l) => i.setData("tracking_number", l.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${m}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ e("span", { id: `${m}-label`, className: "cm:text-sm cm:font-medium", children: r("In this parcel") }),
          I && /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-expanded": !i.data.all,
              "aria-controls": m,
              onClick: () => E(!i.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                i.data.all ? r("Ship only some items") : r("Ship all remaining items"),
                /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ e("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        i.data.all && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) }),
          j ? /* @__PURE__ */ n("span", { className: "cm:min-w-0", children: [
            Z(j),
            " × ",
            j.unfulfilled,
            Q(j)
          ] }) : /* @__PURE__ */ e("span", { children: r("Ship all remaining items (:count)", { count: f }) })
        ] }),
        /* @__PURE__ */ e("ul", { id: m, hidden: i.data.all, className: "cm:grid cm:gap-3", children: _.map((l, b) => {
          const F = i.data.all ? null : T(b), S = `${m}-q${l.id}`;
          return /* @__PURE__ */ n("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ n("label", { htmlFor: S, children: [
                Z(l),
                " ",
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: r("(:count left)", { count: l.unfulfilled }) })
              ] }),
              Q(l),
              F && /* @__PURE__ */ e("p", { id: `${S}-error`, className: "cm:text-xs cm:text-destructive", children: F })
            ] }),
            /* @__PURE__ */ e(
              y,
              {
                id: S,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: l.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: i.data.rows[b].quantity,
                "aria-invalid": F ? !0 : void 0,
                "aria-describedby": F ? `${S}-error` : void 0,
                onChange: (N) => i.setData("rows", i.data.rows.map((k, U) => U === b ? { ...k, quantity: N.target.value } : k))
              }
            )
          ] }, l.id);
        }) }),
        O && h && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: r("Choose what is in this parcel.") }),
        L.items && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: L.items })
      ] }),
      /* @__PURE__ */ n(o, { children: [
        /* @__PURE__ */ e(D, { type: "button", variant: "outline", onClick: s, children: r("Cancel") }),
        /* @__PURE__ */ e(D, { type: "submit", disabled: i.processing, children: r("Save shipment") })
      ] })
    ] })
  ] }) });
}
function ke({ order: c, onClose: t }) {
  const { Dialog: s, DialogContent: d, DialogFooter: C, DialogHeader: o, DialogTitle: M, DialogDescription: g, Button: D, Input: y, Label: $, Checkbox: _ } = J, f = H.useForm({
    amount: c.totals.refundable,
    reason: "",
    restock: !1,
    items: c.items.map((m) => ({ order_item_id: m.id, quantity: 0 }))
  }), I = f.errors;
  return /* @__PURE__ */ e(s, { open: !0, onOpenChange: (m) => !m && t(), children: /* @__PURE__ */ n(d, { children: [
    /* @__PURE__ */ n(o, { children: [
      /* @__PURE__ */ e(M, { children: r("Refund") }),
      /* @__PURE__ */ e(g, { children: r("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (m) => {
      m.preventDefault(), f.post(u(`commerce/orders/${c.id}/refunds`), { preserveScroll: !0, onSuccess: t });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e($, { htmlFor: "r-amount", children: r("Amount") }),
        /* @__PURE__ */ e(ie, { id: "r-amount", value: f.data.amount, onChange: (m) => f.setData("amount", m) }),
        I.amount && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: I.amount })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ e("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: r("Items returned (optional)") }),
        c.items.map((m, P) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            m.name,
            m.variant_title ? ` · ${m.variant_title}` : ""
          ] }),
          /* @__PURE__ */ e(
            y,
            {
              type: "number",
              min: 0,
              max: m.quantity - m.refunded_quantity,
              className: "cm:w-20",
              value: f.data.items[P].quantity,
              onChange: (i) => f.setData("items", f.data.items.map((O, A) => A === P ? { ...O, quantity: Number(i.target.value) } : O))
            }
          )
        ] }, m.id))
      ] }),
      /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ e(_, { checked: f.data.restock, onCheckedChange: (m) => f.setData("restock", m === !0) }),
        " ",
        r("Put the returned items back in stock")
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e($, { htmlFor: "r-reason", children: r("Reason") }),
        /* @__PURE__ */ e(y, { id: "r-reason", value: f.data.reason, onChange: (m) => f.setData("reason", m.target.value) })
      ] }),
      /* @__PURE__ */ n(C, { children: [
        /* @__PURE__ */ e(D, { type: "button", variant: "outline", onClick: t, children: r("Cancel") }),
        /* @__PURE__ */ e(D, { type: "submit", disabled: f.processing, children: r("Record refund") })
      ] })
    ] })
  ] }) });
}
const v = (c) => pe(c), Y = (c) => ({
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
})[c] ?? "neutral", K = (c) => new Intl.NumberFormat(he()).format(c);
function Pe(c) {
  const { order: t, transitions: s, can: d, panels: C } = c, {
    Button: o,
    Textarea: M,
    Label: g,
    Checkbox: D,
    Input: y,
    Dialog: $,
    DialogContent: _,
    DialogFooter: f,
    DialogHeader: I,
    DialogTitle: m,
    DialogDescription: P,
    DropdownMenu: i,
    DropdownMenuTrigger: O,
    DropdownMenuContent: A,
    DropdownMenuItem: L
  } = J, { Link: W, router: x } = H;
  se(), me([{ label: r("Shop"), href: u("commerce") }, { label: r("Orders"), href: u("commerce/orders") }, { label: t.number }]);
  const h = `commerce/orders/${t.id}`, [T, E] = B.useState(null), [G, Z] = B.useState(""), [Q, j] = B.useState(!1), [l, b] = B.useState(!1), [F, S] = B.useState(!1), N = H.useForm({ message: "", customer: !1 }), k = H.useForm({ reference: "", paid_at: "", account: "" }), U = de.orderPanels(), [V, ce] = fe(), ee = t.type === "quote", te = s.filter((a) => a.permission && a.allowed), ae = t.items.reduce((a, p) => a + p.quantity, 0), le = t.items.some((a) => a.image), re = (a, p) => x.post(u(`${h}/transition`), { to: a, reason: p ?? null }, { preserveScroll: !0, onFinish: () => E(null) });
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      oe,
      {
        title: t.type === "quote" ? r("Quote :number", { number: t.number }) : r("Order :number", { number: t.number }),
        description: /* @__PURE__ */ n(R, { children: [
          r("Placed :date", { date: v(t.placed_at) }),
          " · ",
          t.channel_label ?? t.channel,
          t.trashed ? " · " + r("in the trash") : ""
        ] }),
        back: { href: u("commerce/orders"), label: r("Back to orders") },
        actions: /* @__PURE__ */ n(R, { children: [
          te.length > 0 && /* @__PURE__ */ n(i, { children: [
            /* @__PURE__ */ e(O, { asChild: !0, children: /* @__PURE__ */ e(o, { type: "button", variant: "outline", children: r("Change status") }) }),
            /* @__PURE__ */ e(A, { align: "end", children: te.map((a) => /* @__PURE__ */ e(L, { variant: a.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              a.to === "cancelled" || a.to === "on_hold" ? (Z(""), E(a)) : re(a.to);
            }, children: a.to === "cancelled" ? r("Cancel order…") : a.to === "on_hold" ? r("Put on hold…") : r("Mark :status", { status: a.label.toLowerCase() }) }, a.to)) })
          ] }),
          d.mark_paid && /* @__PURE__ */ e(o, { variant: "outline", onClick: () => j(!0), children: r("Mark paid") }),
          d.pickup_ready && /* @__PURE__ */ e(o, { variant: "outline", onClick: () => x.post(u(`${h}/pickup-ready`), {}, { preserveScroll: !0 }), children: r("Mark ready for pickup") }),
          d.picked_up && /* @__PURE__ */ e(o, { variant: "outline", onClick: async () => {
            await V({ title: r("Mark everything left as picked up by the customer?"), confirmLabel: r("Mark picked up") }) && x.post(u(`${h}/picked-up`), {}, { preserveScroll: !0 });
          }, children: r("Mark picked up") }),
          d.shipments && !t.pickup && t.items.some((a) => a.unfulfilled > 0) && /* @__PURE__ */ e(o, { variant: "outline", onClick: () => b(!0), children: r("Add shipment") })
        ] }),
        primary: d.respond_quote ? /* @__PURE__ */ e(o, { asChild: !0, children: /* @__PURE__ */ e(W, { href: u(`${h}/quote`), children: t.status === "quoted" ? r("Edit quote") : r("Send a quote") }) }) : void 0,
        menu: [
          { label: r("Preview as customer"), href: t.storefront_url, external: !0 },
          ...d.edit_items ? [{ label: r("Edit items"), href: u(`${h}/edit`) }] : [],
          ...d.refund ? [{ label: r("Refund…"), onSelect: () => S(!0) }] : [],
          ...d.send_link ? [{ label: r("Send payment link"), onSelect: () => x.post(u(`${h}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...d.delete && !t.trashed ? [{ label: r("Move to trash"), destructive: !0, group: r("Delete"), onSelect: async () => {
            await V({ title: ee ? r("Move this quote to the trash?") : r("Move this order to the trash?"), description: r("You can restore it from the trash."), confirmLabel: r("Move to trash"), destructive: !0 }) && x.delete(u(h));
          } }] : [],
          ...d.delete && t.trashed ? [{ label: r("Restore"), group: r("Delete"), onSelect: () => x.post(u(`${h}/restore`)) }] : [],
          ...d.force_delete ? [{ label: r("Delete for good"), destructive: !0, group: r("Delete"), onSelect: async () => {
            await V({ title: ee ? r("Delete quote :number for good?", { number: t.number }) : r("Delete order :number for good?", { number: t.number }), description: r("This can't be undone."), confirmLabel: r("Delete for good"), destructive: !0 }) && x.delete(u(`${h}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: be(t).map((a) => {
          const p = { status: r("Status"), payment: r("Payment"), fulfillment: r("Shipping") }[a.kind];
          return /* @__PURE__ */ n("span", { title: `${p}: ${a.label}`, "data-badge": a.kind, className: "cm:inline-flex", children: [
            /* @__PURE__ */ n("span", { className: "cm:sr-only", children: [
              p,
              ": "
            ] }),
            /* @__PURE__ */ e(z, { tone: Y(a.status), children: a.label })
          ] }, a.kind);
        }) })
      }
    ),
    /* @__PURE__ */ e(ue, { page: "orders", initial: c.collapsed, children: /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(w, { id: "items", collapsible: !0, title: r("Items"), summary: `${ae === 1 ? r("1 item") : r(":count items", { count: K(ae) })} · ${t.totals.total}`, contentClassName: "cm:grid cm:gap-5", children: [
          /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border", children: t.items.map((a) => /* @__PURE__ */ e(we, { item: a, withPhotos: le, shipped: t.fulfillment_status !== "not_required" }, a.id)) }),
          /* @__PURE__ */ n("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ e(q, { label: r("Subtotal"), value: t.totals.subtotal }),
            t.adjustments.filter((a) => a.kind !== "tax").map((a, p) => /* @__PURE__ */ e(q, { label: `${a.label}${a.code ? ` (${a.code})` : ""}`, value: a.amount, muted: !0 }, p)),
            t.totals.shipping !== null && /* @__PURE__ */ e(q, { label: `${r("Shipping")}${t.shipping_method?.label ? ` · ${t.shipping_method.label}` : ""}`, value: t.totals.shipping }),
            t.adjustments.filter((a) => a.kind === "tax").map((a, p) => /* @__PURE__ */ e(q, { label: `${a.label}${a.included ? " " + r("(included)") : ""}`, value: a.amount, muted: !0 }, `t${p}`)),
            /* @__PURE__ */ e(q, { label: r("Total"), value: t.totals.total, strong: !0 }),
            t.type === "order" && /* @__PURE__ */ e(q, { label: r("Paid"), value: t.totals.paid, muted: !0 }),
            t.totals.refunded && /* @__PURE__ */ e(q, { label: r("Refunded"), value: `−${t.totals.refunded}`, muted: !0 }),
            t.totals.deposit && /* @__PURE__ */ e(q, { label: r("Deposit asked"), value: t.totals.deposit, muted: !0 }),
            t.totals.balance && /* @__PURE__ */ e(q, { label: t.totals.balance_due_at ? r("Balance, due :date", { date: v(t.totals.balance_due_at) }) : r("Balance"), value: t.totals.balance })
          ] })
        ] }),
        (t.payments.length > 0 || t.confirmations.length > 0) && /* @__PURE__ */ n(w, { id: "payments", collapsible: !0, title: r("Payments"), summary: t.payment_label, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          t.payments.map((a) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                a.method,
                " · ",
                a.amount
              ] }),
              /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                a.reference && /* @__PURE__ */ n(R, { children: [
                  r("Ref :reference", { reference: a.reference }),
                  " · "
                ] }),
                a.paid_at ? r("Paid :date", { date: v(a.paid_at) }) : a.expires_at ? r("Due :date", { date: v(a.expires_at) }) : "",
                a.refunded && " · " + r("refunded :amount", { amount: a.refunded })
              ] })
            ] }),
            /* @__PURE__ */ e(z, { tone: Y(a.status), children: a.status.replace(/_/g, " ") })
          ] }, a.id)),
          t.confirmations.map((a) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-dashed cm:p-3", children: [
            /* @__PURE__ */ n("span", { children: [
              r("Confirmation from :sender", { sender: a.sender_name + (a.sender_bank ? ` (${a.sender_bank})` : "") }),
              " · ",
              a.amount,
              a.proof_url && /* @__PURE__ */ n(R, { children: [
                " · ",
                /* @__PURE__ */ e("a", { href: a.proof_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: r("proof") })
              ] })
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ e(z, { tone: a.status === "approved" ? "ok" : a.status === "rejected" ? "error" : "warning", children: a.status }),
              a.review && /* @__PURE__ */ e(ge, { confirmation: a.review })
            ] })
          ] }, a.id))
        ] }),
        t.shipments.length > 0 && /* @__PURE__ */ e(w, { id: "shipments", collapsible: !0, title: r("Shipments"), summary: `${t.shipments.length === 1 ? r("1 shipment") : r(":count shipments", { count: K(t.shipments.length) })} · ${t.fulfillment_label}`, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: t.shipments.map((a) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between", children: [
            /* @__PURE__ */ n("span", { className: "cm:font-medium", children: [
              a.courier,
              a.service ? ` ${a.service}` : "",
              a.tracking_number && /* @__PURE__ */ n(R, { children: [
                " · ",
                a.tracking_url ? /* @__PURE__ */ e("a", { href: a.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: a.tracking_number }) : a.tracking_number
              ] })
            ] }),
            /* @__PURE__ */ e(z, { tone: Y(a.status), children: a.status.replace(/_/g, " ") })
          ] }),
          /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            a.items.map((p) => `${p.quantity} × ${p.name}`).join(", "),
            " · ",
            r("shipped :date", { date: v(a.shipped_at) }),
            a.delivered_at ? " · " + r("delivered :date", { date: v(a.delivered_at) }) : ""
          ] }),
          d.shipments && a.status !== "delivered" && /* @__PURE__ */ e("div", { children: /* @__PURE__ */ e(o, { size: "sm", variant: "outline", onClick: () => x.post(u(`${h}/shipments/${a.id}/delivered`), {}, { preserveScroll: !0 }), children: r("Mark delivered") }) })
        ] }, a.id)) }),
        t.downloads.length > 0 && /* @__PURE__ */ e(w, { id: "downloads", collapsible: !0, title: r("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: t.downloads.map((a) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ n("span", { children: [
            /* @__PURE__ */ e("span", { className: "cm:font-medium", children: a.name }),
            " · ",
            r(":count downloaded", { count: a.count }),
            a.remaining !== null ? " · " + r(":count left", { count: a.remaining }) : "",
            a.expires_at ? " · " + r("until :date", { date: v(a.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ e(z, { tone: a.state === "active" ? "ok" : "warning", children: a.state.replace("_", " ") }),
            d.edit && ["resend", "extend", "reset", "revoke"].map((p) => /* @__PURE__ */ e(o, { size: "sm", variant: "ghost", onClick: () => x.post(u(`${h}/downloads/${a.id}`), { action: p }, { preserveScroll: !0 }), children: { resend: r("Resend"), extend: r("+7 days"), reset: r("Reset count"), revoke: r("Revoke") }[p] }, p))
          ] })
        ] }, a.id)) }),
        t.refunds.length > 0 && /* @__PURE__ */ e(w, { id: "refunds", collapsible: !0, title: r("Refunds"), summary: t.totals.refunded ?? void 0, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: t.refunds.map((a) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ n("span", { children: [
              a.amount,
              " · ",
              v(a.created_at),
              a.reason ? ` · ${a.reason}` : "",
              a.restock ? " · " + r("restocked") : ""
            ] }),
            a.status === "pending" && /* @__PURE__ */ e(z, { tone: "warning", children: a.stale ? r("Not confirmed") : r("Waiting for the provider") }),
            a.status === "failed" && /* @__PURE__ */ e(z, { tone: "error", children: r("Not made") })
          ] }),
          a.status === "pending" && a.stale && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ e("p", { children: r("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            d.refund && /* @__PURE__ */ n("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ e(o, { size: "sm", variant: "outline", onClick: () => x.post(u(`${h}/refunds/${a.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: r("It went through") }),
              /* @__PURE__ */ e(o, { size: "sm", variant: "ghost", onClick: () => x.post(u(`${h}/refunds/${a.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: r("It didn't") })
            ] })
          ] })
        ] }, a.id)) }),
        C.map((a) => {
          const p = U[a.key];
          return p ? /* @__PURE__ */ e(w, { id: `panel-${a.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: a.label, children: /* @__PURE__ */ e(p, { order: t, data: a.data }) }, a.key) : null;
        }),
        /* @__PURE__ */ n(w, { id: "timeline", collapsible: !0, title: r("Timeline"), summary: t.timeline.length === 1 ? r("1 event") : r(":count events", { count: K(t.timeline.length) }), contentClassName: "cm:grid cm:gap-4", children: [
          d.edit && /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-2", onSubmit: (a) => {
            a.preventDefault(), N.post(u(`${h}/notes`), { preserveScroll: !0, onSuccess: () => N.reset() });
          }, children: [
            /* @__PURE__ */ e(g, { htmlFor: "o-note", className: "cm:sr-only", children: r("Note") }),
            /* @__PURE__ */ e(M, { id: "o-note", placeholder: r("Add a note…"), value: N.data.message, onChange: (a) => N.setData("message", a.target.value) }),
            /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
              /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(D, { checked: N.data.customer, onCheckedChange: (a) => N.setData("customer", a === !0) }),
                " ",
                r("Send to the customer")
              ] }),
              /* @__PURE__ */ e(o, { size: "sm", type: "submit", disabled: N.processing || N.data.message.trim() === "", children: r("Add note") })
            ] })
          ] }),
          /* @__PURE__ */ e("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: t.timeline.map((a) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: a.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
            /* @__PURE__ */ e("span", { className: "cm:whitespace-pre-line", children: a.message }),
            /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
              v(a.created_at),
              " · ",
              a.actor ?? a.source,
              a.visibility === "customer" ? " · " + r("to the customer") : ""
            ] })
          ] }, a.id)) })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(w, { id: "customer", collapsible: !0, title: r("Customer"), summary: t.customer.name ?? t.customer.email ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ e("p", { className: "cm:font-medium", children: t.customer.href ? /* @__PURE__ */ e(W, { href: u(t.customer.href), className: "cm:hover:underline", children: t.customer.name ?? t.customer.email }) : t.customer.name ?? t.customer.email }),
          t.customer.email && /* @__PURE__ */ e("a", { href: `mailto:${t.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: t.customer.email }),
          t.customer.phone && /* @__PURE__ */ e("a", { href: `https://wa.me/${t.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: t.customer.phone }),
          t.customer.guest && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: r("No account yet: the order joins theirs when they sign in with this email") })
        ] }),
        /* @__PURE__ */ n(
          w,
          {
            id: "addresses",
            collapsible: !0,
            title: r("Addresses"),
            summary: t.pickup ? r("Pickup") : t.shipping_address?.city ?? void 0,
            actions: d.edit_addresses ? /* @__PURE__ */ e(o, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(W, { href: u(`${h}/addresses`), children: r("Edit") }) }) : void 0,
            contentClassName: "cm:grid cm:gap-3 cm:text-sm",
            children: [
              t.pickup && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: r("Pickup") }),
                /* @__PURE__ */ n("p", { children: [
                  t.pickup.name,
                  /* @__PURE__ */ e("br", {}),
                  t.pickup.address
                ] }),
                t.pickup.ready_at && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: r("Ready for pickup since :date", { date: v(t.pickup.ready_at) }) })
              ] }),
              t.shipping_address_text && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: r("Shipping") }),
                /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: t.shipping_address_text }),
                t.shipping_pin?.thumbnail && /* @__PURE__ */ e(Ce, { thumbnail: t.shipping_pin.thumbnail, label: r("Delivery pin") }),
                t.shipping_pin && /* @__PURE__ */ n("p", { className: "cm:mt-1", children: [
                  /* @__PURE__ */ e("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: t.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: r("Open in Google Maps") }),
                  t.shipping_pin.source && /* @__PURE__ */ e("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: t.shipping_pin.source === "gps" ? r("Pin from the customer's location") : t.shipping_pin.source === "geocoded" ? r("Pin from the address, confirmed by the customer") : r("Pin placed by the customer") })
                ] })
              ] }),
              t.billing_address_text && t.billing_address_text !== t.shipping_address_text && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: r("Billing") }),
                /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: t.billing_address_text })
              ] }),
              t.dropship && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ e("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: r("Dropshipper") }),
                /* @__PURE__ */ n("p", { children: [
                  t.dropship.name,
                  " · ",
                  t.dropship.phone
                ] })
              ] }),
              !t.shipping_address_text && !t.billing_address_text && !t.pickup && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: r("No address.") })
            ]
          }
        ),
        (t.customer_note || t.fields && Object.keys(t.fields).length > 0) && /* @__PURE__ */ n(w, { id: "from-customer", collapsible: !0, title: r("From the customer"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          t.customer_note && /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: t.customer_note }),
          t.fields && Object.entries(t.fields).map(([a, p]) => /* @__PURE__ */ n("p", { children: [
            /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
              a.replace(/_/g, " "),
              ":"
            ] }),
            " ",
            String(p ?? "")
          ] }, a))
        ] }),
        /* @__PURE__ */ n(w, { id: "details", collapsible: !0, title: r("Details"), summary: t.payment_method_title ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          t.payment_method_title && /* @__PURE__ */ e("p", { children: r("Payment: :method", { method: t.payment_method_title }) }),
          t.expires_at && t.payment_status === "unpaid" && /* @__PURE__ */ e("p", { children: r("Pay before :date", { date: v(t.expires_at) }) }),
          t.paid_at && /* @__PURE__ */ e("p", { children: r("Paid :date", { date: v(t.paid_at) }) }),
          t.completed_at && /* @__PURE__ */ e("p", { children: r("Completed :date", { date: v(t.completed_at) }) }),
          t.cancelled_at && /* @__PURE__ */ n("p", { children: [
            r("Cancelled :date", { date: v(t.cancelled_at) }),
            t.cancel_reason ? ` — ${t.cancel_reason}` : ""
          ] }),
          t.quote_valid_until && /* @__PURE__ */ e("p", { children: r("Quote valid until :date", { date: v(t.quote_valid_until) }) }),
          t.documents.length > 0 && /* @__PURE__ */ e("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: t.documents.map((a) => /* @__PURE__ */ e(o, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ n("a", { href: a.url, target: "_blank", rel: "noreferrer", children: [
            a.label,
            a.number ? ` ${a.number}` : ""
          ] }) }, a.type)) })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ e($, { open: T !== null, onOpenChange: (a) => !a && E(null), children: /* @__PURE__ */ n(_, { children: [
      /* @__PURE__ */ n(I, { children: [
        /* @__PURE__ */ e(m, { children: T?.to === "cancelled" ? r("Cancel this order?") : r("Put this order on hold?") }),
        /* @__PURE__ */ e(P, { children: T?.to === "cancelled" ? r("Stock, flash sale quantities and voucher uses are given back.") : r("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(g, { htmlFor: "o-reason", children: r("Reason (on the timeline)") }),
        /* @__PURE__ */ e(y, { id: "o-reason", value: G, onChange: (a) => Z(a.target.value) })
      ] }),
      /* @__PURE__ */ n(f, { children: [
        /* @__PURE__ */ e(o, { variant: "outline", onClick: () => E(null), children: r("Back") }),
        /* @__PURE__ */ e(o, { onClick: () => T && re(T.to, G), children: r("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ e($, { open: Q, onOpenChange: j, children: /* @__PURE__ */ n(_, { children: [
      /* @__PURE__ */ n(I, { children: [
        /* @__PURE__ */ e(m, { children: r("Mark as paid") }),
        /* @__PURE__ */ e(P, { children: r("Record a payment you received outside the store (:amount).", { amount: t.totals.total }) })
      ] }),
      /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (a) => {
        a.preventDefault(), k.post(u(`${h}/mark-paid`), { preserveScroll: !0, onSuccess: () => j(!1) });
      }, children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(g, { htmlFor: "p-ref", children: r("Reference") }),
          /* @__PURE__ */ e(y, { id: "p-ref", value: k.data.reference, onChange: (a) => k.setData("reference", a.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(g, { htmlFor: "p-date", children: r("Paid on") }),
          /* @__PURE__ */ e(y, { id: "p-date", type: "datetime-local", value: k.data.paid_at, onChange: (a) => k.setData("paid_at", a.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(g, { htmlFor: "p-acc", children: r("Into account") }),
          /* @__PURE__ */ e(y, { id: "p-acc", value: k.data.account, onChange: (a) => k.setData("account", a.target.value) })
        ] }),
        /* @__PURE__ */ e(f, { children: /* @__PURE__ */ e(o, { type: "submit", disabled: k.processing, children: r("Record payment") }) })
      ] })
    ] }) }),
    l && /* @__PURE__ */ e(Ne, { order: t, couriers: c.couriers, onClose: () => b(!1) }),
    F && /* @__PURE__ */ e(ke, { order: t, onClose: () => S(!1) }),
    ce
  ] });
}
function q({ label: c, value: t, muted: s, strong: d }) {
  const C = d ? "cm:text-base cm:font-semibold" : s ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ n(R, { children: [
    d && /* @__PURE__ */ e("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ e("dt", { className: `cm:min-w-0 ${C}`, children: c }),
    /* @__PURE__ */ e("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${C}`, children: t })
  ] });
}
function we({ item: c, withPhotos: t, shipped: s }) {
  const { Link: d } = H, C = c.price_source.label && c.price_source.label !== c.twin_label ? c.price_source.label : null, o = [
    c.sku ? r("SKU :sku", { sku: c.sku }) : null,
    C,
    c.requires_shipping && s ? r("shipped :done/:total", { done: c.fulfilled_quantity, total: c.quantity }) : null,
    c.refunded_quantity > 0 ? r("refunded :count", { count: c.refunded_quantity }) : null
  ].filter((g) => !!g), M = c.twin_label !== null && c.twin_label === c.details.join(", ");
  return /* @__PURE__ */ n("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": c.id, children: [
    t && /* @__PURE__ */ e("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: c.image && /* @__PURE__ */ e("img", { src: c.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          c.product_href ? /* @__PURE__ */ e(d, { href: u(c.product_href), className: "cm:hover:underline", children: c.name }) : /* @__PURE__ */ e("span", { children: c.name }),
          c.twin_label && !M && /* @__PURE__ */ e("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: c.twin_label })
        ] }),
        c.variant_title && /* @__PURE__ */ e("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: c.variant_title }),
        c.details.map((g) => /* @__PURE__ */ e("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: g }, g)),
        c.components.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: c.components.map((g, D) => /* @__PURE__ */ n("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ n("span", { className: "cm:tabular-nums", children: [
            g.quantity,
            "×"
          ] }),
          /* @__PURE__ */ e("span", { className: "cm:min-w-0", children: g.piece })
        ] }, D)) }),
        o.length > 0 && /* @__PURE__ */ e("p", { className: "cm:pt-0.5 cm:text-xs cm:leading-snug cm:text-muted-foreground", children: o.join(" · ") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-row-reverse cm:items-baseline cm:justify-between cm:gap-3 cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-1", children: [
        /* @__PURE__ */ e("p", { className: "cm:font-medium cm:tabular-nums cm:whitespace-nowrap", children: c.total }),
        /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:text-right", children: [
          /* @__PURE__ */ n("span", { className: "cm:whitespace-nowrap", children: [
            c.quantity,
            " × ",
            c.regular_unit_price && /* @__PURE__ */ n(R, { children: [
              /* @__PURE__ */ e("del", { children: c.regular_unit_price }),
              " "
            ] }),
            c.unit_price_formatted
          ] }),
          c.discount && /* @__PURE__ */ n("span", { className: "cm:block", children: [
            "−",
            c.discount
          ] })
        ] })
      ] })
    ] })
  ] });
}
function Ce({ thumbnail: c, label: t }) {
  return /* @__PURE__ */ n("a", { href: c.url, target: "_blank", rel: "noopener noreferrer", "aria-label": t, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ e("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${c.offset_x}px)`, top: `calc(50% - ${c.offset_y}px)`, width: 768, height: 512 }, children: c.tiles.map((s) => /* @__PURE__ */ e("img", { src: s.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: s.left, top: s.top, width: 256, height: 256 } }, s.url)) }),
    /* @__PURE__ */ e("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ e("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    c.attribution && /* @__PURE__ */ e("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: c.attribution })
  ] });
}
export {
  Pe as default
};
