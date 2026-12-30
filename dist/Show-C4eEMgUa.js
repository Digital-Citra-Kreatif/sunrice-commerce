import { i as Q, u as Y, a as ee, b as h, t, R as A, j as m, c as a, P as ae, z as R, d as re, K as ce, o as te, r as me, E as ie, q as B, k as ne, f as le, h as j } from "./main-B3DbN54_.js";
import { S as oe } from "./StoreTimeNote-DYHaWgVl.js";
import { s as i, N as se, C as de } from "./stack-IBrODXW8.js";
const q = (r) => j(r, { maximumFractionDigits: 0 });
function s(r, d) {
  return r == null || r === "" ? "—" : d === "datetime" && typeof r == "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(r) ? ne(`${r.replace(" ", "T").slice(0, 16)}:00Z`, "UTC") : typeof r != "number" ? d === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(r)) ? le(String(r)) : String(r) : d === "money" ? B(r) : d === "percent" ? `${j(r, { maximumFractionDigits: 1 })}%` : q(r);
}
const b = (r) => r === "money" || r === "count" || r === "percent";
function fe({ report: r, reports: d, period: n, result: c, exportUrl: L, dataMayBeDelayed: z }) {
  const {
    Card: v,
    CardContent: k,
    CardHeader: I,
    CardTitle: G,
    CardDescription: O,
    Button: $,
    Input: E,
    Label: p,
    Select: N,
    SelectContent: w,
    SelectItem: o,
    SelectTrigger: x,
    SelectValue: C,
    Table: U,
    TableBody: W,
    TableCell: g,
    TableHead: K,
    TableHeader: X,
    TableRow: S
  } = re, { Link: M, router: V } = Q;
  Y(), ee([{ label: t("Shop"), href: h("commerce") }, { label: t("Reports"), href: h("commerce/reports") }, { label: r.label }]);
  const [T, Z] = A.useState(n.from), [D, _] = A.useState(n.to), y = (e) => V.get(h(`commerce/reports/${r.key}`), { from: n.from, to: n.to, interval: n.interval, compare: n.compare, ...r.view ? { view: r.view } : {}, ...e }, { preserveScroll: !0 }), H = r.views ?? [], u = c.actionLabel && c.rows.some((e) => e.url) ? c.actionLabel : null, P = !!c.chart && c.columns.find((e) => e.key === c.chart?.series[0]?.key)?.kind === "money", J = P ? (e) => B(e) : q;
  return /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      ae,
      {
        title: t("Reports"),
        description: r.description || void 0,
        menu: L ? [{ label: t("Export CSV"), href: L, download: !0 }] : void 0,
        children: c.columns.some((e) => e.kind === "datetime") && /* @__PURE__ */ a(oe, { className: "cm:mt-1.5" })
      }
    ),
    z && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: t("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a("nav", { "aria-label": t("Reports"), className: "cm:flex cm:flex-wrap cm:gap-1", children: d.map((e) => /* @__PURE__ */ a(
      M,
      {
        href: h(`commerce/reports/${e.key}`),
        "aria-current": e.key === r.key ? "page" : void 0,
        className: R("cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm", e.key === r.key ? "cm:bg-primary cm:text-primary-foreground" : "cm:hover:bg-muted"),
        children: e.label
      },
      e.key
    )) }),
    r.usesDates && /* @__PURE__ */ a(v, { children: /* @__PURE__ */ m(k, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6", children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-preset", children: t("Period") }),
        /* @__PURE__ */ m(N, { value: n.preset ?? "custom", onValueChange: (e) => e !== "custom" && V.get(h(`commerce/reports/${r.key}`), { period: e, compare: n.compare, ...r.view ? { view: r.view } : {} }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(x, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(C, {}) }),
          /* @__PURE__ */ m(w, { children: [
            Object.entries(n.presets).map(([e, f]) => /* @__PURE__ */ a(o, { value: e, children: t(f) }, e)),
            /* @__PURE__ */ a(o, { value: "custom", children: t("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ m("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), y({ from: T, to: D });
      }, children: [
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-from", children: t("From") }),
          /* @__PURE__ */ a(E, { id: "report-from", type: "date", value: T, max: D, onChange: (e) => Z(e.target.value) })
        ] }),
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-to", children: t("To") }),
          /* @__PURE__ */ a(E, { id: "report-to", type: "date", value: D, min: T, onChange: (e) => _(e.target.value) })
        ] }),
        /* @__PURE__ */ a($, { type: "submit", variant: "outline", children: t("Apply") })
      ] }),
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-compare", children: t("Compare with") }),
        /* @__PURE__ */ m(N, { value: n.compare, onValueChange: (e) => y({ compare: e }), children: [
          /* @__PURE__ */ a(x, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(C, {}) }),
          /* @__PURE__ */ m(w, { children: [
            /* @__PURE__ */ a(o, { value: "previous", children: t("Previous period") }),
            /* @__PURE__ */ a(o, { value: "year", children: t("Same period last year") }),
            /* @__PURE__ */ a(o, { value: "none", children: t("Nothing") })
          ] })
        ] })
      ] }),
      r.key === "sales" && /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-interval", children: t("Group by") }),
        /* @__PURE__ */ m(N, { value: n.interval, onValueChange: (e) => y({ interval: e }), children: [
          /* @__PURE__ */ a(x, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(C, {}) }),
          /* @__PURE__ */ m(w, { children: [
            /* @__PURE__ */ a(o, { value: "day", children: t("Day") }),
            /* @__PURE__ */ a(o, { value: "week", children: t("Week") }),
            /* @__PURE__ */ a(o, { value: "month", children: t("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    H.length > 1 && /* @__PURE__ */ a("nav", { "aria-label": r.label, className: "cm:inline-flex cm:w-fit cm:flex-wrap cm:gap-1 cm:rounded-lg cm:bg-muted cm:p-1", children: H.map((e) => /* @__PURE__ */ a(
      $,
      {
        type: "button",
        size: "sm",
        variant: e.key === r.view ? "default" : "ghost",
        "aria-current": e.key === r.view ? "page" : void 0,
        onClick: () => e.key !== r.view && y({ view: e.key }),
        children: e.label
      },
      e.key
    )) }),
    c.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5", children: c.summary.map((e) => /* @__PURE__ */ a(ce, { kpi: { key: e.key, label: e.label, value: s(e.value, e.kind), change: e.change } }, e.key)) }),
    c.chart && c.chart.data.length > 0 && /* @__PURE__ */ m(v, { children: [
      /* @__PURE__ */ m(I, { children: [
        /* @__PURE__ */ a(G, { children: r.label }),
        r.usesDates && /* @__PURE__ */ m(O, { children: [
          s(n.from, "date"),
          " – ",
          s(n.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(k, { children: /* @__PURE__ */ a(
        te,
        {
          label: r.label,
          kind: c.chart.kind,
          data: c.chart.data,
          xKey: c.chart.xKey,
          series: c.chart.series,
          format: J,
          formatAxis: P ? (e) => me(e) : void 0,
          formatX: c.chart.xKey === "date" ? (e) => s(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(k, { className: "cm:pt-6", children: c.rows.length === 0 ? /* @__PURE__ */ a(ie, { title: t("Nothing to show"), description: r.usesDates ? t("There is no data for this period.") : t("Nothing needs attention.") }) : /* @__PURE__ */ m(U, { ...i.table, children: [
      /* @__PURE__ */ a(X, { ...i.group, children: /* @__PURE__ */ m(S, { ...i.row, children: [
        c.columns.map((e) => /* @__PURE__ */ a(K, { className: b(e.kind) ? "cm:text-right" : void 0, ...i.head(), children: e.label }, e.key)),
        u && /* @__PURE__ */ a(K, { ...i.head("actions"), children: /* @__PURE__ */ a("span", { className: "cm:sr-only", children: u }) })
      ] }) }),
      /* @__PURE__ */ m(W, { ...i.group, children: [
        c.rows.map((e, f) => /* @__PURE__ */ m(S, { ...i.row, children: [
          c.columns.map((l, F) => /* @__PURE__ */ a(g, { className: R(b(l.kind) && "cm:text-right cm:tabular-nums"), ...F === 0 ? i.title : i.field(l.label), children: /* @__PURE__ */ a("div", { className: F === 0 ? se : de, title: b(l.kind) ? void 0 : s(e[l.key], l.kind), children: F === 0 && e.href ? /* @__PURE__ */ a(M, { href: h(e.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: s(e[l.key], l.kind) }) : s(e[l.key], l.kind) }) }, l.key)),
          u && /* @__PURE__ */ a(g, { className: "cm:text-right cm:whitespace-nowrap", ...i.cell("trash-actions"), children: e.url ? /* @__PURE__ */ m("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline-offset-2 cm:hover:underline", children: [
            u,
            " ",
            /* @__PURE__ */ a("span", { "aria-hidden": "true", children: "↗" })
          ] }) : null })
        ] }, f)),
        c.totals && /* @__PURE__ */ m(S, { className: "cm:font-semibold", ...i.row, children: [
          c.columns.map((e, f) => /* @__PURE__ */ a(g, { className: R(b(e.kind) && "cm:text-right cm:tabular-nums"), ...f === 0 ? i.title : i.field(e.label), children: s(c.totals?.[e.key], e.kind) }, e.key)),
          u && /* @__PURE__ */ a(g, { ...i.cell("trash-actions") })
        ] })
      ] })
    ] }) }) })
  ] });
}
export {
  fe as default
};
