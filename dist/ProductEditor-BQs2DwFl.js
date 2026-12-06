import { b as e, r as V, j as u, c as A, M as re, R as S, J as X, L as Y, l as W, a as z, t, g as E, o as se, N as oe, O as Q, Q as R, S as ce, n as de, d as me, i as ue, e as he } from "./main-CdOvQdCk.js";
function P() {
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
    return r ? { ...r, options: i } : { ...a, id: P(), sku: null, options: i, active: !0, price: a.price ?? 0 };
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
  return /* @__PURE__ */ u("div", { className: V("cm:grid cm:content-start cm:gap-1.5", o), children: [
    /* @__PURE__ */ e(i, { htmlFor: s, children: n }),
    a,
    l && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: l })
  ] });
}
function U({ children: n, cols: l = 3 }) {
  return /* @__PURE__ */ e("div", { className: V("cm:grid cm:items-start cm:gap-4", { 2: "cm:sm:grid-cols-2", 3: "cm:sm:grid-cols-2 cm:lg:grid-cols-3", 4: "cm:sm:grid-cols-2 cm:lg:grid-cols-4" }[l]), children: n });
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
function G({ id: n, value: l, onChange: a, unit: s, placeholder: o }) {
  const { Input: i } = A, [r, c] = S.useState(() => X(l, s));
  return S.useEffect(() => {
    Y(r, s) !== l && c(X(l, s));
  }, [l, s]), /* @__PURE__ */ e(
    i,
    {
      id: n,
      type: "text",
      inputMode: "decimal",
      value: r,
      placeholder: o,
      onChange: (p) => {
        c(p.target.value), a(Y(p.target.value, s));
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
function L({ id: n, value: l, onChange: a, nullable: s = !0, placeholder: o }) {
  return /* @__PURE__ */ e(re, { id: n, value: l, allowNull: s, onChange: a, placeholder: o });
}
function B({ id: n, label: l, checked: a, onChange: s, hint: o, disabled: i = !1 }) {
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
function O({ title: n, description: l, children: a, actions: s }) {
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
  const { Button: s, Input: o } = A, i = n.bundle ?? { pricing: "fixed", value: 0, items: [] }, [r, c] = S.useState({}), [p, k] = S.useState(""), [N, f] = S.useState([]), $ = i.items.map((d) => d.variant_id).filter((d) => !!d);
  S.useEffect(() => {
    const d = $.filter((g) => !(g in r));
    if (d.length === 0) return;
    const w = Object.fromEntries(d.map((g) => [g, null]));
    W(z(`commerce/api/variants?bundle_components=1&${d.map((g) => `ids[]=${g}`).join("&")}`)).then((g) => c((C) => ({ ...C, ...w, ...Object.fromEntries(g.data.map((m) => [m.id, m])) }))).catch(() => c((g) => ({ ...g, ...w })));
  }, [$.join(",")]), S.useEffect(() => {
    if (p.trim().length < 2) return f([]);
    const d = setTimeout(() => W(z(`commerce/api/variants?q=${encodeURIComponent(p)}`)).then((w) => f(w.data)).catch(() => {
    }), 250);
    return () => clearTimeout(d);
  }, [p]);
  const x = (d) => l({ bundle: { ...i, ...d } }), h = i.items.reduce((d, w) => d + (r[w.variant_id ?? 0]?.price ?? 0) * w.quantity, 0), y = i.items.length > 0 && i.items.every((d) => r[d.variant_id ?? 0]?.available), F = i.pricing === "percent_off" ? Math.floor((h * i.value + 5e3) / 1e4) : i.pricing === "amount_off" ? i.value : 0, b = Math.max(0, h - F);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(O, { title: t("Products in the bundle"), description: t("Bundles take their stock from these products."), children: [
      i.items.map((d, w) => {
        const g = d.variant_id ? r[d.variant_id] : null;
        return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ u("div", { className: "cm:flex-1 cm:text-sm", children: [
            /* @__PURE__ */ e("span", { children: g?.label || (g === void 0 ? t("Loading product…") : t("Unavailable product")) }),
            g?.available === !1 && !d.choose && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-destructive", children: t("Replace this unavailable variant to sell the bundle.") }),
            /* @__PURE__ */ e("div", { className: "cm:mt-2", children: /* @__PURE__ */ e(
              B,
              {
                id: `${a}-bundle-choose-${w}`,
                label: t("Shopper picks the variant"),
                checked: !!d.choose,
                hint: t("They choose another variant of this product (a finish, a size); this one is picked when they don't."),
                onChange: (C) => x({ items: i.items.map((m, _) => _ === w ? { ...m, choose: C } : m) })
              }
            ) })
          ] }),
          /* @__PURE__ */ u("div", { className: "cm:grid cm:w-24 cm:gap-1", children: [
            /* @__PURE__ */ e("label", { htmlFor: `${a}-bundle-qty-${w}`, className: "cm:text-xs cm:text-muted-foreground", children: t("Quantity") }),
            /* @__PURE__ */ e(j, { id: `${a}-bundle-qty-${w}`, min: 1, value: d.quantity, onChange: (C) => x({ items: i.items.map((m, _) => _ === w ? { ...m, quantity: C ?? 1 } : m) }) })
          ] }),
          /* @__PURE__ */ e(s, { type: "button", variant: "ghost", size: "sm", onClick: () => x({ items: i.items.filter((C, m) => m !== w) }), children: t("Remove") })
        ] }, w);
      }),
      /* @__PURE__ */ u("div", { className: "cm:relative", children: [
        /* @__PURE__ */ e(o, { value: p, placeholder: t("Search products or SKUs to add…"), "aria-label": t("Add a product to the bundle"), onChange: (d) => k(d.target.value) }),
        N.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((d) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            className: "cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted",
            onClick: () => {
              c((w) => ({ ...w, [d.id]: d })), x({ items: [...i.items, { variant_id: d.id, quantity: 1 }] }), k("");
            },
            children: [
              /* @__PURE__ */ u("span", { children: [
                d.label,
                d.sku && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
                  " · ",
                  d.sku
                ] })
              ] }),
              /* @__PURE__ */ e("span", { children: E(d.price) })
            ]
          }
        ) }, d.id)) })
      ] })
    ] }),
    /* @__PURE__ */ u(O, { title: t("Bundle price"), description: y ? t("The products cost :amount together.", { amount: E(h) }) : t("Add available products to see the combined price."), children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(v, { label: t("Price"), htmlFor: `${a}-bundle-pricing`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${a}-bundle-pricing`,
            value: i.pricing,
            onChange: (d) => x({ pricing: d, value: 0 }),
            options: [["fixed", t("Its own price (General tab)")], ["percent_off", t("Total minus a percentage")], ["amount_off", t("Total minus an amount")]]
          }
        ) }),
        i.pricing === "percent_off" && /* @__PURE__ */ e(v, { label: t("Percent off"), htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ e(j, { id: `${a}-bundle-value`, value: i.value / 100, onChange: (d) => x({ value: Math.round((d ?? 0) * 100) }) }) }),
        i.pricing === "amount_off" && /* @__PURE__ */ e(v, { label: t("Amount off"), htmlFor: `${a}-bundle-value`, children: /* @__PURE__ */ e(L, { id: `${a}-bundle-value`, value: i.value, nullable: !1, onChange: (d) => x({ value: d ?? 0 }) }) })
      ] }),
      y && i.pricing !== "fixed" && /* @__PURE__ */ u("p", { className: "cm:text-sm", "data-bundle-result": !0, children: [
        t("Shoppers pay"),
        " ",
        /* @__PURE__ */ e("strong", { children: E(b) }),
        h - b > 0 && /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
          " (they save ",
          E(h - b),
          ")"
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
  const { Button: s } = A, [o, i] = S.useState(!1), r = S.useRef(null), c = n.delivery ?? { modes: ["link", "account"], download_limit: null, expiry_days: null }, p = (f) => l({ delivery: { ...c, ...f } }), k = (f, $) => l({ downloads: n.downloads.map((x, h) => h === f ? { ...x, ...$ } : x) }), N = async (f) => {
    if (f?.length) {
      i(!0);
      try {
        const $ = [];
        for (const x of Array.from(f)) {
          const h = new FormData();
          h.append("file", x);
          const y = await fetch(z("commerce/api/downloads"), { method: "POST", body: h, headers: { "X-XSRF-TOKEN": ve(), Accept: "application/json" }, credentials: "same-origin" }), F = await y.json();
          if (!y.ok) throw new Error(F.message ?? t("Upload failed"));
          $.push({ id: P(), type: "file", file_id: F.data.id, url: null, name: x.name.replace(/\.[^.]+$/, ""), file: F.data });
        }
        l({ downloads: [...n.downloads, ...$] });
      } catch ($) {
        se.error($ instanceof Error ? $.message : t("Upload failed"));
      } finally {
        i(!1), r.current && (r.current.value = "");
      }
    }
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(
      O,
      {
        title: t("Files and links"),
        description: t("Files are stored privately and only served to customers who bought them."),
        actions: /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
          /* @__PURE__ */ e(s, { type: "button", variant: "outline", size: "sm", disabled: o, onClick: () => r.current?.click(), children: o ? t("Uploading…") : t("Upload file") }),
          /* @__PURE__ */ e(s, { type: "button", variant: "outline", size: "sm", onClick: () => l({ downloads: [...n.downloads, { id: P(), type: "url", file_id: null, url: null, name: "" }] }), children: t("Add link") }),
          /* @__PURE__ */ e("input", { ref: r, type: "file", multiple: !0, hidden: !0, onChange: (f) => N(f.target.files) })
        ] }),
        children: [
          n.downloads.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No files yet.") }),
          n.downloads.map((f, $) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(v, { label: t("Name"), htmlFor: `${a}-dl-${$}`, children: /* @__PURE__ */ e(K, { id: `${a}-dl-${$}`, value: f.name, onChange: (x) => k($, { name: x ?? "" }) }) }),
            f.type === "url" ? /* @__PURE__ */ e(v, { label: t("Link"), htmlFor: `${a}-dl-${$}-url`, children: /* @__PURE__ */ e(K, { id: `${a}-dl-${$}-url`, value: f.url, placeholder: "https://", onChange: (x) => k($, { url: x }) }) }) : /* @__PURE__ */ e(v, { label: t("File"), children: /* @__PURE__ */ e("p", { className: "cm:truncate cm:text-sm cm:text-muted-foreground", children: f.file?.filename ?? `File #${f.file_id}` }) }),
            /* @__PURE__ */ e(s, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ downloads: n.downloads.filter((x, h) => h !== $) }), children: t("Remove") })
          ] }, f.id ?? $))
        ]
      }
    ),
    /* @__PURE__ */ u(O, { title: t("Delivery"), children: [
      /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-3", children: [["attachment", t("Attach files to the email")], ["link", t("Download links in the email")], ["account", t("Library in My Account")]].map(([f, $]) => /* @__PURE__ */ e(
        B,
        {
          id: `${a}-mode-${f}`,
          label: $,
          checked: c.modes.includes(f),
          onChange: (x) => p({ modes: x ? [...c.modes, f] : c.modes.filter((h) => h !== f) })
        },
        f
      )) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
        /* @__PURE__ */ e(v, { label: t("Downloads per file"), htmlFor: `${a}-limit`, hint: t("Empty: unlimited."), children: /* @__PURE__ */ e(j, { id: `${a}-limit`, min: 1, value: c.download_limit, onChange: (f) => p({ download_limit: f }) }) }),
        /* @__PURE__ */ e(v, { label: t("Links expire after (days)"), htmlFor: `${a}-expiry`, hint: t("Empty: never."), children: /* @__PURE__ */ e(j, { id: `${a}-expiry`, min: 1, value: c.expiry_days, onChange: (f) => p({ expiry_days: f }) }) })
      ] })
    ] })
  ] });
}
function ne({ id: n, value: l, onChange: a, entryId: s }) {
  const [o, i] = S.useState(null);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ e(K, { id: n, value: l, onChange: (c) => {
      i(null), a(c);
    }, onBlur: () => {
      if (!l) return i(null);
      const c = new URLSearchParams({ sku: l, entry: String(s ?? 0) });
      W(z(`commerce/api/sku-check?${c}`)).then((p) => i(p.available ? null : p.product ?? t("another product"))).catch(() => i(null));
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
  const { Button: c } = A, p = [["simple", t("Simple product")]];
  (s.features.variants || n.type === "variable") && p.push(["variable", t("Variable product (sizes, colors…)")]), (s.features.bundles || n.type === "bundle") && p.push(["bundle", t("Bundle of other products")]);
  const k = n.variants[0], f = n.external_links.some((b) => b.url) ? o?.with_links : o?.without_links, $ = ee.find(([b]) => b === f?.type)?.[1], x = f?.source_name ? `${f.source} settings (${f.source_name})` : `${f?.source ?? "store"} settings`, h = $ ? t("Default · :value", { value: $ }) : t("Default · Inherit settings"), y = n.purchase_mode === "default" ? $ ? t("Inherited from :source.", { source: x }) : t("Uses the closest saved setting in brand, category, or store.") : t("This product overrides the inherited setting."), F = n.purchase_mode === "external" || n.purchase_mode === "default" && o?.with_links.type === "external";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ u(U, { cols: 2, children: [
      /* @__PURE__ */ e(v, { label: t("Product type"), htmlFor: `${r}-type`, children: /* @__PURE__ */ e(I, { id: `${r}-type`, value: n.type, options: p, onChange: (b) => l({ type: b }) }) }),
      /* @__PURE__ */ e(v, { label: t("Storefront button"), htmlFor: `${r}-mode`, hint: y, children: /* @__PURE__ */ e(I, { id: `${r}-mode`, value: n.purchase_mode, options: [["default", h], ...ee], onChange: (b) => l({ purchase_mode: b }) }) })
    ] }),
    n.type !== "variable" && k && /* @__PURE__ */ e(O, { title: t("Pricing and SKU"), children: /* @__PURE__ */ u(U, { cols: 4, children: [
      /* @__PURE__ */ e(v, { label: t("Price"), htmlFor: `${r}-price`, hint: t("Empty: price on request. Customers ask for a quote and you price it."), children: /* @__PURE__ */ e(L, { id: `${r}-price`, value: k.price, placeholder: t("On request"), onChange: (b) => a(0, { price: b }) }) }),
      /* @__PURE__ */ e(v, { label: t("Compare-at price"), htmlFor: `${r}-compare`, hint: t("Shown struck through when higher."), children: /* @__PURE__ */ e(L, { id: `${r}-compare`, value: k.compare_at_price, onChange: (b) => a(0, { compare_at_price: b }) }) }),
      /* @__PURE__ */ e(v, { label: t("Cost"), htmlFor: `${r}-cost`, hint: t("For profit reports; never shown."), children: /* @__PURE__ */ e(L, { id: `${r}-cost`, value: k.cost, onChange: (b) => a(0, { cost: b }) }) }),
      /* @__PURE__ */ e(v, { label: t("SKU"), htmlFor: `${r}-sku`, children: /* @__PURE__ */ e(ne, { id: `${r}-sku`, value: k.sku, entryId: i, onChange: (b) => a(0, { sku: b }) }) })
    ] }) }),
    (F || n.external_links.length > 0) && /* @__PURE__ */ e(
      O,
      {
        title: t("Links to other shops"),
        description: t("Buttons such as 'Buy on Tokopedia'."),
        actions: n.external_links.length < 10 && /* @__PURE__ */ e(c, { type: "button", variant: "outline", size: "sm", onClick: () => l({ external_links: [...n.external_links, { preset: "tokopedia", label: null, url: null }] }), children: t("Add link") }),
        children: n.external_links.map((b, d) => {
          const w = (g) => l({ external_links: n.external_links.map((C, m) => m === d ? { ...C, ...g } : C) });
          return /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[10rem_1fr_2fr_auto]", children: [
            /* @__PURE__ */ e(v, { label: t("Shop"), htmlFor: `${r}-link-${d}-preset`, children: /* @__PURE__ */ e(
              I,
              {
                id: `${r}-link-${d}-preset`,
                value: b.preset ?? "",
                onChange: (g) => w({ preset: g || null }),
                options: [...Object.entries(s.link_presets), ["", t("Other…")]]
              }
            ) }),
            /* @__PURE__ */ e(v, { label: t("Button label"), htmlFor: `${r}-link-${d}-label`, children: /* @__PURE__ */ e(K, { id: `${r}-link-${d}-label`, value: b.label, placeholder: b.preset ? t("Buy on :shop", { shop: s.link_presets[b.preset] }) : "", onChange: (g) => w({ label: g }) }) }),
            /* @__PURE__ */ e(v, { label: t("Link"), htmlFor: `${r}-link-${d}-url`, children: /* @__PURE__ */ e(K, { id: `${r}-link-${d}-url`, value: b.url, placeholder: "https://", onChange: (g) => w({ url: g }) }) }),
            /* @__PURE__ */ e(c, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ external_links: n.external_links.filter((g, C) => C !== d) }), children: t("Remove") })
          ] }, d);
        })
      }
    ),
    /* @__PURE__ */ e(O, { title: t("Fulfillment"), children: /* @__PURE__ */ u(U, { cols: 2, children: [
      (s.features.digital || n.downloadable) && /* @__PURE__ */ e(B, { id: `${r}-downloadable`, label: t("Downloadable"), checked: n.downloadable, onChange: (b) => l({ downloadable: b }), hint: t("Deliver files or links after payment.") }),
      (s.features.loyalty || n.gift_card) && /* @__PURE__ */ e(
        B,
        {
          id: `${r}-gift-card`,
          label: t("Gift card"),
          checked: n.gift_card,
          onChange: (b) => l({ gift_card: b }),
          hint: t("Paying for it emails a code per unit, worth its price. Customers redeem it for loyalty points in My Account.")
        }
      ),
      /* @__PURE__ */ e(
        B,
        {
          id: `${r}-shipping`,
          label: t("Needs shipping"),
          checked: n.requires_shipping,
          disabled: n.downloadable || n.gift_card,
          onChange: (b) => l({ requires_shipping: b }),
          hint: n.downloadable ? t("Downloads are delivered digitally.") : n.gift_card ? t("Gift cards are sent by email.") : t("Turn off for services or other items without delivery.")
        }
      )
    ] }) }),
    /* @__PURE__ */ e(O, { title: t("Catalog and tax"), children: /* @__PURE__ */ u(U, { cols: 2, children: [
      s.features.taxes && /* @__PURE__ */ e(v, { label: t("Tax class"), htmlFor: `${r}-tax`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${r}-tax`,
          value: n.tax_class ?? "",
          onChange: (b) => l({ tax_class: b || null }),
          options: [["", t("Standard")], ...s.tax_classes.filter((b) => b !== "standard").map((b) => [b, oe(b)])]
        }
      ) }),
      /* @__PURE__ */ e(B, { id: `${r}-featured`, label: t("Featured"), checked: n.featured, onChange: (b) => l({ featured: b }), hint: t("Shown first when sorting by featured.") })
    ] }) })
  ] });
}
function le({ variantKey: n, tab: l, sku: a }) {
  const s = l.live?.variants[n], o = l.live?.stock_adjustment?.reasons, [i, r] = S.useState(!1), { Button: c } = A;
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
        onAdjusted: (p) => l.updateLiveStock(n, s.id, p)
      },
      s.id
    )
  ] });
}
function _e({ id: n, stock: l, sku: a, reasons: s, onClose: o, onAdjusted: i }) {
  const { Button: r, Dialog: c, DialogContent: p, DialogDescription: k, DialogFooter: N, DialogHeader: f, DialogTitle: $, Input: x } = A, [h, y] = S.useState("add"), [F, b] = S.useState(""), [d, w] = S.useState(s[0]), [g, C] = S.useState(null), [m, _] = S.useState(""), [q, M] = S.useState(!1), T = S.useId();
  async function ie(D) {
    if (D.preventDefault(), D.stopPropagation(), !(q || m || F === "")) {
      M(!0), _("");
      try {
        const ae = await W(z(`commerce/inventory/${n}/adjust`), {
          method: "POST",
          signal: AbortSignal.timeout(15e3),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: h, quantity: Number(F), reason: d, note: g })
        });
        i(ae.stock_quantity), o();
      } catch {
        _(t("The adjustment could not be confirmed. Check the current stock in Inventory before retrying."));
      } finally {
        M(!1);
      }
    }
  }
  return /* @__PURE__ */ e(c, { open: !0, onOpenChange: (D) => {
    !D && !q && o();
  }, children: /* @__PURE__ */ u(p, { className: "cm:max-w-lg", children: [
    /* @__PURE__ */ u(f, { children: [
      /* @__PURE__ */ e($, { children: t("Adjust stock") }),
      /* @__PURE__ */ u(k, { children: [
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
              y(D), b("");
            },
            options: [["add", t("Add or remove units")], ["set", t("Set total stock")]]
          }
        ) }),
        /* @__PURE__ */ e(v, { label: h === "set" ? t("New stock total") : t("Units (+/−)"), htmlFor: `${T}-quantity`, children: /* @__PURE__ */ e(
          x,
          {
            id: `${T}-quantity`,
            type: "number",
            inputMode: "numeric",
            required: !0,
            min: h === "set" ? 0 : -1e6,
            max: 1e6,
            step: 1,
            value: F,
            onChange: (D) => b(D.target.value)
          }
        ) }),
        /* @__PURE__ */ e(v, { label: t("Reason"), htmlFor: `${T}-reason`, children: /* @__PURE__ */ e(
          I,
          {
            id: `${T}-reason`,
            value: d,
            onChange: w,
            options: s.map((D) => [D, D[0].toUpperCase() + D.slice(1)])
          }
        ) }),
        /* @__PURE__ */ e(v, { label: t("Note (optional)"), htmlFor: `${T}-note`, children: /* @__PURE__ */ e(x, { id: `${T}-note`, value: g ?? "", maxLength: 255, onChange: (D) => C(D.target.value || null) }) })
      ] }),
      m && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: m })
    ] }),
    /* @__PURE__ */ u(N, { children: [
      /* @__PURE__ */ e(r, { type: "button", variant: "ghost", disabled: q, onClick: o, children: t("Cancel") }),
      /* @__PURE__ */ e(r, { type: "submit", form: T, disabled: q || F === "" || !!m, children: q ? t("Saving…") : t("Save adjustment") })
    ] })
  ] }) });
}
function $e(n) {
  const { value: l, updateVariant: a, live: s, path: o } = n, i = l.variants[0];
  if (!i) return null;
  const r = s?.variants[i.id];
  return /* @__PURE__ */ u(O, { title: t("Stock"), children: [
    /* @__PURE__ */ e(
      B,
      {
        id: `${o}-track`,
        label: t("Track stock"),
        checked: i.track_stock,
        onChange: (c) => a(0, { track_stock: c }),
        hint: t("Reduce stock when an order is placed and restore it when the order is cancelled.")
      }
    ),
    i.track_stock ? /* @__PURE__ */ u(U, { cols: 3, children: [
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
  const { Button: o } = A, i = Object.fromEntries((s.attribute_taxonomies ?? []).flatMap((c) => c.terms.map((p) => [p.id, p.title]))), r = (c, p) => l({ tiers: n.tiers.map((k, N) => N === c ? { ...k, ...p } : k) });
  return /* @__PURE__ */ u(
    O,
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
        n.tiers.map((c, p) => /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[8rem_12rem_1fr_1fr_auto]", children: [
          /* @__PURE__ */ e(v, { label: t("From (units)"), htmlFor: `${a}-tier-${p}-min`, children: /* @__PURE__ */ e(j, { id: `${a}-tier-${p}-min`, min: 2, value: c.min_qty, onChange: (k) => r(p, { min_qty: k ?? 2 }) }) }),
          /* @__PURE__ */ e(v, { label: t("Price"), htmlFor: `${a}-tier-${p}-type`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${a}-tier-${p}-type`,
              value: c.type,
              onChange: (k) => r(p, { type: k, value: 0 }),
              options: [["percent_off", t("Percent off")], ["amount_off", t("Amount off per unit")], ["fixed_price", t("Fixed unit price")]]
            }
          ) }),
          /* @__PURE__ */ e(v, { label: c.type === "percent_off" ? t("Percent") : t("Amount"), htmlFor: `${a}-tier-${p}-value`, children: c.type === "percent_off" ? /* @__PURE__ */ e(j, { id: `${a}-tier-${p}-value`, value: c.value / 100, onChange: (k) => r(p, { value: Math.round((k ?? 0) * 100) }) }) : /* @__PURE__ */ e(L, { id: `${a}-tier-${p}-value`, value: c.value, nullable: !1, onChange: (k) => r(p, { value: k ?? 0 }) }) }),
          /* @__PURE__ */ e(v, { label: t("For"), htmlFor: `${a}-tier-${p}-variant`, children: /* @__PURE__ */ e(
            I,
            {
              id: `${a}-tier-${p}-variant`,
              value: c.variant ?? "",
              onChange: (k) => r(p, { variant: k || null }),
              options: [["", t("All variants")], ...n.type === "variable" ? n.variants.map((k) => [k.id, te(n.options, k, i)]) : []]
            }
          ) }),
          /* @__PURE__ */ e(o, { type: "button", variant: "ghost", size: "sm", onClick: () => l({ tiers: n.tiers.filter((k, N) => N !== p) }), children: t("Remove") })
        ] }, p))
      ]
    }
  );
}
function we({ value: n, update: l, updateVariant: a, path: s }) {
  const o = n.variants[0];
  if (!o) return null;
  const i = (r) => n.type === "variable" ? l({ variants: n.variants.map((c) => ({ ...c, ...r })) }) : a(0, r);
  return /* @__PURE__ */ e(O, { title: t("Package"), description: n.type === "variable" ? t("Applies to every variant; a variant can have its own weight under More.") : t("Used for shipping rates."), children: /* @__PURE__ */ u(U, { cols: 4, children: [
    /* @__PURE__ */ e(v, { label: t("Weight (:unit)", { unit: Q() }), htmlFor: `${s}-weight`, children: /* @__PURE__ */ e(G, { id: `${s}-weight`, unit: Q(), value: o.weight, onChange: (r) => i({ weight: r }) }) }),
    /* @__PURE__ */ e(v, { label: t("Length (:unit)", { unit: R() }), htmlFor: `${s}-length`, children: /* @__PURE__ */ e(G, { id: `${s}-length`, unit: R(), value: o.length, onChange: (r) => i({ length: r }) }) }),
    /* @__PURE__ */ e(v, { label: t("Width (:unit)", { unit: R() }), htmlFor: `${s}-width`, children: /* @__PURE__ */ e(G, { id: `${s}-width`, unit: R(), value: o.width, onChange: (r) => i({ width: r }) }) }),
    /* @__PURE__ */ e(v, { label: t("Height (:unit)", { unit: R() }), htmlFor: `${s}-height`, children: /* @__PURE__ */ e(G, { id: `${s}-height`, unit: R(), value: o.height, onChange: (r) => i({ height: r }) }) })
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
}, H = (n) => n.flatMap((l) => l.price === null ? [] : [l.price]);
function Ce({ option: n, onChange: l, onRemove: a, config: s, path: o }) {
  const { Button: i, Input: r, Badge: c } = A, [p, k] = S.useState(""), N = () => {
    const h = p.split(",").map((y) => y.trim()).filter(Boolean).filter((y) => !n.values.some((F) => (F.label ?? "").toLowerCase() === y.toLowerCase()));
    h.length && l({ ...n, values: [...n.values, ...h.map((y) => ({ id: P(), label: y }))] }), k("");
  }, f = s.attribute_taxonomies.find((h) => h.handle === n.taxonomy)?.title.slice(0, 60), $ = (h) => {
    const y = s.attribute_taxonomies.find((b) => b.handle === h)?.title.slice(0, 60), F = n.name.trim() === "" || n.name === f;
    l({ ...n, name: F ? y ?? "" : n.name, taxonomy: h || null, values: [] });
  }, x = n.values.map((h) => h.term_id).filter((h) => !!h);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]", children: [
      s.attribute_taxonomies.length > 0 && /* @__PURE__ */ e(v, { label: t("Values from"), htmlFor: `${o}-source`, children: /* @__PURE__ */ e(
        I,
        {
          id: `${o}-source`,
          value: n.taxonomy ?? "",
          onChange: $,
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
        values: { terms: x },
        pathPrefix: `${o}-terms`,
        onChange: (h) => {
          const y = h.terms ?? [], F = n.values.filter((d) => d.term_id && y.includes(d.term_id)), b = y.filter((d) => !F.some((w) => w.term_id === d)).map((d) => ({ id: P(), term_id: d }));
          l({ ...n, values: [...F, ...b] });
        }
      }
    ) : /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
      /* @__PURE__ */ e("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: n.values.map((h) => /* @__PURE__ */ u(c, { variant: "secondary", className: "cm:gap-1", children: [
        h.label,
        /* @__PURE__ */ e("button", { type: "button", "aria-label": `Remove ${h.label}`, onClick: () => l({ ...n, values: n.values.filter((y) => y.id !== h.id) }), children: "×" })
      ] }, h.id)) }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ e(
          r,
          {
            value: p,
            placeholder: "S, M, L",
            "aria-label": t("Add values to :option", { option: n.name || t("option") }),
            onChange: (h) => k(h.target.value),
            onKeyDown: (h) => {
              h.key === "Enter" && (h.preventDefault(), N());
            }
          }
        ),
        /* @__PURE__ */ e(i, { type: "button", variant: "outline", onClick: N, children: t("Add") })
      ] })
    ] })
  ] });
}
function Ne({ variant: n, index: l, updateVariant: a, tab: s }) {
  const { MediaPickerInput: o } = A, i = `${s.path}-v${l}`, r = s.live?.variants[n.id];
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4", children: [
    /* @__PURE__ */ u(U, { cols: 4, children: [
      /* @__PURE__ */ e(v, { label: t("Cost"), htmlFor: `${i}-cost`, children: /* @__PURE__ */ e(L, { id: `${i}-cost`, value: n.cost, onChange: (c) => a(l, { cost: c }) }) }),
      /* @__PURE__ */ e(v, { label: t("Barcode"), htmlFor: `${i}-barcode`, children: /* @__PURE__ */ e(K, { id: `${i}-barcode`, value: n.barcode, onChange: (c) => a(l, { barcode: c }) }) }),
      /* @__PURE__ */ e(v, { label: t("Weight (:unit)", { unit: Q() }), htmlFor: `${i}-weight`, children: /* @__PURE__ */ e(G, { id: `${i}-weight`, unit: Q(), value: n.weight, onChange: (c) => a(l, { weight: c }), placeholder: t("Product's") }) }),
      /* @__PURE__ */ e(v, { label: t("Min / max / step"), htmlFor: `${i}-min`, children: /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-3 cm:gap-1", children: [
        /* @__PURE__ */ e(j, { id: `${i}-min`, min: 1, value: n.min_qty, onChange: (c) => a(l, { min_qty: c ?? 1 }) }),
        /* @__PURE__ */ e(j, { min: 1, value: n.max_qty, onChange: (c) => a(l, { max_qty: c }), placeholder: "–" }),
        /* @__PURE__ */ e(j, { min: 1, value: n.qty_step, onChange: (c) => a(l, { qty_step: c ?? 1 }) })
      ] }) })
    ] }),
    s.config.features.inventory && /* @__PURE__ */ u(U, { cols: 4, children: [
      /* @__PURE__ */ e(B, { id: `${i}-track`, label: t("Track stock"), checked: n.track_stock, onChange: (c) => a(l, { track_stock: c }) }),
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
  const { value: l, update: a, updateVariant: s, config: o, entryId: i, live: r } = n, { Button: c, Table: p, TableBody: k, TableCell: N, TableHead: f, TableHeader: $, TableRow: x, Switch: h } = A, [y, F] = S.useState(null), b = Object.fromEntries(n.config.attribute_taxonomies.flatMap((g) => g.terms.map((C) => [C.id, C.title]))), d = l.variants[0] ?? { ...J, id: P() }, w = (g = l.options) => a({ options: g, variants: ge(g, l.variants, { ...d, initial_stock: null, image: null }, o.max_variants) });
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6", children: [
    /* @__PURE__ */ e(
      O,
      {
        title: t("Options"),
        description: t("Up to :max options, such as size and color. Variants are made for every combination.", { max: o.max_options }),
        actions: l.options.length < o.max_options && /* @__PURE__ */ e(c, { type: "button", variant: "outline", size: "sm", onClick: () => a({ options: [...l.options, { id: P(), name: "", taxonomy: null, values: [] }] }), children: t("Add option") }),
        children: l.options.map((g, C) => /* @__PURE__ */ e(
          Ce,
          {
            option: g,
            config: o,
            path: `${n.path}-o${C}`,
            onChange: (m) => w(l.options.map((_, q) => q === C ? m : _)),
            onRemove: () => w(l.options.filter((m, _) => _ !== C))
          },
          g.id
        ))
      }
    ),
    /* @__PURE__ */ u(
      O,
      {
        title: `Variants (${l.variants.length})`,
        description: t("Each has its own SKU, price and stock. Switch one off to stop selling it without losing it."),
        actions: /* @__PURE__ */ e(c, { type: "button", variant: "outline", size: "sm", onClick: () => w(), children: t("Regenerate") }),
        children: [
          l.options.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("Add an option with values to create variants.") }) : /* @__PURE__ */ e("div", { className: "cm:overflow-x-auto cm:rounded-md cm:border", children: /* @__PURE__ */ u(p, { children: [
            /* @__PURE__ */ e($, { children: /* @__PURE__ */ u(x, { children: [
              /* @__PURE__ */ e(f, { children: t("Variant") }),
              /* @__PURE__ */ e(f, { children: t("SKU") }),
              /* @__PURE__ */ e(f, { children: t("Price") }),
              /* @__PURE__ */ e(f, { children: t("Compare-at") }),
              o.features.inventory && /* @__PURE__ */ e(f, { children: t("Stock") }),
              /* @__PURE__ */ e(f, { children: t("On sale") }),
              /* @__PURE__ */ e(f, {})
            ] }) }),
            /* @__PURE__ */ e(k, { children: l.variants.map((g, C) => {
              const m = r?.variants[g.id];
              return /* @__PURE__ */ u(S.Fragment, { children: [
                /* @__PURE__ */ u(x, { className: g.active ? "" : "cm:opacity-60", children: [
                  /* @__PURE__ */ e(N, { className: "cm:font-medium cm:whitespace-nowrap", children: te(l.options, g, b) }),
                  /* @__PURE__ */ e(N, { className: "cm:min-w-36", children: /* @__PURE__ */ e(ne, { value: g.sku, entryId: i, onChange: (_) => s(C, { sku: _ }) }) }),
                  /* @__PURE__ */ e(N, { className: "cm:min-w-32", children: /* @__PURE__ */ e(L, { value: g.price, placeholder: t("On request"), onChange: (_) => s(C, { price: _ }) }) }),
                  /* @__PURE__ */ e(N, { className: "cm:min-w-32", children: /* @__PURE__ */ e(L, { value: g.compare_at_price, onChange: (_) => s(C, { compare_at_price: _ }) }) }),
                  o.features.inventory && /* @__PURE__ */ e(N, { className: "cm:whitespace-nowrap cm:text-sm", children: g.track_stock ? m?.stock_quantity ?? g.initial_stock ?? 0 : /* @__PURE__ */ e(ce, { children: g.stock_status.replace("_", " ") }) }),
                  /* @__PURE__ */ e(N, { children: /* @__PURE__ */ e(h, { checked: g.active, "aria-label": t("Sell this variant"), onCheckedChange: (_) => s(C, { active: _ }) }) }),
                  /* @__PURE__ */ e(N, { children: /* @__PURE__ */ e(c, { type: "button", variant: "ghost", size: "sm", "aria-expanded": y === g.id, onClick: () => F(y === g.id ? null : g.id), children: y === g.id ? t("Close") : t("More") }) })
                ] }),
                y === g.id && /* @__PURE__ */ e(x, { children: /* @__PURE__ */ e(N, { colSpan: 7, className: "cm:p-0", children: /* @__PURE__ */ e(Ne, { variant: g, index: C, updateVariant: s, tab: n }) }) })
              ] }, g.id);
            }) })
          ] }) }),
          H(l.variants).length > 0 && /* @__PURE__ */ u("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
            "Prices from ",
            E(Math.min(...H(l.variants))),
            " to ",
            E(Math.max(...H(l.variants))),
            ".",
            H(l.variants).length < l.variants.length && " " + t("Variants without a price are on request.")
          ] })
        ]
      }
    )
  ] });
}
function Fe(n) {
  const l = n ?? {}, a = (l.variants?.length ? l.variants : [{ ...J, id: P() }]).map((s) => ({ ...J, ...s, id: s.id ?? P() }));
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
  const i = n.config ?? {}, r = Fe(l), { props: c } = ue.usePage(), p = c.entry?.id ?? null, [k, N] = S.useState(), [f, $] = S.useState(null);
  S.useEffect(() => {
    if (!p) return;
    const m = new AbortController();
    return W(z(`commerce/api/products/${p}`), { signal: m.signal }).then((_) => {
      m.signal.aborted || ($(_.data), N(_.purchase_default));
    }).catch(() => {
    }), () => m.abort();
  }, [p, c.entry]);
  const x = (m) => {
    const _ = { ...r, ...m };
    _.downloadable && (_.requires_shipping = !1), m.type && m.type !== "variable" && (_.options = [], _.variants = [{ ..._.variants[0], options: {} }]), m.type === "bundle" && !_.bundle && (_.bundle = { pricing: "fixed", value: 0, items: [] }), a(_);
  }, h = (m, _) => x({ variants: r.variants.map((q, M) => M === m ? { ...q, ..._ } : q) }), y = [{ key: "general", label: t("General"), render: (m) => /* @__PURE__ */ e(ke, { ...m }) }];
  r.type === "variable" && y.push({ key: "variants", label: t("Variants"), render: (m) => /* @__PURE__ */ e(Se, { ...m }) }), r.type === "bundle" && y.push({ key: "bundle", label: t("Bundle"), render: (m) => /* @__PURE__ */ e(be, { ...m }) }), r.type !== "variable" && (i.features?.inventory ?? !0) && y.push({ key: "inventory", label: t("Inventory"), render: (m) => /* @__PURE__ */ e($e, { ...m }) }), r.requires_shipping && y.push({ key: "shipping", label: t("Shipping"), render: (m) => /* @__PURE__ */ e(we, { ...m }) }), (i.features?.pricing_rules !== !1 || r.tiers.length > 0) && y.push({ key: "pricing", label: t("Bulk pricing"), render: (m) => /* @__PURE__ */ e(xe, { ...m }) }), r.downloadable && y.push({ key: "digital", label: t("Digital"), render: (m) => /* @__PURE__ */ e(ye, { ...m }) });
  for (const [m, _] of Object.entries(he.productTabs()))
    y.push({ key: `ext-${m}`, label: _.label ?? m, render: (q) => /* @__PURE__ */ e(_, { ...q }) });
  const [F, b] = S.useState("general"), d = y.find((m) => m.key === F) ?? y[0], w = s?.[""], g = (m, _, q) => {
    $((M) => {
      const T = M?.variants[m];
      return !M || !T || T.id !== _ ? M : { ...M, variants: { ...M.variants, [m]: { ...T, stock_quantity: q } } };
    });
  }, C = { value: r, update: x, updateVariant: h, config: i, live: f, purchaseDefault: k ?? i.purchase_default, updateLiveStock: g, entryId: p, path: o };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-5", children: [
    f?.sync_status === "failed" && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: t("The published version couldn't be applied to the store, so it can't be bought: :error. Fix it and publish again.", { error: f.sync_error ?? "" }) }),
    w && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-destructive", children: w }),
    /* @__PURE__ */ e("div", { role: "tablist", "aria-label": t("Product data"), className: "cm:flex cm:flex-wrap cm:gap-x-2 cm:border-b", children: y.map((m) => /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        id: `${o}-tab-${m.key}`,
        role: "tab",
        "aria-controls": `${o}-panel`,
        "aria-selected": m.key === d.key,
        onClick: () => b(m.key),
        className: V("cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm", m.key === d.key ? "cm:border-primary cm:font-medium" : "cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground"),
        children: m.label
      },
      m.key
    )) }),
    /* @__PURE__ */ e("div", { id: `${o}-panel`, role: "tabpanel", "aria-labelledby": `${o}-tab-${d.key}`, children: d.render(C) })
  ] });
}
export {
  Te as default
};
