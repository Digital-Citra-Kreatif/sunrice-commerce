import { i as Q, u as Y, a as ee, b as u, t as c, R as q, j as i, c as a, P as ae, d as s, K as re, q as te, v as ce, E as ie, J as H, r as B, l as le, f as ne, k as E } from "./main-BvhVSF-m.js";
import { S as me } from "./StoreTimeNote-Blq00Gme.js";
import { s as l } from "./stack-DEgYvhGU.js";
import { C as se } from "./Cut-CnDPUd27.js";
const _ = (r) => E(r, { maximumFractionDigits: 0 });
function d(r, h) {
  return r == null || r === "" ? "—" : h === "datetime" && typeof r == "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(r) ? le(`${r.replace(" ", "T").slice(0, 16)}:00Z`, "UTC") : typeof r != "number" ? h === "date" && /^\d{4}-\d{2}-\d{2}$/.test(String(r)) ? ne(String(r)) : String(r) : h === "money" ? B(r) : h === "percent" ? `${E(r, { maximumFractionDigits: 1 })}%` : _(r);
}
const N = (r) => r === "money" || r === "count" || r === "percent";
function pe({ report: r, reports: h, period: n, result: t, exportUrl: $, dataMayBeDelayed: j }) {
  const {
    Card: x,
    CardContent: w,
    CardHeader: A,
    CardTitle: G,
    CardDescription: I,
    Button: J,
    Label: p,
    Select: C,
    SelectContent: T,
    SelectItem: o,
    SelectTrigger: S,
    SelectValue: D,
    Table: O,
    TableBody: U,
    TableCell: b,
    TableHead: L,
    TableHeader: W,
    TableRow: F
  } = s, { Link: P, router: V } = Q;
  Y(), ee([{ label: c("Shop"), href: u("commerce") }, { label: c("Reports"), href: u("commerce/reports") }, { label: r.label }]);
  const [y, X] = q.useState(n.from), [v, Z] = q.useState(n.to), k = (e) => V.get(u(`commerce/reports/${r.key}`), { from: n.from, to: n.to, interval: n.interval, compare: n.compare, ...r.view ? { view: r.view } : {}, ...e }, { preserveScroll: !0 }), K = r.views ?? [], f = t.actionLabel && t.rows.some((e) => e.url) ? t.actionLabel : null, M = !!t.chart && t.columns.find((e) => e.key === t.chart?.series[0]?.key)?.kind === "money", z = M ? (e) => B(e) : _;
  return /* @__PURE__ */ i("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      ae,
      {
        title: c("Reports"),
        description: r.description || void 0,
        menu: $ ? [{ label: c("Export CSV"), href: $, download: !0 }] : void 0,
        children: t.columns.some((e) => e.kind === "datetime") && /* @__PURE__ */ a(me, { className: "cm:mt-1.5" })
      }
    ),
    j && /* @__PURE__ */ a("p", { role: "status", className: "cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm", children: c("Report totals may be out of date. The store has not received a recent queue worker heartbeat.") }),
    /* @__PURE__ */ a(s.Tabs, { value: r.key, activationMode: "manual", children: /* @__PURE__ */ a(s.TabsList, { "aria-label": c("Reports"), children: h.map((e) => /* @__PURE__ */ a(s.TabsTrigger, { value: e.key, asChild: !0, children: /* @__PURE__ */ a(P, { href: u(`commerce/reports/${e.key}`), "aria-current": e.key === r.key ? "page" : void 0, children: e.label }) }, e.key)) }) }),
    r.usesDates && /* @__PURE__ */ a(x, { children: /* @__PURE__ */ i(w, { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", children: [
      /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-preset", children: c("Period") }),
        /* @__PURE__ */ i(C, { value: n.preset ?? "custom", onValueChange: (e) => e !== "custom" && V.get(u(`commerce/reports/${r.key}`), { period: e, compare: n.compare, ...r.view ? { view: r.view } : {} }, { preserveScroll: !0 }), children: [
          /* @__PURE__ */ a(S, { id: "report-preset", className: "cm:w-44", children: /* @__PURE__ */ a(D, {}) }),
          /* @__PURE__ */ i(T, { children: [
            Object.entries(n.presets).map(([e, g]) => /* @__PURE__ */ a(o, { value: e, children: c(g) }, e)),
            /* @__PURE__ */ a(o, { value: "custom", children: c("Custom") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ i("form", { className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", onSubmit: (e) => {
        e.preventDefault(), k({ from: y, to: v });
      }, children: [
        /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-from", children: c("From") }),
          /* @__PURE__ */ a(s.DatePicker, { id: "report-from", required: !0, value: y, onChange: (e) => X(e ?? "") })
        ] }),
        /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
          /* @__PURE__ */ a(p, { htmlFor: "report-to", children: c("To") }),
          /* @__PURE__ */ a(s.DatePicker, { id: "report-to", required: !0, value: v, onChange: (e) => Z(e ?? "") })
        ] }),
        /* @__PURE__ */ a(J, { type: "submit", variant: "outline", disabled: !y || !v || y > v, children: c("Apply") })
      ] }),
      /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-compare", children: c("Compare with") }),
        /* @__PURE__ */ i(C, { value: n.compare, onValueChange: (e) => k({ compare: e }), children: [
          /* @__PURE__ */ a(S, { id: "report-compare", className: "cm:w-44", children: /* @__PURE__ */ a(D, {}) }),
          /* @__PURE__ */ i(T, { children: [
            /* @__PURE__ */ a(o, { value: "previous", children: c("Previous period") }),
            /* @__PURE__ */ a(o, { value: "year", children: c("Same period last year") }),
            /* @__PURE__ */ a(o, { value: "none", children: c("Nothing") })
          ] })
        ] })
      ] }),
      r.key === "sales" && /* @__PURE__ */ i("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ a(p, { htmlFor: "report-interval", children: c("Group by") }),
        /* @__PURE__ */ i(C, { value: n.interval, onValueChange: (e) => k({ interval: e }), children: [
          /* @__PURE__ */ a(S, { id: "report-interval", className: "cm:w-32", children: /* @__PURE__ */ a(D, {}) }),
          /* @__PURE__ */ i(T, { children: [
            /* @__PURE__ */ a(o, { value: "day", children: c("Day") }),
            /* @__PURE__ */ a(o, { value: "week", children: c("Week") }),
            /* @__PURE__ */ a(o, { value: "month", children: c("Month") })
          ] })
        ] })
      ] })
    ] }) }),
    K.length > 1 && /* @__PURE__ */ a(s.Tabs, { value: r.view, onValueChange: (e) => k({ view: e }), children: /* @__PURE__ */ a(s.TabsList, { "aria-label": r.label, children: K.map((e) => /* @__PURE__ */ a(s.TabsTrigger, { value: e.key, children: e.label }, e.key)) }) }),
    t.summary.length > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:grid-cols-2 cm:lg:grid-cols-5", children: t.summary.map((e) => /* @__PURE__ */ a(re, { kpi: { key: e.key, label: e.label, value: d(e.value, e.kind), change: e.change } }, e.key)) }),
    t.chart && t.chart.data.length > 0 && /* @__PURE__ */ i(x, { children: [
      /* @__PURE__ */ i(A, { children: [
        /* @__PURE__ */ a(G, { children: r.label }),
        r.usesDates && /* @__PURE__ */ i(I, { children: [
          d(n.from, "date"),
          " – ",
          d(n.to, "date")
        ] })
      ] }),
      /* @__PURE__ */ a(w, { children: /* @__PURE__ */ a(
        te,
        {
          label: r.label,
          kind: t.chart.kind,
          data: t.chart.data,
          xKey: t.chart.xKey,
          series: t.chart.series,
          format: z,
          formatAxis: M ? (e) => ce(e) : void 0,
          formatX: t.chart.xKey === "date" ? (e) => d(e, "date") : void 0
        }
      ) })
    ] }),
    /* @__PURE__ */ a(x, { children: /* @__PURE__ */ a(w, { className: "cm:pt-6", children: t.rows.length === 0 ? /* @__PURE__ */ a(ie, { title: c("Nothing to show"), description: r.usesDates ? c("There is no data for this period.") : c("Nothing needs attention.") }) : /* @__PURE__ */ i(O, { ...l.table, className: `${l.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-1.5 cm:lg:[&_th]:whitespace-normal`, children: [
      /* @__PURE__ */ a(W, { ...l.group, children: /* @__PURE__ */ i(F, { ...l.row, children: [
        t.columns.map((e) => /* @__PURE__ */ a(L, { className: N(e.kind) ? "cm:text-right" : void 0, ...l.head(), children: e.label }, e.key)),
        f && /* @__PURE__ */ a(L, { ...l.head("actions"), children: /* @__PURE__ */ a("span", { className: "cm:sr-only", children: f }) })
      ] }) }),
      /* @__PURE__ */ i(U, { ...l.group, children: [
        t.rows.map((e, g) => /* @__PURE__ */ i(F, { ...l.row, children: [
          t.columns.map((m, R) => /* @__PURE__ */ a(b, { className: H(N(m.kind) && "cm:text-right cm:tabular-nums"), ...R === 0 ? l.title : l.field(m.label), children: /* @__PURE__ */ a(se, { name: R === 0, text: N(m.kind) ? void 0 : d(e[m.key], m.kind), children: R === 0 && e.href ? /* @__PURE__ */ a(P, { href: u(e.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: d(e[m.key], m.kind) }) : d(e[m.key], m.kind) }) }, m.key)),
          f && /* @__PURE__ */ a(b, { className: "cm:text-right cm:whitespace-nowrap", ...l.cell("trash-actions"), children: e.url ? /* @__PURE__ */ i("a", { href: e.url, target: "_blank", rel: "noopener noreferrer", className: "cm:text-sm cm:underline-offset-2 cm:hover:underline", children: [
            f,
            " ",
            /* @__PURE__ */ a("span", { "aria-hidden": "true", children: "↗" })
          ] }) : null })
        ] }, g)),
        t.totals && /* @__PURE__ */ i(F, { className: "cm:font-semibold", ...l.row, children: [
          t.columns.map((e, g) => /* @__PURE__ */ a(b, { className: H(N(e.kind) && "cm:text-right cm:tabular-nums"), ...g === 0 ? l.title : l.field(e.label), children: d(t.totals?.[e.key], e.kind) }, e.key)),
          f && /* @__PURE__ */ a(b, { ...l.cell("trash-actions") })
        ] })
      ] })
    ] }) }) })
  ] });
}
export {
  pe as default
};
