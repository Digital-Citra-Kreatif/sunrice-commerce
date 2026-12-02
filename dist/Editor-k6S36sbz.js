import { d as H, u as L, a as f, i as M, R as b, l as P, j as i, b as a, P as O, c as V, M as k, o as G, F as R } from "./main-DGzhCpgl.js";
function W({ mode: s, order: m, paymentMethods: y, canOverride: _, canMarkPaid: j = !1, variantsUrl: I, previewUrl: J, submitUrl: F }) {
  const { Card: p, CardContent: u, CardHeader: g, CardTitle: v, Button: q, Input: d, Label: l, Checkbox: C, Textarea: Q } = V;
  H(), L([
    { label: "Shop", href: f("commerce") },
    { label: "Orders", href: f("commerce/orders") },
    ...m ? [{ label: m.number, href: f(`commerce/orders/${m.id}`) }] : [],
    { label: s === "create" ? "New order" : s === "quote" ? "Quote" : "Edit items" }
  ]);
  const t = M.useForm({
    email: "",
    name: "",
    phone: "",
    lines: m?.lines ?? [],
    shipping: m?.shipping ?? { label: "", cost: 0 },
    discount: m?.discount ?? { label: "", amount: 0 },
    shipping_address: { name: "", phone: "", country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, line1: "", line2: "", postal_code: "" },
    payment_status: "unpaid",
    payment_method: y[0]?.value ?? "",
    reference: "",
    note: "",
    send_link: !1,
    notify: !1,
    valid_until: m?.valid_until ?? "",
    send: !0
  }), r = t.errors, [N, T] = b.useState(""), [$, x] = b.useState([]), [h, S] = b.useState(null);
  b.useEffect(() => {
    if (N.trim().length < 2) {
      x([]);
      return;
    }
    const e = setTimeout(() => P(`${f(I)}&q=${encodeURIComponent(N)}`).then((c) => x(c.data)).catch(() => x([])), 250);
    return () => clearTimeout(e);
  }, [N]), b.useEffect(() => {
    if (t.data.lines.length === 0) {
      S(null);
      return;
    }
    const e = setTimeout(() => {
      P(f(J), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        lines: t.data.lines.map(({ item_id: c, variant_id: n, quantity: o, unit_price: w }) => ({ item_id: c, variant_id: n, quantity: o, unit_price: w })),
        shipping: t.data.shipping,
        ..._ ? { discount: t.data.discount } : {},
        shipping_address: s === "create" ? t.data.shipping_address : void 0
      }) }).then(S).catch(() => S(null));
    }, 300);
    return () => clearTimeout(e);
  }, [JSON.stringify([t.data.lines, t.data.shipping, t.data.discount, t.data.shipping_address])]);
  const U = (e) => {
    const c = t.data.lines.findIndex((n) => n.variant_id === e.id && !n.item_id);
    t.setData("lines", c >= 0 ? t.data.lines.map((n, o) => o === c ? { ...n, quantity: n.quantity + 1 } : n) : [...t.data.lines, { variant_id: e.id, label: e.label, sku: e.sku, quantity: 1, price: e.price, unit_price: null }]), T(""), x([]);
  }, E = (e, c) => t.setData("lines", t.data.lines.map((n, o) => o === e ? { ...n, ...c } : n)), z = (e) => {
    e.preventDefault(), t.transform((c) => {
      const n = { ...c, lines: c.lines.map(({ item_id: o, variant_id: w, quantity: A, unit_price: B }) => ({ item_id: o, variant_id: w, quantity: A, unit_price: B })) };
      return _ || delete n.discount, n;
    }), s === "create" ? t.post(f(F)) : t.put(f(F));
  }, D = (e) => h?.lines.find((c) => c.variant_id === e);
  return /* @__PURE__ */ i("form", { onSubmit: z, className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ a(
      O,
      {
        title: s === "create" ? "New order" : s === "quote" ? `Quote ${m?.number}` : `Edit ${m?.number}`,
        description: s === "edit" ? "Existing lines keep their price; new lines use today's price. The stock difference is reserved or given back." : s === "quote" ? `For ${m?.customer}. Set the prices, shipping and discount, then send it.` : "An order for a customer, from a chat or a call."
      }
    ),
    /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ i("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: "Products" }) }),
          /* @__PURE__ */ i(u, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ i("div", { className: "cm:relative", children: [
              /* @__PURE__ */ a(d, { placeholder: "Search products by name or SKU…", value: N, onChange: (e) => T(e.target.value), "aria-label": "Search products" }),
              $.length > 0 && /* @__PURE__ */ a("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: $.map((e) => /* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("button", { type: "button", className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted", onClick: () => U(e), children: /* @__PURE__ */ i("span", { children: [
                e.label,
                e.sku ? /* @__PURE__ */ i("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  e.sku
                ] }) : null
              ] }) }) }, e.id)) })
            ] }),
            r.lines && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: r.lines }),
            t.data.lines.length === 0 ? /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-muted-foreground", children: "No products yet." }) : /* @__PURE__ */ a("ul", { className: "cm:divide-y cm:divide-border", children: t.data.lines.map((e, c) => /* @__PURE__ */ i("li", { className: "cm:grid cm:items-center cm:gap-2 cm:py-2 cm:sm:grid-cols-[1fr_5rem_9rem_7rem_auto]", children: [
              /* @__PURE__ */ i("div", { className: "cm:min-w-0 cm:text-sm", children: [
                /* @__PURE__ */ a("p", { className: "cm:font-medium", children: e.label }),
                e.sku && /* @__PURE__ */ a("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.sku })
              ] }),
              /* @__PURE__ */ a(d, { type: "number", min: 1, "aria-label": "Quantity", value: e.quantity, onChange: (n) => E(c, { quantity: Math.max(1, Number(n.target.value)) }) }),
              _ ? /* @__PURE__ */ a(
                k,
                {
                  value: e.unit_price,
                  invalid: !!e.needs_price && e.unit_price === null && !!t.errors[`lines.${c}.unit_price`],
                  placeholder: e.needs_price ? "Set a price" : D(e.variant_id)?.unit_price_formatted ?? "",
                  onChange: (n) => E(c, { unit_price: n })
                }
              ) : /* @__PURE__ */ a("span", { className: "cm:text-sm", children: D(e.variant_id)?.unit_price_formatted ?? "…" }),
              /* @__PURE__ */ a("span", { className: "cm:text-sm cm:font-medium cm:sm:text-right", children: D(e.variant_id)?.total ?? "" }),
              /* @__PURE__ */ a(q, { type: "button", variant: "ghost", size: "sm", "aria-label": "Remove", onClick: () => t.setData("lines", t.data.lines.filter((n, o) => o !== c)), children: "×" })
            ] }, `${e.item_id ?? "n"}-${e.variant_id}-${c}`)) }),
            h?.notices.map((e, c) => /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-amber-700", children: e }, c))
          ] })
        ] }),
        s === "create" && /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: "Customer" }) }),
          /* @__PURE__ */ i(u, { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "m-email", children: "Email *" }),
              /* @__PURE__ */ a(d, { id: "m-email", type: "email", value: t.data.email, onChange: (e) => t.setData("email", e.target.value) }),
              r.email && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: r.email })
            ] }),
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "m-name", children: "Name" }),
              /* @__PURE__ */ a(d, { id: "m-name", value: t.data.name, onChange: (e) => t.setData("name", e.target.value) })
            ] }),
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "m-phone", children: "Phone" }),
              /* @__PURE__ */ a(d, { id: "m-phone", value: t.data.phone, onChange: (e) => t.setData("phone", e.target.value) })
            ] })
          ] })
        ] }),
        s === "create" && (h?.needs_shipping ?? !0) && /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: "Shipping address" }) }),
          /* @__PURE__ */ i(u, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: ["name", "phone"].map((e) => /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: `a-${e}`, children: e === "name" ? "Recipient" : "Phone" }),
              /* @__PURE__ */ a(d, { id: `a-${e}`, value: String(t.data.shipping_address[e] ?? ""), onChange: (c) => t.setData("shipping_address", { ...t.data.shipping_address, [e]: c.target.value }) })
            ] }, e)) }),
            /* @__PURE__ */ a(
              G,
              {
                field: { handle: "region", type: "commerce_region", label: "Region", config: { depth: "village" } },
                id: "shipping_address",
                value: t.data.shipping_address,
                onChange: (e) => t.setData("shipping_address", { ...t.data.shipping_address, ...e ?? {} })
              }
            ),
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "a-line1", children: "Street address" }),
              /* @__PURE__ */ a(d, { id: "a-line1", value: String(t.data.shipping_address.line1 ?? ""), onChange: (e) => t.setData("shipping_address", { ...t.data.shipping_address, line1: e.target.value }) })
            ] }),
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1 cm:sm:w-48", children: [
              /* @__PURE__ */ a(l, { htmlFor: "a-postal", children: "Postal code" }),
              /* @__PURE__ */ a(d, { id: "a-postal", value: String(t.data.shipping_address.postal_code ?? ""), onChange: (e) => t.setData("shipping_address", { ...t.data.shipping_address, postal_code: e.target.value }) })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ i("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: _ ? "Shipping and discount" : "Shipping" }) }),
          /* @__PURE__ */ i(u, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "s-label", children: "Shipping method" }),
              /* @__PURE__ */ a(d, { id: "s-label", placeholder: "JNE REG", value: t.data.shipping.label, onChange: (e) => t.setData("shipping", { ...t.data.shipping, label: e.target.value }) })
            ] }),
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "s-cost", children: "Shipping cost" }),
              /* @__PURE__ */ a(k, { id: "s-cost", allowNull: !1, value: t.data.shipping.cost, onChange: (e) => t.setData("shipping", { ...t.data.shipping, cost: e ?? 0 }) }),
              r.shipping && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: r.shipping })
            ] }),
            _ && /* @__PURE__ */ i(R, { children: [
              /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ a(l, { htmlFor: "d-label", children: "Discount label" }),
                /* @__PURE__ */ a(d, { id: "d-label", value: t.data.discount.label, onChange: (e) => t.setData("discount", { ...t.data.discount, label: e.target.value }) })
              ] }),
              /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ a(l, { htmlFor: "d-amount", children: "Discount" }),
                /* @__PURE__ */ a(k, { id: "d-amount", allowNull: !1, value: t.data.discount.amount, onChange: (e) => t.setData("discount", { ...t.data.discount, amount: e ?? 0 }) }),
                r.discount && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: r.discount })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: "Total" }) }),
          /* @__PURE__ */ a(u, { className: "cm:grid cm:gap-1 cm:text-sm", children: h ? /* @__PURE__ */ i(R, { children: [
            /* @__PURE__ */ i("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ a("span", { children: "Subtotal" }),
              /* @__PURE__ */ a("span", { children: h.totals.subtotal })
            ] }),
            /* @__PURE__ */ i("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ a("span", { children: "Discount" }),
              /* @__PURE__ */ i("span", { children: [
                "−",
                h.totals.discount
              ] })
            ] }),
            /* @__PURE__ */ i("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ a("span", { children: "Shipping" }),
              /* @__PURE__ */ a("span", { children: h.totals.shipping })
            ] }),
            /* @__PURE__ */ i("p", { className: "cm:flex cm:justify-between cm:text-base cm:font-semibold", children: [
              /* @__PURE__ */ a("span", { children: "Total" }),
              /* @__PURE__ */ a("span", { children: h.totals.total })
            ] })
          ] }) : /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: "Add products to see the total." }) })
        ] }),
        s === "create" && /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: "Payment" }) }),
          /* @__PURE__ */ i(u, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            ["unpaid", "paid"].filter((e) => e === "unpaid" || j).map((e) => /* @__PURE__ */ i("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ a("input", { type: "radio", name: "payment_status", checked: t.data.payment_status === e, onChange: () => t.setData("payment_status", e) }),
              e === "unpaid" ? "Unpaid: the customer pays later" : "Paid already"
            ] }, e)),
            r.payment_status && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: r.payment_status }),
            y.length > 0 && /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "p-method", children: "Method" }),
              /* @__PURE__ */ i("select", { id: "p-method", className: "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3", value: t.data.payment_method, onChange: (e) => t.setData("payment_method", e.target.value), children: [
                /* @__PURE__ */ a("option", { value: "", children: "—" }),
                y.map((e) => /* @__PURE__ */ a("option", { value: e.value, children: e.label }, e.value))
              ] })
            ] }),
            t.data.payment_status === "paid" ? /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "p-ref", children: "Reference" }),
              /* @__PURE__ */ a(d, { id: "p-ref", value: t.data.reference, onChange: (e) => t.setData("reference", e.target.value) })
            ] }) : /* @__PURE__ */ i("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ a(C, { checked: t.data.send_link, onCheckedChange: (e) => t.setData("send_link", e === !0) }),
              " Email the customer the link to pay"
            ] }),
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "m-note", children: "Internal note" }),
              /* @__PURE__ */ a(Q, { id: "m-note", value: t.data.note, onChange: (e) => t.setData("note", e.target.value) })
            ] })
          ] })
        ] }),
        s === "quote" && /* @__PURE__ */ i(p, { children: [
          /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(v, { children: "Validity" }) }),
          /* @__PURE__ */ i(u, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(l, { htmlFor: "q-valid", children: "Valid until" }),
              /* @__PURE__ */ a(d, { id: "q-valid", type: "date", value: t.data.valid_until, onChange: (e) => t.setData("valid_until", e.target.value) }),
              r.valid_until && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: r.valid_until })
            ] }),
            /* @__PURE__ */ i("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ a(C, { checked: t.data.send, onCheckedChange: (e) => t.setData("send", e === !0) }),
              " Send it to the customer now"
            ] })
          ] })
        ] }),
        s === "edit" && /* @__PURE__ */ i("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ a(C, { checked: t.data.notify, onCheckedChange: (e) => t.setData("notify", e === !0) }),
          " Tell the customer about the change"
        ] }),
        /* @__PURE__ */ a(q, { type: "submit", disabled: t.processing || t.data.lines.length === 0, children: s === "create" ? "Create order" : s === "quote" ? t.data.send ? "Send quote" : "Save quote" : "Save changes" })
      ] })
    ] })
  ] });
}
export {
  W as default
};
