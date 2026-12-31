import { u as P, a as T, b as h, t, R as p, j as s, c as e, P as E, d as g, y as R, i as b, z as U, x as B, S as q } from "./main-DshkFoqQ.js";
import { D } from "./DataTable--HRO0zWW.js";
const N = "commerce-loyalty-form", j = {
  earning: "What completed orders earn: the default rate, and rules for some products, dates or customer roles.",
  spending: "How customers use their points at checkout.",
  bonuses: "Points given for actions, on top of what orders earn.",
  expiry: "When points expire, the reminder before, and where the store shows what an order earns.",
  customers: "What customers have to spend. Open one to see their history or add or take points.",
  "gift-cards": "Codes customers redeem for loyalty points in My Account → Points: bought with a gift card product, or made here."
};
function W({ tab: r, tabs: n, form: c, defaultRate: i, rules: o, check: l, emails: m, customers: d, giftCards: u }) {
  const { Button: f } = g;
  P();
  const y = n.find((v) => v.key === r);
  T([{ label: t("Shop"), href: h("commerce") }, { label: t("Loyalty"), href: h("commerce/loyalty") }, { label: y?.label ?? "" }]);
  const [x, a] = p.useState(!1);
  return /* @__PURE__ */ s("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      E,
      {
        title: t("Loyalty"),
        description: t(j[r] ?? ""),
        primary: c ? /* @__PURE__ */ e(f, { type: "submit", form: N, disabled: x, children: t("Save") }) : void 0
      }
    ),
    /* @__PURE__ */ e(A, { tabs: n, current: r }),
    r === "gift-cards" && u && /* @__PURE__ */ e(w, { title: t("Codes"), table: u, prop: "giftCards" }),
    c && /* @__PURE__ */ e(R, { form: c, id: N, onProcessing: a, storageKey: `commerce:loyalty:${r}` }, r),
    r === "earning" && o && /* @__PURE__ */ e(
      w,
      {
        title: t("Earning rules"),
        prop: "rules",
        table: o,
        description: t("Exceptions to the default rate (:rate): a rate rule gives the products it covers another rate; a multiplier rule (double points) multiplies what they earn. Of several rules of a kind, the highest priority wins.", { rate: i ?? "" })
      }
    ),
    r === "earning" && l && /* @__PURE__ */ e(F, { url: l.url, roles: l.roles }),
    r === "expiry" && m && m.length > 0 && /* @__PURE__ */ e(H, { emails: m }),
    r === "customers" && d && /* @__PURE__ */ e(k, { table: d, prop: "customers", items: t("Customers"), searchPlaceholder: t("Search name or email…") })
  ] });
}
function A({ tabs: r, current: n }) {
  const { Link: c } = b;
  return /* @__PURE__ */ e("nav", { "aria-label": t("Loyalty"), className: "cm:-mt-2 cm:overflow-x-auto", children: /* @__PURE__ */ e("div", { className: "cm:inline-flex cm:min-w-max cm:items-center cm:gap-1 cm:rounded-xl cm:bg-muted cm:p-1 cm:text-muted-foreground", children: r.map((i) => /* @__PURE__ */ e(
    c,
    {
      href: h(i.href),
      preserveScroll: !1,
      "aria-current": i.key === n ? "page" : void 0,
      className: U(
        "cm:inline-flex cm:h-8 cm:items-center cm:rounded-md cm:border cm:border-transparent cm:px-3 cm:text-sm cm:font-medium cm:whitespace-nowrap cm:text-foreground/60 cm:transition-colors cm:hover:text-foreground cm:focus-visible:ring-[3px] cm:focus-visible:ring-ring/50 cm:focus-visible:outline-none",
        i.key === n && "cm:bg-background cm:text-foreground cm:shadow-sm cm:dark:border-input cm:dark:bg-input/30"
      ),
      children: i.label
    },
    i.key
  )) }) });
}
function k({ table: r, prop: n, items: c, searchPlaceholder: i }) {
  const { Button: o } = g, { Link: l } = b;
  return /* @__PURE__ */ e(
    D,
    {
      ...r,
      items: c.toLowerCase(),
      only: [n, "flash", "errors"],
      searchPlaceholder: i,
      rowHref: (m) => m.href ? h(m.href) : null,
      emptyAction: r.createUrl ? /* @__PURE__ */ e(o, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(l, { href: h(r.createUrl), children: r.createLabel ?? t("New") }) }) : void 0,
      renderCell: (m, d) => d.type === "badge" && m[d.key] != null ? /* @__PURE__ */ e(q, { tone: m[`${d.key}_tone`] ?? "neutral", children: String(m[d.key]) }) : void 0
    }
  );
}
function w({ title: r, description: n, table: c, prop: i }) {
  const { Button: o } = g, { Link: l } = b;
  return /* @__PURE__ */ s("section", { className: "cm:grid cm:gap-3", "aria-label": r, children: [
    /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ s("div", { className: "cm:grid cm:max-w-3xl cm:gap-1", children: [
        /* @__PURE__ */ e("h2", { className: "cm:text-base cm:font-semibold", children: r }),
        n && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: n })
      ] }),
      c.createUrl && /* @__PURE__ */ e(o, { asChild: !0, size: "sm", children: /* @__PURE__ */ e(l, { href: h(c.createUrl), children: c.createLabel ?? t("New") }) })
    ] }),
    /* @__PURE__ */ e(k, { table: c, prop: i, items: r })
  ] });
}
function C({ title: r, description: n, children: c }) {
  const { Card: i, CardHeader: o, CardTitle: l, CardDescription: m, CardContent: d } = g;
  return /* @__PURE__ */ s(i, { children: [
    /* @__PURE__ */ s(o, { children: [
      /* @__PURE__ */ e(l, { children: r }),
      n && /* @__PURE__ */ e(m, { children: n })
    ] }),
    /* @__PURE__ */ e(d, { children: c })
  ] });
}
function F({ url: r, roles: n }) {
  const { Input: c, Label: i } = g, [o, l] = p.useState(""), [m, d] = p.useState(""), [u, f] = p.useState(null), [y, x] = p.useState(!1);
  return p.useEffect(() => {
    const a = o.trim();
    if (a.length < 2) {
      f(null);
      return;
    }
    const v = new AbortController(), S = window.setTimeout(() => {
      x(!0), B(`${h(r)}?${new URLSearchParams({ q: a, role: m })}`, { signal: v.signal }).then((L) => f(L.data)).catch(() => {
      }).finally(() => x(!1));
    }, 300);
    return () => {
      window.clearTimeout(S), v.abort();
    };
  }, [o, m, r]), /* @__PURE__ */ e(C, { title: t("Check a product"), description: t("What a product earns today at its regular price, and which setting or rule decides it."), children: /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(i, { htmlFor: "loyalty-check-q", children: t("Product") }),
        /* @__PURE__ */ e(
          c,
          {
            id: "loyalty-check-q",
            type: "search",
            value: o,
            autoComplete: "off",
            placeholder: t("Search product name or SKU…"),
            onChange: (a) => l(a.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(i, { htmlFor: "loyalty-check-role", children: t("Customer role") }),
        /* @__PURE__ */ s(
          "select",
          {
            id: "loyalty-check-role",
            value: m,
            onChange: (a) => d(a.target.value),
            className: "cm:h-9 cm:w-full cm:rounded-md cm:border cm:border-input cm:bg-transparent cm:px-3 cm:text-sm cm:shadow-xs cm:focus-visible:ring-[3px] cm:focus-visible:ring-ring/50 cm:focus-visible:outline-none cm:dark:bg-input/30",
            children: [
              /* @__PURE__ */ e("option", { value: "", children: t("Any customer") }),
              n.map((a) => /* @__PURE__ */ e("option", { value: a.value, children: a.label }, a.value))
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ s("div", { "aria-live": "polite", "aria-busy": y, children: [
      u !== null && u.length === 0 && !y && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No product matches.") }),
      u !== null && u.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:rounded-md cm:border", "data-commerce-loyalty-check": "", children: u.map((a) => /* @__PURE__ */ s("li", { className: "cm:grid cm:gap-1 cm:px-3 cm:py-2.5 cm:sm:grid-cols-[minmax(0,1fr)_auto] cm:sm:items-center cm:sm:gap-4", children: [
        /* @__PURE__ */ s("div", { className: "cm:min-w-0", children: [
          /* @__PURE__ */ s("p", { className: "cm:text-sm cm:font-medium", children: [
            a.label,
            " ",
            /* @__PURE__ */ s("span", { className: "cm:text-muted-foreground", children: [
              "· ",
              a.rate
            ] })
          ] }),
          /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: a.reason })
        ] }),
        /* @__PURE__ */ s("p", { className: "cm:text-sm cm:tabular-nums cm:sm:text-right", children: [
          t(":points points on :price", { points: a.points, price: a.price }),
          a.capped && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: t("Capped at the maximum per order") })
        ] })
      ] }, a.id)) })
    ] })
  ] }) });
}
function H({ emails: r }) {
  const { Link: n } = b;
  return /* @__PURE__ */ e(C, { title: t("Emails"), description: t("Their wording and whether they are sent: Settings → Emails."), children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-3", children: r.map((c) => /* @__PURE__ */ s("li", { className: "cm:grid cm:gap-0.5", children: [
    /* @__PURE__ */ e(n, { href: h(c.href), className: "cm:text-sm cm:font-medium cm:underline cm:underline-offset-4 cm:hover:text-primary", children: c.label }),
    /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: c.description })
  ] }, c.key)) }) });
}
export {
  W as default
};
