import { d as X, u as Y, a as b, t as i, i as Z, e as ee, R as N, v as U, j as n, b as t, P as ae, c as J, M as P, D as te, F as Q } from "./main-DXEaJfph.js";
import { u as ie } from "./following-Du-5Jxs9.js";
function ce({ mode: l, order: o, paymentMethods: S, canOverride: _, canMarkPaid: V = !1, variantsUrl: z, previewUrl: A, submitUrl: R }) {
  const { Card: u, CardContent: g, CardHeader: v, CardTitle: f, Button: E, Input: r, Label: d, Checkbox: D, Textarea: B } = J, H = J.useUnsavedChanges;
  X(), Y([
    { label: i("Shop"), href: b("commerce") },
    { label: i("Orders"), href: b("commerce/orders") },
    ...o ? [{ label: o.number, href: b(`commerce/orders/${o.id}`) }] : [],
    { label: l === "create" ? i("New order") : l === "quote" ? i("Quote") : i("Edit items") }
  ]);
  const T = {
    email: "",
    name: "",
    phone: "",
    lines: o?.lines ?? [],
    shipping: o?.shipping ?? { label: "", cost: 0 },
    discount: o?.discount ?? { label: "", amount: 0 },
    shipping_address: { name: "", phone: "", country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, line1: "", line2: "", postal_code: "" },
    payment_status: "unpaid",
    payment_method: S[0]?.value ?? "",
    reference: "",
    note: "",
    send_link: !1,
    notify: !1,
    valid_until: o?.valid_until ?? "",
    send: !0
  }, a = Z.useForm(T), x = ee(a, T, o?.version, (e) => e.order?.version), m = a.errors, [y, j] = N.useState(""), [$, C] = N.useState([]), [p, w] = N.useState(null);
  N.useEffect(() => {
    if (y.trim().length < 2) {
      C([]);
      return;
    }
    const e = setTimeout(() => U(`${b(z)}&q=${encodeURIComponent(y)}`).then((s) => C(s.data)).catch(() => C([])), 250);
    return () => clearTimeout(e);
  }, [y]);
  const L = ie(JSON.stringify([a.data.lines, a.data.shipping, a.data.discount, a.data.shipping_address]), a.processing, 300, async () => {
    if (a.data.lines.length === 0) {
      w(null);
      return;
    }
    await U(b(A), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      lines: a.data.lines.map(({ item_id: e, variant_id: s, quantity: c, unit_price: h }) => ({ item_id: e, variant_id: s, quantity: c, unit_price: h })),
      shipping: a.data.shipping,
      ..._ ? { discount: a.data.discount } : {},
      shipping_address: l === "create" ? a.data.shipping_address : void 0
    }) }).then(w).catch(() => w(null));
  }), M = (e) => {
    const s = a.data.lines.findIndex((c) => c.variant_id === e.id && !c.item_id);
    a.setData("lines", s >= 0 ? a.data.lines.map((c, h) => h === s ? { ...c, quantity: c.quantity + 1 } : c) : [...a.data.lines, { variant_id: e.id, label: e.label, sku: e.sku, quantity: 1, price: e.price, unit_price: null }]), j(""), C([]);
  }, I = (e, s) => a.setData("lines", a.data.lines.map((c, h) => h === e ? { ...c, ...s } : c)), F = N.useRef(!1), k = () => {
    if (F.current || a.data.lines.length === 0) return;
    F.current = !0, a.transform((s) => {
      const c = { ...s, lines: s.lines.map(({ item_id: h, variant_id: G, quantity: K, unit_price: W }) => ({ item_id: h, variant_id: G, quantity: K, unit_price: W })) };
      return _ || delete c.discount, { ...c, version: x.version() };
    });
    const e = { onSuccess: x.saved, onError: x.refused, onFinish: () => {
      F.current = !1;
    } };
    L(() => l === "create" ? a.post(b(R), e) : a.put(b(R), e));
  }, O = l === "quote" ? !a.data.send : l === "edit" && !a.data.notify;
  H(a.isDirty, O ? k : void 0);
  const q = (e) => p?.lines.find((s) => s.variant_id === e);
  return /* @__PURE__ */ n("form", { onSubmit: (e) => {
    e.preventDefault(), k();
  }, className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(
      ae,
      {
        title: l === "create" ? i("New order") : l === "quote" ? i("Quote :number", { number: o?.number ?? "" }) : i("Edit :number", { number: o?.number ?? "" }),
        description: l === "edit" ? i("Existing lines keep their price; new lines use today's price. The stock difference is reserved or given back.") : l === "quote" ? i("For :customer. Set the prices, shipping and discount, then send it.", { customer: o?.customer ?? "" }) : i("An order for a customer, from a chat or a call.")
      }
    ),
    x.notice(k),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: i("Products") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:relative", children: [
              /* @__PURE__ */ t(r, { placeholder: i("Search products by name or SKU…"), value: y, onChange: (e) => j(e.target.value), "aria-label": i("Search products") }),
              $.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: $.map((e) => /* @__PURE__ */ t("li", { children: /* @__PURE__ */ t("button", { type: "button", className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted", onClick: () => M(e), children: /* @__PURE__ */ n("span", { children: [
                e.label,
                e.sku ? /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  e.sku
                ] }) : null
              ] }) }) }, e.id)) })
            ] }),
            m.lines && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: m.lines }),
            a.data.lines.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: i("No products yet.") }) : /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: a.data.lines.map((e, s) => /* @__PURE__ */ n("li", { className: "cm:grid cm:items-center cm:gap-2 cm:py-2 cm:sm:grid-cols-[1fr_5rem_9rem_7rem_auto]", children: [
              /* @__PURE__ */ n("div", { className: "cm:min-w-0 cm:text-sm", children: [
                /* @__PURE__ */ t("p", { className: "cm:font-medium", children: e.label }),
                e.sku && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.sku })
              ] }),
              /* @__PURE__ */ t(r, { type: "number", min: 1, "aria-label": i("Quantity of :name", { name: e.label }), value: e.quantity, onChange: (c) => I(s, { quantity: Math.max(1, Number(c.target.value)) }) }),
              _ ? /* @__PURE__ */ t(
                P,
                {
                  label: i("Price of :name", { name: e.label }),
                  value: e.unit_price,
                  invalid: !!e.needs_price && e.unit_price === null && !!a.errors[`lines.${s}.unit_price`],
                  placeholder: e.needs_price ? i("Set a price") : q(e.variant_id)?.unit_price_formatted ?? "",
                  onChange: (c) => I(s, { unit_price: c })
                }
              ) : /* @__PURE__ */ t("span", { className: "cm:text-sm", children: q(e.variant_id)?.unit_price_formatted ?? "…" }),
              /* @__PURE__ */ t("span", { className: "cm:text-sm cm:font-medium cm:sm:text-right", children: q(e.variant_id)?.total ?? "" }),
              /* @__PURE__ */ t(E, { type: "button", variant: "ghost", size: "sm", "aria-label": i("Remove :name", { name: e.label }), onClick: () => a.setData("lines", a.data.lines.filter((c, h) => h !== s)), children: "×" })
            ] }, `${e.item_id ?? "n"}-${e.variant_id}-${s}`)) }),
            p?.notices.map((e, s) => /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-amber-700", children: e }, s))
          ] })
        ] }),
        l === "create" && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: i("Customer") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ n(d, { htmlFor: "m-email", children: [
                i("Email"),
                " *"
              ] }),
              /* @__PURE__ */ t(r, { id: "m-email", type: "email", value: a.data.email, onChange: (e) => a.setData("email", e.target.value) }),
              m.email && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: m.email })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "m-name", children: i("Name") }),
              /* @__PURE__ */ t(r, { id: "m-name", value: a.data.name, onChange: (e) => a.setData("name", e.target.value) })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "m-phone", children: i("Phone") }),
              /* @__PURE__ */ t(r, { id: "m-phone", value: a.data.phone, onChange: (e) => a.setData("phone", e.target.value) })
            ] })
          ] })
        ] }),
        l === "create" && (p?.needs_shipping ?? !0) && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: i("Shipping address") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: ["name", "phone"].map((e) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: `a-${e}`, children: e === "name" ? i("Recipient") : i("Phone") }),
              /* @__PURE__ */ t(r, { id: `a-${e}`, value: String(a.data.shipping_address[e] ?? ""), onChange: (s) => a.setData("shipping_address", { ...a.data.shipping_address, [e]: s.target.value }) })
            ] }, e)) }),
            /* @__PURE__ */ t(
              te,
              {
                field: { handle: "region", type: "commerce_region", label: i("Region"), config: { depth: "village" } },
                id: "shipping_address",
                value: a.data.shipping_address,
                onChange: (e) => a.setData("shipping_address", { ...a.data.shipping_address, ...e ?? {} })
              }
            ),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "a-line1", children: i("Street address") }),
              /* @__PURE__ */ t(r, { id: "a-line1", value: String(a.data.shipping_address.line1 ?? ""), onChange: (e) => a.setData("shipping_address", { ...a.data.shipping_address, line1: e.target.value }) })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:sm:w-48", children: [
              /* @__PURE__ */ t(d, { htmlFor: "a-postal", children: i("Postal code") }),
              /* @__PURE__ */ t(r, { id: "a-postal", value: String(a.data.shipping_address.postal_code ?? ""), onChange: (e) => a.setData("shipping_address", { ...a.data.shipping_address, postal_code: e.target.value }) })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: _ ? i("Shipping and discount") : i("Shipping") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "s-label", children: i("Shipping method") }),
              /* @__PURE__ */ t(r, { id: "s-label", placeholder: i("JNE REG"), value: a.data.shipping.label, onChange: (e) => a.setData("shipping", { ...a.data.shipping, label: e.target.value }) })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "s-cost", children: i("Shipping cost") }),
              /* @__PURE__ */ t(P, { id: "s-cost", allowNull: !1, value: a.data.shipping.cost, onChange: (e) => a.setData("shipping", { ...a.data.shipping, cost: e ?? 0 }) }),
              m.shipping && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: m.shipping })
            ] }),
            _ && /* @__PURE__ */ n(Q, { children: [
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ t(d, { htmlFor: "d-label", children: i("Discount label") }),
                /* @__PURE__ */ t(r, { id: "d-label", value: a.data.discount.label, onChange: (e) => a.setData("discount", { ...a.data.discount, label: e.target.value }) })
              ] }),
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ t(d, { htmlFor: "d-amount", children: i("Discount") }),
                /* @__PURE__ */ t(P, { id: "d-amount", allowNull: !1, value: a.data.discount.amount, onChange: (e) => a.setData("discount", { ...a.data.discount, amount: e ?? 0 }) }),
                m.discount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: m.discount })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: i("Total") }) }),
          /* @__PURE__ */ t(g, { className: "cm:grid cm:gap-1 cm:text-sm", children: p ? /* @__PURE__ */ n(Q, { children: [
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ t("span", { children: i("Subtotal") }),
              /* @__PURE__ */ t("span", { children: p.totals.subtotal })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ t("span", { children: i("Discount") }),
              /* @__PURE__ */ n("span", { children: [
                "−",
                p.totals.discount
              ] })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ t("span", { children: i("Shipping") }),
              /* @__PURE__ */ t("span", { children: p.totals.shipping })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between cm:text-base cm:font-semibold", children: [
              /* @__PURE__ */ t("span", { children: i("Total") }),
              /* @__PURE__ */ t("span", { children: p.totals.total })
            ] })
          ] }) : /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: i("Add products to see the total.") }) })
        ] }),
        l === "create" && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: i("Payment") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            ["unpaid", "paid"].filter((e) => e === "unpaid" || V).map((e) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t("input", { type: "radio", name: "payment_status", checked: a.data.payment_status === e, onChange: () => a.setData("payment_status", e) }),
              e === "unpaid" ? i("Unpaid: the customer pays later") : i("Paid already")
            ] }, e)),
            m.payment_status && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: m.payment_status }),
            S.length > 0 && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "p-method", children: i("Method") }),
              /* @__PURE__ */ n("select", { id: "p-method", className: "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3", value: a.data.payment_method, onChange: (e) => a.setData("payment_method", e.target.value), children: [
                /* @__PURE__ */ t("option", { value: "", children: "—" }),
                S.map((e) => /* @__PURE__ */ t("option", { value: e.value, children: e.label }, e.value))
              ] })
            ] }),
            a.data.payment_status === "paid" ? /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "p-ref", children: i("Reference") }),
              /* @__PURE__ */ t(r, { id: "p-ref", value: a.data.reference, onChange: (e) => a.setData("reference", e.target.value) })
            ] }) : /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(D, { checked: a.data.send_link, onCheckedChange: (e) => a.setData("send_link", e === !0) }),
              " ",
              i("Email the customer the link to pay")
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "m-note", children: i("Internal note") }),
              /* @__PURE__ */ t(B, { id: "m-note", value: a.data.note, onChange: (e) => a.setData("note", e.target.value) })
            ] })
          ] })
        ] }),
        l === "quote" && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t(v, { children: /* @__PURE__ */ t(f, { children: i("Validity") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "q-valid", children: i("Valid until") }),
              /* @__PURE__ */ t(r, { id: "q-valid", type: "date", value: a.data.valid_until, onChange: (e) => a.setData("valid_until", e.target.value) }),
              m.valid_until && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: m.valid_until })
            ] }),
            /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(D, { checked: a.data.send, onCheckedChange: (e) => a.setData("send", e === !0) }),
              " ",
              i("Send it to the customer now")
            ] })
          ] })
        ] }),
        l === "edit" && /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ t(D, { checked: a.data.notify, onCheckedChange: (e) => a.setData("notify", e === !0) }),
          " ",
          i("Tell the customer about the change")
        ] }),
        /* @__PURE__ */ t(E, { type: "submit", disabled: a.processing || a.data.lines.length === 0, children: l === "create" ? i("Create order") : l === "quote" ? a.data.send ? i("Send quote") : i("Save quote") : i("Save changes") })
      ] })
    ] })
  ] });
}
export {
  ce as default
};
