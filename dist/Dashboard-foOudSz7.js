import { i as A, u as M, n as P, j as c, c as e, P as U, t as a, d as v, b as l, S as E, o as Y, K as q, E as x, q as I, r as X, v as G, k as _, f as J, w as W, p as B } from "./main-BvhVSF-m.js";
const $ = (d) => /* @__PURE__ */ new Date(`${d}T00:00:00`), O = (d) => $(d).toLocaleDateString(W(B()), { day: "numeric", month: "short" }), Q = new Intl.DateTimeFormat(W(B()), { day: "numeric", month: "short", year: "numeric" }), F = (d, s) => Q.formatRange($(d), $(s));
function R({ mode: d, setup: s, health: y, period: m, analytics: p, canReports: L, kpis: g, sales: C, topProducts: k, noResultSearches: b, todo: S, widgets: T, recentOrders: t }) {
  const { Card: n, CardContent: o, CardHeader: i, CardTitle: h, CardDescription: j, Button: D } = v, { Link: u } = A;
  M();
  const K = s.filter((r) => !r.done), V = y.filter((r) => r.status !== "ok"), f = m.key === "today", z = m.compareFrom && m.compareTo ? F(m.compareFrom, m.compareTo) : null, H = Object.entries(P.dashboardWidgets()).filter(([r]) => T !== void 0 && r in T);
  return /* @__PURE__ */ c("div", { className: "commerce-dashboard cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(U, { title: a("Store"), description: a("Selling mode: :mode", { mode: d.label }) }),
    K.length > 0 && /* @__PURE__ */ c(n, { children: [
      /* @__PURE__ */ c(i, { children: [
        /* @__PURE__ */ e(h, { children: a("Set up your store") }),
        /* @__PURE__ */ e(j, { children: a(":done of :total done", { done: s.length - K.length, total: s.length }) })
      ] }),
      /* @__PURE__ */ e(o, { className: "cm:grid cm:gap-2", children: s.map((r) => /* @__PURE__ */ c(u, { href: l(r.href), className: "cm:flex cm:items-start cm:gap-3 cm:rounded-md cm:p-2 cm:hover:bg-muted", children: [
        /* @__PURE__ */ e("span", { "aria-hidden": !0, className: r.done ? "cm:text-emerald-600" : "cm:text-muted-foreground", children: r.done ? "✓" : "○" }),
        /* @__PURE__ */ c("span", { className: "cm:grid", children: [
          /* @__PURE__ */ e("span", { className: r.done ? "cm:text-muted-foreground cm:line-through" : "cm:font-medium", children: r.label }),
          r.description && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: r.description })
        ] })
      ] }, r.key)) })
    ] }),
    V.length > 0 && /* @__PURE__ */ c(n, { children: [
      /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: a("Needs attention") }) }),
      /* @__PURE__ */ e(o, { className: "cm:grid cm:gap-3", children: V.map((r) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          /* @__PURE__ */ e(E, { tone: r.status, children: r.status === "error" ? a("Problem") : a("Warning") }),
          /* @__PURE__ */ e("span", { className: "cm:font-medium", children: r.label })
        ] }),
        /* @__PURE__ */ e("p", { className: "cm:text-sm", children: r.message }),
        r.fix && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: r.fix })
      ] }, r.key)) })
    ] }),
    (p || g === void 0 || g.length > 0) && /* @__PURE__ */ c("section", { className: "cm:grid cm:gap-4", "aria-labelledby": "dashboard-overview", children: [
      /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-x-6 cm:gap-y-3", children: [
        /* @__PURE__ */ c("div", { children: [
          /* @__PURE__ */ e("h2", { id: "dashboard-overview", className: "cm:text-xl cm:font-semibold cm:tracking-tight", children: a("Sales overview") }),
          p && /* @__PURE__ */ e("p", { className: "cm:mt-1 cm:text-sm cm:text-muted-foreground", children: F(m.from, m.to) })
        ] }),
        p && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ e(v.Tabs, { value: m.key, onValueChange: (r) => A.router.get(l("commerce"), { period: r }, { preserveScroll: !0, preserveState: !0 }), children: /* @__PURE__ */ e(v.TabsList, { "aria-label": a("Reporting period"), children: m.options.map((r) => /* @__PURE__ */ e(v.TabsTrigger, { value: r.value, children: r.label }, r.value)) }) }),
          L && /* @__PURE__ */ e(D, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(u, { href: l(`commerce/reports/sales?period=${m.key}`), children: a("View reports") }) })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "commerce-dashboard-kpis", children: g === void 0 ? Array.from({ length: 5 }, (r, N) => /* @__PURE__ */ e(Y, { className: p && N === 0 ? "commerce-dashboard-sales-kpi" : void 0 }, N)) : g.map((r) => /* @__PURE__ */ e(q, { kpi: r, className: r.key === "total_sales" ? "commerce-dashboard-sales-kpi" : void 0 }, r.key)) }),
      p && /* @__PURE__ */ c("div", { className: "commerce-dashboard-grid", children: [
        /* @__PURE__ */ c(n, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(h, { children: a("Sales trend") }),
            z && /* @__PURE__ */ e(j, { children: a("Compared with :period", { period: z }) })
          ] }),
          /* @__PURE__ */ e(o, { children: C === void 0 ? /* @__PURE__ */ e("div", { className: "cm:h-[280px] cm:animate-pulse cm:rounded-md cm:bg-muted" }) : C.some((r) => r.total !== 0 || (r.previous ?? 0) !== 0) ? /* @__PURE__ */ e(
            I,
            {
              label: f ? a("Sales today and yesterday") : a("Daily sales this period and the previous period"),
              kind: f ? "bar" : "line",
              data: C,
              xKey: "date",
              height: 280,
              interpolation: "linear",
              formatX: O,
              format: X,
              formatAxis: (r) => G(r),
              series: [
                { key: "total", label: f ? a("Today") : a("Current period"), color: "var(--primary)" },
                { key: "previous", label: f ? a("Yesterday") : a("Previous period"), color: "var(--muted-foreground)", dashed: !0 }
              ]
            }
          ) : /* @__PURE__ */ e("div", { className: "cm:grid cm:min-h-[280px] cm:content-center", children: /* @__PURE__ */ e(x, { title: a("No sales in these periods") }) }) })
        ] }),
        /* @__PURE__ */ c(n, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: a("Top products") }) }),
          /* @__PURE__ */ e(o, { children: k === void 0 ? /* @__PURE__ */ e(w, { rows: 5 }) : k.length === 0 ? /* @__PURE__ */ e(x, { title: a("No products sold this period") }) : /* @__PURE__ */ c("table", { className: "commerce-dashboard-table", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ c("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "col", children: a("Product") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Units") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Sales") })
            ] }) }),
            /* @__PURE__ */ e("tbody", { children: k.map((r) => /* @__PURE__ */ c("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "row", children: r.href ? /* @__PURE__ */ e(u, { href: l(r.href), children: r.title }) : r.title }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: _(r.units) }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: r.revenue })
            ] }, r.product_id)) })
          ] }) })
        ] })
      ] }),
      p && b !== null && /* @__PURE__ */ c(n, { className: "commerce-dashboard-searches cm:min-w-0", children: [
        /* @__PURE__ */ c(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ e(h, { children: a("Top searches with no results") }),
            /* @__PURE__ */ e(j, { children: a("What shoppers looked for and didn’t find: products to add, or words to add to product names and synonyms.") })
          ] }),
          L && b && b.length > 0 && /* @__PURE__ */ e(D, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: l(`commerce/reports/searches?view=not_found&period=${m.key}`), children: a("View all") }) })
        ] }),
        /* @__PURE__ */ e(o, { children: b === void 0 ? /* @__PURE__ */ e(w, { rows: 3 }) : b.length === 0 ? /* @__PURE__ */ e(x, { title: a("Every search found something this period") }) : /* @__PURE__ */ c("table", { className: "commerce-dashboard-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: a("Search term") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Searches") }),
            /* @__PURE__ */ e("th", { scope: "col", children: /* @__PURE__ */ e("span", { className: "cm:sr-only", children: a("Open search") }) })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: b.map((r) => /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "row", children: r.term }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: _(r.searches) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noopener noreferrer", "aria-label": `${a("Open search")}: ${r.term}`, children: [
              a("Open search"),
              " ",
              /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "↗" })
            ] }) })
          ] }, `${r.language}:${r.term}`)) })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { className: "commerce-dashboard-grid commerce-dashboard-activity", "data-has-orders": t === void 0 || t.length > 0, children: [
      (t === void 0 || t.length > 0) && /* @__PURE__ */ c(n, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ c(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e(h, { children: a("Recent orders") }),
          t && /* @__PURE__ */ e(D, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: l("commerce/orders"), children: a("View all orders") }) })
        ] }),
        /* @__PURE__ */ e(o, { children: t === void 0 ? /* @__PURE__ */ e(w, { rows: 5 }) : /* @__PURE__ */ c("table", { className: "commerce-dashboard-table commerce-dashboard-orders", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: a("Order number") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-customer", children: a("Customer") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-date", children: a("Placed") }),
            /* @__PURE__ */ e("th", { scope: "col", children: a("Status") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Total") })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: t.map((r) => /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ c("th", { scope: "row", children: [
              /* @__PURE__ */ e(u, { href: l(r.href), children: r.number }),
              /* @__PURE__ */ e("span", { className: "commerce-dashboard-mobile-customer cm:text-xs cm:text-muted-foreground", children: r.customer })
            ] }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-customer cm:text-muted-foreground", children: r.customer ?? "—" }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-date cm:whitespace-nowrap cm:text-muted-foreground", children: J(r.placed_at) }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(E, { tone: r.status_tone, children: r.status }) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: r.total })
          ] }, r.id)) })
        ] }) })
      ] }),
      /* @__PURE__ */ c(n, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: a("To do") }) }),
        /* @__PURE__ */ e(o, { children: S === void 0 ? /* @__PURE__ */ e(w, { rows: 2 }) : S.length === 0 ? /* @__PURE__ */ e(x, { title: a("You’re caught up") }) : /* @__PURE__ */ e("ul", { className: "commerce-dashboard-tasks", children: S.map((r) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ c(u, { href: l(r.href), children: [
          /* @__PURE__ */ e("span", { children: r.label }),
          /* @__PURE__ */ e("strong", { children: _(r.count) })
        ] }) }, r.key)) }) })
      ] })
    ] }),
    H.map(([r, N]) => /* @__PURE__ */ e(N, { ...T?.[r] }, r))
  ] });
}
function w({ rows: d }) {
  return /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1", "aria-hidden": "true", children: Array.from({ length: d }, (s, y) => /* @__PURE__ */ c("div", { className: "cm:flex cm:h-10 cm:items-center cm:justify-between", children: [
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-40 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-12 cm:animate-pulse cm:rounded cm:bg-muted" })
  ] }, y)) });
}
export {
  R as default
};
