import { R as B, i as H, b as t, c as K, j as n, t as a, M as le, a as u, F as M, d as ie, u as se, e as me, P as de, S as q, x as oe, A as w, n as ue } from "./main-BvQXxWqS.js";
import { P as pe } from "./PaymentConfirmationDialog-BMQDw3d7.js";
import { u as he } from "./ConfirmDialog-DTrmy9M7.js";
function re(c) {
  return c.filter((e) => e.unfulfilled > 0);
}
function ge(c) {
  return re(c).reduce((e, s) => e + s.unfulfilled, 0);
}
function fe(c) {
  return c.components.map((e) => {
    const s = c.quantity > 0 ? e.quantity / c.quantity : e.quantity;
    return Number.isInteger(s) && s > 1 ? `${s} × ${e.piece}` : e.piece;
  }).join(", ");
}
function J(c) {
  const e = c.trim();
  return /^\d+$/.test(e) ? Number(e) : e === "" ? null : NaN;
}
function be(c, e) {
  const s = J(c);
  return s === null ? null : Number.isNaN(s) || s < 0 ? "whole" : s > e ? "max" : null;
}
function ve(c, e) {
  return c ? { all: !0, items: [] } : { all: !1, items: e.map((s) => ({ order_item_id: s.order_item_id, quantity: J(s.quantity) ?? 0 })) };
}
function xe({ order: c, couriers: e, onClose: s }) {
  const { Dialog: d, DialogContent: C, DialogFooter: o, DialogHeader: I, DialogTitle: g, Button: D, Input: y, Label: $ } = K, _ = re(c.items), f = ge(_), L = _.length > 1, m = B.useId(), j = () => _.map((l) => ({ order_item_id: l.id, quantity: String(l.unfulfilled) })), i = H.useForm({
    courier: e[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    all: !0,
    rows: j()
  }), [O, A] = B.useState(!1), T = i.errors, W = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", x = i.data.rows.map((l, b) => be(l.quantity, _[b].unfulfilled)), p = !i.data.all && i.data.rows.every((l) => (J(l.quantity) ?? 0) === 0), z = (l) => {
    const b = x[l];
    return b === "whole" ? a("Enter a whole number.") : b === "max" ? a("Only :count left to ship.", { count: _[l].unfulfilled }) : T[`items.${l}.quantity`] ?? null;
  }, E = (l) => {
    A(!1), i.clearErrors(), i.setData({ ...i.data, all: l, rows: j() });
  }, Q = (l) => {
    l.preventDefault(), A(!0), !(!i.data.all && (p || x.some((b) => b !== null))) && (i.transform((b) => {
      const { rows: F, all: S, ...N } = b;
      return { ...N, ...ve(S, F) };
    }), i.post(u(`commerce/orders/${c.id}/shipments`), { preserveScroll: !0, onSuccess: s }));
  }, Z = (l) => `${l.name}${l.variant_title ? ` · ${l.variant_title}` : ""}`, U = (l) => /* @__PURE__ */ n(M, { children: [
    l.twin_label && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: l.twin_label }),
    l.components.length > 0 && /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: fe(l) })
  ] }), R = _.length === 1 ? _[0] : null;
  return /* @__PURE__ */ t(d, { open: !0, onOpenChange: (l) => !l && s(), children: /* @__PURE__ */ n(C, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ t(I, { children: /* @__PURE__ */ t(g, { children: a("Add a shipment") }) }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: Q, noValidate: !0, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-courier", children: a("Courier") }),
        /* @__PURE__ */ n("select", { id: "s-courier", className: W, value: i.data.courier, onChange: (l) => i.setData("courier", l.target.value), children: [
          e.map((l) => /* @__PURE__ */ t("option", { value: l.key, children: l.name }, l.key)),
          /* @__PURE__ */ t("option", { value: "", children: a("Other…") })
        ] })
      ] }),
      i.data.courier === "" && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-name", children: a("Courier name") }),
        /* @__PURE__ */ t(y, { id: "s-name", value: i.data.courier_name, onChange: (l) => i.setData("courier_name", l.target.value) }),
        T.courier_name && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: T.courier_name })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-service", children: a("Service") }),
        /* @__PURE__ */ t(y, { id: "s-service", placeholder: a("REG, YES…"), value: i.data.service, onChange: (l) => i.setData("service", l.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "s-tracking", children: a("Tracking number") }),
        /* @__PURE__ */ t(y, { id: "s-tracking", value: i.data.tracking_number, onChange: (l) => i.setData("tracking_number", l.target.value) })
      ] }),
      /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${m}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ t("span", { id: `${m}-label`, className: "cm:text-sm cm:font-medium", children: a("In this parcel") }),
          L && /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-expanded": !i.data.all,
              "aria-controls": m,
              onClick: () => E(!i.data.all),
              className: "cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background",
              children: [
                i.data.all ? a("Ship only some items") : a("Ship all remaining items"),
                /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "m6 9 6 6 6-6" }) })
              ]
            }
          )
        ] }),
        i.data.all && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm", children: [
          /* @__PURE__ */ t("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ t("path", { d: "M20 6 9 17l-5-5" }) }),
          R ? /* @__PURE__ */ n("span", { className: "cm:min-w-0", children: [
            Z(R),
            " × ",
            R.unfulfilled,
            U(R)
          ] }) : /* @__PURE__ */ t("span", { children: a("Ship all remaining items (:count)", { count: f }) })
        ] }),
        /* @__PURE__ */ t("ul", { id: m, hidden: i.data.all, className: "cm:grid cm:gap-3", children: _.map((l, b) => {
          const F = i.data.all ? null : z(b), S = `${m}-q${l.id}`;
          return /* @__PURE__ */ n("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ n("label", { htmlFor: S, children: [
                Z(l),
                " ",
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: a("(:count left)", { count: l.unfulfilled }) })
              ] }),
              U(l),
              F && /* @__PURE__ */ t("p", { id: `${S}-error`, className: "cm:text-xs cm:text-destructive", children: F })
            ] }),
            /* @__PURE__ */ t(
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
                onChange: (N) => i.setData("rows", i.data.rows.map((k, V) => V === b ? { ...k, quantity: N.target.value } : k))
              }
            )
          ] }, l.id);
        }) }),
        O && p && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: a("Choose what is in this parcel.") }),
        T.items && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: T.items })
      ] }),
      /* @__PURE__ */ n(o, { children: [
        /* @__PURE__ */ t(D, { type: "button", variant: "outline", onClick: s, children: a("Cancel") }),
        /* @__PURE__ */ t(D, { type: "submit", disabled: i.processing, children: a("Save shipment") })
      ] })
    ] })
  ] }) });
}
function _e({ order: c, onClose: e }) {
  const { Dialog: s, DialogContent: d, DialogFooter: C, DialogHeader: o, DialogTitle: I, DialogDescription: g, Button: D, Input: y, Label: $, Checkbox: _ } = K, f = H.useForm({
    amount: c.totals.refundable,
    reason: "",
    restock: !1,
    items: c.items.map((m) => ({ order_item_id: m.id, quantity: 0 }))
  }), L = f.errors;
  return /* @__PURE__ */ t(s, { open: !0, onOpenChange: (m) => !m && e(), children: /* @__PURE__ */ n(d, { children: [
    /* @__PURE__ */ n(o, { children: [
      /* @__PURE__ */ t(I, { children: a("Refund") }),
      /* @__PURE__ */ t(g, { children: a("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (m) => {
      m.preventDefault(), f.post(u(`commerce/orders/${c.id}/refunds`), { preserveScroll: !0, onSuccess: e });
    }, children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "r-amount", children: a("Amount") }),
        /* @__PURE__ */ t(le, { id: "r-amount", value: f.data.amount, onChange: (m) => f.setData("amount", m) }),
        L.amount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: L.amount })
      ] }),
      /* @__PURE__ */ n("fieldset", { className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ t("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: a("Items returned (optional)") }),
        c.items.map((m, j) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm", children: [
          /* @__PURE__ */ n("span", { children: [
            m.name,
            m.variant_title ? ` · ${m.variant_title}` : ""
          ] }),
          /* @__PURE__ */ t(
            y,
            {
              type: "number",
              min: 0,
              max: m.quantity - m.refunded_quantity,
              className: "cm:w-20",
              value: f.data.items[j].quantity,
              onChange: (i) => f.setData("items", f.data.items.map((O, A) => A === j ? { ...O, quantity: Number(i.target.value) } : O))
            }
          )
        ] }, m.id))
      ] }),
      /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
        /* @__PURE__ */ t(_, { checked: f.data.restock, onCheckedChange: (m) => f.setData("restock", m === !0) }),
        " ",
        a("Put the returned items back in stock")
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t($, { htmlFor: "r-reason", children: a("Reason") }),
        /* @__PURE__ */ t(y, { id: "r-reason", value: f.data.reason, onChange: (m) => f.setData("reason", m.target.value) })
      ] }),
      /* @__PURE__ */ n(C, { children: [
        /* @__PURE__ */ t(D, { type: "button", variant: "outline", onClick: e, children: a("Cancel") }),
        /* @__PURE__ */ t(D, { type: "submit", disabled: f.processing, children: a("Record refund") })
      ] })
    ] })
  ] }) });
}
const v = (c) => ue(c), G = (c) => ({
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
})[c] ?? "neutral";
function $e(c) {
  const { order: e, transitions: s, can: d, panels: C } = c, {
    Button: o,
    Textarea: I,
    Label: g,
    Checkbox: D,
    Input: y,
    Dialog: $,
    DialogContent: _,
    DialogFooter: f,
    DialogHeader: L,
    DialogTitle: m,
    DialogDescription: j,
    DropdownMenu: i,
    DropdownMenuTrigger: O,
    DropdownMenuContent: A,
    DropdownMenuItem: T
  } = K, { Link: W, router: x } = H;
  ie(), se([{ label: a("Shop"), href: u("commerce") }, { label: a("Orders"), href: u("commerce/orders") }, { label: e.number }]);
  const p = `commerce/orders/${e.id}`, [z, E] = B.useState(null), [Q, Z] = B.useState(""), [U, R] = B.useState(!1), [l, b] = B.useState(!1), [F, S] = B.useState(!1), N = H.useForm({ message: "", customer: !1 }), k = H.useForm({ reference: "", paid_at: "", account: "" }), V = me.orderPanels(), [Y, ne] = he(), X = e.type === "quote", ee = s.filter((r) => r.permission && r.allowed), te = e.items.reduce((r, h) => r + h.quantity, 0), ce = e.items.some((r) => r.image), ae = (r, h) => x.post(u(`${p}/transition`), { to: r, reason: h ?? null }, { preserveScroll: !0, onFinish: () => E(null) });
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(
      de,
      {
        title: e.type === "quote" ? a("Quote :number", { number: e.number }) : a("Order :number", { number: e.number }),
        description: /* @__PURE__ */ n(M, { children: [
          a("Placed :date", { date: v(e.placed_at) }),
          " · ",
          e.channel_label ?? e.channel,
          e.trashed ? " · " + a("in the trash") : ""
        ] }),
        back: { href: u("commerce/orders"), label: a("Back to orders") },
        actions: /* @__PURE__ */ n(M, { children: [
          ee.length > 0 && /* @__PURE__ */ n(i, { children: [
            /* @__PURE__ */ t(O, { asChild: !0, children: /* @__PURE__ */ t(o, { type: "button", variant: "outline", children: a("Change status") }) }),
            /* @__PURE__ */ t(A, { align: "end", children: ee.map((r) => /* @__PURE__ */ t(T, { variant: r.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              r.to === "cancelled" || r.to === "on_hold" ? (Z(""), E(r)) : ae(r.to);
            }, children: r.to === "cancelled" ? a("Cancel order…") : r.to === "on_hold" ? a("Put on hold…") : a("Mark :status", { status: r.label.toLowerCase() }) }, r.to)) })
          ] }),
          d.mark_paid && /* @__PURE__ */ t(o, { variant: "outline", onClick: () => R(!0), children: a("Mark paid") }),
          d.pickup_ready && /* @__PURE__ */ t(o, { variant: "outline", onClick: () => x.post(u(`${p}/pickup-ready`), {}, { preserveScroll: !0 }), children: a("Mark ready for pickup") }),
          d.picked_up && /* @__PURE__ */ t(o, { variant: "outline", onClick: async () => {
            await Y({ title: a("Mark everything left as picked up by the customer?"), confirmLabel: a("Mark picked up") }) && x.post(u(`${p}/picked-up`), {}, { preserveScroll: !0 });
          }, children: a("Mark picked up") }),
          d.shipments && !e.pickup && e.items.some((r) => r.unfulfilled > 0) && /* @__PURE__ */ t(o, { variant: "outline", onClick: () => b(!0), children: a("Add shipment") })
        ] }),
        primary: d.respond_quote ? /* @__PURE__ */ t(o, { asChild: !0, children: /* @__PURE__ */ t(W, { href: u(`${p}/quote`), children: e.status === "quoted" ? a("Edit quote") : a("Send a quote") }) }) : void 0,
        menu: [
          { label: a("Preview as customer"), href: e.storefront_url, external: !0 },
          ...d.edit_items ? [{ label: a("Edit items"), href: u(`${p}/edit`) }] : [],
          ...d.refund ? [{ label: a("Refund…"), onSelect: () => S(!0) }] : [],
          ...d.send_link ? [{ label: a("Send payment link"), onSelect: () => x.post(u(`${p}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...d.delete && !e.trashed ? [{ label: a("Move to trash"), destructive: !0, group: a("Delete"), onSelect: async () => {
            await Y({ title: X ? a("Move this quote to the trash?") : a("Move this order to the trash?"), description: a("You can restore it from the trash."), confirmLabel: a("Move to trash"), destructive: !0 }) && x.delete(u(p));
          } }] : [],
          ...d.delete && e.trashed ? [{ label: a("Restore"), group: a("Delete"), onSelect: () => x.post(u(`${p}/restore`)) }] : [],
          ...d.force_delete ? [{ label: a("Delete for good"), destructive: !0, group: a("Delete"), onSelect: async () => {
            await Y({ title: X ? a("Delete quote :number for good?", { number: e.number }) : a("Delete order :number for good?", { number: e.number }), description: a("This can't be undone."), confirmLabel: a("Delete for good"), destructive: !0 }) && x.delete(u(`${p}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
          /* @__PURE__ */ t(q, { tone: G(e.status), children: e.status_label }),
          e.type === "order" && /* @__PURE__ */ t(q, { tone: G(e.payment_status), children: e.payment_label }),
          e.type === "order" && e.fulfillment_status !== "not_required" && /* @__PURE__ */ t(q, { tone: G(e.fulfillment_status), children: e.fulfillment_label })
        ] })
      }
    ),
    /* @__PURE__ */ t(oe, { page: "orders", initial: c.collapsed, children: /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(w, { id: "items", collapsible: !0, title: a("Items"), summary: `${te === 1 ? a("1 item") : a(":count items", { count: te })} · ${e.totals.total}`, contentClassName: "cm:grid cm:gap-5", children: [
          /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: e.items.map((r) => /* @__PURE__ */ t(ye, { item: r, withPhotos: ce, shipped: e.fulfillment_status !== "not_required" }, r.id)) }),
          /* @__PURE__ */ n("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ t(P, { label: a("Subtotal"), value: e.totals.subtotal }),
            e.adjustments.filter((r) => r.kind !== "tax").map((r, h) => /* @__PURE__ */ t(P, { label: `${r.label}${r.code ? ` (${r.code})` : ""}`, value: r.amount, muted: !0 }, h)),
            e.totals.shipping !== null && /* @__PURE__ */ t(P, { label: `${a("Shipping")}${e.shipping_method?.label ? ` · ${e.shipping_method.label}` : ""}`, value: e.totals.shipping }),
            e.adjustments.filter((r) => r.kind === "tax").map((r, h) => /* @__PURE__ */ t(P, { label: `${r.label}${r.included ? " " + a("(included)") : ""}`, value: r.amount, muted: !0 }, `t${h}`)),
            /* @__PURE__ */ t(P, { label: a("Total"), value: e.totals.total, strong: !0 }),
            e.type === "order" && /* @__PURE__ */ t(P, { label: a("Paid"), value: e.totals.paid, muted: !0 }),
            e.totals.refunded && /* @__PURE__ */ t(P, { label: a("Refunded"), value: `−${e.totals.refunded}`, muted: !0 }),
            e.totals.deposit && /* @__PURE__ */ t(P, { label: a("Deposit asked"), value: e.totals.deposit, muted: !0 }),
            e.totals.balance && /* @__PURE__ */ t(P, { label: e.totals.balance_due_at ? a("Balance, due :date", { date: v(e.totals.balance_due_at) }) : a("Balance"), value: e.totals.balance })
          ] })
        ] }),
        (e.payments.length > 0 || e.confirmations.length > 0) && /* @__PURE__ */ n(w, { id: "payments", collapsible: !0, title: a("Payments"), summary: e.payment_label, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          e.payments.map((r) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
            /* @__PURE__ */ n("div", { children: [
              /* @__PURE__ */ n("p", { className: "cm:font-medium", children: [
                r.method,
                " · ",
                r.amount
              ] }),
              /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                r.reference && /* @__PURE__ */ n(M, { children: [
                  a("Ref :reference", { reference: r.reference }),
                  " · "
                ] }),
                r.paid_at ? a("Paid :date", { date: v(r.paid_at) }) : r.expires_at ? a("Due :date", { date: v(r.expires_at) }) : "",
                r.refunded && " · " + a("refunded :amount", { amount: r.refunded })
              ] })
            ] }),
            /* @__PURE__ */ t(q, { tone: G(r.status), children: r.status.replace(/_/g, " ") })
          ] }, r.id)),
          e.confirmations.map((r) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-dashed cm:p-3", children: [
            /* @__PURE__ */ n("span", { children: [
              a("Confirmation from :sender", { sender: r.sender_name + (r.sender_bank ? ` (${r.sender_bank})` : "") }),
              " · ",
              r.amount,
              r.proof_url && /* @__PURE__ */ n(M, { children: [
                " · ",
                /* @__PURE__ */ t("a", { href: r.proof_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: a("proof") })
              ] })
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(q, { tone: r.status === "approved" ? "ok" : r.status === "rejected" ? "error" : "warning", children: r.status }),
              r.review && /* @__PURE__ */ t(pe, { confirmation: r.review })
            ] })
          ] }, r.id))
        ] }),
        e.shipments.length > 0 && /* @__PURE__ */ t(w, { id: "shipments", collapsible: !0, title: a("Shipments"), summary: `${e.shipments.length === 1 ? a("1 shipment") : a(":count shipments", { count: e.shipments.length })} · ${e.fulfillment_label}`, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: e.shipments.map((r) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between", children: [
            /* @__PURE__ */ n("span", { className: "cm:font-medium", children: [
              r.courier,
              r.service ? ` ${r.service}` : "",
              r.tracking_number && /* @__PURE__ */ n(M, { children: [
                " · ",
                r.tracking_url ? /* @__PURE__ */ t("a", { href: r.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:underline", children: r.tracking_number }) : r.tracking_number
              ] })
            ] }),
            /* @__PURE__ */ t(q, { tone: G(r.status), children: r.status.replace(/_/g, " ") })
          ] }),
          /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            r.items.map((h) => `${h.quantity} × ${h.name}`).join(", "),
            " · ",
            a("shipped :date", { date: v(r.shipped_at) }),
            r.delivered_at ? " · " + a("delivered :date", { date: v(r.delivered_at) }) : ""
          ] }),
          d.shipments && r.status !== "delivered" && /* @__PURE__ */ t("div", { children: /* @__PURE__ */ t(o, { size: "sm", variant: "outline", onClick: () => x.post(u(`${p}/shipments/${r.id}/delivered`), {}, { preserveScroll: !0 }), children: a("Mark delivered") }) })
        ] }, r.id)) }),
        e.downloads.length > 0 && /* @__PURE__ */ t(w, { id: "downloads", collapsible: !0, title: a("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: e.downloads.map((r) => /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ n("span", { children: [
            /* @__PURE__ */ t("span", { className: "cm:font-medium", children: r.name }),
            " · ",
            a(":count downloaded", { count: r.count }),
            r.remaining !== null ? " · " + a(":count left", { count: r.remaining }) : "",
            r.expires_at ? " · " + a("until :date", { date: v(r.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ t(q, { tone: r.state === "active" ? "ok" : "warning", children: r.state.replace("_", " ") }),
            d.edit && ["resend", "extend", "reset", "revoke"].map((h) => /* @__PURE__ */ t(o, { size: "sm", variant: "ghost", onClick: () => x.post(u(`${p}/downloads/${r.id}`), { action: h }, { preserveScroll: !0 }), children: { resend: a("Resend"), extend: a("+7 days"), reset: a("Reset count"), revoke: a("Revoke") }[h] }, h))
          ] })
        ] }, r.id)) }),
        e.refunds.length > 0 && /* @__PURE__ */ t(w, { id: "refunds", collapsible: !0, title: a("Refunds"), summary: e.totals.refunded ?? void 0, contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: e.refunds.map((r) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ n("span", { children: [
              r.amount,
              " · ",
              v(r.created_at),
              r.reason ? ` · ${r.reason}` : "",
              r.restock ? " · " + a("restocked") : ""
            ] }),
            r.status === "pending" && /* @__PURE__ */ t(q, { tone: "warning", children: r.stale ? a("Not confirmed") : a("Waiting for the provider") }),
            r.status === "failed" && /* @__PURE__ */ t(q, { tone: "error", children: a("Not made") })
          ] }),
          r.status === "pending" && r.stale && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ t("p", { children: a("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            d.refund && /* @__PURE__ */ n("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ t(o, { size: "sm", variant: "outline", onClick: () => x.post(u(`${p}/refunds/${r.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: a("It went through") }),
              /* @__PURE__ */ t(o, { size: "sm", variant: "ghost", onClick: () => x.post(u(`${p}/refunds/${r.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: a("It didn't") })
            ] })
          ] })
        ] }, r.id)) }),
        C.map((r) => {
          const h = V[r.key];
          return h ? /* @__PURE__ */ t(w, { id: `panel-${r.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: r.label, children: /* @__PURE__ */ t(h, { order: e, data: r.data }) }, r.key) : null;
        }),
        /* @__PURE__ */ n(w, { id: "timeline", collapsible: !0, title: a("Timeline"), summary: e.timeline.length === 1 ? a("1 event") : a(":count events", { count: e.timeline.length }), contentClassName: "cm:grid cm:gap-4", children: [
          d.edit && /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-2", onSubmit: (r) => {
            r.preventDefault(), N.post(u(`${p}/notes`), { preserveScroll: !0, onSuccess: () => N.reset() });
          }, children: [
            /* @__PURE__ */ t(g, { htmlFor: "o-note", className: "cm:sr-only", children: a("Note") }),
            /* @__PURE__ */ t(I, { id: "o-note", placeholder: a("Add a note…"), value: N.data.message, onChange: (r) => N.setData("message", r.target.value) }),
            /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:justify-between cm:gap-2", children: [
              /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(D, { checked: N.data.customer, onCheckedChange: (r) => N.setData("customer", r === !0) }),
                " ",
                a("Send to the customer")
              ] }),
              /* @__PURE__ */ t(o, { size: "sm", type: "submit", disabled: N.processing || N.data.message.trim() === "", children: a("Add note") })
            ] })
          ] }),
          /* @__PURE__ */ t("ol", { className: "cm:grid cm:gap-3 cm:text-sm", children: e.timeline.map((r) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3", style: { borderColor: r.visibility === "customer" ? "var(--color-primary, currentColor)" : void 0 }, children: [
            /* @__PURE__ */ t("span", { className: "cm:whitespace-pre-line", children: r.message }),
            /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
              v(r.created_at),
              " · ",
              r.actor ?? r.source,
              r.visibility === "customer" ? " · " + a("to the customer") : ""
            ] })
          ] }, r.id)) })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(w, { id: "customer", collapsible: !0, title: a("Customer"), summary: e.customer.name ?? e.customer.email ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          /* @__PURE__ */ t("p", { className: "cm:font-medium", children: e.customer.href ? /* @__PURE__ */ t(W, { href: u(e.customer.href), className: "cm:hover:underline", children: e.customer.name ?? e.customer.email }) : e.customer.name ?? e.customer.email }),
          e.customer.email && /* @__PURE__ */ t("a", { href: `mailto:${e.customer.email}`, className: "cm:text-muted-foreground cm:hover:underline", children: e.customer.email }),
          e.customer.phone && /* @__PURE__ */ t("a", { href: `https://wa.me/${e.customer.phone.replace(/\D/g, "")}`, target: "_blank", rel: "noreferrer", className: "cm:text-muted-foreground cm:hover:underline", children: e.customer.phone }),
          e.customer.guest && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: a("No account yet: the order joins theirs when they sign in with this email") })
        ] }),
        /* @__PURE__ */ n(
          w,
          {
            id: "addresses",
            collapsible: !0,
            title: a("Addresses"),
            summary: e.pickup ? a("Pickup") : e.shipping_address?.city ?? void 0,
            actions: d.edit_addresses ? /* @__PURE__ */ t(o, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(W, { href: u(`${p}/addresses`), children: a("Edit") }) }) : void 0,
            contentClassName: "cm:grid cm:gap-3 cm:text-sm",
            children: [
              e.pickup && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: a("Pickup") }),
                /* @__PURE__ */ n("p", { children: [
                  e.pickup.name,
                  /* @__PURE__ */ t("br", {}),
                  e.pickup.address
                ] }),
                e.pickup.ready_at && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("Ready for pickup since :date", { date: v(e.pickup.ready_at) }) })
              ] }),
              e.shipping_address_text && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: a("Shipping") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: e.shipping_address_text }),
                e.shipping_pin?.thumbnail && /* @__PURE__ */ t(Ne, { thumbnail: e.shipping_pin.thumbnail, label: a("Delivery pin") }),
                e.shipping_pin && /* @__PURE__ */ n("p", { className: "cm:mt-1", children: [
                  /* @__PURE__ */ t("a", { className: "cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4", href: e.shipping_pin.url, target: "_blank", rel: "noopener noreferrer", children: a("Open in Google Maps") }),
                  e.shipping_pin.source && /* @__PURE__ */ t("span", { className: "cm:ml-2 cm:text-xs cm:text-muted-foreground", children: e.shipping_pin.source === "gps" ? a("Pin from the customer's location") : e.shipping_pin.source === "geocoded" ? a("Pin from the address, confirmed by the customer") : a("Pin placed by the customer") })
                ] })
              ] }),
              e.billing_address_text && e.billing_address_text !== e.shipping_address_text && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: a("Billing") }),
                /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: e.billing_address_text })
              ] }),
              e.dropship && /* @__PURE__ */ n("div", { children: [
                /* @__PURE__ */ t("p", { className: "cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: a("Dropshipper") }),
                /* @__PURE__ */ n("p", { children: [
                  e.dropship.name,
                  " · ",
                  e.dropship.phone
                ] })
              ] }),
              !e.shipping_address_text && !e.billing_address_text && !e.pickup && /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: a("No address.") })
            ]
          }
        ),
        (e.customer_note || e.fields && Object.keys(e.fields).length > 0) && /* @__PURE__ */ n(w, { id: "from-customer", collapsible: !0, title: a("From the customer"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: [
          e.customer_note && /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: e.customer_note }),
          e.fields && Object.entries(e.fields).map(([r, h]) => /* @__PURE__ */ n("p", { children: [
            /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
              r.replace(/_/g, " "),
              ":"
            ] }),
            " ",
            String(h ?? "")
          ] }, r))
        ] }),
        /* @__PURE__ */ n(w, { id: "details", collapsible: !0, title: a("Details"), summary: e.payment_method_title ?? void 0, contentClassName: "cm:grid cm:gap-1 cm:text-sm", children: [
          e.payment_method_title && /* @__PURE__ */ t("p", { children: a("Payment: :method", { method: e.payment_method_title }) }),
          e.expires_at && e.payment_status === "unpaid" && /* @__PURE__ */ t("p", { children: a("Pay before :date", { date: v(e.expires_at) }) }),
          e.paid_at && /* @__PURE__ */ t("p", { children: a("Paid :date", { date: v(e.paid_at) }) }),
          e.completed_at && /* @__PURE__ */ t("p", { children: a("Completed :date", { date: v(e.completed_at) }) }),
          e.cancelled_at && /* @__PURE__ */ n("p", { children: [
            a("Cancelled :date", { date: v(e.cancelled_at) }),
            e.cancel_reason ? ` — ${e.cancel_reason}` : ""
          ] }),
          e.quote_valid_until && /* @__PURE__ */ t("p", { children: a("Quote valid until :date", { date: v(e.quote_valid_until) }) }),
          e.documents.length > 0 && /* @__PURE__ */ t("div", { className: "cm:mt-2 cm:flex cm:flex-wrap cm:gap-2", children: e.documents.map((r) => /* @__PURE__ */ t(o, { size: "sm", variant: "outline", asChild: !0, children: /* @__PURE__ */ n("a", { href: r.url, target: "_blank", rel: "noreferrer", children: [
            r.label,
            r.number ? ` ${r.number}` : ""
          ] }) }, r.type)) })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ t($, { open: z !== null, onOpenChange: (r) => !r && E(null), children: /* @__PURE__ */ n(_, { children: [
      /* @__PURE__ */ n(L, { children: [
        /* @__PURE__ */ t(m, { children: z?.to === "cancelled" ? a("Cancel this order?") : a("Put this order on hold?") }),
        /* @__PURE__ */ t(j, { children: z?.to === "cancelled" ? a("Stock, flash sale quantities and voucher uses are given back.") : a("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ t(g, { htmlFor: "o-reason", children: a("Reason (on the timeline)") }),
        /* @__PURE__ */ t(y, { id: "o-reason", value: Q, onChange: (r) => Z(r.target.value) })
      ] }),
      /* @__PURE__ */ n(f, { children: [
        /* @__PURE__ */ t(o, { variant: "outline", onClick: () => E(null), children: a("Back") }),
        /* @__PURE__ */ t(o, { onClick: () => z && ae(z.to, Q), children: a("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ t($, { open: U, onOpenChange: R, children: /* @__PURE__ */ n(_, { children: [
      /* @__PURE__ */ n(L, { children: [
        /* @__PURE__ */ t(m, { children: a("Mark as paid") }),
        /* @__PURE__ */ t(j, { children: a("Record a payment you received outside the store (:amount).", { amount: e.totals.total }) })
      ] }),
      /* @__PURE__ */ n("form", { className: "cm:grid cm:gap-3", onSubmit: (r) => {
        r.preventDefault(), k.post(u(`${p}/mark-paid`), { preserveScroll: !0, onSuccess: () => R(!1) });
      }, children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(g, { htmlFor: "p-ref", children: a("Reference") }),
          /* @__PURE__ */ t(y, { id: "p-ref", value: k.data.reference, onChange: (r) => k.setData("reference", r.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(g, { htmlFor: "p-date", children: a("Paid on") }),
          /* @__PURE__ */ t(y, { id: "p-date", type: "datetime-local", value: k.data.paid_at, onChange: (r) => k.setData("paid_at", r.target.value) })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ t(g, { htmlFor: "p-acc", children: a("Into account") }),
          /* @__PURE__ */ t(y, { id: "p-acc", value: k.data.account, onChange: (r) => k.setData("account", r.target.value) })
        ] }),
        /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(o, { type: "submit", disabled: k.processing, children: a("Record payment") }) })
      ] })
    ] }) }),
    l && /* @__PURE__ */ t(xe, { order: e, couriers: c.couriers, onClose: () => b(!1) }),
    F && /* @__PURE__ */ t(_e, { order: e, onClose: () => S(!1) }),
    ne
  ] });
}
function P({ label: c, value: e, muted: s, strong: d }) {
  const C = d ? "cm:text-base cm:font-semibold" : s ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ n(M, { children: [
    d && /* @__PURE__ */ t("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ t("dt", { className: `cm:min-w-0 ${C}`, children: c }),
    /* @__PURE__ */ t("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${C}`, children: e })
  ] });
}
function ye({ item: c, withPhotos: e, shipped: s }) {
  const { Link: d } = H, C = c.price_source.label && c.price_source.label !== c.twin_label ? c.price_source.label : null, o = [
    c.sku ? a("SKU :sku", { sku: c.sku }) : null,
    C,
    c.requires_shipping && s ? a("shipped :done/:total", { done: c.fulfilled_quantity, total: c.quantity }) : null,
    c.refunded_quantity > 0 ? a("refunded :count", { count: c.refunded_quantity }) : null
  ].filter((g) => !!g), I = c.twin_label !== null && c.twin_label === c.details.join(", ");
  return /* @__PURE__ */ n("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": c.id, children: [
    e && /* @__PURE__ */ t("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: c.image && /* @__PURE__ */ t("img", { src: c.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ n("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          c.product_href ? /* @__PURE__ */ t(d, { href: u(c.product_href), className: "cm:hover:underline", children: c.name }) : /* @__PURE__ */ t("span", { children: c.name }),
          c.twin_label && !I && /* @__PURE__ */ t("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: c.twin_label })
        ] }),
        c.variant_title && /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: c.variant_title }),
        c.details.map((g) => /* @__PURE__ */ t("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: g }, g)),
        c.components.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: c.components.map((g, D) => /* @__PURE__ */ n("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ n("span", { className: "cm:tabular-nums", children: [
            g.quantity,
            "×"
          ] }),
          /* @__PURE__ */ t("span", { className: "cm:min-w-0", children: g.piece })
        ] }, D)) }),
        o.length > 0 && /* @__PURE__ */ t("p", { className: "cm:pt-0.5 cm:text-xs cm:leading-snug cm:text-muted-foreground", children: o.join(" · ") })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-row-reverse cm:items-baseline cm:justify-between cm:gap-3 cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-1", children: [
        /* @__PURE__ */ t("p", { className: "cm:font-medium cm:tabular-nums cm:whitespace-nowrap", children: c.total }),
        /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:text-right", children: [
          /* @__PURE__ */ n("span", { className: "cm:whitespace-nowrap", children: [
            c.quantity,
            " × ",
            c.regular_unit_price && /* @__PURE__ */ n(M, { children: [
              /* @__PURE__ */ t("del", { children: c.regular_unit_price }),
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
function Ne({ thumbnail: c, label: e }) {
  return /* @__PURE__ */ n("a", { href: c.url, target: "_blank", rel: "noopener noreferrer", "aria-label": e, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ t("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${c.offset_x}px)`, top: `calc(50% - ${c.offset_y}px)`, width: 768, height: 512 }, children: c.tiles.map((s) => /* @__PURE__ */ t("img", { src: s.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: s.left, top: s.top, width: 256, height: 256 } }, s.url)) }),
    /* @__PURE__ */ t("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ t("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    c.attribution && /* @__PURE__ */ t("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: c.attribution })
  ] });
}
export {
  $e as default
};
