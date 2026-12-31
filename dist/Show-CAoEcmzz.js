import { i as Q, u as Y, a as ee, b as h, t as c, R as E, j as m, c as a, P as ae, z as R, d as te, K as re, o as ce, r as me, E as ie, q as _, k as ne, f as le, h as j } from "./main-DshkFoqQ.js";
import { S as oe } from "./StoreTimeNote-N7G5JHzn.js";
import { s as i } from "./stack-DEgYvhGU.js";
import { C as se } from "./Cut-JGtMZzra.js";
const q = (t) => j(t, { maximumFractionDigits: 0 });
function s(t, d) {
  return t == null || t === "" ? "—" : d === "datetime" && typeof t == "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(t) ? ne(`${t.replace(" ", "T").slice(0, 16)}:00Z`, "UTC") : typeof t != "number" ? d === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(t)) ? le(String(t)) : String(t) : d === "money" ? _(t) : d === "percent" ? `${j(t, { maximumFractionDigits: 1 })}%` : q(t);
}
const b = (t) => t === "money" || t === "count" || t === "percent";
function fe({ report: t, reports: d, period: n, result: r, exportUrl: $, dataMayBeDelayed: z }) {
  const {
    Card: v,
    CardContent: k,
    CardHeader: A,
    CardTitle: I,
    CardDescription: G,
    Button: K,
    Input: V,
    Label: p,
    Select: x,
    SelectContent: N,
    SelectItem: o,
    SelectTrigger: w,
    SelectValue: C,
    Table: O,
    TableBody: U,
    TableCell: g,
    TableHead: H,
    TableHeader: W,
    TableRow: S
  } = te, { Link: L, router: M } = Q;
  Y(), ee([{ label: c("Shop"), href: h("commerce") }, { label: c("Reports"), href: h("commerce/reports") }, { label: t.label }]);
  const [T, X] = E.useState(n.from), [D, Z] = E.useState(n.to), y = (e) => M.get(h(`commerce/reports/${t.key}`), { from: n.from, to: n.to, interval: n.interval, compare: n.compare, ...t.view ? { view: t.view } : {}, ...e }, { preserveScroll: !0 }), P = t.views ?? [], u = r.actionLabel && r.rows.some((e) => e.url) ? r.actionLabel : null, B = !!r.chart && r.columns.find((e) => e.key === r.chart?.series[0]?.key)?.kind === "money", J = B ? (e) => _(e) : q;
  return /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      ae,
      {
        title: c("Reports"),
        description: t.description || void 0,
        menu: $ ? [{ label: c("Export CSV"), href: $, download: !0 }] : void 0,
        children: r.columns.some((e) => e.kind === "datetime") && /* @__PURE__ */ a(oe, { className: "cm:mt-1.5" })
      }
    ),
    z && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: c("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a("nav", { "aria-label": c("Reports"), className: "cm:flex cm:flex-wrap cm:gap-1", children: d.map((e) => /* @__PURE__ */ a(
      L,
      {
        href: h(`commerce/reports/${e.key}`),
        "aria-current": e.key === t.key ? "page" : void 0,
        className: R("cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm", e.key === t.key ? "cm:bg-primary cm:text-primary-foreground" : "cm:hover:bg-muted"),
        children: e.label
      },
      e.key
    )) }),
    t.usesDates && /* @__PURE__ */ a(v, { children: /* @__PURE__ */ m(k, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6", children: [
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-preset", children: c("Period") }),
        /* @__PURE__ */ m(x, { value: n.preset ?? "custom", onValueChange: (e) => e !== "custom" && M.get(h(`commerce/reports/${t.key}`), { period: e, compare: n.compare, ...t.view ? { view: t.view } : {} }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(w, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(C, {}) }),
          /* @__PURE__ */ m(N, { children: [
            Object.entries(n.presets).map(([e, f]) => /* @__PURE__ */ a(o, { value: e, children: c(f) }, e)),
            /* @__PURE__ */ a(o, { value: "custom", children: c("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ m("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), y({ from: T, to: D });
      }, children: [
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-from", children: c("From") }),
          /* @__PURE__ */ a(V, { id: "report-from", type: "date", value: T, max: D, onChange: (e) => X(e.target.value) })
        ] }),
        /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-to", children: c("To") }),
          /* @__PURE__ */ a(V, { id: "report-to", type: "date", value: D, min: T, onChange: (e) => Z(e.target.value) })
        ] }),
        /* @__PURE__ */ a(K, { type: "submit", variant: "outline", children: c("Apply") })
      ] }),
      /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-compare", children: c("Compare with") }),
        /* @__PURE__ */ m(x, { value: n.compare, onValueChange: (e) => y({ compare: e }), children: [
          /* @__PURE__ */ a(w, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(C, {}) }),
          /* @__PURE__ */ m(N, { children: [
            /* @__PURE__ */ a(o, { value: "previous", children: c("Previous period") }),
            /* @__PURE__ */ a(o, { value: "year", children: c("Same period last year") }),
            /* @__PURE__ */ a(o, { value: "none", children: c("Nothing") })
          ] })
        ] })
      ] }),
      t.key === "sales" && /* @__PURE__ */ m("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-interval", children: c("Group by") }),
        /* @__PURE__ */ m(x, { value: n.interval, onValueChange: (e) => y({ interval: e }), children: [
          /* @__PURE__ */ a(w, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(C, {}) }),
          /* @__PURE__ */ m(N, { children: [
            /* @__PURE__ */ a(o, { value: "day", children: c("Day") }),
            /* @__PURE__ */ a(o, { value: "week", children: c("Week") }),
            /* @__PURE__ */ a(o, { value: "month", children: c("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    P.length > 1 && /* @__PURE__ */ a("nav", { "aria-label": t.label, className: "cm:inline-flex cm:w-fit cm:flex-wrap cm:gap-1 cm:rounded-lg cm:bg-muted cm:p-1", children: P.map((e) => /* @__PURE__ */ a(
      K,
      {
        type: "button",
        size: "sm",
        variant: e.key === t.view ? "default" : "ghost",
        "aria-current": e.key === t.view ? "page" : void 0,
        onClick: () => e.key !== t.view && y({ view: e.key }),
        children: e.label
      },
      e.key
    )) }),
    r.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5", children: r.summary.map((e) => /* @__PURE__ */ a(re, { kpi: { key: e.key, label: e.label, value: s(e.value, e.kind), change: e.change } }, e.key)) }),
    r.chart && r.chart.data.length > 0 && /* @__PURE__ */ m(v, { children: [
      /* @__PURE__ */ m(A, { children: [
        /* @__PURE__ */ a(I, { children: t.label }),
        t.usesDates && /* @__PURE__ */ m(G, { children: [
          s(n.from, "date"),
          " – ",
          s(n.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(k, { children: /* @__PURE__ */ a(
        ce,
        {
          label: t.label,
          kind: r.chart.kind,
          data: r.chart.data,
          xKey: r.chart.xKey,
          series: r.chart.series,
          format: J,
          formatAxis: B ? (e) => me(e) : void 0,
          formatX: r.chart.xKey === "date" ? (e) => s(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(k, { className: "cm:pt-6", children: r.rows.length === 0 ? /* @__PURE__ */ a(ie, { title: c("Nothing to show"), description: t.usesDates ? c("There is no data for this period.") : c("Nothing needs attention.") }) : /* @__PURE__ */ m(O, { ...i.table, className: `${i.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-1.5 cm:lg:[&_th]:whitespace-normal`, children: [
      /* @__PURE__ */ a(W, { ...i.group, children: /* @__PURE__ */ m(S, { ...i.row, children: [
        r.columns.map((e) => /* @__PURE__ */ a(H, { className: b(e.kind) ? "cm:text-right" : void 0, ...i.head(), children: e.label }, e.key)),
        u && /* @__PURE__ */ a(H, { ...i.head("actions"), children: /* @__PURE__ */ a("span", { className: "cm:sr-only", children: u }) })
      ] }) }),
      /* @__PURE__ */ m(U, { ...i.group, children: [
        r.rows.map((e, f) => /* @__PURE__ */ m(S, { ...i.row, children: [
          r.columns.map((l, F) => /* @__PURE__ */ a(g, { className: R(b(l.kind) && "cm:text-right cm:tabular-nums"), ...F === 0 ? i.title : i.field(l.label), children: /* @__PURE__ */ a(se, { name: F === 0, text: b(l.kind) ? void 0 : s(e[l.key], l.kind), children: F === 0 && e.href ? /* @__PURE__ */ a(L, { href: h(e.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: s(e[l.key], l.kind) }) : s(e[l.key], l.kind) }) }, l.key)),
          u && /* @__PURE__ */ a(g, { className: "cm:text-right cm:whitespace-nowrap", ...i.cell("trash-actions"), children: e.url ? /* @__PURE__ */ m("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline-offset-2 cm:hover:underline", children: [
            u,
            " ",
            /* @__PURE__ */ a("span", { "aria-hidden": "true", children: "↗" })
          ] }) : null })
        ] }, f)),
        r.totals && /* @__PURE__ */ m(S, { className: "cm:font-semibold", ...i.row, children: [
          r.columns.map((e, f) => /* @__PURE__ */ a(g, { className: R(b(e.kind) && "cm:text-right cm:tabular-nums"), ...f === 0 ? i.title : i.field(e.label), children: s(r.totals?.[e.key], e.kind) }, e.key)),
          u && /* @__PURE__ */ a(g, { ...i.cell("trash-actions") })
        ] })
      ] })
    ] }) }) })
  ] });
}
export {
  fe as default
};
