import { R as j, i as W, b as e, c as Y, j as c, t, M as ue, m as se, a as x, F as A, p as pe, S as U, e as J, d as xe, u as ve, h as Ne, P as ye, C as _e, A as q } from "./main-DTjICguI.js";
import { a as le, P as ke } from "./PaymentConfirmationDialog-DConbzvq.js";
import { u as we } from "./ConfirmDialog-L4GV9QMA.js";
import { o as Ce } from "./orderBadges-D7bCVwSq.js";
function he(r) {
  return r.filter((n) => n.unfulfilled > 0);
}
function $e(r) {
  return he(r).reduce((n, l) => n + l.unfulfilled, 0);
}
function Se(r) {
  return r.components.map((n) => {
    const l = r.quantity > 0 ? n.quantity / r.quantity : n.quantity;
    return Number.isInteger(l) && l > 1 ? `${l} × ${n.piece}` : n.piece;
  }).join(", ");
}
function V(r) {
  const n = r.trim();
  return /^\d+$/.test(n) ? Number(n) : n === "" ? null : NaN;
}
function fe(r, n) {
  const l = V(r);
  return l === null ? null : Number.isNaN(l) || l < 0 ? "whole" : l > n ? "max" : null;
}
function De(r, n) {
  return r ? { all: !0, items: [] } : { all: !1, items: n.map((l) => ({ order_item_id: l.order_item_id, quantity: V(l.quantity) ?? 0 })) };
}
function X(r) {
  return Math.max(0, r.quantity - r.refunded_quantity);
}
function qe(r) {
  return r.filter((n) => X(n) > 0);
}
function Pe(r) {
  return r.reduce((n, l) => {
    const i = V(l.quantity);
    return n + (i === null || Number.isNaN(i) ? 0 : i);
  }, 0);
}
function me(r, n, l) {
  const i = V(r), g = i === null || Number.isNaN(i) ? 0 : i;
  return String(Math.min(l, Math.max(0, g + n)));
}
function je(r, n) {
  return r === null || r <= 0 ? "empty" : r > n ? "max" : null;
}
function Fe(r, n, l, i) {
  const g = i.map((d) => ({ order_item_id: d.order_item_id, quantity: V(d.quantity) ?? 0 })).filter((d) => !Number.isNaN(d.quantity) && d.quantity > 0);
  return { amount: r, reason: n.trim() === "" ? null : n.trim(), restock: l && g.length > 0, items: g };
}
function Me({ order: r, couriers: n, onClose: l }) {
  const { Dialog: i, DialogContent: g, DialogFooter: d, DialogHeader: o, DialogTitle: p, Button: k, Input: y, Label: T } = Y, [S] = j.useState(() => he(r.items)), F = $e(S), M = S.length > 1, h = j.useId(), H = () => S.map((s) => ({ order_item_id: s.id, quantity: String(s.unfulfilled) })), u = W.useForm({
    courier: n[0]?.key ?? "",
    courier_name: "",
    service: "",
    tracking_number: "",
    cost: null,
    all: !0,
    rows: H()
  }), [L, Z] = j.useState(!1), _ = u.errors, G = "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm", w = u.data.rows.map((s, b) => fe(s.quantity, S[b]?.unfulfilled ?? 0)), v = !u.data.all && u.data.rows.every((s) => (V(s.quantity) ?? 0) === 0), R = (s) => {
    const b = w[s];
    return b === "whole" ? t("Enter a whole number.") : b === "max" ? t("Only :count left to ship.", { count: S[s].unfulfilled }) : _[`items.${s}.quantity`] ?? null;
  }, E = (s) => {
    Z(!1), u.clearErrors(), u.setData({ ...u.data, all: s, rows: H() });
  }, K = (s) => {
    s.preventDefault(), Z(!0), !(!u.data.all && (v || w.some((b) => b !== null))) && (u.transform((b) => {
      const { rows: D, all: B, ...C } = b;
      return { ...C, ...De(B, D) };
    }), u.post(x(`commerce/orders/${r.id}/shipments`), { preserveScroll: !0, onSuccess: l }));
  }, Q = (s) => `${s.name}${s.variant_title ? ` · ${s.variant_title}` : ""}`, m = (s) => /* @__PURE__ */ c(A, { children: [
    s.twin_label && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: s.twin_label }),
    s.components.length > 0 && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: Se(s) })
  ] }), f = S.length === 1 ? S[0] : null;
  return /* @__PURE__ */ e(i, { open: !0, onOpenChange: (s) => !s && l(), children: /* @__PURE__ */ c(g, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ e(o, { children: /* @__PURE__ */ e(p, { children: t("Add a shipment") }) }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: K, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(T, { htmlFor: "s-courier", children: t("Courier") }),
        /* @__PURE__ */ c("select", { id: "s-courier", className: G, value: u.data.courier, onChange: (s) => u.setData("courier", s.target.value), children: [
          n.map((s) => /* @__PURE__ */ e("option", { value: s.key, children: s.name }, s.key)),
          /* @__PURE__ */ e("option", { value: "", children: t("Other…") })
        ] })
      ] }),
      u.data.courier === "" && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(T, { htmlFor: "s-name", children: t("Courier name") }),
        /* @__PURE__ */ e(y, { id: "s-name", value: u.data.courier_name, onChange: (s) => u.setData("courier_name", s.target.value) }),
        _.courier_name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: _.courier_name })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(T, { htmlFor: "s-service", children: t("Service") }),
        /* @__PURE__ */ e(y, { id: "s-service", placeholder: t("REG, YES…"), value: u.data.service, onChange: (s) => u.setData("service", s.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(T, { htmlFor: "s-tracking", children: t("Tracking number") }),
        /* @__PURE__ */ e(y, { id: "s-tracking", value: u.data.tracking_number, onChange: (s) => u.setData("tracking_number", s.target.value) })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(T, { htmlFor: "s-cost", children: t("Shipping cost (optional)") }),
        /* @__PURE__ */ e(ue, { id: "s-cost", value: u.data.cost, onChange: (s) => u.setData("cost", s), invalid: !!_.cost }),
        _.cost ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: _.cost }) : /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("What the courier charged for this parcel, for your records.") })
      ] }),
      /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${h}-label`, className: "cm:grid cm:gap-2", children: [
        /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3", children: [
          /* @__PURE__ */ e("span", { id: `${h}-label`, className: "cm:text-sm cm:font-medium", children: t("In this parcel") }),
          M && /* @__PURE__ */ c(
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
            Q(f),
            " × ",
            f.unfulfilled,
            m(f)
          ] }) : /* @__PURE__ */ e("span", { children: t("Ship all remaining items (:count)", { count: F }) })
        ] }),
        /* @__PURE__ */ e("ul", { id: h, hidden: u.data.all, className: "cm:grid cm:gap-3", children: S.map((s, b) => {
          const D = u.data.all ? null : R(b), B = `${h}-q${s.id}`;
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
              /* @__PURE__ */ c("label", { htmlFor: B, children: [
                Q(s),
                " ",
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("(:count left)", { count: s.unfulfilled }) })
              ] }),
              m(s),
              D && /* @__PURE__ */ e("p", { id: `${B}-error`, className: "cm:text-xs cm:text-destructive", children: D })
            ] }),
            /* @__PURE__ */ e(
              y,
              {
                id: B,
                type: "number",
                inputMode: "numeric",
                min: 0,
                max: s.unfulfilled,
                step: 1,
                className: "cm:w-20 cm:shrink-0",
                value: u.data.rows[b].quantity,
                "aria-invalid": D ? !0 : void 0,
                "aria-describedby": D ? `${B}-error` : void 0,
                onChange: (C) => u.setData("rows", u.data.rows.map((I, ee) => ee === b ? { ...I, quantity: C.target.value } : I))
              }
            )
          ] }, s.id);
        }) }),
        L && v && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: t("Choose what is in this parcel.") }),
        _.items && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: _.items })
      ] }),
      /* @__PURE__ */ c(d, { children: [
        /* @__PURE__ */ e(k, { type: "button", variant: "outline", onClick: l, children: t("Cancel") }),
        /* @__PURE__ */ e(k, { type: "submit", disabled: u.processing, children: t("Save shipment") })
      ] })
    ] })
  ] }) });
}
function Re({ id: r, value: n, max: l, invalid: i, describedBy: g, label: d, onChange: o }) {
  const p = V(n), k = "cm:flex cm:w-8 cm:sm:w-9 cm:shrink-0 cm:items-center cm:justify-center cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-inset cm:focus-visible:ring-ring cm:disabled:pointer-events-none cm:disabled:opacity-40";
  return /* @__PURE__ */ c("div", { className: `cm:flex cm:h-9 cm:w-24 cm:sm:w-[7.25rem] cm:shrink-0 cm:items-stretch cm:overflow-hidden cm:rounded-md cm:border cm:bg-background ${i ? "cm:border-destructive" : "cm:border-input"}`, children: [
    /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: k,
        "aria-label": t("Remove one: :item", { item: d }),
        "aria-controls": r,
        disabled: p === null || Number.isNaN(p) || p <= 0,
        onClick: () => o(me(n, -1, l)),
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
        "aria-describedby": g,
        className: "cm:w-0 cm:min-w-0 cm:flex-1 cm:border-x cm:border-input cm:bg-transparent cm:text-center cm:text-sm cm:tabular-nums cm:outline-none cm:focus-visible:bg-muted/50",
        onFocus: (y) => y.target.select(),
        onChange: (y) => o(y.target.value)
      }
    ),
    /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: k,
        "aria-label": t("Add one: :item", { item: d }),
        "aria-controls": r,
        disabled: p !== null && !Number.isNaN(p) && p >= l,
        onClick: () => o(me(n, 1, l)),
        children: /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", children: /* @__PURE__ */ e("path", { d: "M12 5v14M5 12h14" }) })
      }
    )
  ] });
}
function Be({ order: r, onClose: n }) {
  const { Dialog: l, DialogContent: i, DialogFooter: g, DialogHeader: d, DialogTitle: o, DialogDescription: p, Button: k, Label: y, Checkbox: T, Textarea: S } = Y, [F] = j.useState(() => qe(r.items)), M = r.totals.refundable, h = W.useForm({
    amount: M,
    reason: "",
    restock: !1,
    rows: F.map((m) => ({ order_item_id: m.id, quantity: "0" }))
  }), [H, u] = j.useState(!1), L = h.errors, Z = j.useId(), _ = Pe(h.data.rows), G = F.some((m) => m.image), w = h.data.rows.map((m, f) => fe(m.quantity, X(F[f]))), v = je(h.data.amount, M), R = (H && v === "empty" ? t("Enter the amount you returned.") : null) ?? (v === "max" ? t("At most :amount can be refunded.", { amount: se(M) }) : null) ?? L.amount ?? null, E = (m) => {
    const f = w[m];
    return f === "whole" ? t("Enter a whole number.") : f === "max" ? t("Only :count can be returned.", { count: X(F[m]) }) : L[`items.${m}.quantity`] ?? null;
  }, K = (m, f) => h.setData("rows", h.data.rows.map((s, b) => b === m ? { ...s, quantity: f } : s)), Q = (m) => {
    m.preventDefault(), u(!0), !(v !== null || w.some((f) => f !== null)) && (h.transform((f) => Fe(f.amount, f.reason, f.restock, f.rows)), h.post(x(`commerce/orders/${r.id}/refunds`), { preserveScroll: !0, onSuccess: n }));
  };
  return /* @__PURE__ */ e(l, { open: !0, onOpenChange: (m) => !m && n(), children: /* @__PURE__ */ c(i, { className: "cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg", children: [
    /* @__PURE__ */ c(d, { children: [
      /* @__PURE__ */ e(o, { children: t("Refund") }),
      /* @__PURE__ */ e(p, { children: t("Record money you returned to the customer.") })
    ] }),
    /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-5", onSubmit: Q, noValidate: !0, children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(y, { htmlFor: "r-amount", children: t("Amount") }),
        /* @__PURE__ */ e(ue, { id: "r-amount", symbol: !0, value: h.data.amount, onChange: (m) => h.setData("amount", m), invalid: !!R, describedBy: "r-amount-hint" }),
        R ? /* @__PURE__ */ e("p", { id: "r-amount-hint", className: "cm:text-sm cm:text-destructive", children: R }) : /* @__PURE__ */ c("p", { id: "r-amount-hint", className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:text-xs cm:text-muted-foreground", children: [
          /* @__PURE__ */ e("span", { children: t("Up to :amount can be refunded.", { amount: se(M) }) }),
          h.data.amount !== M && /* @__PURE__ */ e(
            "button",
            {
              type: "button",
              onClick: () => h.setData("amount", M),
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
        /* @__PURE__ */ e("ul", { className: "cm:max-h-[min(22rem,45dvh)] cm:divide-y cm:divide-border cm:overflow-y-auto cm:overscroll-contain cm:rounded-md cm:border cm:border-border", children: F.map((m, f) => {
          const s = X(m), b = `${Z}-q${m.id}`, D = E(f), B = [
            m.twin_label,
            t(":count can be returned", { count: s }),
            m.refunded_quantity > 0 ? t(":count already refunded", { count: m.refunded_quantity }) : null
          ].filter((C) => !!C);
          return /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:gap-2.5 cm:px-2.5 cm:py-2.5 cm:sm:gap-3 cm:sm:px-3", children: [
            G && /* @__PURE__ */ e("span", { className: "cm:size-10 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:border-border cm:bg-muted", children: m.image && /* @__PURE__ */ e("img", { src: m.image, alt: "", width: 40, height: 40, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
            /* @__PURE__ */ c("div", { className: "cm:min-w-0 cm:flex-1", children: [
              /* @__PURE__ */ e("label", { htmlFor: b, className: "cm:line-clamp-2 cm:text-sm cm:font-medium cm:leading-snug cm:[overflow-wrap:anywhere] cm:sm:line-clamp-1", title: m.name, children: m.name }),
              m.variant_title && /* @__PURE__ */ e("p", { className: "cm:line-clamp-2 cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:sm:line-clamp-1", title: m.variant_title, children: m.variant_title }),
              D ? /* @__PURE__ */ e("p", { id: `${b}-error`, className: "cm:text-xs cm:leading-snug cm:text-destructive", children: D }) : /* @__PURE__ */ e("p", { className: "cm:truncate cm:text-xs cm:leading-snug cm:text-muted-foreground", children: B.join(" · ") })
            ] }),
            /* @__PURE__ */ e(
              Re,
              {
                id: b,
                value: h.data.rows[f].quantity,
                max: s,
                invalid: !!D,
                describedBy: D ? `${b}-error` : void 0,
                label: m.variant_title ? `${m.name}, ${m.variant_title}` : m.name,
                onChange: (C) => K(f, C)
              }
            )
          ] }, m.id);
        }) }),
        L.items && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: L.items }),
        /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:gap-2 cm:pt-1", children: [
          /* @__PURE__ */ e(
            T,
            {
              id: "r-restock",
              checked: h.data.restock && _ > 0,
              disabled: _ === 0,
              "aria-describedby": "r-restock-hint",
              onCheckedChange: (m) => h.setData("restock", m === !0),
              className: "cm:mt-0.5"
            }
          ),
          /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ e(y, { htmlFor: "r-restock", className: _ === 0 ? "cm:text-muted-foreground" : void 0, children: t("Put the returned items back in stock") }),
            /* @__PURE__ */ e("p", { id: "r-restock-hint", className: "cm:text-xs cm:text-muted-foreground", children: _ === 0 ? t("Choose the items that came back first.") : t("Adds the returned units back to the product stock.") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(y, { htmlFor: "r-reason", children: t("Reason (optional)") }),
        /* @__PURE__ */ e(
          S,
          {
            id: "r-reason",
            rows: 3,
            maxLength: 255,
            className: "cm:min-h-20 cm:resize-y",
            placeholder: t("For example: arrived damaged, customer changed their mind"),
            value: h.data.reason,
            onChange: (m) => h.setData("reason", m.target.value)
          }
        ),
        L.reason && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: L.reason })
      ] }),
      /* @__PURE__ */ c(g, { children: [
        /* @__PURE__ */ e(k, { type: "button", variant: "outline", onClick: n, children: t("Cancel") }),
        /* @__PURE__ */ e(k, { type: "submit", disabled: h.processing, children: t("Record refund") })
      ] })
    ] })
  ] }) });
}
const Ie = (r) => r !== "" && !Number.isNaN(Date.parse(r)) ? J(r) : r, $ = (r) => new Intl.NumberFormat(pe()).format(r), Te = (r) => ({ delivered: "ok", shipped: "info", in_transit: "info", returned: "warning", cancelled: "neutral" })[r] ?? "neutral";
function O({ label: r, children: n, wide: l }) {
  return /* @__PURE__ */ c("div", { className: `cm:grid cm:min-w-0 cm:gap-0.5${l ? " cm:sm:col-span-2" : ""}`, children: [
    /* @__PURE__ */ e("dt", { className: "cm:text-xs cm:text-muted-foreground", children: r }),
    /* @__PURE__ */ e("dd", { className: "cm:min-w-0 cm:[overflow-wrap:anywhere]", children: n })
  ] });
}
function Le({ text: r }) {
  const { Button: n } = Y, [l, i] = j.useState(!1);
  return /* @__PURE__ */ e(n, { type: "button", size: "sm", variant: "ghost", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: async () => {
    try {
      await navigator.clipboard.writeText(r), i(!0), window.setTimeout(() => i(!1), 1500);
    } catch {
    }
  }, children: l ? t("Copied") : t("Copy") });
}
function oe({ order: r, canManage: n, canAdd: l, onAdd: i }) {
  const { Button: g } = Y, { router: d } = W, o = r.shipping_progress, p = r.shipments.length;
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-shipments": !0, children: [
    /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
        o && /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
          t(":shipped of :total items shipped", { shipped: $(o.shipped), total: $(o.total) }),
          o.left > 0 && o.shipped > 0 ? ` · ${t(":count left to ship", { count: $(o.left) })}` : ""
        ] }),
        r.shipping_method?.label && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Customer chose: :method", { method: [r.shipping_method.label, r.shipping_method.eta].filter(Boolean).join(" · ") }) })
      ] }),
      l && o !== null && o.left > 0 && /* @__PURE__ */ e(g, { size: "sm", variant: "outline", onClick: i, children: t("Add shipment") })
    ] }),
    p === 0 && /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Nothing shipped yet.") }),
    r.shipments.map((k) => /* @__PURE__ */ e(
      ze,
      {
        shipment: k,
        total: p,
        canManage: n,
        onDelivered: () => d.post(x(`commerce/orders/${r.id}/shipments/${k.id}/delivered`), {}, { preserveScroll: !0 })
      },
      k.id
    ))
  ] });
}
function ze({ shipment: r, total: n, canManage: l, onDelivered: i }) {
  const { Button: g } = Y, d = !["delivered", "cancelled", "returned"].includes(r.status);
  return /* @__PURE__ */ c("article", { className: `cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3${r.status === "cancelled" ? " cm:opacity-60" : ""}`, "data-shipment": r.id, "aria-label": t("Parcel :number", { number: r.position }), children: [
    /* @__PURE__ */ c("header", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:font-medium", children: [
        n > 1 ? t("Parcel :number of :total", { number: r.position, total: n }) : t("Parcel"),
        /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
          " · ",
          t(":count items", { count: $(r.units) })
        ] })
      ] }),
      /* @__PURE__ */ e(U, { tone: Te(r.status), children: r.status_label })
    ] }),
    /* @__PURE__ */ c("dl", { className: "cm:grid cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ e(O, { label: r.pickup ? t("Handed over at") : t("Courier"), children: [r.courier, r.service].filter(Boolean).join(" · ") || "—" }),
      !r.pickup && /* @__PURE__ */ e(O, { label: t("Tracking number"), children: r.tracking_number ? /* @__PURE__ */ c("span", { className: "cm:inline-flex cm:flex-wrap cm:items-center cm:gap-1", children: [
        r.tracking_url ? /* @__PURE__ */ e("a", { href: r.tracking_url, target: "_blank", rel: "noreferrer", className: "cm:font-medium cm:tabular-nums cm:underline cm:underline-offset-4", children: r.tracking_number }) : /* @__PURE__ */ e("span", { className: "cm:font-medium cm:tabular-nums", children: r.tracking_number }),
        /* @__PURE__ */ e(Le, { text: r.tracking_number })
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
      /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: r.items.map((o) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-baseline cm:gap-2", children: [
        /* @__PURE__ */ c("span", { className: "cm:w-10 cm:shrink-0 cm:text-right cm:tabular-nums", children: [
          o.quantity,
          " ×"
        ] }),
        /* @__PURE__ */ c("span", { className: "cm:min-w-0", children: [
          o.name,
          o.variant && /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
            " · ",
            o.variant
          ] }),
          (o.sku || o.ordered !== null) && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: [o.sku ? t("SKU :sku", { sku: o.sku }) : null, o.ordered !== null && o.ordered !== o.quantity ? t(":count of :total ordered", { count: o.quantity, total: o.ordered }) : null].filter(Boolean).join(" · ") })
        ] })
      ] }, o.order_item_id)) })
    ] }),
    r.tracking_history.length > 0 && /* @__PURE__ */ c("details", { className: "cm:text-xs", children: [
      /* @__PURE__ */ e("summary", { className: "cm:cursor-pointer cm:text-muted-foreground", children: t("Tracking history (:count)", { count: r.tracking_history.length }) }),
      /* @__PURE__ */ e("ol", { className: "cm:mt-2 cm:grid cm:gap-1 cm:border-l-2 cm:pl-3", children: r.tracking_history.map((o, p) => /* @__PURE__ */ c("li", { children: [
        /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: Ie(o.at) }),
        " · ",
        o.status,
        o.location ? ` · ${o.location}` : ""
      ] }, p)) })
    ] }),
    l && d && /* @__PURE__ */ e("div", { children: /* @__PURE__ */ e(g, { size: "sm", variant: "outline", onClick: i, children: t("Mark delivered") }) })
  ] });
}
function Ae({ loyalty: r, customerHref: n }) {
  const { Link: l } = W, i = [];
  return r.state === "earned" && i.push([t("Earned"), /* @__PURE__ */ c(A, { children: [
    t(":count points", { count: $(r.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      r.earn_value,
      ")"
    ] })
  ] })]), r.state === "pending" && i.push([t("Earns on completion"), /* @__PURE__ */ c(A, { children: [
    t(":count points", { count: $(r.earn) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      r.earn_value,
      ")"
    ] })
  ] })]), r.bonus > 0 && i.push([t("First order bonus"), t(":count points", { count: $(r.bonus) })]), r.used > 0 && i.push([t("Paid with points"), /* @__PURE__ */ c(A, { children: [
    t(":count points", { count: $(r.used) }),
    " ",
    /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: [
      "(",
      r.used_value,
      ")"
    ] })
  ] })]), r.returned > 0 && i.push([t("Given back"), t(":count points", { count: $(r.returned) })]), r.revoked > 0 && i.push([t("Taken back after refunds"), t(":count points", { count: $(r.revoked) })]), /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-3 cm:text-sm", "data-loyalty": r.state, children: [
    i.length > 0 && /* @__PURE__ */ e("dl", { className: "cm:grid cm:gap-2", children: i.map(([g, d]) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ e("dt", { className: "cm:text-xs cm:text-muted-foreground", children: g }),
      /* @__PURE__ */ e("dd", { className: "cm:font-medium cm:tabular-nums", children: d })
    ] }, g)) }),
    r.state === "pending" && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Credited to the customer when the order is completed.") }),
    r.guest && r.state === "none" && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Guest orders don't earn points.") }),
    r.balance !== null && /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:pt-2", children: [
      /* @__PURE__ */ e("span", { children: t("Customer balance: :count points", { count: $(r.balance) }) }),
      n && /* @__PURE__ */ e(l, { href: x(n), className: "cm:text-xs cm:underline cm:underline-offset-4", children: t("View customer") })
    ] })
  ] });
}
function Ee(r) {
  if (r.state === "earned") return t(":count points earned", { count: $(r.earn) });
  if (r.state === "pending") return t(":count points on completion", { count: $(r.earn) });
  if (r.used > 0) return t(":count points used", { count: $(r.used) });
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
function Ve(r) {
  const { order: n, transitions: l, can: i, panels: g } = r, {
    Button: d,
    Textarea: o,
    Label: p,
    Checkbox: k,
    Input: y,
    Dialog: T,
    DialogContent: S,
    DialogFooter: F,
    DialogHeader: M,
    DialogTitle: h,
    DialogDescription: H,
    DropdownMenu: u,
    DropdownMenuTrigger: L,
    DropdownMenuContent: Z,
    DropdownMenuItem: _
  } = Y, { Link: G, router: w } = W;
  xe(), ve([{ label: t("Shop"), href: x("commerce") }, { label: t("Orders"), href: x("commerce/orders") }, { label: n.number }]);
  const v = `commerce/orders/${n.id}`, [R, E] = j.useState(null), [K, Q] = j.useState(""), [m, f] = j.useState(!1), [s, b] = j.useState(!1), [D, B] = j.useState(!1), C = W.useForm({ message: "", customer: !1 }), I = W.useForm({ reference: "", paid_at: "", account: "" }), ee = Ne.orderPanels(), [te, ge] = we(), re = n.type === "quote", ae = l.filter((a) => a.permission && a.allowed), ce = n.items.reduce((a, N) => a + N.quantity, 0), be = n.items.some((a) => a.image), ie = (a, N) => w.post(x(`${v}/transition`), { to: a, reason: N ?? null }, { preserveScroll: !0, onFinish: () => E(null) });
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      ye,
      {
        title: n.type === "quote" ? t("Quote :number", { number: n.number }) : t("Order :number", { number: n.number }),
        description: /* @__PURE__ */ c(A, { children: [
          t("Placed :date", { date: P(n.placed_at) }),
          " · ",
          n.channel_label ?? n.channel,
          n.trashed ? " · " + t("in the trash") : ""
        ] }),
        back: { href: x("commerce/orders"), label: t("Back to orders") },
        actions: /* @__PURE__ */ c(A, { children: [
          ae.length > 0 && /* @__PURE__ */ c(u, { children: [
            /* @__PURE__ */ e(L, { asChild: !0, children: /* @__PURE__ */ e(d, { type: "button", variant: "outline", children: t("Change status") }) }),
            /* @__PURE__ */ e(Z, { align: "end", children: ae.map((a) => /* @__PURE__ */ e(_, { variant: a.to === "cancelled" ? "destructive" : "default", onSelect: () => {
              a.to === "cancelled" || a.to === "on_hold" ? (Q(""), E(a)) : ie(a.to);
            }, children: a.to === "cancelled" ? t("Cancel order…") : a.to === "on_hold" ? t("Put on hold…") : t("Mark :status", { status: a.label.toLowerCase() }) }, a.to)) })
          ] }),
          i.mark_paid && /* @__PURE__ */ e(d, { variant: "outline", onClick: () => f(!0), children: t("Mark paid") }),
          i.pickup_ready && /* @__PURE__ */ e(d, { variant: "outline", onClick: () => w.post(x(`${v}/pickup-ready`), {}, { preserveScroll: !0 }), children: t("Mark ready for pickup") }),
          i.picked_up && /* @__PURE__ */ e(d, { variant: "outline", onClick: async () => {
            await te({ title: t("Mark everything left as picked up by the customer?"), confirmLabel: t("Mark picked up") }) && w.post(x(`${v}/picked-up`), {}, { preserveScroll: !0 });
          }, children: t("Mark picked up") }),
          i.add_shipment && !n.pickup && n.items.some((a) => a.unfulfilled > 0) && /* @__PURE__ */ e(d, { variant: "outline", onClick: () => b(!0), children: t("Add shipment") })
        ] }),
        primary: i.respond_quote ? /* @__PURE__ */ e(d, { asChild: !0, children: /* @__PURE__ */ e(G, { href: x(`${v}/quote`), children: n.status === "quoted" ? t("Edit quote") : t("Send a quote") }) }) : void 0,
        menu: [
          { label: t("Preview as customer"), href: n.storefront_url, external: !0 },
          ...i.edit_items ? [{ label: t("Edit items"), href: x(`${v}/edit`) }] : [],
          ...i.refund ? [{ label: t("Refund…"), onSelect: () => B(!0) }] : [],
          ...i.send_link ? [{ label: t("Send payment link"), onSelect: () => w.post(x(`${v}/payment-link`), {}, { preserveScroll: !0 }) }] : [],
          ...i.delete && !n.trashed ? [{ label: t("Move to trash"), destructive: !0, group: t("Delete"), onSelect: async () => {
            await te({ title: re ? t("Move this quote to the trash?") : t("Move this order to the trash?"), description: t("You can restore it from the trash."), confirmLabel: t("Move to trash"), destructive: !0 }) && w.delete(x(v));
          } }] : [],
          ...i.delete && n.trashed ? [{ label: t("Restore"), group: t("Delete"), onSelect: () => w.post(x(`${v}/restore`)) }] : [],
          ...i.force_delete ? [{ label: t("Delete for good"), destructive: !0, group: t("Delete"), onSelect: async () => {
            await te({ title: re ? t("Delete quote :number for good?", { number: n.number }) : t("Delete order :number for good?", { number: n.number }), description: t("This can't be undone."), confirmLabel: t("Delete for good"), destructive: !0 }) && w.delete(x(`${v}/force`));
          } }] : []
        ],
        children: /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: Ce(n).map((a) => {
          const N = { status: t("Status"), payment: t("Payment"), fulfillment: t("Shipping") }[a.kind];
          return /* @__PURE__ */ c("span", { title: `${N}: ${a.label}`, "data-badge": a.kind, className: "cm:inline-flex", children: [
            /* @__PURE__ */ c("span", { className: "cm:sr-only", children: [
              N,
              ": "
            ] }),
            /* @__PURE__ */ e(U, { tone: de(a.status), children: a.label })
          ] }, a.kind);
        }) })
      }
    ),
    /* @__PURE__ */ e(_e, { page: "orders", initial: r.collapsed, children: /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(q, { id: "items", collapsible: !0, title: t("Items"), summary: `${ce === 1 ? t("1 item") : t(":count items", { count: ne(ce) })} · ${n.totals.total}`, contentClassName: "cm:grid cm:gap-5", children: [
          /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border", children: n.items.map((a) => /* @__PURE__ */ e(Oe, { item: a, withPhotos: be, shipped: n.fulfillment_status !== "not_required" }, a.id)) }),
          /* @__PURE__ */ c("dl", { className: "cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md", children: [
            /* @__PURE__ */ e(z, { label: t("Subtotal"), value: n.totals.subtotal }),
            n.adjustments.filter((a) => a.kind !== "tax").map((a, N) => /* @__PURE__ */ e(z, { label: `${a.label}${a.code ? ` (${a.code})` : ""}`, value: a.amount, muted: !0 }, N)),
            n.totals.shipping !== null && /* @__PURE__ */ e(z, { label: `${t("Shipping")}${n.shipping_method?.label ? ` · ${n.shipping_method.label}` : ""}`, value: n.totals.shipping }),
            n.adjustments.filter((a) => a.kind === "tax").map((a, N) => /* @__PURE__ */ e(z, { label: `${a.label}${a.included ? " " + t("(included)") : ""}`, value: a.amount, muted: !0 }, `t${N}`)),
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
                a.reference && /* @__PURE__ */ c(A, { children: [
                  t("Ref :reference", { reference: a.reference }),
                  " · "
                ] }),
                a.paid_at ? t("Paid :date", { date: P(a.paid_at) }) : a.expires_at ? t("Due :date", { date: P(a.expires_at) }) : "",
                a.refunded && " · " + t("refunded :amount", { amount: a.refunded })
              ] })
            ] }),
            /* @__PURE__ */ e(U, { tone: de(a.status), children: a.status.replace(/_/g, " ") })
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
              /* @__PURE__ */ e(U, { tone: a.status === "approved" ? "ok" : a.status === "rejected" ? "error" : "warning", children: a.status }),
              a.review && /* @__PURE__ */ e(ke, { confirmation: a.review })
            ] })
          ] }, a.id))
        ] }),
        n.shipping_progress !== null && !n.pickup && n.type === "order" && (n.shipments.length > 0 || i.add_shipment) && /* @__PURE__ */ e(q, { id: "shipments", collapsible: !0, title: t("Shipments"), summary: `${n.shipments.length === 1 ? t("1 shipment") : t(":count shipments", { count: ne(n.shipments.length) })} · ${n.fulfillment_label}`, children: /* @__PURE__ */ e(oe, { order: n, canManage: i.shipments, canAdd: i.add_shipment, onAdd: () => b(!0) }) }),
        n.pickup && n.shipments.length > 0 && /* @__PURE__ */ e(q, { id: "shipments", collapsible: !0, title: t("Pickups"), summary: n.fulfillment_label, children: /* @__PURE__ */ e(oe, { order: n, canManage: !1, canAdd: !1, onAdd: () => b(!0) }) }),
        n.downloads.length > 0 && /* @__PURE__ */ e(q, { id: "downloads", collapsible: !0, title: t("Downloads"), contentClassName: "cm:grid cm:gap-2 cm:text-sm", children: n.downloads.map((a) => /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3", children: [
          /* @__PURE__ */ c("span", { children: [
            /* @__PURE__ */ e("span", { className: "cm:font-medium", children: a.name }),
            " · ",
            t(":count downloaded", { count: a.count }),
            a.remaining !== null ? " · " + t(":count left", { count: a.remaining }) : "",
            a.expires_at ? " · " + t("until :date", { date: P(a.expires_at) }) : ""
          ] }),
          /* @__PURE__ */ c("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
            /* @__PURE__ */ e(U, { tone: a.state === "active" ? "ok" : "warning", children: a.state.replace("_", " ") }),
            i.edit && ["resend", "extend", "reset", "revoke"].map((N) => /* @__PURE__ */ e(d, { size: "sm", variant: "ghost", onClick: () => w.post(x(`${v}/downloads/${a.id}`), { action: N }, { preserveScroll: !0 }), children: { resend: t("Resend"), extend: t("+7 days"), reset: t("Reset count"), revoke: t("Revoke") }[N] }, N))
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
            a.status === "pending" && /* @__PURE__ */ e(U, { tone: "warning", children: a.stale ? t("Not confirmed") : t("Waiting for the provider") }),
            a.status === "failed" && /* @__PURE__ */ e(U, { tone: "error", children: t("Not made") })
          ] }),
          a.status === "pending" && a.stale && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1 cm:text-muted-foreground", children: [
            /* @__PURE__ */ e("p", { children: t("The payment provider's answer was never recorded. Check the refund in the provider's dashboard, then record what happened.") }),
            i.refund && /* @__PURE__ */ c("span", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ e(d, { size: "sm", variant: "outline", onClick: () => w.post(x(`${v}/refunds/${a.id}/settle`), { refunded: !0 }, { preserveScroll: !0 }), children: t("It went through") }),
              /* @__PURE__ */ e(d, { size: "sm", variant: "ghost", onClick: () => w.post(x(`${v}/refunds/${a.id}/settle`), { refunded: !1 }, { preserveScroll: !0 }), children: t("It didn't") })
            ] })
          ] })
        ] }, a.id)) }),
        g.map((a) => {
          const N = ee[a.key];
          return N ? /* @__PURE__ */ e(q, { id: `panel-${a.key.replace(/[^A-Za-z0-9_-]/g, "-")}`, collapsible: !0, title: a.label, children: /* @__PURE__ */ e(N, { order: n, data: a.data }) }, a.key) : null;
        }),
        /* @__PURE__ */ c(q, { id: "timeline", collapsible: !0, title: t("Timeline"), summary: n.timeline.length === 1 ? t("1 event") : t(":count events", { count: ne(n.timeline.length) }), contentClassName: "cm:grid cm:gap-4", children: [
          i.edit && /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-2", onSubmit: (a) => {
            a.preventDefault(), C.post(x(`${v}/notes`), { preserveScroll: !0, onSuccess: () => C.reset() });
          }, children: [
            /* @__PURE__ */ e(p, { htmlFor: "o-note", className: "cm:sr-only", children: t("Note") }),
            /* @__PURE__ */ e(o, { id: "o-note", placeholder: t("Add a note…"), value: C.data.message, onChange: (a) => C.setData("message", a.target.value) }),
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
          /* @__PURE__ */ e("p", { className: "cm:font-medium", children: n.customer.href ? /* @__PURE__ */ e(G, { href: x(n.customer.href), className: "cm:hover:underline", children: n.customer.name ?? n.customer.email }) : n.customer.name ?? n.customer.email }),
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
            actions: i.edit_addresses ? /* @__PURE__ */ e(d, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(G, { href: x(`${v}/addresses`), children: t("Edit") }) }) : void 0,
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
                n.shipping_pin?.thumbnail && /* @__PURE__ */ e(We, { thumbnail: n.shipping_pin.thumbnail, label: t("Delivery pin") }),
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
          n.fields && Object.entries(n.fields).map(([a, N]) => /* @__PURE__ */ c("p", { children: [
            /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: [
              a.replace(/_/g, " "),
              ":"
            ] }),
            " ",
            String(N ?? "")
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
    /* @__PURE__ */ e(T, { open: R !== null, onOpenChange: (a) => !a && E(null), children: /* @__PURE__ */ c(S, { children: [
      /* @__PURE__ */ c(M, { children: [
        /* @__PURE__ */ e(h, { children: R?.to === "cancelled" ? t("Cancel this order?") : t("Put this order on hold?") }),
        /* @__PURE__ */ e(H, { children: R?.to === "cancelled" ? t("Stock, flash sale quantities and voucher uses are given back.") : t("It can go back to its status later.") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ e(p, { htmlFor: "o-reason", children: t("Reason (on the timeline)") }),
        /* @__PURE__ */ e(y, { id: "o-reason", value: K, onChange: (a) => Q(a.target.value) })
      ] }),
      /* @__PURE__ */ c(F, { children: [
        /* @__PURE__ */ e(d, { variant: "outline", onClick: () => E(null), children: t("Back") }),
        /* @__PURE__ */ e(d, { onClick: () => R && ie(R.to, K), children: t("Confirm") })
      ] })
    ] }) }),
    /* @__PURE__ */ e(T, { open: m, onOpenChange: f, children: /* @__PURE__ */ c(S, { children: [
      /* @__PURE__ */ c(M, { children: [
        /* @__PURE__ */ e(h, { children: t("Mark as paid") }),
        /* @__PURE__ */ e(H, { children: t("Record a payment you received outside the store (:amount).", { amount: n.totals.total }) })
      ] }),
      /* @__PURE__ */ c("form", { className: "cm:grid cm:gap-3", onSubmit: (a) => {
        a.preventDefault(), I.post(x(`${v}/mark-paid`), { preserveScroll: !0, onSuccess: () => f(!1) });
      }, children: [
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(p, { htmlFor: "p-ref", children: t("Reference") }),
          /* @__PURE__ */ e(y, { id: "p-ref", value: I.data.reference, onChange: (a) => I.setData("reference", a.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(p, { htmlFor: "p-date", children: t("Paid on") }),
          /* @__PURE__ */ e(y, { id: "p-date", type: "datetime-local", value: I.data.paid_at, onChange: (a) => I.setData("paid_at", a.target.value) })
        ] }),
        /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ e(p, { htmlFor: "p-acc", children: t("Into account") }),
          /* @__PURE__ */ e(y, { id: "p-acc", value: I.data.account, onChange: (a) => I.setData("account", a.target.value) })
        ] }),
        /* @__PURE__ */ e(F, { children: /* @__PURE__ */ e(d, { type: "submit", disabled: I.processing, children: t("Record payment") }) })
      ] })
    ] }) }),
    s && /* @__PURE__ */ e(Me, { order: n, couriers: r.couriers, onClose: () => b(!1) }),
    D && /* @__PURE__ */ e(Be, { order: n, onClose: () => B(!1) }),
    ge
  ] });
}
function z({ label: r, value: n, muted: l, strong: i }) {
  const g = i ? "cm:text-base cm:font-semibold" : l ? "cm:text-muted-foreground" : "";
  return /* @__PURE__ */ c(A, { children: [
    i && /* @__PURE__ */ e("div", { "aria-hidden": "true", className: "cm:col-span-2 cm:my-1 cm:border-t" }),
    /* @__PURE__ */ e("dt", { className: `cm:min-w-0 ${g}`, children: r }),
    /* @__PURE__ */ e("dd", { className: `cm:text-right cm:tabular-nums cm:whitespace-nowrap ${g}`, children: n })
  ] });
}
function Oe({ item: r, withPhotos: n, shipped: l }) {
  const { Link: i } = W, g = r.price_source.label && r.price_source.label !== r.twin_label ? r.price_source.label : null, d = [
    r.sku ? t("SKU :sku", { sku: r.sku }) : null,
    g,
    r.requires_shipping && l ? t("shipped :done/:total", { done: r.fulfilled_quantity, total: r.quantity }) : null,
    r.refunded_quantity > 0 ? t("refunded :count", { count: r.refunded_quantity }) : null
  ].filter((p) => !!p), o = r.twin_label !== null && r.twin_label === r.details.join(", ");
  return /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0", "data-line": r.id, children: [
    n && /* @__PURE__ */ e("span", { className: "cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: r.image && /* @__PURE__ */ e("img", { src: r.image, alt: "", width: 48, height: 48, loading: "lazy", decoding: "async", className: "cm:size-full cm:object-cover" }) }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ c("p", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug", children: [
          r.product_href ? /* @__PURE__ */ e(i, { href: x(r.product_href), className: "cm:hover:underline", children: r.name }) : /* @__PURE__ */ e("span", { children: r.name }),
          r.twin_label && !o && /* @__PURE__ */ e("span", { className: "cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground", children: r.twin_label })
        ] }),
        r.variant_title && /* @__PURE__ */ e("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: r.variant_title }),
        r.details.map((p) => /* @__PURE__ */ e("p", { className: "cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]", children: p }, p)),
        r.components.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground", children: r.components.map((p, k) => /* @__PURE__ */ c("li", { className: "cm:flex cm:gap-1.5", children: [
          /* @__PURE__ */ c("span", { className: "cm:tabular-nums", children: [
            p.quantity,
            "×"
          ] }),
          /* @__PURE__ */ e("span", { className: "cm:min-w-0", children: p.piece })
        ] }, k)) }),
        d.length > 0 && /* @__PURE__ */ e("p", { className: "cm:pt-0.5 cm:text-xs cm:leading-snug cm:text-muted-foreground", children: d.join(" · ") })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-row-reverse cm:items-baseline cm:justify-between cm:gap-3 cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-1", children: [
        /* @__PURE__ */ e("p", { className: "cm:font-medium cm:tabular-nums cm:whitespace-nowrap", children: r.total }),
        /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:text-right", children: [
          /* @__PURE__ */ c("span", { className: "cm:whitespace-nowrap", children: [
            r.quantity,
            " × ",
            r.regular_unit_price && /* @__PURE__ */ c(A, { children: [
              /* @__PURE__ */ e("del", { children: r.regular_unit_price }),
              " "
            ] }),
            r.unit_price_formatted
          ] }),
          r.discount && /* @__PURE__ */ c("span", { className: "cm:block", children: [
            "−",
            r.discount
          ] })
        ] })
      ] })
    ] })
  ] });
}
function We({ thumbnail: r, label: n }) {
  return /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noopener noreferrer", "aria-label": n, className: "cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted", children: [
    /* @__PURE__ */ e("span", { className: "cm:absolute cm:block", style: { left: `calc(50% - ${r.offset_x}px)`, top: `calc(50% - ${r.offset_y}px)`, width: 768, height: 512 }, children: r.tiles.map((l) => /* @__PURE__ */ e("img", { src: l.url, alt: "", width: 256, height: 256, loading: "lazy", decoding: "async", referrerPolicy: "strict-origin-when-cross-origin", className: "cm:absolute cm:max-w-none", style: { left: l.left, top: l.top, width: 256, height: 256 } }, l.url)) }),
    /* @__PURE__ */ e("svg", { viewBox: "0 0 24 24", width: "30", height: "30", "aria-hidden": "true", className: "cm:absolute cm:text-red-600", style: { left: "calc(50% - 15px)", top: "calc(50% - 28px)" }, children: /* @__PURE__ */ e("path", { fill: "currentColor", stroke: "#fff", strokeWidth: "1.5", d: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" }) }),
    r.attribution && /* @__PURE__ */ e("small", { className: "cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700", children: r.attribution })
  ] });
}
export {
  Ve as default
};
