const ve = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let Q = ve;
function Be(e) {
  Q = { ...ve, ...e ?? {} };
}
function We() {
  return Q;
}
function te(e, t = Q) {
  const c = e < 0, r = Math.abs(Math.round(e)), o = 10 ** t.decimals, i = Math.floor(r / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(r % o).padStart(t.decimals, "0") : "", h = i + s, m = t.space ? " " : "", d = t.position === "left" ? `${t.symbol}${m}${h}` : `${h}${m}${t.symbol}`;
  return c ? `-${d}` : d;
}
const qe = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function hr(e, t = Q) {
  const c = Math.abs(e) / 10 ** t.decimals;
  if (c < 1e3)
    return te(e, t);
  const r = qe.format(c), o = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${o}${r}` : `${r}${o}${t.symbol}`);
}
function Ce(e, t = Q) {
  let c = e.replace(t.symbol, "").replace(/\s/g, "");
  const r = c.startsWith("-");
  c = c.replace(/^-/, "").split(t.thousands).join("");
  const [o, i = ""] = c.split(t.decimal);
  if (!/^\d*$/.test(o) || !/^\d*$/.test(i) || o + i === "")
    return null;
  const s = Number(o || "0") * 10 ** t.decimals + Number(i.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return r ? -s : s;
}
const B = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, ee = {
  version: 1,
  registerOrderPanel: (e, t) => {
    B.orderPanels[e] = t;
  },
  registerDashboardWidget: (e, t) => {
    B.dashboardWidgets[e] = t;
  },
  registerSettingsSection: (e, t) => {
    B.settingsSections[e] = t;
  },
  registerProductTab: (e, t) => {
    B.productTabs[e] = t;
  },
  orderPanels: () => B.orderPanels,
  dashboardWidgets: () => B.dashboardWidgets,
  settingsSections: () => B.settingsSections,
  productTabs: () => B.productTabs,
  formatMoney: te,
  parseMoney: Ce,
  components: {}
};
function Ze() {
  window.SunriceCommerce = ee;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const c = e.shift();
      try {
        c?.(ee);
      } catch (r) {
        console.error("SunriceCommerceQueue call failed", r);
      }
    }
  })(), e.push = ((...c) => (c.forEach((r) => r(ee)), e.length)), window.SunriceCommerceQueue = e;
}
const S = globalThis.Sunrice?.modules?.react;
if (!S)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ke = S.Activity, Ge = S.Children, Qe = S.Component, Xe = S.Fragment, Je = S.Profiler, Ye = S.PureComponent, et = S.StrictMode, tt = S.Suspense, nt = S.ViewTransition, ct = S.act, rt = S.addTransitionType, st = S.cache, ot = S.cacheSignal, at = S.captureOwnerStack, it = S.cloneElement, lt = S.createContext, mt = S.createElement, dt = S.createRef, ut = S.forwardRef, pt = S.isValidElement, ht = S.lazy, gt = S.memo, ft = S.startTransition, bt = S.unstable_useCacheRefresh, yt = S.use, xt = S.useActionState, vt = S.useCallback, Ct = S.useContext, St = S.useDebugValue, wt = S.useDeferredValue, Nt = S.useEffect, kt = S.useEffectEvent, Tt = S.useId, $t = S.useImperativeHandle, _t = S.useInsertionEffect, Mt = S.useLayoutEffect, Et = S.useMemo, Lt = S.useOptimistic, Pt = S.useReducer, se = S.useRef, ie = S.useState, It = S.useSyncExternalStore, At = S.useTransition, Dt = S.version, Ft = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: Ke,
  Children: Ge,
  Component: Qe,
  Fragment: Xe,
  Profiler: Je,
  PureComponent: Ye,
  StrictMode: et,
  Suspense: tt,
  ViewTransition: nt,
  act: ct,
  addTransitionType: rt,
  cache: st,
  cacheSignal: ot,
  captureOwnerStack: at,
  cloneElement: it,
  createContext: lt,
  createElement: mt,
  createRef: dt,
  default: S,
  forwardRef: ut,
  isValidElement: pt,
  lazy: ht,
  memo: gt,
  startTransition: ft,
  unstable_useCacheRefresh: bt,
  use: yt,
  useActionState: xt,
  useCallback: vt,
  useContext: Ct,
  useDebugValue: St,
  useDeferredValue: wt,
  useEffect: Nt,
  useEffectEvent: kt,
  useId: Tt,
  useImperativeHandle: $t,
  useInsertionEffect: _t,
  useLayoutEffect: Mt,
  useMemo: Et,
  useOptimistic: Lt,
  useReducer: Pt,
  useRef: se,
  useState: ie,
  useSyncExternalStore: It,
  useTransition: At,
  version: Dt
}, Symbol.toStringTag, { value: "Module" })), I = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!I)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
I.App;
I.Deferred;
I.Form;
const Rt = I.Head;
I.InfiniteScroll;
const jt = I.Link;
I.WhenMounted;
I.WhenVisible;
I.config;
I.createInertiaApp;
I.http;
I.progress;
I.resetLayoutProps;
const Ot = I.router;
I.setLayoutProps;
const zt = I.useForm;
I.useFormContext;
I.useHttp;
const Ht = I.usePage;
I.usePoll;
I.usePrefetch;
I.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Vt = l.Badge, Ut = l.Button, Bt = l.Card, Wt = l.CardContent, qt = l.CardDescription, Zt = l.CardFooter, Kt = l.CardHeader, Gt = l.cardSummary, Qt = l.CardTitle, Xt = l.Checkbox, Jt = l.CodeEditor, Yt = l.CollapsibleCard, en = l.CollapsibleCardGroup, tn = l.Command, nn = l.CommandEmpty, cn = l.CommandGroup, rn = l.CommandInput, sn = l.CommandItem, on = l.CommandList, an = l.CommandSeparator, ln = l.DatePicker, mn = l.DeveloperHelp, dn = l.Dialog, un = l.DialogContent, pn = l.DialogDescription, hn = l.DialogFooter, gn = l.DialogHeader, fn = l.DialogTitle, bn = l.DialogTrigger, yn = l.DropdownMenu, xn = l.DropdownMenuCheckboxItem, vn = l.DropdownMenuContent, Cn = l.DropdownMenuItem, Sn = l.DropdownMenuLabel, wn = l.DropdownMenuSeparator, Nn = l.DropdownMenuTrigger, kn = l.FormSections, Tn = l.Input, $n = l.KeptEditsNotice, _n = l.Label, Mn = l.LanguageTabs, En = l.LinkAttributes, Ln = l.LinkSourcePicker, Pn = l.MediaPickerInput, In = l.moveItem, An = l.PageHeader, Dn = l.Popover, Fn = l.PopoverAnchor, Rn = l.PopoverContent, jn = l.PopoverTrigger, On = l.registerCommandSource, zn = l.RichTextEditor, Hn = l.Select, Vn = l.SelectContent, Un = l.SelectItem, Bn = l.SelectTrigger, Wn = l.SelectValue, qn = l.Separator, Zn = l.SettingsLayout, Kn = l.SettingsNav, Gn = l.Skeleton, Qn = l.SortableHandle, Xn = l.SortableList, Jn = l.Switch, Yn = l.Table, ec = l.TableBody, tc = l.TableCell, nc = l.TableHead, cc = l.TableHeader, rc = l.TableRow, sc = l.Tabs, oc = l.TabsContent, ac = l.TabsList, ic = l.TabsTrigger, lc = l.Textarea, mc = l.Tooltip, dc = l.TooltipContent, uc = l.TooltipTrigger, pc = l.toast, hc = l.TrashBanner, gc = l.TrashHint, fc = l.TrashTitle, Se = l.useBreadcrumbs, bc = l.useEditLock, yc = l.useTablePreferences, xc = l.useUnsavedChanges, vc = l.ViewingNotice, we = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Vt,
  Button: Ut,
  Card: Bt,
  CardContent: Wt,
  CardDescription: qt,
  CardFooter: Zt,
  CardHeader: Kt,
  CardTitle: Qt,
  Checkbox: Xt,
  CodeEditor: Jt,
  CollapsibleCard: Yt,
  CollapsibleCardGroup: en,
  Command: tn,
  CommandEmpty: nn,
  CommandGroup: cn,
  CommandInput: rn,
  CommandItem: sn,
  CommandList: on,
  CommandSeparator: an,
  DatePicker: ln,
  DeveloperHelp: mn,
  Dialog: dn,
  DialogContent: un,
  DialogDescription: pn,
  DialogFooter: hn,
  DialogHeader: gn,
  DialogTitle: fn,
  DialogTrigger: bn,
  DropdownMenu: yn,
  DropdownMenuCheckboxItem: xn,
  DropdownMenuContent: vn,
  DropdownMenuItem: Cn,
  DropdownMenuLabel: Sn,
  DropdownMenuSeparator: wn,
  DropdownMenuTrigger: Nn,
  FormSections: kn,
  Input: Tn,
  KeptEditsNotice: $n,
  Label: _n,
  LanguageTabs: Mn,
  LinkAttributes: En,
  LinkSourcePicker: Ln,
  MediaPickerInput: Pn,
  PageHeader: An,
  Popover: Dn,
  PopoverAnchor: Fn,
  PopoverContent: Rn,
  PopoverTrigger: jn,
  RichTextEditor: zn,
  Select: Hn,
  SelectContent: Vn,
  SelectItem: Un,
  SelectTrigger: Bn,
  SelectValue: Wn,
  Separator: qn,
  SettingsLayout: Zn,
  SettingsNav: Kn,
  Skeleton: Gn,
  SortableHandle: Qn,
  SortableList: Xn,
  Switch: Jn,
  Table: Yn,
  TableBody: ec,
  TableCell: tc,
  TableHead: nc,
  TableHeader: cc,
  TableRow: rc,
  Tabs: sc,
  TabsContent: oc,
  TabsList: ac,
  TabsTrigger: ic,
  Textarea: lc,
  Tooltip: mc,
  TooltipContent: dc,
  TooltipTrigger: uc,
  TrashBanner: hc,
  TrashHint: gc,
  TrashTitle: fc,
  ViewingNotice: vc,
  cardSummary: Gt,
  moveItem: In,
  registerCommandSource: On,
  toast: pc,
  useBreadcrumbs: Se,
  useEditLock: bc,
  useTablePreferences: yc,
  useUnsavedChanges: xc
}, Symbol.toStringTag, { value: "Module" })), ue = 3, Ne = () => window.Sunrice, E = Ft, O = we, X = {
  router: Ot,
  Link: jt,
  Head: Rt,
  usePage: Ht,
  useForm: zt
}, gr = O.toast, Cc = Se;
function g(e, t) {
  const c = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof c == "string")
    return c;
  let r = e;
  for (const o of Object.keys(t ?? {}).sort((i, s) => s.length - i.length))
    r = r.replaceAll(`:${o}`, String(t?.[o] ?? ""));
  return r;
}
function ke() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function Z(e = "") {
  return e.startsWith("/") ? e : Ne().adminUrl(e);
}
async function ne(e, t = {}) {
  const c = document.querySelector('meta[name="csrf-token"]')?.content, r = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...c ? { "X-CSRF-TOKEN": c } : {}, ...t.headers }
  });
  if (!r.ok)
    throw new Error(`${r.status} ${r.statusText}`);
  return await r.json();
}
function Sc(e) {
  const t = Ne();
  if (t.version !== ue)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ue}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [c, r] of Object.entries(e))
    t.registerPageLoader(c, r);
}
const wc = {
  "Commerce/Confirmations/Index": () => import("./Index-DCQCMCMV.js"),
  "Commerce/Customers/Show": () => import("./Show-CGlQnnGL.js"),
  "Commerce/Dashboard": () => import("./Dashboard-D5QBE3lR.js"),
  "Commerce/Inventory/Index": () => import("./Index-C8RsKq1D.js"),
  "Commerce/Loyalty/Section": () => import("./Section-CtcdnZMh.js"),
  "Commerce/Loyalty/Show": () => import("./Show-T9ICftPn.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-Dhi9kVF-.js"),
  "Commerce/Marketing/Report": () => import("./Report-EB9nKFEo.js"),
  "Commerce/Orders/Editor": () => import("./Editor-B7jaoYXx.js"),
  "Commerce/Orders/Show": () => import("./Show-CB55XY9f.js"),
  "Commerce/Products/Index": () => import("./Index-DnZLlcj7.js"),
  "Commerce/Products/Import": () => import("./Import-CJKDa-AK.js"),
  "Commerce/Reports/Show": () => import("./Show-BnGZEl71.js"),
  "Commerce/Settings/Section": () => import("./Section-36NaU2_7.js"),
  "Commerce/Settings/Emails": () => import("./Emails-D7CapSB2.js"),
  "Commerce/Settings/Features": () => import("./Features-D5VJLHYC.js"),
  "Commerce/Settings/Payments": () => import("./Payments-Dt27aEF0.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-DL4DOlNp.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-BX1lsFCV.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-BpF5TcWl.js")
};
function Nc() {
  Sc(wc);
}
const J = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!J)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Te = J.Fragment, n = J.jsx, u = J.jsxs;
J.jsx;
const pe = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function $e(e, t) {
  const c = e.condition;
  if (!c) return !0;
  const r = "rules" in c ? c.rules : [c];
  if (r.length === 0) return !0;
  const o = r.map((i) => {
    const s = t?.[i.field], h = s != null && s !== "" && s !== !1 && !(Array.isArray(s) && s.length === 0), m = (Array.isArray(s) ? s : [s]).map(pe).includes(pe(i.value));
    return i.operator === "equals" ? m : i.operator === "not_equals" ? !m : i.operator === "filled" ? h : !h;
  });
  return "rules" in c && c.match === "any" ? o.includes(!0) : !o.includes(!1);
}
function le(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((c) => {
    if (typeof c != "object" || c === null) return { value: String(c), label: String(c) };
    const r = c, o = typeof r.hint == "string" && r.hint !== "" ? r.hint : void 0;
    return { value: String(r.value), label: String(r.label ?? r.value), ...o ? { hint: o } : {} };
  }) : [];
}
function fr(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function kc(e, t) {
  const c = {};
  for (const [r, o] of Object.entries(e))
    r === t ? c[""] = o : r.startsWith(`${t}.`) && (c[r.slice(t.length + 1)] = o);
  return c;
}
function Tc(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", _e = "__empty", oe = (e) => e === "" ? _e : e;
function $c(e, t) {
  return e == null || e === "" && !t.some((c) => c.value === "") ? q : oe(String(e));
}
function he(e, t) {
  return e === q ? null : e === _e ? "" : t ? Number(e) : e;
}
const _c = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function me(e, t, c = {}, r = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...c, ...t };
  return e.filter((i) => $e(i, o) && !_c.has(i.type) && !i.config?.secret).flatMap((i) => {
    const s = t[i.handle];
    if (i.type === "group") return me(i.fields ?? [], s, o, r);
    if (i.type === "commerce_region") {
      const p = s && typeof s == "object" ? s.label : null;
      return typeof p == "string" && p !== "" ? [p] : [];
    }
    const h = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", m = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "", d = i.type === "commerce_money" && typeof s == "number" ? r(s) : s;
    if (i.type === "commerce_money" || (h || m) && s !== null && s !== void 0 && s !== "")
      return [d == null || d === "" ? d : `${h}${String(d)}${m}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const p = le(i), $ = (w) => p.find((b) => b.value === String(w))?.label ?? w;
      return [Array.isArray(s) ? s.map($).join(", ") : s == null ? s : $(s)];
    }
    return [s];
  });
}
function Me(e) {
  var t, c, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (c = Me(e[t])) && (r && (r += " "), r += c);
  } else for (c in e) e[c] && (r && (r += " "), r += c);
  return r;
}
function Mc() {
  for (var e, t, c = 0, r = "", o = arguments.length; c < o; c++) (e = arguments[c]) && (t = Me(e)) && (r && (r += " "), r += t);
  return r;
}
function H(...e) {
  return Mc(e);
}
function z({ className: e, children: t }) {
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
const br = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), yr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), xr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), vr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), Cr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), Sr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), wr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), Nr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Ec = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), kr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }), Tr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), $r = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "5", cy: "12", r: "1" }),
  /* @__PURE__ */ n("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ n("circle", { cx: "19", cy: "12", r: "1" })
] }), _r = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ n("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ n("circle", { cx: "12", cy: "19", r: "1" })
] });
function Lc(e, t) {
  const c = e.trim();
  return t ? c.toUpperCase() : c;
}
function Pc(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((c) => String(c).trim()).filter((c) => c !== "");
}
function Ee({ field: e, value: t, onChange: c, errors: r, id: o, describedBy: i }) {
  const { Button: s, Popover: h, PopoverAnchor: m, PopoverContent: d, PopoverTrigger: p, Command: $, CommandEmpty: w, CommandInput: b, CommandItem: f, CommandList: y } = O, L = e.config ?? {}, x = le(e), k = L.creatable !== !1, N = L.uppercase === !0, a = Pc(t), [v, _] = E.useState(!1), [M, T] = E.useState(""), j = (C) => x.find((D) => D.value === C), A = (C) => j(C)?.label ?? C, P = (C) => x.filter((D) => D.label.toLowerCase() === A(C).toLowerCase()).length > 1, F = Lc(M, N), R = F === "" || x.some((C) => C.value.toLowerCase() === F.toLowerCase() || C.label.toLowerCase() === F.toLowerCase()), U = (C) => c(a.includes(C) ? a.filter((D) => D !== C) : [...a, C]), W = () => {
    F !== "" && !a.includes(F) && c([...a, F]), T("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(h, { open: v, onOpenChange: (C) => {
      _(C), C || T("");
    }, children: [
      /* @__PURE__ */ n(m, { asChild: !0, children: /* @__PURE__ */ u("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        r?.[""] && "cm:border-destructive"
      ), children: [
        a.map((C) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          A(C),
          P(C) && j(C)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: j(C)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": g("Remove :name", { name: A(C) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => U(C),
              children: /* @__PURE__ */ n(Ec, { className: "cm:size-3" })
            }
          )
        ] }, C)),
        /* @__PURE__ */ n(p, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": v,
            "aria-invalid": !!r?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: a.length === 0 ? String(L.placeholder ?? g("Choose…")) : g("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u($, { children: [
        /* @__PURE__ */ n(b, { placeholder: typeof L.input_placeholder == "string" ? L.input_placeholder : g(k ? "Search or add…" : "Search…"), value: M, onValueChange: T }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ n(w, { children: k && x.length === 0 ? g("Type to add.") : g(k && F !== "" ? "Not in the list." : "Nothing found.") }),
          k && !R && !a.includes(F) && /* @__PURE__ */ n(f, { value: `__add ${F}`, keywords: [M], onSelect: W, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: g("Add “:value”", { value: F }) }) }),
          [...x, ...a.filter((C) => !x.some((D) => D.value === C)).map((C) => ({ value: C, label: C }))].map((C) => /* @__PURE__ */ u(f, { value: `${C.label} ${C.hint ?? ""} ${C.value}`, onSelect: () => {
            U(C.value), T("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", a.includes(C.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: C.label }),
            C.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: C.hint })
          ] }, C.value))
        ] })
      ] }) })
    ] }),
    a.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => c([]), children: g("Clear all") }) })
  ] });
}
const Le = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let G = { weight: "g", dimension: "mm" };
function Ic(e) {
  G = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : G.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : G.dimension
  };
}
const Mr = () => G.weight, Er = () => G.dimension;
function Lr(e, t) {
  return e === null ? "" : String(Number((e / Le[t]).toFixed(6)));
}
function Pr(e, t) {
  const c = e.trim().replace(",", ".");
  if (c === "") return null;
  const r = Number(c);
  return Number.isFinite(r) ? Math.max(0, Math.round(r * Le[t])) : null;
}
function ae(e, t) {
  if (!e) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(e)) return e.slice(0, 16);
  const c = new Date(e);
  if (Number.isNaN(c.getTime())) return "";
  let r;
  try {
    r = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: t || void 0,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(c).map((o) => [o.type, o.value]));
  } catch {
    return ae(e);
  }
  return `${r.year}-${r.month}-${r.day}T${r.hour === "24" ? "00" : r.hour}:${r.minute}`;
}
function ge(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let V = {};
function Ac(e, t, c) {
  V = { timeZone: e || void 0, label: t || void 0, locale: c || void 0 };
}
function Pe(e, t, c, r = V.timeZone, o = V.label) {
  if (!e) return "—";
  const i = new Date(e);
  if (Number.isNaN(i.getTime())) return "—";
  let s;
  try {
    s = new Intl.DateTimeFormat(V.locale, { ...t, timeZone: r }).format(i);
  } catch {
    s = new Intl.DateTimeFormat(V.locale, t).format(i);
  }
  return c && o ? `${s} ${o}` : s;
}
function Ir(e, t, c) {
  return Pe(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, V.timeZone, V.label);
}
function Ar(e, t, c = { dateStyle: "medium" }) {
  return Pe(e, c, !1, V.timeZone);
}
function Dr() {
  return V.timeZone;
}
function de() {
  const { props: e } = X.usePage(), t = e.commerce ?? {};
  return Be(t.currency), Ic(t.units), Ac(t.timezone, t.timezone_label, ke()), t;
}
function Ie({ value: e, onChange: t, id: c }) {
  const { Input: r, Label: o } = O, { timezone: i, timezone_label: s } = de(), h = s ? ` (${s})` : "", m = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(o, { htmlFor: `${c}-start`, children: [
          g("Starts"),
          h
        ] }),
        /* @__PURE__ */ n(
          r,
          {
            id: `${c}-start`,
            type: "datetime-local",
            value: ae(m.start, i),
            onChange: (d) => t({ ...m, start: ge(d.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(o, { htmlFor: `${c}-end`, children: [
          g("Ends"),
          h
        ] }),
        /* @__PURE__ */ n(
          r,
          {
            id: `${c}-end`,
            type: "datetime-local",
            value: ae(m.end, i),
            onChange: (d) => t({ ...m, end: ge(d.target.value) })
          }
        )
      ] })
    ] }),
    i && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: g("Store time: :zone, as the shop shows it.", { zone: s && s !== i ? `${s} (${i.replace(/_/g, " ")})` : i.replace(/_/g, " ") }) })
  ] });
}
function Dc({ field: e, id: t, value: c, errors: r, onChange: o }) {
  const { Button: i, MediaPickerInput: s, SortableList: h, SortableHandle: m } = O, d = Array.isArray(c) ? c : [], [p, $] = E.useState({}), [w, b] = E.useState(!1), f = d.filter((x) => !p[x]).join(","), y = typeof e.config?.max == "number" ? e.config.max : null;
  E.useEffect(() => {
    if (!f) return;
    const x = new AbortController(), k = new URLSearchParams();
    return f.split(",").forEach((N) => k.append("ids[]", N)), ne(`${Z("media/picker")}?${k}`, { signal: x.signal }).then(({ items: N }) => {
      x.signal.aborted || ($((a) => ({ ...a, ...Object.fromEntries(N.map((v) => [v.id, v])) })), b(!1));
    }).catch(() => {
      x.signal.aborted || b(!0);
    }), () => x.abort();
  }, [f]);
  const L = (x) => p[x]?.title || p[x]?.filename || g("Image #:id", { id: x });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    d.length > 0 && /* @__PURE__ */ n(h, { items: d, getId: String, getLabel: L, onReorder: o, className: "cm:grid cm:gap-2", children: (x, { handle: k }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(m, { ...k, label: g("Move :name", { name: L(x) }) }),
      p[x]?.thumbnail && /* @__PURE__ */ n("img", { src: p[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: L(x) }),
      d[0] === x && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Cover") }),
      /* @__PURE__ */ n(
        i,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": g("Remove :name", { name: L(x) }),
          onClick: () => o(d.filter((N) => N !== x)),
          children: g("Remove")
        }
      )
    ] }) }),
    (y === null || d.length < y) && /* @__PURE__ */ n(
      s,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: y === null ? null : y - d.length,
        types: ["image"],
        invalid: !!r?.[""],
        onChange: (x) => o(Array.from(/* @__PURE__ */ new Set([...d, ...x ?? []])))
      }
    ),
    w && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: g("Image previews could not be loaded.") })
  ] });
}
function Ae({
  value: e,
  onChange: t,
  id: c,
  placeholder: r,
  allowNull: o = !0,
  invalid: i,
  symbol: s = !1,
  describedBy: h,
  label: m
}) {
  const { Input: d } = O, p = (k) => k == null ? "" : te(k).replace(/^[^\d-]+|[^\d]+$/g, ""), [$, w] = E.useState(p(e)), [b, f] = E.useState(!1);
  E.useEffect(() => {
    b || w(p(e));
  }, [e, b]);
  const y = We(), L = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, x = /* @__PURE__ */ n(
    d,
    {
      id: c,
      "aria-label": m,
      inputMode: "decimal",
      value: $,
      placeholder: r,
      "aria-invalid": i || void 0,
      "aria-describedby": h,
      className: s ? "cm:tabular-nums" : void 0,
      style: s ? L : void 0,
      onFocus: () => f(!0),
      onChange: (k) => {
        w(k.target.value);
        const N = k.target.value.trim() === "" ? o ? null : 0 : Ce(k.target.value);
        (N !== null || k.target.value.trim() === "") && t(N);
      },
      onBlur: () => {
        f(!1), w(p(e));
      }
    }
  );
  return s ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ n("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    x
  ] }) : x;
}
function De({ field: e, value: t, onChange: c, errors: r, id: o }) {
  return de(), /* @__PURE__ */ n(
    Ae,
    {
      id: o,
      value: t,
      onChange: c,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!r?.[""]
    }
  );
}
const Fc = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function Rc(e) {
  const t = typeof e == "string" ? Fc.exec(e) : null;
  if (!t) return null;
  const c = Number(t[1]), r = Number(t[2]);
  return Math.abs(c) <= 90 && Math.abs(r) <= 180 && !(c === 0 && r === 0) ? [c, r] : null;
}
function jc(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let re = null;
function Oc(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (re ??= new Promise((c, r) => {
    const o = document.createElement("script");
    o.src = e, o.async = !0, o.onload = () => t.CommerceMap ? c(t.CommerceMap) : r(new Error("map")), o.onerror = () => {
      re = null, r(new Error("map"));
    }, document.head.append(o);
  }), re);
}
function Fe({ field: e, value: t, onChange: c, errors: r, id: o }) {
  const { Button: i, Input: s } = O, h = (e.config ?? {}).map ?? {}, [m, d] = E.useState(!1), [p, $] = E.useState(!1), [w, b] = E.useState(!1), f = E.useRef(null), y = E.useRef(null), L = Rc(t);
  return E.useEffect(() => {
    if (!m || !f.current || !h.script) return;
    let x = !1;
    return $(!1), b(!1), Oc(h.script).then((k) => k.create(f.current, {
      provider: h.provider,
      leaflet: h.leaflet,
      tiles: h.tiles,
      attribution: h.attribution,
      googleKey: h.google_key,
      centre: L ?? [-2.5, 118],
      zoom: L ? 17 : 5,
      markerLabel: g("Store pin")
    })).then((k) => {
      if (x) {
        k.destroy();
        return;
      }
      y.current = k, b(!0);
    }).catch(() => {
      x || $(!0);
    }), () => {
      x = !0, y.current?.destroy(), y.current = null;
    };
  }, [m]), /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        s,
        {
          id: o,
          className: "cm:max-w-xs",
          value: t ?? "",
          placeholder: String(e.config?.placeholder ?? "-6.2297, 106.8166"),
          "aria-invalid": r?.[""] ? !0 : void 0,
          onChange: (x) => c(x.target.value === "" ? null : x.target.value)
        }
      ),
      h.script && /* @__PURE__ */ n(i, { type: "button", variant: "outline", size: "sm", "aria-expanded": m, onClick: () => d(!m), children: g(m ? "Close map" : "Pick on map") }),
      L && /* @__PURE__ */ n("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${L.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: g("Open in Google Maps") })
    ] }),
    m && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: g(p ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ n("div", { ref: f, role: "region", "aria-label": g("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ n(i, { type: "button", size: "sm", disabled: !w, onClick: () => {
          y.current && c(jc(y.current.point())), d(!1);
        }, children: g("Use this pin") }),
        /* @__PURE__ */ n(i, { type: "button", variant: "ghost", size: "sm", onClick: () => d(!1), children: g("Cancel") })
      ] })
    ] })
  ] });
}
const fe = [
  { key: "province_code", label: g("Province") },
  { key: "city_code", label: g("City / regency") },
  { key: "district_code", label: g("District") },
  { key: "village_code", label: g("Village") }
], zc = { province: 1, city: 2, district: 3, village: 4 }, Y = /* @__PURE__ */ new Map();
function Hc(e, t) {
  const c = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return Y.has(c) || Y.set(c, ne(c).then((r) => r.data).catch(() => (Y.delete(c), []))), Y.get(c);
}
function Re({ field: e, value: t, onChange: c, id: r }) {
  const { Label: o, Select: i, SelectTrigger: s, SelectValue: h, SelectContent: m, SelectItem: d } = O, p = e.config ?? {}, $ = String(p.api ?? ""), w = zc[p.depth ?? "district"] ?? 3, b = p.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = fe.slice(0, w), [L, x] = E.useState({}), k = [null, f.province_code, f.city_code, f.district_code];
  E.useEffect(() => {
    f.country !== "ID" || !$ || y.forEach((a, v) => {
      const _ = k[v];
      v > 0 && !_ || Hc($, _).then((M) => x((T) => ({ ...T, [a.key]: M })));
    });
  }, [$, f.country, f.province_code, f.city_code, f.district_code]);
  const N = (a, v) => {
    const _ = { ...f };
    _[y[a].key] = v || null, fe.slice(a + 1).forEach((T) => {
      _[T.key] = null;
    });
    const M = y.slice(0, a + 1).map((T) => (L[T.key] ?? []).find((j) => j.code === _[T.key])?.name).filter((T) => !!T);
    _.label = M.length > 0 ? M.reverse().join(", ") : null, c(_);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-country`, children: g("Country") }),
      /* @__PURE__ */ u(
        i,
        {
          value: f.country,
          onValueChange: (a) => c({ country: a, province_code: null, city_code: null, district_code: null, village_code: null, label: a === "ID" ? null : b.find((v) => v.value === a)?.label ?? a }),
          children: [
            /* @__PURE__ */ n(s, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(h, {}) }),
            /* @__PURE__ */ n(m, { children: b.map((a) => /* @__PURE__ */ n(d, { value: a.value, children: a.label }, a.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && y.map((a, v) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-${a.key}`, children: a.label }),
      /* @__PURE__ */ u(
        i,
        {
          value: f[a.key] ?? q,
          disabled: v > 0 && !k[v],
          onValueChange: (_) => N(v, _ === q ? "" : _),
          children: [
            /* @__PURE__ */ n(s, { id: `${r}-${a.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(h, { placeholder: g("Choose…") }) }),
            /* @__PURE__ */ u(m, { children: [
              /* @__PURE__ */ n(d, { value: q, children: g("Choose…") }),
              (L[a.key] ?? []).map((_) => /* @__PURE__ */ n(d, { value: _.code, children: _.name }, _.code))
            ] })
          ]
        }
      )
    ] }, a.key))
  ] });
}
function je({ field: e, value: t, onChange: c, id: r }) {
  const { Input: o, Badge: i } = O, s = e.config ?? {}, h = s.single === !0, m = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", d = Array.isArray(t) ? t : [], [p, $] = E.useState(""), [w, b] = E.useState([]), [f, y] = E.useState(!1), [L, x] = E.useState(null);
  E.useEffect(() => {
    if (!f) return;
    const a = new URLSearchParams({ q: p });
    (s.types ?? []).forEach((_) => a.append("types[]", _)), (s.taxonomies ?? []).forEach((_) => a.append("taxonomies[]", _));
    const v = setTimeout(() => ne(`${s.api}?${a}`).then((_) => {
      b(_.data), x(p);
    }).catch(() => {
      b([]), x(p);
    }), 200);
    return () => clearTimeout(v);
  }, [p, f]);
  const k = (a) => d.some((v) => v.type === a.type && v.id === a.id), N = { product: g("Product"), variant: g("Variant"), term: g("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((a) => /* @__PURE__ */ u(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        N[a.type],
        ":"
      ] }),
      " ",
      a.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": g("Remove :name", { name: a.label }), onClick: () => c(d.filter((v) => !(v.type === a.type && v.id === a.id))), children: "×" })
    ] }, `${a.type}:${a.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: r,
          value: p,
          placeholder: m ? g("Search products…") : s.types && s.types.every((a) => a !== "term") ? g("Search products, variants or SKUs…") : g("Search products, SKUs, categories, brands…"),
          onFocus: () => y(!0),
          onClick: () => y(!0),
          onKeyDown: (a) => {
            a.key === "Escape" && f && (a.preventDefault(), y(!1));
          },
          onBlur: () => setTimeout(() => y(!1), 150),
          onChange: (a) => {
            $(a.target.value), y(!0);
          }
        }
      ),
      f && w.length === 0 && p.trim() !== "" && L === p && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: g("No matches for “:query”.", { query: p.trim() }) }),
      f && w.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: w.map((a) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: k(a),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (v) => v.preventDefault(),
          onClick: () => {
            const v = { type: a.type, id: a.id, label: a.label };
            c(h ? [v] : [...d, v]), $(""), y(!1);
          },
          children: [
            /* @__PURE__ */ u("span", { children: [
              a.label,
              a.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: a.hint })
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: a.group })
          ]
        }
      ) }, `${a.type}:${a.id}`)) })
    ] })
  ] });
}
const Vc = E.lazy(() => import("./ProductEditor-uIdtC-xH.js")), Uc = (e) => E.createElement(E.Suspense, { fallback: null }, E.createElement(Vc, e)), Bc = {
  commerce_money: De,
  commerce_datetime_range: Ie,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: je,
  commerce_product: Uc,
  commerce_gallery: Dc,
  commerce_choices: Ee
};
function Wc() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Bc).forEach(([t, c]) => e.registerFieldInput(t, c)));
}
function qc(e) {
  return `commerce.cards.${e}`;
}
function Zc(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function Kc(e, t, c) {
  const r = new Set(e);
  return c ? r.add(t) : r.delete(t), [...r].sort().slice(0, 50);
}
function Gc(e) {
  return e.length > 0 ? e : null;
}
const Oe = E.createContext(null);
function Qc({ page: e, initial: t, children: c }) {
  const [r, o] = E.useState(() => Zc(t)), i = E.useRef(r), s = Z(`preferences/${qc(e)}`), h = E.useMemo(() => ({
    isOpen: (m) => !r.includes(m),
    toggle: (m) => {
      const d = Kc(i.current, m, !i.current.includes(m));
      i.current = d, o(d), ne(s, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: Gc(d) }) }).catch(() => {
      });
    }
  }), [r, s]);
  return /* @__PURE__ */ n(Oe.Provider, { value: h, children: c });
}
function Xc(e) {
  return e.split(" · ").flatMap((t, c) => c === 0 ? [t] : [/* @__PURE__ */ n("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, c), t]);
}
function Jc({ id: e, title: t, summary: c, actions: r, collapsible: o = !1, className: i, contentClassName: s, children: h }) {
  const { Card: m, CardHeader: d, CardTitle: p, CardContent: $ } = O, w = E.useContext(Oe), [b, f] = E.useState(!0), y = !o || (w ? w.isOpen(e) : b), L = () => w ? w.toggle(e) : f((k) => !k), x = `card-${e}`;
  return /* @__PURE__ */ u(m, { className: i, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ n(p, { className: "cm:min-w-0 cm:flex-1", children: o ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": y,
          "aria-controls": x,
          onClick: L,
          title: g(y ? "Collapse" : "Expand"),
          className: "cm:group cm:-mx-1.5 cm:-my-1.5 cm:flex cm:w-[calc(100%+0.75rem)] cm:min-w-0 cm:cursor-pointer cm:items-center cm:gap-2 cm:rounded-md cm:px-1.5 cm:py-1.5 cm:text-left cm:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
          children: [
            /* @__PURE__ */ n(
              "svg",
              {
                "aria-hidden": "true",
                viewBox: "0 0 24 24",
                width: "16",
                height: "16",
                fill: "none",
                stroke: "currentColor",
                strokeWidth: 2,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                className: `cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform cm:duration-200 cm:ease-out cm:group-hover:text-foreground cm:motion-reduce:transition-none ${y ? "" : "cm:-rotate-90"}`,
                children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" })
              }
            ),
            /* @__PURE__ */ n("span", { className: "cm:shrink-0", children: t }),
            !y && c ? /* @__PURE__ */ u(Te, { children: [
              /* @__PURE__ */ n("span", { "aria-hidden": "true", className: "cm:font-normal cm:text-muted-foreground", children: "·" }),
              /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground", children: typeof c == "string" ? Xc(c) : c })
            ] }) : null
          ]
        }
      ) : t }),
      r ? /* @__PURE__ */ n("div", { className: "cm:flex cm:shrink-0 cm:items-center cm:gap-1", children: r }) : null
    ] }),
    /* @__PURE__ */ n(
      "div",
      {
        id: x,
        "data-state": y ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: y ? "1fr" : "0fr", opacity: y ? 1 : 0 },
        children: /* @__PURE__ */ n("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !y, "aria-hidden": !y || void 0, children: /* @__PURE__ */ n($, { className: `cm:pt-5 ${s ?? ""}`, children: h }) })
      }
    )
  ] });
}
const Yc = E.lazy(() => import("./ChartImpl-Xt-bLzyp.js"));
function er(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(E.Suspense, { fallback: t, children: /* @__PURE__ */ n(Yc, { ...e }) });
}
function tr({ title: e, description: t, action: c }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    c && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: c })
  ] });
}
const nr = (e) => `min(1.5rem, ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function Fr({ className: e }) {
  const { Card: t, CardContent: c } = O;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function cr({ kpi: e, className: t, compact: c = !1 }) {
  const { Card: r, CardContent: o } = O, { Link: i } = X, s = e.change ?? null, h = /* @__PURE__ */ u(o, { className: H("cm:grid cm:gap-1", c ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ n("span", { className: H("cm:block cm:font-semibold cm:tabular-nums cm:break-words", c ? "cm:text-lg cm:sm:text-2xl" : "cm:text-2xl"), style: c ? void 0 : { fontSize: nr(e.value) }, children: e.value }) }),
    s !== null && /* @__PURE__ */ u(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", s > 0 ? "cm:text-emerald-600" : s < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: g("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: s > 0 ? "▲" : s < 0 ? "▼" : "•" }),
          " ",
          Math.abs(s).toLocaleString(ke(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ u("span", { className: "cm:sr-only", children: [
            " ",
            s > 0 ? g("up from the previous period") : s < 0 ? g("down from the previous period") : g("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(r, { className: H(c && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ n(i, { href: Z(e.href), className: "cm:block", children: h }) : h });
}
function ze({ title: e, description: t, actions: c, primary: r, menu: o, back: i, children: s }) {
  const { Head: h } = X, { PageHeader: m } = O;
  return /* @__PURE__ */ u(Te, { children: [
    /* @__PURE__ */ n(h, { title: e }),
    /* @__PURE__ */ n(m, { title: e, description: t, actions: c, primary: r, menu: o?.length ? o : void 0, back: i, children: s })
  ] });
}
function rr(e, t, c, r) {
  const o = e.slice(0, c), i = e.slice(r), s = o !== "" && !/\s$/.test(o) ? " " : "", h = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", m = `${s}${t}${h}`;
  return { text: o + m + i, caret: o.length + m.length };
}
function sr({ id: e, value: t, onChange: c, tokens: r, multiline: o, invalid: i, describedBy: s, maxLength: h }) {
  const { Input: m, Textarea: d } = O, p = E.useRef(null), $ = (b) => {
    const f = p.current, y = f?.selectionStart ?? t.length, L = f?.selectionEnd ?? t.length, x = rr(t, b, y, L);
    c(x.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange(x.caret, x.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      o ? d : m,
      {
        ref: p,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: h,
        "aria-invalid": i,
        "aria-describedby": s,
        onChange: (b) => c(b.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": g("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Insert:") }),
      r.map((b) => {
        const f = t.includes(b.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: b.value,
            "aria-pressed": f,
            onMouseDown: (y) => y.preventDefault(),
            onClick: () => $(b.value),
            className: H(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              f ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              f && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
              b.label
            ]
          },
          b.value
        );
      })
    ] })
  ] });
}
const K = we, or = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: De,
  commerce_datetime_range: Ie,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: je,
  commerce_choices: Ee
}, be = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ce({ fields: e, values: t, onChange: c, errors: r = {}, pathPrefix: o = "values", section: i, scope: s = {} }) {
  const h = e, m = r, d = { ...s, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: h.filter((p) => $e(p, d)).map((p) => /* @__PURE__ */ n("div", { className: H(
    "cm:min-w-0",
    be[p.width ?? 100] ?? be[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    p.type === "toggle" && (p.width ?? 100) < 100 && !p.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    ar,
    {
      field: p,
      value: t?.[p.handle],
      path: `${o}.${p.handle}`,
      errors: m,
      hideLabel: !!i && p.label === i,
      scope: d,
      onChange: ($) => c({ ...t, [p.handle]: $ })
    }
  ) }, p.handle)) });
}
function ar({ field: e, value: t, onChange: c, path: r, errors: o, hideLabel: i = !1, scope: s = {} }) {
  const { Label: h } = K, m = r.replace(/[^A-Za-z0-9_-]+/g, "-"), d = o[r], p = e.instructions ? `${m}-help` : void 0, $ = [p, d ? `${m}-error` : void 0].filter(Boolean).join(" ") || void 0, w = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": i ? void 0 : `${m}-label`, "aria-label": i ? w : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
      !i && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ n("h3", { id: `${m}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: w }),
          /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ n(ye, { field: e, value: t, onChange: c, id: m, path: r, errors: o, describedBy: $, label: w, scope: s }),
      i && p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (b) {
    const { Switch: y } = K;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ n(y, { id: m, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": $, "aria-invalid": d !== void 0, onCheckedChange: (L) => c(L) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ n(h, { htmlFor: m, id: `${m}-label`, className: "cm:leading-5", children: w }),
        p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const f = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(h, { htmlFor: e.type === "repeater" || f ? void 0 : m, id: `${m}-label`, className: i ? "cm:sr-only" : void 0, children: [
      w,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(ye, { field: e, value: t, onChange: c, id: m, path: r, errors: o, describedBy: $, label: w, scope: s }),
    p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function ye({ field: e, value: t, onChange: c, id: r, path: o, errors: i, describedBy: s, label: h, scope: m = {} }) {
  const { Input: d, Textarea: p, Switch: $, MediaPickerInput: w, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: L, SelectValue: x, SelectContent: k, SelectItem: N } = K, a = i[o] !== void 0, v = e.config ?? {}, _ = or[e.type];
  if (_)
    return /* @__PURE__ */ n(_, { field: e, value: t, onChange: c, errors: kc(i, o), id: r, describedBy: s });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      sr,
      {
        id: r,
        value: typeof t == "string" ? t : "",
        onChange: c,
        tokens: v.tokens,
        multiline: e.type === "textarea",
        invalid: a,
        describedBy: s,
        maxLength: typeof v.max == "number" ? v.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        p,
        {
          id: r,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": s,
          onChange: (M) => c(M.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ n(
        d,
        {
          id: r,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": a,
          "aria-describedby": s,
          min: v.min,
          max: v.max,
          step: v.step ?? "any",
          onChange: (M) => c(Tc(M.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        d,
        {
          id: r,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": s,
          onChange: (M) => c(M.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ n($, { id: r, checked: t === !0, "aria-describedby": s, onCheckedChange: (M) => c(M) });
    case "select":
    case "entries":
    case "terms": {
      const M = le(e), T = e.type !== "select";
      if (v.multiple === !0) {
        const P = (Array.isArray(t) ? t : []).map(String), F = (R, U) => {
          const W = U ? [...P, R] : P.filter((C) => C !== R);
          c(T ? W.map(Number) : W);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: M.map((R) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(f, { checked: P.includes(R.value), onCheckedChange: (U) => F(R.value, U === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const j = Array.isArray(t) ? t[0] : t;
      if (v.display === "radio")
        return /* @__PURE__ */ n("div", { role: "radiogroup", "aria-labelledby": `${r}-label`, "aria-describedby": s, "aria-invalid": a, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: M.map((P) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ n(
            "input",
            {
              type: "radio",
              name: r,
              value: P.value,
              checked: String(j ?? "") === P.value,
              onChange: () => c(he(oe(P.value), T)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ n("span", { className: "cm:font-medium cm:leading-5", children: P.label }),
            P.hint && /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: P.hint })
          ] })
        ] }, P.value)) });
      const A = $c(j, M);
      return /* @__PURE__ */ u(y, { value: A, onValueChange: (P) => c(he(P, T)), children: [
        /* @__PURE__ */ n(L, { id: r, className: "cm:w-full", "aria-invalid": a, "aria-describedby": s, children: /* @__PURE__ */ n(x, { placeholder: "—" }) }),
        /* @__PURE__ */ u(k, { children: [
          (!e.required || A === q) && /* @__PURE__ */ n(N, { value: q, children: "—" }),
          M.map((P) => /* @__PURE__ */ u(N, { value: oe(P.value), children: [
            P.label,
            P.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: P.hint })
          ] }, P.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ n(
        w,
        {
          id: r,
          value: t ?? null,
          multiple: v.multiple === !0,
          max: v.max,
          invalid: a,
          types: Array.isArray(v.types) ? v.types : v.image_only ? ["image"] : void 0,
          onChange: (M) => c(M)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        b,
        {
          id: r,
          value: typeof t == "string" ? t : "",
          invalid: a,
          labelledBy: `${r}-label`,
          onChange: (M) => c(M ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ n(lr, { field: e, value: t, onChange: c, path: o, errors: i }) : /* @__PURE__ */ n(ce, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: o, scope: m, onChange: (M) => c(M) });
    case "repeater":
      return /* @__PURE__ */ n(ir, { field: e, value: t, onChange: c, path: o, errors: i, label: h, scope: m });
    default:
      return /* @__PURE__ */ n(
        d,
        {
          id: r,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": a,
          "aria-describedby": s,
          maxLength: void 0,
          placeholder: v.placeholder,
          onChange: (M) => c(M.target.value)
        }
      );
  }
}
const He = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !He(t)));
function ir({ field: e, value: t, onChange: c, path: r, errors: o, label: i, scope: s = {} }) {
  const { Button: h } = K, m = Array.isArray(t) ? t : [], d = se([]), p = se(0);
  for (; d.current.length < m.length; ) d.current.push(p.current++);
  d.current.length = m.length;
  const [$, w] = ie(() => /* @__PURE__ */ new Set()), b = (N, a) => {
    d.current = a, c(N);
  }, f = () => Object.fromEntries((e.fields ?? []).map((N) => [N.handle, N.config?.default !== void 0 ? N.config.default : N.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, L = (N) => /^[aeiou]/i.test(N) ? "an" : "a", x = typeof e.config?.max == "number" ? e.config.max : null, k = (N, a) => N.map((v, _) => _ === a - 1 ? N[a] : _ === a ? N[a - 1] : v);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    m.map((N, a) => {
      const v = d.current[a], _ = `${r}.${a}`, M = Object.keys(o).some((C) => C === _ || C.startsWith(`${_}.`)), T = e.config?.summary_targets, j = typeof T == "string" ? N[T] : null, A = Array.isArray(j) ? j.flatMap((C) => typeof C?.label == "string" && C.label ? [C.label] : []) : [], F = (A.length > 1 ? `${A[0]} +${A.length - 1}` : A[0]) ?? K.cardSummary(me(e.fields ?? [], N, s, te)), R = M || $.has(v) || F === "", U = () => w((C) => {
        const D = new Set(C);
        return R ? D.delete(v) : D.add(v), D;
      }), W = `${_.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: H("cm:rounded-lg cm:border cm:bg-card", M && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": R,
              "aria-controls": W,
              onClick: U,
              disabled: M || F === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !R && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  a + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: F || (He(N) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${a + 1}` : g("New :item", { item: y ?? i.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            h,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: a === 0,
              "aria-label": g("Move :number up", { number: a + 1 }),
              onClick: () => b(k(m, a), k(d.current, a)),
              children: g("Move up")
            }
          ),
          /* @__PURE__ */ n(
            h,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": g("Remove :number", { number: a + 1 }),
              onClick: () => b(m.filter((C, D) => D !== a), d.current.filter((C, D) => D !== a)),
              children: g("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: W, hidden: !R, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ce,
          {
            fields: e.fields ?? [],
            values: N,
            errors: o,
            pathPrefix: _,
            scope: s,
            onChange: (C) => b(m.map((D, Ue) => Ue === a ? C : D), d.current)
          }
        ) })
      ] }, v);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      h,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: x !== null && m.length >= x,
        onClick: () => {
          const N = p.current++;
          w((a) => new Set(a).add(N)), b([...m, f()], [...d.current, N]);
        },
        children: y ? g(L(y) === "an" ? g("Add an :item") : g("Add a :item"), { item: y }) : g("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function lr({ field: e, value: t, onChange: c, path: r, errors: o }) {
  const { LanguageTabs: i } = K, s = t ?? {}, h = e.fields ?? [], m = String(e.config?.main ?? h[0]?.handle ?? ""), d = (b) => Object.keys(o).some((f) => f === `${r}.${b}` || f.startsWith(`${r}.${b}.`)), [p, $] = ie(() => h.find((b) => d(b.handle))?.handle ?? m), w = (b) => s[b] === null || s[b] === void 0 || s[b] === "";
  return /* @__PURE__ */ n(
    i,
    {
      value: p,
      onValueChange: $,
      label: e.label,
      languages: h.map((b) => ({
        code: b.handle,
        name: b.label,
        main: b.handle === m,
        missing: b.handle !== m && w(b.handle),
        status: d(b.handle) ? { tone: "warning", label: g("Has an error") } : void 0
      })),
      children: (b) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ce,
          {
            fields: h.filter((f) => f.handle === b),
            values: s,
            errors: o,
            pathPrefix: r,
            section: h.find((f) => f.handle === b)?.label ?? null,
            onChange: (f) => c(f)
          }
        )
      )
    }
  );
}
function mr({ form: e, id: t, storageKey: c, footer: r, onProcessing: o }) {
  const { Button: i, Card: s, CardContent: h, CollapsibleCard: m, CollapsibleCardGroup: d, useUnsavedChanges: p } = O, $ = O.cardSummary, { data: w, setData: b, errors: f, processing: y, isDirty: L, ...x } = X.useForm({ values: e.values }), k = E.useRef(!1), N = () => {
    k.current || (k.current = !0, x[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      k.current = !1;
    } }));
  };
  E.useEffect(() => o?.(y), [y, o]), p(L, N);
  const a = e.fields, v = e.sections?.length ? e.sections : [{ title: null, description: null, fields: a.map((T) => T.handle) }], _ = Object.keys(f), M = (T, j = null) => /* @__PURE__ */ n(
    ce,
    {
      fields: a.filter((A) => T.includes(A.handle)),
      values: w.values,
      errors: f,
      pathPrefix: "values",
      section: j,
      onChange: (A) => b("values", A)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (T) => {
    T.preventDefault(), N();
  }, children: [
    f.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: f.section }),
    /* @__PURE__ */ n(d, { className: "cm:gap-6", children: v.map((T, j) => T.title === null ? /* @__PURE__ */ n(s, { children: /* @__PURE__ */ n(h, { children: M(T.fields) }) }, `untitled-${j}`) : /* @__PURE__ */ n(
      m,
      {
        title: T.title,
        description: T.description ?? void 0,
        summary: $(me(a.filter((A) => T.fields.includes(A.handle)), w.values)) || void 0,
        storageKey: c ? `${c}:${T.title}` : void 0,
        hasErrors: T.fields.some((A) => _.some((P) => P === `values.${A}` || P.startsWith(`values.${A}.`))),
        children: M(T.fields, T.title)
      },
      T.title
    )) }),
    (t === void 0 || r) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(i, { type: "submit", disabled: y, children: e.submitLabel }),
      r
    ] })
  ] });
}
function Ve({ items: e, current: t, label: c = g("Sections") }) {
  const { Link: r } = X;
  return /* @__PURE__ */ n("nav", { "aria-label": c, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((o) => /* @__PURE__ */ n(
    r,
    {
      href: Z(o.href),
      "aria-current": o.key === t ? "page" : void 0,
      className: H(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        o.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: o.label
    },
    o.key
  )) });
}
function dr({ sections: e, current: t, title: c, description: r, primary: o, parent: i, children: s }) {
  de();
  const h = i ? { label: i.label, href: Z(i.href) } : void 0;
  return Cc([{ label: g("Shop") }, { label: g("Store settings"), href: Z("commerce/settings") }, ...h ? [h] : [], { label: c }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Ve, { items: e, current: t, label: g("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(ze, { title: c, description: r, primary: o, back: h }),
      s
    ] })
  ] });
}
const xe = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  danger: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function ur({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", xe[e] ?? xe.neutral), children: t });
}
function pr() {
  Object.assign(ee.components, { AdminCard: Jc, CardFolds: Qc, Chart: er, EmptyState: tr, KpiCard: cr, MoneyInput: Ae, PageHeader: ze, SchemaFormView: mr, SectionNav: Ve, SettingsLayout: dr, StatusBadge: ur });
}
Ze();
pr();
Wc();
Nc();
export {
  yc as $,
  Jc as A,
  _r as B,
  Qc as C,
  Tr as D,
  tr as E,
  Te as F,
  ie as G,
  se as H,
  Nt as I,
  br as J,
  cr as K,
  xr as L,
  Ae as M,
  yr as N,
  vr as O,
  ze as P,
  Cr as Q,
  E as R,
  ur as S,
  je as T,
  we as U,
  Sr as V,
  Xe as W,
  Ec as X,
  $r as Y,
  wr as Z,
  Nr as _,
  Z as a,
  Lr as a0,
  Pr as a1,
  fr as a2,
  Mr as a3,
  Er as a4,
  pt as a5,
  ut as a6,
  Mc as a7,
  mt as a8,
  Ct as a9,
  lt as aa,
  it as ab,
  Ft as ac,
  Et as ad,
  vt as ae,
  $t as af,
  Mt as ag,
  gt as ah,
  Ge as ai,
  Qe as aj,
  Ye as ak,
  n as b,
  O as c,
  de as d,
  Ir as e,
  Ar as f,
  gr as g,
  ee as h,
  X as i,
  u as j,
  Fr as k,
  er as l,
  te as m,
  hr as n,
  ne as o,
  ke as p,
  mr as q,
  H as r,
  Dr as s,
  g as t,
  Cc as u,
  kr as v,
  ce as w,
  ge as x,
  Re as y,
  dr as z
};
