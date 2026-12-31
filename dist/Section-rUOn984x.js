import { u as T, a as P, b as p, t, R as g, j as s, c as e, P as E, d as u, h as R, z as U, i as C, y as B, S as q } from "./main-BvhVSF-m.js";
import { C as D } from "./Choice-C6tMIeB3.js";
import { D as j } from "./DataTable-Bk4WDg9W.js";
const N = "commerce-loyalty-form", A = {
  earning: "What completed orders earn: the default rate, and rules for some products, dates or customer roles.",
  spending: "How customers use their points at checkout.",
  bonuses: "Points given for actions, on top of what orders earn.",
  expiry: "When points expire, the reminder before, and where the store shows what an order earns.",
  customers: "What customers have to spend. Open one to see their history or add or take points.",
  "gift-cards": "Codes customers redeem for loyalty points in My Account → Points: bought with a gift card product, or made here."
};
function $({ tab: r, tabs: n, form: a, defaultRate: i, rules: o, check: m, emails: l, customers: d, giftCards: h }) {
  const { Button: y } = u;
  T();
  const x = n.find((v) => v.key === r);
  P([{ label: t("Shop"), href: p("commerce") }, { label: t("Loyalty"), href: p("commerce/loyalty") }, { label: x?.label ?? "" }]);
  const [f, c] = g.useState(!1);
  return /* @__PURE__ */ s("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      E,
      {
        title: t("Loyalty"),
        description: t(A[r] ?? ""),
        primary: a ? /* @__PURE__ */ s(y, { type: "submit", form: N, disabled: f, children: [
          f && /* @__PURE__ */ e(R, {}),
          t("Save")
        ] }) : void 0
      }
    ),
    /* @__PURE__ */ e(F, { tabs: n, current: r }),
    r === "gift-cards" && h && /* @__PURE__ */ e(S, { title: t("Codes"), table: h, prop: "giftCards" }),
    a && /* @__PURE__ */ e(U, { form: a, id: N, onProcessing: c, storageKey: `commerce:loyalty:${r}` }, r),
    r === "earning" && o && /* @__PURE__ */ e(
      S,
      {
        title: t("Earning rules"),
        prop: "rules",
        table: o,
        description: t("Exceptions to the default rate (:rate): a rate rule gives the products it covers another rate; a multiplier rule (double points) multiplies what they earn. Of several rules of a kind, the highest priority wins.", { rate: i ?? "" })
      }
    ),
    r === "earning" && m && /* @__PURE__ */ e(H, { url: m.url, roles: m.roles }),
    r === "expiry" && l && l.length > 0 && /* @__PURE__ */ e(I, { emails: l }),
    r === "customers" && d && /* @__PURE__ */ e(k, { table: d, prop: "customers", items: t("Customers"), searchPlaceholder: t("Search name or email…") })
  ] });
}
function F({ tabs: r, current: n }) {
  const { Link: a } = C;
  return /* @__PURE__ */ e(u.Tabs, { value: n, activationMode: "manual", children: /* @__PURE__ */ e(u.TabsList, { "aria-label": t("Loyalty"), children: r.map((i) => /* @__PURE__ */ e(u.TabsTrigger, { value: i.key, asChild: !0, children: /* @__PURE__ */ e(a, { href: p(i.href), "aria-current": i.key === n ? "page" : void 0, children: i.label }) }, i.key)) }) });
}
function k({ table: r, prop: n, items: a, searchPlaceholder: i }) {
  const { Button: o } = u, { Link: m } = C;
  return /* @__PURE__ */ e(
    j,
    {
      ...r,
      items: a.toLowerCase(),
      only: [n, "flash", "errors"],
      searchPlaceholder: i,
      rowHref: (l) => l.href ? p(l.href) : null,
      emptyAction: r.createUrl ? /* @__PURE__ */ e(o, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(m, { href: p(r.createUrl), children: r.createLabel ?? t("New") }) }) : void 0,
      renderCell: (l, d) => d.type === "badge" && l[d.key] != null ? /* @__PURE__ */ e(q, { tone: l[`${d.key}_tone`] ?? "neutral", children: String(l[d.key]) }) : void 0
    }
  );
}
function S({ title: r, description: n, table: a, prop: i }) {
  const { Button: o } = u, { Link: m } = C;
  return /* @__PURE__ */ s("section", { className: "cm:grid cm:gap-3", "aria-label": r, children: [
    /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ s("div", { className: "cm:grid cm:max-w-3xl cm:gap-1", children: [
        /* @__PURE__ */ e("h2", { className: "cm:text-base cm:font-semibold", children: r }),
        n && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: n })
      ] }),
      a.createUrl && /* @__PURE__ */ e(o, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(m, { href: p(a.createUrl), children: a.createLabel ?? t("New") }) })
    ] }),
    /* @__PURE__ */ e(k, { table: a, prop: i, items: r })
  ] });
}
function b({ title: r, description: n, children: a }) {
  const { Card: i, CardHeader: o, CardTitle: m, CardDescription: l, CardContent: d } = u;
  return /* @__PURE__ */ s(i, { children: [
    /* @__PURE__ */ s(o, { children: [
      /* @__PURE__ */ e(m, { children: r }),
      n && /* @__PURE__ */ e(l, { children: n })
    ] }),
    /* @__PURE__ */ e(d, { children: a })
  ] });
}
function H({ url: r, roles: n }) {
  const { Input: a, Label: i } = u, [o, m] = g.useState(""), [l, d] = g.useState(""), [h, y] = g.useState(null), [x, f] = g.useState(!1);
  return g.useEffect(() => {
    const c = o.trim();
    if (c.length < 2) {
      y(null);
      return;
    }
    const v = new AbortController(), w = window.setTimeout(() => {
      f(!0), B(`${p(r)}?${new URLSearchParams({ q: c, role: l })}`, { signal: v.signal }).then((L) => y(L.data)).catch(() => {
      }).finally(() => f(!1));
    }, 300);
    return () => {
      window.clearTimeout(w), v.abort();
    };
  }, [o, l, r]), /* @__PURE__ */ e(b, { title: t("Check a product"), description: t("What a product earns today at its regular price, and which setting or rule decides it."), children: /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(i, { htmlFor: "loyalty-check-q", children: t("Product") }),
        /* @__PURE__ */ e(
          a,
          {
            id: "loyalty-check-q",
            type: "search",
            value: o,
            autoComplete: "off",
            placeholder: t("Search product name or SKU…"),
            onChange: (c) => m(c.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(i, { htmlFor: "loyalty-check-role", children: t("Customer role") }),
        /* @__PURE__ */ e(
          D,
          {
            id: "loyalty-check-role",
            value: l,
            onChange: (c) => d(c),
            options: [["", t("Any customer")], ...n.map((c) => [c.value, c.label])]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ s("div", { "aria-live": "polite", "aria-busy": x, children: [
      h !== null && h.length === 0 && !x && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No product matches.") }),
      h !== null && h.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:rounded-md cm:border", "data-commerce-loyalty-check": "", children: h.map((c) => /* @__PURE__ */ s("li", { className: "cm:grid cm:gap-1 cm:px-3 cm:py-2.5 cm:sm:grid-cols-[minmax(0,1fr)_auto] cm:sm:items-center cm:sm:gap-4", children: [
        /* @__PURE__ */ s("div", { className: "cm:min-w-0", children: [
          /* @__PURE__ */ s("p", { className: "cm:text-sm cm:font-medium", children: [
            c.label,
            " ",
            /* @__PURE__ */ s("span", { className: "cm:text-muted-foreground", children: [
              "· ",
              c.rate
            ] })
          ] }),
          /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: c.reason })
        ] }),
        /* @__PURE__ */ s("p", { className: "cm:text-sm cm:tabular-nums cm:sm:text-right", children: [
          t(":points points on :price", { points: c.points, price: c.price }),
          c.capped && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: t("Capped at the maximum per order") })
        ] })
      ] }, c.id)) })
    ] })
  ] }) });
}
function I({ emails: r }) {
  const { Link: n } = C;
  return /* @__PURE__ */ e(b, { title: t("Emails"), description: t("Their wording and whether they are sent: Settings → Emails."), children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-3", children: r.map((a) => /* @__PURE__ */ s("li", { className: "cm:grid cm:gap-0.5", children: [
    /* @__PURE__ */ e(n, { href: p(a.href), className: "cm:text-sm cm:font-medium cm:underline cm:underline-offset-4 cm:hover:text-primary", children: a.label }),
    /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: a.description })
  ] }, a.key)) }) });
}
export {
  $ as default
};
