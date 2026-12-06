import { i as K, d as W, e as B, j as a, b as e, P as H, F as M, t as c, c as P, a as l, S as A, K as U, g as Y, E as w, C as I, h as X, k as q, p as D, f as G } from "./main-BQM1NgpQ.js";
const J = { pending: "warning", on_hold: "warning", processing: "info", completed: "ok", cancelled: "error", refunded: "neutral", failed: "error" }, j = (m) => /* @__PURE__ */ new Date(`${m}T00:00:00`), O = (m) => j(m).toLocaleDateString(D(), { day: "numeric", month: "short" }), Q = new Intl.DateTimeFormat(D(), { day: "numeric", month: "short", year: "numeric" }), E = (m, s) => Q.formatRange(j(m), j(s));
function R({ mode: m, setup: s, health: y, period: d, analytics: p, canReports: $, kpis: b, sales: k, topProducts: C, noResultSearches: g, todo: S, widgets: T, recentOrders: t }) {
  const { Card: n, CardContent: o, CardHeader: i, CardTitle: h, CardDescription: _, Button: f } = P, { Link: u } = K;
  W();
  const L = s.filter((r) => !r.done), F = y.filter((r) => r.status !== "ok"), N = d.key === "today", z = d.compareFrom && d.compareTo ? E(d.compareFrom, d.compareTo) : null, V = Object.entries(B.dashboardWidgets()).filter(([r]) => T !== void 0 && r in T);
  return /* @__PURE__ */ a("div", { className: "commerce-dashboard cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(H, { title: c("Store"), description: /* @__PURE__ */ a(M, { children: [
      "Selling mode: ",
      m.label
    ] }) }),
    L.length > 0 && /* @__PURE__ */ a(n, { children: [
      /* @__PURE__ */ a(i, { children: [
        /* @__PURE__ */ e(h, { children: c("Set up your store") }),
        /* @__PURE__ */ e(_, { children: c(":done of :total done", { done: s.length - L.length, total: s.length }) })
      ] }),
      /* @__PURE__ */ e(o, { className: "cm:grid cm:gap-2", children: s.map((r) => /* @__PURE__ */ a(u, { href: l(r.href), className: "cm:flex cm:items-start cm:gap-3 cm:rounded-md cm:p-2 cm:hover:bg-muted", children: [
        /* @__PURE__ */ e("span", { "aria-hidden": !0, className: r.done ? "cm:text-emerald-600" : "cm:text-muted-foreground", children: r.done ? "✓" : "○" }),
        /* @__PURE__ */ a("span", { className: "cm:grid", children: [
          /* @__PURE__ */ e("span", { className: r.done ? "cm:text-muted-foreground cm:line-through" : "cm:font-medium", children: r.label }),
          r.description && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: r.description })
        ] })
      ] }, r.key)) })
    ] }),
    F.length > 0 && /* @__PURE__ */ a(n, { children: [
      /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: c("Needs attention") }) }),
      /* @__PURE__ */ e(o, { className: "cm:grid cm:gap-3", children: F.map((r) => /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          /* @__PURE__ */ e(A, { tone: r.status, children: r.status === "error" ? c("Problem") : c("Warning") }),
          /* @__PURE__ */ e("span", { className: "cm:font-medium", children: r.label })
        ] }),
        /* @__PURE__ */ e("p", { className: "cm:text-sm", children: r.message }),
        r.fix && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: r.fix })
      ] }, r.key)) })
    ] }),
    (p || b === void 0 || b.length > 0) && /* @__PURE__ */ a("section", { className: "cm:grid cm:gap-4", "aria-labelledby": "dashboard-overview", children: [
      /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-x-6 cm:gap-y-3", children: [
        /* @__PURE__ */ a("div", { children: [
          /* @__PURE__ */ e("h2", { id: "dashboard-overview", className: "cm:text-xl cm:font-semibold cm:tracking-tight", children: c("Sales overview") }),
          p && /* @__PURE__ */ e("p", { className: "cm:mt-1 cm:text-sm cm:text-muted-foreground", children: E(d.from, d.to) })
        ] }),
        p && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ e("div", { role: "group", "aria-label": c("Reporting period"), className: "commerce-dashboard-period", children: d.options.map((r) => /* @__PURE__ */ e(
            f,
            {
              type: "button",
              size: "sm",
              variant: r.value === d.key ? "default" : "ghost",
              "aria-pressed": r.value === d.key,
              onClick: () => K.router.get(l("commerce"), { period: r.value }, { preserveScroll: !0, preserveState: !0 }),
              children: r.label
            },
            r.value
          )) }),
          $ && /* @__PURE__ */ e(f, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(u, { href: l(`commerce/reports/sales?period=${d.key}`), children: c("View reports") }) })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "commerce-dashboard-kpis", children: b === void 0 ? Array.from({ length: 5 }, (r, v) => /* @__PURE__ */ e(U, { className: p && v === 0 ? "commerce-dashboard-sales-kpi" : void 0 }, v)) : b.map((r) => /* @__PURE__ */ e(Y, { kpi: r, className: r.key === "total_sales" ? "commerce-dashboard-sales-kpi" : void 0 }, r.key)) }),
      p && /* @__PURE__ */ a("div", { className: "commerce-dashboard-grid", children: [
        /* @__PURE__ */ a(n, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ a(i, { children: [
            /* @__PURE__ */ e(h, { children: c("Sales trend") }),
            z && /* @__PURE__ */ e(_, { children: c("Compared with :period", { period: z }) })
          ] }),
          /* @__PURE__ */ e(o, { children: k === void 0 ? /* @__PURE__ */ e("div", { className: "cm:h-[280px] cm:animate-pulse cm:rounded-md cm:bg-muted" }) : k.some((r) => r.total !== 0 || (r.previous ?? 0) !== 0) ? /* @__PURE__ */ e(
            I,
            {
              label: N ? c("Sales today and yesterday") : c("Daily sales this period and the previous period"),
              kind: N ? "bar" : "line",
              data: k,
              xKey: "date",
              height: 280,
              interpolation: "linear",
              formatX: O,
              format: X,
              formatAxis: (r) => q(r),
              series: [
                { key: "total", label: N ? c("Today") : c("Current period"), color: "var(--commerce-dashboard-current)" },
                { key: "previous", label: N ? c("Yesterday") : c("Previous period"), color: "var(--commerce-dashboard-previous)", dashed: !0 }
              ]
            }
          ) : /* @__PURE__ */ e("div", { className: "cm:grid cm:min-h-[280px] cm:content-center", children: /* @__PURE__ */ e(w, { title: c("No sales in these periods") }) }) })
        ] }),
        /* @__PURE__ */ a(n, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: c("Top products") }) }),
          /* @__PURE__ */ e(o, { children: C === void 0 ? /* @__PURE__ */ e(x, { rows: 5 }) : C.length === 0 ? /* @__PURE__ */ e(w, { title: c("No products sold this period") }) : /* @__PURE__ */ a("table", { className: "commerce-dashboard-table", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "col", children: c("Product") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Units") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Sales") })
            ] }) }),
            /* @__PURE__ */ e("tbody", { children: C.map((r) => /* @__PURE__ */ a("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "row", children: r.href ? /* @__PURE__ */ e(u, { href: l(r.href), children: r.title }) : r.title }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: r.units.toLocaleString() }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: r.revenue })
            ] }, r.product_id)) })
          ] }) })
        ] })
      ] }),
      p && g !== null && /* @__PURE__ */ a(n, { className: "commerce-dashboard-searches cm:min-w-0", children: [
        /* @__PURE__ */ a(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ e(h, { children: c("Top searches with no results") }),
            /* @__PURE__ */ e(_, { children: c("What shoppers looked for and didn’t find: products to add, or words to add to product names and synonyms.") })
          ] }),
          $ && g && g.length > 0 && /* @__PURE__ */ e(f, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: l(`commerce/reports/searches?view=not_found&period=${d.key}`), children: c("View all") }) })
        ] }),
        /* @__PURE__ */ e(o, { children: g === void 0 ? /* @__PURE__ */ e(x, { rows: 3 }) : g.length === 0 ? /* @__PURE__ */ e(w, { title: c("Every search found something this period") }) : /* @__PURE__ */ a("table", { className: "commerce-dashboard-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: c("Search term") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Searches") }),
            /* @__PURE__ */ e("th", { scope: "col", children: /* @__PURE__ */ e("span", { className: "cm:sr-only", children: c("Open search") }) })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: g.map((r) => /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "row", children: r.term }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: r.searches.toLocaleString(D()) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: /* @__PURE__ */ a("a", { href: r.url, target: "_blank", rel: "noopener noreferrer", "aria-label": `${c("Open search")}: ${r.term}`, children: [
              c("Open search"),
              " ",
              /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "↗" })
            ] }) })
          ] }, `${r.language}:${r.term}`)) })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ a("div", { className: "commerce-dashboard-grid commerce-dashboard-activity", "data-has-orders": t === void 0 || t.length > 0, children: [
      (t === void 0 || t.length > 0) && /* @__PURE__ */ a(n, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ a(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e(h, { children: c("Recent orders") }),
          t && /* @__PURE__ */ e(f, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: l("commerce/orders"), children: c("View orders") }) })
        ] }),
        /* @__PURE__ */ e(o, { children: t === void 0 ? /* @__PURE__ */ e(x, { rows: 5 }) : /* @__PURE__ */ a("table", { className: "commerce-dashboard-table commerce-dashboard-orders", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: c("Order") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-customer", children: c("Customer") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-date", children: c("Placed") }),
            /* @__PURE__ */ e("th", { scope: "col", children: c("Status") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Total") })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: t.map((r) => /* @__PURE__ */ a("tr", { children: [
            /* @__PURE__ */ a("th", { scope: "row", children: [
              /* @__PURE__ */ e(u, { href: l(r.href), children: r.number }),
              /* @__PURE__ */ e("span", { className: "commerce-dashboard-mobile-customer cm:text-xs cm:text-muted-foreground", children: r.customer })
            ] }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-customer cm:text-muted-foreground", children: r.customer ?? "—" }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-date cm:whitespace-nowrap cm:text-muted-foreground", children: G(r.placed_at, void 0, { day: "numeric", month: "short" }) }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(A, { tone: J[r.status_key], children: r.status }) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: r.total })
          ] }, r.id)) })
        ] }) })
      ] }),
      /* @__PURE__ */ a(n, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: c("To do") }) }),
        /* @__PURE__ */ e(o, { children: S === void 0 ? /* @__PURE__ */ e(x, { rows: 2 }) : S.length === 0 ? /* @__PURE__ */ e(w, { title: c("You’re caught up") }) : /* @__PURE__ */ e("ul", { className: "commerce-dashboard-tasks", children: S.map((r) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(u, { href: l(r.href), children: [
          /* @__PURE__ */ e("span", { children: r.label }),
          /* @__PURE__ */ e("strong", { children: r.count.toLocaleString() })
        ] }) }, r.key)) }) })
      ] })
    ] }),
    V.map(([r, v]) => /* @__PURE__ */ e(v, { ...T?.[r] }, r))
  ] });
}
function x({ rows: m }) {
  return /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1", "aria-hidden": "true", children: Array.from({ length: m }, (s, y) => /* @__PURE__ */ a("div", { className: "cm:flex cm:h-10 cm:items-center cm:justify-between", children: [
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-40 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-12 cm:animate-pulse cm:rounded cm:bg-muted" })
  ] }, y)) });
}
export {
  R as default
};
