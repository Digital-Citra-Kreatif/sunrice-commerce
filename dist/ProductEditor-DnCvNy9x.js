import { b as e, p as Q, j as d, c as D, M as ae, R as N, H as V, I as X, l as G, a as E, g as R, t as re, J as se, L as W, N as L, S as oe, n as ce, d as de, i as me, e as ue } from "./main-who-vo3-.js";
function O() {
  return (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`).replace(/-/g, "").slice(0, 32);
}
function Y(t) {
  return Object.keys(t).sort().map((n) => `${n}=${t[n]}`).join("|");
}
function he(t) {
  let n = [{}];
  for (const i of t) {
    if (i.values.length === 0) return [];
    const r = [];
    for (const s of n)
      for (const l of i.values)
        r.push({ ...s, [i.id]: l.id });
    n = r;
  }
  return t.length === 0 ? [] : n;
}
function pe(t, n, i, r = 100) {
  const s = new Map(n.map((l) => [Y(l.options), l]));
  return he(t).slice(0, r).map((l) => {
    const a = s.get(Y(l));
    return a ? { ...a, options: l } : { ...i, id: O(), sku: null, options: l, active: !0, price: i.price ?? 0 };
  });
}
function ee(t, n, i = {}) {
  return t.map((r) => {
    const s = r.values.find((l) => l.id === n.options[r.id]);
    return s ? s.label ?? (s.term_id ? i[s.term_id] ?? `#${s.term_id}` : "?") : "?";
  }).join(" / ");
}
function b({ label: t, hint: n, children: i, htmlFor: r, className: s }) {
  const { Label: l } = D;
  return /* @__PURE__ */ d("div", { className: Q("cm:grid cm:content-start cm:gap-1.5", s), children: [
    /* @__PURE__ */ e(l, { htmlFor: r, children: t }),
    i,
    n && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: n })
  ] });
}
function P({ children: t, cols: n = 3 }) {
  return /* @__PURE__ */ e("div", { className: Q("cm:grid cm:items-start cm:gap-4", { 2: "cm:sm:grid-cols-2", 3: "cm:sm:grid-cols-2 cm:lg:grid-cols-3", 4: "cm:sm:grid-cols-2 cm:lg:grid-cols-4" }[n]), children: t });
}
function j({ id: t, value: n, onChange: i, min: r = 0, placeholder: s }) {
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
      onChange: (a) => i(a.target.value === "" ? null : Math.round(Number(a.target.value)))
    }
  );
}
function K({ id: t, value: n, onChange: i, unit: r, placeholder: s }) {
  const { Input: l } = D, [a, o] = N.useState(() => V(n, r));
  return N.useEffect(() => {
    X(a, r) !== n && o(V(n, r));
  }, [n, r]), /* @__PURE__ */ e(
    l,
    {
      id: t,
      type: "text",
      inputMode: "decimal",
      value: a,
      placeholder: s,
      onChange: (h) => {
        o(h.target.value), i(X(h.target.value, r));
      }
    }
  );
}
function z({ id: t, value: n, onChange: i, placeholder: r, onBlur: s }) {
  const { Input: l } = D;
  return /* @__PURE__ */ e(
    l,
    {
      id: t,
      value: n ?? "",
      placeholder: r,
      onBlur: s,
      onChange: (a) => i(a.target.value === "" ? null : a.target.value)
    }
  );
}
function B({ id: t, value: n, onChange: i, nullable: r = !0, placeholder: s }) {
  return /* @__PURE__ */ e(ae, { id: t, value: n, allowNull: r, onChange: i, placeholder: s });
}
function U({ id: t, label: n, checked: i, onChange: r, hint: s, disabled: l = !1 }) {
  const { Switch: a, Label: o } = D;
  return /* @__PURE__ */ d("div", { className: "cm:flex cm:items-start cm:gap-3", children: [
    /* @__PURE__ */ e(a, { id: t, disabled: l, checked: i, onCheckedChange: r }),
    /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-0.5", children: [
      /* @__PURE__ */ e(o, { htmlFor: t, children: n }),
      s && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: s })
    ] })
  ] });
}
const ge = "cm:h-10 cm:w-full cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm";
function I({ id: t, value: n, onChange: i, options: r }) {
  return /* @__PURE__ */ e("select", { id: t, className: ge, value: n, onChange: (s) => i(s.target.value), children: r.map(([s, l]) => /* @__PURE__ */ e("option", { value: s, children: l }, s)) });
}
function A({ title: t, description: n, children: i, actions: r }) {
  return /* @__PURE__ */ d("section", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ d("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-0.5", children: [
        /* @__PURE__ */ e("h3", { className: "cm:text-sm cm:font-semibold", children: t }),
        n && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: n })
      ] }),
      r
    ] }),
    i
  ] });
}
function fe({ value: t, update: n, path: i }) {
  const { Button: r, Input: s } = D, l = t.bundle ?? { pricing: "fixed", value: 0, items: [] }, [a, o] = N.useState({}), [h, y] = N.useState(""), [C, g] = N.useState([]), _ = l.items.map((c) => c.variant_id).filter((c) => !!c);
  N.useEffect(() => {
    const c = _.filter((p) => !(p in a));
    if (c.length === 0) return;
    const x = Object.fromEntries(c.map((p) => [p, null]));
    G(E(`commerce/api/variants?bundle_components=1&${c.map((p) => `ids[]=${p}`).join("&")}`)).then((p) => o((w) => ({ ...w, ...x, ...Object.fromEntries(p.data.map((m) => [m.id, m])) }))).catch(() => o((p) => ({ ...p, ...x })));
  }, [_.join(",")]), N.useEffect(() => {
    if (h.trim().length < 2) return g([]);
    const c = setTimeout(() => G(E(`commerce/api/variants?q=${encodeURIComponent(h)}`)).then((x) => g(x.data)).catch(() => {
    }), 250);
    return () => clearTimeout(c);
  }, [h]);
  const $ = (c) => n({ bundle: { ...l, ...c } }), u = l.items.reduce((c, x) => c + (a[x.variant_id ?? 0]?.price ?? 0) * x.quantity, 0), v = l.items.length > 0 && l.items.every((c) => a[c.variant_id ?? 0]?.available), S = l.pricing === "percent_off" ? Math.floor((u * l.value + 5e3) / 1e4) : l.pricing === "amount_off" ? l.value : 0, f = Math.max(0, u - S);
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ d(A, { title: "Products in the bundle", description: "Bundles take their stock from these products.", children: [
      l.items.map((c, x) => {
        const p = c.variant_id ? a[c.variant_id] : null;
        return /* @__PURE__ */ d("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ d("div", { className: "cm:flex-1 cm:text-sm", children: [
            /* @__PURE__ */ e("span", { children: p?.label || (p === void 0 ? "Loading product…" : "Unavailable product") }),
            p?.available === !1 && !c.choose && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-destructive", children: "Replace this unavailable variant to sell the bundle." }),
            /* @__PURE__ */ e("div", { className: "cm:mt-2", children: /* @__PURE__ */ e(
              U,
              {
                id: `${i}-bundle-choose-${x}`,
                label: "Shopper picks the variant",
                checked: !!c.choose,
                hint: "They choose another variant of this product (a finish, a size); this one is picked when they don't.",
                onChange: (w) => $({ items: l.items.map((m, k) => k === x ? { ...m, choose: w } : m) })
              }
            ) })
          ] }),
          /* @__PURE__ */ d("div", { className: "cm:grid cm:w-24 cm:gap-1", children: [
            /* @__PURE__ */ e("label", { htmlFor: `${i}-bundle-qty-${x}`, className: "cm:text-xs cm:text-muted-foreground", children: "Quantity" }),
            /* @__PURE__ */ e(j, { id: `${i}-bundle-qty-${x}`, min: 1, value: c.quantity, onChange: (w) => $({ items: l.items.map((m, k) => k === x ? { ...m, quantity: w ?? 1 } : m) }) })
          ] }),
          /* @__PURE__ */ e(r, { type: "button", variant: "ghost", size: "sm", onClick: () => $({ items: l.items.filter((w, m) => m !== x) }), children: "Remove" })
        ] }, x);
      }),
      /* @__PURE__ */ d("div", { className: "cm:relative", children: [
        /* @__PURE__ */ e(s, { value: h, placeholder: "Search products or SKUs to add…", "aria-label": "Add a product to the bundle", onChange: (c) => y(c.target.value) }),
        C.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: C.map((c) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted",
            onClick: () => {
              o((x) => ({ ...x, [c.id]: c })), $({ items: [...l.items, { variant_id: c.id, quantity: 1 }] }), y("");
            },
            children: [
              /* @__PURE__ */ d("span", { children: [
                c.label,
                c.sku && /* @__PURE__ */ d("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  c.sku
                ] })
              ] }),
              /* @__PURE__ */ e("span", { children: R(c.price) })
            ]
          }
        ) }, c.id)) })
      ] })
    ] }),
    /* @__PURE__ */ d(A, { title: "Bundle price", description: v ? `The products cost ${R(u)} together.` : "Add available products to see the combined price.", children: [
      /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(b, { label: "Price", htmlFor: `${i}-bundle-pricing`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${i}-bundle-pricing`,
            value: l.pricing,
            onChange: (c) => $({ pricing: c, value: 0 }),
            options: [["fixed", "Its own price (General tab)"], ["percent_off", "Total minus a percentage"], ["amount_off", "Total minus an amount"]]
          }
        ) }),
        l.pricing === "percent_off" && /* @__PURE__ */ e(b, { label: "Percent off", htmlFor: `${i}-bundle-value`, children: /* @__PURE__ */ e(j, { id: `${i}-bundle-value`, value: l.value / 100, onChange: (c) => $({ value: Math.round((c ?? 0) * 100) }) }) }),
        l.pricing === "amount_off" && /* @__PURE__ */ e(b, { label: "Amount off", htmlFor: `${i}-bundle-value`, children: /* @__PURE__ */ e(B, { id: `${i}-bundle-value`, value: l.value, nullable: !1, onChange: (c) => $({ value: c ?? 0 }) }) })
      ] }),
      v && l.pricing !== "fixed" && /* @__PURE__ */ d("p", { className: "cm:text-sm", "data-bundle-result": !0, children: [
        "Shoppers pay ",
        /* @__PURE__ */ e("strong", { children: R(f) }),
        u - f > 0 && /* @__PURE__ */ d("span", { className: "cm:text-muted-foreground", children: [
          " (they save ",
          R(u - f),
          ")"
        ] }),
        "."
      ] })
    ] })
  ] });
}
function be() {
  return decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? "");
}
function ve({ value: t, update: n, path: i }) {
  const { Button: r } = D, [s, l] = N.useState(!1), a = N.useRef(null), o = t.delivery ?? { modes: ["link", "account"], download_limit: null, expiry_days: null }, h = (g) => n({ delivery: { ...o, ...g } }), y = (g, _) => n({ downloads: t.downloads.map(($, u) => u === g ? { ...$, ..._ } : $) }), C = async (g) => {
    if (g?.length) {
      l(!0);
      try {
        const _ = [];
        for (const $ of Array.from(g)) {
          const u = new FormData();
          u.append("file", $);
          const v = await fetch(E("commerce/api/downloads"), { method: "POST", body: u, headers: { "X-XSRF-TOKEN": be(), Accept: "application/json" }, credentials: "same-origin" }), S = await v.json();
          if (!v.ok) throw new Error(S.message ?? "Upload failed");
          _.push({ id: O(), type: "file", file_id: S.data.id, url: null, name: $.name.replace(/\.[^.]+$/, ""), file: S.data });
        }
        n({ downloads: [...t.downloads, ..._] });
      } catch (_) {
        re.error(_ instanceof Error ? _.message : "Upload failed");
      } finally {
        l(!1), a.current && (a.current.value = "");
      }
    }
  };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ d(
      A,
      {
        title: "Files and links",
        description: "Files are stored privately and only served to customers who bought them.",
        actions: /* @__PURE__ */ d("div", { className: "cm:flex cm:gap-2", children: [
          /* @__PURE__ */ e(r, { type: "button", variant: "outline", size: "sm", disabled: s, onClick: () => a.current?.click(), children: s ? "Uploading…" : "Upload file" }),
          /* @__PURE__ */ e(r, { type: "button", variant: "outline", size: "sm", onClick: () => n({ downloads: [...t.downloads, { id: O(), type: "url", file_id: null, url: null, name: "" }] }), children: "Add link" }),
          /* @__PURE__ */ e("input", { ref: a, type: "file", multiple: !0, hidden: !0, onChange: (g) => C(g.target.files) })
        ] }),
        children: [
          t.downloads.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: "No files yet." }),
          t.downloads.map((g, _) => /* @__PURE__ */ d("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(b, { label: "Name", htmlFor: `${i}-dl-${_}`, children: /* @__PURE__ */ e(z, { id: `${i}-dl-${_}`, value: g.name, onChange: ($) => y(_, { name: $ ?? "" }) }) }),
            g.type === "url" ? /* @__PURE__ */ e(b, { label: "Link", htmlFor: `${i}-dl-${_}-url`, children: /* @__PURE__ */ e(z, { id: `${i}-dl-${_}-url`, value: g.url, placeholder: "https://", onChange: ($) => y(_, { url: $ }) }) }) : /* @__PURE__ */ e(b, { label: "File", children: /* @__PURE__ */ e("p", { className: "cm:truncate cm:text-sm cm:text-muted-foreground", children: g.file?.filename ?? `File #${g.file_id}` }) }),
            /* @__PURE__ */ e(r, { type: "button", variant: "ghost", size: "sm", onClick: () => n({ downloads: t.downloads.filter(($, u) => u !== _) }), children: "Remove" })
          ] }, g.id ?? _))
        ]
      }
    ),
    /* @__PURE__ */ d(A, { title: "Delivery", children: [
      /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [["attachment", "Attach files to the email"], ["link", "Download links in the email"], ["account", "Library in My Account"]].map(([g, _]) => /* @__PURE__ */ e(
        U,
        {
          id: `${i}-mode-${g}`,
          label: _,
          checked: o.modes.includes(g),
          onChange: ($) => h({ modes: $ ? [...o.modes, g] : o.modes.filter((u) => u !== g) })
        },
        g
      )) }),
      /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(b, { label: "Downloads per file", htmlFor: `${i}-limit`, hint: "Empty: unlimited.", children: /* @__PURE__ */ e(j, { id: `${i}-limit`, min: 1, value: o.download_limit, onChange: (g) => h({ download_limit: g }) }) }),
        /* @__PURE__ */ e(b, { label: "Links expire after (days)", htmlFor: `${i}-expiry`, hint: "Empty: never.", children: /* @__PURE__ */ e(j, { id: `${i}-expiry`, min: 1, value: o.expiry_days, onChange: (g) => h({ expiry_days: g }) }) })
      ] })
    ] })
  ] });
}
function te({ id: t, value: n, onChange: i, entryId: r }) {
  const [s, l] = N.useState(null);
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ e(z, { id: t, value: n, onChange: (o) => {
      l(null), i(o);
    }, onBlur: () => {
      if (!n) return l(null);
      const o = new URLSearchParams({ sku: n, entry: String(r ?? 0) });
      G(E(`commerce/api/sku-check?${o}`)).then((h) => l(h.available ? null : h.product ?? "another product")).catch(() => l(null));
    } }),
    s && /* @__PURE__ */ d("p", { className: "cm:text-xs cm:text-destructive", children: [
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
function ye({ value: t, update: n, updateVariant: i, config: r, purchaseDefault: s, entryId: l, path: a }) {
  const { Button: o } = D, h = [["simple", "Simple product"]];
  (r.features.variants || t.type === "variable") && h.push(["variable", "Variable product (sizes, colors…)"]), (r.features.bundles || t.type === "bundle") && h.push(["bundle", "Bundle of other products"]);
  const y = t.variants[0], g = t.external_links.some((f) => f.url) ? s?.with_links : s?.without_links, _ = Z.find(([f]) => f === g?.type)?.[1], $ = g?.source_name ? `${g.source} settings (${g.source_name})` : `${g?.source ?? "store"} settings`, u = _ ? `Default · ${_}` : "Default · Inherit settings", v = t.purchase_mode === "default" ? _ ? `Inherited from ${$}.` : "Uses the closest saved setting in brand, category, or store." : "This product overrides the inherited setting.", S = t.purchase_mode === "external" || t.purchase_mode === "default" && s?.with_links.type === "external";
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ d(P, { cols: 2, children: [
      /* @__PURE__ */ e(b, { label: "Product type", htmlFor: `${a}-type`, children: /* @__PURE__ */ e(I, { id: `${a}-type`, value: t.type, options: h, onChange: (f) => n({ type: f }) }) }),
      /* @__PURE__ */ e(b, { label: "Storefront button", htmlFor: `${a}-mode`, hint: v, children: /* @__PURE__ */ e(I, { id: `${a}-mode`, value: t.purchase_mode, options: [["default", u], ...Z], onChange: (f) => n({ purchase_mode: f }) }) })
    ] }),
    t.type !== "variable" && y && /* @__PURE__ */ e(A, { title: "Pricing and SKU", children: /* @__PURE__ */ d(P, { cols: 4, children: [
      /* @__PURE__ */ e(b, { label: "Price", htmlFor: `${a}-price`, hint: "Empty: price on request. Customers ask for a quote and you price it.", children: /* @__PURE__ */ e(B, { id: `${a}-price`, value: y.price, placeholder: "On request", onChange: (f) => i(0, { price: f }) }) }),
      /* @__PURE__ */ e(b, { label: "Compare-at price", htmlFor: `${a}-compare`, hint: "Shown struck through when higher.", children: /* @__PURE__ */ e(B, { id: `${a}-compare`, value: y.compare_at_price, onChange: (f) => i(0, { compare_at_price: f }) }) }),
      /* @__PURE__ */ e(b, { label: "Cost", htmlFor: `${a}-cost`, hint: "For profit reports; never shown.", children: /* @__PURE__ */ e(B, { id: `${a}-cost`, value: y.cost, onChange: (f) => i(0, { cost: f }) }) }),
      /* @__PURE__ */ e(b, { label: "SKU", htmlFor: `${a}-sku`, children: /* @__PURE__ */ e(te, { id: `${a}-sku`, value: y.sku, entryId: l, onChange: (f) => i(0, { sku: f }) }) })
    ] }) }),
    (S || t.external_links.length > 0) && /* @__PURE__ */ e(
      A,
      {
        title: "Links to other shops",
        description: "Buttons such as 'Buy on Tokopedia'.",
        actions: t.external_links.length < 10 && /* @__PURE__ */ e(o, { type: "button", variant: "outline", size: "sm", onClick: () => n({ external_links: [...t.external_links, { preset: "tokopedia", label: null, url: null }] }), children: "Add link" }),
        children: t.external_links.map((f, c) => {
          const x = (p) => n({ external_links: t.external_links.map((w, m) => m === c ? { ...w, ...p } : w) });
          return /* @__PURE__ */ d("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[10rem_1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(b, { label: "Shop", htmlFor: `${a}-link-${c}-preset`, children: /* @__PURE__ */ e(
              I,
              {
                id: `${a}-link-${c}-preset`,
                value: f.preset ?? "",
                onChange: (p) => x({ preset: p || null }),
                options: [...Object.entries(r.link_presets), ["", "Other…"]]
              }
            ) }),
            /* @__PURE__ */ e(b, { label: "Button label", htmlFor: `${a}-link-${c}-label`, children: /* @__PURE__ */ e(z, { id: `${a}-link-${c}-label`, value: f.label, placeholder: f.preset ? `Buy on ${r.link_presets[f.preset]}` : "", onChange: (p) => x({ label: p }) }) }),
            /* @__PURE__ */ e(b, { label: "Link", htmlFor: `${a}-link-${c}-url`, children: /* @__PURE__ */ e(z, { id: `${a}-link-${c}-url`, value: f.url, placeholder: "https://", onChange: (p) => x({ url: p }) }) }),
            /* @__PURE__ */ e(o, { type: "button", variant: "ghost", size: "sm", onClick: () => n({ external_links: t.external_links.filter((p, w) => w !== c) }), children: "Remove" })
          ] }, c);
        })
      }
    ),
    /* @__PURE__ */ e(A, { title: "Fulfillment", children: /* @__PURE__ */ d(P, { cols: 2, children: [
      (r.features.digital || t.downloadable) && /* @__PURE__ */ e(U, { id: `${a}-downloadable`, label: "Downloadable", checked: t.downloadable, onChange: (f) => n({ downloadable: f }), hint: "Deliver files or links after payment." }),
      (r.features.loyalty || t.gift_card) && /* @__PURE__ */ e(
        U,
        {
          id: `${a}-gift-card`,
          label: "Gift card",
          checked: t.gift_card,
          onChange: (f) => n({ gift_card: f }),
          hint: "Paying for it emails a code per unit, worth its price. Customers redeem it for loyalty points in My Account."
        }
      ),
      /* @__PURE__ */ e(
        U,
        {
          id: `${a}-shipping`,
          label: "Needs shipping",
          checked: t.requires_shipping,
          disabled: t.downloadable || t.gift_card,
          onChange: (f) => n({ requires_shipping: f }),
          hint: t.downloadable ? "Downloads are delivered digitally." : t.gift_card ? "Gift cards are sent by email." : "Turn off for services or other items without delivery."
        }
      )
    ] }) }),
    /* @__PURE__ */ e(A, { title: "Catalog and tax", children: /* @__PURE__ */ d(P, { cols: 2, children: [
      r.features.taxes && /* @__PURE__ */ e(b, { label: "Tax class", htmlFor: `${a}-tax`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${a}-tax`,
          value: t.tax_class ?? "",
          onChange: (f) => n({ tax_class: f || null }),
          options: [["", "Standard"], ...r.tax_classes.filter((f) => f !== "standard").map((f) => [f, se(f)])]
        }
      ) }),
      /* @__PURE__ */ e(U, { id: `${a}-featured`, label: "Featured", checked: t.featured, onChange: (f) => n({ featured: f }), hint: "Shown first when sorting by featured." })
    ] }) })
  ] });
}
function ne({ variantKey: t, tab: n, sku: i }) {
  const r = n.live?.variants[t], s = n.live?.stock_adjustment?.reasons, [l, a] = N.useState(!1), { Button: o } = D;
  return !r || r.stock_quantity === null ? null : /* @__PURE__ */ d(b, { label: "In stock", children: [
    /* @__PURE__ */ d("div", { className: "cm:flex cm:min-h-10 cm:flex-wrap cm:items-center cm:gap-x-3 cm:gap-y-1", children: [
      /* @__PURE__ */ e("strong", { className: "cm:text-lg cm:tabular-nums", "aria-live": "polite", children: r.stock_quantity }),
      s && /* @__PURE__ */ e(o, { type: "button", size: "sm", variant: "outline", onClick: () => a(!0), children: "Adjust stock" })
    ] }),
    l && s && /* @__PURE__ */ e(
      ke,
      {
        id: r.id,
        stock: r.stock_quantity,
        sku: i,
        reasons: s,
        onClose: () => a(!1),
        onAdjusted: (h) => n.updateLiveStock(t, r.id, h)
      },
      r.id
    )
  ] });
}
function ke({ id: t, stock: n, sku: i, reasons: r, onClose: s, onAdjusted: l }) {
  const { Button: a, Dialog: o, DialogContent: h, DialogDescription: y, DialogFooter: C, DialogHeader: g, DialogTitle: _, Input: $ } = D, [u, v] = N.useState("add"), [S, f] = N.useState(""), [c, x] = N.useState(r[0]), [p, w] = N.useState(null), [m, k] = N.useState(""), [F, M] = N.useState(!1), q = N.useId();
  async function le(T) {
    if (T.preventDefault(), T.stopPropagation(), !(F || m || S === "")) {
      M(!0), k("");
      try {
        const ie = await G(E(`commerce/inventory/${t}/adjust`), {
          method: "POST",
          signal: AbortSignal.timeout(15e3),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: u, quantity: Number(S), reason: c, note: p })
        });
        l(ie.stock_quantity), s();
      } catch {
        k("The adjustment could not be confirmed. Check the current stock in Inventory before retrying.");
      } finally {
        M(!1);
      }
    }
  }
  return /* @__PURE__ */ e(o, { open: !0, onOpenChange: (T) => {
    !T && !F && s();
  }, children: /* @__PURE__ */ d(h, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ d(g, { children: [
      /* @__PURE__ */ e(_, { children: "Adjust stock" }),
      /* @__PURE__ */ d(y, { children: [
        i ? `${i} · ` : "",
        "Current stock: ",
        n,
        ". This saves immediately and records a stock movement."
      ] })
    ] }),
    /* @__PURE__ */ d("form", { id: q, className: "cm:grid cm:gap-4", onSubmit: le, children: [
      /* @__PURE__ */ d("div", { className: "cm:grid cm:items-start cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(b, { label: "Adjustment", htmlFor: `${q}-mode`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${q}-mode`,
            value: u,
            onChange: (T) => {
              v(T), f("");
            },
            options: [["add", "Add or remove units"], ["set", "Set total stock"]]
          }
        ) }),
        /* @__PURE__ */ e(b, { label: u === "set" ? "New stock total" : "Units (+/−)", htmlFor: `${q}-quantity`, children: /* @__PURE__ */ e(
          $,
          {
            id: `${q}-quantity`,
            type: "number",
            inputMode: "numeric",
            required: !0,
            min: u === "set" ? 0 : -1e6,
            max: 1e6,
            step: 1,
            value: S,
            onChange: (T) => f(T.target.value)
          }
        ) }),
        /* @__PURE__ */ e(b, { label: "Reason", htmlFor: `${q}-reason`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${q}-reason`,
            value: c,
            onChange: x,
            options: r.map((T) => [T, T[0].toUpperCase() + T.slice(1)])
          }
        ) }),
        /* @__PURE__ */ e(b, { label: "Note (optional)", htmlFor: `${q}-note`, children: /* @__PURE__ */ e($, { id: `${q}-note`, value: p ?? "", maxLength: 255, onChange: (T) => w(T.target.value || null) }) })
      ] }),
      m && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: m })
    ] }),
    /* @__PURE__ */ d(C, { children: [
      /* @__PURE__ */ e(a, { type: "button", variant: "ghost", disabled: F, onClick: s, children: "Cancel" }),
      /* @__PURE__ */ e(a, { type: "submit", form: q, disabled: F || S === "" || !!m, children: F ? "Saving…" : "Save adjustment" })
    ] })
  ] }) });
}
function _e(t) {
  const { value: n, updateVariant: i, live: r, path: s } = t, l = n.variants[0];
  if (!l) return null;
  const a = r?.variants[l.id];
  return /* @__PURE__ */ d(A, { title: "Stock", children: [
    /* @__PURE__ */ e(
      U,
      {
        id: `${s}-track`,
        label: "Track stock",
        checked: l.track_stock,
        onChange: (o) => i(0, { track_stock: o }),
        hint: "Reduce stock when an order is placed and restore it when the order is cancelled."
      }
    ),
    l.track_stock ? /* @__PURE__ */ d(P, { cols: 3, children: [
      a?.track_stock && a.stock_quantity !== null ? /* @__PURE__ */ e(ne, { variantKey: l.id, tab: t, sku: l.sku }) : /* @__PURE__ */ e(b, { label: "Starting stock", htmlFor: `${s}-initial`, hint: "Set once, when the product is published.", children: /* @__PURE__ */ e(j, { id: `${s}-initial`, value: l.initial_stock, onChange: (o) => i(0, { initial_stock: o }) }) }),
      /* @__PURE__ */ e(b, { label: "When sold out", htmlFor: `${s}-backorders`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${s}-backorders`,
          value: l.backorders,
          onChange: (o) => i(0, { backorders: o }),
          options: [["no", "Stop selling"], ["allow", "Keep selling (backorder)"], ["notify", "Keep selling, tell customers"]]
        }
      ) }),
      /* @__PURE__ */ e(b, { label: "Low stock at", htmlFor: `${s}-low`, hint: "Empty: the store's setting.", children: /* @__PURE__ */ e(j, { id: `${s}-low`, value: l.low_stock_threshold, onChange: (o) => i(0, { low_stock_threshold: o }) }) })
    ] }) : /* @__PURE__ */ e(b, { label: "Stock status", htmlFor: `${s}-status`, children: /* @__PURE__ */ e(
      I,
      {
        id: `${s}-status`,
        value: l.stock_status,
        onChange: (o) => i(0, { stock_status: o }),
        options: [["in_stock", "In stock"], ["out_of_stock", "Out of stock"], ["backorder", "On backorder"]]
      }
    ) })
  ] });
}
function $e({ value: t, update: n, path: i, config: r }) {
  const { Button: s } = D, l = Object.fromEntries((r.attribute_taxonomies ?? []).flatMap((o) => o.terms.map((h) => [h.id, h.title]))), a = (o, h) => n({ tiers: t.tiers.map((y, C) => C === o ? { ...y, ...h } : y) });
  return /* @__PURE__ */ d(
    A,
    {
      title: "Bulk prices",
      description: "Lower unit prices for larger quantities. The best matching tier applies.",
      actions: t.tiers.length < 20 && /* @__PURE__ */ e(
        s,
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
        t.tiers.map((o, h) => /* @__PURE__ */ d("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[8rem_12rem_1fr_1fr_auto]", children: [
          /* @__PURE__ */ e(b, { label: "From (units)", htmlFor: `${i}-tier-${h}-min`, children: /* @__PURE__ */ e(j, { id: `${i}-tier-${h}-min`, min: 2, value: o.min_qty, onChange: (y) => a(h, { min_qty: y ?? 2 }) }) }),
          /* @__PURE__ */ e(b, { label: "Price", htmlFor: `${i}-tier-${h}-type`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${i}-tier-${h}-type`,
              value: o.type,
              onChange: (y) => a(h, { type: y, value: 0 }),
              options: [["percent_off", "Percent off"], ["amount_off", "Amount off per unit"], ["fixed_price", "Fixed unit price"]]
            }
          ) }),
          /* @__PURE__ */ e(b, { label: o.type === "percent_off" ? "Percent" : "Amount", htmlFor: `${i}-tier-${h}-value`, children: o.type === "percent_off" ? /* @__PURE__ */ e(j, { id: `${i}-tier-${h}-value`, value: o.value / 100, onChange: (y) => a(h, { value: Math.round((y ?? 0) * 100) }) }) : /* @__PURE__ */ e(B, { id: `${i}-tier-${h}-value`, value: o.value, nullable: !1, onChange: (y) => a(h, { value: y ?? 0 }) }) }),
          /* @__PURE__ */ e(b, { label: "For", htmlFor: `${i}-tier-${h}-variant`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${i}-tier-${h}-variant`,
              value: o.variant ?? "",
              onChange: (y) => a(h, { variant: y || null }),
              options: [["", "All variants"], ...t.type === "variable" ? t.variants.map((y) => [y.id, ee(t.options, y, l)]) : []]
            }
          ) }),
          /* @__PURE__ */ e(s, { type: "button", variant: "ghost", size: "sm", onClick: () => n({ tiers: t.tiers.filter((y, C) => C !== h) }), children: "Remove" })
        ] }, h))
      ]
    }
  );
}
function xe({ value: t, update: n, updateVariant: i, path: r }) {
  const s = t.variants[0];
  if (!s) return null;
  const l = (a) => t.type === "variable" ? n({ variants: t.variants.map((o) => ({ ...o, ...a })) }) : i(0, a);
  return /* @__PURE__ */ e(A, { title: "Package", description: t.type === "variable" ? "Applies to every variant; a variant can have its own weight under More." : "Used for shipping rates.", children: /* @__PURE__ */ d(P, { cols: 4, children: [
    /* @__PURE__ */ e(b, { label: `Weight (${W()})`, htmlFor: `${r}-weight`, children: /* @__PURE__ */ e(K, { id: `${r}-weight`, unit: W(), value: s.weight, onChange: (a) => l({ weight: a }) }) }),
    /* @__PURE__ */ e(b, { label: `Length (${L()})`, htmlFor: `${r}-length`, children: /* @__PURE__ */ e(K, { id: `${r}-length`, unit: L(), value: s.length, onChange: (a) => l({ length: a }) }) }),
    /* @__PURE__ */ e(b, { label: `Width (${L()})`, htmlFor: `${r}-width`, children: /* @__PURE__ */ e(K, { id: `${r}-width`, unit: L(), value: s.width, onChange: (a) => l({ width: a }) }) }),
    /* @__PURE__ */ e(b, { label: `Height (${L()})`, htmlFor: `${r}-height`, children: /* @__PURE__ */ e(K, { id: `${r}-height`, unit: L(), value: s.height, onChange: (a) => l({ height: a }) }) })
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
}, H = (t) => t.flatMap((n) => n.price === null ? [] : [n.price]);
function we({ option: t, onChange: n, onRemove: i, config: r, path: s }) {
  const { Button: l, Input: a, Badge: o } = D, [h, y] = N.useState(""), C = () => {
    const u = h.split(",").map((v) => v.trim()).filter(Boolean).filter((v) => !t.values.some((S) => (S.label ?? "").toLowerCase() === v.toLowerCase()));
    u.length && n({ ...t, values: [...t.values, ...u.map((v) => ({ id: O(), label: v }))] }), y("");
  }, g = r.attribute_taxonomies.find((u) => u.handle === t.taxonomy)?.title.slice(0, 60), _ = (u) => {
    const v = r.attribute_taxonomies.find((f) => f.handle === u)?.title.slice(0, 60), S = t.name.trim() === "" || t.name === g;
    n({ ...t, name: S ? v ?? "" : t.name, taxonomy: u || null, values: [] });
  }, $ = t.values.map((u) => u.term_id).filter((u) => !!u);
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3", children: [
    /* @__PURE__ */ d("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]", children: [
      r.attribute_taxonomies.length > 0 && /* @__PURE__ */ e(b, { label: "Values from", htmlFor: `${s}-source`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${s}-source`,
          value: t.taxonomy ?? "",
          onChange: _,
          options: [["", "Custom values"], ...r.attribute_taxonomies.map((u) => [u.handle, u.title])]
        }
      ) }),
      /* @__PURE__ */ e(b, { label: "Option name", htmlFor: `${s}-name`, children: /* @__PURE__ */ e(
        a,
        {
          id: `${s}-name`,
          value: t.name,
          placeholder: g ?? "e.g. Size",
          onChange: (u) => n({ ...t, name: u.target.value })
        }
      ) }),
      /* @__PURE__ */ e(l, { type: "button", variant: "ghost", size: "sm", onClick: i, children: "Remove option" })
    ] }),
    t.taxonomy ? /* @__PURE__ */ e(
      ce,
      {
        fields: [{ handle: "terms", type: "terms", label: "Values", config: {
          multiple: !0,
          options: (r.attribute_taxonomies.find((u) => u.handle === t.taxonomy)?.terms ?? []).map((u) => ({ value: String(u.id), label: u.title }))
        } }],
        values: { terms: $ },
        pathPrefix: `${s}-terms`,
        onChange: (u) => {
          const v = u.terms ?? [], S = t.values.filter((c) => c.term_id && v.includes(c.term_id)), f = v.filter((c) => !S.some((x) => x.term_id === c)).map((c) => ({ id: O(), term_id: c }));
          n({ ...t, values: [...S, ...f] });
        }
      }
    ) : /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-2", children: [
      /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: t.values.map((u) => /* @__PURE__ */ d(o, { variant: "secondary", className: "cm:gap-1", children: [
        u.label,
        /* @__PURE__ */ e("button", { type: "button", "aria-label": `Remove ${u.label}`, onClick: () => n({ ...t, values: t.values.filter((v) => v.id !== u.id) }), children: "×" })
      ] }, u.id)) }),
      /* @__PURE__ */ d("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ e(
          a,
          {
            value: h,
            placeholder: "S, M, L",
            "aria-label": `Add values to ${t.name || "option"}`,
            onChange: (u) => y(u.target.value),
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
function Ce({ variant: t, index: n, updateVariant: i, tab: r }) {
  const { MediaPickerInput: s } = D, l = `${r.path}-v${n}`, a = r.live?.variants[t.id];
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4", children: [
    /* @__PURE__ */ d(P, { cols: 4, children: [
      /* @__PURE__ */ e(b, { label: "Cost", htmlFor: `${l}-cost`, children: /* @__PURE__ */ e(B, { id: `${l}-cost`, value: t.cost, onChange: (o) => i(n, { cost: o }) }) }),
      /* @__PURE__ */ e(b, { label: "Barcode", htmlFor: `${l}-barcode`, children: /* @__PURE__ */ e(z, { id: `${l}-barcode`, value: t.barcode, onChange: (o) => i(n, { barcode: o }) }) }),
      /* @__PURE__ */ e(b, { label: `Weight (${W()})`, htmlFor: `${l}-weight`, children: /* @__PURE__ */ e(K, { id: `${l}-weight`, unit: W(), value: t.weight, onChange: (o) => i(n, { weight: o }), placeholder: "Product's" }) }),
      /* @__PURE__ */ e(b, { label: "Min / max / step", htmlFor: `${l}-min`, children: /* @__PURE__ */ d("div", { className: "cm:grid cm:grid-cols-3 cm:gap-1", children: [
        /* @__PURE__ */ e(j, { id: `${l}-min`, min: 1, value: t.min_qty, onChange: (o) => i(n, { min_qty: o ?? 1 }) }),
        /* @__PURE__ */ e(j, { min: 1, value: t.max_qty, onChange: (o) => i(n, { max_qty: o }), placeholder: "–" }),
        /* @__PURE__ */ e(j, { min: 1, value: t.qty_step, onChange: (o) => i(n, { qty_step: o ?? 1 }) })
      ] }) })
    ] }),
    r.config.features.inventory && /* @__PURE__ */ d(P, { cols: 4, children: [
      /* @__PURE__ */ e(U, { id: `${l}-track`, label: "Track stock", checked: t.track_stock, onChange: (o) => i(n, { track_stock: o }) }),
      t.track_stock && (a?.track_stock && a.stock_quantity !== null ? /* @__PURE__ */ e(ne, { variantKey: t.id, tab: r, sku: t.sku }) : /* @__PURE__ */ e(b, { label: "Starting stock", htmlFor: `${l}-initial`, children: /* @__PURE__ */ e(j, { id: `${l}-initial`, value: t.initial_stock, onChange: (o) => i(n, { initial_stock: o }) }) })),
      t.track_stock ? /* @__PURE__ */ e(b, { label: "When sold out", htmlFor: `${l}-backorders`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${l}-backorders`,
          value: t.backorders,
          onChange: (o) => i(n, { backorders: o }),
          options: [["no", "Stop selling"], ["allow", "Keep selling (backorder)"], ["notify", "Keep selling, tell customers"]]
        }
      ) }) : /* @__PURE__ */ e(b, { label: "Stock status", htmlFor: `${l}-status`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${l}-status`,
          value: t.stock_status,
          onChange: (o) => i(n, { stock_status: o }),
          options: [["in_stock", "In stock"], ["out_of_stock", "Out of stock"], ["backorder", "On backorder"]]
        }
      ) })
    ] }),
    /* @__PURE__ */ e(b, { label: "Image", htmlFor: `${l}-image`, children: /* @__PURE__ */ e(s, { id: `${l}-image`, value: t.image, types: ["image"], onChange: (o) => i(n, { image: o }) }) })
  ] });
}
function Ne(t) {
  const { value: n, update: i, updateVariant: r, config: s, entryId: l, live: a } = t, { Button: o, Table: h, TableBody: y, TableCell: C, TableHead: g, TableHeader: _, TableRow: $, Switch: u } = D, [v, S] = N.useState(null), f = Object.fromEntries(t.config.attribute_taxonomies.flatMap((p) => p.terms.map((w) => [w.id, w.title]))), c = n.variants[0] ?? { ...J, id: O() }, x = (p = n.options) => i({ options: p, variants: pe(p, n.variants, { ...c, initial_stock: null, image: null }, s.max_variants) });
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ e(
      A,
      {
        title: "Options",
        description: `Up to ${s.max_options} options, such as size and color. Variants are made for every combination.`,
        actions: n.options.length < s.max_options && /* @__PURE__ */ e(o, { type: "button", variant: "outline", size: "sm", onClick: () => i({ options: [...n.options, { id: O(), name: "", taxonomy: null, values: [] }] }), children: "Add option" }),
        children: n.options.map((p, w) => /* @__PURE__ */ e(
          we,
          {
            option: p,
            config: s,
            path: `${t.path}-o${w}`,
            onChange: (m) => x(n.options.map((k, F) => F === w ? m : k)),
            onRemove: () => x(n.options.filter((m, k) => k !== w))
          },
          p.id
        ))
      }
    ),
    /* @__PURE__ */ d(
      A,
      {
        title: `Variants (${n.variants.length})`,
        description: "Each has its own SKU, price and stock. Switch one off to stop selling it without losing it.",
        actions: /* @__PURE__ */ e(o, { type: "button", variant: "outline", size: "sm", onClick: () => x(), children: "Regenerate" }),
        children: [
          n.options.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: "Add an option with values to create variants." }) : /* @__PURE__ */ e("div", { className: "cm:overflow-x-auto cm:rounded-md cm:border", children: /* @__PURE__ */ d(h, { children: [
            /* @__PURE__ */ e(_, { children: /* @__PURE__ */ d($, { children: [
              /* @__PURE__ */ e(g, { children: "Variant" }),
              /* @__PURE__ */ e(g, { children: "SKU" }),
              /* @__PURE__ */ e(g, { children: "Price" }),
              /* @__PURE__ */ e(g, { children: "Compare-at" }),
              s.features.inventory && /* @__PURE__ */ e(g, { children: "Stock" }),
              /* @__PURE__ */ e(g, { children: "On sale" }),
              /* @__PURE__ */ e(g, {})
            ] }) }),
            /* @__PURE__ */ e(y, { children: n.variants.map((p, w) => {
              const m = a?.variants[p.id];
              return /* @__PURE__ */ d(N.Fragment, { children: [
                /* @__PURE__ */ d($, { className: p.active ? "" : "cm:opacity-60", children: [
                  /* @__PURE__ */ e(C, { className: "cm:font-medium cm:whitespace-nowrap", children: ee(n.options, p, f) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-36", children: /* @__PURE__ */ e(te, { value: p.sku, entryId: l, onChange: (k) => r(w, { sku: k }) }) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-32", children: /* @__PURE__ */ e(B, { value: p.price, placeholder: "On request", onChange: (k) => r(w, { price: k }) }) }),
                  /* @__PURE__ */ e(C, { className: "cm:min-w-32", children: /* @__PURE__ */ e(B, { value: p.compare_at_price, onChange: (k) => r(w, { compare_at_price: k }) }) }),
                  s.features.inventory && /* @__PURE__ */ e(C, { className: "cm:whitespace-nowrap cm:text-sm", children: p.track_stock ? m?.stock_quantity ?? p.initial_stock ?? 0 : /* @__PURE__ */ e(oe, { children: p.stock_status.replace("_", " ") }) }),
                  /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(u, { checked: p.active, "aria-label": "Sell this variant", onCheckedChange: (k) => r(w, { active: k }) }) }),
                  /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(o, { type: "button", variant: "ghost", size: "sm", "aria-expanded": v === p.id, onClick: () => S(v === p.id ? null : p.id), children: v === p.id ? "Close" : "More" }) })
                ] }),
                v === p.id && /* @__PURE__ */ e($, { children: /* @__PURE__ */ e(C, { colSpan: 7, className: "cm:p-0", children: /* @__PURE__ */ e(Ce, { variant: p, index: w, updateVariant: r, tab: t }) }) })
              ] }, p.id);
            }) })
          ] }) }),
          H(n.variants).length > 0 && /* @__PURE__ */ d("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            "Prices from ",
            R(Math.min(...H(n.variants))),
            " to ",
            R(Math.max(...H(n.variants))),
            ".",
            H(n.variants).length < n.variants.length && " Variants without a price are on request."
          ] })
        ]
      }
    )
  ] });
}
function Se(t) {
  const n = t ?? {}, i = (n.variants?.length ? n.variants : [{ ...J, id: O() }]).map((r) => ({ ...J, ...r, id: r.id ?? O() }));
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
    variants: i,
    bundle: n.bundle ?? null,
    downloads: n.downloads ?? [],
    delivery: n.delivery ?? null,
    tiers: n.tiers ?? []
  };
}
function qe({ field: t, value: n, onChange: i, errors: r, id: s = "data-product" }) {
  de();
  const l = t.config ?? {}, a = Se(n), { props: o } = me.usePage(), h = o.entry?.id ?? null, [y, C] = N.useState(), [g, _] = N.useState(null);
  N.useEffect(() => {
    if (!h) return;
    const m = new AbortController();
    return G(E(`commerce/api/products/${h}`), { signal: m.signal }).then((k) => {
      m.signal.aborted || (_(k.data), C(k.purchase_default));
    }).catch(() => {
    }), () => m.abort();
  }, [h, o.entry]);
  const $ = (m) => {
    const k = { ...a, ...m };
    k.downloadable && (k.requires_shipping = !1), m.type && m.type !== "variable" && (k.options = [], k.variants = [{ ...k.variants[0], options: {} }]), m.type === "bundle" && !k.bundle && (k.bundle = { pricing: "fixed", value: 0, items: [] }), i(k);
  }, u = (m, k) => $({ variants: a.variants.map((F, M) => M === m ? { ...F, ...k } : F) }), v = [{ key: "general", label: "General", render: (m) => /* @__PURE__ */ e(ye, { ...m }) }];
  a.type === "variable" && v.push({ key: "variants", label: "Variants", render: (m) => /* @__PURE__ */ e(Ne, { ...m }) }), a.type === "bundle" && v.push({ key: "bundle", label: "Bundle", render: (m) => /* @__PURE__ */ e(fe, { ...m }) }), a.type !== "variable" && (l.features?.inventory ?? !0) && v.push({ key: "inventory", label: "Inventory", render: (m) => /* @__PURE__ */ e(_e, { ...m }) }), a.requires_shipping && v.push({ key: "shipping", label: "Shipping", render: (m) => /* @__PURE__ */ e(xe, { ...m }) }), (l.features?.pricing_rules !== !1 || a.tiers.length > 0) && v.push({ key: "pricing", label: "Bulk pricing", render: (m) => /* @__PURE__ */ e($e, { ...m }) }), a.downloadable && v.push({ key: "digital", label: "Digital", render: (m) => /* @__PURE__ */ e(ve, { ...m }) });
  for (const [m, k] of Object.entries(ue.productTabs()))
    v.push({ key: `ext-${m}`, label: k.label ?? m, render: (F) => /* @__PURE__ */ e(k, { ...F }) });
  const [S, f] = N.useState("general"), c = v.find((m) => m.key === S) ?? v[0], x = r?.[""], p = (m, k, F) => {
    _((M) => {
      const q = M?.variants[m];
      return !M || !q || q.id !== k ? M : { ...M, variants: { ...M.variants, [m]: { ...q, stock_quantity: F } } };
    });
  }, w = { value: a, update: $, updateVariant: u, config: l, live: g, purchaseDefault: y ?? l.purchase_default, updateLiveStock: p, entryId: h, path: s };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-5", children: [
    g?.sync_status === "failed" && /* @__PURE__ */ d("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: [
      "The published version couldn't be applied to the store, so it can't be bought: ",
      g.sync_error,
      ". Fix it and publish again."
    ] }),
    x && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: x }),
    /* @__PURE__ */ e("div", { role: "tablist", "aria-label": "Product data", className: "cm:flex cm:flex-wrap cm:gap-x-2 cm:border-b", children: v.map((m) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        id: `${s}-tab-${m.key}`,
        role: "tab",
        "aria-controls": `${s}-panel`,
        "aria-selected": m.key === c.key,
        onClick: () => f(m.key),
        className: Q("cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm", m.key === c.key ? "cm:border-primary cm:font-medium" : "cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground"),
        children: m.label
      },
      m.key
    )) }),
    /* @__PURE__ */ e("div", { id: `${s}-panel`, role: "tabpanel", "aria-labelledby": `${s}-tab-${c.key}`, children: c.render(w) })
  ] });
}
export {
  qe as default
};
