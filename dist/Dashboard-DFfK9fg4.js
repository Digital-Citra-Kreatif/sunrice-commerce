import { i as A, u as H, m as M, j as c, c as e, P, t as a, d as U, b as l, S as E, n as Y, K as q, E as w, o as I, q as X, r as G, h as j, f as J, v as V, p as W } from "./main-BpGCN7dO.js";
const O = { pending: "warning", on_hold: "warning", processing: "info", completed: "ok", cancelled: "error", refunded: "neutral", failed: "error" }, D = (m) => /* @__PURE__ */ new Date(`${m}T00:00:00`), Q = (m) => D(m).toLocaleDateString(V(W()), { day: "numeric", month: "short" }), Z = new Intl.DateTimeFormat(V(W()), { day: "numeric", month: "short", year: "numeric" }), F = (m, s) => Z.formatRange(D(m), D(s));
function ee({ mode: m, setup: s, health: y, period: d, analytics: p, canReports: $, kpis: g, sales: k, topProducts: C, noResultSearches: b, todo: S, widgets: T, recentOrders: n }) {
  const { Card: t, CardContent: o, CardHeader: i, CardTitle: h, CardDescription: _, Button: f } = U, { Link: u } = A;
  H();
  const z = s.filter((r) => !r.done), K = y.filter((r) => r.status !== "ok"), N = d.key === "today", L = d.compareFrom && d.compareTo ? F(d.compareFrom, d.compareTo) : null, B = Object.entries(M.dashboardWidgets()).filter(([r]) => T !== void 0 && r in T);
  return /* @__PURE__ */ c("div", { className: "commerce-dashboard cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(P, { title: a("Store"), description: a("Selling mode: :mode", { mode: m.label }) }),
    z.length > 0 && /* @__PURE__ */ c(t, { children: [
      /* @__PURE__ */ c(i, { children: [
        /* @__PURE__ */ e(h, { children: a("Set up your store") }),
        /* @__PURE__ */ e(_, { children: a(":done of :total done", { done: s.length - z.length, total: s.length }) })
      ] }),
      /* @__PURE__ */ e(o, { className: "cm:grid cm:gap-2", children: s.map((r) => /* @__PURE__ */ c(u, { href: l(r.href), className: "cm:flex cm:items-start cm:gap-3 cm:rounded-md cm:p-2 cm:hover:bg-muted", children: [
        /* @__PURE__ */ e("span", { "aria-hidden": !0, className: r.done ? "cm:text-emerald-600" : "cm:text-muted-foreground", children: r.done ? "✓" : "○" }),
        /* @__PURE__ */ c("span", { className: "cm:grid", children: [
          /* @__PURE__ */ e("span", { className: r.done ? "cm:text-muted-foreground cm:line-through" : "cm:font-medium", children: r.label }),
          r.description && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: r.description })
        ] })
      ] }, r.key)) })
    ] }),
    K.length > 0 && /* @__PURE__ */ c(t, { children: [
      /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: a("Needs attention") }) }),
      /* @__PURE__ */ e(o, { className: "cm:grid cm:gap-3", children: K.map((r) => /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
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
          p && /* @__PURE__ */ e("p", { className: "cm:mt-1 cm:text-sm cm:text-muted-foreground", children: F(d.from, d.to) })
        ] }),
        p && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ e("div", { role: "group", "aria-label": a("Reporting period"), className: "commerce-dashboard-period", children: d.options.map((r) => /* @__PURE__ */ e(
            f,
            {
              type: "button",
              size: "sm",
              variant: r.value === d.key ? "default" : "ghost",
              "aria-pressed": r.value === d.key,
              onClick: () => A.router.get(l("commerce"), { period: r.value }, { preserveScroll: !0, preserveState: !0 }),
              children: r.label
            },
            r.value
          )) }),
          $ && /* @__PURE__ */ e(f, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(u, { href: l(`commerce/reports/sales?period=${d.key}`), children: a("View reports") }) })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "commerce-dashboard-kpis", children: g === void 0 ? Array.from({ length: 5 }, (r, v) => /* @__PURE__ */ e(Y, { className: p && v === 0 ? "commerce-dashboard-sales-kpi" : void 0 }, v)) : g.map((r) => /* @__PURE__ */ e(q, { kpi: r, className: r.key === "total_sales" ? "commerce-dashboard-sales-kpi" : void 0 }, r.key)) }),
      p && /* @__PURE__ */ c("div", { className: "commerce-dashboard-grid", children: [
        /* @__PURE__ */ c(t, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(h, { children: a("Sales trend") }),
            L && /* @__PURE__ */ e(_, { children: a("Compared with :period", { period: L }) })
          ] }),
          /* @__PURE__ */ e(o, { children: k === void 0 ? /* @__PURE__ */ e("div", { className: "cm:h-[280px] cm:animate-pulse cm:rounded-md cm:bg-muted" }) : k.some((r) => r.total !== 0 || (r.previous ?? 0) !== 0) ? /* @__PURE__ */ e(
            I,
            {
              label: N ? a("Sales today and yesterday") : a("Daily sales this period and the previous period"),
              kind: N ? "bar" : "line",
              data: k,
              xKey: "date",
              height: 280,
              interpolation: "linear",
              formatX: Q,
              format: X,
              formatAxis: (r) => G(r),
              series: [
                { key: "total", label: N ? a("Today") : a("Current period"), color: "var(--primary)" },
                { key: "previous", label: N ? a("Yesterday") : a("Previous period"), color: "var(--muted-foreground)", dashed: !0 }
              ]
            }
          ) : /* @__PURE__ */ e("div", { className: "cm:grid cm:min-h-[280px] cm:content-center", children: /* @__PURE__ */ e(w, { title: a("No sales in these periods") }) }) })
        ] }),
        /* @__PURE__ */ c(t, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: a("Top products") }) }),
          /* @__PURE__ */ e(o, { children: C === void 0 ? /* @__PURE__ */ e(x, { rows: 5 }) : C.length === 0 ? /* @__PURE__ */ e(w, { title: a("No products sold this period") }) : /* @__PURE__ */ c("table", { className: "commerce-dashboard-table", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ c("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "col", children: a("Product") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Units") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Sales") })
            ] }) }),
            /* @__PURE__ */ e("tbody", { children: C.map((r) => /* @__PURE__ */ c("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "row", children: r.href ? /* @__PURE__ */ e(u, { href: l(r.href), children: r.title }) : r.title }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: j(r.units) }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: r.revenue })
            ] }, r.product_id)) })
          ] }) })
        ] })
      ] }),
      p && b !== null && /* @__PURE__ */ c(t, { className: "commerce-dashboard-searches cm:min-w-0", children: [
        /* @__PURE__ */ c(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
            /* @__PURE__ */ e(h, { children: a("Top searches with no results") }),
            /* @__PURE__ */ e(_, { children: a("What shoppers looked for and didn’t find: products to add, or words to add to product names and synonyms.") })
          ] }),
          $ && b && b.length > 0 && /* @__PURE__ */ e(f, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: l(`commerce/reports/searches?view=not_found&period=${d.key}`), children: a("View all") }) })
        ] }),
        /* @__PURE__ */ e(o, { children: b === void 0 ? /* @__PURE__ */ e(x, { rows: 3 }) : b.length === 0 ? /* @__PURE__ */ e(w, { title: a("Every search found something this period") }) : /* @__PURE__ */ c("table", { className: "commerce-dashboard-table", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: a("Search term") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Searches") }),
            /* @__PURE__ */ e("th", { scope: "col", children: /* @__PURE__ */ e("span", { className: "cm:sr-only", children: a("Open search") }) })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: b.map((r) => /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "row", children: r.term }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: j(r.searches) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: /* @__PURE__ */ c("a", { href: r.url, target: "_blank", rel: "noopener noreferrer", "aria-label": `${a("Open search")}: ${r.term}`, children: [
              a("Open search"),
              " ",
              /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "↗" })
            ] }) })
          ] }, `${r.language}:${r.term}`)) })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { className: "commerce-dashboard-grid commerce-dashboard-activity", "data-has-orders": n === void 0 || n.length > 0, children: [
      (n === void 0 || n.length > 0) && /* @__PURE__ */ c(t, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ c(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e(h, { children: a("Recent orders") }),
          n && /* @__PURE__ */ e(f, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: l("commerce/orders"), children: a("View orders") }) })
        ] }),
        /* @__PURE__ */ e(o, { children: n === void 0 ? /* @__PURE__ */ e(x, { rows: 5 }) : /* @__PURE__ */ c("table", { className: "commerce-dashboard-table commerce-dashboard-orders", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: a("Order") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-customer", children: a("Customer") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-date", children: a("Placed") }),
            /* @__PURE__ */ e("th", { scope: "col", children: a("Status") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: a("Total") })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: n.map((r) => /* @__PURE__ */ c("tr", { children: [
            /* @__PURE__ */ c("th", { scope: "row", children: [
              /* @__PURE__ */ e(u, { href: l(r.href), children: r.number }),
              /* @__PURE__ */ e("span", { className: "commerce-dashboard-mobile-customer cm:text-xs cm:text-muted-foreground", children: r.customer })
            ] }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-customer cm:text-muted-foreground", children: r.customer ?? "—" }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-date cm:whitespace-nowrap cm:text-muted-foreground", children: J(r.placed_at) }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(E, { tone: O[r.status_key], children: r.status }) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: r.total })
          ] }, r.id)) })
        ] }) })
      ] }),
      /* @__PURE__ */ c(t, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: a("To do") }) }),
        /* @__PURE__ */ e(o, { children: S === void 0 ? /* @__PURE__ */ e(x, { rows: 2 }) : S.length === 0 ? /* @__PURE__ */ e(w, { title: a("You’re caught up") }) : /* @__PURE__ */ e("ul", { className: "commerce-dashboard-tasks", children: S.map((r) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ c(u, { href: l(r.href), children: [
          /* @__PURE__ */ e("span", { children: r.label }),
          /* @__PURE__ */ e("strong", { children: j(r.count) })
        ] }) }, r.key)) }) })
      ] })
    ] }),
    B.map(([r, v]) => /* @__PURE__ */ e(v, { ...T?.[r] }, r))
  ] });
}
function x({ rows: m }) {
  return /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1", "aria-hidden": "true", children: Array.from({ length: m }, (s, y) => /* @__PURE__ */ c("div", { className: "cm:flex cm:h-10 cm:items-center cm:justify-between", children: [
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-40 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-12 cm:animate-pulse cm:rounded cm:bg-muted" })
  ] }, y)) });
}
export {
  ee as default
};
