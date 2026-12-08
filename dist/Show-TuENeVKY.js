import { i as J, d as Q, u as Y, a as s, t as r, R as P, j as t, b as a, P as ee, x as D, c as ae, g as ce, C as re, k as te, E as ne, h as B, p as y } from "./main-BlVzHQtT.js";
const E = (c) => c.toLocaleString(y(), { maximumFractionDigits: 0 });
function l(c, o) {
  return c == null || c === "" ? "—" : o === "datetime" && typeof c == "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(c) ? (/* @__PURE__ */ new Date(`${c.replace(" ", "T").slice(0, 16)}:00Z`)).toLocaleString(y(), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) : typeof c != "number" ? o === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(c)) ? (/* @__PURE__ */ new Date(`${c}T00:00:00`)).toLocaleDateString(y(), { day: "numeric", month: "short", year: "numeric" }) : String(c) : o === "money" ? B(c) : o === "percent" ? `${c.toLocaleString(y(), { maximumFractionDigits: 1 })}%` : E(c);
}
const F = (c) => c === "money" || c === "count" || c === "percent";
function me({ report: c, reports: o, period: i, result: n, exportUrl: L, dataMayBeDelayed: A }) {
  const {
    Card: f,
    CardContent: v,
    CardHeader: I,
    CardTitle: Z,
    CardDescription: q,
    Button: R,
    Input: $,
    Label: h,
    Select: b,
    SelectContent: k,
    SelectItem: m,
    SelectTrigger: x,
    SelectValue: w,
    Table: z,
    TableBody: G,
    TableCell: u,
    TableHead: V,
    TableHeader: O,
    TableRow: N
  } = ae, { Link: j, router: H } = J;
  Q(), Y([{ label: r("Shop"), href: s("commerce") }, { label: r("Reports"), href: s("commerce/reports") }, { label: c.label }]);
  const [C, U] = P.useState(i.from), [S, W] = P.useState(i.to), g = (e) => H.get(s(`commerce/reports/${c.key}`), { from: i.from, to: i.to, interval: i.interval, compare: i.compare, ...c.view ? { view: c.view } : {}, ...e }, { preserveScroll: !0 }), K = c.views ?? [], p = n.actionLabel && n.rows.some((e) => e.url) ? n.actionLabel : null, M = !!n.chart && n.columns.find((e) => e.key === n.chart?.series[0]?.key)?.kind === "money", X = M ? (e) => B(e) : E;
  return /* @__PURE__ */ t("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      ee,
      {
        title: r("Reports"),
        description: c.description || void 0,
        menu: L ? [{ label: r("Export CSV"), href: L, download: !0 }] : void 0
      }
    ),
    A && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: r("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a("nav", { "aria-label": r("Reports"), className: "cm:flex cm:flex-wrap cm:gap-1", children: o.map((e) => /* @__PURE__ */ a(
      j,
      {
        href: s(`commerce/reports/${e.key}`),
        "aria-current": e.key === c.key ? "page" : void 0,
        className: D("cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm", e.key === c.key ? "cm:bg-primary cm:text-primary-foreground" : "cm:hover:bg-muted"),
        children: e.label
      },
      e.key
    )) }),
    c.usesDates && /* @__PURE__ */ a(f, { children: /* @__PURE__ */ t(v, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6", children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-preset", children: r("Period") }),
        /* @__PURE__ */ t(b, { value: i.preset ?? "custom", onValueChange: (e) => e !== "custom" && H.get(s(`commerce/reports/${c.key}`), { period: e, compare: i.compare, ...c.view ? { view: c.view } : {} }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(x, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(w, {}) }),
          /* @__PURE__ */ t(k, { children: [
            Object.entries(i.presets).map(([e, T]) => /* @__PURE__ */ a(m, { value: e, children: r(T) }, e)),
            /* @__PURE__ */ a(m, { value: "custom", children: r("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ t("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), g({ from: C, to: S });
      }, children: [
        /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(h, { htmlFor: "report-from", children: r("From") }),
          /* @__PURE__ */ a($, { id: "report-from", type: "date", value: C, max: S, onChange: (e) => U(e.target.value) })
        ] }),
        /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(h, { htmlFor: "report-to", children: r("To") }),
          /* @__PURE__ */ a($, { id: "report-to", type: "date", value: S, min: C, onChange: (e) => W(e.target.value) })
        ] }),
        /* @__PURE__ */ a(R, { type: "submit", variant: "outline", children: r("Apply") })
      ] }),
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-compare", children: r("Compare with") }),
        /* @__PURE__ */ t(b, { value: i.compare, onValueChange: (e) => g({ compare: e }), children: [
          /* @__PURE__ */ a(x, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(w, {}) }),
          /* @__PURE__ */ t(k, { children: [
            /* @__PURE__ */ a(m, { value: "previous", children: r("Previous period") }),
            /* @__PURE__ */ a(m, { value: "year", children: r("Same period last year") }),
            /* @__PURE__ */ a(m, { value: "none", children: r("Nothing") })
          ] })
        ] })
      ] }),
      c.key === "sales" && /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-interval", children: r("Group by") }),
        /* @__PURE__ */ t(b, { value: i.interval, onValueChange: (e) => g({ interval: e }), children: [
          /* @__PURE__ */ a(x, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(w, {}) }),
          /* @__PURE__ */ t(k, { children: [
            /* @__PURE__ */ a(m, { value: "day", children: r("Day") }),
            /* @__PURE__ */ a(m, { value: "week", children: r("Week") }),
            /* @__PURE__ */ a(m, { value: "month", children: r("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    K.length > 1 && /* @__PURE__ */ a("nav", { "aria-label": c.label, className: "cm:inline-flex cm:w-fit cm:flex-wrap cm:gap-1 cm:rounded-lg cm:bg-muted cm:p-1", children: K.map((e) => /* @__PURE__ */ a(
      R,
      {
        type: "button",
        size: "sm",
        variant: e.key === c.view ? "default" : "ghost",
        "aria-current": e.key === c.view ? "page" : void 0,
        onClick: () => e.key !== c.view && g({ view: e.key }),
        children: e.label
      },
      e.key
    )) }),
    n.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5", children: n.summary.map((e) => /* @__PURE__ */ a(ce, { kpi: { key: e.key, label: e.label, value: l(e.value, e.kind), change: e.change } }, e.key)) }),
    n.chart && n.chart.data.length > 0 && /* @__PURE__ */ t(f, { children: [
      /* @__PURE__ */ t(I, { children: [
        /* @__PURE__ */ a(Z, { children: c.label }),
        c.usesDates && /* @__PURE__ */ t(q, { children: [
          l(i.from, "date"),
          " – ",
          l(i.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(
        re,
        {
          label: c.label,
          kind: n.chart.kind,
          data: n.chart.data,
          xKey: n.chart.xKey,
          series: n.chart.series,
          format: X,
          formatAxis: M ? (e) => te(e) : void 0,
          formatX: n.chart.xKey === "date" ? (e) => l(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(f, { children: /* @__PURE__ */ a(v, { className: "cm:pt-6", children: n.rows.length === 0 ? /* @__PURE__ */ a(ne, { title: r("Nothing to show"), description: c.usesDates ? r("There is no data for this period.") : r("Nothing needs attention.") }) : /* @__PURE__ */ a("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ t(z, { children: [
      /* @__PURE__ */ a(O, { children: /* @__PURE__ */ t(N, { children: [
        n.columns.map((e) => /* @__PURE__ */ a(V, { className: F(e.kind) ? "cm:text-right" : void 0, children: e.label }, e.key)),
        p && /* @__PURE__ */ a(V, { children: /* @__PURE__ */ a("span", { className: "cm:sr-only", children: p }) })
      ] }) }),
      /* @__PURE__ */ t(G, { children: [
        n.rows.map((e, T) => /* @__PURE__ */ t(N, { children: [
          n.columns.map((d, _) => /* @__PURE__ */ a(u, { className: D(F(d.kind) && "cm:text-right cm:tabular-nums"), children: _ === 0 && e.href ? /* @__PURE__ */ a(j, { href: s(e.href), className: "cm:underline-offset-2 cm:hover:underline", children: l(e[d.key], d.kind) }) : l(e[d.key], d.kind) }, d.key)),
          p && /* @__PURE__ */ a(u, { className: "cm:text-right cm:whitespace-nowrap", children: e.url ? /* @__PURE__ */ t("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline-offset-2 cm:hover:underline", children: [
            p,
            " ",
            /* @__PURE__ */ a("span", { "aria-hidden": "true", children: "↗" })
          ] }) : null })
        ] }, T)),
        n.totals && /* @__PURE__ */ t(N, { className: "cm:font-semibold", children: [
          n.columns.map((e) => /* @__PURE__ */ a(u, { className: D(F(e.kind) && "cm:text-right cm:tabular-nums"), children: l(n.totals?.[e.key], e.kind) }, e.key)),
          p && /* @__PURE__ */ a(u, {})
        ] })
      ] })
    ] }) }) }) })
  ] });
}
export {
  me as default
};
