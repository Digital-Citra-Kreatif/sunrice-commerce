import { d as G, u as K, a as b, t as i, i as W, R as _, o as I, j as n, b as a, P as X, c as U, M as q, y as Y, F as J } from "./main-YsXNeseV.js";
function ee({ mode: l, order: o, paymentMethods: C, canOverride: N, canMarkPaid: Q = !1, variantsUrl: z, previewUrl: A, submitUrl: T }) {
  const { Card: u, CardContent: g, CardHeader: v, CardTitle: f, Button: P, Input: r, Label: d, Checkbox: S, Textarea: B } = U, H = U.useUnsavedChanges;
  G(), K([
    { label: i("Shop"), href: b("commerce") },
    { label: i("Orders"), href: b("commerce/orders") },
    ...o ? [{ label: o.number, href: b(`commerce/orders/${o.id}`) }] : [],
    { label: l === "create" ? i("New order") : l === "quote" ? i("Quote") : i("Edit items") }
  ]);
  const t = W.useForm({
    email: "",
    name: "",
    phone: "",
    lines: o?.lines ?? [],
    shipping: o?.shipping ?? { label: "", cost: 0 },
    discount: o?.discount ?? { label: "", amount: 0 },
    shipping_address: { name: "", phone: "", country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, line1: "", line2: "", postal_code: "" },
    payment_status: "unpaid",
    payment_method: C[0]?.value ?? "",
    reference: "",
    note: "",
    send_link: !1,
    notify: !1,
    valid_until: o?.valid_until ?? "",
    send: !0
  }), m = t.errors, [x, R] = _.useState(""), [E, y] = _.useState([]), [p, D] = _.useState(null);
  _.useEffect(() => {
    if (x.trim().length < 2) {
      y([]);
      return;
    }
    const e = setTimeout(() => I(`${b(z)}&q=${encodeURIComponent(x)}`).then((c) => y(c.data)).catch(() => y([])), 250);
    return () => clearTimeout(e);
  }, [x]), _.useEffect(() => {
    if (t.data.lines.length === 0) {
      D(null);
      return;
    }
    const e = setTimeout(() => {
      I(b(A), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        lines: t.data.lines.map(({ item_id: c, variant_id: s, quantity: h, unit_price: F }) => ({ item_id: c, variant_id: s, quantity: h, unit_price: F })),
        shipping: t.data.shipping,
        ...N ? { discount: t.data.discount } : {},
        shipping_address: l === "create" ? t.data.shipping_address : void 0
      }) }).then(D).catch(() => D(null));
    }, 300);
    return () => clearTimeout(e);
  }, [JSON.stringify([t.data.lines, t.data.shipping, t.data.discount, t.data.shipping_address])]);
  const L = (e) => {
    const c = t.data.lines.findIndex((s) => s.variant_id === e.id && !s.item_id);
    t.setData("lines", c >= 0 ? t.data.lines.map((s, h) => h === c ? { ...s, quantity: s.quantity + 1 } : s) : [...t.data.lines, { variant_id: e.id, label: e.label, sku: e.sku, quantity: 1, price: e.price, unit_price: null }]), R(""), y([]);
  }, j = (e, c) => t.setData("lines", t.data.lines.map((s, h) => h === e ? { ...s, ...c } : s)), w = _.useRef(!1), $ = () => {
    if (w.current || t.data.lines.length === 0) return;
    w.current = !0, t.transform((c) => {
      const s = { ...c, lines: c.lines.map(({ item_id: h, variant_id: F, quantity: O, unit_price: V }) => ({ item_id: h, variant_id: F, quantity: O, unit_price: V })) };
      return N || delete s.discount, s;
    });
    const e = { onFinish: () => {
      w.current = !1;
    } };
    l === "create" ? t.post(b(T), e) : t.put(b(T), e);
  }, M = l === "quote" ? !t.data.send : l === "edit" && !t.data.notify;
  H(t.isDirty, M ? $ : void 0);
  const k = (e) => p?.lines.find((c) => c.variant_id === e);
  return /* @__PURE__ */ n("form", { onSubmit: (e) => {
    e.preventDefault(), $();
  }, className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ a(
      X,
      {
        title: l === "create" ? i("New order") : l === "quote" ? i("Quote :number", { number: o?.number ?? "" }) : i("Edit :number", { number: o?.number ?? "" }),
        description: l === "edit" ? i("Existing lines keep their price; new lines use today's price. The stock difference is reserved or given back.") : l === "quote" ? i("For :customer. Set the prices, shipping and discount, then send it.", { customer: o?.customer ?? "" }) : i("An order for a customer, from a chat or a call.")
      }
    ),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: i("Products") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:relative", children: [
              /* @__PURE__ */ a(r, { placeholder: i("Search products by name or SKU…"), value: x, onChange: (e) => R(e.target.value), "aria-label": i("Search products") }),
              E.length > 0 && /* @__PURE__ */ a("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: E.map((e) => /* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("button", { type: "button", className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted", onClick: () => L(e), children: /* @__PURE__ */ n("span", { children: [
                e.label,
                e.sku ? /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  e.sku
                ] }) : null
              ] }) }) }, e.id)) })
            ] }),
            m.lines && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: m.lines }),
            t.data.lines.length === 0 ? /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-muted-foreground", children: i("No products yet.") }) : /* @__PURE__ */ a("ul", { className: "cm:divide-y cm:divide-border", children: t.data.lines.map((e, c) => /* @__PURE__ */ n("li", { className: "cm:grid cm:items-center cm:gap-2 cm:py-2 cm:sm:grid-cols-[1fr_5rem_9rem_7rem_auto]", children: [
              /* @__PURE__ */ n("div", { className: "cm:min-w-0 cm:text-sm", children: [
                /* @__PURE__ */ a("p", { className: "cm:font-medium", children: e.label }),
                e.sku && /* @__PURE__ */ a("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.sku })
              ] }),
              /* @__PURE__ */ a(r, { type: "number", min: 1, "aria-label": i("Quantity of :name", { name: e.label }), value: e.quantity, onChange: (s) => j(c, { quantity: Math.max(1, Number(s.target.value)) }) }),
              N ? /* @__PURE__ */ a(
                q,
                {
                  label: i("Price of :name", { name: e.label }),
                  value: e.unit_price,
                  invalid: !!e.needs_price && e.unit_price === null && !!t.errors[`lines.${c}.unit_price`],
                  placeholder: e.needs_price ? i("Set a price") : k(e.variant_id)?.unit_price_formatted ?? "",
                  onChange: (s) => j(c, { unit_price: s })
                }
              ) : /* @__PURE__ */ a("span", { className: "cm:text-sm", children: k(e.variant_id)?.unit_price_formatted ?? "…" }),
              /* @__PURE__ */ a("span", { className: "cm:text-sm cm:font-medium cm:sm:text-right", children: k(e.variant_id)?.total ?? "" }),
              /* @__PURE__ */ a(P, { type: "button", variant: "ghost", size: "sm", "aria-label": i("Remove :name", { name: e.label }), onClick: () => t.setData("lines", t.data.lines.filter((s, h) => h !== c)), children: "×" })
            ] }, `${e.item_id ?? "n"}-${e.variant_id}-${c}`)) }),
            p?.notices.map((e, c) => /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-amber-700", children: e }, c))
          ] })
        ] }),
        l === "create" && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: i("Customer") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ n(d, { htmlFor: "m-email", children: [
                i("Email"),
                " *"
              ] }),
              /* @__PURE__ */ a(r, { id: "m-email", type: "email", value: t.data.email, onChange: (e) => t.setData("email", e.target.value) }),
              m.email && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: m.email })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "m-name", children: i("Name") }),
              /* @__PURE__ */ a(r, { id: "m-name", value: t.data.name, onChange: (e) => t.setData("name", e.target.value) })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "m-phone", children: i("Phone") }),
              /* @__PURE__ */ a(r, { id: "m-phone", value: t.data.phone, onChange: (e) => t.setData("phone", e.target.value) })
            ] })
          ] })
        ] }),
        l === "create" && (p?.needs_shipping ?? !0) && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: i("Shipping address") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: ["name", "phone"].map((e) => /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: `a-${e}`, children: e === "name" ? i("Recipient") : i("Phone") }),
              /* @__PURE__ */ a(r, { id: `a-${e}`, value: String(t.data.shipping_address[e] ?? ""), onChange: (c) => t.setData("shipping_address", { ...t.data.shipping_address, [e]: c.target.value }) })
            ] }, e)) }),
            /* @__PURE__ */ a(
              Y,
              {
                field: { handle: "region", type: "commerce_region", label: i("Region"), config: { depth: "village" } },
                id: "shipping_address",
                value: t.data.shipping_address,
                onChange: (e) => t.setData("shipping_address", { ...t.data.shipping_address, ...e ?? {} })
              }
            ),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "a-line1", children: i("Street address") }),
              /* @__PURE__ */ a(r, { id: "a-line1", value: String(t.data.shipping_address.line1 ?? ""), onChange: (e) => t.setData("shipping_address", { ...t.data.shipping_address, line1: e.target.value }) })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1 cm:sm:w-48", children: [
              /* @__PURE__ */ a(d, { htmlFor: "a-postal", children: i("Postal code") }),
              /* @__PURE__ */ a(r, { id: "a-postal", value: String(t.data.shipping_address.postal_code ?? ""), onChange: (e) => t.setData("shipping_address", { ...t.data.shipping_address, postal_code: e.target.value }) })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: N ? i("Shipping and discount") : i("Shipping") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "s-label", children: i("Shipping method") }),
              /* @__PURE__ */ a(r, { id: "s-label", placeholder: i("JNE REG"), value: t.data.shipping.label, onChange: (e) => t.setData("shipping", { ...t.data.shipping, label: e.target.value }) })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "s-cost", children: i("Shipping cost") }),
              /* @__PURE__ */ a(q, { id: "s-cost", allowNull: !1, value: t.data.shipping.cost, onChange: (e) => t.setData("shipping", { ...t.data.shipping, cost: e ?? 0 }) }),
              m.shipping && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: m.shipping })
            ] }),
            N && /* @__PURE__ */ n(J, { children: [
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ a(d, { htmlFor: "d-label", children: i("Discount label") }),
                /* @__PURE__ */ a(r, { id: "d-label", value: t.data.discount.label, onChange: (e) => t.setData("discount", { ...t.data.discount, label: e.target.value }) })
              ] }),
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ a(d, { htmlFor: "d-amount", children: i("Discount") }),
                /* @__PURE__ */ a(q, { id: "d-amount", allowNull: !1, value: t.data.discount.amount, onChange: (e) => t.setData("discount", { ...t.data.discount, amount: e ?? 0 }) }),
                m.discount && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: m.discount })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: i("Total") }) }),
          /* @__PURE__ */ a(g, { className: "cm:grid cm:gap-1 cm:text-sm", children: p ? /* @__PURE__ */ n(J, { children: [
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ a("span", { children: i("Subtotal") }),
              /* @__PURE__ */ a("span", { children: p.totals.subtotal })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ a("span", { children: i("Discount") }),
              /* @__PURE__ */ n("span", { children: [
                "−",
                p.totals.discount
              ] })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ a("span", { children: i("Shipping") }),
              /* @__PURE__ */ a("span", { children: p.totals.shipping })
            ] }),
            /* @__PURE__ */ n("p", { className: "cm:flex cm:justify-between cm:text-base cm:font-semibold", children: [
              /* @__PURE__ */ a("span", { children: i("Total") }),
              /* @__PURE__ */ a("span", { children: p.totals.total })
            ] })
          ] }) : /* @__PURE__ */ a("p", { className: "cm:text-muted-foreground", children: i("Add products to see the total.") }) })
        ] }),
        l === "create" && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: i("Payment") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            ["unpaid", "paid"].filter((e) => e === "unpaid" || Q).map((e) => /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ a("input", { type: "radio", name: "payment_status", checked: t.data.payment_status === e, onChange: () => t.setData("payment_status", e) }),
              e === "unpaid" ? i("Unpaid: the customer pays later") : i("Paid already")
            ] }, e)),
            m.payment_status && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: m.payment_status }),
            C.length > 0 && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "p-method", children: i("Method") }),
              /* @__PURE__ */ n("select", { id: "p-method", className: "cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3", value: t.data.payment_method, onChange: (e) => t.setData("payment_method", e.target.value), children: [
                /* @__PURE__ */ a("option", { value: "", children: "—" }),
                C.map((e) => /* @__PURE__ */ a("option", { value: e.value, children: e.label }, e.value))
              ] })
            ] }),
            t.data.payment_status === "paid" ? /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "p-ref", children: i("Reference") }),
              /* @__PURE__ */ a(r, { id: "p-ref", value: t.data.reference, onChange: (e) => t.setData("reference", e.target.value) })
            ] }) : /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ a(S, { checked: t.data.send_link, onCheckedChange: (e) => t.setData("send_link", e === !0) }),
              " ",
              i("Email the customer the link to pay")
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "m-note", children: i("Internal note") }),
              /* @__PURE__ */ a(B, { id: "m-note", value: t.data.note, onChange: (e) => t.setData("note", e.target.value) })
            ] })
          ] })
        ] }),
        l === "quote" && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(f, { children: i("Validity") }) }),
          /* @__PURE__ */ n(g, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a(d, { htmlFor: "q-valid", children: i("Valid until") }),
              /* @__PURE__ */ a(r, { id: "q-valid", type: "date", value: t.data.valid_until, onChange: (e) => t.setData("valid_until", e.target.value) }),
              m.valid_until && /* @__PURE__ */ a("p", { className: "cm:text-sm cm:text-destructive", children: m.valid_until })
            ] }),
            /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ a(S, { checked: t.data.send, onCheckedChange: (e) => t.setData("send", e === !0) }),
              " ",
              i("Send it to the customer now")
            ] })
          ] })
        ] }),
        l === "edit" && /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ a(S, { checked: t.data.notify, onCheckedChange: (e) => t.setData("notify", e === !0) }),
          " ",
          i("Tell the customer about the change")
        ] }),
        /* @__PURE__ */ a(P, { type: "submit", disabled: t.processing || t.data.lines.length === 0, children: l === "create" ? i("Create order") : l === "quote" ? t.data.send ? i("Send quote") : i("Save quote") : i("Save changes") })
      ] })
    ] })
  ] });
}
export {
  ee as default
};
