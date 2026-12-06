import { i as Q, d as U, u as Y, a as d, t as c, R as j, j as m, b as a, P as Z, r as S, c as _, f as ee, C as ae, h as re, E as ce, g as H, p as T } from "./main-CdOvQdCk.js";
const K = (r) => r.toLocaleString(T(), { maximumFractionDigits: 0 });
function i(r, s) {
  return r == null || r === "" ? "—" : typeof r != "number" ? s === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(r)) ? (/* @__PURE__ */ new Date(`${r}T00:00:00`)).toLocaleDateString(T(), { day: "numeric", month: "short", year: "numeric" }) : String(r) : s === "money" ? H(r) : s === "percent" ? `${r.toLocaleString(T(), { maximumFractionDigits: 1 })}%` : K(r);
}
const w = (r) => r === "money" || r === "count" || r === "percent";
function me({ report: r, reports: s, period: n, result: t, exportUrl: D, dataMayBeDelayed: M }) {
  const {
    Card: p,
    CardContent: u,
    CardHeader: P,
    CardTitle: B,
    CardDescription: E,
    Button: A,
    Input: F,
    Label: h,
    Select: g,
    SelectContent: y,
    SelectItem: l,
    SelectTrigger: f,
    SelectValue: v,
    Table: I,
    TableBody: q,
    TableCell: R,
    TableHead: G,
    TableHeader: O,
    TableRow: b
  } = _, { Link: L, router: $ } = Q;
  U(), Y([{ label: c("Shop"), href: d("commerce") }, { label: c("Reports"), href: d("commerce/reports") }, { label: r.label }]);
  const [k, W] = j.useState(n.from), [x, X] = j.useState(n.to), N = (e) => $.get(d(`commerce/reports/${r.key}`), { from: n.from, to: n.to, interval: n.interval, compare: n.compare, ...e }, { preserveScroll: !0 }), V = !!t.chart && t.columns.find((e) => e.key === t.chart?.series[0]?.key)?.kind === "money", z = V ? (e) => H(e) : K;
  return /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      Z,
      {
        title: c("Reports"),
        description: r.description || void 0,
        menu: D ? [{ label: c("Export CSV"), href: D, download: !0 }] : void 0
      }
    ),
    M && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: c("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a("nav", { "aria-label": c("Reports"), className: "cm:flex cm:flex-wrap cm:gap-1", children: s.map((e) => /* @__PURE__ */ a(
      L,
      {
        href: d(`commerce/reports/${e.key}`),
        "aria-current": e.key === r.key ? "page" : void 0,
        className: S("cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm", e.key === r.key ? "cm:bg-primary cm:text-primary-foreground" : "cm:hover:bg-muted"),
        children: e.label
      },
      e.key
    )) }),
    r.usesDates && /* @__PURE__ */ a(p, { children: /* @__PURE__ */ m(u, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6", children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-preset", children: c("Period") }),
        /* @__PURE__ */ m(g, { value: n.preset ?? "custom", onValueChange: (e) => e !== "custom" && $.get(d(`commerce/reports/${r.key}`), { period: e, compare: n.compare }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(f, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(v, {}) }),
          /* @__PURE__ */ m(y, { children: [
            Object.entries(n.presets).map(([e, C]) => /* @__PURE__ */ a(l, { value: e, children: C }, e)),
            /* @__PURE__ */ a(l, { value: "custom", children: c("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ m("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), N({ from: k, to: x });
      }, children: [
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(h, { htmlFor: "report-from", children: c("From") }),
          /* @__PURE__ */ a(F, { id: "report-from", type: "date", value: k, max: x, onChange: (e) => W(e.target.value) })
        ] }),
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(h, { htmlFor: "report-to", children: c("To") }),
          /* @__PURE__ */ a(F, { id: "report-to", type: "date", value: x, min: k, onChange: (e) => X(e.target.value) })
        ] }),
        /* @__PURE__ */ a(A, { type: "submit", variant: "outline", children: c("Apply") })
      ] }),
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-compare", children: c("Compare with") }),
        /* @__PURE__ */ m(g, { value: n.compare, onValueChange: (e) => N({ compare: e }), children: [
          /* @__PURE__ */ a(f, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(v, {}) }),
          /* @__PURE__ */ m(y, { children: [
            /* @__PURE__ */ a(l, { value: "previous", children: c("Previous period") }),
            /* @__PURE__ */ a(l, { value: "year", children: c("Same period last year") }),
            /* @__PURE__ */ a(l, { value: "none", children: c("Nothing") })
          ] })
        ] })
      ] }),
      r.key === "sales" && /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-interval", children: c("Group by") }),
        /* @__PURE__ */ m(g, { value: n.interval, onValueChange: (e) => N({ interval: e }), children: [
          /* @__PURE__ */ a(f, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(v, {}) }),
          /* @__PURE__ */ m(y, { children: [
            /* @__PURE__ */ a(l, { value: "day", children: c("Day") }),
            /* @__PURE__ */ a(l, { value: "week", children: c("Week") }),
            /* @__PURE__ */ a(l, { value: "month", children: c("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    t.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5", children: t.summary.map((e) => /* @__PURE__ */ a(ee, { kpi: { key: e.key, label: e.label, value: i(e.value, e.kind), change: e.change } }, e.key)) }),
    t.chart && t.chart.data.length > 0 && /* @__PURE__ */ m(p, { children: [
      /* @__PURE__ */ m(P, { children: [
        /* @__PURE__ */ a(B, { children: r.label }),
        r.usesDates && /* @__PURE__ */ m(E, { children: [
          i(n.from, "date"),
          " – ",
          i(n.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(u, { children: /* @__PURE__ */ a(
        ae,
        {
          label: r.label,
          kind: t.chart.kind,
          data: t.chart.data,
          xKey: t.chart.xKey,
          series: t.chart.series,
          format: z,
          formatAxis: V ? (e) => re(e) : void 0,
          formatX: t.chart.xKey === "date" ? (e) => i(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(p, { children: /* @__PURE__ */ a(u, { className: "cm:pt-6", children: t.rows.length === 0 ? /* @__PURE__ */ a(ce, { title: c("Nothing to show"), description: r.usesDates ? c("There is no data for this period.") : c("Nothing needs attention.") }) : /* @__PURE__ */ a("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ m(I, { children: [
      /* @__PURE__ */ a(O, { children: /* @__PURE__ */ a(b, { children: t.columns.map((e) => /* @__PURE__ */ a(G, { className: w(e.kind) ? "cm:text-right" : void 0, children: e.label }, e.key)) }) }),
      /* @__PURE__ */ m(q, { children: [
        t.rows.map((e, C) => /* @__PURE__ */ a(b, { children: t.columns.map((o, J) => /* @__PURE__ */ a(R, { className: S(w(o.kind) && "cm:text-right cm:tabular-nums"), children: J === 0 && e.href ? /* @__PURE__ */ a(L, { href: d(e.href), className: "cm:underline-offset-2 cm:hover:underline", children: i(e[o.key], o.kind) }) : i(e[o.key], o.kind) }, o.key)) }, C)),
        t.totals && /* @__PURE__ */ a(b, { className: "cm:font-semibold", children: t.columns.map((e) => /* @__PURE__ */ a(R, { className: S(w(e.kind) && "cm:text-right cm:tabular-nums"), children: i(t.totals?.[e.key], e.kind) }, e.key)) })
      ] })
    ] }) }) }) })
  ] });
}
export {
  me as default
};
