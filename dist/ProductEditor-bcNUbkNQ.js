import { b as e, z as X, j as u, c as A, M as re, R as N, a0 as J, a1 as Y, q as G, a as L, t, m as z, g as se, a2 as oe, a3 as Q, a4 as E, S as ce, w as de, d as me, i as ue, h as he } from "./main-D8K-VCRd.js";
function M() {
  return (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`).replace(/-/g, "").slice(0, 32);
}
function Z(n) {
  return Object.keys(n).sort().map((l) => `${l}=${n[l]}`).join("|");
}
function pe(n) {
  let l = [{}];
  for (const a of n) {
    if (a.values.length === 0) return [];
    const s = [];
    for (const o of l)
      for (const i of a.values)
        s.push({ ...o, [a.id]: i.id });
    l = s;
  }
  return n.length === 0 ? [] : l;
}
function ge(n, l, a, s = 100) {
  const o = new Map(l.map((i) => [Z(i.options), i]));
  return pe(n).slice(0, s).map((i) => {
    const r = o.get(Z(i));
    return r ? { ...r, options: i } : { ...a, id: M(), sku: null, options: i, active: !0, price: a.price ?? 0 };
  });
}
function te(n, l, a = {}) {
  return n.map((s) => {
    const o = s.values.find((i) => i.id === l.options[s.id]);
    return o ? o.label ?? (o.term_id ? a[o.term_id] ?? `#${o.term_id}` : "?") : "?";
  }).join(" / ");
}
function v({ label: n, hint: l, children: a, htmlFor: s, className: o }) {
  const { Label: i } = A;
  return /* @__PURE__ */ u("div", { className: X("cm:grid cm:content-start cm:gap-1.5", o), children: [
    /* @__PURE__ */ e(i, { htmlFor: s, children: n }),
    a,
    l && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
  ] });
}
function O({ children: n, cols: l = 3 }) {
  return /* @__PURE__ */ e("div", { className: X("cm:grid cm:items-start cm:gap-4", { 2: "cm:sm:grid-cols-2", 3: "cm:sm:grid-cols-2 cm:lg:grid-cols-3", 4: "cm:sm:grid-cols-2 cm:lg:grid-cols-4" }[l]), children: n });
}
function j({ id: n, value: l, onChange: a, min: s = 0, placeholder: o }) {
  const { Input: i } = A;
  return /* @__PURE__ */ e(
    i,
    {
      id: n,
      type: "number",
      inputMode: "numeric",
      min: s,
      value: l ?? "",
      placeholder: o,
      onChange: (r) => a(r.target.value === "" ? null : Math.round(Number(r.target.value)))
    }
  );
}
function W({ id: n, value: l, onChange: a, unit: s, placeholder: o }) {
  const { Input: i } = A, [r, c] = N.useState(() => J(l, s));
  return N.useEffect(() => {
    Y(r, s) !== l && c(J(l, s));
  }, [l, s]), /* @__PURE__ */ e(
    i,
    {
      id: n,
      type: "text",
      inputMode: "decimal",
      value: r,
      placeholder: o,
      onChange: (g) => {
        c(g.target.value), a(Y(g.target.value, s));
      }
    }
  );
}
function K({ id: n, value: l, onChange: a, placeholder: s, onBlur: o }) {
  const { Input: i } = A;
  return /* @__PURE__ */ e(
    i,
    {
      id: n,
      value: l ?? "",
      placeholder: s,
      onBlur: o,
      onChange: (r) => a(r.target.value === "" ? null : r.target.value)
    }
  );
}
function R({ id: n, value: l, onChange: a, nullable: s = !0, placeholder: o }) {
  return /* @__PURE__ */ e(re, { id: n, value: l, allowNull: s, onChange: a, placeholder: o });
}
function U({ id: n, label: l, checked: a, onChange: s, hint: o, disabled: i = !1 }) {
  const { Switch: r, Label: c } = A;
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", children: [
    /* @__PURE__ */ e(r, { id: n, disabled: i, checked: a, onCheckedChange: s }),
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ e(c, { htmlFor: n, children: l }),
      o && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: o })
    ] })
  ] });
}
const fe = "cm:h-10 cm:w-full cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm";
function I({ id: n, value: l, onChange: a, options: s }) {
  return /* @__PURE__ */ e("select", { id: n, className: fe, value: l, onChange: (o) => a(o.target.value), children: s.map(([o, i]) => /* @__PURE__ */ e("option", { value: o, children: i }, o)) });
}
function P({ title: n, description: l, children: a, actions: s }) {
  return /* @__PURE__ */ u("section", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-0.5", children: [
        /* @__PURE__ */ e("h3", { className: "cm:text-sm cm:font-semibold", children: n }),
        l && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
      ] }),
      s
    ] }),
    a
  ] });
}
function be({ value: n, update: l, path: a }) {
  const { Button: s, Input: o } = A, i = n.bundle ?? { pricing: "fixed", value: 0, items: [] }, [r, c] = N.useState({}), [g, _] = N.useState(""), [C, f] = N.useState([]), x = i.items.map((p) => p.variant_id).filter((p) => !!p);
  N.useEffect(() => {
    const p = x.filter((b) => !(b in r));
    if (p.length === 0) return;
    const m = Object.fromEntries(p.map((b) => [b, null]));
    G(L(`commerce/api/variants?bundle_components=1&${p.map((b) => `ids[]=${b}`).join("&")}`)).then((b) => c((w) => ({ ...w, ...m, ...Object.fromEntries(b.data.map((d) => [d.id, d])) }))).catch(() => c((b) => ({ ...b, ...m })));
  }, [x.join(",")]), N.useEffect(() => {
    if (g.trim().length < 2) return f([]);
    const p = setTimeout(() => G(L(`commerce/api/variants?q=${encodeURIComponent(g)}`)).then((m) => f(m.data)).catch(() => {
    }), 250);
    return () => clearTimeout(p);
  }, [g]);
  const $ = (p) => l({ bundle: { ...i, ...p } }), h = i.items.reduce((p, m) => p + (r[m.variant_id ?? 0]?.price ?? 0) * m.quantity, 0), k = i.items.length > 0 && i.items.every((p) => r[p.variant_id ?? 0]?.available), S = i.pricing === "percent_off" ? Math.floor((h * i.value + 5e3) / 1e4) : i.pricing === "amount_off" ? i.value : 0, F = Math.max(0, h - S);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(P, { title: t("Products in the bundle"), description: t("Bundles take their stock from these products."), children: [
      i.items.map((p, m) => {
        const b = p.variant_id ? r[p.variant_id] : null;
        return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ u("div", { className: "cm:flex-1 cm:text-sm", children: [
            /* @__PURE__ */ e("span", { children: b?.label || (b === void 0 ? t("Loading product…") : t("Unavailable product")) }),
            b?.available === !1 && !p.choose && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-destructive", children: t("Replace this unavailable variant to sell the bundle.") }),
            /* @__PURE__ */ e("div", { className: "cm:mt-2", children: /* @__PURE__ */ e(
              U,
              {
                id: `${a}-bundle-choose-${m}`,
                label: t("Shopper picks the variant"),
                checked: !!p.choose,
                hint: t("They choose another variant of this product (a finish, a size); this one is picked when they don't."),
                onChange: (w) => $({ items: i.items.map((d, y) => y === m ? { ...d, choose: w } : d) })
              }
            ) })
          ] }),
          /* @__PURE__ */ u("div", { className: "cm:grid cm:w-24 cm:gap-1", children: [
            /* @__PURE__ */ e("label", { htmlFor: `${a}-bundle-qty-${m}`, className: "cm:text-xs cm:text-muted-foreground", children: t("Quantity") }),
            /* @__PURE__ */ e(j, { id: `${a}-bundle-qty-${m}`, min: 1, value: p.quantity, onChange: (w) => $({ items: i.items.map((d, y) => y === m ? { ...d, quantity: w ?? 1 } : d) }) })
          ] }),
          /* @__PURE__ */ e(s, { type: "button", variant: "ghost", size: "sm", onClick: () => $({ items: i.items.filter((w, d) => d !== m) }), children: t("Remove") })
        ] }, m);
      }),
      /* @__PURE__ */ u("div", { className: "cm:relative", children: [
        /* @__PURE__ */ e(o, { value: g, placeholder: t("Search products or SKUs to add…"), "aria-label": t("Add a product to the bundle"), onChange: (p) => _(p.target.value) }),
        C.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: C.map((p) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted",
            onClick: () => {
              c((m) => ({ ...m, [p.id]: p })), $({ items: [...i.items, { variant_id: p.id, quantity: 1 }] }), _("");
            },
            children: [
              /* @__PURE__ */ u("span", { children: [
                p.label,
                p.sku && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  p.sku
                ] })
              ] }),
              /* @__PURE__ */ e("span", { children: z(p.price) })
            ]
          }
        ) }, p.id)) })
      ] })
    ] }),
    /* @__PURE__ */ u(P, { title: t("Bundle price"), description: k ? t("The products cost :amount together.", { amount: z(h) }) : t("Add available products to see the combined price."), children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(v, { label: t("Price"), htmlFor: `${a}-bundle-pricing`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${a}-bundle-pricing`,
            value: i.pricing,
            onChange: (p) => $({ pricing: p, value: 0 }),
            options: [["fixed", t("Its own price (General tab)")], ["percent_off", t("Total minus a percentage")], ["amount_off", t("Total minus an amount")]]
          }
        ) }),
        i.pricing === "percent_off" && /* @__PURE__ */ e(v, { label: t("Percent off"), htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ e(j, { id: `${a}-bundle-value`, value: i.value / 100, onChange: (p) => $({ value: Math.round((p ?? 0) * 100) }) }) }),
        i.pricing === "amount_off" && /* @__PURE__ */ e(v, { label: t("Amount off"), htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ e(R, { id: `${a}-bundle-value`, value: i.value, nullable: !1, onChange: (p) => $({ value: p ?? 0 }) }) })
      ] }),
      k && i.pricing !== "fixed" && /* @__PURE__ */ u("p", { className: "cm:text-sm", "data-bundle-result": !0, children: [
        t("Shoppers pay"),
        " ",
        /* @__PURE__ */ e("strong", { children: z(F) }),
        h - F > 0 && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
          " ",
          t("(they save :amount)", { amount: z(h - F) })
        ] }),
        "."
      ] })
    ] })
  ] });
}
function ve() {
  return decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? "");
}
function ye({ value: n, update: l, path: a }) {
  const { Button: s } = A, [o, i] = N.useState(!1), r = N.useRef(null), c = n.delivery ?? { modes: ["link", "account"], download_limit: null, expiry_days: null }, g = (f) => l({ delivery: { ...c, ...f } }), _ = (f, x) => l({ downloads: n.downloads.map(($, h) => h === f ? { ...$, ...x } : $) }), C = async (f) => {
    if (f?.length) {
      i(!0);
      try {
        const x = [];
        for (const $ of Array.from(f)) {
          const h = new FormData();
          h.append("file", $);
          const k = await fetch(L("commerce/api/downloads"), { method: "POST", body: h, headers: { "X-XSRF-TOKEN": ve(), Accept: "application/json" }, credentials: "same-origin" }), S = await k.json();
          if (!k.ok) throw new Error(S.message ?? t("Upload failed"));
          x.push({ id: M(), type: "file", file_id: S.data.id, url: null, name: $.name.replace(/\.[^.]+$/, ""), file: S.data });
        }
        l({ downloads: [...n.downloads, ...x] });
      } catch (x) {
        se.error(x instanceof Error ? x.message : t("Upload failed"));
      } finally {
        i(!1), r.current && (r.current.value = "");
      }
    }
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(
      P,
      {
        title: t("Files and links"),
        description: t("Files are stored privately and only served to customers who bought them."),
        actions: /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
          /* @__PURE__ */ e(s, { type: "button", variant: "outline", size: "sm", disabled: o, onClick: () => r.current?.click(), children: o ? t("Uploading…") : t("Upload file") }),
          /* @__PURE__ */ e(s, { type: "button", variant: "outline", size: "sm", onClick: () => l({ downloads: [...n.downloads, { id: M(), type: "url", file_id: null, url: null, name: "" }] }), children: t("Add link") }),
          /* @__PURE__ */ e("input", { ref: r, type: "file", multiple: !0, hidden: !0, onChange: (f) => C(f.target.files) })
        ] }),
        children: [
          n.downloads.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No files yet.") }),
          n.downloads.map((f, x) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(v, { label: t("Name"), htmlFor: `${a}-dl-${x}`, children: /* @__PURE__ */ e(K, { id: `${a}-dl-${x}`, value: f.name, onChange: ($) => _(x, { name: $ ?? "" }) }) }),
            f.type === "url" ? /* @__PURE__ */ e(v, { label: t("Link"), htmlFor: `${a}-dl-${x}-url`, children: /* @__PURE__ */ e(K, { id: `${a}-dl-${x}-url`, value: f.url, placeholder: "https://", onChange: ($) => _(x, { url: $ }) }) }) : /* @__PURE__ */ e(v, { label: t("File"), children: /* @__PURE__ */ e("p", { className: "cm:truncate cm:text-sm cm:text-muted-foreground", children: f.file?.filename ?? t("File #:id", { id: f.file_id }) }) }),
            /* @__PURE__ */ e(s, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ downloads: n.downloads.filter(($, h) => h !== x) }), children: t("Remove") })
          ] }, f.id ?? x))
        ]
      }
    ),
    /* @__PURE__ */ u(P, { title: t("Delivery"), children: [
      /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [["attachment", t("Attach files to the email")], ["link", t("Download links in the email")], ["account", t("Library in My Account")]].map(([f, x]) => /* @__PURE__ */ e(
        U,
        {
          id: `${a}-mode-${f}`,
          label: x,
          checked: c.modes.includes(f),
          onChange: ($) => g({ modes: $ ? [...c.modes, f] : c.modes.filter((h) => h !== f) })
        },
        f
      )) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(v, { label: t("Downloads per file"), htmlFor: `${a}-limit`, hint: t("Empty: unlimited."), children: /* @__PURE__ */ e(j, { id: `${a}-limit`, min: 1, value: c.download_limit, onChange: (f) => g({ download_limit: f }) }) }),
        /* @__PURE__ */ e(v, { label: t("Links expire after (days)"), htmlFor: `${a}-expiry`, hint: t("Empty: never."), children: /* @__PURE__ */ e(j, { id: `${a}-expiry`, min: 1, value: c.expiry_days, onChange: (f) => g({ expiry_days: f }) }) })
      ] })
    ] })
  ] });
}
function ne({ id: n, value: l, onChange: a, entryId: s }) {
  const [o, i] = N.useState(null);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ e(K, { id: n, value: l, onChange: (c) => {
      i(null), a(c);
    }, onBlur: () => {
      if (!l) return i(null);
      const c = new URLSearchParams({ sku: l, entry: String(s ?? 0) });
      G(L(`commerce/api/sku-check?${c}`)).then((g) => i(g.available ? null : g.product ?? t("another product"))).catch(() => i(null));
    } }),
    o && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-destructive", children: t("Already used by :product.", { product: o }) })
  ] });
}
const ee = [
  ["cart", t("Add to cart")],
  ["inquiry", t("Inquiry form")],
  ["whatsapp", t("Ask on WhatsApp")],
  ["external", t("Links to other shops")],
  ["none", t("No button")]
];
function ke({ value: n, update: l, updateVariant: a, config: s, purchaseDefault: o, entryId: i, path: r }) {
  const { Button: c } = A, g = [["simple", t("Simple product")]];
  (s.features.variants || n.type === "variable") && g.push(["variable", t("Variable product (sizes, colors…)")]), (s.features.bundles || n.type === "bundle") && g.push(["bundle", t("Bundle of other products")]);
  const _ = n.variants[0], f = n.external_links.some((m) => m.url) ? o?.with_links : o?.without_links, x = ee.find(([m]) => m === f?.type)?.[1], $ = { product: t("Product settings"), store: t("Store settings"), category: t("Category settings"), brand: t("Brand settings") }, h = $[f?.source ?? "store"] ?? $.store, k = f?.source_name ? t(":settings (:name)", { settings: h, name: f.source_name }) : h, S = x ? t("Default · :value", { value: x }) : t("Default · Inherit settings"), F = n.purchase_mode === "default" ? x ? t("Inherited from :source.", { source: k }) : t("Uses the closest saved setting in brand, category, or store.") : t("This product overrides the inherited setting."), p = n.purchase_mode === "external" || n.purchase_mode === "default" && o?.with_links.type === "external";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(O, { cols: 2, children: [
      /* @__PURE__ */ e(v, { label: t("Product type"), htmlFor: `${r}-type`, children: /* @__PURE__ */ e(I, { id: `${r}-type`, value: n.type, options: g, onChange: (m) => l({ type: m }) }) }),
      /* @__PURE__ */ e(v, { label: t("Storefront button"), htmlFor: `${r}-mode`, hint: F, children: /* @__PURE__ */ e(I, { id: `${r}-mode`, value: n.purchase_mode, options: [["default", S], ...ee], onChange: (m) => l({ purchase_mode: m }) }) })
    ] }),
    n.type !== "variable" && _ && /* @__PURE__ */ e(P, { title: t("Pricing and SKU"), children: /* @__PURE__ */ u(O, { cols: 4, children: [
      /* @__PURE__ */ e(v, { label: t("Price"), htmlFor: `${r}-price`, hint: t("Empty: price on request. Customers ask for a quote and you price it."), children: /* @__PURE__ */ e(R, { id: `${r}-price`, value: _.price, placeholder: t("On request"), onChange: (m) => a(0, { price: m }) }) }),
      /* @__PURE__ */ e(v, { label: t("Compare-at price"), htmlFor: `${r}-compare`, hint: t("Shown struck through when higher."), children: /* @__PURE__ */ e(R, { id: `${r}-compare`, value: _.compare_at_price, onChange: (m) => a(0, { compare_at_price: m }) }) }),
      /* @__PURE__ */ e(v, { label: t("Cost"), htmlFor: `${r}-cost`, hint: t("For profit reports; never shown."), children: /* @__PURE__ */ e(R, { id: `${r}-cost`, value: _.cost, onChange: (m) => a(0, { cost: m }) }) }),
      /* @__PURE__ */ e(v, { label: t("SKU"), htmlFor: `${r}-sku`, children: /* @__PURE__ */ e(ne, { id: `${r}-sku`, value: _.sku, entryId: i, onChange: (m) => a(0, { sku: m }) }) })
    ] }) }),
    (p || n.external_links.length > 0) && /* @__PURE__ */ e(
      P,
      {
        title: t("Links to other shops"),
        description: t("Buttons such as 'Buy on Tokopedia'."),
        actions: n.external_links.length < 10 && /* @__PURE__ */ e(c, { type: "button", variant: "outline", size: "sm", onClick: () => l({ external_links: [...n.external_links, { preset: "tokopedia", label: null, url: null }] }), children: t("Add link") }),
        children: n.external_links.map((m, b) => {
          const w = (d) => l({ external_links: n.external_links.map((y, q) => q === b ? { ...y, ...d } : y) });
          return /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[10rem_1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(v, { label: t("Shop"), htmlFor: `${r}-link-${b}-preset`, children: /* @__PURE__ */ e(
              I,
              {
                id: `${r}-link-${b}-preset`,
                value: m.preset ?? "",
                onChange: (d) => w({ preset: d || null }),
                options: [...Object.entries(s.link_presets), ["", t("Other…")]]
              }
            ) }),
            /* @__PURE__ */ e(v, { label: t("Button label"), htmlFor: `${r}-link-${b}-label`, children: /* @__PURE__ */ e(K, { id: `${r}-link-${b}-label`, value: m.label, placeholder: m.preset ? t("Buy on :shop", { shop: s.link_presets[m.preset] }) : "", onChange: (d) => w({ label: d }) }) }),
            /* @__PURE__ */ e(v, { label: t("Link"), htmlFor: `${r}-link-${b}-url`, children: /* @__PURE__ */ e(K, { id: `${r}-link-${b}-url`, value: m.url, placeholder: "https://", onChange: (d) => w({ url: d }) }) }),
            /* @__PURE__ */ e(c, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ external_links: n.external_links.filter((d, y) => y !== b) }), children: t("Remove") })
          ] }, b);
        })
      }
    ),
    /* @__PURE__ */ e(P, { title: t("Fulfillment"), children: /* @__PURE__ */ u(O, { cols: 2, children: [
      (s.features.digital || n.downloadable) && /* @__PURE__ */ e(U, { id: `${r}-downloadable`, label: t("Downloadable"), checked: n.downloadable, onChange: (m) => l({ downloadable: m }), hint: t("Deliver files or links after payment.") }),
      (s.features.loyalty || n.gift_card) && /* @__PURE__ */ e(
        U,
        {
          id: `${r}-gift-card`,
          label: t("Gift card"),
          checked: n.gift_card,
          onChange: (m) => l({ gift_card: m }),
          hint: t("Paying for it emails a code per unit, worth its price. Customers redeem it for loyalty points in My Account.")
        }
      ),
      /* @__PURE__ */ e(
        U,
        {
          id: `${r}-shipping`,
          label: t("Needs shipping"),
          checked: n.requires_shipping,
          disabled: n.downloadable || n.gift_card,
          onChange: (m) => l({ requires_shipping: m }),
          hint: n.downloadable ? t("Downloads are delivered digitally.") : n.gift_card ? t("Gift cards are sent by email.") : t("Turn off for services or other items without delivery.")
        }
      )
    ] }) }),
    /* @__PURE__ */ e(P, { title: t("Catalog and tax"), children: /* @__PURE__ */ u(O, { cols: 2, children: [
      s.features.taxes && /* @__PURE__ */ e(v, { label: t("Tax class"), htmlFor: `${r}-tax`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${r}-tax`,
          value: n.tax_class ?? "",
          onChange: (m) => l({ tax_class: m || null }),
          options: [["", t("Standard")], ...s.tax_classes.filter((m) => m !== "standard").map((m) => [m, oe(m)])]
        }
      ) }),
      /* @__PURE__ */ e(U, { id: `${r}-featured`, label: t("Featured"), checked: n.featured, onChange: (m) => l({ featured: m }), hint: t("Shown first when sorting by featured.") })
    ] }) })
  ] });
}
function le({ variantKey: n, tab: l, sku: a }) {
  const s = l.live?.variants[n], o = l.live?.stock_adjustment?.reasons, [i, r] = N.useState(!1), { Button: c } = A;
  return !s || s.stock_quantity === null ? null : /* @__PURE__ */ u(v, { label: t("In stock"), children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-h-10 cm:flex-wrap cm:items-center cm:gap-x-3 cm:gap-y-1", children: [
      /* @__PURE__ */ e("strong", { className: "cm:text-lg cm:tabular-nums", "aria-live": "polite", children: s.stock_quantity }),
      o && /* @__PURE__ */ e(c, { type: "button", size: "sm", variant: "outline", onClick: () => r(!0), children: t("Adjust stock") })
    ] }),
    i && o && /* @__PURE__ */ e(
      _e,
      {
        id: s.id,
        stock: s.stock_quantity,
        sku: a,
        reasons: o,
        onClose: () => r(!1),
        onAdjusted: (g) => l.updateLiveStock(n, s.id, g)
      },
      s.id
    )
  ] });
}
function _e({ id: n, stock: l, sku: a, reasons: s, onClose: o, onAdjusted: i }) {
  const { Button: r, Dialog: c, DialogContent: g, DialogDescription: _, DialogFooter: C, DialogHeader: f, DialogTitle: x, Input: $ } = A, [h, k] = N.useState("add"), [S, F] = N.useState(""), [p, m] = N.useState(s[0]), [b, w] = N.useState(null), [d, y] = N.useState(""), [q, B] = N.useState(!1), T = N.useId();
  async function ie(D) {
    if (D.preventDefault(), D.stopPropagation(), !(q || d || S === "")) {
      B(!0), y("");
      try {
        const ae = await G(L(`commerce/inventory/${n}/adjust`), {
          method: "POST",
          signal: AbortSignal.timeout(15e3),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: h, quantity: Number(S), reason: p, note: b })
        });
        i(ae.stock_quantity), o();
      } catch {
        y(t("The adjustment could not be confirmed. Check the current stock in Inventory before retrying."));
      } finally {
        B(!1);
      }
    }
  }
  return /* @__PURE__ */ e(c, { open: !0, onOpenChange: (D) => {
    !D && !q && o();
  }, children: /* @__PURE__ */ u(g, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ u(f, { children: [
      /* @__PURE__ */ e(x, { children: t("Adjust stock") }),
      /* @__PURE__ */ u(_, { children: [
        a ? `${a} · ` : "",
        t("Current stock: :stock. This saves immediately and records a stock movement.", { stock: l })
      ] })
    ] }),
    /* @__PURE__ */ u("form", { id: T, className: "cm:grid cm:gap-4", onSubmit: ie, children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:items-start cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(v, { label: t("Adjustment"), htmlFor: `${T}-mode`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${T}-mode`,
            value: h,
            onChange: (D) => {
              k(D), F("");
            },
            options: [["add", t("Add or remove units")], ["set", t("Set total stock")]]
          }
        ) }),
        /* @__PURE__ */ e(v, { label: h === "set" ? t("New stock total") : t("Units (+/−)"), htmlFor: `${T}-quantity`, children: /* @__PURE__ */ e(
          $,
          {
            id: `${T}-quantity`,
            type: "number",
            inputMode: "numeric",
            required: !0,
            min: h === "set" ? 0 : -1e6,
            max: 1e6,
            step: 1,
            value: S,
            onChange: (D) => F(D.target.value)
          }
        ) }),
        /* @__PURE__ */ e(v, { label: t("Reason"), htmlFor: `${T}-reason`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${T}-reason`,
            value: p,
            onChange: m,
            options: s.map((D) => [D, D[0].toUpperCase() + D.slice(1)])
          }
        ) }),
        /* @__PURE__ */ e(v, { label: t("Note (optional)"), htmlFor: `${T}-note`, children: /* @__PURE__ */ e($, { id: `${T}-note`, value: b ?? "", maxLength: 255, onChange: (D) => w(D.target.value || null) }) })
      ] }),
      d && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: d })
    ] }),
    /* @__PURE__ */ u(C, { children: [
      /* @__PURE__ */ e(r, { type: "button", variant: "ghost", disabled: q, onClick: o, children: t("Cancel") }),
      /* @__PURE__ */ e(r, { type: "submit", form: T, disabled: q || S === "" || !!d, children: q ? t("Saving…") : t("Save adjustment") })
    ] })
  ] }) });
}
function $e(n) {
  const { value: l, updateVariant: a, live: s, path: o } = n, i = l.variants[0];
  if (!i) return null;
  const r = s?.variants[i.id];
  return /* @__PURE__ */ u(P, { title: t("Stock"), children: [
    /* @__PURE__ */ e(
      U,
      {
        id: `${o}-track`,
        label: t("Track stock"),
        checked: i.track_stock,
        onChange: (c) => a(0, { track_stock: c }),
        hint: t("Reduce stock when an order is placed and restore it when the order is cancelled.")
      }
    ),
    i.track_stock ? /* @__PURE__ */ u(O, { cols: 3, children: [
      r?.track_stock && r.stock_quantity !== null ? /* @__PURE__ */ e(le, { variantKey: i.id, tab: n, sku: i.sku }) : /* @__PURE__ */ e(v, { label: t("Starting stock"), htmlFor: `${o}-initial`, hint: t("Set once, when the product is published."), children: /* @__PURE__ */ e(j, { id: `${o}-initial`, value: i.initial_stock, onChange: (c) => a(0, { initial_stock: c }) }) }),
      /* @__PURE__ */ e(v, { label: t("When sold out"), htmlFor: `${o}-backorders`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${o}-backorders`,
          value: i.backorders,
          onChange: (c) => a(0, { backorders: c }),
          options: [["no", t("Stop selling")], ["allow", t("Keep selling (backorder)")], ["notify", t("Keep selling, tell customers")]]
        }
      ) }),
      /* @__PURE__ */ e(v, { label: t("Low stock at"), htmlFor: `${o}-low`, hint: t("Empty: the store's setting."), children: /* @__PURE__ */ e(j, { id: `${o}-low`, value: i.low_stock_threshold, onChange: (c) => a(0, { low_stock_threshold: c }) }) })
    ] }) : /* @__PURE__ */ e(v, { label: t("Stock status"), htmlFor: `${o}-status`, children: /* @__PURE__ */ e(
      I,
      {
        id: `${o}-status`,
        value: i.stock_status,
        onChange: (c) => a(0, { stock_status: c }),
        options: [["in_stock", t("In stock")], ["out_of_stock", t("Out of stock")], ["backorder", t("On backorder")]]
      }
    ) })
  ] });
}
function xe({ value: n, update: l, path: a, config: s }) {
  const { Button: o } = A, i = Object.fromEntries((s.attribute_taxonomies ?? []).flatMap((c) => c.terms.map((g) => [g.id, g.title]))), r = (c, g) => l({ tiers: n.tiers.map((_, C) => C === c ? { ..._, ...g } : _) });
  return /* @__PURE__ */ u(
    P,
    {
      title: t("Bulk prices"),
      description: t("Lower unit prices for larger quantities. The best matching tier applies."),
      actions: n.tiers.length < 20 && /* @__PURE__ */ e(
        o,
        {
          type: "button",
          variant: "outline",
          size: "sm",
          onClick: () => l({ tiers: [...n.tiers, { min_qty: (n.tiers.at(-1)?.min_qty ?? 1) + 9, type: "percent_off", value: 500, variant: null }] }),
          children: t("Add tier")
        }
      ),
      children: [
        n.tiers.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No bulk prices.") }),
        n.tiers.map((c, g) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[8rem_12rem_1fr_1fr_auto]", children: [
          /* @__PURE__ */ e(v, { label: t("From (units)"), htmlFor: `${a}-tier-${g}-min`, children: /* @__PURE__ */ e(j, { id: `${a}-tier-${g}-min`, min: 2, value: c.min_qty, onChange: (_) => r(g, { min_qty: _ ?? 2 }) }) }),
          /* @__PURE__ */ e(v, { label: t("Price"), htmlFor: `${a}-tier-${g}-type`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${a}-tier-${g}-type`,
              value: c.type,
              onChange: (_) => r(g, { type: _, value: 0 }),
              options: [["percent_off", t("Percent off")], ["amount_off", t("Amount off per unit")], ["fixed_price", t("Fixed unit price")]]
            }
          ) }),
          /* @__PURE__ */ e(v, { label: c.type === "percent_off" ? t("Percent") : t("Amount"), htmlFor: `${a}-tier-${g}-value`, children: c.type === "percent_off" ? /* @__PURE__ */ e(j, { id: `${a}-tier-${g}-value`, value: c.value / 100, onChange: (_) => r(g, { value: Math.round((_ ?? 0) * 100) }) }) : /* @__PURE__ */ e(R, { id: `${a}-tier-${g}-value`, value: c.value, nullable: !1, onChange: (_) => r(g, { value: _ ?? 0 }) }) }),
          /* @__PURE__ */ e(v, { label: t("For"), htmlFor: `${a}-tier-${g}-variant`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${a}-tier-${g}-variant`,
              value: c.variant ?? "",
              onChange: (_) => r(g, { variant: _ || null }),
              options: [["", t("All variants")], ...n.type === "variable" ? n.variants.map((_) => [_.id, te(n.options, _, i)]) : []]
            }
          ) }),
          /* @__PURE__ */ e(o, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ tiers: n.tiers.filter((_, C) => C !== g) }), children: t("Remove") })
        ] }, g))
      ]
    }
  );
}
function we({ value: n, update: l, updateVariant: a, path: s }) {
  const o = n.variants[0];
  if (!o) return null;
  const i = (r) => n.type === "variable" ? l({ variants: n.variants.map((c) => ({ ...c, ...r })) }) : a(0, r);
  return /* @__PURE__ */ e(P, { title: t("Package"), description: n.type === "variable" ? t("Applies to every variant; a variant can have its own weight under More.") : t("Used for shipping rates."), children: /* @__PURE__ */ u(O, { cols: 4, children: [
    /* @__PURE__ */ e(v, { label: t("Weight (:unit)", { unit: Q() }), htmlFor: `${s}-weight`, children: /* @__PURE__ */ e(W, { id: `${s}-weight`, unit: Q(), value: o.weight, onChange: (r) => i({ weight: r }) }) }),
    /* @__PURE__ */ e(v, { label: t("Length (:unit)", { unit: E() }), htmlFor: `${s}-length`, children: /* @__PURE__ */ e(W, { id: `${s}-length`, unit: E(), value: o.length, onChange: (r) => i({ length: r }) }) }),
    /* @__PURE__ */ e(v, { label: t("Width (:unit)", { unit: E() }), htmlFor: `${s}-width`, children: /* @__PURE__ */ e(W, { id: `${s}-width`, unit: E(), value: o.width, onChange: (r) => i({ width: r }) }) }),
    /* @__PURE__ */ e(v, { label: t("Height (:unit)", { unit: E() }), htmlFor: `${s}-height`, children: /* @__PURE__ */ e(W, { id: `${s}-height`, unit: E(), value: o.height, onChange: (r) => i({ height: r }) }) })
  ] }) });
}
const V = {
  options: {},
  sku: null,
  barcode: null,
  price: 0,
  compare_at_price: null,
  cost: null,
  weight: null,
  length: null,
  width: null,
  height: null,
  image: null,
  requires_shipping: null,
  downloadable: null,
  track_stock: !1,
  initial_stock: null,
  backorders: "no",
  low_stock_threshold: null,
  stock_status: "in_stock",
  min_qty: 1,
  max_qty: null,
  qty_step: 1,
  active: !0,
  downloads: []
}, H = (n) => n.flatMap((l) => l.price === null ? [] : [l.price]);
function Ce({ option: n, onChange: l, onRemove: a, config: s, path: o }) {
  const { Button: i, Input: r, Badge: c } = A, [g, _] = N.useState(""), C = () => {
    const h = g.split(",").map((k) => k.trim()).filter(Boolean).filter((k) => !n.values.some((S) => (S.label ?? "").toLowerCase() === k.toLowerCase()));
    h.length && l({ ...n, values: [...n.values, ...h.map((k) => ({ id: M(), label: k }))] }), _("");
  }, f = s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.title.slice(0, 60), x = (h) => {
    const k = s.attribute_taxonomies.find((F) => F.handle === h)?.title.slice(0, 60), S = n.name.trim() === "" || n.name === f;
    l({ ...n, name: S ? k ?? "" : n.name, taxonomy: h || null, values: [] });
  }, $ = n.values.map((h) => h.term_id).filter((h) => !!h);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]", children: [
      s.attribute_taxonomies.length > 0 && /* @__PURE__ */ e(v, { label: t("Values from"), htmlFor: `${o}-source`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${o}-source`,
          value: n.taxonomy ?? "",
          onChange: x,
          options: [["", t("Custom values")], ...s.attribute_taxonomies.map((h) => [h.handle, h.title])]
        }
      ) }),
      /* @__PURE__ */ e(v, { label: t("Option name"), htmlFor: `${o}-name`, children: /* @__PURE__ */ e(
        r,
        {
          id: `${o}-name`,
          value: n.name,
          placeholder: f ?? "e.g. Size",
          onChange: (h) => l({ ...n, name: h.target.value })
        }
      ) }),
      /* @__PURE__ */ e(i, { type: "button", variant: "ghost", size: "sm", onClick: a, children: t("Remove option") })
    ] }),
    n.taxonomy ? /* @__PURE__ */ e(
      de,
      {
        fields: [{ handle: "terms", type: "terms", label: t("Values"), config: {
          multiple: !0,
          options: (s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.terms ?? []).map((h) => ({ value: String(h.id), label: h.title }))
        } }],
        values: { terms: $ },
        pathPrefix: `${o}-terms`,
        onChange: (h) => {
          const k = h.terms ?? [], S = n.values.filter((p) => p.term_id && k.includes(p.term_id)), F = k.filter((p) => !S.some((m) => m.term_id === p)).map((p) => ({ id: M(), term_id: p }));
          l({ ...n, values: [...S, ...F] });
        }
      }
    ) : /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
      /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: n.values.map((h) => /* @__PURE__ */ u(c, { variant: "secondary", className: "cm:gap-1", children: [
        h.label,
        /* @__PURE__ */ e("button", { type: "button", "aria-label": t("Remove :name", { name: h.label }), onClick: () => l({ ...n, values: n.values.filter((k) => k.id !== h.id) }), children: "×" })
      ] }, h.id)) }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ e(
          r,
          {
            value: g,
            placeholder: "S, M, L",
            "aria-label": t("Add values to :option", { option: n.name || t("option") }),
            onChange: (h) => _(h.target.value),
            onKeyDown: (h) => {
              h.key === "Enter" && (h.preventDefault(), C());
            }
          }
        ),
        /* @__PURE__ */ e(i, { type: "button", variant: "outline", onClick: C, children: t("Add") })
      ] })
    ] })
  ] });
}
function Ne({ variant: n, index: l, updateVariant: a, tab: s }) {
  const { MediaPickerInput: o } = A, i = `${s.path}-v${l}`, r = s.live?.variants[n.id];
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4", children: [
    /* @__PURE__ */ u(O, { cols: 4, children: [
      /* @__PURE__ */ e(v, { label: t("Cost"), htmlFor: `${i}-cost`, children: /* @__PURE__ */ e(R, { id: `${i}-cost`, value: n.cost, onChange: (c) => a(l, { cost: c }) }) }),
      /* @__PURE__ */ e(v, { label: t("Barcode"), htmlFor: `${i}-barcode`, children: /* @__PURE__ */ e(K, { id: `${i}-barcode`, value: n.barcode, onChange: (c) => a(l, { barcode: c }) }) }),
      /* @__PURE__ */ e(v, { label: t("Weight (:unit)", { unit: Q() }), htmlFor: `${i}-weight`, children: /* @__PURE__ */ e(W, { id: `${i}-weight`, unit: Q(), value: n.weight, onChange: (c) => a(l, { weight: c }), placeholder: t("Product's") }) }),
      /* @__PURE__ */ e(v, { label: t("Min / max / step"), htmlFor: `${i}-min`, children: /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-3 cm:gap-1", children: [
        /* @__PURE__ */ e(j, { id: `${i}-min`, min: 1, value: n.min_qty, onChange: (c) => a(l, { min_qty: c ?? 1 }) }),
        /* @__PURE__ */ e(j, { min: 1, value: n.max_qty, onChange: (c) => a(l, { max_qty: c }), placeholder: "–" }),
        /* @__PURE__ */ e(j, { min: 1, value: n.qty_step, onChange: (c) => a(l, { qty_step: c ?? 1 }) })
      ] }) })
    ] }),
    s.config.features.inventory && /* @__PURE__ */ u(O, { cols: 4, children: [
      /* @__PURE__ */ e(U, { id: `${i}-track`, label: t("Track stock"), checked: n.track_stock, onChange: (c) => a(l, { track_stock: c }) }),
      n.track_stock && (r?.track_stock && r.stock_quantity !== null ? /* @__PURE__ */ e(le, { variantKey: n.id, tab: s, sku: n.sku }) : /* @__PURE__ */ e(v, { label: t("Starting stock"), htmlFor: `${i}-initial`, children: /* @__PURE__ */ e(j, { id: `${i}-initial`, value: n.initial_stock, onChange: (c) => a(l, { initial_stock: c }) }) })),
      n.track_stock ? /* @__PURE__ */ e(v, { label: t("When sold out"), htmlFor: `${i}-backorders`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${i}-backorders`,
          value: n.backorders,
          onChange: (c) => a(l, { backorders: c }),
          options: [["no", t("Stop selling")], ["allow", t("Keep selling (backorder)")], ["notify", t("Keep selling, tell customers")]]
        }
      ) }) : /* @__PURE__ */ e(v, { label: t("Stock status"), htmlFor: `${i}-status`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${i}-status`,
          value: n.stock_status,
          onChange: (c) => a(l, { stock_status: c }),
          options: [["in_stock", t("In stock")], ["out_of_stock", t("Out of stock")], ["backorder", t("On backorder")]]
        }
      ) })
    ] }),
    /* @__PURE__ */ e(v, { label: t("Image"), htmlFor: `${i}-image`, children: /* @__PURE__ */ e(o, { id: `${i}-image`, value: n.image, types: ["image"], onChange: (c) => a(l, { image: c }) }) })
  ] });
}
function Se(n) {
  const { value: l, update: a, updateVariant: s, config: o, entryId: i, live: r } = n, { Button: c, Table: g, TableBody: _, TableCell: C, TableHead: f, TableHeader: x, TableRow: $, Switch: h } = A, [k, S] = N.useState(null), F = Object.fromEntries(n.config.attribute_taxonomies.flatMap((b) => b.terms.map((w) => [w.id, w.title]))), p = l.variants[0] ?? { ...V, id: M() }, m = (b = l.options) => a({ options: b, variants: ge(b, l.variants, { ...p, initial_stock: null, image: null }, o.max_variants) });
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ e(
      P,
      {
        title: t("Options"),
        description: t("Up to :max options, such as size and color. Variants are made for every combination.", { max: o.max_options }),
        actions: l.options.length < o.max_options && /* @__PURE__ */ e(c, { type: "button", variant: "outline", size: "sm", onClick: () => a({ options: [...l.options, { id: M(), name: "", taxonomy: null, values: [] }] }), children: t("Add option") }),
        children: l.options.map((b, w) => /* @__PURE__ */ e(
          Ce,
          {
            option: b,
            config: o,
            path: `${n.path}-o${w}`,
            onChange: (d) => m(l.options.map((y, q) => q === w ? d : y)),
            onRemove: () => m(l.options.filter((d, y) => y !== w))
          },
          b.id
        ))
      }
    ),
    /* @__PURE__ */ u(
      P,
      {
        title: t("Variants (:count)", { count: l.variants.length }),
        description: t("Each has its own SKU, price and stock. Switch one off to stop selling it without losing it."),
        actions: /* @__PURE__ */ e(c, { type: "button", variant: "outline", size: "sm", onClick: () => m(), children: t("Regenerate") }),
        children: [
          l.options.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("Add an option with values to create variants.") }) : /* @__PURE__ */ e("div", { className: "cm:overflow-x-auto cm:rounded-md cm:border", children: /* @__PURE__ */ u(g, { children: [
            /* @__PURE__ */ e(x, { children: /* @__PURE__ */ u($, { children: [
              /* @__PURE__ */ e(f, { children: t("Variant") }),
              /* @__PURE__ */ e(f, { children: t("SKU") }),
              /* @__PURE__ */ e(f, { children: t("Price") }),
              /* @__PURE__ */ e(f, { children: t("Compare-at") }),
              o.features.inventory && /* @__PURE__ */ e(f, { children: t("Stock") }),
              /* @__PURE__ */ e(f, { children: t("On sale") }),
              /* @__PURE__ */ e(f, {})
            ] }) }),
            /* @__PURE__ */ e(_, { children: l.variants.map((b, w) => {
              const d = r?.variants[b.id];
              return /* @__PURE__ */ u(N.Fragment, { children: [
                /* @__PURE__ */ u($, { className: b.active ? "" : "cm:opacity-60", children: [
                  /* @__PURE__ */ e(C, { className: "cm:font-medium cm:whitespace-nowrap", children: te(l.options, b, F) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-36", children: /* @__PURE__ */ e(ne, { value: b.sku, entryId: i, onChange: (y) => s(w, { sku: y }) }) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-32", children: /* @__PURE__ */ e(R, { value: b.price, placeholder: t("On request"), onChange: (y) => s(w, { price: y }) }) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-32", children: /* @__PURE__ */ e(R, { value: b.compare_at_price, onChange: (y) => s(w, { compare_at_price: y }) }) }),
                  o.features.inventory && /* @__PURE__ */ e(C, { className: "cm:whitespace-nowrap cm:text-sm", children: b.track_stock ? d?.stock_quantity ?? b.initial_stock ?? 0 : /* @__PURE__ */ e(ce, { children: b.stock_status.replace("_", " ") }) }),
                  /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(h, { checked: b.active, "aria-label": t("Sell this variant"), onCheckedChange: (y) => s(w, { active: y }) }) }),
                  /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(c, { type: "button", variant: "ghost", size: "sm", "aria-expanded": k === b.id, onClick: () => S(k === b.id ? null : b.id), children: k === b.id ? t("Close") : t("More") }) })
                ] }),
                k === b.id && /* @__PURE__ */ e($, { children: /* @__PURE__ */ e(C, { colSpan: 7, className: "cm:p-0", children: /* @__PURE__ */ e(Ne, { variant: b, index: w, updateVariant: s, tab: n }) }) })
              ] }, b.id);
            }) })
          ] }) }),
          H(l.variants).length > 0 && /* @__PURE__ */ u("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            t("Prices from :min to :max.", { min: z(Math.min(...H(l.variants))), max: z(Math.max(...H(l.variants))) }),
            H(l.variants).length < l.variants.length && " " + t("Variants without a price are on request.")
          ] })
        ]
      }
    )
  ] });
}
function Fe(n) {
  const l = n ?? {}, a = (l.variants?.length ? l.variants : [{ ...V, id: M() }]).map((s) => ({ ...V, ...s, id: s.id ?? M() }));
  return {
    type: l.type ?? "simple",
    purchase_mode: l.purchase_mode ?? "default",
    external_links: l.external_links ?? [],
    requires_shipping: !l.downloadable && !l.gift_card && (l.requires_shipping ?? !0),
    downloadable: l.downloadable ?? !1,
    gift_card: l.gift_card ?? !1,
    featured: l.featured ?? !1,
    tax_class: l.tax_class ?? null,
    options: l.options ?? [],
    variants: a,
    bundle: l.bundle ?? null,
    downloads: l.downloads ?? [],
    delivery: l.delivery ?? null,
    tiers: l.tiers ?? []
  };
}
function Te({ field: n, value: l, onChange: a, errors: s, id: o = "data-product" }) {
  me();
  const i = n.config ?? {}, r = Fe(l), { props: c } = ue.usePage(), g = c.entry?.id ?? null, [_, C] = N.useState(), [f, x] = N.useState(null);
  N.useEffect(() => {
    if (!g) return;
    const d = new AbortController();
    return G(L(`commerce/api/products/${g}`), { signal: d.signal }).then((y) => {
      d.signal.aborted || (x(y.data), C(y.purchase_default));
    }).catch(() => {
    }), () => d.abort();
  }, [g, c.entry]);
  const $ = (d) => {
    const y = { ...r, ...d };
    y.downloadable && (y.requires_shipping = !1), d.type && d.type !== "variable" && (y.options = [], y.variants = [{ ...y.variants[0], options: {} }]), d.type === "bundle" && !y.bundle && (y.bundle = { pricing: "fixed", value: 0, items: [] }), a(y);
  }, h = (d, y) => $({ variants: r.variants.map((q, B) => B === d ? { ...q, ...y } : q) }), k = [{ key: "general", label: t("General"), render: (d) => /* @__PURE__ */ e(ke, { ...d }) }];
  r.type === "variable" && k.push({ key: "variants", label: t("Variants"), render: (d) => /* @__PURE__ */ e(Se, { ...d }) }), r.type === "bundle" && k.push({ key: "bundle", label: t("Bundle"), render: (d) => /* @__PURE__ */ e(be, { ...d }) }), r.type !== "variable" && (i.features?.inventory ?? !0) && k.push({ key: "inventory", label: t("Inventory"), render: (d) => /* @__PURE__ */ e($e, { ...d }) }), r.requires_shipping && k.push({ key: "shipping", label: t("Shipping"), render: (d) => /* @__PURE__ */ e(we, { ...d }) }), (i.features?.pricing_rules !== !1 || r.tiers.length > 0) && k.push({ key: "pricing", label: t("Bulk pricing"), render: (d) => /* @__PURE__ */ e(xe, { ...d }) }), r.downloadable && k.push({ key: "digital", label: t("Digital"), render: (d) => /* @__PURE__ */ e(ye, { ...d }) });
  for (const [d, y] of Object.entries(he.productTabs()))
    k.push({ key: `ext-${d}`, label: y.label ?? d, render: (q) => /* @__PURE__ */ e(y, { ...q }) });
  const [S, F] = N.useState("general"), p = k.find((d) => d.key === S) ?? k[0], m = s?.[""], b = (d, y, q) => {
    x((B) => {
      const T = B?.variants[d];
      return !B || !T || T.id !== y ? B : { ...B, variants: { ...B.variants, [d]: { ...T, stock_quantity: q } } };
    });
  }, w = { value: r, update: $, updateVariant: h, config: i, live: f, purchaseDefault: _ ?? i.purchase_default, updateLiveStock: b, entryId: g, path: o };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-5", children: [
    f?.sync_status === "failed" && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: t("The published version couldn't be applied to the store, so it can't be bought: :error. Fix it and publish again.", { error: f.sync_error ?? "" }) }),
    m && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: m }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-x-2 cm:border-b", children: [
      /* @__PURE__ */ e("div", { role: "tablist", "aria-label": t("Product data"), className: "cm:flex cm:flex-wrap cm:gap-x-2", children: k.map((d) => /* @__PURE__ */ e(
        "button",
        {
          type: "button",
          id: `${o}-tab-${d.key}`,
          role: "tab",
          "aria-controls": `${o}-panel`,
          "aria-selected": d.key === p.key,
          onClick: () => F(d.key),
          className: X("cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm", d.key === p.key ? "cm:border-primary cm:font-medium" : "cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground"),
          children: d.label
        },
        d.key
      )) }),
      f && (f.reviews_count ?? 0) > 0 && /* @__PURE__ */ e("a", { href: L(`commerce/reviews?product=${f.id}`), className: "cm:ml-auto cm:px-1 cm:py-2 cm:text-sm cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: t("Reviews (:count)", { count: f.reviews_count ?? 0 }) })
    ] }),
    /* @__PURE__ */ e("div", { id: `${o}-panel`, role: "tabpanel", "aria-labelledby": `${o}-tab-${p.key}`, children: p.render(w) })
  ] });
}
export {
  Te as default
};
