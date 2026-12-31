import { u as Y, a as Z, b as u, t as i, i as ee, e as ae, R as N, y as J, j as s, c as t, P as te, d as P, h as ie, M as R, I as se, F as B } from "./main-BvhVSF-m.js";
import { C as Q } from "./Choice-C6tMIeB3.js";
import { u as ne } from "./following-j9XijHwR.js";
function re({ mode: l, order: m, paymentMethods: S, canOverride: _, canMarkPaid: V = !1, variantsUrl: z, previewUrl: A, submitUrl: E }) {
  const { Card: g, CardContent: v, CardHeader: f, CardTitle: b, Button: T, Input: o, Label: d, Checkbox: D, Textarea: H } = P, L = P.useUnsavedChanges;
  Y(), Z([
    { label: i("Shop"), href: u("commerce") },
    { label: i("Orders"), href: u("commerce/orders") },
    ...m ? [{ label: m.number, href: u(`commerce/orders/${m.id}`) }] : [],
    { label: l === "create" ? i("New order") : l === "quote" ? i("Price quote") : i("Edit items") }
  ]);
  const j = {
    email: "",
    name: "",
    phone: "",
    lines: m?.lines ?? [],
    shipping: m?.shipping ?? { label: "", cost: 0 },
    discount: m?.discount ?? { label: "", amount: 0 },
    shipping_address: { name: "", phone: "", country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, line1: "", line2: "", postal_code: "" },
    payment_status: "unpaid",
    payment_method: S[0]?.value ?? "",
    reference: "",
    note: "",
    send_link: !1,
    notify: !1,
    valid_until: m?.valid_until ?? "",
    send: !0
  }, a = ee.useForm(j), y = ae(a, j, m?.version, (e) => e.order?.version), r = a.errors, [x, $] = N.useState(""), [I, C] = N.useState([]), [p, w] = N.useState(null);
  N.useEffect(() => {
    if (x.trim().length < 2) {
      C([]);
      return;
    }
    const e = setTimeout(() => J(`${u(z)}&q=${encodeURIComponent(x)}`).then((n) => C(n.data)).catch(() => C([])), 250);
    return () => clearTimeout(e);
  }, [x]);
  const M = ne(JSON.stringify([a.data.lines, a.data.shipping, a.data.discount, a.data.shipping_address]), a.processing, 300, async () => {
    if (a.data.lines.length === 0) {
      w(null);
      return;
    }
    await J(u(A), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      lines: a.data.lines.map(({ item_id: e, variant_id: n, quantity: c, unit_price: h }) => ({ item_id: e, variant_id: n, quantity: c, unit_price: h })),
      shipping: a.data.shipping,
      ..._ ? { discount: a.data.discount } : {},
      shipping_address: l === "create" ? a.data.shipping_address : void 0
    }) }).then(w).catch(() => w(null));
  }), O = (e) => {
    const n = a.data.lines.findIndex((c) => c.variant_id === e.id && !c.item_id);
    a.setData("lines", n >= 0 ? a.data.lines.map((c, h) => h === n ? { ...c, quantity: c.quantity + 1 } : c) : [...a.data.lines, { variant_id: e.id, label: e.label, sku: e.sku, quantity: 1, price: e.price, unit_price: null }]), $(""), C([]);
  }, U = (e, n) => a.setData("lines", a.data.lines.map((c, h) => h === e ? { ...c, ...n } : c)), F = N.useRef(!1), k = () => {
    if (F.current || a.data.lines.length === 0) return;
    F.current = !0, a.transform((n) => {
      const c = { ...n, lines: n.lines.map(({ item_id: h, variant_id: K, quantity: W, unit_price: X }) => ({ item_id: h, variant_id: K, quantity: W, unit_price: X })) };
      return _ || delete c.discount, { ...c, version: y.version() };
    });
    const e = { onSuccess: y.saved, onError: y.refused, onFinish: () => {
      F.current = !1;
    } };
    M(() => l === "create" ? a.post(u(E), e) : a.put(u(E), e));
  }, G = l === "quote" ? !a.data.send : l === "edit" && !a.data.notify;
  L(a.isDirty, G ? k : void 0);
  const q = (e) => p?.lines.find((n) => n.variant_id === e);
  return /* @__PURE__ */ s("form", { onSubmit: (e) => {
    e.preventDefault(), k();
  }, className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(
      te,
      {
        primary: /* @__PURE__ */ s(T, { type: "submit", disabled: a.processing || a.data.lines.length === 0, children: [
          a.processing && /* @__PURE__ */ t(ie, {}),
          l === "create" ? i("Create order") : l === "quote" ? a.data.send ? i("Send quote") : i("Save quote") : i("Save changes")
        ] }),
        back: { href: u("commerce/orders"), label: i("Back to orders") },
        title: l === "create" ? i("New order") : l === "quote" ? i("Quote :number", { number: m?.number ?? "" }) : i("Edit :number", { number: m?.number ?? "" }),
        description: l === "edit" ? i("Existing lines keep their price; new lines use today's price. The stock difference is reserved or given back.") : l === "quote" ? i("For :customer. Set the prices, shipping and discount, then send it.", { customer: m?.customer ?? "" }) : i("An order for a customer, from a chat or a call.")
      }
    ),
    y.notice(k),
    /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ s("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: i("Products") }) }),
          /* @__PURE__ */ s(v, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ s("div", { className: "cm:relative", children: [
              /* @__PURE__ */ t(o, { placeholder: i("Search products by name or SKU…"), value: x, onChange: (e) => $(e.target.value), "aria-label": i("Search products") }),
              I.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: I.map((e) => /* @__PURE__ */ t("li", { children: /* @__PURE__ */ t("button", { type: "button", className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted", onClick: () => O(e), children: /* @__PURE__ */ s("span", { children: [
                e.label,
                e.sku ? /* @__PURE__ */ s("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  e.sku
                ] }) : null
              ] }) }) }, e.id)) })
            ] }),
            r.lines && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: r.lines }),
            a.data.lines.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: i("No products yet.") }) : /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: a.data.lines.map((e, n) => /* @__PURE__ */ s("li", { className: "cm:grid cm:items-center cm:gap-2 cm:py-2 cm:sm:grid-cols-[1fr_5rem_9rem_7rem_auto]", children: [
              /* @__PURE__ */ s("div", { className: "cm:min-w-0 cm:text-sm", children: [
                /* @__PURE__ */ t("p", { className: "cm:font-medium", children: e.label }),
                e.sku && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.sku })
              ] }),
              /* @__PURE__ */ t(o, { type: "number", min: 1, "aria-label": i("Quantity of :name", { name: e.label }), value: e.quantity, onChange: (c) => U(n, { quantity: Math.max(1, Number(c.target.value)) }) }),
              _ ? /* @__PURE__ */ t(
                R,
                {
                  label: i("Price of :name", { name: e.label }),
                  value: e.unit_price,
                  invalid: !!e.needs_price && e.unit_price === null && !!a.errors[`lines.${n}.unit_price`],
                  placeholder: e.needs_price ? i("Set a price") : q(e.variant_id)?.unit_price_formatted ?? "",
                  onChange: (c) => U(n, { unit_price: c })
                }
              ) : /* @__PURE__ */ t("span", { className: "cm:text-sm", children: q(e.variant_id)?.unit_price_formatted ?? "…" }),
              /* @__PURE__ */ t("span", { className: "cm:text-sm cm:font-medium cm:sm:text-right", children: q(e.variant_id)?.total ?? "" }),
              /* @__PURE__ */ t(T, { type: "button", variant: "ghost", size: "sm", "aria-label": i("Remove :name", { name: e.label }), onClick: () => a.setData("lines", a.data.lines.filter((c, h) => h !== n)), children: "×" })
            ] }, `${e.item_id ?? "n"}-${e.variant_id}-${n}`)) }),
            p?.notices.map((e, n) => /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-amber-700", children: e }, n))
          ] })
        ] }),
        l === "create" && /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: i("Customer") }) }),
          /* @__PURE__ */ s(v, { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ s(d, { htmlFor: "m-email", children: [
                i("Email"),
                " ",
                /* @__PURE__ */ t("span", { "aria-hidden": !0, className: "cm:text-destructive", children: "*" })
              ] }),
              /* @__PURE__ */ t(o, { id: "m-email", "aria-required": !0, type: "email", value: a.data.email, onChange: (e) => a.setData("email", e.target.value) }),
              r.email && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: r.email })
            ] }),
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "m-name", children: i("Name") }),
              /* @__PURE__ */ t(o, { id: "m-name", value: a.data.name, onChange: (e) => a.setData("name", e.target.value) })
            ] }),
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "m-phone", children: i("Phone") }),
              /* @__PURE__ */ t(o, { id: "m-phone", value: a.data.phone, onChange: (e) => a.setData("phone", e.target.value) })
            ] })
          ] })
        ] }),
        l === "create" && (p?.needs_shipping ?? !0) && /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: i("Shipping address") }) }),
          /* @__PURE__ */ s(v, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: ["name", "phone"].map((e) => /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: `a-${e}`, children: e === "name" ? i("Recipient") : i("Phone") }),
              /* @__PURE__ */ t(o, { id: `a-${e}`, value: String(a.data.shipping_address[e] ?? ""), onChange: (n) => a.setData("shipping_address", { ...a.data.shipping_address, [e]: n.target.value }) })
            ] }, e)) }),
            /* @__PURE__ */ t(
              se,
              {
                field: { handle: "region", type: "commerce_region", label: i("Region"), config: { depth: "village" } },
                id: "shipping_address",
                value: a.data.shipping_address,
                onChange: (e) => a.setData("shipping_address", { ...a.data.shipping_address, ...e ?? {} })
              }
            ),
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "a-line1", children: i("Street address") }),
              /* @__PURE__ */ t(o, { id: "a-line1", value: String(a.data.shipping_address.line1 ?? ""), onChange: (e) => a.setData("shipping_address", { ...a.data.shipping_address, line1: e.target.value }) })
            ] }),
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1 cm:sm:w-48", children: [
              /* @__PURE__ */ t(d, { htmlFor: "a-postal", children: i("Postal code") }),
              /* @__PURE__ */ t(o, { id: "a-postal", value: String(a.data.shipping_address.postal_code ?? ""), onChange: (e) => a.setData("shipping_address", { ...a.data.shipping_address, postal_code: e.target.value }) })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ s("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: _ ? i("Shipping and discount") : i("Shipping") }) }),
          /* @__PURE__ */ s(v, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "s-label", children: i("Shipping method") }),
              /* @__PURE__ */ t(o, { id: "s-label", placeholder: i("JNE REG"), value: a.data.shipping.label, onChange: (e) => a.setData("shipping", { ...a.data.shipping, label: e.target.value }) })
            ] }),
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "s-cost", children: i("Shipping cost") }),
              /* @__PURE__ */ t(R, { id: "s-cost", allowNull: !1, value: a.data.shipping.cost, onChange: (e) => a.setData("shipping", { ...a.data.shipping, cost: e ?? 0 }) }),
              r.shipping && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: r.shipping })
            ] }),
            _ && /* @__PURE__ */ s(B, { children: [
              /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ t(d, { htmlFor: "d-label", children: i("Discount label") }),
                /* @__PURE__ */ t(o, { id: "d-label", value: a.data.discount.label, onChange: (e) => a.setData("discount", { ...a.data.discount, label: e.target.value }) })
              ] }),
              /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
                /* @__PURE__ */ t(d, { htmlFor: "d-amount", children: i("Discount") }),
                /* @__PURE__ */ t(R, { id: "d-amount", allowNull: !1, value: a.data.discount.amount, onChange: (e) => a.setData("discount", { ...a.data.discount, amount: e ?? 0 }) }),
                r.discount && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: r.discount })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: i("Total") }) }),
          /* @__PURE__ */ t(v, { className: "cm:grid cm:gap-1 cm:text-sm", children: p ? /* @__PURE__ */ s(B, { children: [
            /* @__PURE__ */ s("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ t("span", { children: i("Subtotal") }),
              /* @__PURE__ */ t("span", { children: p.totals.subtotal })
            ] }),
            /* @__PURE__ */ s("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ t("span", { children: i("Discount") }),
              /* @__PURE__ */ s("span", { children: [
                "−",
                p.totals.discount
              ] })
            ] }),
            /* @__PURE__ */ s("p", { className: "cm:flex cm:justify-between", children: [
              /* @__PURE__ */ t("span", { children: i("Shipping") }),
              /* @__PURE__ */ t("span", { children: p.totals.shipping })
            ] }),
            /* @__PURE__ */ s("p", { className: "cm:flex cm:justify-between cm:text-base cm:font-semibold", children: [
              /* @__PURE__ */ t("span", { children: i("Total") }),
              /* @__PURE__ */ t("span", { children: p.totals.total })
            ] })
          ] }) : /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: i("Add products to see the total.") }) })
        ] }),
        l === "create" && /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: i("Payment") }) }),
          /* @__PURE__ */ s(v, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "payment-status", children: i("Payment status") }),
              /* @__PURE__ */ t(
                Q,
                {
                  id: "payment-status",
                  value: a.data.payment_status,
                  onChange: (e) => a.setData("payment_status", e),
                  options: V ? [["unpaid", i("Unpaid: the customer pays later")], ["paid", i("Paid already")]] : [["unpaid", i("Unpaid: the customer pays later")]]
                }
              )
            ] }),
            r.payment_status && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: r.payment_status }),
            S.length > 0 && /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "p-method", children: i("Method") }),
              /* @__PURE__ */ t(
                Q,
                {
                  id: "p-method",
                  value: a.data.payment_method,
                  onChange: (e) => a.setData("payment_method", e),
                  options: [["", "—"], ...S.map((e) => [e.value, e.label])]
                }
              )
            ] }),
            a.data.payment_status === "paid" ? /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "p-ref", children: i("Reference") }),
              /* @__PURE__ */ t(o, { id: "p-ref", value: a.data.reference, onChange: (e) => a.setData("reference", e.target.value) })
            ] }) : /* @__PURE__ */ s("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(D, { checked: a.data.send_link, onCheckedChange: (e) => a.setData("send_link", e === !0) }),
              " ",
              i("Email the customer the link to pay")
            ] }),
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "m-note", children: i("Internal note") }),
              /* @__PURE__ */ t(H, { id: "m-note", value: a.data.note, onChange: (e) => a.setData("note", e.target.value) })
            ] })
          ] })
        ] }),
        l === "quote" && /* @__PURE__ */ s(g, { children: [
          /* @__PURE__ */ t(f, { children: /* @__PURE__ */ t(b, { children: i("Validity") }) }),
          /* @__PURE__ */ s(v, { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ t(d, { htmlFor: "q-valid", children: i("Valid until") }),
              /* @__PURE__ */ t(P.DatePicker, { id: "q-valid", value: a.data.valid_until, onChange: (e) => a.setData("valid_until", e ?? "") }),
              r.valid_until && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: r.valid_until })
            ] }),
            /* @__PURE__ */ s("label", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ t(D, { checked: a.data.send, onCheckedChange: (e) => a.setData("send", e === !0) }),
              " ",
              i("Send it to the customer now")
            ] })
          ] })
        ] }),
        l === "edit" && /* @__PURE__ */ s("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ t(D, { checked: a.data.notify, onCheckedChange: (e) => a.setData("notify", e === !0) }),
          " ",
          i("Tell the customer about the change")
        ] })
      ] })
    ] })
  ] });
}
export {
  re as default
};
