import { b as e, p as V, j as m, c as D, M as ae, R as w, H as X, I as Q, l as K, a as R, g as H, t as re, J as W, L as M, S as se, n as oe, d as ce, i as de, e as me } from "./main-BsLNX-tD.js";
function j() {
  return (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`).replace(/-/g, "").slice(0, 32);
}
function Y(t) {
  return Object.keys(t).sort().map((n) => `${n}=${t[n]}`).join("|");
}
function ue(t) {
  let n = [{}];
  for (const a of t) {
    if (a.values.length === 0) return [];
    const r = [];
    for (const s of n)
      for (const l of a.values)
        r.push({ ...s, [a.id]: l.id });
    n = r;
  }
  return t.length === 0 ? [] : n;
}
function he(t, n, a, r = 100) {
  const s = new Map(n.map((l) => [Y(l.options), l]));
  return ue(t).slice(0, r).map((l) => {
    const i = s.get(Y(l));
    return i ? { ...i, options: l } : { ...a, id: j(), sku: null, options: l, active: !0, price: a.price ?? 0 };
  });
}
function ee(t, n, a = {}) {
  return t.map((r) => {
    const s = r.values.find((l) => l.id === n.options[r.id]);
    return s ? s.label ?? (s.term_id ? a[s.term_id] ?? `#${s.term_id}` : "?") : "?";
  }).join(" / ");
}
function f({ label: t, hint: n, children: a, htmlFor: r, className: s }) {
  const { Label: l } = D;
  return /* @__PURE__ */ m("div", { className: V("cm:grid cm:content-start cm:gap-1.5", s), children: [
    /* @__PURE__ */ e(l, { htmlFor: r, children: t }),
    a,
    n && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: n })
  ] });
}
function B({ children: t, cols: n = 3 }) {
  return /* @__PURE__ */ e("div", { className: V("cm:grid cm:items-start cm:gap-4", { 2: "cm:sm:grid-cols-2", 3: "cm:sm:grid-cols-2 cm:lg:grid-cols-3", 4: "cm:sm:grid-cols-2 cm:lg:grid-cols-4" }[n]), children: t });
}
function P({ id: t, value: n, onChange: a, min: r = 0, placeholder: s }) {
  const { Input: l } = D;
  return /* @__PURE__ */ e(
    l,
    {
      id: t,
      type: "number",
      inputMode: "numeric",
      min: r,
      value: n ?? "",
      placeholder: s,
      onChange: (i) => a(i.target.value === "" ? null : Math.round(Number(i.target.value)))
    }
  );
}
function z({ id: t, value: n, onChange: a, unit: r, placeholder: s }) {
  const { Input: l } = D, [i, o] = w.useState(() => X(n, r));
  return w.useEffect(() => {
    Q(i, r) !== n && o(X(n, r));
  }, [n, r]), /* @__PURE__ */ e(
    l,
    {
      id: t,
      type: "text",
      inputMode: "decimal",
      value: i,
      placeholder: s,
      onChange: (k) => {
        o(k.target.value), a(Q(k.target.value, r));
      }
    }
  );
}
function E({ id: t, value: n, onChange: a, placeholder: r, onBlur: s }) {
  const { Input: l } = D;
  return /* @__PURE__ */ e(
    l,
    {
      id: t,
      value: n ?? "",
      placeholder: r,
      onBlur: s,
      onChange: (i) => a(i.target.value === "" ? null : i.target.value)
    }
  );
}
function L({ id: t, value: n, onChange: a, nullable: r = !0, placeholder: s }) {
  return /* @__PURE__ */ e(ae, { id: t, value: n, allowNull: r, onChange: a, placeholder: s });
}
function O({ id: t, label: n, checked: a, onChange: r, hint: s, disabled: l = !1 }) {
  const { Switch: i, Label: o } = D;
  return /* @__PURE__ */ m("div", { className: "cm:flex cm:items-start cm:gap-3", children: [
    /* @__PURE__ */ e(i, { id: t, disabled: l, checked: a, onCheckedChange: r }),
    /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ e(o, { htmlFor: t, children: n }),
      s && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: s })
    ] })
  ] });
}
const pe = "cm:h-10 cm:w-full cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm";
function I({ id: t, value: n, onChange: a, options: r }) {
  return /* @__PURE__ */ e("select", { id: t, className: pe, value: n, onChange: (s) => a(s.target.value), children: r.map(([s, l]) => /* @__PURE__ */ e("option", { value: s, children: l }, s)) });
}
function A({ title: t, description: n, children: a, actions: r }) {
  return /* @__PURE__ */ m("section", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ m("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-0.5", children: [
        /* @__PURE__ */ e("h3", { className: "cm:text-sm cm:font-semibold", children: t }),
        n && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: n })
      ] }),
      r
    ] }),
    a
  ] });
}
function ge({ value: t, update: n, path: a }) {
  const { Button: r, Input: s } = D, l = t.bundle ?? { pricing: "fixed", value: 0, items: [] }, [i, o] = w.useState({}), [k, S] = w.useState(""), [C, h] = w.useState([]), y = l.items.map((d) => d.variant_id).filter((d) => !!d);
  w.useEffect(() => {
    const d = y.filter((b) => !(b in i));
    if (d.length === 0) return;
    const c = Object.fromEntries(d.map((b) => [b, null]));
    K(R(`commerce/api/variants?bundle_components=1&${d.map((b) => `ids[]=${b}`).join("&")}`)).then((b) => o((N) => ({ ...N, ...c, ...Object.fromEntries(b.data.map((g) => [g.id, g])) }))).catch(() => o((b) => ({ ...b, ...c })));
  }, [y.join(",")]), w.useEffect(() => {
    if (k.trim().length < 2) return h([]);
    const d = setTimeout(() => K(R(`commerce/api/variants?q=${encodeURIComponent(k)}`)).then((c) => h(c.data)).catch(() => {
    }), 250);
    return () => clearTimeout(d);
  }, [k]);
  const _ = (d) => n({ bundle: { ...l, ...d } }), u = l.items.reduce((d, c) => d + (i[c.variant_id ?? 0]?.price ?? 0) * c.quantity, 0), v = l.items.length > 0 && l.items.every((d) => i[d.variant_id ?? 0]?.available);
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ m(A, { title: "Products in the bundle", description: "Bundles take their stock from these products.", children: [
      l.items.map((d, c) => {
        const b = d.variant_id ? i[d.variant_id] : null;
        return /* @__PURE__ */ m("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ m("div", { className: "cm:flex-1 cm:text-sm", children: [
            /* @__PURE__ */ e("span", { children: b?.label || (b === void 0 ? "Loading product…" : "Unavailable product") }),
            b?.available === !1 && !d.choose && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-destructive", children: "Replace this unavailable variant to sell the bundle." }),
            /* @__PURE__ */ e("div", { className: "cm:mt-2", children: /* @__PURE__ */ e(
              O,
              {
                id: `${a}-bundle-choose-${c}`,
                label: "Shopper picks the variant",
                checked: !!d.choose,
                hint: "They choose another variant of this product (a finish, a size); this one is picked when they don't.",
                onChange: (N) => _({ items: l.items.map((g, x) => x === c ? { ...g, choose: N } : g) })
              }
            ) })
          ] }),
          /* @__PURE__ */ e("div", { className: "cm:w-24", children: /* @__PURE__ */ e(P, { min: 1, value: d.quantity, onChange: (N) => _({ items: l.items.map((g, x) => x === c ? { ...g, quantity: N ?? 1 } : g) }) }) }),
          /* @__PURE__ */ e(r, { type: "button", variant: "ghost", size: "sm", onClick: () => _({ items: l.items.filter((N, g) => g !== c) }), children: "Remove" })
        ] }, c);
      }),
      /* @__PURE__ */ m("div", { className: "cm:relative", children: [
        /* @__PURE__ */ e(s, { value: k, placeholder: "Search products or SKUs to add…", "aria-label": "Add a product to the bundle", onChange: (d) => S(d.target.value) }),
        C.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: C.map((d) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted",
            onClick: () => {
              o((c) => ({ ...c, [d.id]: d })), _({ items: [...l.items, { variant_id: d.id, quantity: 1 }] }), S("");
            },
            children: [
              /* @__PURE__ */ m("span", { children: [
                d.label,
                d.sku && /* @__PURE__ */ m("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  d.sku
                ] })
              ] }),
              /* @__PURE__ */ e("span", { children: H(d.price) })
            ]
          }
        ) }, d.id)) })
      ] })
    ] }),
    /* @__PURE__ */ e(A, { title: "Bundle price", description: v ? `The products cost ${H(u)} together.` : "Add available products to see the combined price.", children: /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ e(f, { label: "Price", htmlFor: `${a}-bundle-pricing`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${a}-bundle-pricing`,
          value: l.pricing,
          onChange: (d) => _({ pricing: d, value: 0 }),
          options: [["fixed", "Its own price (General tab)"], ["percent_off", "Total minus a percentage"], ["amount_off", "Total minus an amount"]]
        }
      ) }),
      l.pricing === "percent_off" && /* @__PURE__ */ e(f, { label: "Percent off", htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ e(P, { id: `${a}-bundle-value`, value: l.value / 100, onChange: (d) => _({ value: Math.round((d ?? 0) * 100) }) }) }),
      l.pricing === "amount_off" && /* @__PURE__ */ e(f, { label: "Amount off", htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ e(L, { id: `${a}-bundle-value`, value: l.value, nullable: !1, onChange: (d) => _({ value: d ?? 0 }) }) })
    ] }) })
  ] });
}
function fe() {
  return decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? "");
}
function be({ value: t, update: n, path: a }) {
  const { Button: r } = D, [s, l] = w.useState(!1), i = w.useRef(null), o = t.delivery ?? { modes: ["link", "account"], download_limit: null, expiry_days: null }, k = (h) => n({ delivery: { ...o, ...h } }), S = (h, y) => n({ downloads: t.downloads.map((_, u) => u === h ? { ..._, ...y } : _) }), C = async (h) => {
    if (h?.length) {
      l(!0);
      try {
        const y = [];
        for (const _ of Array.from(h)) {
          const u = new FormData();
          u.append("file", _);
          const v = await fetch(R("commerce/api/downloads"), { method: "POST", body: u, headers: { "X-XSRF-TOKEN": fe(), Accept: "application/json" }, credentials: "same-origin" }), d = await v.json();
          if (!v.ok) throw new Error(d.message ?? "Upload failed");
          y.push({ id: j(), type: "file", file_id: d.data.id, url: null, name: _.name.replace(/\.[^.]+$/, ""), file: d.data });
        }
        n({ downloads: [...t.downloads, ...y] });
      } catch (y) {
        re.error(y instanceof Error ? y.message : "Upload failed");
      } finally {
        l(!1), i.current && (i.current.value = "");
      }
    }
  };
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ m(
      A,
      {
        title: "Files and links",
        description: "Files are stored privately and only served to customers who bought them.",
        actions: /* @__PURE__ */ m("div", { className: "cm:flex cm:gap-2", children: [
          /* @__PURE__ */ e(r, { type: "button", variant: "outline", size: "sm", disabled: s, onClick: () => i.current?.click(), children: s ? "Uploading…" : "Upload file" }),
          /* @__PURE__ */ e(r, { type: "button", variant: "outline", size: "sm", onClick: () => n({ downloads: [...t.downloads, { id: j(), type: "url", file_id: null, url: null, name: "" }] }), children: "Add link" }),
          /* @__PURE__ */ e("input", { ref: i, type: "file", multiple: !0, hidden: !0, onChange: (h) => C(h.target.files) })
        ] }),
        children: [
          t.downloads.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: "No files yet." }),
          t.downloads.map((h, y) => /* @__PURE__ */ m("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(f, { label: "Name", htmlFor: `${a}-dl-${y}`, children: /* @__PURE__ */ e(E, { id: `${a}-dl-${y}`, value: h.name, onChange: (_) => S(y, { name: _ ?? "" }) }) }),
            h.type === "url" ? /* @__PURE__ */ e(f, { label: "Link", htmlFor: `${a}-dl-${y}-url`, children: /* @__PURE__ */ e(E, { id: `${a}-dl-${y}-url`, value: h.url, placeholder: "https://", onChange: (_) => S(y, { url: _ }) }) }) : /* @__PURE__ */ e(f, { label: "File", children: /* @__PURE__ */ e("p", { className: "cm:truncate cm:text-sm cm:text-muted-foreground", children: h.file?.filename ?? `File #${h.file_id}` }) }),
            /* @__PURE__ */ e(r, { type: "button", variant: "ghost", size: "sm", onClick: () => n({ downloads: t.downloads.filter((_, u) => u !== y) }), children: "Remove" })
          ] }, h.id ?? y))
        ]
      }
    ),
    /* @__PURE__ */ m(A, { title: "Delivery", children: [
      /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [["attachment", "Attach files to the email"], ["link", "Download links in the email"], ["account", "Library in My Account"]].map(([h, y]) => /* @__PURE__ */ e(
        O,
        {
          id: `${a}-mode-${h}`,
          label: y,
          checked: o.modes.includes(h),
          onChange: (_) => k({ modes: _ ? [...o.modes, h] : o.modes.filter((u) => u !== h) })
        },
        h
      )) }),
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(f, { label: "Downloads per file", htmlFor: `${a}-limit`, hint: "Empty: unlimited.", children: /* @__PURE__ */ e(P, { id: `${a}-limit`, min: 1, value: o.download_limit, onChange: (h) => k({ download_limit: h }) }) }),
        /* @__PURE__ */ e(f, { label: "Links expire after (days)", htmlFor: `${a}-expiry`, hint: "Empty: never.", children: /* @__PURE__ */ e(P, { id: `${a}-expiry`, min: 1, value: o.expiry_days, onChange: (h) => k({ expiry_days: h }) }) })
      ] })
    ] })
  ] });
}
function te({ id: t, value: n, onChange: a, entryId: r }) {
  const [s, l] = w.useState(null);
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ e(E, { id: t, value: n, onChange: (o) => {
      l(null), a(o);
    }, onBlur: () => {
      if (!n) return l(null);
      const o = new URLSearchParams({ sku: n, entry: String(r ?? 0) });
      K(R(`commerce/api/sku-check?${o}`)).then((k) => l(k.available ? null : k.product ?? "another product")).catch(() => l(null));
    } }),
    s && /* @__PURE__ */ m("p", { className: "cm:text-xs cm:text-destructive", children: [
      "Already used by ",
      s,
      "."
    ] })
  ] });
}
const Z = [
  ["cart", "Add to cart"],
  ["inquiry", "Inquiry form"],
  ["whatsapp", "Ask on WhatsApp"],
  ["external", "Links to other shops"],
  ["none", "No button"]
];
function ve({ value: t, update: n, updateVariant: a, config: r, purchaseDefault: s, entryId: l, path: i }) {
  const { Button: o } = D, k = [["simple", "Simple product"]];
  (r.features.variants || t.type === "variable") && k.push(["variable", "Variable product (sizes, colors…)"]), (r.features.bundles || t.type === "bundle") && k.push(["bundle", "Bundle of other products"]);
  const S = t.variants[0], h = t.external_links.some((c) => c.url) ? s?.with_links : s?.without_links, y = Z.find(([c]) => c === h?.type)?.[1], _ = h?.source_name ? `${h.source} settings (${h.source_name})` : `${h?.source ?? "store"} settings`, u = y ? `Default · ${y}` : "Default · Inherit settings", v = t.purchase_mode === "default" ? y ? `Inherited from ${_}.` : "Uses the closest saved setting in brand, category, or store." : "This product overrides the inherited setting.", d = t.purchase_mode === "external" || t.purchase_mode === "default" && s?.with_links.type === "external";
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ m(B, { cols: 2, children: [
      /* @__PURE__ */ e(f, { label: "Product type", htmlFor: `${i}-type`, children: /* @__PURE__ */ e(I, { id: `${i}-type`, value: t.type, options: k, onChange: (c) => n({ type: c }) }) }),
      /* @__PURE__ */ e(f, { label: "Storefront button", htmlFor: `${i}-mode`, hint: v, children: /* @__PURE__ */ e(I, { id: `${i}-mode`, value: t.purchase_mode, options: [["default", u], ...Z], onChange: (c) => n({ purchase_mode: c }) }) })
    ] }),
    t.type !== "variable" && S && /* @__PURE__ */ e(A, { title: "Pricing and SKU", children: /* @__PURE__ */ m(B, { cols: 4, children: [
      /* @__PURE__ */ e(f, { label: "Price", htmlFor: `${i}-price`, hint: "Empty: price on request. Customers ask for a quote and you price it.", children: /* @__PURE__ */ e(L, { id: `${i}-price`, value: S.price, placeholder: "On request", onChange: (c) => a(0, { price: c }) }) }),
      /* @__PURE__ */ e(f, { label: "Compare-at price", htmlFor: `${i}-compare`, hint: "Shown struck through when higher.", children: /* @__PURE__ */ e(L, { id: `${i}-compare`, value: S.compare_at_price, onChange: (c) => a(0, { compare_at_price: c }) }) }),
      /* @__PURE__ */ e(f, { label: "Cost", htmlFor: `${i}-cost`, hint: "For profit reports; never shown.", children: /* @__PURE__ */ e(L, { id: `${i}-cost`, value: S.cost, onChange: (c) => a(0, { cost: c }) }) }),
      /* @__PURE__ */ e(f, { label: "SKU", htmlFor: `${i}-sku`, children: /* @__PURE__ */ e(te, { id: `${i}-sku`, value: S.sku, entryId: l, onChange: (c) => a(0, { sku: c }) }) })
    ] }) }),
    (d || t.external_links.length > 0) && /* @__PURE__ */ e(
      A,
      {
        title: "Links to other shops",
        description: "Buttons such as 'Buy on Tokopedia'.",
        actions: t.external_links.length < 10 && /* @__PURE__ */ e(o, { type: "button", variant: "outline", size: "sm", onClick: () => n({ external_links: [...t.external_links, { preset: "tokopedia", label: null, url: null }] }), children: "Add link" }),
        children: t.external_links.map((c, b) => {
          const N = (g) => n({ external_links: t.external_links.map((x, p) => p === b ? { ...x, ...g } : x) });
          return /* @__PURE__ */ m("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[10rem_1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(f, { label: "Shop", htmlFor: `${i}-link-${b}-preset`, children: /* @__PURE__ */ e(
              I,
              {
                id: `${i}-link-${b}-preset`,
                value: c.preset ?? "",
                onChange: (g) => N({ preset: g || null }),
                options: [...Object.entries(r.link_presets), ["", "Other…"]]
              }
            ) }),
            /* @__PURE__ */ e(f, { label: "Button label", htmlFor: `${i}-link-${b}-label`, children: /* @__PURE__ */ e(E, { id: `${i}-link-${b}-label`, value: c.label, placeholder: c.preset ? `Buy on ${r.link_presets[c.preset]}` : "", onChange: (g) => N({ label: g }) }) }),
            /* @__PURE__ */ e(f, { label: "Link", htmlFor: `${i}-link-${b}-url`, children: /* @__PURE__ */ e(E, { id: `${i}-link-${b}-url`, value: c.url, placeholder: "https://", onChange: (g) => N({ url: g }) }) }),
            /* @__PURE__ */ e(o, { type: "button", variant: "ghost", size: "sm", onClick: () => n({ external_links: t.external_links.filter((g, x) => x !== b) }), children: "Remove" })
          ] }, b);
        })
      }
    ),
    /* @__PURE__ */ e(A, { title: "Fulfillment", children: /* @__PURE__ */ m(B, { cols: 2, children: [
      (r.features.digital || t.downloadable) && /* @__PURE__ */ e(O, { id: `${i}-downloadable`, label: "Downloadable", checked: t.downloadable, onChange: (c) => n({ downloadable: c }), hint: "Deliver files or links after payment." }),
      (r.features.loyalty || t.gift_card) && /* @__PURE__ */ e(
        O,
        {
          id: `${i}-gift-card`,
          label: "Gift card",
          checked: t.gift_card,
          onChange: (c) => n({ gift_card: c }),
          hint: "Paying for it emails a code per unit, worth its price. Customers redeem it for loyalty points in My Account."
        }
      ),
      /* @__PURE__ */ e(
        O,
        {
          id: `${i}-shipping`,
          label: "Needs shipping",
          checked: t.requires_shipping,
          disabled: t.downloadable || t.gift_card,
          onChange: (c) => n({ requires_shipping: c }),
          hint: t.downloadable ? "Downloads are delivered digitally." : t.gift_card ? "Gift cards are sent by email." : "Turn off for services or other items without delivery."
        }
      )
    ] }) }),
    /* @__PURE__ */ e(A, { title: "Catalog and tax", children: /* @__PURE__ */ m(B, { cols: 2, children: [
      r.features.taxes && /* @__PURE__ */ e(f, { label: "Tax class", htmlFor: `${i}-tax`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${i}-tax`,
          value: t.tax_class ?? "",
          onChange: (c) => n({ tax_class: c || null }),
          options: [["", "Standard"], ...r.tax_classes.filter((c) => c !== "standard").map((c) => [c, c])]
        }
      ) }),
      /* @__PURE__ */ e(O, { id: `${i}-featured`, label: "Featured", checked: t.featured, onChange: (c) => n({ featured: c }), hint: "Shown first when sorting by featured." })
    ] }) })
  ] });
}
function ne({ variantKey: t, tab: n, sku: a }) {
  const r = n.live?.variants[t], s = n.live?.stock_adjustment?.reasons, [l, i] = w.useState(!1), { Button: o } = D;
  return !r || r.stock_quantity === null ? null : /* @__PURE__ */ m(f, { label: "In stock", children: [
    /* @__PURE__ */ m("div", { className: "cm:flex cm:min-h-10 cm:flex-wrap cm:items-center cm:gap-x-3 cm:gap-y-1", children: [
      /* @__PURE__ */ e("strong", { className: "cm:text-lg cm:tabular-nums", "aria-live": "polite", children: r.stock_quantity }),
      s && /* @__PURE__ */ e(o, { type: "button", size: "sm", variant: "outline", onClick: () => i(!0), children: "Adjust stock" })
    ] }),
    l && s && /* @__PURE__ */ e(
      ke,
      {
        id: r.id,
        stock: r.stock_quantity,
        sku: a,
        reasons: s,
        onClose: () => i(!1),
        onAdjusted: (k) => n.updateLiveStock(t, r.id, k)
      },
      r.id
    )
  ] });
}
function ke({ id: t, stock: n, sku: a, reasons: r, onClose: s, onAdjusted: l }) {
  const { Button: i, Dialog: o, DialogContent: k, DialogDescription: S, DialogFooter: C, DialogHeader: h, DialogTitle: y, Input: _ } = D, [u, v] = w.useState("add"), [d, c] = w.useState(""), [b, N] = w.useState(r[0]), [g, x] = w.useState(null), [p, $] = w.useState(""), [F, U] = w.useState(!1), q = w.useId();
  async function le(T) {
    if (T.preventDefault(), T.stopPropagation(), !(F || p || d === "")) {
      U(!0), $("");
      try {
        const ie = await K(R(`commerce/inventory/${t}/adjust`), {
          method: "POST",
          signal: AbortSignal.timeout(15e3),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: u, quantity: Number(d), reason: b, note: g })
        });
        l(ie.stock_quantity), s();
      } catch {
        $("The adjustment could not be confirmed. Check the current stock in Inventory before retrying.");
      } finally {
        U(!1);
      }
    }
  }
  return /* @__PURE__ */ e(o, { open: !0, onOpenChange: (T) => {
    !T && !F && s();
  }, children: /* @__PURE__ */ m(k, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ m(h, { children: [
      /* @__PURE__ */ e(y, { children: "Adjust stock" }),
      /* @__PURE__ */ m(S, { children: [
        a ? `${a} · ` : "",
        "Current stock: ",
        n,
        ". This saves immediately and records a stock movement."
      ] })
    ] }),
    /* @__PURE__ */ m("form", { id: q, className: "cm:grid cm:gap-4", onSubmit: le, children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:items-start cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(f, { label: "Adjustment", htmlFor: `${q}-mode`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${q}-mode`,
            value: u,
            onChange: (T) => {
              v(T), c("");
            },
            options: [["add", "Add or remove units"], ["set", "Set total stock"]]
          }
        ) }),
        /* @__PURE__ */ e(f, { label: u === "set" ? "New stock total" : "Units (+/−)", htmlFor: `${q}-quantity`, children: /* @__PURE__ */ e(
          _,
          {
            id: `${q}-quantity`,
            type: "number",
            inputMode: "numeric",
            required: !0,
            min: u === "set" ? 0 : -1e6,
            max: 1e6,
            step: 1,
            value: d,
            onChange: (T) => c(T.target.value)
          }
        ) }),
        /* @__PURE__ */ e(f, { label: "Reason", htmlFor: `${q}-reason`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${q}-reason`,
            value: b,
            onChange: N,
            options: r.map((T) => [T, T[0].toUpperCase() + T.slice(1)])
          }
        ) }),
        /* @__PURE__ */ e(f, { label: "Note (optional)", htmlFor: `${q}-note`, children: /* @__PURE__ */ e(_, { id: `${q}-note`, value: g ?? "", maxLength: 255, onChange: (T) => x(T.target.value || null) }) })
      ] }),
      p && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: p })
    ] }),
    /* @__PURE__ */ m(C, { children: [
      /* @__PURE__ */ e(i, { type: "button", variant: "ghost", disabled: F, onClick: s, children: "Cancel" }),
      /* @__PURE__ */ e(i, { type: "submit", form: q, disabled: F || d === "" || !!p, children: F ? "Saving…" : "Save adjustment" })
    ] })
  ] }) });
}
function ye(t) {
  const { value: n, updateVariant: a, live: r, path: s } = t, l = n.variants[0];
  if (!l) return null;
  const i = r?.variants[l.id];
  return /* @__PURE__ */ m(A, { title: "Stock", children: [
    /* @__PURE__ */ e(
      O,
      {
        id: `${s}-track`,
        label: "Track stock",
        checked: l.track_stock,
        onChange: (o) => a(0, { track_stock: o }),
        hint: "Reduce stock when an order is placed and restore it when the order is cancelled."
      }
    ),
    l.track_stock ? /* @__PURE__ */ m(B, { cols: 3, children: [
      i?.track_stock && i.stock_quantity !== null ? /* @__PURE__ */ e(ne, { variantKey: l.id, tab: t, sku: l.sku }) : /* @__PURE__ */ e(f, { label: "Starting stock", htmlFor: `${s}-initial`, hint: "Set once, when the product is published.", children: /* @__PURE__ */ e(P, { id: `${s}-initial`, value: l.initial_stock, onChange: (o) => a(0, { initial_stock: o }) }) }),
      /* @__PURE__ */ e(f, { label: "When sold out", htmlFor: `${s}-backorders`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${s}-backorders`,
          value: l.backorders,
          onChange: (o) => a(0, { backorders: o }),
          options: [["no", "Stop selling"], ["allow", "Keep selling (backorder)"], ["notify", "Keep selling, tell customers"]]
        }
      ) }),
      /* @__PURE__ */ e(f, { label: "Low stock at", htmlFor: `${s}-low`, hint: "Empty: the store's setting.", children: /* @__PURE__ */ e(P, { id: `${s}-low`, value: l.low_stock_threshold, onChange: (o) => a(0, { low_stock_threshold: o }) }) })
    ] }) : /* @__PURE__ */ e(f, { label: "Stock status", htmlFor: `${s}-status`, children: /* @__PURE__ */ e(
      I,
      {
        id: `${s}-status`,
        value: l.stock_status,
        onChange: (o) => a(0, { stock_status: o }),
        options: [["in_stock", "In stock"], ["out_of_stock", "Out of stock"], ["backorder", "On backorder"]]
      }
    ) })
  ] });
}
function _e({ value: t, update: n, path: a }) {
  const { Button: r } = D, s = (l, i) => n({ tiers: t.tiers.map((o, k) => k === l ? { ...o, ...i } : o) });
  return /* @__PURE__ */ m(
    A,
    {
      title: "Bulk prices",
      description: "Lower unit prices for larger quantities. The best matching tier applies.",
      actions: t.tiers.length < 20 && /* @__PURE__ */ e(
        r,
        {
          type: "button",
          variant: "outline",
          size: "sm",
          onClick: () => n({ tiers: [...t.tiers, { min_qty: (t.tiers.at(-1)?.min_qty ?? 1) + 9, type: "percent_off", value: 500, variant: null }] }),
          children: "Add tier"
        }
      ),
      children: [
        t.tiers.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: "No bulk prices." }),
        t.tiers.map((l, i) => /* @__PURE__ */ m("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[8rem_12rem_1fr_1fr_auto]", children: [
          /* @__PURE__ */ e(f, { label: "From (units)", htmlFor: `${a}-tier-${i}-min`, children: /* @__PURE__ */ e(P, { id: `${a}-tier-${i}-min`, min: 2, value: l.min_qty, onChange: (o) => s(i, { min_qty: o ?? 2 }) }) }),
          /* @__PURE__ */ e(f, { label: "Price", htmlFor: `${a}-tier-${i}-type`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${a}-tier-${i}-type`,
              value: l.type,
              onChange: (o) => s(i, { type: o, value: 0 }),
              options: [["percent_off", "Percent off"], ["amount_off", "Amount off per unit"], ["fixed_price", "Fixed unit price"]]
            }
          ) }),
          /* @__PURE__ */ e(f, { label: l.type === "percent_off" ? "Percent" : "Amount", htmlFor: `${a}-tier-${i}-value`, children: l.type === "percent_off" ? /* @__PURE__ */ e(P, { id: `${a}-tier-${i}-value`, value: l.value / 100, onChange: (o) => s(i, { value: Math.round((o ?? 0) * 100) }) }) : /* @__PURE__ */ e(L, { id: `${a}-tier-${i}-value`, value: l.value, nullable: !1, onChange: (o) => s(i, { value: o ?? 0 }) }) }),
          /* @__PURE__ */ e(f, { label: "For", htmlFor: `${a}-tier-${i}-variant`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${a}-tier-${i}-variant`,
              value: l.variant ?? "",
              onChange: (o) => s(i, { variant: o || null }),
              options: [["", "All variants"], ...t.type === "variable" ? t.variants.map((o) => [o.id, ee(t.options, o)]) : []]
            }
          ) }),
          /* @__PURE__ */ e(r, { type: "button", variant: "ghost", size: "sm", onClick: () => n({ tiers: t.tiers.filter((o, k) => k !== i) }), children: "Remove" })
        ] }, i))
      ]
    }
  );
}
function $e({ value: t, update: n, updateVariant: a, path: r }) {
  const s = t.variants[0];
  if (!s) return null;
  const l = (i) => t.type === "variable" ? n({ variants: t.variants.map((o) => ({ ...o, ...i })) }) : a(0, i);
  return /* @__PURE__ */ e(A, { title: "Package", description: t.type === "variable" ? "Applies to every variant; a variant can have its own weight under More." : "Used for shipping rates.", children: /* @__PURE__ */ m(B, { cols: 4, children: [
    /* @__PURE__ */ e(f, { label: `Weight (${W()})`, htmlFor: `${r}-weight`, children: /* @__PURE__ */ e(z, { id: `${r}-weight`, unit: W(), value: s.weight, onChange: (i) => l({ weight: i }) }) }),
    /* @__PURE__ */ e(f, { label: `Length (${M()})`, htmlFor: `${r}-length`, children: /* @__PURE__ */ e(z, { id: `${r}-length`, unit: M(), value: s.length, onChange: (i) => l({ length: i }) }) }),
    /* @__PURE__ */ e(f, { label: `Width (${M()})`, htmlFor: `${r}-width`, children: /* @__PURE__ */ e(z, { id: `${r}-width`, unit: M(), value: s.width, onChange: (i) => l({ width: i }) }) }),
    /* @__PURE__ */ e(f, { label: `Height (${M()})`, htmlFor: `${r}-height`, children: /* @__PURE__ */ e(z, { id: `${r}-height`, unit: M(), value: s.height, onChange: (i) => l({ height: i }) }) })
  ] }) });
}
const J = {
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
}, G = (t) => t.flatMap((n) => n.price === null ? [] : [n.price]);
function xe({ option: t, onChange: n, onRemove: a, config: r, path: s }) {
  const { Button: l, Input: i, Badge: o } = D, [k, S] = w.useState(""), C = () => {
    const u = k.split(",").map((v) => v.trim()).filter(Boolean).filter((v) => !t.values.some((d) => (d.label ?? "").toLowerCase() === v.toLowerCase()));
    u.length && n({ ...t, values: [...t.values, ...u.map((v) => ({ id: j(), label: v }))] }), S("");
  }, h = r.attribute_taxonomies.find((u) => u.handle === t.taxonomy)?.title.slice(0, 60), y = (u) => {
    const v = r.attribute_taxonomies.find((c) => c.handle === u)?.title.slice(0, 60), d = t.name.trim() === "" || t.name === h;
    n({ ...t, name: d ? v ?? "" : t.name, taxonomy: u || null, values: [] });
  }, _ = t.values.map((u) => u.term_id).filter((u) => !!u);
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3", children: [
    /* @__PURE__ */ m("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]", children: [
      r.attribute_taxonomies.length > 0 && /* @__PURE__ */ e(f, { label: "Values from", htmlFor: `${s}-source`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${s}-source`,
          value: t.taxonomy ?? "",
          onChange: y,
          options: [["", "Custom values"], ...r.attribute_taxonomies.map((u) => [u.handle, u.title])]
        }
      ) }),
      /* @__PURE__ */ e(f, { label: "Option name", htmlFor: `${s}-name`, children: /* @__PURE__ */ e(
        i,
        {
          id: `${s}-name`,
          value: t.name,
          placeholder: h ?? "e.g. Size",
          onChange: (u) => n({ ...t, name: u.target.value })
        }
      ) }),
      /* @__PURE__ */ e(l, { type: "button", variant: "ghost", size: "sm", onClick: a, children: "Remove option" })
    ] }),
    t.taxonomy ? /* @__PURE__ */ e(
      oe,
      {
        fields: [{ handle: "terms", type: "terms", label: "Values", config: {
          multiple: !0,
          options: (r.attribute_taxonomies.find((u) => u.handle === t.taxonomy)?.terms ?? []).map((u) => ({ value: String(u.id), label: u.title }))
        } }],
        values: { terms: _ },
        pathPrefix: `${s}-terms`,
        onChange: (u) => {
          const v = u.terms ?? [], d = t.values.filter((b) => b.term_id && v.includes(b.term_id)), c = v.filter((b) => !d.some((N) => N.term_id === b)).map((b) => ({ id: j(), term_id: b }));
          n({ ...t, values: [...d, ...c] });
        }
      }
    ) : /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-2", children: [
      /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: t.values.map((u) => /* @__PURE__ */ m(o, { variant: "secondary", className: "cm:gap-1", children: [
        u.label,
        /* @__PURE__ */ e("button", { type: "button", "aria-label": `Remove ${u.label}`, onClick: () => n({ ...t, values: t.values.filter((v) => v.id !== u.id) }), children: "×" })
      ] }, u.id)) }),
      /* @__PURE__ */ m("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ e(
          i,
          {
            value: k,
            placeholder: "S, M, L",
            "aria-label": `Add values to ${t.name || "option"}`,
            onChange: (u) => S(u.target.value),
            onKeyDown: (u) => {
              u.key === "Enter" && (u.preventDefault(), C());
            }
          }
        ),
        /* @__PURE__ */ e(l, { type: "button", variant: "outline", onClick: C, children: "Add" })
      ] })
    ] })
  ] });
}
function we({ variant: t, index: n, updateVariant: a, tab: r }) {
  const { MediaPickerInput: s } = D, l = `${r.path}-v${n}`, i = r.live?.variants[t.id];
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4", children: [
    /* @__PURE__ */ m(B, { cols: 4, children: [
      /* @__PURE__ */ e(f, { label: "Cost", htmlFor: `${l}-cost`, children: /* @__PURE__ */ e(L, { id: `${l}-cost`, value: t.cost, onChange: (o) => a(n, { cost: o }) }) }),
      /* @__PURE__ */ e(f, { label: "Barcode", htmlFor: `${l}-barcode`, children: /* @__PURE__ */ e(E, { id: `${l}-barcode`, value: t.barcode, onChange: (o) => a(n, { barcode: o }) }) }),
      /* @__PURE__ */ e(f, { label: `Weight (${W()})`, htmlFor: `${l}-weight`, children: /* @__PURE__ */ e(z, { id: `${l}-weight`, unit: W(), value: t.weight, onChange: (o) => a(n, { weight: o }), placeholder: "Product's" }) }),
      /* @__PURE__ */ e(f, { label: "Min / max / step", htmlFor: `${l}-min`, children: /* @__PURE__ */ m("div", { className: "cm:grid cm:grid-cols-3 cm:gap-1", children: [
        /* @__PURE__ */ e(P, { id: `${l}-min`, min: 1, value: t.min_qty, onChange: (o) => a(n, { min_qty: o ?? 1 }) }),
        /* @__PURE__ */ e(P, { min: 1, value: t.max_qty, onChange: (o) => a(n, { max_qty: o }), placeholder: "–" }),
        /* @__PURE__ */ e(P, { min: 1, value: t.qty_step, onChange: (o) => a(n, { qty_step: o ?? 1 }) })
      ] }) })
    ] }),
    r.config.features.inventory && /* @__PURE__ */ m(B, { cols: 4, children: [
      /* @__PURE__ */ e(O, { id: `${l}-track`, label: "Track stock", checked: t.track_stock, onChange: (o) => a(n, { track_stock: o }) }),
      t.track_stock && (i?.track_stock && i.stock_quantity !== null ? /* @__PURE__ */ e(ne, { variantKey: t.id, tab: r, sku: t.sku }) : /* @__PURE__ */ e(f, { label: "Starting stock", htmlFor: `${l}-initial`, children: /* @__PURE__ */ e(P, { id: `${l}-initial`, value: t.initial_stock, onChange: (o) => a(n, { initial_stock: o }) }) })),
      t.track_stock ? /* @__PURE__ */ e(f, { label: "When sold out", htmlFor: `${l}-backorders`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${l}-backorders`,
          value: t.backorders,
          onChange: (o) => a(n, { backorders: o }),
          options: [["no", "Stop selling"], ["allow", "Keep selling (backorder)"], ["notify", "Keep selling, tell customers"]]
        }
      ) }) : /* @__PURE__ */ e(f, { label: "Stock status", htmlFor: `${l}-status`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${l}-status`,
          value: t.stock_status,
          onChange: (o) => a(n, { stock_status: o }),
          options: [["in_stock", "In stock"], ["out_of_stock", "Out of stock"], ["backorder", "On backorder"]]
        }
      ) })
    ] }),
    /* @__PURE__ */ e(f, { label: "Image", htmlFor: `${l}-image`, children: /* @__PURE__ */ e(s, { id: `${l}-image`, value: t.image, types: ["image"], onChange: (o) => a(n, { image: o }) }) })
  ] });
}
function Ce(t) {
  const { value: n, update: a, updateVariant: r, config: s, entryId: l, live: i } = t, { Button: o, Table: k, TableBody: S, TableCell: C, TableHead: h, TableHeader: y, TableRow: _, Switch: u } = D, [v, d] = w.useState(null), c = Object.fromEntries(t.config.attribute_taxonomies.flatMap((g) => g.terms.map((x) => [x.id, x.title]))), b = n.variants[0] ?? { ...J, id: j() }, N = (g = n.options) => a({ options: g, variants: he(g, n.variants, { ...b, initial_stock: null, image: null }, s.max_variants) });
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ e(
      A,
      {
        title: "Options",
        description: `Up to ${s.max_options} options, such as size and color. Variants are made for every combination.`,
        actions: n.options.length < s.max_options && /* @__PURE__ */ e(o, { type: "button", variant: "outline", size: "sm", onClick: () => a({ options: [...n.options, { id: j(), name: "", taxonomy: null, values: [] }] }), children: "Add option" }),
        children: n.options.map((g, x) => /* @__PURE__ */ e(
          xe,
          {
            option: g,
            config: s,
            path: `${t.path}-o${x}`,
            onChange: (p) => N(n.options.map(($, F) => F === x ? p : $)),
            onRemove: () => N(n.options.filter((p, $) => $ !== x))
          },
          g.id
        ))
      }
    ),
    /* @__PURE__ */ m(
      A,
      {
        title: `Variants (${n.variants.length})`,
        description: "Each has its own SKU, price and stock. Switch one off to stop selling it without losing it.",
        actions: /* @__PURE__ */ e(o, { type: "button", variant: "outline", size: "sm", onClick: () => N(), children: "Regenerate" }),
        children: [
          n.options.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: "Add an option with values to create variants." }) : /* @__PURE__ */ e("div", { className: "cm:overflow-x-auto cm:rounded-md cm:border", children: /* @__PURE__ */ m(k, { children: [
            /* @__PURE__ */ e(y, { children: /* @__PURE__ */ m(_, { children: [
              /* @__PURE__ */ e(h, { children: "Variant" }),
              /* @__PURE__ */ e(h, { children: "SKU" }),
              /* @__PURE__ */ e(h, { children: "Price" }),
              /* @__PURE__ */ e(h, { children: "Compare-at" }),
              s.features.inventory && /* @__PURE__ */ e(h, { children: "Stock" }),
              /* @__PURE__ */ e(h, { children: "On sale" }),
              /* @__PURE__ */ e(h, {})
            ] }) }),
            /* @__PURE__ */ e(S, { children: n.variants.map((g, x) => {
              const p = i?.variants[g.id];
              return /* @__PURE__ */ m(w.Fragment, { children: [
                /* @__PURE__ */ m(_, { className: g.active ? "" : "cm:opacity-60", children: [
                  /* @__PURE__ */ e(C, { className: "cm:font-medium cm:whitespace-nowrap", children: ee(n.options, g, c) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-36", children: /* @__PURE__ */ e(te, { value: g.sku, entryId: l, onChange: ($) => r(x, { sku: $ }) }) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-32", children: /* @__PURE__ */ e(L, { value: g.price, placeholder: "On request", onChange: ($) => r(x, { price: $ }) }) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-32", children: /* @__PURE__ */ e(L, { value: g.compare_at_price, onChange: ($) => r(x, { compare_at_price: $ }) }) }),
                  s.features.inventory && /* @__PURE__ */ e(C, { className: "cm:whitespace-nowrap cm:text-sm", children: g.track_stock ? p?.stock_quantity ?? g.initial_stock ?? 0 : /* @__PURE__ */ e(se, { children: g.stock_status.replace("_", " ") }) }),
                  /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(u, { checked: g.active, "aria-label": "Sell this variant", onCheckedChange: ($) => r(x, { active: $ }) }) }),
                  /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(o, { type: "button", variant: "ghost", size: "sm", "aria-expanded": v === g.id, onClick: () => d(v === g.id ? null : g.id), children: v === g.id ? "Close" : "More" }) })
                ] }),
                v === g.id && /* @__PURE__ */ e(_, { children: /* @__PURE__ */ e(C, { colSpan: 7, className: "cm:p-0", children: /* @__PURE__ */ e(we, { variant: g, index: x, updateVariant: r, tab: t }) }) })
              ] }, g.id);
            }) })
          ] }) }),
          G(n.variants).length > 0 && /* @__PURE__ */ m("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            "Prices from ",
            H(Math.min(...G(n.variants))),
            " to ",
            H(Math.max(...G(n.variants))),
            ".",
            G(n.variants).length < n.variants.length && " Variants without a price are on request."
          ] })
        ]
      }
    )
  ] });
}
function Ne(t) {
  const n = t ?? {}, a = (n.variants?.length ? n.variants : [{ ...J, id: j() }]).map((r) => ({ ...J, ...r, id: r.id ?? j() }));
  return {
    type: n.type ?? "simple",
    purchase_mode: n.purchase_mode ?? "default",
    external_links: n.external_links ?? [],
    requires_shipping: !n.downloadable && !n.gift_card && (n.requires_shipping ?? !0),
    downloadable: n.downloadable ?? !1,
    gift_card: n.gift_card ?? !1,
    featured: n.featured ?? !1,
    tax_class: n.tax_class ?? null,
    options: n.options ?? [],
    variants: a,
    bundle: n.bundle ?? null,
    downloads: n.downloads ?? [],
    delivery: n.delivery ?? null,
    tiers: n.tiers ?? []
  };
}
function Fe({ field: t, value: n, onChange: a, errors: r, id: s = "data-product" }) {
  ce();
  const l = t.config ?? {}, i = Ne(n), { props: o } = de.usePage(), k = o.entry?.id ?? null, [S, C] = w.useState(), [h, y] = w.useState(null);
  w.useEffect(() => {
    if (!k) return;
    const p = new AbortController();
    return K(R(`commerce/api/products/${k}`), { signal: p.signal }).then(($) => {
      p.signal.aborted || (y($.data), C($.purchase_default));
    }).catch(() => {
    }), () => p.abort();
  }, [k, o.entry]);
  const _ = (p) => {
    const $ = { ...i, ...p };
    $.downloadable && ($.requires_shipping = !1), p.type && p.type !== "variable" && ($.options = [], $.variants = [{ ...$.variants[0], options: {} }]), p.type === "bundle" && !$.bundle && ($.bundle = { pricing: "fixed", value: 0, items: [] }), a($);
  }, u = (p, $) => _({ variants: i.variants.map((F, U) => U === p ? { ...F, ...$ } : F) }), v = [{ key: "general", label: "General", render: (p) => /* @__PURE__ */ e(ve, { ...p }) }];
  i.type === "variable" && v.push({ key: "variants", label: "Variants", render: (p) => /* @__PURE__ */ e(Ce, { ...p }) }), i.type === "bundle" && v.push({ key: "bundle", label: "Bundle", render: (p) => /* @__PURE__ */ e(ge, { ...p }) }), i.type !== "variable" && (l.features?.inventory ?? !0) && v.push({ key: "inventory", label: "Inventory", render: (p) => /* @__PURE__ */ e(ye, { ...p }) }), i.requires_shipping && v.push({ key: "shipping", label: "Shipping", render: (p) => /* @__PURE__ */ e($e, { ...p }) }), (l.features?.pricing_rules !== !1 || i.tiers.length > 0) && v.push({ key: "pricing", label: "Bulk pricing", render: (p) => /* @__PURE__ */ e(_e, { ...p }) }), i.downloadable && v.push({ key: "digital", label: "Digital", render: (p) => /* @__PURE__ */ e(be, { ...p }) });
  for (const [p, $] of Object.entries(me.productTabs()))
    v.push({ key: `ext-${p}`, label: $.label ?? p, render: (F) => /* @__PURE__ */ e($, { ...F }) });
  const [d, c] = w.useState("general"), b = v.find((p) => p.key === d) ?? v[0], N = r?.[""], g = (p, $, F) => {
    y((U) => {
      const q = U?.variants[p];
      return !U || !q || q.id !== $ ? U : { ...U, variants: { ...U.variants, [p]: { ...q, stock_quantity: F } } };
    });
  }, x = { value: i, update: _, updateVariant: u, config: l, live: h, purchaseDefault: S ?? l.purchase_default, updateLiveStock: g, entryId: k, path: s };
  return /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-5", children: [
    h?.sync_status === "failed" && /* @__PURE__ */ m("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: [
      "The published version couldn't be applied to the store, so it can't be bought: ",
      h.sync_error,
      ". Fix it and publish again."
    ] }),
    N && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: N }),
    /* @__PURE__ */ e("div", { role: "tablist", "aria-label": "Product data", className: "cm:flex cm:flex-wrap cm:gap-x-2 cm:border-b", children: v.map((p) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        id: `${s}-tab-${p.key}`,
        role: "tab",
        "aria-controls": `${s}-panel`,
        "aria-selected": p.key === b.key,
        onClick: () => c(p.key),
        className: V("cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm", p.key === b.key ? "cm:border-primary cm:font-medium" : "cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground"),
        children: p.label
      },
      p.key
    )) }),
    /* @__PURE__ */ e("div", { id: `${s}-panel`, role: "tabpanel", "aria-labelledby": `${s}-tab-${b.key}`, children: b.render(x) })
  ] });
}
export {
  Fe as default
};
