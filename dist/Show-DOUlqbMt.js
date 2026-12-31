import { i as Q, u as Y, a as ee, b as h, t, R as B, j as m, c as a, P as ae, z as R, d as $, K as re, o as ce, r as te, E as me, q as E, k as ie, f as ne, h as _ } from "./main-NH6LK2JO.js";
import { S as le } from "./StoreTimeNote-D5pTV5lJ.js";
import { s as i } from "./stack-DEgYvhGU.js";
import { C as oe } from "./Cut-Dfp-_BTH.js";
const j = (r) => _(r, { maximumFractionDigits: 0 });
function s(r, d) {
  return r == null || r === "" ? "—" : d === "datetime" && typeof r == "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(r) ? ie(`${r.replace(" ", "T").slice(0, 16)}:00Z`, "UTC") : typeof r != "number" ? d === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(r)) ? ne(String(r)) : String(r) : d === "money" ? E(r) : d === "percent" ? `${_(r, { maximumFractionDigits: 1 })}%` : j(r);
}
const k = (r) => r === "money" || r === "count" || r === "percent";
function ue({ report: r, reports: d, period: n, result: c, exportUrl: P, dataMayBeDelayed: z }) {
  const {
    Card: x,
    CardContent: N,
    CardHeader: A,
    CardTitle: G,
    CardDescription: I,
    Button: K,
    Label: p,
    Select: w,
    SelectContent: C,
    SelectItem: o,
    SelectTrigger: S,
    SelectValue: T,
    Table: O,
    TableBody: U,
    TableCell: g,
    TableHead: V,
    TableHeader: W,
    TableRow: D
  } = $, { Link: q, router: H } = Q;
  Y(), ee([{ label: t("Shop"), href: h("commerce") }, { label: t("Reports"), href: h("commerce/reports") }, { label: r.label }]);
  const [y, X] = B.useState(n.from), [b, Z] = B.useState(n.to), v = (e) => H.get(h(`commerce/reports/${r.key}`), { from: n.from, to: n.to, interval: n.interval, compare: n.compare, ...r.view ? { view: r.view } : {}, ...e }, { preserveScroll: !0 }), L = r.views ?? [], u = c.actionLabel && c.rows.some((e) => e.url) ? c.actionLabel : null, M = !!c.chart && c.columns.find((e) => e.key === c.chart?.series[0]?.key)?.kind === "money", J = M ? (e) => E(e) : j;
  return /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      ae,
      {
        title: t("Reports"),
        description: r.description || void 0,
        menu: P ? [{ label: t("Export CSV"), href: P, download: !0 }] : void 0,
        children: c.columns.some((e) => e.kind === "datetime") && /* @__PURE__ */ a(le, { className: "cm:mt-1.5" })
      }
    ),
    z && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: t("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a("nav", { "aria-label": t("Reports"), className: "cm:flex cm:flex-wrap cm:gap-1", children: d.map((e) => /* @__PURE__ */ a(
      q,
      {
        href: h(`commerce/reports/${e.key}`),
        "aria-current": e.key === r.key ? "page" : void 0,
        className: R("cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm", e.key === r.key ? "cm:bg-primary cm:text-primary-foreground" : "cm:hover:bg-muted"),
        children: e.label
      },
      e.key
    )) }),
    r.usesDates && /* @__PURE__ */ a(x, { children: /* @__PURE__ */ m(N, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6", children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-preset", children: t("Period") }),
        /* @__PURE__ */ m(w, { value: n.preset ?? "custom", onValueChange: (e) => e !== "custom" && H.get(h(`commerce/reports/${r.key}`), { period: e, compare: n.compare, ...r.view ? { view: r.view } : {} }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(S, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(T, {}) }),
          /* @__PURE__ */ m(C, { children: [
            Object.entries(n.presets).map(([e, f]) => /* @__PURE__ */ a(o, { value: e, children: t(f) }, e)),
            /* @__PURE__ */ a(o, { value: "custom", children: t("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ m("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), v({ from: y, to: b });
      }, children: [
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-from", children: t("From") }),
          /* @__PURE__ */ a($.DatePicker, { id: "report-from", required: !0, value: y, onChange: (e) => X(e ?? "") })
        ] }),
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-to", children: t("To") }),
          /* @__PURE__ */ a($.DatePicker, { id: "report-to", required: !0, value: b, onChange: (e) => Z(e ?? "") })
        ] }),
        /* @__PURE__ */ a(K, { type: "submit", variant: "outline", disabled: !y || !b || y > b, children: t("Apply") })
      ] }),
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-compare", children: t("Compare with") }),
        /* @__PURE__ */ m(w, { value: n.compare, onValueChange: (e) => v({ compare: e }), children: [
          /* @__PURE__ */ a(S, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(T, {}) }),
          /* @__PURE__ */ m(C, { children: [
            /* @__PURE__ */ a(o, { value: "previous", children: t("Previous period") }),
            /* @__PURE__ */ a(o, { value: "year", children: t("Same period last year") }),
            /* @__PURE__ */ a(o, { value: "none", children: t("Nothing") })
          ] })
        ] })
      ] }),
      r.key === "sales" && /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-interval", children: t("Group by") }),
        /* @__PURE__ */ m(w, { value: n.interval, onValueChange: (e) => v({ interval: e }), children: [
          /* @__PURE__ */ a(S, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(T, {}) }),
          /* @__PURE__ */ m(C, { children: [
            /* @__PURE__ */ a(o, { value: "day", children: t("Day") }),
            /* @__PURE__ */ a(o, { value: "week", children: t("Week") }),
            /* @__PURE__ */ a(o, { value: "month", children: t("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    L.length > 1 && /* @__PURE__ */ a("nav", { "aria-label": r.label, className: "cm:inline-flex cm:w-fit cm:flex-wrap cm:gap-1 cm:rounded-lg cm:bg-muted cm:p-1", children: L.map((e) => /* @__PURE__ */ a(
      K,
      {
        type: "button",
        size: "sm",
        variant: e.key === r.view ? "default" : "ghost",
        "aria-current": e.key === r.view ? "page" : void 0,
        onClick: () => e.key !== r.view && v({ view: e.key }),
        children: e.label
      },
      e.key
    )) }),
    c.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5", children: c.summary.map((e) => /* @__PURE__ */ a(re, { kpi: { key: e.key, label: e.label, value: s(e.value, e.kind), change: e.change } }, e.key)) }),
    c.chart && c.chart.data.length > 0 && /* @__PURE__ */ m(x, { children: [
      /* @__PURE__ */ m(A, { children: [
        /* @__PURE__ */ a(G, { children: r.label }),
        r.usesDates && /* @__PURE__ */ m(I, { children: [
          s(n.from, "date"),
          " – ",
          s(n.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(N, { children: /* @__PURE__ */ a(
        ce,
        {
          label: r.label,
          kind: c.chart.kind,
          data: c.chart.data,
          xKey: c.chart.xKey,
          series: c.chart.series,
          format: J,
          formatAxis: M ? (e) => te(e) : void 0,
          formatX: c.chart.xKey === "date" ? (e) => s(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(x, { children: /* @__PURE__ */ a(N, { className: "cm:pt-6", children: c.rows.length === 0 ? /* @__PURE__ */ a(me, { title: t("Nothing to show"), description: r.usesDates ? t("There is no data for this period.") : t("Nothing needs attention.") }) : /* @__PURE__ */ m(O, { ...i.table, className: `${i.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-1.5 cm:lg:[&_th]:whitespace-normal`, children: [
      /* @__PURE__ */ a(W, { ...i.group, children: /* @__PURE__ */ m(D, { ...i.row, children: [
        c.columns.map((e) => /* @__PURE__ */ a(V, { className: k(e.kind) ? "cm:text-right" : void 0, ...i.head(), children: e.label }, e.key)),
        u && /* @__PURE__ */ a(V, { ...i.head("actions"), children: /* @__PURE__ */ a("span", { className: "cm:sr-only", children: u }) })
      ] }) }),
      /* @__PURE__ */ m(U, { ...i.group, children: [
        c.rows.map((e, f) => /* @__PURE__ */ m(D, { ...i.row, children: [
          c.columns.map((l, F) => /* @__PURE__ */ a(g, { className: R(k(l.kind) && "cm:text-right cm:tabular-nums"), ...F === 0 ? i.title : i.field(l.label), children: /* @__PURE__ */ a(oe, { name: F === 0, text: k(l.kind) ? void 0 : s(e[l.key], l.kind), children: F === 0 && e.href ? /* @__PURE__ */ a(q, { href: h(e.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: s(e[l.key], l.kind) }) : s(e[l.key], l.kind) }) }, l.key)),
          u && /* @__PURE__ */ a(g, { className: "cm:text-right cm:whitespace-nowrap", ...i.cell("trash-actions"), children: e.url ? /* @__PURE__ */ m("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline-offset-2 cm:hover:underline", children: [
            u,
            " ",
            /* @__PURE__ */ a("span", { "aria-hidden": "true", children: "↗" })
          ] }) : null })
        ] }, f)),
        c.totals && /* @__PURE__ */ m(D, { className: "cm:font-semibold", ...i.row, children: [
          c.columns.map((e, f) => /* @__PURE__ */ a(g, { className: R(k(e.kind) && "cm:text-right cm:tabular-nums"), ...f === 0 ? i.title : i.field(e.label), children: s(c.totals?.[e.key], e.kind) }, e.key)),
          u && /* @__PURE__ */ a(g, { ...i.cell("trash-actions") })
        ] })
      ] })
    ] }) }) })
  ] });
}
export {
  ue as default
};
