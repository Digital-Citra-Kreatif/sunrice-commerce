import { i as R, d as E, e as H, j as r, b as e, P as M, F as P, t as c, c as U, a as t, S as K, K as V, f as W, E as C, C as Y, g as $, h as I, p as D } from "./main-CdOvQdCk.js";
const X = { pending: "warning", on_hold: "warning", processing: "info", completed: "ok", cancelled: "error", refunded: "neutral", failed: "error" }, T = (d) => /* @__PURE__ */ new Date(`${d}T00:00:00`), q = (d) => T(d).toLocaleDateString(D(), { day: "numeric", month: "short" }), G = new Intl.DateTimeFormat(D(), { day: "numeric", month: "short", year: "numeric" }), z = (d, l) => G.formatRange(T(d), T(l));
function Q({ mode: d, setup: l, health: N, period: m, analytics: g, canReports: A, kpis: p, sales: v, topProducts: x, todo: y, widgets: w, recentOrders: s }) {
  const { Card: o, CardContent: n, CardHeader: i, CardTitle: h, CardDescription: _, Button: S } = U, { Link: u } = R;
  E();
  const j = l.filter((a) => !a.done), L = N.filter((a) => a.status !== "ok"), b = m.key === "today", F = m.compareFrom && m.compareTo ? z(m.compareFrom, m.compareTo) : null, B = Object.entries(H.dashboardWidgets()).filter(([a]) => w !== void 0 && a in w);
  return /* @__PURE__ */ r("div", { className: "commerce-dashboard cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(M, { title: c("Store"), description: /* @__PURE__ */ r(P, { children: [
      "Selling mode: ",
      d.label
    ] }) }),
    j.length > 0 && /* @__PURE__ */ r(o, { children: [
      /* @__PURE__ */ r(i, { children: [
        /* @__PURE__ */ e(h, { children: c("Set up your store") }),
        /* @__PURE__ */ e(_, { children: c(":done of :total done", { done: l.length - j.length, total: l.length }) })
      ] }),
      /* @__PURE__ */ e(n, { className: "cm:grid cm:gap-2", children: l.map((a) => /* @__PURE__ */ r(u, { href: t(a.href), className: "cm:flex cm:items-start cm:gap-3 cm:rounded-md cm:p-2 cm:hover:bg-muted", children: [
        /* @__PURE__ */ e("span", { "aria-hidden": !0, className: a.done ? "cm:text-emerald-600" : "cm:text-muted-foreground", children: a.done ? "✓" : "○" }),
        /* @__PURE__ */ r("span", { className: "cm:grid", children: [
          /* @__PURE__ */ e("span", { className: a.done ? "cm:text-muted-foreground cm:line-through" : "cm:font-medium", children: a.label }),
          a.description && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: a.description })
        ] })
      ] }, a.key)) })
    ] }),
    L.length > 0 && /* @__PURE__ */ r(o, { children: [
      /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: c("Needs attention") }) }),
      /* @__PURE__ */ e(n, { className: "cm:grid cm:gap-3", children: L.map((a) => /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ r("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          /* @__PURE__ */ e(K, { tone: a.status, children: a.status === "error" ? c("Problem") : c("Warning") }),
          /* @__PURE__ */ e("span", { className: "cm:font-medium", children: a.label })
        ] }),
        /* @__PURE__ */ e("p", { className: "cm:text-sm", children: a.message }),
        a.fix && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: a.fix })
      ] }, a.key)) })
    ] }),
    (g || p === void 0 || p.length > 0) && /* @__PURE__ */ r("section", { className: "cm:grid cm:gap-4", "aria-labelledby": "dashboard-overview", children: [
      /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-x-6 cm:gap-y-3", children: [
        /* @__PURE__ */ r("div", { children: [
          /* @__PURE__ */ e("h2", { id: "dashboard-overview", className: "cm:text-xl cm:font-semibold cm:tracking-tight", children: c("Sales overview") }),
          g && /* @__PURE__ */ e("p", { className: "cm:mt-1 cm:text-sm cm:text-muted-foreground", children: z(m.from, m.to) })
        ] }),
        g && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ e("div", { role: "group", "aria-label": c("Reporting period"), className: "commerce-dashboard-period", children: m.options.map((a) => /* @__PURE__ */ e(
            S,
            {
              type: "button",
              size: "sm",
              variant: a.value === m.key ? "default" : "ghost",
              "aria-pressed": a.value === m.key,
              onClick: () => R.router.get(t("commerce"), { period: a.value }, { preserveScroll: !0, preserveState: !0 }),
              children: a.label
            },
            a.value
          )) }),
          A && /* @__PURE__ */ e(S, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(u, { href: t(`commerce/reports/sales?period=${m.key}`), children: c("View reports") }) })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "commerce-dashboard-kpis", children: p === void 0 ? Array.from({ length: 5 }, (a, f) => /* @__PURE__ */ e(V, { className: g && f === 0 ? "commerce-dashboard-sales-kpi" : void 0 }, f)) : p.map((a) => /* @__PURE__ */ e(W, { kpi: a, className: a.key === "total_sales" ? "commerce-dashboard-sales-kpi" : void 0 }, a.key)) }),
      g && /* @__PURE__ */ r("div", { className: "commerce-dashboard-grid", children: [
        /* @__PURE__ */ r(o, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ r(i, { children: [
            /* @__PURE__ */ e(h, { children: c("Sales trend") }),
            F && /* @__PURE__ */ e(_, { children: c("Compared with :period", { period: F }) })
          ] }),
          /* @__PURE__ */ e(n, { children: v === void 0 ? /* @__PURE__ */ e("div", { className: "cm:h-[280px] cm:animate-pulse cm:rounded-md cm:bg-muted" }) : v.some((a) => a.total !== 0 || (a.previous ?? 0) !== 0) ? /* @__PURE__ */ e(
            Y,
            {
              label: b ? c("Sales today and yesterday") : c("Daily sales this period and the previous period"),
              kind: b ? "bar" : "line",
              data: v,
              xKey: "date",
              height: 280,
              interpolation: "linear",
              formatX: q,
              format: $,
              formatAxis: (a) => I(a),
              series: [
                { key: "total", label: b ? c("Today") : c("Current period"), color: "var(--commerce-dashboard-current)" },
                { key: "previous", label: b ? c("Yesterday") : c("Previous period"), color: "var(--commerce-dashboard-previous)", dashed: !0 }
              ]
            }
          ) : /* @__PURE__ */ e("div", { className: "cm:grid cm:min-h-[280px] cm:content-center", children: /* @__PURE__ */ e(C, { title: c("No sales in these periods") }) }) })
        ] }),
        /* @__PURE__ */ r(o, { className: "cm:min-w-0", children: [
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: c("Top products") }) }),
          /* @__PURE__ */ e(n, { children: x === void 0 ? /* @__PURE__ */ e(k, { rows: 5 }) : x.length === 0 ? /* @__PURE__ */ e(C, { title: c("No products sold this period") }) : /* @__PURE__ */ r("table", { className: "commerce-dashboard-table", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "col", children: c("Product") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Units") }),
              /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Sales") })
            ] }) }),
            /* @__PURE__ */ e("tbody", { children: x.map((a) => /* @__PURE__ */ r("tr", { children: [
              /* @__PURE__ */ e("th", { scope: "row", children: a.href ? /* @__PURE__ */ e(u, { href: t(a.href), children: a.title }) : a.title }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number", children: a.units.toLocaleString() }),
              /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: a.revenue })
            ] }, a.product_id)) })
          ] }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "commerce-dashboard-grid commerce-dashboard-activity", "data-has-orders": s === void 0 || s.length > 0, children: [
      (s === void 0 || s.length > 0) && /* @__PURE__ */ r(o, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ r(i, { className: "cm:flex cm:flex-row cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e(h, { children: c("Recent orders") }),
          s && /* @__PURE__ */ e(S, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ e(u, { href: t("commerce/orders"), children: c("View orders") }) })
        ] }),
        /* @__PURE__ */ e(n, { children: s === void 0 ? /* @__PURE__ */ e(k, { rows: 5 }) : /* @__PURE__ */ r("table", { className: "commerce-dashboard-table commerce-dashboard-orders", children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("th", { scope: "col", children: c("Order") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-customer", children: c("Customer") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-order-date", children: c("Placed") }),
            /* @__PURE__ */ e("th", { scope: "col", children: c("Status") }),
            /* @__PURE__ */ e("th", { scope: "col", className: "commerce-dashboard-number", children: c("Total") })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: s.map((a) => /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ r("th", { scope: "row", children: [
              /* @__PURE__ */ e(u, { href: t(a.href), children: a.number }),
              /* @__PURE__ */ e("span", { className: "commerce-dashboard-mobile-customer cm:text-xs cm:text-muted-foreground", children: a.customer })
            ] }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-customer cm:text-muted-foreground", children: a.customer ?? "—" }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-order-date cm:whitespace-nowrap cm:text-muted-foreground", children: a.placed_at ? new Date(a.placed_at).toLocaleDateString(D(), { day: "numeric", month: "short" }) : "—" }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(K, { tone: X[a.status_key], children: a.status }) }),
            /* @__PURE__ */ e("td", { className: "commerce-dashboard-number cm:font-medium", children: a.total })
          ] }, a.id)) })
        ] }) })
      ] }),
      /* @__PURE__ */ r(o, { className: "cm:min-w-0", children: [
        /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(h, { children: c("To do") }) }),
        /* @__PURE__ */ e(n, { children: y === void 0 ? /* @__PURE__ */ e(k, { rows: 2 }) : y.length === 0 ? /* @__PURE__ */ e(C, { title: c("You’re caught up") }) : /* @__PURE__ */ e("ul", { className: "commerce-dashboard-tasks", children: y.map((a) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ r(u, { href: t(a.href), children: [
          /* @__PURE__ */ e("span", { children: a.label }),
          /* @__PURE__ */ e("strong", { children: a.count.toLocaleString() })
        ] }) }, a.key)) }) })
      ] })
    ] }),
    B.map(([a, f]) => /* @__PURE__ */ e(f, { ...w?.[a] }, a))
  ] });
}
function k({ rows: d }) {
  return /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1", "aria-hidden": "true", children: Array.from({ length: d }, (l, N) => /* @__PURE__ */ r("div", { className: "cm:flex cm:h-10 cm:items-center cm:justify-between", children: [
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-40 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ e("span", { className: "cm:h-4 cm:w-12 cm:animate-pulse cm:rounded cm:bg-muted" })
  ] }, N)) });
}
export {
  Q as default
};
