import { b as t, x as X, j as u, c as A, M as re, R as N, a3 as J, a4 as Y, v as G, a as L, t as e, o as z, k as se, a5 as oe, a6 as Q, a7 as E, S as ce, z as de, d as me, i as ue, l as he } from "./main-DXEaJfph.js";
function j() {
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
    return r ? { ...r, options: i } : { ...a, id: j(), sku: null, options: i, active: !0, price: a.price ?? 0 };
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
    /* @__PURE__ */ t(i, { htmlFor: s, children: n }),
    a,
    l && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
  ] });
}
function B({ children: n, cols: l = 3 }) {
  return /* @__PURE__ */ t("div", { className: X("cm:grid cm:items-start cm:gap-4", { 2: "cm:sm:grid-cols-2", 3: "cm:sm:grid-cols-2 cm:lg:grid-cols-3", 4: "cm:sm:grid-cols-2 cm:lg:grid-cols-4" }[l]), children: n });
}
function M({ id: n, value: l, onChange: a, min: s = 0, placeholder: o }) {
  const { Input: i } = A;
  return /* @__PURE__ */ t(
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
  }, [l, s]), /* @__PURE__ */ t(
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
function K({ id: n, value: l, onChange: a, placeholder: s, onBlur: o, label: i }) {
  const { Input: r } = A;
  return /* @__PURE__ */ t(
    r,
    {
      id: n,
      "aria-label": i,
      value: l ?? "",
      placeholder: s,
      onBlur: o,
      onChange: (c) => a(c.target.value === "" ? null : c.target.value)
    }
  );
}
function R({ id: n, value: l, onChange: a, nullable: s = !0, placeholder: o, label: i }) {
  return /* @__PURE__ */ t(re, { id: n, label: i, value: l, allowNull: s, onChange: a, placeholder: o });
}
function O({ id: n, label: l, checked: a, onChange: s, hint: o, disabled: i = !1 }) {
  const { Switch: r, Label: c } = A;
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", children: [
    /* @__PURE__ */ t(r, { id: n, disabled: i, checked: a, onCheckedChange: s }),
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ t(c, { htmlFor: n, children: l }),
      o && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: o })
    ] })
  ] });
}
const fe = "cm:h-10 cm:w-full cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm";
function I({ id: n, value: l, onChange: a, options: s }) {
  return /* @__PURE__ */ t("select", { id: n, className: fe, value: l, onChange: (o) => a(o.target.value), children: s.map(([o, i]) => /* @__PURE__ */ t("option", { value: o, children: i }, o)) });
}
function P({ title: n, description: l, children: a, actions: s }) {
  return /* @__PURE__ */ u("section", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-0.5", children: [
        /* @__PURE__ */ t("h3", { className: "cm:text-sm cm:font-semibold", children: n }),
        l && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
      ] }),
      s
    ] }),
    a
  ] });
}
function be({ value: n, update: l, path: a }) {
  const { Button: s, Input: o } = A, i = n.bundle ?? { pricing: "fixed", value: 0, items: [] }, [r, c] = N.useState({}), [g, k] = N.useState(""), [C, b] = N.useState([]), x = i.items.map((p) => p.variant_id).filter((p) => !!p);
  N.useEffect(() => {
    const p = x.filter((f) => !(f in r));
    if (p.length === 0) return;
    const m = Object.fromEntries(p.map((f) => [f, null]));
    G(L(`commerce/api/variants?bundle_components=1&${p.map((f) => `ids[]=${f}`).join("&")}`)).then((f) => c((w) => ({ ...w, ...m, ...Object.fromEntries(f.data.map((d) => [d.id, d])) }))).catch(() => c((f) => ({ ...f, ...m })));
  }, [x.join(",")]), N.useEffect(() => {
    if (g.trim().length < 2) return b([]);
    const p = setTimeout(() => G(L(`commerce/api/variants?q=${encodeURIComponent(g)}`)).then((m) => b(m.data)).catch(() => {
    }), 250);
    return () => clearTimeout(p);
  }, [g]);
  const $ = (p) => l({ bundle: { ...i, ...p } }), h = i.items.reduce((p, m) => p + (r[m.variant_id ?? 0]?.price ?? 0) * m.quantity, 0), _ = i.items.length > 0 && i.items.every((p) => r[p.variant_id ?? 0]?.available), F = i.pricing === "percent_off" ? Math.floor((h * i.value + 5e3) / 1e4) : i.pricing === "amount_off" ? i.value : 0, q = Math.max(0, h - F);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(P, { title: e("Products in the bundle"), description: e("Bundles take their stock from these products."), children: [
      i.items.map((p, m) => {
        const f = p.variant_id ? r[p.variant_id] : null;
        return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ u("div", { className: "cm:flex-1 cm:text-sm", children: [
            /* @__PURE__ */ t("span", { children: f?.label || (f === void 0 ? e("Loading product…") : e("Unavailable product")) }),
            f?.available === !1 && !p.choose && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-destructive", children: e("Replace this unavailable variant to sell the bundle.") }),
            /* @__PURE__ */ t("div", { className: "cm:mt-2", children: /* @__PURE__ */ t(
              O,
              {
                id: `${a}-bundle-choose-${m}`,
                label: e("Shopper picks the variant"),
                checked: !!p.choose,
                hint: e("They choose another variant of this product (a finish, a size); this one is picked when they don't."),
                onChange: (w) => $({ items: i.items.map((d, y) => y === m ? { ...d, choose: w } : d) })
              }
            ) })
          ] }),
          /* @__PURE__ */ u("div", { className: "cm:grid cm:w-24 cm:gap-1", children: [
            /* @__PURE__ */ t("label", { htmlFor: `${a}-bundle-qty-${m}`, className: "cm:text-xs cm:text-muted-foreground", children: e("Quantity") }),
            /* @__PURE__ */ t(M, { id: `${a}-bundle-qty-${m}`, min: 1, value: p.quantity, onChange: (w) => $({ items: i.items.map((d, y) => y === m ? { ...d, quantity: w ?? 1 } : d) }) })
          ] }),
          /* @__PURE__ */ t(s, { type: "button", variant: "ghost", size: "sm", onClick: () => $({ items: i.items.filter((w, d) => d !== m) }), children: e("Remove") })
        ] }, m);
      }),
      /* @__PURE__ */ u("div", { className: "cm:relative", children: [
        /* @__PURE__ */ t(o, { value: g, placeholder: e("Search products or SKUs to add…"), "aria-label": e("Add a product to the bundle"), onChange: (p) => k(p.target.value) }),
        C.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: C.map((p) => /* @__PURE__ */ t("li", { children: /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted",
            onClick: () => {
              c((m) => ({ ...m, [p.id]: p })), $({ items: [...i.items, { variant_id: p.id, quantity: 1 }] }), k("");
            },
            children: [
              /* @__PURE__ */ u("span", { children: [
                p.label,
                p.sku && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  p.sku
                ] })
              ] }),
              /* @__PURE__ */ t("span", { children: z(p.price) })
            ]
          }
        ) }, p.id)) })
      ] })
    ] }),
    /* @__PURE__ */ u(P, { title: e("Bundle price"), description: _ ? e("The products cost :amount together.", { amount: z(h) }) : e("Add available products to see the combined price."), children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ t(v, { label: e("Price"), htmlFor: `${a}-bundle-pricing`, children: /* @__PURE__ */ t(
          I,
          {
            id: `${a}-bundle-pricing`,
            value: i.pricing,
            onChange: (p) => $({ pricing: p, value: 0 }),
            options: [["fixed", e("Its own price (General tab)")], ["percent_off", e("Total minus a percentage")], ["amount_off", e("Total minus an amount")]]
          }
        ) }),
        i.pricing === "percent_off" && /* @__PURE__ */ t(v, { label: e("Percent off"), htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ t(M, { id: `${a}-bundle-value`, value: i.value / 100, onChange: (p) => $({ value: Math.round((p ?? 0) * 100) }) }) }),
        i.pricing === "amount_off" && /* @__PURE__ */ t(v, { label: e("Amount off"), htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ t(R, { id: `${a}-bundle-value`, value: i.value, nullable: !1, onChange: (p) => $({ value: p ?? 0 }) }) })
      ] }),
      _ && i.pricing !== "fixed" && /* @__PURE__ */ u("p", { className: "cm:text-sm", "data-bundle-result": !0, children: [
        e("Shoppers pay"),
        " ",
        /* @__PURE__ */ t("strong", { children: z(q) }),
        h - q > 0 && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
          " ",
          e("(they save :amount)", { amount: z(h - q) })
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
  const { Button: s } = A, [o, i] = N.useState(!1), r = N.useRef(null), c = n.delivery ?? { modes: ["link", "account"], download_limit: null, expiry_days: null }, g = (b) => l({ delivery: { ...c, ...b } }), k = (b, x) => l({ downloads: n.downloads.map(($, h) => h === b ? { ...$, ...x } : $) }), C = async (b) => {
    if (b?.length) {
      i(!0);
      try {
        const x = [];
        for (const $ of Array.from(b)) {
          const h = new FormData();
          h.append("file", $);
          const _ = await fetch(L("commerce/api/downloads"), { method: "POST", body: h, headers: { "X-XSRF-TOKEN": ve(), Accept: "application/json" }, credentials: "same-origin" }), F = await _.json();
          if (!_.ok) throw new Error(F.message ?? e("Upload failed"));
          x.push({ id: j(), type: "file", file_id: F.data.id, url: null, name: $.name.replace(/\.[^.]+$/, ""), file: F.data });
        }
        l({ downloads: [...n.downloads, ...x] });
      } catch (x) {
        se.error(x instanceof Error ? x.message : e("Upload failed"));
      } finally {
        i(!1), r.current && (r.current.value = "");
      }
    }
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(
      P,
      {
        title: e("Files and links"),
        description: e("Files are stored privately and only served to customers who bought them."),
        actions: /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
          /* @__PURE__ */ t(s, { type: "button", variant: "outline", size: "sm", disabled: o, onClick: () => r.current?.click(), children: o ? e("Uploading…") : e("Upload file") }),
          /* @__PURE__ */ t(s, { type: "button", variant: "outline", size: "sm", onClick: () => l({ downloads: [...n.downloads, { id: j(), type: "url", file_id: null, url: null, name: "" }] }), children: e("Add link") }),
          /* @__PURE__ */ t("input", { ref: r, type: "file", multiple: !0, hidden: !0, onChange: (b) => C(b.target.files) })
        ] }),
        children: [
          n.downloads.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("No files yet.") }),
          n.downloads.map((b, x) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_2fr_auto]", children: [
            /* @__PURE__ */ t(v, { label: e("Name"), htmlFor: `${a}-dl-${x}`, children: /* @__PURE__ */ t(K, { id: `${a}-dl-${x}`, value: b.name, onChange: ($) => k(x, { name: $ ?? "" }) }) }),
            b.type === "url" ? /* @__PURE__ */ t(v, { label: e("Link"), htmlFor: `${a}-dl-${x}-url`, children: /* @__PURE__ */ t(K, { id: `${a}-dl-${x}-url`, value: b.url, placeholder: "https://", onChange: ($) => k(x, { url: $ }) }) }) : /* @__PURE__ */ t(v, { label: e("File"), children: /* @__PURE__ */ t("p", { className: "cm:truncate cm:text-sm cm:text-muted-foreground", children: b.file?.filename ?? e("File #:id", { id: b.file_id }) }) }),
            /* @__PURE__ */ t(s, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ downloads: n.downloads.filter(($, h) => h !== x) }), children: e("Remove") })
          ] }, b.id ?? x))
        ]
      }
    ),
    /* @__PURE__ */ u(P, { title: e("Delivery"), children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [["attachment", e("Attach files to the email")], ["link", e("Download links in the email")], ["account", e("Library in My Account")]].map(([b, x]) => /* @__PURE__ */ t(
        O,
        {
          id: `${a}-mode-${b}`,
          label: x,
          checked: c.modes.includes(b),
          onChange: ($) => g({ modes: $ ? [...c.modes, b] : c.modes.filter((h) => h !== b) })
        },
        b
      )) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ t(v, { label: e("Downloads per file"), htmlFor: `${a}-limit`, hint: e("Empty: unlimited."), children: /* @__PURE__ */ t(M, { id: `${a}-limit`, min: 1, value: c.download_limit, onChange: (b) => g({ download_limit: b }) }) }),
        /* @__PURE__ */ t(v, { label: e("Links expire after (days)"), htmlFor: `${a}-expiry`, hint: e("Empty: never."), children: /* @__PURE__ */ t(M, { id: `${a}-expiry`, min: 1, value: c.expiry_days, onChange: (b) => g({ expiry_days: b }) }) })
      ] })
    ] })
  ] });
}
function ne({ id: n, value: l, onChange: a, entryId: s, label: o }) {
  const [i, r] = N.useState(null);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ t(K, { id: n, label: o, value: l, onChange: (g) => {
      r(null), a(g);
    }, onBlur: () => {
      if (!l) return r(null);
      const g = new URLSearchParams({ sku: l, entry: String(s ?? 0) });
      G(L(`commerce/api/sku-check?${g}`)).then((k) => r(k.available ? null : k.product ?? e("another product"))).catch(() => r(null));
    } }),
    i && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-destructive", children: e("Already used by :product.", { product: i }) })
  ] });
}
const ee = [
  ["cart", e("Add to cart")],
  ["inquiry", e("Inquiry form")],
  ["whatsapp", e("Ask on WhatsApp")],
  ["external", e("Links to other shops")],
  ["none", e("No button")]
];
function ke({ value: n, update: l, updateVariant: a, config: s, purchaseDefault: o, entryId: i, path: r }) {
  const { Button: c } = A, g = [["simple", e("Simple product")]];
  (s.features.variants || n.type === "variable") && g.push(["variable", e("Variable product (sizes, colors…)")]), (s.features.bundles || n.type === "bundle") && g.push(["bundle", e("Bundle of other products")]);
  const k = n.variants[0], b = n.external_links.some((m) => m.url) ? o?.with_links : o?.without_links, x = ee.find(([m]) => m === b?.type)?.[1], $ = { product: e("Product settings"), store: e("Store settings"), category: e("Category settings"), brand: e("Brand settings") }, h = $[b?.source ?? "store"] ?? $.store, _ = b?.source_name ? e(":settings (:name)", { settings: h, name: b.source_name }) : h, F = x ? e("Default · :value", { value: x }) : e("Default · Inherit settings"), q = n.purchase_mode === "default" ? x ? e("Inherited from :source.", { source: _ }) : e("Uses the closest saved setting in brand, category, or store.") : e("This product overrides the inherited setting."), p = n.purchase_mode === "external" || n.purchase_mode === "default" && o?.with_links.type === "external";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(B, { cols: 2, children: [
      /* @__PURE__ */ t(v, { label: e("Product type"), htmlFor: `${r}-type`, children: /* @__PURE__ */ t(I, { id: `${r}-type`, value: n.type, options: g, onChange: (m) => l({ type: m }) }) }),
      /* @__PURE__ */ t(v, { label: e("Storefront button"), htmlFor: `${r}-mode`, hint: q, children: /* @__PURE__ */ t(I, { id: `${r}-mode`, value: n.purchase_mode, options: [["default", F], ...ee], onChange: (m) => l({ purchase_mode: m }) }) })
    ] }),
    n.type !== "variable" && k && /* @__PURE__ */ t(P, { title: e("Pricing and SKU"), children: /* @__PURE__ */ u(B, { cols: 4, children: [
      /* @__PURE__ */ t(v, { label: e("Price"), htmlFor: `${r}-price`, hint: e("Empty: price on request. Customers ask for a quote and you price it."), children: /* @__PURE__ */ t(R, { id: `${r}-price`, value: k.price, placeholder: e("On request"), onChange: (m) => a(0, { price: m }) }) }),
      /* @__PURE__ */ t(v, { label: e("Compare-at price"), htmlFor: `${r}-compare`, hint: e("Shown struck through when higher."), children: /* @__PURE__ */ t(R, { id: `${r}-compare`, value: k.compare_at_price, onChange: (m) => a(0, { compare_at_price: m }) }) }),
      /* @__PURE__ */ t(v, { label: e("Cost"), htmlFor: `${r}-cost`, hint: e("For profit reports; never shown."), children: /* @__PURE__ */ t(R, { id: `${r}-cost`, value: k.cost, onChange: (m) => a(0, { cost: m }) }) }),
      /* @__PURE__ */ t(v, { label: e("SKU"), htmlFor: `${r}-sku`, children: /* @__PURE__ */ t(ne, { id: `${r}-sku`, value: k.sku, entryId: i, onChange: (m) => a(0, { sku: m }) }) })
    ] }) }),
    (p || n.external_links.length > 0) && /* @__PURE__ */ t(
      P,
      {
        title: e("Links to other shops"),
        description: e("Buttons such as 'Buy on Tokopedia'."),
        actions: n.external_links.length < 10 && /* @__PURE__ */ t(c, { type: "button", variant: "outline", size: "sm", onClick: () => l({ external_links: [...n.external_links, { preset: "tokopedia", label: null, url: null }] }), children: e("Add link") }),
        children: n.external_links.map((m, f) => {
          const w = (d) => l({ external_links: n.external_links.map((y, S) => S === f ? { ...y, ...d } : y) });
          return /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[10rem_1fr_2fr_auto]", children: [
            /* @__PURE__ */ t(v, { label: e("Shop"), htmlFor: `${r}-link-${f}-preset`, children: /* @__PURE__ */ t(
              I,
              {
                id: `${r}-link-${f}-preset`,
                value: m.preset ?? "",
                onChange: (d) => w({ preset: d || null }),
                options: [...Object.entries(s.link_presets), ["", e("Other…")]]
              }
            ) }),
            /* @__PURE__ */ t(v, { label: e("Button label"), htmlFor: `${r}-link-${f}-label`, children: /* @__PURE__ */ t(K, { id: `${r}-link-${f}-label`, value: m.label, placeholder: m.preset ? e("Buy on :shop", { shop: s.link_presets[m.preset] }) : "", onChange: (d) => w({ label: d }) }) }),
            /* @__PURE__ */ t(v, { label: e("Link"), htmlFor: `${r}-link-${f}-url`, children: /* @__PURE__ */ t(K, { id: `${r}-link-${f}-url`, value: m.url, placeholder: "https://", onChange: (d) => w({ url: d }) }) }),
            /* @__PURE__ */ t(c, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ external_links: n.external_links.filter((d, y) => y !== f) }), children: e("Remove") })
          ] }, f);
        })
      }
    ),
    /* @__PURE__ */ t(P, { title: e("Fulfillment"), children: /* @__PURE__ */ u(B, { cols: 2, children: [
      (s.features.digital || n.downloadable) && /* @__PURE__ */ t(O, { id: `${r}-downloadable`, label: e("Downloadable"), checked: n.downloadable, onChange: (m) => l({ downloadable: m }), hint: e("Deliver files or links after payment.") }),
      (s.features.loyalty || n.gift_card) && /* @__PURE__ */ t(
        O,
        {
          id: `${r}-gift-card`,
          label: e("Gift card"),
          checked: n.gift_card,
          onChange: (m) => l({ gift_card: m }),
          hint: e("Paying for it emails a code per unit, worth its price. Customers redeem it for loyalty points in My Account.")
        }
      ),
      /* @__PURE__ */ t(
        O,
        {
          id: `${r}-shipping`,
          label: e("Needs shipping"),
          checked: n.requires_shipping,
          disabled: n.downloadable || n.gift_card,
          onChange: (m) => l({ requires_shipping: m }),
          hint: n.downloadable ? e("Downloads are delivered digitally.") : n.gift_card ? e("Gift cards are sent by email.") : e("Turn off for services or other items without delivery.")
        }
      )
    ] }) }),
    /* @__PURE__ */ t(P, { title: e("Catalog and tax"), children: /* @__PURE__ */ u(B, { cols: 2, children: [
      s.features.taxes && /* @__PURE__ */ t(v, { label: e("Tax class"), htmlFor: `${r}-tax`, children: /* @__PURE__ */ t(
        I,
        {
          id: `${r}-tax`,
          value: n.tax_class ?? "",
          onChange: (m) => l({ tax_class: m || null }),
          options: [["", e("Standard")], ...s.tax_classes.filter((m) => m !== "standard").map((m) => [m, oe(m)])]
        }
      ) }),
      /* @__PURE__ */ t(O, { id: `${r}-featured`, label: e("Featured"), checked: n.featured, onChange: (m) => l({ featured: m }), hint: e("Shown first when sorting by featured.") })
    ] }) })
  ] });
}
function le({ variantKey: n, tab: l, sku: a }) {
  const s = l.live?.variants[n], o = l.live?.stock_adjustment?.reasons, [i, r] = N.useState(!1), { Button: c } = A;
  return !s || s.stock_quantity === null ? null : /* @__PURE__ */ u(v, { label: e("In stock"), children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-h-10 cm:flex-wrap cm:items-center cm:gap-x-3 cm:gap-y-1", children: [
      /* @__PURE__ */ t("strong", { className: "cm:text-lg cm:tabular-nums", "aria-live": "polite", children: s.stock_quantity }),
      o && /* @__PURE__ */ t(c, { type: "button", size: "sm", variant: "outline", onClick: () => r(!0), children: e("Adjust stock") })
    ] }),
    i && o && /* @__PURE__ */ t(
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
  const { Button: r, Dialog: c, DialogContent: g, DialogDescription: k, DialogFooter: C, DialogHeader: b, DialogTitle: x, Input: $ } = A, [h, _] = N.useState("add"), [F, q] = N.useState(""), [p, m] = N.useState(s[0]), [f, w] = N.useState(null), [d, y] = N.useState(""), [S, U] = N.useState(!1), T = N.useId();
  async function ie(D) {
    if (D.preventDefault(), D.stopPropagation(), !(S || d || F === "")) {
      U(!0), y("");
      try {
        const ae = await G(L(`commerce/inventory/${n}/adjust`), {
          method: "POST",
          signal: AbortSignal.timeout(15e3),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: h, quantity: Number(F), reason: p, note: f })
        });
        i(ae.stock_quantity), o();
      } catch {
        y(e("The adjustment could not be confirmed. Check the current stock in Inventory before retrying."));
      } finally {
        U(!1);
      }
    }
  }
  return /* @__PURE__ */ t(c, { open: !0, onOpenChange: (D) => {
    !D && !S && o();
  }, children: /* @__PURE__ */ u(g, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ u(b, { children: [
      /* @__PURE__ */ t(x, { children: e("Adjust stock") }),
      /* @__PURE__ */ u(k, { children: [
        a ? `${a} · ` : "",
        e("Current stock: :stock. This saves immediately and records a stock movement.", { stock: l })
      ] })
    ] }),
    /* @__PURE__ */ u("form", { id: T, className: "cm:grid cm:gap-4", onSubmit: ie, children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:items-start cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ t(v, { label: e("Adjustment"), htmlFor: `${T}-mode`, children: /* @__PURE__ */ t(
          I,
          {
            id: `${T}-mode`,
            value: h,
            onChange: (D) => {
              _(D), q("");
            },
            options: [["add", e("Add or remove units")], ["set", e("Set total stock")]]
          }
        ) }),
        /* @__PURE__ */ t(v, { label: h === "set" ? e("New stock total") : e("Units (+/−)"), htmlFor: `${T}-quantity`, children: /* @__PURE__ */ t(
          $,
          {
            id: `${T}-quantity`,
            type: "number",
            inputMode: "numeric",
            required: !0,
            min: h === "set" ? 0 : -1e6,
            max: 1e6,
            step: 1,
            value: F,
            onChange: (D) => q(D.target.value)
          }
        ) }),
        /* @__PURE__ */ t(v, { label: e("Reason"), htmlFor: `${T}-reason`, children: /* @__PURE__ */ t(
          I,
          {
            id: `${T}-reason`,
            value: p,
            onChange: m,
            options: s.map((D) => [D, D[0].toUpperCase() + D.slice(1)])
          }
        ) }),
        /* @__PURE__ */ t(v, { label: e("Note (optional)"), htmlFor: `${T}-note`, children: /* @__PURE__ */ t($, { id: `${T}-note`, value: f ?? "", maxLength: 255, onChange: (D) => w(D.target.value || null) }) })
      ] }),
      d && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: d })
    ] }),
    /* @__PURE__ */ u(C, { children: [
      /* @__PURE__ */ t(r, { type: "button", variant: "ghost", disabled: S, onClick: o, children: e("Cancel") }),
      /* @__PURE__ */ t(r, { type: "submit", form: T, disabled: S || F === "" || !!d, children: S ? e("Saving…") : e("Save adjustment") })
    ] })
  ] }) });
}
function $e(n) {
  const { value: l, updateVariant: a, live: s, path: o } = n, i = l.variants[0];
  if (!i) return null;
  const r = s?.variants[i.id];
  return /* @__PURE__ */ u(P, { title: e("Stock"), children: [
    /* @__PURE__ */ t(
      O,
      {
        id: `${o}-track`,
        label: e("Track stock"),
        checked: i.track_stock,
        onChange: (c) => a(0, { track_stock: c }),
        hint: e("Reduce stock when an order is placed and restore it when the order is cancelled.")
      }
    ),
    i.track_stock ? /* @__PURE__ */ u(B, { cols: 3, children: [
      r?.track_stock && r.stock_quantity !== null ? /* @__PURE__ */ t(le, { variantKey: i.id, tab: n, sku: i.sku }) : /* @__PURE__ */ t(v, { label: e("Starting stock"), htmlFor: `${o}-initial`, hint: e("Set once, when the product is published."), children: /* @__PURE__ */ t(M, { id: `${o}-initial`, value: i.initial_stock, onChange: (c) => a(0, { initial_stock: c }) }) }),
      /* @__PURE__ */ t(v, { label: e("When sold out"), htmlFor: `${o}-backorders`, children: /* @__PURE__ */ t(
        I,
        {
          id: `${o}-backorders`,
          value: i.backorders,
          onChange: (c) => a(0, { backorders: c }),
          options: [["no", e("Stop selling")], ["allow", e("Keep selling (backorder)")], ["notify", e("Keep selling, tell customers")]]
        }
      ) }),
      /* @__PURE__ */ t(v, { label: e("Low stock at"), htmlFor: `${o}-low`, hint: e("Empty: the store's setting."), children: /* @__PURE__ */ t(M, { id: `${o}-low`, value: i.low_stock_threshold, onChange: (c) => a(0, { low_stock_threshold: c }) }) })
    ] }) : /* @__PURE__ */ t(v, { label: e("Stock status"), htmlFor: `${o}-status`, children: /* @__PURE__ */ t(
      I,
      {
        id: `${o}-status`,
        value: i.stock_status,
        onChange: (c) => a(0, { stock_status: c }),
        options: [["in_stock", e("In stock")], ["out_of_stock", e("Out of stock")], ["backorder", e("On backorder")]]
      }
    ) })
  ] });
}
function xe({ value: n, update: l, path: a, config: s }) {
  const { Button: o } = A, i = Object.fromEntries((s.attribute_taxonomies ?? []).flatMap((c) => c.terms.map((g) => [g.id, g.title]))), r = (c, g) => l({ tiers: n.tiers.map((k, C) => C === c ? { ...k, ...g } : k) });
  return /* @__PURE__ */ u(
    P,
    {
      title: e("Bulk prices"),
      description: e("Lower unit prices for larger quantities. The best matching tier applies."),
      actions: n.tiers.length < 20 && /* @__PURE__ */ t(
        o,
        {
          type: "button",
          variant: "outline",
          size: "sm",
          onClick: () => l({ tiers: [...n.tiers, { min_qty: (n.tiers.at(-1)?.min_qty ?? 1) + 9, type: "percent_off", value: 500, variant: null }] }),
          children: e("Add tier")
        }
      ),
      children: [
        n.tiers.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("No bulk prices.") }),
        n.tiers.map((c, g) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[8rem_12rem_1fr_1fr_auto]", children: [
          /* @__PURE__ */ t(v, { label: e("From (units)"), htmlFor: `${a}-tier-${g}-min`, children: /* @__PURE__ */ t(M, { id: `${a}-tier-${g}-min`, min: 2, value: c.min_qty, onChange: (k) => r(g, { min_qty: k ?? 2 }) }) }),
          /* @__PURE__ */ t(v, { label: e("Price"), htmlFor: `${a}-tier-${g}-type`, children: /* @__PURE__ */ t(
            I,
            {
              id: `${a}-tier-${g}-type`,
              value: c.type,
              onChange: (k) => r(g, { type: k, value: 0 }),
              options: [["percent_off", e("Percent off")], ["amount_off", e("Amount off per unit")], ["fixed_price", e("Fixed unit price")]]
            }
          ) }),
          /* @__PURE__ */ t(v, { label: c.type === "percent_off" ? e("Percent") : e("Amount"), htmlFor: `${a}-tier-${g}-value`, children: c.type === "percent_off" ? /* @__PURE__ */ t(M, { id: `${a}-tier-${g}-value`, value: c.value / 100, onChange: (k) => r(g, { value: Math.round((k ?? 0) * 100) }) }) : /* @__PURE__ */ t(R, { id: `${a}-tier-${g}-value`, value: c.value, nullable: !1, onChange: (k) => r(g, { value: k ?? 0 }) }) }),
          /* @__PURE__ */ t(v, { label: e("For"), htmlFor: `${a}-tier-${g}-variant`, children: /* @__PURE__ */ t(
            I,
            {
              id: `${a}-tier-${g}-variant`,
              value: c.variant ?? "",
              onChange: (k) => r(g, { variant: k || null }),
              options: [["", e("All variants")], ...n.type === "variable" ? n.variants.map((k) => [k.id, te(n.options, k, i)]) : []]
            }
          ) }),
          /* @__PURE__ */ t(o, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ tiers: n.tiers.filter((k, C) => C !== g) }), children: e("Remove") })
        ] }, g))
      ]
    }
  );
}
function we({ value: n, update: l, updateVariant: a, path: s }) {
  const o = n.variants[0];
  if (!o) return null;
  const i = (r) => n.type === "variable" ? l({ variants: n.variants.map((c) => ({ ...c, ...r })) }) : a(0, r);
  return /* @__PURE__ */ t(P, { title: e("Package"), description: n.type === "variable" ? e("Applies to every variant; a variant can have its own weight under More.") : e("Used for shipping rates."), children: /* @__PURE__ */ u(B, { cols: 4, children: [
    /* @__PURE__ */ t(v, { label: e("Weight (:unit)", { unit: Q() }), htmlFor: `${s}-weight`, children: /* @__PURE__ */ t(W, { id: `${s}-weight`, unit: Q(), value: o.weight, onChange: (r) => i({ weight: r }) }) }),
    /* @__PURE__ */ t(v, { label: e("Length (:unit)", { unit: E() }), htmlFor: `${s}-length`, children: /* @__PURE__ */ t(W, { id: `${s}-length`, unit: E(), value: o.length, onChange: (r) => i({ length: r }) }) }),
    /* @__PURE__ */ t(v, { label: e("Width (:unit)", { unit: E() }), htmlFor: `${s}-width`, children: /* @__PURE__ */ t(W, { id: `${s}-width`, unit: E(), value: o.width, onChange: (r) => i({ width: r }) }) }),
    /* @__PURE__ */ t(v, { label: e("Height (:unit)", { unit: E() }), htmlFor: `${s}-height`, children: /* @__PURE__ */ t(W, { id: `${s}-height`, unit: E(), value: o.height, onChange: (r) => i({ height: r }) }) })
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
  const { Button: i, Input: r, Badge: c } = A, [g, k] = N.useState(""), C = () => {
    const h = g.split(",").map((_) => _.trim()).filter(Boolean).filter((_) => !n.values.some((F) => (F.label ?? "").toLowerCase() === _.toLowerCase()));
    h.length && l({ ...n, values: [...n.values, ...h.map((_) => ({ id: j(), label: _ }))] }), k("");
  }, b = s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.title.slice(0, 60), x = (h) => {
    const _ = s.attribute_taxonomies.find((q) => q.handle === h)?.title.slice(0, 60), F = n.name.trim() === "" || n.name === b;
    l({ ...n, name: F ? _ ?? "" : n.name, taxonomy: h || null, values: [] });
  }, $ = n.values.map((h) => h.term_id).filter((h) => !!h);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]", children: [
      s.attribute_taxonomies.length > 0 && /* @__PURE__ */ t(v, { label: e("Values from"), htmlFor: `${o}-source`, children: /* @__PURE__ */ t(
        I,
        {
          id: `${o}-source`,
          value: n.taxonomy ?? "",
          onChange: x,
          options: [["", e("Custom values")], ...s.attribute_taxonomies.map((h) => [h.handle, h.title])]
        }
      ) }),
      /* @__PURE__ */ t(v, { label: e("Option name"), htmlFor: `${o}-name`, children: /* @__PURE__ */ t(
        r,
        {
          id: `${o}-name`,
          value: n.name,
          placeholder: b ?? "e.g. Size",
          onChange: (h) => l({ ...n, name: h.target.value })
        }
      ) }),
      /* @__PURE__ */ t(i, { type: "button", variant: "ghost", size: "sm", onClick: a, children: e("Remove option") })
    ] }),
    n.taxonomy ? /* @__PURE__ */ t(
      de,
      {
        fields: [{ handle: "terms", type: "terms", label: e("Values"), config: {
          multiple: !0,
          options: (s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.terms ?? []).map((h) => ({ value: String(h.id), label: h.title }))
        } }],
        values: { terms: $ },
        pathPrefix: `${o}-terms`,
        onChange: (h) => {
          const _ = h.terms ?? [], F = n.values.filter((p) => p.term_id && _.includes(p.term_id)), q = _.filter((p) => !F.some((m) => m.term_id === p)).map((p) => ({ id: j(), term_id: p }));
          l({ ...n, values: [...F, ...q] });
        }
      }
    ) : /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
      /* @__PURE__ */ t("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: n.values.map((h) => /* @__PURE__ */ u(c, { variant: "secondary", className: "cm:gap-1", children: [
        h.label,
        /* @__PURE__ */ t("button", { type: "button", "aria-label": e("Remove :name", { name: h.label }), onClick: () => l({ ...n, values: n.values.filter((_) => _.id !== h.id) }), children: "×" })
      ] }, h.id)) }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ t(
          r,
          {
            value: g,
            placeholder: "S, M, L",
            "aria-label": e("Add values to :option", { option: n.name || e("option") }),
            onChange: (h) => k(h.target.value),
            onKeyDown: (h) => {
              h.key === "Enter" && (h.preventDefault(), C());
            }
          }
        ),
        /* @__PURE__ */ t(i, { type: "button", variant: "outline", onClick: C, children: e("Add") })
      ] })
    ] })
  ] });
}
function Ne({ variant: n, index: l, updateVariant: a, tab: s }) {
  const { MediaPickerInput: o } = A, i = `${s.path}-v${l}`, r = s.live?.variants[n.id];
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4", children: [
    /* @__PURE__ */ u(B, { cols: 4, children: [
      /* @__PURE__ */ t(v, { label: e("Cost"), htmlFor: `${i}-cost`, children: /* @__PURE__ */ t(R, { id: `${i}-cost`, value: n.cost, onChange: (c) => a(l, { cost: c }) }) }),
      /* @__PURE__ */ t(v, { label: e("Barcode"), htmlFor: `${i}-barcode`, children: /* @__PURE__ */ t(K, { id: `${i}-barcode`, value: n.barcode, onChange: (c) => a(l, { barcode: c }) }) }),
      /* @__PURE__ */ t(v, { label: e("Weight (:unit)", { unit: Q() }), htmlFor: `${i}-weight`, children: /* @__PURE__ */ t(W, { id: `${i}-weight`, unit: Q(), value: n.weight, onChange: (c) => a(l, { weight: c }), placeholder: e("Product's") }) }),
      /* @__PURE__ */ t(v, { label: e("Min / max / step"), htmlFor: `${i}-min`, children: /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-3 cm:gap-1", children: [
        /* @__PURE__ */ t(M, { id: `${i}-min`, min: 1, value: n.min_qty, onChange: (c) => a(l, { min_qty: c ?? 1 }) }),
        /* @__PURE__ */ t(M, { min: 1, value: n.max_qty, onChange: (c) => a(l, { max_qty: c }), placeholder: "–" }),
        /* @__PURE__ */ t(M, { min: 1, value: n.qty_step, onChange: (c) => a(l, { qty_step: c ?? 1 }) })
      ] }) })
    ] }),
    s.config.features.inventory && /* @__PURE__ */ u(B, { cols: 4, children: [
      /* @__PURE__ */ t(O, { id: `${i}-track`, label: e("Track stock"), checked: n.track_stock, onChange: (c) => a(l, { track_stock: c }) }),
      n.track_stock && (r?.track_stock && r.stock_quantity !== null ? /* @__PURE__ */ t(le, { variantKey: n.id, tab: s, sku: n.sku }) : /* @__PURE__ */ t(v, { label: e("Starting stock"), htmlFor: `${i}-initial`, children: /* @__PURE__ */ t(M, { id: `${i}-initial`, value: n.initial_stock, onChange: (c) => a(l, { initial_stock: c }) }) })),
      n.track_stock ? /* @__PURE__ */ t(v, { label: e("When sold out"), htmlFor: `${i}-backorders`, children: /* @__PURE__ */ t(
        I,
        {
          id: `${i}-backorders`,
          value: n.backorders,
          onChange: (c) => a(l, { backorders: c }),
          options: [["no", e("Stop selling")], ["allow", e("Keep selling (backorder)")], ["notify", e("Keep selling, tell customers")]]
        }
      ) }) : /* @__PURE__ */ t(v, { label: e("Stock status"), htmlFor: `${i}-status`, children: /* @__PURE__ */ t(
        I,
        {
          id: `${i}-status`,
          value: n.stock_status,
          onChange: (c) => a(l, { stock_status: c }),
          options: [["in_stock", e("In stock")], ["out_of_stock", e("Out of stock")], ["backorder", e("On backorder")]]
        }
      ) })
    ] }),
    /* @__PURE__ */ t(v, { label: e("Image"), htmlFor: `${i}-image`, children: /* @__PURE__ */ t(o, { id: `${i}-image`, value: n.image, types: ["image"], onChange: (c) => a(l, { image: c }) }) })
  ] });
}
function Se(n) {
  const { value: l, update: a, updateVariant: s, config: o, entryId: i, live: r } = n, { Button: c, Table: g, TableBody: k, TableCell: C, TableHead: b, TableHeader: x, TableRow: $, Switch: h } = A, [_, F] = N.useState(null), q = Object.fromEntries(n.config.attribute_taxonomies.flatMap((f) => f.terms.map((w) => [w.id, w.title]))), p = l.variants[0] ?? { ...V, id: j() }, m = (f = l.options) => a({ options: f, variants: ge(f, l.variants, { ...p, initial_stock: null, image: null }, o.max_variants) });
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ t(
      P,
      {
        title: e("Options"),
        description: e("Up to :max options, such as size and color. Variants are made for every combination.", { max: o.max_options }),
        actions: l.options.length < o.max_options && /* @__PURE__ */ t(c, { type: "button", variant: "outline", size: "sm", onClick: () => a({ options: [...l.options, { id: j(), name: "", taxonomy: null, values: [] }] }), children: e("Add option") }),
        children: l.options.map((f, w) => /* @__PURE__ */ t(
          Ce,
          {
            option: f,
            config: o,
            path: `${n.path}-o${w}`,
            onChange: (d) => m(l.options.map((y, S) => S === w ? d : y)),
            onRemove: () => m(l.options.filter((d, y) => y !== w))
          },
          f.id
        ))
      }
    ),
    /* @__PURE__ */ u(
      P,
      {
        title: e("Variants (:count)", { count: l.variants.length }),
        description: e("Each has its own SKU, price and stock. Switch one off to stop selling it without losing it."),
        actions: /* @__PURE__ */ t(c, { type: "button", variant: "outline", size: "sm", onClick: () => m(), children: e("Regenerate") }),
        children: [
          l.options.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("Add an option with values to create variants.") }) : /* @__PURE__ */ t("div", { className: "cm:overflow-x-auto cm:rounded-md cm:border", children: /* @__PURE__ */ u(g, { children: [
            /* @__PURE__ */ t(x, { children: /* @__PURE__ */ u($, { children: [
              /* @__PURE__ */ t(b, { children: e("Variant") }),
              /* @__PURE__ */ t(b, { children: e("SKU") }),
              /* @__PURE__ */ t(b, { children: e("Price") }),
              /* @__PURE__ */ t(b, { children: e("Compare-at") }),
              o.features.inventory && /* @__PURE__ */ t(b, { children: e("Stock") }),
              /* @__PURE__ */ t(b, { children: e("On sale") }),
              /* @__PURE__ */ t(b, {})
            ] }) }),
            /* @__PURE__ */ t(k, { children: l.variants.map((f, w) => {
              const d = r?.variants[f.id], y = te(l.options, f, q);
              return /* @__PURE__ */ u(N.Fragment, { children: [
                /* @__PURE__ */ u($, { className: f.active ? "" : "cm:opacity-60", children: [
                  /* @__PURE__ */ t(C, { className: "cm:font-medium cm:whitespace-nowrap", children: y }),
                  /* @__PURE__ */ t(C, { className: "cm:min-w-36", children: /* @__PURE__ */ t(ne, { label: e("SKU of :name", { name: y }), value: f.sku, entryId: i, onChange: (S) => s(w, { sku: S }) }) }),
                  /* @__PURE__ */ t(C, { className: "cm:min-w-32", children: /* @__PURE__ */ t(R, { label: e("Price of :name", { name: y }), value: f.price, placeholder: e("On request"), onChange: (S) => s(w, { price: S }) }) }),
                  /* @__PURE__ */ t(C, { className: "cm:min-w-32", children: /* @__PURE__ */ t(R, { label: e("Compare-at price of :name", { name: y }), value: f.compare_at_price, onChange: (S) => s(w, { compare_at_price: S }) }) }),
                  o.features.inventory && /* @__PURE__ */ t(C, { className: "cm:whitespace-nowrap cm:text-sm", children: f.track_stock ? d?.stock_quantity ?? f.initial_stock ?? 0 : /* @__PURE__ */ t(ce, { children: f.stock_status.replace("_", " ") }) }),
                  /* @__PURE__ */ t(C, { children: /* @__PURE__ */ t(h, { checked: f.active, "aria-label": e("Sell :name", { name: y }), onCheckedChange: (S) => s(w, { active: S }) }) }),
                  /* @__PURE__ */ t(C, { children: /* @__PURE__ */ t(c, { type: "button", variant: "ghost", size: "sm", "aria-expanded": _ === f.id, "aria-label": _ === f.id ? e("Close :name", { name: y }) : e("More about :name", { name: y }), onClick: () => F(_ === f.id ? null : f.id), children: _ === f.id ? e("Close") : e("More") }) })
                ] }),
                _ === f.id && /* @__PURE__ */ t($, { children: /* @__PURE__ */ t(C, { colSpan: 7, className: "cm:p-0", children: /* @__PURE__ */ t(Ne, { variant: f, index: w, updateVariant: s, tab: n }) }) })
              ] }, f.id);
            }) })
          ] }) }),
          H(l.variants).length > 0 && /* @__PURE__ */ u("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            e("Prices from :min to :max.", { min: z(Math.min(...H(l.variants))), max: z(Math.max(...H(l.variants))) }),
            H(l.variants).length < l.variants.length && " " + e("Variants without a price are on request.")
          ] })
        ]
      }
    )
  ] });
}
function Fe(n) {
  const l = n ?? {}, a = (l.variants?.length ? l.variants : [{ ...V, id: j() }]).map((s) => ({ ...V, ...s, id: s.id ?? j() }));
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
  const i = n.config ?? {}, r = Fe(l), { props: c } = ue.usePage(), g = c.entry?.id ?? null, [k, C] = N.useState(), [b, x] = N.useState(null);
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
  }, h = (d, y) => $({ variants: r.variants.map((S, U) => U === d ? { ...S, ...y } : S) }), _ = [{ key: "general", label: e("General"), render: (d) => /* @__PURE__ */ t(ke, { ...d }) }];
  r.type === "variable" && _.push({ key: "variants", label: e("Variants"), render: (d) => /* @__PURE__ */ t(Se, { ...d }) }), r.type === "bundle" && _.push({ key: "bundle", label: e("Bundle"), render: (d) => /* @__PURE__ */ t(be, { ...d }) }), r.type !== "variable" && (i.features?.inventory ?? !0) && _.push({ key: "inventory", label: e("Inventory"), render: (d) => /* @__PURE__ */ t($e, { ...d }) }), r.requires_shipping && _.push({ key: "shipping", label: e("Shipping"), render: (d) => /* @__PURE__ */ t(we, { ...d }) }), (i.features?.pricing_rules !== !1 || r.tiers.length > 0) && _.push({ key: "pricing", label: e("Bulk pricing"), render: (d) => /* @__PURE__ */ t(xe, { ...d }) }), r.downloadable && _.push({ key: "digital", label: e("Digital"), render: (d) => /* @__PURE__ */ t(ye, { ...d }) });
  for (const [d, y] of Object.entries(he.productTabs()))
    _.push({ key: `ext-${d}`, label: y.label ?? d, render: (S) => /* @__PURE__ */ t(y, { ...S }) });
  const [F, q] = N.useState("general"), p = _.find((d) => d.key === F) ?? _[0], m = s?.[""], f = (d, y, S) => {
    x((U) => {
      const T = U?.variants[d];
      return !U || !T || T.id !== y ? U : { ...U, variants: { ...U.variants, [d]: { ...T, stock_quantity: S } } };
    });
  }, w = { value: r, update: $, updateVariant: h, config: i, live: b, purchaseDefault: k ?? i.purchase_default, updateLiveStock: f, entryId: g, path: o };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-5", children: [
    b?.sync_status === "failed" && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: e("The published version couldn't be applied to the store, so it can't be bought: :error. Fix it and publish again.", { error: b.sync_error ?? "" }) }),
    m && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: m }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-x-2 cm:border-b", children: [
      /* @__PURE__ */ t("div", { role: "tablist", "aria-label": e("Product data"), className: "cm:flex cm:flex-wrap cm:gap-x-2", children: _.map((d) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          id: `${o}-tab-${d.key}`,
          role: "tab",
          "aria-controls": `${o}-panel`,
          "aria-selected": d.key === p.key,
          onClick: () => q(d.key),
          className: X("cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm", d.key === p.key ? "cm:border-primary cm:font-medium" : "cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground"),
          children: d.label
        },
        d.key
      )) }),
      b && (b.reviews_count ?? 0) > 0 && /* @__PURE__ */ t("a", { href: L(`commerce/reviews?product=${b.id}`), className: "cm:ml-auto cm:px-1 cm:py-2 cm:text-sm cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: e("Reviews (:count)", { count: b.reviews_count ?? 0 }) })
    ] }),
    /* @__PURE__ */ t("div", { id: `${o}-panel`, role: "tabpanel", "aria-labelledby": `${o}-tab-${p.key}`, children: p.render(w) })
  ] });
}
export {
  Te as default
};
