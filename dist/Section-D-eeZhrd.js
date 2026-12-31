import { u as P, a as T, b as h, t, R as p, j as n, c as e, P as E, d as f, y as R, i as N, z as U, x as B, S as q } from "./main-NH6LK2JO.js";
import { C as D } from "./Choice-HeKShUDY.js";
import { D as j } from "./DataTable-Bmgl07_Q.js";
const b = "commerce-loyalty-form", A = {
  earning: "What completed orders earn: the default rate, and rules for some products, dates or customer roles.",
  spending: "How customers use their points at checkout.",
  bonuses: "Points given for actions, on top of what orders earn.",
  expiry: "When points expire, the reminder before, and where the store shows what an order earns.",
  customers: "What customers have to spend. Open one to see their history or add or take points.",
  "gift-cards": "Codes customers redeem for loyalty points in My Account → Points: bought with a gift card product, or made here."
};
function $({ tab: r, tabs: s, form: c, defaultRate: i, rules: m, check: l, emails: o, customers: d, giftCards: u }) {
  const { Button: g } = f;
  P();
  const y = s.find((v) => v.key === r);
  T([{ label: t("Shop"), href: h("commerce") }, { label: t("Loyalty"), href: h("commerce/loyalty") }, { label: y?.label ?? "" }]);
  const [x, a] = p.useState(!1);
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      E,
      {
        title: t("Loyalty"),
        description: t(A[r] ?? ""),
        primary: c ? /* @__PURE__ */ e(g, { type: "submit", form: b, disabled: x, children: t("Save") }) : void 0
      }
    ),
    /* @__PURE__ */ e(F, { tabs: s, current: r }),
    r === "gift-cards" && u && /* @__PURE__ */ e(C, { title: t("Codes"), table: u, prop: "giftCards" }),
    c && /* @__PURE__ */ e(R, { form: c, id: b, onProcessing: a, storageKey: `commerce:loyalty:${r}` }, r),
    r === "earning" && m && /* @__PURE__ */ e(
      C,
      {
        title: t("Earning rules"),
        prop: "rules",
        table: m,
        description: t("Exceptions to the default rate (:rate): a rate rule gives the products it covers another rate; a multiplier rule (double points) multiplies what they earn. Of several rules of a kind, the highest priority wins.", { rate: i ?? "" })
      }
    ),
    r === "earning" && l && /* @__PURE__ */ e(H, { url: l.url, roles: l.roles }),
    r === "expiry" && o && o.length > 0 && /* @__PURE__ */ e(I, { emails: o }),
    r === "customers" && d && /* @__PURE__ */ e(w, { table: d, prop: "customers", items: t("Customers"), searchPlaceholder: t("Search name or email…") })
  ] });
}
function F({ tabs: r, current: s }) {
  const { Link: c } = N;
  return /* @__PURE__ */ e("nav", { "aria-label": t("Loyalty"), className: "cm:-mt-2 cm:overflow-x-auto", children: /* @__PURE__ */ e("div", { className: "cm:inline-flex cm:min-w-max cm:items-center cm:gap-1 cm:rounded-xl cm:bg-muted cm:p-1 cm:text-muted-foreground", children: r.map((i) => /* @__PURE__ */ e(
    c,
    {
      href: h(i.href),
      preserveScroll: !1,
      "aria-current": i.key === s ? "page" : void 0,
      className: U(
        "cm:inline-flex cm:h-8 cm:items-center cm:rounded-md cm:border cm:border-transparent cm:px-3 cm:text-sm cm:font-medium cm:whitespace-nowrap cm:text-foreground/60 cm:transition-colors cm:hover:text-foreground cm:focus-visible:ring-[3px] cm:focus-visible:ring-ring/50 cm:focus-visible:outline-none",
        i.key === s && "cm:bg-background cm:text-foreground cm:shadow-sm cm:dark:border-input cm:dark:bg-input/30"
      ),
      children: i.label
    },
    i.key
  )) }) });
}
function w({ table: r, prop: s, items: c, searchPlaceholder: i }) {
  const { Button: m } = f, { Link: l } = N;
  return /* @__PURE__ */ e(
    j,
    {
      ...r,
      items: c.toLowerCase(),
      only: [s, "flash", "errors"],
      searchPlaceholder: i,
      rowHref: (o) => o.href ? h(o.href) : null,
      emptyAction: r.createUrl ? /* @__PURE__ */ e(m, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(l, { href: h(r.createUrl), children: r.createLabel ?? t("New") }) }) : void 0,
      renderCell: (o, d) => d.type === "badge" && o[d.key] != null ? /* @__PURE__ */ e(q, { tone: o[`${d.key}_tone`] ?? "neutral", children: String(o[d.key]) }) : void 0
    }
  );
}
function C({ title: r, description: s, table: c, prop: i }) {
  const { Button: m } = f, { Link: l } = N;
  return /* @__PURE__ */ n("section", { className: "cm:grid cm:gap-3", "aria-label": r, children: [
    /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:max-w-3xl cm:gap-1", children: [
        /* @__PURE__ */ e("h2", { className: "cm:text-base cm:font-semibold", children: r }),
        s && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: s })
      ] }),
      c.createUrl && /* @__PURE__ */ e(m, { asChild: !0, size: "sm", children: /* @__PURE__ */ e(l, { href: h(c.createUrl), children: c.createLabel ?? t("New") }) })
    ] }),
    /* @__PURE__ */ e(w, { table: c, prop: i, items: r })
  ] });
}
function k({ title: r, description: s, children: c }) {
  const { Card: i, CardHeader: m, CardTitle: l, CardDescription: o, CardContent: d } = f;
  return /* @__PURE__ */ n(i, { children: [
    /* @__PURE__ */ n(m, { children: [
      /* @__PURE__ */ e(l, { children: r }),
      s && /* @__PURE__ */ e(o, { children: s })
    ] }),
    /* @__PURE__ */ e(d, { children: c })
  ] });
}
function H({ url: r, roles: s }) {
  const { Input: c, Label: i } = f, [m, l] = p.useState(""), [o, d] = p.useState(""), [u, g] = p.useState(null), [y, x] = p.useState(!1);
  return p.useEffect(() => {
    const a = m.trim();
    if (a.length < 2) {
      g(null);
      return;
    }
    const v = new AbortController(), S = window.setTimeout(() => {
      x(!0), B(`${h(r)}?${new URLSearchParams({ q: a, role: o })}`, { signal: v.signal }).then((L) => g(L.data)).catch(() => {
      }).finally(() => x(!1));
    }, 300);
    return () => {
      window.clearTimeout(S), v.abort();
    };
  }, [m, o, r]), /* @__PURE__ */ e(k, { title: t("Check a product"), description: t("What a product earns today at its regular price, and which setting or rule decides it."), children: /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-4", children: [
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(i, { htmlFor: "loyalty-check-q", children: t("Product") }),
        /* @__PURE__ */ e(
          c,
          {
            id: "loyalty-check-q",
            type: "search",
            value: m,
            autoComplete: "off",
            placeholder: t("Search product name or SKU…"),
            onChange: (a) => l(a.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(i, { htmlFor: "loyalty-check-role", children: t("Customer role") }),
        /* @__PURE__ */ e(
          D,
          {
            id: "loyalty-check-role",
            value: o,
            onChange: (a) => d(a),
            options: [["", t("Any customer")], ...s.map((a) => [a.value, a.label])]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ n("div", { "aria-live": "polite", "aria-busy": y, children: [
      u !== null && u.length === 0 && !y && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No product matches.") }),
      u !== null && u.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:rounded-md cm:border", "data-commerce-loyalty-check": "", children: u.map((a) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-1 cm:px-3 cm:py-2.5 cm:sm:grid-cols-[minmax(0,1fr)_auto] cm:sm:items-center cm:sm:gap-4", children: [
        /* @__PURE__ */ n("div", { className: "cm:min-w-0", children: [
          /* @__PURE__ */ n("p", { className: "cm:text-sm cm:font-medium", children: [
            a.label,
            " ",
            /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: [
              "· ",
              a.rate
            ] })
          ] }),
          /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: a.reason })
        ] }),
        /* @__PURE__ */ n("p", { className: "cm:text-sm cm:tabular-nums cm:sm:text-right", children: [
          t(":points points on :price", { points: a.points, price: a.price }),
          a.capped && /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: t("Capped at the maximum per order") })
        ] })
      ] }, a.id)) })
    ] })
  ] }) });
}
function I({ emails: r }) {
  const { Link: s } = N;
  return /* @__PURE__ */ e(k, { title: t("Emails"), description: t("Their wording and whether they are sent: Settings → Emails."), children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-3", children: r.map((c) => /* @__PURE__ */ n("li", { className: "cm:grid cm:gap-0.5", children: [
    /* @__PURE__ */ e(s, { href: h(c.href), className: "cm:text-sm cm:font-medium cm:underline cm:underline-offset-4 cm:hover:text-primary", children: c.label }),
    /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: c.description })
  ] }, c.key)) }) });
}
export {
  $ as default
};
