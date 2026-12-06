const he = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let J = he;
function Ie(e) {
  J = { ...he, ...e ?? {} };
}
function Y(e, t = J) {
  const r = e < 0, c = Math.abs(Math.round(e)), l = 10 ** t.decimals, i = Math.floor(c / l).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % l).padStart(t.decimals, "0") : "", g = i + o, u = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${u}${g}` : `${g}${u}${t.symbol}`;
  return r ? `-${m}` : m;
}
const Fe = new Intl.NumberFormat(void 0, { notation: "compact", maximumFractionDigits: 2 });
function Kr(e, t = J) {
  const r = Math.abs(e) / 10 ** t.decimals;
  if (r < 1e3)
    return Y(e, t);
  const c = Fe.format(r), l = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${l}${c}` : `${c}${l}${t.symbol}`);
}
function fe(e, t = J) {
  let r = e.replace(t.symbol, "").replace(/\s/g, "");
  const c = r.startsWith("-");
  r = r.replace(/^-/, "").split(t.thousands).join("");
  const [l, i = ""] = r.split(t.decimal);
  if (!/^\d*$/.test(l) || !/^\d*$/.test(i) || l + i === "")
    return null;
  const o = Number(l || "0") * 10 ** t.decimals + Number(i.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return c ? -o : o;
}
const U = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, Z = {
  version: 1,
  registerOrderPanel: (e, t) => {
    U.orderPanels[e] = t;
  },
  registerDashboardWidget: (e, t) => {
    U.dashboardWidgets[e] = t;
  },
  registerSettingsSection: (e, t) => {
    U.settingsSections[e] = t;
  },
  registerProductTab: (e, t) => {
    U.productTabs[e] = t;
  },
  orderPanels: () => U.orderPanels,
  dashboardWidgets: () => U.dashboardWidgets,
  settingsSections: () => U.settingsSections,
  productTabs: () => U.productTabs,
  formatMoney: Y,
  parseMoney: fe,
  components: {}
};
function Re() {
  window.SunriceCommerce = Z;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const r = e.shift();
      try {
        r?.(Z);
      } catch (c) {
        console.error("SunriceCommerceQueue call failed", c);
      }
    }
  })(), e.push = ((...r) => (r.forEach((c) => c(Z)), e.length)), window.SunriceCommerceQueue = e;
}
const v = globalThis.Sunrice?.modules?.react;
if (!v)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const je = v.Activity, Oe = v.Children, He = v.Component, Ve = v.Fragment, ze = v.Profiler, Ue = v.PureComponent, Be = v.StrictMode, We = v.Suspense, qe = v.ViewTransition, Ke = v.act, Ge = v.addTransitionType, Qe = v.cache, Xe = v.cacheSignal, Ze = v.captureOwnerStack, Je = v.cloneElement, Ye = v.createContext, et = v.createElement, tt = v.createRef, nt = v.forwardRef, rt = v.isValidElement, ct = v.lazy, st = v.memo, ot = v.startTransition, at = v.unstable_useCacheRefresh, it = v.use, lt = v.useActionState, mt = v.useCallback, dt = v.useContext, ut = v.useDebugValue, pt = v.useDeferredValue, gt = v.useEffect, ht = v.useEffectEvent, ft = v.useId, bt = v.useImperativeHandle, yt = v.useInsertionEffect, vt = v.useLayoutEffect, xt = v.useMemo, St = v.useOptimistic, Ct = v.useReducer, te = v.useRef, re = v.useState, wt = v.useSyncExternalStore, Nt = v.useTransition, kt = v.version, Tt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: je,
  Children: Oe,
  Component: He,
  Fragment: Ve,
  Profiler: ze,
  PureComponent: Ue,
  StrictMode: Be,
  Suspense: We,
  ViewTransition: qe,
  act: Ke,
  addTransitionType: Ge,
  cache: Qe,
  cacheSignal: Xe,
  captureOwnerStack: Ze,
  cloneElement: Je,
  createContext: Ye,
  createElement: et,
  createRef: tt,
  default: v,
  forwardRef: nt,
  isValidElement: rt,
  lazy: ct,
  memo: st,
  startTransition: ot,
  unstable_useCacheRefresh: at,
  use: it,
  useActionState: lt,
  useCallback: mt,
  useContext: dt,
  useDebugValue: ut,
  useDeferredValue: pt,
  useEffect: gt,
  useEffectEvent: ht,
  useId: ft,
  useImperativeHandle: bt,
  useInsertionEffect: yt,
  useLayoutEffect: vt,
  useMemo: xt,
  useOptimistic: St,
  useReducer: Ct,
  useRef: te,
  useState: re,
  useSyncExternalStore: wt,
  useTransition: Nt,
  version: kt
}, Symbol.toStringTag, { value: "Module" })), L = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!L)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
L.App;
L.Deferred;
L.Form;
const $t = L.Head;
L.InfiniteScroll;
const Et = L.Link;
L.WhenMounted;
L.WhenVisible;
L.config;
L.createInertiaApp;
L.http;
L.progress;
L.resetLayoutProps;
const _t = L.router;
L.setLayoutProps;
const Lt = L.useForm;
L.useFormContext;
L.useHttp;
const Mt = L.usePage;
L.usePoll;
L.usePrefetch;
L.useRemember;
const a = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!a)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Pt = a.Badge, At = a.Button, Dt = a.Card, It = a.CardContent, Ft = a.CardDescription, Rt = a.CardFooter, jt = a.CardHeader, Ot = a.cardSummary, Ht = a.CardTitle, Vt = a.Checkbox, zt = a.CodeEditor, Ut = a.CollapsibleCard, Bt = a.CollapsibleCardGroup, Wt = a.Command, qt = a.CommandEmpty, Kt = a.CommandGroup, Gt = a.CommandInput, Qt = a.CommandItem, Xt = a.CommandList, Zt = a.CommandSeparator, Jt = a.DatePicker, Yt = a.DeveloperHelp, en = a.Dialog, tn = a.DialogContent, nn = a.DialogDescription, rn = a.DialogFooter, cn = a.DialogHeader, sn = a.DialogTitle, on = a.DialogTrigger, an = a.DropdownMenu, ln = a.DropdownMenuCheckboxItem, mn = a.DropdownMenuContent, dn = a.DropdownMenuItem, un = a.DropdownMenuLabel, pn = a.DropdownMenuSeparator, gn = a.DropdownMenuTrigger, hn = a.FormSections, fn = a.Input, bn = a.KeptEditsNotice, yn = a.Label, vn = a.LanguageTabs, xn = a.LinkAttributes, Sn = a.LinkSourcePicker, Cn = a.MediaPickerInput, wn = a.moveItem, Nn = a.PageHeader, kn = a.Popover, Tn = a.PopoverAnchor, $n = a.PopoverContent, En = a.PopoverTrigger, _n = a.registerCommandSource, Ln = a.RichTextEditor, Mn = a.Select, Pn = a.SelectContent, An = a.SelectItem, Dn = a.SelectTrigger, In = a.SelectValue, Fn = a.Separator, Rn = a.SettingsLayout, jn = a.SettingsNav, On = a.Skeleton, Hn = a.SortableHandle, Vn = a.SortableList, zn = a.Switch, Un = a.Table, Bn = a.TableBody, Wn = a.TableCell, qn = a.TableHead, Kn = a.TableHeader, Gn = a.TableRow, Qn = a.Tabs, Xn = a.TabsContent, Zn = a.TabsList, Jn = a.TabsTrigger, Yn = a.Textarea, er = a.Tooltip, tr = a.TooltipContent, nr = a.TooltipTrigger, rr = a.toast, cr = a.TrashBanner, sr = a.TrashHint, or = a.TrashTitle, be = a.useBreadcrumbs, ar = a.useEditLock, ir = a.useTablePreferences, lr = a.useUnsavedChanges, mr = a.ViewingNotice, ye = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Pt,
  Button: At,
  Card: Dt,
  CardContent: It,
  CardDescription: Ft,
  CardFooter: Rt,
  CardHeader: jt,
  CardTitle: Ht,
  Checkbox: Vt,
  CodeEditor: zt,
  CollapsibleCard: Ut,
  CollapsibleCardGroup: Bt,
  Command: Wt,
  CommandEmpty: qt,
  CommandGroup: Kt,
  CommandInput: Gt,
  CommandItem: Qt,
  CommandList: Xt,
  CommandSeparator: Zt,
  DatePicker: Jt,
  DeveloperHelp: Yt,
  Dialog: en,
  DialogContent: tn,
  DialogDescription: nn,
  DialogFooter: rn,
  DialogHeader: cn,
  DialogTitle: sn,
  DialogTrigger: on,
  DropdownMenu: an,
  DropdownMenuCheckboxItem: ln,
  DropdownMenuContent: mn,
  DropdownMenuItem: dn,
  DropdownMenuLabel: un,
  DropdownMenuSeparator: pn,
  DropdownMenuTrigger: gn,
  FormSections: hn,
  Input: fn,
  KeptEditsNotice: bn,
  Label: yn,
  LanguageTabs: vn,
  LinkAttributes: xn,
  LinkSourcePicker: Sn,
  MediaPickerInput: Cn,
  PageHeader: Nn,
  Popover: kn,
  PopoverAnchor: Tn,
  PopoverContent: $n,
  PopoverTrigger: En,
  RichTextEditor: Ln,
  Select: Mn,
  SelectContent: Pn,
  SelectItem: An,
  SelectTrigger: Dn,
  SelectValue: In,
  Separator: Fn,
  SettingsLayout: Rn,
  SettingsNav: jn,
  Skeleton: On,
  SortableHandle: Hn,
  SortableList: Vn,
  Switch: zn,
  Table: Un,
  TableBody: Bn,
  TableCell: Wn,
  TableHead: qn,
  TableHeader: Kn,
  TableRow: Gn,
  Tabs: Qn,
  TabsContent: Xn,
  TabsList: Zn,
  TabsTrigger: Jn,
  Textarea: Yn,
  Tooltip: er,
  TooltipContent: tr,
  TooltipTrigger: nr,
  TrashBanner: cr,
  TrashHint: sr,
  TrashTitle: or,
  ViewingNotice: mr,
  cardSummary: Ot,
  moveItem: wn,
  registerCommandSource: _n,
  toast: rr,
  useBreadcrumbs: be,
  useEditLock: ar,
  useTablePreferences: ir,
  useUnsavedChanges: lr
}, Symbol.toStringTag, { value: "Module" })), ie = 3, ve = () => window.Sunrice, E = Tt, I = ye, G = {
  router: _t,
  Link: Et,
  Head: $t,
  usePage: Mt,
  useForm: Lt
}, Gr = I.toast, dr = be;
function q(e = "") {
  return e.startsWith("/") ? e : ve().adminUrl(e);
}
async function ce(e, t = {}) {
  const r = document.querySelector('meta[name="csrf-token"]')?.content, c = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...r ? { "X-CSRF-TOKEN": r } : {}, ...t.headers }
  });
  if (!c.ok)
    throw new Error(`${c.status} ${c.statusText}`);
  return await c.json();
}
function ur(e) {
  const t = ve();
  if (t.version !== ie)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ie}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [r, c] of Object.entries(e))
    t.registerPageLoader(r, c);
}
const pr = {
  "Commerce/Confirmations/Index": () => import("./Index-BmTdCqGA.js"),
  "Commerce/Customers/Show": () => import("./Show-Sq-ZWH7t.js"),
  "Commerce/Dashboard": () => import("./Dashboard-BqA8WKNF.js"),
  "Commerce/Inventory/Index": () => import("./Index-GHdWMNdO.js"),
  "Commerce/Loyalty/Show": () => import("./Show-CMYMXdBt.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-DsQsf28p.js"),
  "Commerce/Marketing/Report": () => import("./Report-Tz7kj2zJ.js"),
  "Commerce/Orders/Editor": () => import("./Editor-CFVmB4sa.js"),
  "Commerce/Orders/Show": () => import("./Show-B9MQZnOS.js"),
  "Commerce/Products/Index": () => import("./Index-DlKJvMdO.js"),
  "Commerce/Products/Import": () => import("./Import-D70B_3OV.js"),
  "Commerce/Reports/Show": () => import("./Show-Dszhjkjl.js"),
  "Commerce/Settings/Section": () => import("./Section-BgNWg_vL.js"),
  "Commerce/Settings/Emails": () => import("./Emails-C4i5t6yu.js"),
  "Commerce/Settings/Features": () => import("./Features-zN2IUqAc.js"),
  "Commerce/Settings/Payments": () => import("./Payments-Bg0bYu0r.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-DQ-EzVZI.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-DBGMUwYk.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-DzL8cg0V.js")
};
function gr() {
  ur(pr);
}
const Q = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!Q)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const hr = Q.Fragment, n = Q.jsx, p = Q.jsxs;
Q.jsx;
const le = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function xe(e, t) {
  const r = e.condition;
  if (!r) return !0;
  const c = "rules" in r ? r.rules : [r];
  if (c.length === 0) return !0;
  const l = c.map((i) => {
    const o = t?.[i.field], g = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), u = (Array.isArray(o) ? o : [o]).map(le).includes(le(i.value));
    return i.operator === "equals" ? u : i.operator === "not_equals" ? !u : i.operator === "filled" ? g : !g;
  });
  return "rules" in r && r.match === "any" ? l.includes(!0) : !l.includes(!1);
}
function se(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((r) => typeof r == "object" && r !== null ? { value: String(r.value), label: String(r.label ?? r.value) } : { value: String(r), label: String(r) }) : [];
}
function fr(e, t) {
  const r = {};
  for (const [c, l] of Object.entries(e))
    c === t ? r[""] = l : c.startsWith(`${t}.`) && (r[c.slice(t.length + 1)] = l);
  return r;
}
function br(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const B = "__none", Se = "__empty", Ce = (e) => e === "" ? Se : e;
function yr(e, t) {
  return e == null || e === "" && !t.some((r) => r.value === "") ? B : Ce(String(e));
}
function vr(e, t) {
  return e === B ? null : e === Se ? "" : t ? Number(e) : e;
}
const xr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_region", "commerce_targets", "entries", "terms", "media", "asset"]);
function oe(e, t, r = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const l = { ...r, ...t };
  return e.filter((i) => xe(i, l) && !xr.has(i.type) && !i.config?.secret).flatMap((i) => {
    const o = t[i.handle];
    if (i.type === "group") return oe(i.fields ?? [], o, l, c);
    if (i.type === "commerce_money") return [typeof o == "number" ? c(o) : o];
    const g = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", u = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "";
    if ((g || u) && o !== null && o !== void 0 && o !== "") return [`${g}${String(o)}${u}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const m = se(i), d = (T) => m.find((w) => w.value === String(T))?.label ?? T;
      return [Array.isArray(o) ? o.map(d).join(", ") : o == null ? o : d(o)];
    }
    return [o];
  });
}
function we(e) {
  var t, r, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var l = e.length;
    for (t = 0; t < l; t++) e[t] && (r = we(e[t])) && (c && (c += " "), c += r);
  } else for (r in e) e[r] && (c && (c += " "), c += r);
  return c;
}
function Sr() {
  for (var e, t, r = 0, c = "", l = arguments.length; r < l; r++) (e = arguments[r]) && (t = we(e)) && (c && (c += " "), c += t);
  return c;
}
function H(...e) {
  return Sr(e);
}
function O({ className: e, children: t }) {
  return /* @__PURE__ */ n(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: e ?? "cm:size-4",
      "aria-hidden": "true",
      children: t
    }
  );
}
const Qr = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), Xr = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), Zr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), Jr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), Yr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), ec = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), tc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), nc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Cr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), rc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) });
function wr(e, t) {
  const r = e.trim();
  return t ? r.toUpperCase() : r;
}
function Nr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((r) => String(r).trim()).filter((r) => r !== "");
}
function Ne({ field: e, value: t, onChange: r, errors: c, id: l, describedBy: i }) {
  const { Button: o, Popover: g, PopoverAnchor: u, PopoverContent: m, PopoverTrigger: d, Command: T, CommandEmpty: w, CommandInput: h, CommandItem: f, CommandList: k } = I, M = e.config ?? {}, S = se(e), _ = M.creatable !== !1, N = M.uppercase === !0, s = Nr(t), [x, b] = E.useState(!1), [P, y] = E.useState(""), F = (C) => S.find((R) => R.value === C)?.label ?? C, $ = wr(P, N), V = $ === "" || S.some((C) => C.value.toLowerCase() === $.toLowerCase() || C.label.toLowerCase() === $.toLowerCase()), A = (C) => r(s.includes(C) ? s.filter((R) => R !== C) : [...s, C]), z = () => {
    $ !== "" && !s.includes($) && r([...s, $]), y("");
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ p(g, { open: x, onOpenChange: (C) => {
      b(C), C || y("");
    }, children: [
      /* @__PURE__ */ n(u, { asChild: !0, children: /* @__PURE__ */ p("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        s.map((C) => /* @__PURE__ */ p("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          F(C),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": `Remove ${F(C)}`,
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => A(C),
              children: /* @__PURE__ */ n(Cr, { className: "cm:size-3" })
            }
          )
        ] }, C)),
        /* @__PURE__ */ n(d, { asChild: !0, children: /* @__PURE__ */ p(
          "button",
          {
            id: l,
            type: "button",
            role: "combobox",
            "aria-expanded": x,
            "aria-invalid": !!c?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: s.length === 0 ? String(M.placeholder ?? "Choose…") : "Add…" }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ p(T, { children: [
        /* @__PURE__ */ n(h, { placeholder: typeof M.input_placeholder == "string" ? M.input_placeholder : _ ? "Search or add…" : "Search…", value: P, onValueChange: y }),
        /* @__PURE__ */ p(k, { children: [
          /* @__PURE__ */ n(w, { children: _ && S.length === 0 ? "Type to add." : _ && $ !== "" ? "Not in the list." : "Nothing found." }),
          _ && !V && !s.includes($) && /* @__PURE__ */ n(f, { value: `__add ${$}`, keywords: [P], onSelect: z, children: /* @__PURE__ */ p("span", { className: "cm:truncate", children: [
            "Add “",
            $,
            "”"
          ] }) }),
          [...S, ...s.filter((C) => !S.some((R) => R.value === C)).map((C) => ({ value: C, label: C }))].map((C) => /* @__PURE__ */ p(f, { value: `${C.label} ${C.value}`, onSelect: () => {
            A(C.value), y("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", s.includes(C.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: C.label })
          ] }, C.value))
        ] })
      ] }) })
    ] }),
    s.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => r([]), children: "Clear all" }) })
  ] });
}
const ke = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let W = { weight: "g", dimension: "mm" };
function kr(e) {
  W = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : W.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : W.dimension
  };
}
const cc = () => W.weight, sc = () => W.dimension;
function oc(e, t) {
  return e === null ? "" : String(Number((e / ke[t]).toFixed(6)));
}
function ac(e, t) {
  const r = e.trim().replace(",", ".");
  if (r === "") return null;
  const c = Number(r);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * ke[t])) : null;
}
function ae() {
  const { props: e } = G.usePage(), t = e.commerce ?? {};
  return Ie(t.currency), kr(t.units), t;
}
function ne(e, t) {
  if (!e) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(e)) return e.slice(0, 16);
  const r = new Date(e);
  if (Number.isNaN(r.getTime())) return "";
  let c;
  try {
    c = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: t || void 0,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(r).map((l) => [l.type, l.value]));
  } catch {
    return ne(e);
  }
  return `${c.year}-${c.month}-${c.day}T${c.hour === "24" ? "00" : c.hour}:${c.minute}`;
}
function me(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
function Te({ value: e, onChange: t, id: r }) {
  const { Input: c, Label: l } = I, { timezone: i } = ae(), o = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ n(l, { htmlFor: `${r}-start`, children: "Starts" }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-start`,
            type: "datetime-local",
            value: ne(o.start, i),
            onChange: (g) => t({ ...o, start: me(g.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ n(l, { htmlFor: `${r}-end`, children: "Ends" }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-end`,
            type: "datetime-local",
            value: ne(o.end, i),
            onChange: (g) => t({ ...o, end: me(g.target.value) })
          }
        )
      ] })
    ] }),
    i && /* @__PURE__ */ p("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: [
      "Store time (",
      i.replace(/_/g, " "),
      "), as the shop shows it."
    ] })
  ] });
}
function Tr({ field: e, id: t, value: r, errors: c, onChange: l }) {
  const { Button: i, MediaPickerInput: o, SortableList: g, SortableHandle: u } = I, m = Array.isArray(r) ? r : [], [d, T] = E.useState({}), [w, h] = E.useState(!1), f = m.filter((S) => !d[S]).join(","), k = typeof e.config?.max == "number" ? e.config.max : null;
  E.useEffect(() => {
    if (!f) return;
    const S = new AbortController(), _ = new URLSearchParams();
    return f.split(",").forEach((N) => _.append("ids[]", N)), ce(`${q("media/picker")}?${_}`, { signal: S.signal }).then(({ items: N }) => {
      S.signal.aborted || (T((s) => ({ ...s, ...Object.fromEntries(N.map((x) => [x.id, x])) })), h(!1));
    }).catch(() => {
      S.signal.aborted || h(!0);
    }), () => S.abort();
  }, [f]);
  const M = (S) => d[S]?.title || d[S]?.filename || `Image #${S}`;
  return /* @__PURE__ */ p("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(g, { items: m, getId: String, getLabel: M, onReorder: l, className: "cm:grid cm:gap-2", children: (S, { handle: _ }) => /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(u, { ..._, label: `Move ${M(S)}` }),
      d[S]?.thumbnail && /* @__PURE__ */ n("img", { src: d[S].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: M(S) }),
      m[0] === S && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: "Cover" }),
      /* @__PURE__ */ n(
        i,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": `Remove ${M(S)}`,
          onClick: () => l(m.filter((N) => N !== S)),
          children: "Remove"
        }
      )
    ] }) }),
    (k === null || m.length < k) && /* @__PURE__ */ n(
      o,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: k === null ? null : k - m.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (S) => l(Array.from(/* @__PURE__ */ new Set([...m, ...S ?? []])))
      }
    ),
    w && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: "Image previews could not be loaded." })
  ] });
}
function $e({
  value: e,
  onChange: t,
  id: r,
  placeholder: c,
  allowNull: l = !0,
  invalid: i
}) {
  const { Input: o } = I, g = (w) => w == null ? "" : Y(w).replace(/^[^\d-]+|[^\d]+$/g, ""), [u, m] = E.useState(g(e)), [d, T] = E.useState(!1);
  return E.useEffect(() => {
    d || m(g(e));
  }, [e, d]), /* @__PURE__ */ n(
    o,
    {
      id: r,
      inputMode: "decimal",
      value: u,
      placeholder: c,
      "aria-invalid": i || void 0,
      onFocus: () => T(!0),
      onChange: (w) => {
        m(w.target.value);
        const h = w.target.value.trim() === "" ? l ? null : 0 : fe(w.target.value);
        (h !== null || w.target.value.trim() === "") && t(h);
      },
      onBlur: () => {
        T(!1), m(g(e));
      }
    }
  );
}
function Ee({ field: e, value: t, onChange: r, errors: c, id: l }) {
  return ae(), /* @__PURE__ */ n(
    $e,
    {
      id: l,
      value: t,
      onChange: r,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!c?.[""]
    }
  );
}
const de = [
  { key: "province_code", label: "Province" },
  { key: "city_code", label: "City / regency" },
  { key: "district_code", label: "District" },
  { key: "village_code", label: "Village" }
], $r = { province: 1, city: 2, district: 3, village: 4 }, X = /* @__PURE__ */ new Map();
function Er(e, t) {
  const r = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return X.has(r) || X.set(r, ce(r).then((c) => c.data).catch(() => (X.delete(r), []))), X.get(r);
}
function _e({ field: e, value: t, onChange: r, id: c }) {
  const { Label: l, Select: i, SelectTrigger: o, SelectValue: g, SelectContent: u, SelectItem: m } = I, d = e.config ?? {}, T = String(d.api ?? ""), w = $r[d.depth ?? "district"] ?? 3, h = d.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, k = de.slice(0, w), [M, S] = E.useState({}), _ = [null, f.province_code, f.city_code, f.district_code];
  E.useEffect(() => {
    f.country !== "ID" || !T || k.forEach((s, x) => {
      const b = _[x];
      x > 0 && !b || Er(T, b).then((P) => S((y) => ({ ...y, [s.key]: P })));
    });
  }, [T, f.country, f.province_code, f.city_code, f.district_code]);
  const N = (s, x) => {
    const b = { ...f };
    b[k[s].key] = x || null, de.slice(s + 1).forEach((P) => {
      b[P.key] = null;
    }), r(b);
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    h.length > 0 && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(l, { htmlFor: `${c}-country`, children: "Country" }),
      /* @__PURE__ */ p(
        i,
        {
          value: f.country,
          onValueChange: (s) => r({ country: s, province_code: null, city_code: null, district_code: null, village_code: null }),
          children: [
            /* @__PURE__ */ n(o, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(g, {}) }),
            /* @__PURE__ */ n(u, { children: h.map((s) => /* @__PURE__ */ n(m, { value: s.value, children: s.label }, s.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && k.map((s, x) => /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(l, { htmlFor: `${c}-${s.key}`, children: s.label }),
      /* @__PURE__ */ p(
        i,
        {
          value: f[s.key] ?? B,
          disabled: x > 0 && !_[x],
          onValueChange: (b) => N(x, b === B ? "" : b),
          children: [
            /* @__PURE__ */ n(o, { id: `${c}-${s.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(g, { placeholder: "Choose…" }) }),
            /* @__PURE__ */ p(u, { children: [
              /* @__PURE__ */ n(m, { value: B, children: "Choose…" }),
              (M[s.key] ?? []).map((b) => /* @__PURE__ */ n(m, { value: b.code, children: b.name }, b.code))
            ] })
          ]
        }
      )
    ] }, s.key))
  ] });
}
function Le({ field: e, value: t, onChange: r, id: c }) {
  const { Input: l, Badge: i } = I, o = e.config ?? {}, g = o.single === !0, u = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", m = Array.isArray(t) ? t : [], [d, T] = E.useState(""), [w, h] = E.useState([]), [f, k] = E.useState(!1), [M, S] = E.useState(null);
  E.useEffect(() => {
    if (!f) return;
    const s = new URLSearchParams({ q: d });
    (o.types ?? []).forEach((b) => s.append("types[]", b)), (o.taxonomies ?? []).forEach((b) => s.append("taxonomies[]", b));
    const x = setTimeout(() => ce(`${o.api}?${s}`).then((b) => {
      h(b.data), S(d);
    }).catch(() => {
      h([]), S(d);
    }), 200);
    return () => clearTimeout(x);
  }, [d, f]);
  const _ = (s) => m.some((x) => x.type === s.type && x.id === s.id), N = { product: "Product", variant: "Variant", term: "Category/brand" };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((s) => /* @__PURE__ */ p(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ p("span", { className: "cm:text-muted-foreground", children: [
        N[s.type],
        ":"
      ] }),
      " ",
      s.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": `Remove ${s.label}`, onClick: () => r(m.filter((x) => !(x.type === s.type && x.id === s.id))), children: "×" })
    ] }, `${s.type}:${s.id}`)) }),
    /* @__PURE__ */ p("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        l,
        {
          id: c,
          value: d,
          placeholder: u ? "Search products…" : o.types && o.types.every((s) => s !== "term") ? "Search products, variants or SKUs…" : "Search products, SKUs, categories, brands…",
          onFocus: () => k(!0),
          onClick: () => k(!0),
          onKeyDown: (s) => {
            s.key === "Escape" && f && (s.preventDefault(), k(!1));
          },
          onBlur: () => setTimeout(() => k(!1), 150),
          onChange: (s) => {
            T(s.target.value), k(!0);
          }
        }
      ),
      f && w.length === 0 && d.trim() !== "" && M === d && /* @__PURE__ */ p("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: [
        "No matches for “",
        d.trim(),
        "”."
      ] }),
      f && w.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: w.map((s) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          disabled: _(s),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (x) => x.preventDefault(),
          onClick: () => {
            const x = { type: s.type, id: s.id, label: s.label };
            r(g ? [x] : [...m, x]), T(""), k(!1);
          },
          children: [
            /* @__PURE__ */ n("span", { children: s.label }),
            /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: s.group })
          ]
        }
      ) }, `${s.type}:${s.id}`)) })
    ] })
  ] });
}
const _r = E.lazy(() => import("./ProductEditor-iFokJl_c.js")), Lr = (e) => E.createElement(E.Suspense, { fallback: null }, E.createElement(_r, e)), Mr = {
  commerce_money: Ee,
  commerce_datetime_range: Te,
  commerce_region: _e,
  commerce_targets: Le,
  commerce_product: Lr,
  commerce_gallery: Tr,
  commerce_choices: Ne
};
function Pr() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Mr).forEach(([t, r]) => e.registerFieldInput(t, r)));
}
const Ar = E.lazy(() => import("./ChartImpl-CoCIdy4c.js"));
function Dr(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(E.Suspense, { fallback: t, children: /* @__PURE__ */ n(Ar, { ...e }) });
}
function Ir({ title: e, description: t, action: r }) {
  return /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    r && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: r })
  ] });
}
function ic({ className: e }) {
  const { Card: t, CardContent: r } = I;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ p(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function Fr({ kpi: e, className: t }) {
  const { Card: r, CardContent: c } = I, { Link: l } = G, i = e.change ?? null, o = /* @__PURE__ */ p(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    i !== null && /* @__PURE__ */ p(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", i > 0 ? "cm:text-emerald-600" : i < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: "Compared with the previous period",
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: i > 0 ? "▲" : i < 0 ? "▼" : "•" }),
          " ",
          Math.abs(i).toLocaleString(void 0, { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ p("span", { className: "cm:sr-only", children: [
            i > 0 ? " up" : i < 0 ? " down" : "",
            " from the previous period"
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(r, { className: t, children: e.href ? /* @__PURE__ */ n(l, { href: q(e.href), className: "cm:block", children: o }) : o });
}
function Me({ title: e, description: t, actions: r, primary: c, menu: l, back: i, children: o }) {
  const { Head: g } = G, { PageHeader: u } = I;
  return /* @__PURE__ */ p(hr, { children: [
    /* @__PURE__ */ n(g, { title: e }),
    /* @__PURE__ */ n(u, { title: e, description: t, actions: r, primary: c, menu: l?.length ? l : void 0, back: i, children: o })
  ] });
}
function Rr(e, t, r, c) {
  const l = e.slice(0, r), i = e.slice(c), o = l !== "" && !/\s$/.test(l) ? " " : "", g = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", u = `${o}${t}${g}`;
  return { text: l + u + i, caret: l.length + u.length };
}
function jr({ id: e, value: t, onChange: r, tokens: c, multiline: l, invalid: i, describedBy: o, maxLength: g }) {
  const { Input: u, Textarea: m } = I, d = E.useRef(null), T = (h) => {
    const f = d.current, k = f?.selectionStart ?? t.length, M = f?.selectionEnd ?? t.length, S = Rr(t, h, k, M);
    r(S.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange(S.caret, S.caret);
    });
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      l ? m : u,
      {
        ref: d,
        id: e,
        value: t,
        rows: l ? 4 : void 0,
        maxLength: g,
        "aria-invalid": i,
        "aria-describedby": o,
        onChange: (h) => r(h.target.value)
      }
    ),
    /* @__PURE__ */ p("div", { role: "group", "aria-label": "Insert a placeholder", className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: "Insert:" }),
      c.map((h) => {
        const f = t.includes(h.value);
        return /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            title: h.value,
            "aria-pressed": f,
            onMouseDown: (k) => k.preventDefault(),
            onClick: () => T(h.value),
            className: H(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              f ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              f && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
              h.label
            ]
          },
          h.value
        );
      })
    ] })
  ] });
}
const K = ye, Or = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: Ee,
  commerce_datetime_range: Te,
  commerce_region: _e,
  commerce_targets: Le,
  commerce_choices: Ne
}, ue = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ee({ fields: e, values: t, onChange: r, errors: c = {}, pathPrefix: l = "values", section: i, scope: o = {} }) {
  const g = e, u = c, m = { ...o, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: g.filter((d) => xe(d, m)).map((d) => /* @__PURE__ */ n("div", { className: H(
    "cm:min-w-0",
    ue[d.width ?? 100] ?? ue[100],
    // A switch beside an input sits level with the input, not its label.
    d.type === "toggle" && (d.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    Hr,
    {
      field: d,
      value: t?.[d.handle],
      path: `${l}.${d.handle}`,
      errors: u,
      hideLabel: !!i && d.label === i,
      scope: m,
      onChange: (T) => r({ ...t, [d.handle]: T })
    }
  ) }, d.handle)) });
}
function Hr({ field: e, value: t, onChange: r, path: c, errors: l, hideLabel: i = !1, scope: o = {} }) {
  const { Label: g } = K, u = c.replace(/[^A-Za-z0-9_-]+/g, "-"), m = l[c], d = e.instructions ? `${u}-help` : void 0, T = [d, m ? `${u}-error` : void 0].filter(Boolean).join(" ") || void 0, w = e.label ?? e.handle, h = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ p("div", { role: "group", "aria-labelledby": i ? void 0 : `${u}-label`, "aria-label": i ? w : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !i && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${u}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: w }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      d && /* @__PURE__ */ n("p", { id: d, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(pe, { field: e, value: t, onChange: r, id: u, path: c, errors: l, describedBy: T, label: w, scope: o }),
    i && d && /* @__PURE__ */ n("p", { id: d, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${u}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !h && /* @__PURE__ */ p(g, { htmlFor: e.type === "repeater" ? void 0 : u, id: `${u}-label`, className: i ? "cm:sr-only" : void 0, children: [
      w,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(pe, { field: e, value: t, onChange: r, id: u, path: c, errors: l, describedBy: T, label: w, scope: o }),
    d && /* @__PURE__ */ n("p", { id: d, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${u}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function pe({ field: e, value: t, onChange: r, id: c, path: l, errors: i, describedBy: o, label: g, scope: u = {} }) {
  const { Input: m, Textarea: d, Switch: T, Label: w, MediaPickerInput: h, RichTextEditor: f, Checkbox: k, Select: M, SelectTrigger: S, SelectValue: _, SelectContent: N, SelectItem: s } = K, x = i[l] !== void 0, b = e.config ?? {}, P = Or[e.type];
  if (P)
    return /* @__PURE__ */ n(P, { field: e, value: t, onChange: r, errors: fr(i, l), id: c, describedBy: o });
  if (Array.isArray(b.tokens) && b.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      jr,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: r,
        tokens: b.tokens,
        multiline: e.type === "textarea",
        invalid: x,
        describedBy: o,
        maxLength: typeof b.max == "number" ? b.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        d,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": x,
          "aria-describedby": o,
          onChange: (y) => r(y.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": x,
          "aria-describedby": o,
          min: b.min,
          max: b.max,
          step: b.step ?? "any",
          onChange: (y) => r(br(y.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": x,
          "aria-describedby": o,
          onChange: (y) => r(y.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n(T, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (y) => r(y) }),
        /* @__PURE__ */ n(w, { htmlFor: c, children: g })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const y = se(e), F = e.type !== "select";
      if (b.multiple === !0) {
        const A = (Array.isArray(t) ? t : []).map(String), z = (C, R) => {
          const D = R ? [...A, C] : A.filter((j) => j !== C);
          r(F ? D.map(Number) : D);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: y.map((C) => /* @__PURE__ */ p("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(k, { checked: A.includes(C.value), onCheckedChange: (R) => z(C.value, R === !0) }),
          C.label
        ] }, C.value)) });
      }
      const $ = Array.isArray(t) ? t[0] : t, V = yr($, y);
      return /* @__PURE__ */ p(M, { value: V, onValueChange: (A) => r(vr(A, F)), children: [
        /* @__PURE__ */ n(S, { id: c, className: "cm:w-full", "aria-invalid": x, "aria-describedby": o, children: /* @__PURE__ */ n(_, { placeholder: "—" }) }),
        /* @__PURE__ */ p(N, { children: [
          (!e.required || V === B) && /* @__PURE__ */ n(s, { value: B, children: "—" }),
          y.map((A) => /* @__PURE__ */ n(s, { value: Ce(A.value), children: A.label }, A.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ n(
        h,
        {
          id: c,
          value: t ?? null,
          multiple: b.multiple === !0,
          max: b.max,
          invalid: x,
          types: Array.isArray(b.types) ? b.types : b.image_only ? ["image"] : void 0,
          onChange: (y) => r(y)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        f,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: x,
          labelledBy: `${c}-label`,
          onChange: (y) => r(y ?? "")
        }
      );
    case "group":
      return b.per_language === !0 ? /* @__PURE__ */ n(zr, { field: e, value: t, onChange: r, path: l, errors: i }) : /* @__PURE__ */ n(ee, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: l, scope: u, onChange: (y) => r(y) });
    case "repeater":
      return /* @__PURE__ */ n(Vr, { field: e, value: t, onChange: r, path: l, errors: i, label: g, scope: u });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": x,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: b.placeholder,
          onChange: (y) => r(y.target.value)
        }
      );
  }
}
const Pe = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Pe(t)));
function Vr({ field: e, value: t, onChange: r, path: c, errors: l, label: i, scope: o = {} }) {
  const { Button: g } = K, u = Array.isArray(t) ? t : [], m = te([]), d = te(0);
  for (; m.current.length < u.length; ) m.current.push(d.current++);
  m.current.length = u.length;
  const [T, w] = re(() => /* @__PURE__ */ new Set()), h = (N, s) => {
    m.current = s, r(N);
  }, f = () => Object.fromEntries((e.fields ?? []).map((N) => [N.handle, N.config?.default !== void 0 ? N.config.default : N.type === "toggle" ? !1 : null])), k = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, M = (N) => /^[aeiou]/i.test(N) ? "an" : "a", S = typeof e.config?.max == "number" ? e.config.max : null, _ = (N, s) => N.map((x, b) => b === s - 1 ? N[s] : b === s ? N[s - 1] : x);
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    u.map((N, s) => {
      const x = m.current[s], b = `${c}.${s}`, P = Object.keys(l).some((D) => D === b || D.startsWith(`${b}.`)), y = e.config?.summary_targets, F = typeof y == "string" ? N[y] : null, $ = Array.isArray(F) ? F.flatMap((D) => typeof D?.label == "string" && D.label ? [D.label] : []) : [], A = ($.length > 1 ? `${$[0]} +${$.length - 1}` : $[0]) ?? K.cardSummary(oe(e.fields ?? [], N, o, Y)), z = P || T.has(x) || A === "", C = () => w((D) => {
        const j = new Set(D);
        return z ? j.delete(x) : j.add(x), j;
      }), R = `${b.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ p("div", { className: H("cm:rounded-lg cm:border cm:bg-card", P && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ p(
            "button",
            {
              type: "button",
              "aria-expanded": z,
              "aria-controls": R,
              onClick: C,
              disabled: P || A === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !z && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ p("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  s + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: A || (Pe(N) && k ? `${k.charAt(0).toUpperCase()}${k.slice(1)} ${s + 1}` : `New ${k ?? i.toLowerCase()}`) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            g,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: s === 0,
              "aria-label": `Move ${s + 1} up`,
              onClick: () => h(_(u, s), _(m.current, s)),
              children: "Move up"
            }
          ),
          /* @__PURE__ */ n(
            g,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": `Remove ${s + 1}`,
              onClick: () => h(u.filter((D, j) => j !== s), m.current.filter((D, j) => j !== s)),
              children: "Remove"
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: R, hidden: !z, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ee,
          {
            fields: e.fields ?? [],
            values: N,
            errors: l,
            pathPrefix: b,
            scope: o,
            onChange: (D) => h(u.map((j, De) => De === s ? D : j), m.current)
          }
        ) })
      ] }, x);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      g,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: S !== null && u.length >= S,
        onClick: () => {
          const N = d.current++;
          w((s) => new Set(s).add(N)), h([...u, f()], [...m.current, N]);
        },
        children: k ? `Add ${M(k)} ${k}` : `Add ${i.toLowerCase()}`
      }
    ) })
  ] });
}
function zr({ field: e, value: t, onChange: r, path: c, errors: l }) {
  const { LanguageTabs: i } = K, o = t ?? {}, g = e.fields ?? [], u = String(e.config?.main ?? g[0]?.handle ?? ""), m = (h) => Object.keys(l).some((f) => f === `${c}.${h}` || f.startsWith(`${c}.${h}.`)), [d, T] = re(() => g.find((h) => m(h.handle))?.handle ?? u), w = (h) => o[h] === null || o[h] === void 0 || o[h] === "";
  return /* @__PURE__ */ n(
    i,
    {
      value: d,
      onValueChange: T,
      label: e.label,
      languages: g.map((h) => ({
        code: h.handle,
        name: h.label,
        main: h.handle === u,
        missing: h.handle !== u && w(h.handle),
        status: m(h.handle) ? { tone: "warning", label: "Has an error" } : void 0
      })),
      children: (h) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ee,
          {
            fields: g.filter((f) => f.handle === h),
            values: o,
            errors: l,
            pathPrefix: c,
            section: g.find((f) => f.handle === h)?.label ?? null,
            onChange: (f) => r(f)
          }
        )
      )
    }
  );
}
function Ur({ form: e, id: t, storageKey: r, footer: c, onProcessing: l }) {
  const { Button: i, Card: o, CardContent: g, CollapsibleCard: u, CollapsibleCardGroup: m, useUnsavedChanges: d } = I, T = I.cardSummary, { data: w, setData: h, errors: f, processing: k, isDirty: M, ...S } = G.useForm({ values: e.values }), _ = E.useRef(!1), N = () => {
    _.current || (_.current = !0, S[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      _.current = !1;
    } }));
  };
  E.useEffect(() => l?.(k), [k, l]), d(M, N);
  const s = e.fields, x = e.sections?.length ? e.sections : [{ title: null, description: null, fields: s.map((y) => y.handle) }], b = Object.keys(f), P = (y, F = null) => /* @__PURE__ */ n(
    ee,
    {
      fields: s.filter(($) => y.includes($.handle)),
      values: w.values,
      errors: f,
      pathPrefix: "values",
      section: F,
      onChange: ($) => h("values", $)
    }
  );
  return /* @__PURE__ */ p("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (y) => {
    y.preventDefault(), N();
  }, children: [
    f.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: f.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: x.map((y, F) => y.title === null ? /* @__PURE__ */ n(o, { children: /* @__PURE__ */ n(g, { children: P(y.fields) }) }, `untitled-${F}`) : /* @__PURE__ */ n(
      u,
      {
        title: y.title,
        description: y.description ?? void 0,
        summary: T(oe(s.filter(($) => y.fields.includes($.handle)), w.values)) || void 0,
        storageKey: r ? `${r}:${y.title}` : void 0,
        hasErrors: y.fields.some(($) => b.some((V) => V === `values.${$}` || V.startsWith(`values.${$}.`))),
        children: P(y.fields, y.title)
      },
      y.title
    )) }),
    (t === void 0 || c) && /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(i, { type: "submit", disabled: k, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Ae({ items: e, current: t, label: r = "Sections" }) {
  const { Link: c } = G;
  return /* @__PURE__ */ n("nav", { "aria-label": r, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((l) => /* @__PURE__ */ n(
    c,
    {
      href: q(l.href),
      "aria-current": l.key === t ? "page" : void 0,
      className: H(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        l.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: l.label
    },
    l.key
  )) });
}
function Br({ sections: e, current: t, title: r, description: c, primary: l, parent: i, children: o }) {
  ae();
  const g = i ? { label: i.label, href: q(i.href) } : void 0;
  return dr([{ label: "Shop" }, { label: "Store settings", href: q("commerce/settings") }, ...g ? [g] : [], { label: r }]), /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Ae, { items: e, current: t, label: "Store settings" }),
    /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Me, { title: r, description: c, primary: l, back: g }),
      o
    ] })
  ] });
}
const ge = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function Wr({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", ge[e] ?? ge.neutral), children: t });
}
function qr() {
  Object.assign(Z.components, { Chart: Dr, EmptyState: Ir, KpiCard: Fr, MoneyInput: $e, PageHeader: Me, SchemaFormView: Ur, SectionNav: Ae, SettingsLayout: Br, StatusBadge: Wr });
}
Re();
qr();
Pr();
gr();
export {
  xt as $,
  Jr as A,
  tc as B,
  Dr as C,
  nc as D,
  Ir as E,
  hr as F,
  ir as G,
  oc as H,
  ac as I,
  cc as J,
  ic as K,
  sc as L,
  $e as M,
  rt as N,
  nt as O,
  Me as P,
  Sr as Q,
  E as R,
  Wr as S,
  Le as T,
  ye as U,
  et as V,
  dt as W,
  Cr as X,
  Ye as Y,
  Je as Z,
  Tt as _,
  q as a,
  te as a0,
  mt as a1,
  gt as a2,
  bt as a3,
  vt as a4,
  st as a5,
  Oe as a6,
  He as a7,
  Ue as a8,
  n as b,
  I as c,
  ae as d,
  Z as e,
  Fr as f,
  Y as g,
  Kr as h,
  G as i,
  p as j,
  rc as k,
  ce as l,
  Ur as m,
  ee as n,
  _e as o,
  H as p,
  Br as q,
  re as r,
  Qr as s,
  Gr as t,
  dr as u,
  Zr as v,
  Xr as w,
  Yr as x,
  ec as y,
  Ve as z
};
