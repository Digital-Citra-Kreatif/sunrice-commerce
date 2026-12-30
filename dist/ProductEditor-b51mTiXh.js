import { c as t, z as J, j as u, d as I, M as oe, R as F, a5 as Y, a6 as Z, x as W, b as R, t as e, D as V, q as E, l as ce, a7 as de, h as ne, a8 as Q, a9 as K, S as me, G as ue, u as he, i as pe, m as ge } from "./main-CwOdAg3C.js";
import { s as fe } from "./stockStatus-V3y7xBy1.js";
function j() {
  return (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`).replace(/-/g, "").slice(0, 32);
}
function ee(n) {
  return Object.keys(n).sort().map((l) => `${l}=${n[l]}`).join("|");
}
function be(n) {
  let l = [{}];
  for (const i of n) {
    if (i.values.length === 0) return [];
    const s = [];
    for (const a of l)
      for (const o of i.values)
        s.push({ ...a, [i.id]: o.id });
    l = s;
  }
  return n.length === 0 ? [] : l;
}
function ve(n, l, i, s = 100) {
  const a = new Map(l.map((o) => [ee(o.options), o]));
  return be(n).slice(0, s).map((o) => {
    const r = a.get(ee(o));
    return r ? { ...r, options: o } : { ...i, id: j(), sku: null, options: o, active: !0, price: i.price ?? 0 };
  });
}
function le(n, l, i = {}) {
  return n.map((s) => {
    const a = s.values.find((o) => o.id === l.options[s.id]);
    return a ? a.label ?? (a.term_id ? i[a.term_id] ?? `#${a.term_id}` : "?") : "?";
  }).join(" / ");
}
function v({ label: n, hint: l, children: i, htmlFor: s, className: a }) {
  const { Label: o } = I;
  return /* @__PURE__ */ u("div", { className: J("cm:grid cm:content-start cm:gap-1.5", a), children: [
    /* @__PURE__ */ t(o, { htmlFor: s, children: n }),
    i,
    l && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
  ] });
}
function B({ children: n, cols: l = 3 }) {
  return /* @__PURE__ */ t("div", { className: J("cm:grid cm:items-start cm:gap-4", { 2: "cm:sm:grid-cols-2", 3: "cm:sm:grid-cols-2 cm:lg:grid-cols-3", 4: "cm:sm:grid-cols-2 cm:lg:grid-cols-4" }[l]), children: n });
}
function M({ id: n, value: l, onChange: i, min: s = 0, placeholder: a }) {
  const { Input: o } = I;
  return /* @__PURE__ */ t(
    o,
    {
      id: n,
      type: "number",
      inputMode: "numeric",
      min: s,
      value: l ?? "",
      placeholder: a,
      onChange: (r) => i(r.target.value === "" ? null : Math.round(Number(r.target.value)))
    }
  );
}
function G({ id: n, value: l, onChange: i, unit: s, placeholder: a }) {
  const { Input: o } = I, [r, c] = F.useState(() => Y(l, s));
  return F.useEffect(() => {
    Z(r, s) !== l && c(Y(l, s));
  }, [l, s]), /* @__PURE__ */ t(
    o,
    {
      id: n,
      type: "text",
      inputMode: "decimal",
      value: r,
      placeholder: a,
      onChange: (g) => {
        c(g.target.value), i(Z(g.target.value, s));
      }
    }
  );
}
function z({ id: n, value: l, onChange: i, placeholder: s, onBlur: a, label: o }) {
  const { Input: r } = I;
  return /* @__PURE__ */ t(
    r,
    {
      id: n,
      "aria-label": o,
      value: l ?? "",
      placeholder: s,
      onBlur: a,
      onChange: (c) => i(c.target.value === "" ? null : c.target.value)
    }
  );
}
function L({ id: n, value: l, onChange: i, nullable: s = !0, placeholder: a, label: o }) {
  return /* @__PURE__ */ t(oe, { id: n, label: o, value: l, allowNull: s, onChange: i, placeholder: a });
}
function O({ id: n, label: l, checked: i, onChange: s, hint: a, disabled: o = !1 }) {
  const { Switch: r, Label: c } = I;
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", children: [
    /* @__PURE__ */ t(r, { id: n, disabled: o, checked: i, onCheckedChange: s }),
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ t(c, { htmlFor: n, children: l }),
      a && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: a })
    ] })
  ] });
}
const ye = "cm:h-10 cm:w-full cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm";
function D({ id: n, value: l, onChange: i, options: s }) {
  return /* @__PURE__ */ t("select", { id: n, className: ye, value: l, onChange: (a) => i(a.target.value), children: s.map(([a, o]) => /* @__PURE__ */ t("option", { value: a, children: o }, a)) });
}
function P({ title: n, description: l, children: i, actions: s }) {
  return /* @__PURE__ */ u("section", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-0.5", children: [
        /* @__PURE__ */ t("h3", { className: "cm:text-sm cm:font-semibold", children: n }),
        l && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
      ] }),
      s
    ] }),
    i
  ] });
}
function ke({ value: n, update: l, path: i }) {
  const { Input: s } = I, a = n.bundle ?? { pricing: "fixed", value: 0, items: [] }, [o, r] = F.useState({}), [c, g] = F.useState(""), [y, S] = F.useState([]), p = a.items.map((f) => f.variant_id).filter((f) => !!f);
  F.useEffect(() => {
    const f = p.filter((d) => !(d in o));
    if (f.length === 0) return;
    const x = Object.fromEntries(f.map((d) => [d, null]));
    W(R(`commerce/api/variants?bundle_components=1&${f.map((d) => `ids[]=${d}`).join("&")}`)).then((d) => r((b) => ({ ...b, ...x, ...Object.fromEntries(d.data.map((C) => [C.id, C])) }))).catch(() => r((d) => ({ ...d, ...x })));
  }, [p.join(",")]), F.useEffect(() => {
    if (c.trim().length < 2) return S([]);
    const f = setTimeout(() => W(R(`commerce/api/variants?q=${encodeURIComponent(c)}`)).then((x) => S(x.data)).catch(() => {
    }), 250);
    return () => clearTimeout(f);
  }, [c]);
  const k = (f) => l({ bundle: { ...a, ...f } }), w = a.items.reduce((f, x) => f + (o[x.variant_id ?? 0]?.price ?? 0) * x.quantity, 0), h = a.items.length > 0 && a.items.every((f) => o[f.variant_id ?? 0]?.available), _ = a.pricing === "percent_off" ? Math.floor((w * a.value + 5e3) / 1e4) : a.pricing === "amount_off" ? a.value : 0, N = Math.max(0, w - _);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(P, { title: e("Products in the bundle"), description: e("Bundles take their stock from these products."), children: [
      a.items.map((f, x) => {
        const d = f.variant_id ? o[f.variant_id] : null;
        return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ u("div", { className: "cm:flex-1 cm:text-sm", children: [
            /* @__PURE__ */ t("span", { children: d?.label || (d === void 0 ? e("Loading product…") : e("Unavailable product")) }),
            d?.available === !1 && !f.choose && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-destructive", children: e("Replace this unavailable variant to sell the bundle.") }),
            /* @__PURE__ */ t("div", { className: "cm:mt-2", children: /* @__PURE__ */ t(
              O,
              {
                id: `${i}-bundle-choose-${x}`,
                label: e("Shopper picks the variant"),
                checked: !!f.choose,
                hint: e("They choose another variant of this product (a finish, a size); this one is picked when they don't."),
                onChange: (b) => k({ items: a.items.map((C, m) => m === x ? { ...C, choose: b } : C) })
              }
            ) })
          ] }),
          /* @__PURE__ */ u("div", { className: "cm:grid cm:w-24 cm:gap-1", children: [
            /* @__PURE__ */ t("label", { htmlFor: `${i}-bundle-qty-${x}`, className: "cm:text-xs cm:text-muted-foreground", children: e("Quantity") }),
            /* @__PURE__ */ t(M, { id: `${i}-bundle-qty-${x}`, min: 1, value: f.quantity, onChange: (b) => k({ items: a.items.map((C, m) => m === x ? { ...C, quantity: b ?? 1 } : C) }) })
          ] }),
          /* @__PURE__ */ t(V, { name: d?.label || e("Unavailable product"), onClick: () => k({ items: a.items.filter((b, C) => C !== x) }) })
        ] }, x);
      }),
      /* @__PURE__ */ u("div", { className: "cm:relative", children: [
        /* @__PURE__ */ t(s, { value: c, placeholder: e("Search products or SKUs to add…"), "aria-label": e("Add a product to the bundle"), onChange: (f) => g(f.target.value) }),
        y.length > 0 && /* @__PURE__ */ t("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: y.map((f) => /* @__PURE__ */ t("li", { children: /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted",
            onClick: () => {
              r((x) => ({ ...x, [f.id]: f })), k({ items: [...a.items, { variant_id: f.id, quantity: 1 }] }), g("");
            },
            children: [
              /* @__PURE__ */ u("span", { children: [
                f.label,
                f.sku && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  f.sku
                ] })
              ] }),
              /* @__PURE__ */ t("span", { children: E(f.price) })
            ]
          }
        ) }, f.id)) })
      ] })
    ] }),
    /* @__PURE__ */ u(P, { title: e("Bundle price"), description: h ? e("The products cost :amount together.", { amount: E(w) }) : e("Add available products to see the combined price."), children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ t(v, { label: e("Price"), htmlFor: `${i}-bundle-pricing`, children: /* @__PURE__ */ t(
          D,
          {
            id: `${i}-bundle-pricing`,
            value: a.pricing,
            onChange: (f) => k({ pricing: f, value: 0 }),
            options: [["fixed", e("Its own price (General tab)")], ["percent_off", e("Total minus a percentage")], ["amount_off", e("Total minus an amount")]]
          }
        ) }),
        a.pricing === "percent_off" && /* @__PURE__ */ t(v, { label: e("Percent off"), htmlFor: `${i}-bundle-value`, children: /* @__PURE__ */ t(M, { id: `${i}-bundle-value`, value: a.value / 100, onChange: (f) => k({ value: Math.round((f ?? 0) * 100) }) }) }),
        a.pricing === "amount_off" && /* @__PURE__ */ t(v, { label: e("Amount off"), htmlFor: `${i}-bundle-value`, children: /* @__PURE__ */ t(L, { id: `${i}-bundle-value`, value: a.value, nullable: !1, onChange: (f) => k({ value: f ?? 0 }) }) })
      ] }),
      h && a.pricing !== "fixed" && /* @__PURE__ */ t("p", { className: "cm:text-sm", "data-bundle-result": !0, children: w - N > 0 ? e("Shoppers pay :amount and save :saving.", { amount: E(N), saving: E(w - N) }) : e("Shoppers pay :amount.", { amount: E(N) }) })
    ] })
  ] });
}
function _e() {
  return decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? "");
}
function $e({ value: n, update: l, path: i }) {
  const { Button: s } = I, [a, o] = F.useState(!1), r = F.useRef(null), c = n.delivery ?? { modes: ["link", "account"], download_limit: null, expiry_days: null }, g = (p) => l({ delivery: { ...c, ...p } }), y = (p, k) => l({ downloads: n.downloads.map((w, h) => h === p ? { ...w, ...k } : w) }), S = async (p) => {
    if (p?.length) {
      o(!0);
      try {
        const k = [];
        for (const w of Array.from(p)) {
          const h = new FormData();
          h.append("file", w);
          const _ = await fetch(R("commerce/api/downloads"), { method: "POST", body: h, headers: { "X-XSRF-TOKEN": _e(), Accept: "application/json" }, credentials: "same-origin" }), N = await _.json();
          if (!_.ok) throw new Error(N.message ?? e("Upload failed"));
          k.push({ id: j(), type: "file", file_id: N.data.id, url: null, name: w.name.replace(/\.[^.]+$/, ""), file: N.data });
        }
        l({ downloads: [...n.downloads, ...k] });
      } catch (k) {
        ce.error(k instanceof Error ? k.message : e("Upload failed"));
      } finally {
        o(!1), r.current && (r.current.value = "");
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
          /* @__PURE__ */ t(s, { type: "button", variant: "outline", size: "sm", disabled: a, onClick: () => r.current?.click(), children: a ? e("Uploading…") : e("Upload file") }),
          /* @__PURE__ */ t(s, { type: "button", variant: "outline", size: "sm", onClick: () => l({ downloads: [...n.downloads, { id: j(), type: "url", file_id: null, url: null, name: "" }] }), children: e("Add link") }),
          /* @__PURE__ */ t("input", { ref: r, type: "file", multiple: !0, hidden: !0, onChange: (p) => S(p.target.files) })
        ] }),
        children: [
          n.downloads.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("No files yet.") }),
          n.downloads.map((p, k) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_2fr_auto]", children: [
            /* @__PURE__ */ t(v, { label: e("Name"), htmlFor: `${i}-dl-${k}`, children: /* @__PURE__ */ t(z, { id: `${i}-dl-${k}`, value: p.name, onChange: (w) => y(k, { name: w ?? "" }) }) }),
            p.type === "url" ? /* @__PURE__ */ t(v, { label: e("Link"), htmlFor: `${i}-dl-${k}-url`, children: /* @__PURE__ */ t(z, { id: `${i}-dl-${k}-url`, value: p.url, placeholder: "https://", onChange: (w) => y(k, { url: w }) }) }) : /* @__PURE__ */ t(v, { label: e("File"), children: /* @__PURE__ */ t("p", { className: "cm:truncate cm:text-sm cm:text-muted-foreground", children: p.file?.filename ?? e("File #:id", { id: p.file_id }) }) }),
            /* @__PURE__ */ t(V, { name: p.name || e("File"), onClick: () => l({ downloads: n.downloads.filter((w, h) => h !== k) }) })
          ] }, p.id ?? k))
        ]
      }
    ),
    /* @__PURE__ */ u(P, { title: e("Delivery"), children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [["attachment", e("Attach files to the email")], ["link", e("Download links in the email")], ["account", e("Library in My Account")]].map(([p, k]) => /* @__PURE__ */ t(
        O,
        {
          id: `${i}-mode-${p}`,
          label: k,
          checked: c.modes.includes(p),
          onChange: (w) => g({ modes: w ? [...c.modes, p] : c.modes.filter((h) => h !== p) })
        },
        p
      )) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ t(v, { label: e("Downloads per file"), htmlFor: `${i}-limit`, hint: e("Empty: unlimited."), children: /* @__PURE__ */ t(M, { id: `${i}-limit`, min: 1, value: c.download_limit, onChange: (p) => g({ download_limit: p }) }) }),
        /* @__PURE__ */ t(v, { label: e("Links expire after (days)"), htmlFor: `${i}-expiry`, hint: e("Empty: never."), children: /* @__PURE__ */ t(M, { id: `${i}-expiry`, min: 1, value: c.expiry_days, onChange: (p) => g({ expiry_days: p }) }) })
      ] })
    ] })
  ] });
}
function ae({ id: n, value: l, onChange: i, entryId: s, label: a }) {
  const [o, r] = F.useState(null);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ t(z, { id: n, label: a, value: l, onChange: (g) => {
      r(null), i(g);
    }, onBlur: () => {
      if (!l) return r(null);
      const g = new URLSearchParams({ sku: l, entry: String(s ?? 0) });
      W(R(`commerce/api/sku-check?${g}`)).then((y) => r(y.available ? null : y.product ?? e("another product"))).catch(() => r(null));
    } }),
    o && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-destructive", children: e("Already used by :product.", { product: o }) })
  ] });
}
const te = [
  ["cart", e("Add to cart")],
  ["inquiry", e("Inquiry form")],
  ["whatsapp", e("Ask on WhatsApp")],
  ["external", e("Links to other shops")],
  ["none", e("No button")]
];
function xe({ value: n, update: l, updateVariant: i, config: s, purchaseDefault: a, entryId: o, path: r }) {
  const { Button: c } = I, g = [["simple", e("Simple product")]];
  (s.features.variants || n.type === "variable") && g.push(["variable", e("Variable product (sizes, colors…)")]), (s.features.bundles || n.type === "bundle") && g.push(["bundle", e("Bundle of other products")]);
  const y = n.variants[0], p = n.external_links.some((d) => d.url) ? a?.with_links : a?.without_links, k = te.find(([d]) => d === p?.type)?.[1], w = { product: e("Product settings"), store: e("Store settings"), category: e("Category settings"), brand: e("Brand settings") }, h = w[p?.source ?? "store"] ?? w.store, _ = p?.source_name ? e(":settings (:name)", { settings: h, name: p.source_name }) : h, N = k ? e("Default · :value", { value: k }) : e("Default · Inherit settings"), f = n.purchase_mode === "default" ? k ? e("Inherited from :source.", { source: _ }) : e("Uses the closest saved setting in brand, category, or store.") : e("This product overrides the inherited setting."), x = n.purchase_mode === "external" || n.purchase_mode === "default" && a?.with_links.type === "external";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(B, { cols: 2, children: [
      /* @__PURE__ */ t(v, { label: e("Product type"), htmlFor: `${r}-type`, children: /* @__PURE__ */ t(D, { id: `${r}-type`, value: n.type, options: g, onChange: (d) => l({ type: d }) }) }),
      /* @__PURE__ */ t(v, { label: e("Storefront button"), htmlFor: `${r}-mode`, hint: f, children: /* @__PURE__ */ t(D, { id: `${r}-mode`, value: n.purchase_mode, options: [["default", N], ...te], onChange: (d) => l({ purchase_mode: d }) }) })
    ] }),
    n.type !== "variable" && y && /* @__PURE__ */ t(P, { title: e("Pricing and SKU"), children: /* @__PURE__ */ u(B, { cols: 4, children: [
      /* @__PURE__ */ t(v, { label: e("Price"), htmlFor: `${r}-price`, hint: e("Empty: price on request. Customers ask for a quote and you price it."), children: /* @__PURE__ */ t(L, { id: `${r}-price`, value: y.price, placeholder: e("On request"), onChange: (d) => i(0, { price: d }) }) }),
      /* @__PURE__ */ t(v, { label: e("Compare-at price"), htmlFor: `${r}-compare`, hint: e("Shown struck through when higher."), children: /* @__PURE__ */ t(L, { id: `${r}-compare`, value: y.compare_at_price, onChange: (d) => i(0, { compare_at_price: d }) }) }),
      /* @__PURE__ */ t(v, { label: e("Cost"), htmlFor: `${r}-cost`, hint: e("For profit reports; never shown."), children: /* @__PURE__ */ t(L, { id: `${r}-cost`, value: y.cost, onChange: (d) => i(0, { cost: d }) }) }),
      /* @__PURE__ */ t(v, { label: e("SKU"), htmlFor: `${r}-sku`, children: /* @__PURE__ */ t(ae, { id: `${r}-sku`, value: y.sku, entryId: o, onChange: (d) => i(0, { sku: d }) }) })
    ] }) }),
    (x || n.external_links.length > 0) && /* @__PURE__ */ t(
      P,
      {
        title: e("Links to other shops"),
        description: e("Buttons such as 'Buy on Tokopedia'."),
        actions: n.external_links.length < 10 && /* @__PURE__ */ t(c, { type: "button", variant: "outline", size: "sm", onClick: () => l({ external_links: [...n.external_links, { preset: "tokopedia", label: null, url: null }] }), children: e("Add link") }),
        children: n.external_links.map((d, b) => {
          const C = (m) => l({ external_links: n.external_links.map(($, q) => q === b ? { ...$, ...m } : $) });
          return /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[10rem_1fr_2fr_auto]", children: [
            /* @__PURE__ */ t(v, { label: e("Shop"), htmlFor: `${r}-link-${b}-preset`, children: /* @__PURE__ */ t(
              D,
              {
                id: `${r}-link-${b}-preset`,
                value: d.preset ?? "",
                onChange: (m) => C({ preset: m || null }),
                options: [...Object.entries(s.link_presets), ["", e("Other…")]]
              }
            ) }),
            /* @__PURE__ */ t(v, { label: e("Button label"), htmlFor: `${r}-link-${b}-label`, children: /* @__PURE__ */ t(z, { id: `${r}-link-${b}-label`, value: d.label, placeholder: d.preset ? e("Buy on :shop", { shop: s.link_presets[d.preset] }) : "", onChange: (m) => C({ label: m }) }) }),
            /* @__PURE__ */ t(v, { label: e("Link"), htmlFor: `${r}-link-${b}-url`, children: /* @__PURE__ */ t(z, { id: `${r}-link-${b}-url`, value: d.url, placeholder: "https://", onChange: (m) => C({ url: m }) }) }),
            /* @__PURE__ */ t(V, { name: d.label || d.url || e("Link"), onClick: () => l({ external_links: n.external_links.filter((m, $) => $ !== b) }) })
          ] }, b);
        })
      }
    ),
    /* @__PURE__ */ t(P, { title: e("Fulfillment"), children: /* @__PURE__ */ u(B, { cols: 2, children: [
      (s.features.digital || n.downloadable) && /* @__PURE__ */ t(O, { id: `${r}-downloadable`, label: e("Downloadable"), checked: n.downloadable, onChange: (d) => l({ downloadable: d }), hint: e("Deliver files or links after payment.") }),
      (s.features.loyalty || n.gift_card) && /* @__PURE__ */ t(
        O,
        {
          id: `${r}-gift-card`,
          label: e("Gift card"),
          checked: n.gift_card,
          onChange: (d) => l({ gift_card: d }),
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
          onChange: (d) => l({ requires_shipping: d }),
          hint: n.downloadable ? e("Downloads are delivered digitally.") : n.gift_card ? e("Gift cards are sent by email.") : e("Turn off for services or other items without delivery.")
        }
      )
    ] }) }),
    /* @__PURE__ */ t(P, { title: e("Catalog and tax"), children: /* @__PURE__ */ u(B, { cols: 2, children: [
      s.features.taxes && /* @__PURE__ */ t(v, { label: e("Tax class"), htmlFor: `${r}-tax`, children: /* @__PURE__ */ t(
        D,
        {
          id: `${r}-tax`,
          value: n.tax_class ?? "",
          onChange: (d) => l({ tax_class: d || null }),
          options: [["", e("Standard")], ...s.tax_classes.filter((d) => d !== "standard").map((d) => [d, de(d)])]
        }
      ) }),
      /* @__PURE__ */ t(O, { id: `${r}-featured`, label: e("Featured"), checked: n.featured, onChange: (d) => l({ featured: d }), hint: e("Shown first when sorting by featured.") })
    ] }) })
  ] });
}
function ie({ variantKey: n, tab: l, sku: i }) {
  const s = l.live?.variants[n], a = l.live?.stock_adjustment?.reasons, [o, r] = F.useState(!1), { Button: c } = I;
  return !s || s.stock_quantity === null ? null : /* @__PURE__ */ u(v, { label: e("In stock"), children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-h-10 cm:flex-wrap cm:items-center cm:gap-x-3 cm:gap-y-1", children: [
      /* @__PURE__ */ t("strong", { className: "cm:text-lg cm:tabular-nums", "aria-live": "polite", children: ne(s.stock_quantity) }),
      a && /* @__PURE__ */ t(c, { type: "button", size: "sm", variant: "outline", onClick: () => r(!0), children: e("Adjust stock") })
    ] }),
    o && a && /* @__PURE__ */ t(
      we,
      {
        id: s.id,
        stock: s.stock_quantity,
        sku: i,
        reasons: a,
        onClose: () => r(!1),
        onAdjusted: (g) => l.updateLiveStock(n, s.id, g)
      },
      s.id
    )
  ] });
}
function we({ id: n, stock: l, sku: i, reasons: s, onClose: a, onAdjusted: o }) {
  const { Button: r, Dialog: c, DialogContent: g, DialogDescription: y, DialogFooter: S, DialogHeader: p, DialogTitle: k, Input: w } = I, [h, _] = F.useState("add"), [N, f] = F.useState(""), [x, d] = F.useState(s[0].value), [b, C] = F.useState(null), [m, $] = F.useState(""), [q, U] = F.useState(!1), T = F.useId();
  async function re(A) {
    if (A.preventDefault(), A.stopPropagation(), !(q || m || N === "")) {
      U(!0), $("");
      try {
        const se = await W(R(`commerce/inventory/${n}/adjust`), {
          method: "POST",
          signal: AbortSignal.timeout(15e3),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: h, quantity: Number(N), reason: x, note: b })
        });
        o(se.stock_quantity), a();
      } catch {
        $(e("The adjustment could not be confirmed. Check the current stock in Inventory before retrying."));
      } finally {
        U(!1);
      }
    }
  }
  return /* @__PURE__ */ t(c, { open: !0, onOpenChange: (A) => {
    !A && !q && a();
  }, children: /* @__PURE__ */ u(g, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ u(p, { children: [
      /* @__PURE__ */ t(k, { children: e("Adjust stock") }),
      /* @__PURE__ */ u(y, { children: [
        i ? `${i} · ` : "",
        e("Current stock: :stock. This saves immediately and records a stock movement.", { stock: l })
      ] })
    ] }),
    /* @__PURE__ */ u("form", { id: T, className: "cm:grid cm:gap-4", onSubmit: re, children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:items-start cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ t(v, { label: e("Adjustment"), htmlFor: `${T}-mode`, children: /* @__PURE__ */ t(
          D,
          {
            id: `${T}-mode`,
            value: h,
            onChange: (A) => {
              _(A), f("");
            },
            options: [["add", e("Add or remove units")], ["set", e("Set total stock")]]
          }
        ) }),
        /* @__PURE__ */ t(v, { label: h === "set" ? e("New stock total") : e("Units (+/−)"), htmlFor: `${T}-quantity`, children: /* @__PURE__ */ t(
          w,
          {
            id: `${T}-quantity`,
            type: "number",
            inputMode: "numeric",
            required: !0,
            min: h === "set" ? 0 : -1e6,
            max: 1e6,
            step: 1,
            value: N,
            onChange: (A) => f(A.target.value)
          }
        ) }),
        /* @__PURE__ */ t(v, { label: e("Reason"), htmlFor: `${T}-reason`, children: /* @__PURE__ */ t(
          D,
          {
            id: `${T}-reason`,
            value: x,
            onChange: d,
            options: s.map((A) => [A.value, A.label])
          }
        ) }),
        /* @__PURE__ */ t(v, { label: e("Note (optional)"), htmlFor: `${T}-note`, children: /* @__PURE__ */ t(w, { id: `${T}-note`, value: b ?? "", maxLength: 255, onChange: (A) => C(A.target.value || null) }) })
      ] }),
      m && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: m })
    ] }),
    /* @__PURE__ */ u(S, { children: [
      /* @__PURE__ */ t(r, { type: "button", variant: "ghost", disabled: q, onClick: a, children: e("Cancel") }),
      /* @__PURE__ */ t(r, { type: "submit", form: T, disabled: q || N === "" || !!m, children: q ? e("Saving…") : e("Save adjustment") })
    ] })
  ] }) });
}
function Ce(n) {
  const { value: l, updateVariant: i, live: s, path: a } = n, o = l.variants[0];
  if (!o) return null;
  const r = s?.variants[o.id];
  return /* @__PURE__ */ u(P, { title: e("Stock"), children: [
    /* @__PURE__ */ t(
      O,
      {
        id: `${a}-track`,
        label: e("Track stock"),
        checked: o.track_stock,
        onChange: (c) => i(0, { track_stock: c }),
        hint: e("Reduce stock when an order is placed and restore it when the order is cancelled.")
      }
    ),
    o.track_stock ? /* @__PURE__ */ u(B, { cols: 3, children: [
      r?.track_stock && r.stock_quantity !== null ? /* @__PURE__ */ t(ie, { variantKey: o.id, tab: n, sku: o.sku }) : /* @__PURE__ */ t(v, { label: e("Starting stock"), htmlFor: `${a}-initial`, hint: e("Set once, when the product is published."), children: /* @__PURE__ */ t(M, { id: `${a}-initial`, value: o.initial_stock, onChange: (c) => i(0, { initial_stock: c }) }) }),
      /* @__PURE__ */ t(v, { label: e("When sold out"), htmlFor: `${a}-backorders`, children: /* @__PURE__ */ t(
        D,
        {
          id: `${a}-backorders`,
          value: o.backorders,
          onChange: (c) => i(0, { backorders: c }),
          options: [["no", e("Stop selling")], ["allow", e("Keep selling (backorder)")], ["notify", e("Keep selling, tell customers")]]
        }
      ) }),
      /* @__PURE__ */ t(v, { label: e("Low stock at"), htmlFor: `${a}-low`, hint: e("Empty: the store's setting."), children: /* @__PURE__ */ t(M, { id: `${a}-low`, value: o.low_stock_threshold, onChange: (c) => i(0, { low_stock_threshold: c }) }) })
    ] }) : /* @__PURE__ */ t(v, { label: e("Stock status"), htmlFor: `${a}-status`, children: /* @__PURE__ */ t(
      D,
      {
        id: `${a}-status`,
        value: o.stock_status,
        onChange: (c) => i(0, { stock_status: c }),
        options: [["in_stock", e("In stock")], ["out_of_stock", e("Out of stock")], ["backorder", e("On backorder")]]
      }
    ) })
  ] });
}
function Ne({ value: n, update: l, path: i, config: s }) {
  const { Button: a } = I, o = Object.fromEntries((s.attribute_taxonomies ?? []).flatMap((c) => c.terms.map((g) => [g.id, g.title]))), r = (c, g) => l({ tiers: n.tiers.map((y, S) => S === c ? { ...y, ...g } : y) });
  return /* @__PURE__ */ u(
    P,
    {
      title: e("Bulk prices"),
      description: e("Lower unit prices for larger quantities. The best matching tier applies."),
      actions: n.tiers.length < 20 && /* @__PURE__ */ t(
        a,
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
          /* @__PURE__ */ t(v, { label: e("From (units)"), htmlFor: `${i}-tier-${g}-min`, children: /* @__PURE__ */ t(M, { id: `${i}-tier-${g}-min`, min: 2, value: c.min_qty, onChange: (y) => r(g, { min_qty: y ?? 2 }) }) }),
          /* @__PURE__ */ t(v, { label: e("Price"), htmlFor: `${i}-tier-${g}-type`, children: /* @__PURE__ */ t(
            D,
            {
              id: `${i}-tier-${g}-type`,
              value: c.type,
              onChange: (y) => r(g, { type: y, value: 0 }),
              options: [["percent_off", e("Percent off")], ["amount_off", e("Amount off per unit")], ["fixed_price", e("Fixed unit price")]]
            }
          ) }),
          /* @__PURE__ */ t(v, { label: c.type === "percent_off" ? e("Percent") : e("Amount"), htmlFor: `${i}-tier-${g}-value`, children: c.type === "percent_off" ? /* @__PURE__ */ t(M, { id: `${i}-tier-${g}-value`, value: c.value / 100, onChange: (y) => r(g, { value: Math.round((y ?? 0) * 100) }) }) : /* @__PURE__ */ t(L, { id: `${i}-tier-${g}-value`, value: c.value, nullable: !1, onChange: (y) => r(g, { value: y ?? 0 }) }) }),
          /* @__PURE__ */ t(v, { label: e("For"), htmlFor: `${i}-tier-${g}-variant`, children: /* @__PURE__ */ t(
            D,
            {
              id: `${i}-tier-${g}-variant`,
              value: c.variant ?? "",
              onChange: (y) => r(g, { variant: y || null }),
              options: [["", e("All variants")], ...n.type === "variable" ? n.variants.map((y) => [y.id, le(n.options, y, o)]) : []]
            }
          ) }),
          /* @__PURE__ */ t(V, { name: e("Price :number", { number: g + 1 }), onClick: () => l({ tiers: n.tiers.filter((y, S) => S !== g) }) })
        ] }, g))
      ]
    }
  );
}
function Se({ value: n, update: l, updateVariant: i, path: s }) {
  const a = n.variants[0];
  if (!a) return null;
  const o = (r) => n.type === "variable" ? l({ variants: n.variants.map((c) => ({ ...c, ...r })) }) : i(0, r);
  return /* @__PURE__ */ t(P, { title: e("Package"), description: n.type === "variable" ? e("Applies to every variant; a variant can have its own weight under More.") : e("Used for shipping rates."), children: /* @__PURE__ */ u(B, { cols: 4, children: [
    /* @__PURE__ */ t(v, { label: e("Weight (:unit)", { unit: Q() }), htmlFor: `${s}-weight`, children: /* @__PURE__ */ t(G, { id: `${s}-weight`, unit: Q(), value: a.weight, onChange: (r) => o({ weight: r }) }) }),
    /* @__PURE__ */ t(v, { label: e("Length (:unit)", { unit: K() }), htmlFor: `${s}-length`, children: /* @__PURE__ */ t(G, { id: `${s}-length`, unit: K(), value: a.length, onChange: (r) => o({ length: r }) }) }),
    /* @__PURE__ */ t(v, { label: e("Width (:unit)", { unit: K() }), htmlFor: `${s}-width`, children: /* @__PURE__ */ t(G, { id: `${s}-width`, unit: K(), value: a.width, onChange: (r) => o({ width: r }) }) }),
    /* @__PURE__ */ t(v, { label: e("Height (:unit)", { unit: K() }), htmlFor: `${s}-height`, children: /* @__PURE__ */ t(G, { id: `${s}-height`, unit: K(), value: a.height, onChange: (r) => o({ height: r }) }) })
  ] }) });
}
const X = {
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
function Fe({ option: n, onChange: l, onRemove: i, config: s, path: a }) {
  const { Button: o, Input: r, Badge: c } = I, [g, y] = F.useState(""), S = () => {
    const h = g.split(",").map((_) => _.trim()).filter(Boolean).filter((_) => !n.values.some((N) => (N.label ?? "").toLowerCase() === _.toLowerCase()));
    h.length && l({ ...n, values: [...n.values, ...h.map((_) => ({ id: j(), label: _ }))] }), y("");
  }, p = s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.title.slice(0, 60), k = (h) => {
    const _ = s.attribute_taxonomies.find((f) => f.handle === h)?.title.slice(0, 60), N = n.name.trim() === "" || n.name === p;
    l({ ...n, name: N ? _ ?? "" : n.name, taxonomy: h || null, values: [] });
  }, w = n.values.map((h) => h.term_id).filter((h) => !!h);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]", children: [
      s.attribute_taxonomies.length > 0 && /* @__PURE__ */ t(v, { label: e("Values from"), htmlFor: `${a}-source`, children: /* @__PURE__ */ t(
        D,
        {
          id: `${a}-source`,
          value: n.taxonomy ?? "",
          onChange: k,
          options: [["", e("Custom values")], ...s.attribute_taxonomies.map((h) => [h.handle, h.title])]
        }
      ) }),
      /* @__PURE__ */ t(v, { label: e("Option name"), htmlFor: `${a}-name`, children: /* @__PURE__ */ t(
        r,
        {
          id: `${a}-name`,
          value: n.name,
          placeholder: p ?? "e.g. Size",
          onChange: (h) => l({ ...n, name: h.target.value })
        }
      ) }),
      /* @__PURE__ */ t(o, { type: "button", variant: "ghost", size: "sm", onClick: i, children: e("Remove option") })
    ] }),
    n.taxonomy ? /* @__PURE__ */ t(
      ue,
      {
        fields: [{ handle: "terms", type: "terms", label: e("Values"), config: {
          multiple: !0,
          options: (s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.terms ?? []).map((h) => ({ value: String(h.id), label: h.title }))
        } }],
        values: { terms: w },
        pathPrefix: `${a}-terms`,
        onChange: (h) => {
          const _ = h.terms ?? [], N = n.values.filter((x) => x.term_id && _.includes(x.term_id)), f = _.filter((x) => !N.some((d) => d.term_id === x)).map((x) => ({ id: j(), term_id: x }));
          l({ ...n, values: [...N, ...f] });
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
            onChange: (h) => y(h.target.value),
            onKeyDown: (h) => {
              h.key === "Enter" && (h.preventDefault(), S());
            }
          }
        ),
        /* @__PURE__ */ t(o, { type: "button", variant: "outline", onClick: S, children: e("Add") })
      ] })
    ] })
  ] });
}
function qe({ variant: n, index: l, updateVariant: i, tab: s }) {
  const { MediaPickerInput: a } = I, o = `${s.path}-v${l}`, r = s.live?.variants[n.id];
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4", children: [
    /* @__PURE__ */ u(B, { cols: 4, children: [
      /* @__PURE__ */ t(v, { label: e("Cost"), htmlFor: `${o}-cost`, children: /* @__PURE__ */ t(L, { id: `${o}-cost`, value: n.cost, onChange: (c) => i(l, { cost: c }) }) }),
      /* @__PURE__ */ t(v, { label: e("Barcode"), htmlFor: `${o}-barcode`, children: /* @__PURE__ */ t(z, { id: `${o}-barcode`, value: n.barcode, onChange: (c) => i(l, { barcode: c }) }) }),
      /* @__PURE__ */ t(v, { label: e("Weight (:unit)", { unit: Q() }), htmlFor: `${o}-weight`, children: /* @__PURE__ */ t(G, { id: `${o}-weight`, unit: Q(), value: n.weight, onChange: (c) => i(l, { weight: c }), placeholder: e("Product's") }) }),
      /* @__PURE__ */ t(v, { label: e("Min / max / step"), htmlFor: `${o}-min`, children: /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-3 cm:gap-1", children: [
        /* @__PURE__ */ t(M, { id: `${o}-min`, min: 1, value: n.min_qty, onChange: (c) => i(l, { min_qty: c ?? 1 }) }),
        /* @__PURE__ */ t(M, { min: 1, value: n.max_qty, onChange: (c) => i(l, { max_qty: c }), placeholder: "–" }),
        /* @__PURE__ */ t(M, { min: 1, value: n.qty_step, onChange: (c) => i(l, { qty_step: c ?? 1 }) })
      ] }) })
    ] }),
    s.config.features.inventory && /* @__PURE__ */ u(B, { cols: 4, children: [
      /* @__PURE__ */ t(O, { id: `${o}-track`, label: e("Track stock"), checked: n.track_stock, onChange: (c) => i(l, { track_stock: c }) }),
      n.track_stock && (r?.track_stock && r.stock_quantity !== null ? /* @__PURE__ */ t(ie, { variantKey: n.id, tab: s, sku: n.sku }) : /* @__PURE__ */ t(v, { label: e("Starting stock"), htmlFor: `${o}-initial`, children: /* @__PURE__ */ t(M, { id: `${o}-initial`, value: n.initial_stock, onChange: (c) => i(l, { initial_stock: c }) }) })),
      n.track_stock ? /* @__PURE__ */ t(v, { label: e("When sold out"), htmlFor: `${o}-backorders`, children: /* @__PURE__ */ t(
        D,
        {
          id: `${o}-backorders`,
          value: n.backorders,
          onChange: (c) => i(l, { backorders: c }),
          options: [["no", e("Stop selling")], ["allow", e("Keep selling (backorder)")], ["notify", e("Keep selling, tell customers")]]
        }
      ) }) : /* @__PURE__ */ t(v, { label: e("Stock status"), htmlFor: `${o}-status`, children: /* @__PURE__ */ t(
        D,
        {
          id: `${o}-status`,
          value: n.stock_status,
          onChange: (c) => i(l, { stock_status: c }),
          options: [["in_stock", e("In stock")], ["out_of_stock", e("Out of stock")], ["backorder", e("On backorder")]]
        }
      ) })
    ] }),
    /* @__PURE__ */ t(v, { label: e("Image"), htmlFor: `${o}-image`, children: /* @__PURE__ */ t(a, { id: `${o}-image`, value: n.image, types: ["image"], onChange: (c) => i(l, { image: c }) }) })
  ] });
}
function Te(n) {
  const { value: l, update: i, updateVariant: s, config: a, entryId: o, live: r } = n, { Button: c, Table: g, TableBody: y, TableCell: S, TableHead: p, TableHeader: k, TableRow: w, Switch: h } = I, [_, N] = F.useState(null), f = Object.fromEntries(n.config.attribute_taxonomies.flatMap((b) => b.terms.map((C) => [C.id, C.title]))), x = l.variants[0] ?? { ...X, id: j() }, d = (b = l.options) => i({ options: b, variants: ve(b, l.variants, { ...x, initial_stock: null, image: null }, a.max_variants) });
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ t(
      P,
      {
        title: e("Options"),
        description: e("Up to :max options, such as size and color. Variants are made for every combination.", { max: a.max_options }),
        actions: l.options.length < a.max_options && /* @__PURE__ */ t(c, { type: "button", variant: "outline", size: "sm", onClick: () => i({ options: [...l.options, { id: j(), name: "", taxonomy: null, values: [] }] }), children: e("Add option") }),
        children: l.options.map((b, C) => /* @__PURE__ */ t(
          Fe,
          {
            option: b,
            config: a,
            path: `${n.path}-o${C}`,
            onChange: (m) => d(l.options.map(($, q) => q === C ? m : $)),
            onRemove: () => d(l.options.filter((m, $) => $ !== C))
          },
          b.id
        ))
      }
    ),
    /* @__PURE__ */ u(
      P,
      {
        title: e("Variants (:count)", { count: l.variants.length }),
        description: e("Each has its own SKU, price and stock. Switch one off to stop selling it without losing it."),
        actions: /* @__PURE__ */ t(c, { type: "button", variant: "outline", size: "sm", onClick: () => d(), children: e("Regenerate") }),
        children: [
          l.options.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("Add an option with values to create variants.") }) : /* @__PURE__ */ t("div", { className: "cm:overflow-x-auto cm:rounded-md cm:border", children: /* @__PURE__ */ u(g, { children: [
            /* @__PURE__ */ t(k, { children: /* @__PURE__ */ u(w, { children: [
              /* @__PURE__ */ t(p, { children: e("Variant") }),
              /* @__PURE__ */ t(p, { children: e("SKU") }),
              /* @__PURE__ */ t(p, { children: e("Price") }),
              /* @__PURE__ */ t(p, { children: e("Compare-at") }),
              a.features.inventory && /* @__PURE__ */ t(p, { children: e("Stock") }),
              /* @__PURE__ */ t(p, { children: e("On sale") }),
              /* @__PURE__ */ t(p, {})
            ] }) }),
            /* @__PURE__ */ t(y, { children: l.variants.map((b, C) => {
              const m = r?.variants[b.id], $ = le(l.options, b, f);
              return /* @__PURE__ */ u(F.Fragment, { children: [
                /* @__PURE__ */ u(w, { className: b.active ? "" : "cm:opacity-60", children: [
                  /* @__PURE__ */ t(S, { className: "cm:font-medium cm:whitespace-nowrap", children: $ }),
                  /* @__PURE__ */ t(S, { className: "cm:min-w-36", children: /* @__PURE__ */ t(ae, { label: e("SKU of :name", { name: $ }), value: b.sku, entryId: o, onChange: (q) => s(C, { sku: q }) }) }),
                  /* @__PURE__ */ t(S, { className: "cm:min-w-32", children: /* @__PURE__ */ t(L, { label: e("Price of :name", { name: $ }), value: b.price, placeholder: e("On request"), onChange: (q) => s(C, { price: q }) }) }),
                  /* @__PURE__ */ t(S, { className: "cm:min-w-32", children: /* @__PURE__ */ t(L, { label: e("Compare-at price of :name", { name: $ }), value: b.compare_at_price, onChange: (q) => s(C, { compare_at_price: q }) }) }),
                  a.features.inventory && /* @__PURE__ */ t(S, { className: "cm:whitespace-nowrap cm:text-sm", children: b.track_stock ? ne(m?.stock_quantity ?? b.initial_stock ?? 0) : /* @__PURE__ */ t(me, { children: fe(b.stock_status) }) }),
                  /* @__PURE__ */ t(S, { children: /* @__PURE__ */ t(h, { checked: b.active, "aria-label": e("Sell :name", { name: $ }), onCheckedChange: (q) => s(C, { active: q }) }) }),
                  /* @__PURE__ */ t(S, { children: /* @__PURE__ */ t(c, { type: "button", variant: "ghost", size: "sm", "aria-expanded": _ === b.id, "aria-label": _ === b.id ? e("Close :name", { name: $ }) : e("More about :name", { name: $ }), onClick: () => N(_ === b.id ? null : b.id), children: _ === b.id ? e("Close") : e("More") }) })
                ] }),
                _ === b.id && /* @__PURE__ */ t(w, { children: /* @__PURE__ */ t(S, { colSpan: 7, className: "cm:p-0", children: /* @__PURE__ */ t(qe, { variant: b, index: C, updateVariant: s, tab: n }) }) })
              ] }, b.id);
            }) })
          ] }) }),
          H(l.variants).length > 0 && /* @__PURE__ */ u("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            e("Prices from :min to :max.", { min: E(Math.min(...H(l.variants))), max: E(Math.max(...H(l.variants))) }),
            H(l.variants).length < l.variants.length && " " + e("Variants without a price are on request.")
          ] })
        ]
      }
    )
  ] });
}
function De(n) {
  const l = n ?? {}, i = (l.variants?.length ? l.variants : [{ ...X, id: j() }]).map((s) => ({ ...X, ...s, id: s.id ?? j() }));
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
    variants: i,
    bundle: l.bundle ?? null,
    downloads: l.downloads ?? [],
    delivery: l.delivery ?? null,
    tiers: l.tiers ?? []
  };
}
function Pe({ field: n, value: l, onChange: i, errors: s, id: a = "data-product" }) {
  he();
  const o = n.config ?? {}, r = De(l), { props: c } = pe.usePage(), g = c.entry?.id ?? null, [y, S] = F.useState(), [p, k] = F.useState(null);
  F.useEffect(() => {
    if (!g) return;
    const m = new AbortController();
    return W(R(`commerce/api/products/${g}`), { signal: m.signal }).then(($) => {
      m.signal.aborted || (k($.data), S($.purchase_default));
    }).catch(() => {
    }), () => m.abort();
  }, [g, c.entry]);
  const w = (m) => {
    const $ = { ...r, ...m };
    $.downloadable && ($.requires_shipping = !1), m.type && m.type !== "variable" && ($.options = [], $.variants = [{ ...$.variants[0], options: {} }]), m.type === "bundle" && !$.bundle && ($.bundle = { pricing: "fixed", value: 0, items: [] }), i($);
  }, h = (m, $) => w({ variants: r.variants.map((q, U) => U === m ? { ...q, ...$ } : q) }), _ = [{ key: "general", label: e("General"), render: (m) => /* @__PURE__ */ t(xe, { ...m }) }];
  r.type === "variable" && _.push({ key: "variants", label: e("Variants"), render: (m) => /* @__PURE__ */ t(Te, { ...m }) }), r.type === "bundle" && _.push({ key: "bundle", label: e("Bundle"), render: (m) => /* @__PURE__ */ t(ke, { ...m }) }), r.type !== "variable" && (o.features?.inventory ?? !0) && _.push({ key: "inventory", label: e("Inventory"), render: (m) => /* @__PURE__ */ t(Ce, { ...m }) }), r.requires_shipping && _.push({ key: "shipping", label: e("Shipping"), render: (m) => /* @__PURE__ */ t(Se, { ...m }) }), (o.features?.pricing_rules !== !1 || r.tiers.length > 0) && _.push({ key: "pricing", label: e("Bulk pricing"), render: (m) => /* @__PURE__ */ t(Ne, { ...m }) }), r.downloadable && _.push({ key: "digital", label: e("Digital"), render: (m) => /* @__PURE__ */ t($e, { ...m }) });
  for (const [m, $] of Object.entries(ge.productTabs()))
    _.push({ key: `ext-${m}`, label: $.label ?? m, render: (q) => /* @__PURE__ */ t($, { ...q }) });
  const [N, f] = F.useState("general"), x = _.find((m) => m.key === N) ?? _[0], d = s?.[""], b = (m, $, q) => {
    k((U) => {
      const T = U?.variants[m];
      return !U || !T || T.id !== $ ? U : { ...U, variants: { ...U.variants, [m]: { ...T, stock_quantity: q } } };
    });
  }, C = { value: r, update: w, updateVariant: h, config: o, live: p, purchaseDefault: y ?? o.purchase_default, updateLiveStock: b, entryId: g, path: a };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-5", children: [
    p?.sync_status === "failed" && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: e("The published version couldn't be applied to the store, so it can't be bought: :error. Fix it and publish again.", { error: p.sync_error ?? "" }) }),
    d && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: d }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-x-2 cm:border-b", children: [
      /* @__PURE__ */ t("div", { role: "tablist", "aria-label": e("Product data"), className: "cm:flex cm:flex-wrap cm:gap-x-2", children: _.map((m) => /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          id: `${a}-tab-${m.key}`,
          role: "tab",
          "aria-controls": `${a}-panel`,
          "aria-selected": m.key === x.key,
          onClick: () => f(m.key),
          className: J("cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm", m.key === x.key ? "cm:border-primary cm:font-medium" : "cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground"),
          children: m.label
        },
        m.key
      )) }),
      p && (p.reviews_count ?? 0) > 0 && /* @__PURE__ */ t("a", { href: R(`commerce/reviews?product=${p.id}`), className: "cm:ml-auto cm:px-1 cm:py-2 cm:text-sm cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: e("Reviews (:count)", { count: p.reviews_count ?? 0 }) })
    ] }),
    /* @__PURE__ */ t("div", { id: `${a}-panel`, role: "tabpanel", "aria-labelledby": `${a}-tab-${x.key}`, children: x.render(C) })
  ] });
}
export {
  Pe as default
};
