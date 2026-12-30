import { i as J, u as Q, a as Y, b as d, t, R as M, j as m, c as a, P as ee, z as T, d as ae, K as ce, o as re, r as te, E as me, q as P, k as ne, f as ie, h as B } from "./main-CU0ioYBL.js";
import { S as le } from "./StoreTimeNote-BlFqkIo2.js";
const E = (c) => B(c, { maximumFractionDigits: 0 });
function l(c, o) {
  return c == null || c === "" ? "—" : o === "datetime" && typeof c == "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(c) ? ne(`${c.replace(" ", "T").slice(0, 16)}:00Z`, "UTC") : typeof c != "number" ? o === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(c)) ? ie(String(c)) : String(c) : o === "money" ? P(c) : o === "percent" ? `${B(c, { maximumFractionDigits: 1 })}%` : E(c);
}
const D = (c) => c === "money" || c === "count" || c === "percent";
function de({ report: c, reports: o, period: n, result: r, exportUrl: F, dataMayBeDelayed: q }) {
  const {
    Card: g,
    CardContent: y,
    CardHeader: z,
    CardTitle: A,
    CardDescription: I,
    Button: R,
    Input: $,
    Label: h,
    Select: v,
    SelectContent: b,
    SelectItem: i,
    SelectTrigger: k,
    SelectValue: N,
    Table: G,
    TableBody: O,
    TableCell: u,
    TableHead: K,
    TableHeader: U,
    TableRow: x
  } = ae, { Link: V, router: j } = J;
  Q(), Y([{ label: t("Shop"), href: d("commerce") }, { label: t("Reports"), href: d("commerce/reports") }, { label: c.label }]);
  const [w, W] = M.useState(n.from), [C, X] = M.useState(n.to), f = (e) => j.get(d(`commerce/reports/${c.key}`), { from: n.from, to: n.to, interval: n.interval, compare: n.compare, ...c.view ? { view: c.view } : {}, ...e }, { preserveScroll: !0 }), H = c.views ?? [], p = r.actionLabel && r.rows.some((e) => e.url) ? r.actionLabel : null, L = !!r.chart && r.columns.find((e) => e.key === r.chart?.series[0]?.key)?.kind === "money", Z = L ? (e) => P(e) : E;
  return /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      ee,
      {
        title: t("Reports"),
        description: c.description || void 0,
        menu: F ? [{ label: t("Export CSV"), href: F, download: !0 }] : void 0,
        children: r.columns.some((e) => e.kind === "datetime") && /* @__PURE__ */ a(le, { className: "cm:mt-1.5" })
      }
    ),
    q && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: t("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a("nav", { "aria-label": t("Reports"), className: "cm:flex cm:flex-wrap cm:gap-1", children: o.map((e) => /* @__PURE__ */ a(
      V,
      {
        href: d(`commerce/reports/${e.key}`),
        "aria-current": e.key === c.key ? "page" : void 0,
        className: T("cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm", e.key === c.key ? "cm:bg-primary cm:text-primary-foreground" : "cm:hover:bg-muted"),
        children: e.label
      },
      e.key
    )) }),
    c.usesDates && /* @__PURE__ */ a(g, { children: /* @__PURE__ */ m(y, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6", children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-preset", children: t("Period") }),
        /* @__PURE__ */ m(v, { value: n.preset ?? "custom", onValueChange: (e) => e !== "custom" && j.get(d(`commerce/reports/${c.key}`), { period: e, compare: n.compare, ...c.view ? { view: c.view } : {} }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(k, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(N, {}) }),
          /* @__PURE__ */ m(b, { children: [
            Object.entries(n.presets).map(([e, S]) => /* @__PURE__ */ a(i, { value: e, children: t(S) }, e)),
            /* @__PURE__ */ a(i, { value: "custom", children: t("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ m("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), f({ from: w, to: C });
      }, children: [
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(h, { htmlFor: "report-from", children: t("From") }),
          /* @__PURE__ */ a($, { id: "report-from", type: "date", value: w, max: C, onChange: (e) => W(e.target.value) })
        ] }),
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(h, { htmlFor: "report-to", children: t("To") }),
          /* @__PURE__ */ a($, { id: "report-to", type: "date", value: C, min: w, onChange: (e) => X(e.target.value) })
        ] }),
        /* @__PURE__ */ a(R, { type: "submit", variant: "outline", children: t("Apply") })
      ] }),
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-compare", children: t("Compare with") }),
        /* @__PURE__ */ m(v, { value: n.compare, onValueChange: (e) => f({ compare: e }), children: [
          /* @__PURE__ */ a(k, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(N, {}) }),
          /* @__PURE__ */ m(b, { children: [
            /* @__PURE__ */ a(i, { value: "previous", children: t("Previous period") }),
            /* @__PURE__ */ a(i, { value: "year", children: t("Same period last year") }),
            /* @__PURE__ */ a(i, { value: "none", children: t("Nothing") })
          ] })
        ] })
      ] }),
      c.key === "sales" && /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(h, { htmlFor: "report-interval", children: t("Group by") }),
        /* @__PURE__ */ m(v, { value: n.interval, onValueChange: (e) => f({ interval: e }), children: [
          /* @__PURE__ */ a(k, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(N, {}) }),
          /* @__PURE__ */ m(b, { children: [
            /* @__PURE__ */ a(i, { value: "day", children: t("Day") }),
            /* @__PURE__ */ a(i, { value: "week", children: t("Week") }),
            /* @__PURE__ */ a(i, { value: "month", children: t("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    H.length > 1 && /* @__PURE__ */ a("nav", { "aria-label": c.label, className: "cm:inline-flex cm:w-fit cm:flex-wrap cm:gap-1 cm:rounded-lg cm:bg-muted cm:p-1", children: H.map((e) => /* @__PURE__ */ a(
      R,
      {
        type: "button",
        size: "sm",
        variant: e.key === c.view ? "default" : "ghost",
        "aria-current": e.key === c.view ? "page" : void 0,
        onClick: () => e.key !== c.view && f({ view: e.key }),
        children: e.label
      },
      e.key
    )) }),
    r.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5", children: r.summary.map((e) => /* @__PURE__ */ a(ce, { kpi: { key: e.key, label: e.label, value: l(e.value, e.kind), change: e.change } }, e.key)) }),
    r.chart && r.chart.data.length > 0 && /* @__PURE__ */ m(g, { children: [
      /* @__PURE__ */ m(z, { children: [
        /* @__PURE__ */ a(A, { children: c.label }),
        c.usesDates && /* @__PURE__ */ m(I, { children: [
          l(n.from, "date"),
          " – ",
          l(n.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(y, { children: /* @__PURE__ */ a(
        re,
        {
          label: c.label,
          kind: r.chart.kind,
          data: r.chart.data,
          xKey: r.chart.xKey,
          series: r.chart.series,
          format: Z,
          formatAxis: L ? (e) => te(e) : void 0,
          formatX: r.chart.xKey === "date" ? (e) => l(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(g, { children: /* @__PURE__ */ a(y, { className: "cm:pt-6", children: r.rows.length === 0 ? /* @__PURE__ */ a(me, { title: t("Nothing to show"), description: c.usesDates ? t("There is no data for this period.") : t("Nothing needs attention.") }) : /* @__PURE__ */ a("div", { className: "cm:overflow-x-auto", children: /* @__PURE__ */ m(G, { children: [
      /* @__PURE__ */ a(U, { children: /* @__PURE__ */ m(x, { children: [
        r.columns.map((e) => /* @__PURE__ */ a(K, { className: D(e.kind) ? "cm:text-right" : void 0, children: e.label }, e.key)),
        p && /* @__PURE__ */ a(K, { children: /* @__PURE__ */ a("span", { className: "cm:sr-only", children: p }) })
      ] }) }),
      /* @__PURE__ */ m(O, { children: [
        r.rows.map((e, S) => /* @__PURE__ */ m(x, { children: [
          r.columns.map((s, _) => /* @__PURE__ */ a(u, { className: T(D(s.kind) && "cm:text-right cm:tabular-nums"), children: _ === 0 && e.href ? /* @__PURE__ */ a(V, { href: d(e.href), className: "cm:underline-offset-2 cm:hover:underline", children: l(e[s.key], s.kind) }) : l(e[s.key], s.kind) }, s.key)),
          p && /* @__PURE__ */ a(u, { className: "cm:text-right cm:whitespace-nowrap", children: e.url ? /* @__PURE__ */ m("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline-offset-2 cm:hover:underline", children: [
            p,
            " ",
            /* @__PURE__ */ a("span", { "aria-hidden": "true", children: "↗" })
          ] }) : null })
        ] }, S)),
        r.totals && /* @__PURE__ */ m(x, { className: "cm:font-semibold", children: [
          r.columns.map((e) => /* @__PURE__ */ a(u, { className: T(D(e.kind) && "cm:text-right cm:tabular-nums"), children: l(r.totals?.[e.key], e.kind) }, e.key)),
          p && /* @__PURE__ */ a(u, {})
        ] })
      ] })
    ] }) }) }) })
  ] });
}
export {
  de as default
};
