const xe = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let Q = xe;
function Ue(e) {
  Q = { ...xe, ...e ?? {} };
}
function We() {
  return Q;
}
function te(e, t = Q) {
  const n = e < 0, r = Math.abs(Math.round(e)), o = 10 ** t.decimals, a = Math.floor(r / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(r % o).padStart(t.decimals, "0") : "", p = a + s, d = t.space ? " " : "", l = t.position === "left" ? `${t.symbol}${d}${p}` : `${p}${d}${t.symbol}`;
  return n ? `-${l}` : l;
}
const qe = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function xr(e, t = Q) {
  const n = Math.abs(e) / 10 ** t.decimals;
  if (n < 1e3)
    return te(e, t);
  const r = qe.format(n), o = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${o}${r}` : `${r}${o}${t.symbol}`);
}
function Ce(e, t = Q) {
  let n = e.replace(t.symbol, "").replace(/\s/g, "");
  const r = n.startsWith("-");
  n = n.replace(/^-/, "").split(t.thousands).join("");
  const [o, a = ""] = n.split(t.decimal);
  if (!/^\d*$/.test(o) || !/^\d*$/.test(a) || o + a === "")
    return null;
  const s = Number(o || "0") * 10 ** t.decimals + Number(a.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return r ? -s : s;
}
const U = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, ee = {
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
  formatMoney: te,
  parseMoney: Ce,
  components: {}
};
function Ze() {
  window.SunriceCommerce = ee;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const n = e.shift();
      try {
        n?.(ee);
      } catch (r) {
        console.error("SunriceCommerceQueue call failed", r);
      }
    }
  })(), e.push = ((...n) => (n.forEach((r) => r(ee)), e.length)), window.SunriceCommerceQueue = e;
}
const $ = globalThis.Sunrice?.modules?.react;
if (!$)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ke = $.Activity, Ge = $.Children, Qe = $.Component, Xe = $.Fragment, Je = $.Profiler, Ye = $.PureComponent, et = $.StrictMode, tt = $.Suspense, nt = $.ViewTransition, ct = $.act, rt = $.addTransitionType, st = $.cache, ot = $.cacheSignal, at = $.captureOwnerStack, it = $.cloneElement, lt = $.createContext, mt = $.createElement, dt = $.createRef, ut = $.forwardRef, pt = $.isValidElement, gt = $.lazy, ht = $.memo, ft = $.startTransition, bt = $.unstable_useCacheRefresh, yt = $.use, vt = $.useActionState, xt = $.useCallback, Ct = $.useContext, St = $.useDebugValue, wt = $.useDeferredValue, Nt = $.useEffect, kt = $.useEffectEvent, Tt = $.useId, $t = $.useImperativeHandle, Et = $.useInsertionEffect, Mt = $.useLayoutEffect, _t = $.useMemo, Dt = $.useOptimistic, Lt = $.useReducer, se = $.useRef, ie = $.useState, Pt = $.useSyncExternalStore, At = $.useTransition, It = $.version, Ft = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  default: $,
  forwardRef: ut,
  isValidElement: pt,
  lazy: gt,
  memo: ht,
  startTransition: ft,
  unstable_useCacheRefresh: bt,
  use: yt,
  useActionState: vt,
  useCallback: xt,
  useContext: Ct,
  useDebugValue: St,
  useDeferredValue: wt,
  useEffect: Nt,
  useEffectEvent: kt,
  useId: Tt,
  useImperativeHandle: $t,
  useInsertionEffect: Et,
  useLayoutEffect: Mt,
  useMemo: _t,
  useOptimistic: Dt,
  useReducer: Lt,
  useRef: se,
  useState: ie,
  useSyncExternalStore: Pt,
  useTransition: At,
  version: It
}, Symbol.toStringTag, { value: "Module" })), A = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!A)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
A.App;
A.Deferred;
A.Form;
const Rt = A.Head;
A.InfiniteScroll;
const Ot = A.Link;
A.WhenMounted;
A.WhenVisible;
A.config;
A.createInertiaApp;
A.http;
A.progress;
A.resetLayoutProps;
const jt = A.router;
A.setLayoutProps;
const zt = A.useForm;
A.useFormContext;
A.useHttp;
const Ht = A.usePage;
A.usePoll;
A.usePrefetch;
A.useRemember;
const m = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!m)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Vt = m.Badge, Bt = m.Button, Ut = m.Card, Wt = m.CardContent, qt = m.CardDescription, Zt = m.CardFooter, Kt = m.CardHeader, Gt = m.cardSummary, Qt = m.CardTitle, Xt = m.Checkbox, Jt = m.CodeEditor, Yt = m.CollapsibleCard, en = m.CollapsibleCardGroup, tn = m.Command, nn = m.CommandEmpty, cn = m.CommandGroup, rn = m.CommandInput, sn = m.CommandItem, on = m.CommandList, an = m.CommandSeparator, ln = m.DatePicker, mn = m.DeveloperHelp, dn = m.Dialog, un = m.DialogContent, pn = m.DialogDescription, gn = m.DialogFooter, hn = m.DialogHeader, fn = m.DialogTitle, bn = m.DialogTrigger, yn = m.DropdownMenu, vn = m.DropdownMenuCheckboxItem, xn = m.DropdownMenuContent, Cn = m.DropdownMenuItem, Sn = m.DropdownMenuLabel, wn = m.DropdownMenuSeparator, Nn = m.DropdownMenuTrigger, kn = m.FormSections, Tn = m.Input, $n = m.KeptEditsNotice, En = m.Label, Mn = m.LanguageTabs, _n = m.LinkAttributes, Dn = m.LinkSourcePicker, Ln = m.MediaPickerInput, Pn = m.moveItem, An = m.PageHeader, In = m.Popover, Fn = m.PopoverAnchor, Rn = m.PopoverContent, On = m.PopoverTrigger, jn = m.registerCommandSource, zn = m.RichTextEditor, Hn = m.Select, Vn = m.SelectContent, Bn = m.SelectItem, Un = m.SelectTrigger, Wn = m.SelectValue, qn = m.Separator, Zn = m.SettingsLayout, Kn = m.SettingsNav, Gn = m.Skeleton, Qn = m.SortableHandle, Xn = m.SortableList, Jn = m.Switch, Yn = m.Table, ec = m.TableBody, tc = m.TableCell, nc = m.TableHead, cc = m.TableHeader, rc = m.TableRow, sc = m.Tabs, oc = m.TabsContent, ac = m.TabsList, ic = m.TabsTrigger, lc = m.Textarea, mc = m.Tooltip, dc = m.TooltipContent, uc = m.TooltipTrigger, pc = m.toast, gc = m.TrashBanner, hc = m.TrashHint, fc = m.TrashTitle, Se = m.useBreadcrumbs, bc = m.useEditLock, yc = m.useTablePreferences, vc = m.useUnsavedChanges, xc = m.ViewingNotice, we = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Vt,
  Button: Bt,
  Card: Ut,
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
  DialogFooter: gn,
  DialogHeader: hn,
  DialogTitle: fn,
  DialogTrigger: bn,
  DropdownMenu: yn,
  DropdownMenuCheckboxItem: vn,
  DropdownMenuContent: xn,
  DropdownMenuItem: Cn,
  DropdownMenuLabel: Sn,
  DropdownMenuSeparator: wn,
  DropdownMenuTrigger: Nn,
  FormSections: kn,
  Input: Tn,
  KeptEditsNotice: $n,
  Label: En,
  LanguageTabs: Mn,
  LinkAttributes: _n,
  LinkSourcePicker: Dn,
  MediaPickerInput: Ln,
  PageHeader: An,
  Popover: In,
  PopoverAnchor: Fn,
  PopoverContent: Rn,
  PopoverTrigger: On,
  RichTextEditor: zn,
  Select: Hn,
  SelectContent: Vn,
  SelectItem: Bn,
  SelectTrigger: Un,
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
  TrashBanner: gc,
  TrashHint: hc,
  TrashTitle: fc,
  ViewingNotice: xc,
  cardSummary: Gt,
  moveItem: Pn,
  registerCommandSource: jn,
  toast: pc,
  useBreadcrumbs: Se,
  useEditLock: bc,
  useTablePreferences: yc,
  useUnsavedChanges: vc
}, Symbol.toStringTag, { value: "Module" })), ue = 3, Ne = () => window.Sunrice, w = Ft, O = we, X = {
  router: jt,
  Link: Ot,
  Head: Rt,
  usePage: Ht,
  useForm: zt
}, Cr = O.toast, Cc = Se;
function h(e, t) {
  const n = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof n == "string")
    return n;
  let r = e;
  for (const o of Object.keys(t ?? {}).sort((a, s) => s.length - a.length))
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
  const n = document.querySelector('meta[name="csrf-token"]')?.content, r = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...n ? { "X-CSRF-TOKEN": n } : {}, ...t.headers }
  });
  if (!r.ok)
    throw new Error(`${r.status} ${r.statusText}`);
  return await r.json();
}
function Sc(e) {
  const t = Ne();
  if (t.version !== ue)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ue}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [n, r] of Object.entries(e))
    t.registerPageLoader(n, r);
}
const wc = {
  "Commerce/Confirmations/Index": () => import("./Index-3X02rur6.js"),
  "Commerce/Customers/Show": () => import("./Show-D6_sHF0F.js"),
  "Commerce/Dashboard": () => import("./Dashboard-DAtOg-3E.js"),
  "Commerce/Inventory/Index": () => import("./Index-aw_roCgx.js"),
  "Commerce/Loyalty/Section": () => import("./Section-BRoOwp_Y.js"),
  "Commerce/Loyalty/Show": () => import("./Show-B8wq8iuZ.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-C-dqnrCr.js"),
  "Commerce/Marketing/Report": () => import("./Report-Bh7k7HK8.js"),
  "Commerce/Orders/Editor": () => import("./Editor-Cfx_FooR.js"),
  "Commerce/Orders/Show": () => import("./Show-DRyrATEO.js"),
  "Commerce/Products/Index": () => import("./Index-DedOE8uc.js"),
  "Commerce/Products/Import": () => import("./Import-Dp49legC.js"),
  "Commerce/Reports/Show": () => import("./Show-oSus4sAY.js"),
  "Commerce/Settings/Section": () => import("./Section-CQhd4eMt.js"),
  "Commerce/Settings/Emails": () => import("./Emails-CuW9UqWk.js"),
  "Commerce/Settings/Features": () => import("./Features-k1lLeFDu.js"),
  "Commerce/Settings/Payments": () => import("./Payments-DlS7FL-y.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-tfbQYrCW.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-C2Iah-Zy.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-ky50cZUA.js")
};
function Nc() {
  Sc(wc);
}
const J = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!J)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Te = J.Fragment, c = J.jsx, u = J.jsxs;
J.jsx;
const pe = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function $e(e, t) {
  const n = e.condition;
  if (!n) return !0;
  const r = "rules" in n ? n.rules : [n];
  if (r.length === 0) return !0;
  const o = r.map((a) => {
    const s = t?.[a.field], p = s != null && s !== "" && s !== !1 && !(Array.isArray(s) && s.length === 0), d = (Array.isArray(s) ? s : [s]).map(pe).includes(pe(a.value));
    return a.operator === "equals" ? d : a.operator === "not_equals" ? !d : a.operator === "filled" ? p : !p;
  });
  return "rules" in n && n.match === "any" ? o.includes(!0) : !o.includes(!1);
}
function le(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((n) => {
    if (typeof n != "object" || n === null) return { value: String(n), label: String(n) };
    const r = n, o = typeof r.hint == "string" && r.hint !== "" ? r.hint : void 0;
    return { value: String(r.value), label: String(r.label ?? r.value), ...o ? { hint: o } : {} };
  }) : [];
}
function Sr(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function kc(e, t) {
  const n = {};
  for (const [r, o] of Object.entries(e))
    r === t ? n[""] = o : r.startsWith(`${t}.`) && (n[r.slice(t.length + 1)] = o);
  return n;
}
function Tc(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", Ee = "__empty", oe = (e) => e === "" ? Ee : e;
function $c(e, t) {
  return e == null || e === "" && !t.some((n) => n.value === "") ? q : oe(String(e));
}
function ge(e, t) {
  return e === q ? null : e === Ee ? "" : t ? Number(e) : e;
}
const Ec = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function me(e, t, n = {}, r = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...n, ...t };
  return e.filter((a) => $e(a, o) && !Ec.has(a.type) && !a.config?.secret).flatMap((a) => {
    const s = t[a.handle];
    if (a.type === "group") return me(a.fields ?? [], s, o, r);
    if (a.type === "commerce_region") {
      const g = s && typeof s == "object" ? s.label : null;
      return typeof g == "string" && g !== "" ? [g] : [];
    }
    const p = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", d = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", l = a.type === "commerce_money" && typeof s == "number" ? r(s) : s;
    if (a.type === "commerce_money" || (p || d) && s !== null && s !== void 0 && s !== "")
      return [l == null || l === "" ? l : `${p}${String(l)}${d}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const g = le(a), N = (k) => g.find((b) => b.value === String(k))?.label ?? k;
      return [Array.isArray(s) ? s.map(N).join(", ") : s == null ? s : N(s)];
    }
    return [s];
  });
}
function Me(e) {
  var t, n, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (n = Me(e[t])) && (r && (r += " "), r += n);
  } else for (n in e) e[n] && (r && (r += " "), r += n);
  return r;
}
function Mc() {
  for (var e, t, n = 0, r = "", o = arguments.length; n < o; n++) (e = arguments[n]) && (t = Me(e)) && (r && (r += " "), r += t);
  return r;
}
function H(...e) {
  return Mc(e);
}
function z({ className: e, children: t }) {
  return /* @__PURE__ */ c(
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
const wr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ c("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ c("path", { d: "m21 21-4.3-4.3" })
] }), Nr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ c("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ c("path", { d: "M9 3v18M15 3v18" })
] }), kr = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), Tr = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), $r = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), Er = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), Mr = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "m15 18-6-6 6-6" }) }), _r = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "m9 18 6-6-6-6" }) }), _c = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "M18 6 6 18M6 6l12 12" }) }), Dr = (e) => /* @__PURE__ */ c(z, { ...e, children: /* @__PURE__ */ c("path", { d: "M20 6 9 17l-5-5" }) }), Lr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ c("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ c("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), Pr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ c("circle", { cx: "5", cy: "12", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "19", cy: "12", r: "1" })
] }), Ar = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ c("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "12", cy: "19", r: "1" })
] });
function Dc(e, t) {
  const n = e.trim();
  return t ? n.toUpperCase() : n;
}
function Lc(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((n) => String(n).trim()).filter((n) => n !== "");
}
function _e({ field: e, value: t, onChange: n, errors: r, id: o, describedBy: a }) {
  const { Button: s, Popover: p, PopoverAnchor: d, PopoverContent: l, PopoverTrigger: g, Command: N, CommandEmpty: k, CommandInput: b, CommandItem: f, CommandList: y } = O, E = e.config ?? {}, v = le(e), S = E.creatable !== !1, T = E.uppercase === !0, i = Lc(t), [x, M] = w.useState(!1), [_, I] = w.useState(""), j = (C) => v.find((R) => R.value === C), D = (C) => j(C)?.label ?? C, L = (C) => v.filter((R) => R.label.toLowerCase() === D(C).toLowerCase()).length > 1, P = Dc(_, T), F = P === "" || v.some((C) => C.value.toLowerCase() === P.toLowerCase() || C.label.toLowerCase() === P.toLowerCase()), B = (C) => n(i.includes(C) ? i.filter((R) => R !== C) : [...i, C]), W = () => {
    P !== "" && !i.includes(P) && n([...i, P]), I("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: x, onOpenChange: (C) => {
      M(C), C || I("");
    }, children: [
      /* @__PURE__ */ c(d, { asChild: !0, children: /* @__PURE__ */ u("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        r?.[""] && "cm:border-destructive"
      ), children: [
        i.map((C) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(C),
          L(C) && j(C)?.hint && /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: j(C)?.hint }),
          /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-label": h("Remove :name", { name: D(C) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => B(C),
              children: /* @__PURE__ */ c(_c, { className: "cm:size-3" })
            }
          )
        ] }, C)),
        /* @__PURE__ */ c(g, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": x,
            "aria-invalid": !!r?.[""],
            "aria-describedby": a,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: i.length === 0 ? String(E.placeholder ?? h("Choose…")) : h("Add…") }),
              /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ c(l, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(N, { children: [
        /* @__PURE__ */ c(b, { placeholder: typeof E.input_placeholder == "string" ? E.input_placeholder : h(S ? "Search or add…" : "Search…"), value: _, onValueChange: I }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ c(k, { children: S && v.length === 0 ? h("Type to add.") : h(S && P !== "" ? "Not in the list." : "Nothing found.") }),
          S && !F && !i.includes(P) && /* @__PURE__ */ c(f, { value: `__add ${P}`, keywords: [_], onSelect: W, children: /* @__PURE__ */ c("span", { className: "cm:truncate", children: h("Add “:value”", { value: P }) }) }),
          [...v, ...i.filter((C) => !v.some((R) => R.value === C)).map((C) => ({ value: C, label: C }))].map((C) => /* @__PURE__ */ u(f, { value: `${C.label} ${C.hint ?? ""} ${C.value}`, onSelect: () => {
            B(C.value), I("");
          }, children: [
            /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", i.includes(C.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ c("span", { className: "cm:truncate", children: C.label }),
            C.hint && /* @__PURE__ */ c("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: C.hint })
          ] }, C.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => n([]), children: h("Clear all") }) })
  ] });
}
const De = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let G = { weight: "g", dimension: "mm" };
function Pc(e) {
  G = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : G.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : G.dimension
  };
}
const Ir = () => G.weight, Fr = () => G.dimension;
function Rr(e, t) {
  return e === null ? "" : String(Number((e / De[t]).toFixed(6)));
}
function Or(e, t) {
  const n = e.trim().replace(",", ".");
  if (n === "") return null;
  const r = Number(n);
  return Number.isFinite(r) ? Math.max(0, Math.round(r * De[t])) : null;
}
function ae(e, t) {
  if (!e) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(e)) return e.slice(0, 16);
  const n = new Date(e);
  if (Number.isNaN(n.getTime())) return "";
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
    }).formatToParts(n).map((o) => [o.type, o.value]));
  } catch {
    return ae(e);
  }
  return `${r.year}-${r.month}-${r.day}T${r.hour === "24" ? "00" : r.hour}:${r.minute}`;
}
function he(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let V = {};
function Ac(e, t, n) {
  V = { timeZone: e || void 0, label: t || void 0, locale: n || void 0 };
}
function Le(e, t, n, r = V.timeZone, o = V.label) {
  if (!e) return "—";
  const a = new Date(e);
  if (Number.isNaN(a.getTime())) return "—";
  let s;
  try {
    s = new Intl.DateTimeFormat(V.locale, { ...t, timeZone: r }).format(a);
  } catch {
    s = new Intl.DateTimeFormat(V.locale, t).format(a);
  }
  return n && o ? `${s} ${o}` : s;
}
function jr(e, t, n) {
  return Le(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, V.timeZone, V.label);
}
function zr(e, t, n = { dateStyle: "medium" }) {
  return Le(e, n, !1, V.timeZone);
}
function Hr() {
  return V.timeZone;
}
function de() {
  const { props: e } = X.usePage(), t = e.commerce ?? {};
  return Ue(t.currency), Pc(t.units), Ac(t.timezone, t.timezone_label, ke()), t;
}
function Pe({ value: e, onChange: t, id: n }) {
  const { Input: r, Label: o } = O, { timezone: a, timezone_label: s } = de(), p = s ? ` (${s})` : "", d = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(o, { htmlFor: `${n}-start`, children: [
          h("Starts"),
          p
        ] }),
        /* @__PURE__ */ c(
          r,
          {
            id: `${n}-start`,
            type: "datetime-local",
            value: ae(d.start, a),
            onChange: (l) => t({ ...d, start: he(l.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(o, { htmlFor: `${n}-end`, children: [
          h("Ends"),
          p
        ] }),
        /* @__PURE__ */ c(
          r,
          {
            id: `${n}-end`,
            type: "datetime-local",
            value: ae(d.end, a),
            onChange: (l) => t({ ...d, end: he(l.target.value) })
          }
        )
      ] })
    ] }),
    a && /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: h("Store time: :zone, as the shop shows it.", { zone: s && s !== a ? `${s} (${a.replace(/_/g, " ")})` : a.replace(/_/g, " ") }) })
  ] });
}
function Ic({ field: e, id: t, value: n, errors: r, onChange: o }) {
  const { Button: a, MediaPickerInput: s, SortableList: p, SortableHandle: d } = O, l = Array.isArray(n) ? n : [], [g, N] = w.useState({}), [k, b] = w.useState(!1), f = l.filter((v) => !g[v]).join(","), y = typeof e.config?.max == "number" ? e.config.max : null;
  w.useEffect(() => {
    if (!f) return;
    const v = new AbortController(), S = new URLSearchParams();
    return f.split(",").forEach((T) => S.append("ids[]", T)), ne(`${Z("media/picker")}?${S}`, { signal: v.signal }).then(({ items: T }) => {
      v.signal.aborted || (N((i) => ({ ...i, ...Object.fromEntries(T.map((x) => [x.id, x])) })), b(!1));
    }).catch(() => {
      v.signal.aborted || b(!0);
    }), () => v.abort();
  }, [f]);
  const E = (v) => g[v]?.title || g[v]?.filename || h("Image #:id", { id: v });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    l.length > 0 && /* @__PURE__ */ c(p, { items: l, getId: String, getLabel: E, onReorder: o, className: "cm:grid cm:gap-2", children: (v, { handle: S }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ c(d, { ...S, label: h("Move :name", { name: E(v) }) }),
      g[v]?.thumbnail && /* @__PURE__ */ c("img", { src: g[v].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ c("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: E(v) }),
      l[0] === v && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Cover") }),
      /* @__PURE__ */ c(
        a,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": h("Remove :name", { name: E(v) }),
          onClick: () => o(l.filter((T) => T !== v)),
          children: h("Remove")
        }
      )
    ] }) }),
    (y === null || l.length < y) && /* @__PURE__ */ c(
      s,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: y === null ? null : y - l.length,
        types: ["image"],
        invalid: !!r?.[""],
        onChange: (v) => o(Array.from(/* @__PURE__ */ new Set([...l, ...v ?? []])))
      }
    ),
    k && /* @__PURE__ */ c("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: h("Image previews could not be loaded.") })
  ] });
}
function Ae({
  value: e,
  onChange: t,
  id: n,
  placeholder: r,
  allowNull: o = !0,
  invalid: a,
  symbol: s = !1,
  describedBy: p,
  label: d
}) {
  const { Input: l } = O, g = (S) => S == null ? "" : te(S).replace(/^[^\d-]+|[^\d]+$/g, ""), [N, k] = w.useState(g(e)), [b, f] = w.useState(!1);
  w.useEffect(() => {
    b || k(g(e));
  }, [e, b]);
  const y = We(), E = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, v = /* @__PURE__ */ c(
    l,
    {
      id: n,
      "aria-label": d,
      inputMode: "decimal",
      value: N,
      placeholder: r,
      "aria-invalid": a || void 0,
      "aria-describedby": p,
      className: s ? "cm:tabular-nums" : void 0,
      style: s ? E : void 0,
      onFocus: () => f(!0),
      onChange: (S) => {
        k(S.target.value);
        const T = S.target.value.trim() === "" ? o ? null : 0 : Ce(S.target.value);
        (T !== null || S.target.value.trim() === "") && t(T);
      },
      onBlur: () => {
        f(!1), k(g(e));
      }
    }
  );
  return s ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ c("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    v
  ] }) : v;
}
function Ie({ field: e, value: t, onChange: n, errors: r, id: o }) {
  return de(), /* @__PURE__ */ c(
    Ae,
    {
      id: o,
      value: t,
      onChange: n,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!r?.[""]
    }
  );
}
const Fc = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function Rc(e) {
  const t = typeof e == "string" ? Fc.exec(e) : null;
  if (!t) return null;
  const n = Number(t[1]), r = Number(t[2]);
  return Math.abs(n) <= 90 && Math.abs(r) <= 180 && !(n === 0 && r === 0) ? [n, r] : null;
}
function Oc(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let re = null;
function jc(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (re ??= new Promise((n, r) => {
    const o = document.createElement("script");
    o.src = e, o.async = !0, o.onload = () => t.CommerceMap ? n(t.CommerceMap) : r(new Error("map")), o.onerror = () => {
      re = null, r(new Error("map"));
    }, document.head.append(o);
  }), re);
}
function Fe({ field: e, value: t, onChange: n, errors: r, id: o }) {
  const { Button: a, Input: s } = O, p = (e.config ?? {}).map ?? {}, [d, l] = w.useState(!1), [g, N] = w.useState(!1), [k, b] = w.useState(!1), f = w.useRef(null), y = w.useRef(null), E = Rc(t);
  return w.useEffect(() => {
    if (!d || !f.current || !p.script) return;
    let v = !1;
    return N(!1), b(!1), jc(p.script).then((S) => S.create(f.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: E ?? [-2.5, 118],
      zoom: E ? 17 : 5,
      markerLabel: h("Store pin")
    })).then((S) => {
      if (v) {
        S.destroy();
        return;
      }
      y.current = S, b(!0);
    }).catch(() => {
      v || N(!0);
    }), () => {
      v = !0, y.current?.destroy(), y.current = null;
    };
  }, [d]), /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ c(
        s,
        {
          id: o,
          className: "cm:max-w-xs",
          value: t ?? "",
          placeholder: String(e.config?.placeholder ?? "-6.2297, 106.8166"),
          "aria-invalid": r?.[""] ? !0 : void 0,
          onChange: (v) => n(v.target.value === "" ? null : v.target.value)
        }
      ),
      p.script && /* @__PURE__ */ c(a, { type: "button", variant: "outline", size: "sm", "aria-expanded": d, onClick: () => l(!d), children: h(d ? "Close map" : "Pick on map") }),
      E && /* @__PURE__ */ c("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${E.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: h("Open in Google Maps") })
    ] }),
    d && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: h(g ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ c("div", { ref: f, role: "region", "aria-label": h("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ c(a, { type: "button", size: "sm", disabled: !k, onClick: () => {
          y.current && n(Oc(y.current.point())), l(!1);
        }, children: h("Use this pin") }),
        /* @__PURE__ */ c(a, { type: "button", variant: "ghost", size: "sm", onClick: () => l(!1), children: h("Cancel") })
      ] })
    ] })
  ] });
}
const fe = [
  { key: "province_code", label: h("Province") },
  { key: "city_code", label: h("City / regency") },
  { key: "district_code", label: h("District") },
  { key: "village_code", label: h("Village") }
], zc = { province: 1, city: 2, district: 3, village: 4 }, Y = /* @__PURE__ */ new Map();
function Hc(e, t) {
  const n = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return Y.has(n) || Y.set(n, ne(n).then((r) => r.data).catch(() => (Y.delete(n), []))), Y.get(n);
}
function Re({ field: e, value: t, onChange: n, id: r }) {
  const { Label: o, Select: a, SelectTrigger: s, SelectValue: p, SelectContent: d, SelectItem: l } = O, g = e.config ?? {}, N = String(g.api ?? ""), k = zc[g.depth ?? "district"] ?? 3, b = g.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = fe.slice(0, k), [E, v] = w.useState({}), S = [null, f.province_code, f.city_code, f.district_code];
  w.useEffect(() => {
    f.country !== "ID" || !N || y.forEach((i, x) => {
      const M = S[x];
      x > 0 && !M || Hc(N, M).then((_) => v((I) => ({ ...I, [i.key]: _ })));
    });
  }, [N, f.country, f.province_code, f.city_code, f.district_code]);
  const T = (i, x) => {
    const M = { ...f };
    M[y[i].key] = x || null, fe.slice(i + 1).forEach((I) => {
      M[I.key] = null;
    });
    const _ = y.slice(0, i + 1).map((I) => (E[I.key] ?? []).find((j) => j.code === M[I.key])?.name).filter((I) => !!I);
    M.label = _.length > 0 ? _.reverse().join(", ") : null, n(M);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ c(o, { htmlFor: `${r}-country`, children: h("Country") }),
      /* @__PURE__ */ u(
        a,
        {
          value: f.country,
          onValueChange: (i) => n({ country: i, province_code: null, city_code: null, district_code: null, village_code: null, label: i === "ID" ? null : b.find((x) => x.value === i)?.label ?? i }),
          children: [
            /* @__PURE__ */ c(s, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ c(p, {}) }),
            /* @__PURE__ */ c(d, { children: b.map((i) => /* @__PURE__ */ c(l, { value: i.value, children: i.label }, i.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && y.map((i, x) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ c(o, { htmlFor: `${r}-${i.key}`, children: i.label }),
      /* @__PURE__ */ u(
        a,
        {
          value: f[i.key] ?? q,
          disabled: x > 0 && !S[x],
          onValueChange: (M) => T(x, M === q ? "" : M),
          children: [
            /* @__PURE__ */ c(s, { id: `${r}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ c(p, { placeholder: h("Choose…") }) }),
            /* @__PURE__ */ u(d, { children: [
              /* @__PURE__ */ c(l, { value: q, children: h("Choose…") }),
              (E[i.key] ?? []).map((M) => /* @__PURE__ */ c(l, { value: M.code, children: M.name }, M.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function Oe({ field: e, value: t, onChange: n, id: r }) {
  const { Input: o, Badge: a } = O, s = e.config ?? {}, p = s.single === !0, d = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", l = Array.isArray(t) ? t : [], [g, N] = w.useState(""), [k, b] = w.useState([]), [f, y] = w.useState(!1), [E, v] = w.useState(null);
  w.useEffect(() => {
    if (!f) return;
    const i = new URLSearchParams({ q: g });
    (s.types ?? []).forEach((M) => i.append("types[]", M)), (s.taxonomies ?? []).forEach((M) => i.append("taxonomies[]", M));
    const x = setTimeout(() => ne(`${s.api}?${i}`).then((M) => {
      b(M.data), v(g);
    }).catch(() => {
      b([]), v(g);
    }), 200);
    return () => clearTimeout(x);
  }, [g, f]);
  const S = (i) => l.some((x) => x.type === i.type && x.id === i.id), T = { product: h("Product"), variant: h("Variant"), term: h("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    l.length > 0 && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: l.map((i) => /* @__PURE__ */ u(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        T[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ c("button", { type: "button", "aria-label": h("Remove :name", { name: i.label }), onClick: () => n(l.filter((x) => !(x.type === i.type && x.id === i.id))), children: "×" })
    ] }, `${i.type}:${i.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ c(
        o,
        {
          id: r,
          value: g,
          placeholder: d ? h("Search products…") : s.types && s.types.every((i) => i !== "term") ? h("Search products, variants or SKUs…") : h("Search products, SKUs, categories, brands…"),
          onFocus: () => y(!0),
          onClick: () => y(!0),
          onKeyDown: (i) => {
            i.key === "Escape" && f && (i.preventDefault(), y(!1));
          },
          onBlur: () => setTimeout(() => y(!1), 150),
          onChange: (i) => {
            N(i.target.value), y(!0);
          }
        }
      ),
      f && k.length === 0 && g.trim() !== "" && E === g && /* @__PURE__ */ c("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: h("No matches for “:query”.", { query: g.trim() }) }),
      f && k.length > 0 && /* @__PURE__ */ c("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: k.map((i) => /* @__PURE__ */ c("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: S(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (x) => x.preventDefault(),
          onClick: () => {
            const x = { type: i.type, id: i.id, label: i.label };
            n(p ? [x] : [...l, x]), N(""), y(!1);
          },
          children: [
            /* @__PURE__ */ u("span", { children: [
              i.label,
              i.hint && /* @__PURE__ */ c("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: i.hint })
            ] }),
            /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: i.group })
          ]
        }
      ) }, `${i.type}:${i.id}`)) })
    ] })
  ] });
}
const Vc = w.lazy(() => import("./ProductEditor-DG9tz-P7.js")), Bc = (e) => w.createElement(w.Suspense, { fallback: null }, w.createElement(Vc, e)), Uc = {
  commerce_money: Ie,
  commerce_datetime_range: Pe,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: Oe,
  commerce_product: Bc,
  commerce_gallery: Ic,
  commerce_choices: _e
};
function Wc() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Uc).forEach(([t, n]) => e.registerFieldInput(t, n)));
}
function qc(e) {
  return `commerce.cards.${e}`;
}
function Zc(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function Kc(e, t, n) {
  const r = new Set(e);
  return n ? r.add(t) : r.delete(t), [...r].sort().slice(0, 50);
}
function Gc(e) {
  return e.length > 0 ? e : null;
}
const je = w.createContext(null);
function Qc({ page: e, initial: t, children: n }) {
  const [r, o] = w.useState(() => Zc(t)), a = w.useRef(r), s = Z(`preferences/${qc(e)}`), p = w.useMemo(() => ({
    isOpen: (d) => !r.includes(d),
    toggle: (d) => {
      const l = Kc(a.current, d, !a.current.includes(d));
      a.current = l, o(l), ne(s, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: Gc(l) }) }).catch(() => {
      });
    }
  }), [r, s]);
  return /* @__PURE__ */ c(je.Provider, { value: p, children: n });
}
function Xc(e) {
  return e.split(" · ").flatMap((t, n) => n === 0 ? [t] : [/* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, n), t]);
}
function Jc({ id: e, title: t, summary: n, actions: r, collapsible: o = !1, className: a, contentClassName: s, children: p }) {
  const { Card: d, CardHeader: l, CardTitle: g, CardContent: N } = O, k = w.useContext(je), [b, f] = w.useState(!0), y = !o || (k ? k.isOpen(e) : b), E = () => k ? k.toggle(e) : f((S) => !S), v = `card-${e}`;
  return /* @__PURE__ */ u(d, { className: a, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(l, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ c(g, { className: "cm:min-w-0 cm:flex-1", children: o ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": y,
          "aria-controls": v,
          onClick: E,
          title: h(y ? "Collapse" : "Expand"),
          className: "cm:group cm:-mx-1.5 cm:-my-1.5 cm:flex cm:w-[calc(100%+0.75rem)] cm:min-w-0 cm:cursor-pointer cm:items-center cm:gap-2 cm:rounded-md cm:px-1.5 cm:py-1.5 cm:text-left cm:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
          children: [
            /* @__PURE__ */ c(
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
                children: /* @__PURE__ */ c("path", { d: "m6 9 6 6 6-6" })
              }
            ),
            /* @__PURE__ */ c("span", { className: "cm:shrink-0", children: t }),
            !y && n ? /* @__PURE__ */ u(Te, { children: [
              /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:font-normal cm:text-muted-foreground", children: "·" }),
              /* @__PURE__ */ c("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground", children: typeof n == "string" ? Xc(n) : n })
            ] }) : null
          ]
        }
      ) : t }),
      r ? /* @__PURE__ */ c("div", { className: "cm:flex cm:shrink-0 cm:items-center cm:gap-1", children: r }) : null
    ] }),
    /* @__PURE__ */ c(
      "div",
      {
        id: v,
        "data-state": y ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: y ? "1fr" : "0fr", opacity: y ? 1 : 0 },
        children: /* @__PURE__ */ c("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !y, "aria-hidden": !y || void 0, children: /* @__PURE__ */ c(N, { className: `cm:pt-5 ${s ?? ""}`, children: p }) })
      }
    )
  ] });
}
const Yc = w.lazy(() => import("./ChartImpl-KDtPjueG.js"));
function er(e) {
  const t = /* @__PURE__ */ c("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ c(w.Suspense, { fallback: t, children: /* @__PURE__ */ c(Yc, { ...e }) });
}
function tr({ title: e, description: t, action: n }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ c("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ c("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    n && /* @__PURE__ */ c("div", { className: "cm:mt-2", children: n })
  ] });
}
const nr = (e) => `min(1.5rem, ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function Vr({ className: e }) {
  const { Card: t, CardContent: n } = O;
  return /* @__PURE__ */ c(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(n, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ c("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ c("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ c("span", { className: "cm:h-4" })
  ] }) });
}
function cr({ kpi: e, className: t, compact: n = !1 }) {
  const { Card: r, CardContent: o } = O, { Link: a } = X, s = e.change ?? null, p = /* @__PURE__ */ u(o, { className: H("cm:grid cm:gap-1", n ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ c("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ c("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ c("span", { className: H("cm:block cm:font-semibold cm:tabular-nums cm:break-words", n ? "cm:text-lg cm:sm:text-2xl" : "cm:text-2xl"), style: n ? void 0 : { fontSize: nr(e.value) }, children: e.value }) }),
    s !== null && /* @__PURE__ */ u(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", s > 0 ? "cm:text-emerald-600" : s < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: h("Compared with the previous period"),
        children: [
          /* @__PURE__ */ c("span", { "aria-hidden": !0, children: s > 0 ? "▲" : s < 0 ? "▼" : "•" }),
          " ",
          Math.abs(s).toLocaleString(ke(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ u("span", { className: "cm:sr-only", children: [
            " ",
            s > 0 ? h("up from the previous period") : s < 0 ? h("down from the previous period") : h("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ c(r, { className: H(n && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ c(a, { href: Z(e.href), className: "cm:block", children: p }) : p });
}
function ze({ title: e, description: t, actions: n, primary: r, menu: o, back: a, children: s }) {
  const { Head: p } = X, { PageHeader: d } = O;
  return /* @__PURE__ */ u(Te, { children: [
    /* @__PURE__ */ c(p, { title: e }),
    /* @__PURE__ */ c(d, { title: e, description: t, actions: n, primary: r, menu: o?.length ? o : void 0, back: a, children: s })
  ] });
}
function rr(e, t, n, r) {
  const o = e.slice(0, n), a = e.slice(r), s = o !== "" && !/\s$/.test(o) ? " " : "", p = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", d = `${s}${t}${p}`;
  return { text: o + d + a, caret: o.length + d.length };
}
function sr({ id: e, value: t, onChange: n, tokens: r, multiline: o, invalid: a, describedBy: s, maxLength: p }) {
  const { Input: d, Textarea: l } = O, g = w.useRef(null), N = (b) => {
    const f = g.current, y = f?.selectionStart ?? t.length, E = f?.selectionEnd ?? t.length, v = rr(t, b, y, E);
    n(v.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange(v.caret, v.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ c(
      o ? l : d,
      {
        ref: g,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: p,
        "aria-invalid": a,
        "aria-describedby": s,
        onChange: (b) => n(b.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": h("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Insert:") }),
      r.map((b) => {
        const f = t.includes(b.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: b.value,
            "aria-pressed": f,
            onMouseDown: (y) => y.preventDefault(),
            onClick: () => N(b.value),
            className: H(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              f ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              f && /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "M20 6 9 17l-5-5" }) }),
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
  commerce_money: Ie,
  commerce_datetime_range: Pe,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: Oe,
  commerce_choices: _e
}, be = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ce({ fields: e, values: t, onChange: n, errors: r = {}, pathPrefix: o = "values", section: a, scope: s = {} }) {
  const p = e, d = r, l = { ...s, ...t ?? {} };
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((g) => $e(g, l)).map((g) => /* @__PURE__ */ c("div", { className: H(
    "cm:min-w-0",
    be[g.width ?? 100] ?? be[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    g.type === "toggle" && (g.width ?? 100) < 100 && !g.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ c(
    ar,
    {
      field: g,
      value: t?.[g.handle],
      path: `${o}.${g.handle}`,
      errors: d,
      hideLabel: !!a && g.label === a,
      scope: l,
      onChange: (N) => n({ ...t, [g.handle]: N })
    }
  ) }, g.handle)) });
}
function ar({ field: e, value: t, onChange: n, path: r, errors: o, hideLabel: a = !1, scope: s = {} }) {
  const { Label: p } = K, d = r.replace(/[^A-Za-z0-9_-]+/g, "-"), l = o[r], g = e.instructions ? `${d}-help` : void 0, N = [g, l ? `${d}-error` : void 0].filter(Boolean).join(" ") || void 0, k = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": a ? void 0 : `${d}-label`, "aria-label": a ? k : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
      !a && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ c("h3", { id: `${d}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: k }),
          /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        g && /* @__PURE__ */ c("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ c(ye, { field: e, value: t, onChange: n, id: d, path: r, errors: o, describedBy: N, label: k, scope: s }),
      a && g && /* @__PURE__ */ c("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      l && /* @__PURE__ */ c("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: l })
    ] });
  if (b) {
    const { Switch: y } = K;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ c(y, { id: d, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": N, "aria-invalid": l !== void 0, onCheckedChange: (E) => n(E) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ c(p, { htmlFor: d, id: `${d}-label`, className: "cm:leading-5", children: k }),
        g && /* @__PURE__ */ c("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        l && /* @__PURE__ */ c("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: l })
      ] })
    ] });
  }
  const f = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || f ? void 0 : d, id: `${d}-label`, className: a ? "cm:sr-only" : void 0, children: [
      k,
      e.required && /* @__PURE__ */ c("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ c(ye, { field: e, value: t, onChange: n, id: d, path: r, errors: o, describedBy: N, label: k, scope: s }),
    g && /* @__PURE__ */ c("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    l && /* @__PURE__ */ c("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: l })
  ] });
}
function ye({ field: e, value: t, onChange: n, id: r, path: o, errors: a, describedBy: s, label: p, scope: d = {} }) {
  const { Input: l, Textarea: g, Switch: N, MediaPickerInput: k, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: E, SelectValue: v, SelectContent: S, SelectItem: T } = K, i = a[o] !== void 0, x = e.config ?? {}, M = or[e.type];
  if (M)
    return /* @__PURE__ */ c(M, { field: e, value: t, onChange: n, errors: kc(a, o), id: r, describedBy: s });
  if (Array.isArray(x.tokens) && x.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ c(
      sr,
      {
        id: r,
        value: typeof t == "string" ? t : "",
        onChange: n,
        tokens: x.tokens,
        multiline: e.type === "textarea",
        invalid: i,
        describedBy: s,
        maxLength: typeof x.max == "number" ? x.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ c(
        g,
        {
          id: r,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": i,
          "aria-describedby": s,
          onChange: (_) => n(_.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ c(
        l,
        {
          id: r,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": i,
          "aria-describedby": s,
          min: x.min,
          max: x.max,
          step: x.step ?? "any",
          onChange: (_) => n(Tc(_.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ c(
        l,
        {
          id: r,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": i,
          "aria-describedby": s,
          onChange: (_) => n(_.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ c(N, { id: r, checked: t === !0, "aria-describedby": s, onCheckedChange: (_) => n(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = le(e), I = e.type !== "select";
      if (x.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), P = (F, B) => {
          const W = B ? [...L, F] : L.filter((C) => C !== F);
          n(I ? W.map(Number) : W);
        };
        return /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((F) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ c(f, { checked: L.includes(F.value), onCheckedChange: (B) => P(F.value, B === !0) }),
          F.label,
          F.hint && /* @__PURE__ */ c("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: F.hint })
        ] }, F.value)) });
      }
      const j = Array.isArray(t) ? t[0] : t;
      if (x.display === "radio")
        return /* @__PURE__ */ c("div", { role: "radiogroup", "aria-labelledby": `${r}-label`, "aria-describedby": s, "aria-invalid": i, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: _.map((L) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ c(
            "input",
            {
              type: "radio",
              name: r,
              value: L.value,
              checked: String(j ?? "") === L.value,
              onChange: () => n(ge(oe(L.value), I)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ c("span", { className: "cm:font-medium cm:leading-5", children: L.label }),
            L.hint && /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: L.hint })
          ] })
        ] }, L.value)) });
      const D = $c(j, _);
      return /* @__PURE__ */ u(y, { value: D, onValueChange: (L) => n(ge(L, I)), children: [
        /* @__PURE__ */ c(E, { id: r, className: "cm:w-full", "aria-invalid": i, "aria-describedby": s, children: /* @__PURE__ */ c(v, { placeholder: "—" }) }),
        /* @__PURE__ */ u(S, { children: [
          (!e.required || D === q) && /* @__PURE__ */ c(T, { value: q, children: "—" }),
          _.map((L) => /* @__PURE__ */ u(T, { value: oe(L.value), children: [
            L.label,
            L.hint && /* @__PURE__ */ c("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: L.hint })
          ] }, L.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ c(
        k,
        {
          id: r,
          value: t ?? null,
          multiple: x.multiple === !0,
          max: x.max,
          invalid: i,
          types: Array.isArray(x.types) ? x.types : x.image_only ? ["image"] : void 0,
          onChange: (_) => n(_)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ c(
        b,
        {
          id: r,
          value: typeof t == "string" ? t : "",
          invalid: i,
          labelledBy: `${r}-label`,
          onChange: (_) => n(_ ?? "")
        }
      );
    case "group":
      return x.per_language === !0 ? /* @__PURE__ */ c(lr, { field: e, value: t, onChange: n, path: o, errors: a }) : /* @__PURE__ */ c(ce, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: o, scope: d, onChange: (_) => n(_) });
    case "repeater":
      return /* @__PURE__ */ c(ir, { field: e, value: t, onChange: n, path: o, errors: a, label: p, scope: d });
    default:
      return /* @__PURE__ */ c(
        l,
        {
          id: r,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": i,
          "aria-describedby": s,
          maxLength: void 0,
          placeholder: x.placeholder,
          onChange: (_) => n(_.target.value)
        }
      );
  }
}
const He = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !He(t)));
function ir({ field: e, value: t, onChange: n, path: r, errors: o, label: a, scope: s = {} }) {
  const { Button: p } = K, d = Array.isArray(t) ? t : [], l = se([]), g = se(0);
  for (; l.current.length < d.length; ) l.current.push(g.current++);
  l.current.length = d.length;
  const [N, k] = ie(() => /* @__PURE__ */ new Set()), b = (T, i) => {
    l.current = i, n(T);
  }, f = () => Object.fromEntries((e.fields ?? []).map((T) => [T.handle, T.config?.default !== void 0 ? T.config.default : T.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, E = (T) => /^[aeiou]/i.test(T) ? "an" : "a", v = typeof e.config?.max == "number" ? e.config.max : null, S = (T, i) => T.map((x, M) => M === i - 1 ? T[i] : M === i ? T[i - 1] : x);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.map((T, i) => {
      const x = l.current[i], M = `${r}.${i}`, _ = Object.keys(o).some((C) => C === M || C.startsWith(`${M}.`)), I = e.config?.summary_targets, j = typeof I == "string" ? T[I] : null, D = Array.isArray(j) ? j.flatMap((C) => typeof C?.label == "string" && C.label ? [C.label] : []) : [], P = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? K.cardSummary(me(e.fields ?? [], T, s, te)), F = _ || N.has(x) || P === "", B = () => k((C) => {
        const R = new Set(C);
        return F ? R.delete(x) : R.add(x), R;
      }), W = `${M.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: H("cm:rounded-lg cm:border cm:bg-card", _ && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": F,
              "aria-controls": W,
              onClick: B,
              disabled: _ || P === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !F && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  i + 1,
                  "."
                ] }),
                /* @__PURE__ */ c("span", { className: "cm:truncate cm:font-medium", children: P || (He(T) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${i + 1}` : h("New :item", { item: y ?? a.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ c(
            p,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: i === 0,
              "aria-label": h("Move :number up", { number: i + 1 }),
              onClick: () => b(S(d, i), S(l.current, i)),
              children: h("Move up")
            }
          ),
          /* @__PURE__ */ c(
            p,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": h("Remove :number", { number: i + 1 }),
              onClick: () => b(d.filter((C, R) => R !== i), l.current.filter((C, R) => R !== i)),
              children: h("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ c("div", { id: W, hidden: !F, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ c(
          ce,
          {
            fields: e.fields ?? [],
            values: T,
            errors: o,
            pathPrefix: M,
            scope: s,
            onChange: (C) => b(d.map((R, Be) => Be === i ? C : R), l.current)
          }
        ) })
      ] }, x);
    }),
    /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(
      p,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: v !== null && d.length >= v,
        onClick: () => {
          const T = g.current++;
          k((i) => new Set(i).add(T)), b([...d, f()], [...l.current, T]);
        },
        children: y ? h(E(y) === "an" ? h("Add an :item") : h("Add a :item"), { item: y }) : h("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function lr({ field: e, value: t, onChange: n, path: r, errors: o }) {
  const { LanguageTabs: a } = K, s = t ?? {}, p = e.fields ?? [], d = String(e.config?.main ?? p[0]?.handle ?? ""), l = (b) => Object.keys(o).some((f) => f === `${r}.${b}` || f.startsWith(`${r}.${b}.`)), [g, N] = ie(() => p.find((b) => l(b.handle))?.handle ?? d), k = (b) => s[b] === null || s[b] === void 0 || s[b] === "";
  return /* @__PURE__ */ c(
    a,
    {
      value: g,
      onValueChange: N,
      label: e.label,
      languages: p.map((b) => ({
        code: b.handle,
        name: b.label,
        main: b.handle === d,
        missing: b.handle !== d && k(b.handle),
        status: l(b.handle) ? { tone: "warning", label: h("Has an error") } : void 0
      })),
      children: (b) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ c(
          ce,
          {
            fields: p.filter((f) => f.handle === b),
            values: s,
            errors: o,
            pathPrefix: r,
            section: p.find((f) => f.handle === b)?.label ?? null,
            onChange: (f) => n(f)
          }
        )
      )
    }
  );
}
function mr(e, t = {}) {
  if (typeof e != "string")
    return { ...t, ...e, title: e.title || t.title || "" };
  const n = e.trim(), r = /^([^?]+\?)\s+(\S[\s\S]*)$/.exec(n);
  return r ? { ...t, title: r[1], description: r[2] } : n.endsWith("?") || !t.title ? { ...t, title: n, description: t.description ?? null } : { ...t, title: t.title, description: n };
}
function dr(e) {
  let t = null;
  return {
    ask(n) {
      const r = t;
      return t = null, r?.(!1), new Promise((o) => {
        t = o, e(n);
      });
    },
    settle(n) {
      const r = t;
      t = null, e(null), r?.(n);
    },
    get pending() {
      return t !== null;
    }
  };
}
function ur() {
  const e = document.activeElement instanceof HTMLElement ? document.activeElement : null, n = e?.closest('[role="menu"]')?.getAttribute("aria-labelledby");
  return n ? document.getElementById(n) ?? e : e;
}
function pr() {
  const { Button: e, Dialog: t, DialogContent: n, DialogDescription: r, DialogFooter: o, DialogHeader: a, DialogTitle: s } = O, [p, d] = w.useState(!1), [l, g] = w.useState(null), N = w.useRef(null), k = w.useRef(null), b = w.useRef(null), f = w.useMemo(() => dr((S) => {
    d(S !== null), S && g(S);
  }), []);
  w.useEffect(() => () => f.settle(!1), [f]);
  const y = w.useCallback((S, T = {}) => (N.current = ur(), f.ask(mr(S, { title: h("Are you sure?"), ...T }))), [f]), E = l?.description ? void 0 : { "aria-describedby": void 0 }, v = /* @__PURE__ */ c(t, { open: p, onOpenChange: (S) => {
    S || f.settle(!1);
  }, children: /* @__PURE__ */ u(
    n,
    {
      role: "alertdialog",
      showCloseButton: !1,
      "data-commerce-confirm": "",
      ...E,
      onInteractOutside: (S) => S.preventDefault(),
      onOpenAutoFocus: (S) => {
        S.preventDefault(), (l?.destructive ? k : b).current?.focus();
      },
      onCloseAutoFocus: (S) => {
        S.preventDefault(), N.current?.isConnected && N.current.focus();
      },
      children: [
        /* @__PURE__ */ u(a, { className: "cm:gap-1.5", children: [
          /* @__PURE__ */ c(s, { className: "cm:leading-snug", children: l?.title }),
          l?.description && /* @__PURE__ */ c(r, { children: l.description })
        ] }),
        /* @__PURE__ */ u(o, { children: [
          /* @__PURE__ */ c(e, { ref: k, type: "button", variant: "outline", onClick: () => f.settle(!1), children: l?.cancelLabel || h("Cancel") }),
          /* @__PURE__ */ c(e, { ref: b, type: "button", variant: l?.destructive ? "destructive" : "default", onClick: () => f.settle(!0), children: l?.confirmLabel || h("Continue") })
        ] })
      ]
    }
  ) });
  return [y, v];
}
function gr(e, t, n, r) {
  const o = w.useRef(n ?? null), [a, s] = w.useState(0), [p, d] = w.useState(0), l = e.errors.version, g = () => {
    o.current = n ?? null, e.setData(t), e.setDefaults(t), e.clearErrors(), s((N) => N + 1);
  };
  return w.useEffect(() => {
    n && o.current && n !== o.current && !e.isDirty && !e.processing && !l && g();
  }, [n, e.isDirty, e.processing]), {
    round: a,
    version: () => o.current,
    saved: (N) => {
      o.current = r(N.props) ?? null;
    },
    refused: (N) => {
      N.version && d((k) => k + 1);
    },
    notice: (N) => l ? /* @__PURE__ */ c(
      hr,
      {
        message: l,
        processing: e.processing,
        onLoadTheirs: g,
        onSaveMine: () => {
          o.current = n ?? null, N();
        }
      },
      p
    ) : null
  };
}
function hr({ message: e, processing: t, onSaveMine: n, onLoadTheirs: r }) {
  const { Button: o } = O, [a, s] = pr(), p = w.useRef(null);
  return w.useEffect(() => {
    p.current?.scrollIntoView({ block: "center" });
  }, []), /* @__PURE__ */ u("div", { ref: p, role: "alert", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-lg cm:border cm:border-destructive cm:p-3 cm:text-sm cm:text-destructive", children: [
    /* @__PURE__ */ c("span", { children: e }),
    /* @__PURE__ */ u("span", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
      /* @__PURE__ */ c(o, { type: "button", variant: "outline", size: "sm", className: "cm:text-foreground", onClick: r, children: h("Load theirs") }),
      /* @__PURE__ */ c(o, { type: "button", variant: "destructive", size: "sm", disabled: t, onClick: async () => {
        await a({ title: h("Save your version over theirs?"), description: h("Their changes are replaced."), confirmLabel: h("Save mine anyway"), destructive: !0 }) && n();
      }, children: h("Save mine anyway") })
    ] }),
    s
  ] });
}
function fr({ form: e, id: t, storageKey: n, footer: r, onProcessing: o }) {
  const { Button: a, Card: s, CardContent: p, CollapsibleCard: d, CollapsibleCardGroup: l, useUnsavedChanges: g } = O, N = O.cardSummary, k = X.useForm({ values: e.values }), { data: b, setData: f, errors: y, processing: E, isDirty: v, ...S } = k, T = gr(k, { values: e.values }, e.version, (D) => D.form?.version), i = w.useRef(!1), x = () => {
    i.current || (i.current = !0, S.transform((D) => ({ ...D, version: T.version() })), S[e.method](e.action, { preserveScroll: !0, onSuccess: T.saved, onError: T.refused, onFinish: () => {
      i.current = !1;
    } }));
  };
  w.useEffect(() => o?.(E), [E, o]), g(v, x);
  const M = e.fields, _ = e.sections?.length ? e.sections : [{ title: null, description: null, fields: M.map((D) => D.handle) }], I = Object.keys(y), j = (D, L = null) => /* @__PURE__ */ c(
    ce,
    {
      fields: M.filter((P) => D.includes(P.handle)),
      values: b.values,
      errors: y,
      pathPrefix: "values",
      section: L,
      onChange: (P) => f("values", P)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (D) => {
    D.preventDefault(), x();
  }, children: [
    T.notice(x),
    y.section && /* @__PURE__ */ c("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ c(l, { className: "cm:gap-6", children: _.map((D, L) => D.title === null ? /* @__PURE__ */ c(s, { children: /* @__PURE__ */ c(p, { children: j(D.fields) }) }, `untitled-${L}`) : /* @__PURE__ */ c(
      d,
      {
        title: D.title,
        description: D.description ?? void 0,
        summary: N(me(M.filter((P) => D.fields.includes(P.handle)), b.values)) || void 0,
        storageKey: n ? `${n}:${D.title}` : void 0,
        hasErrors: D.fields.some((P) => I.some((F) => F === `values.${P}` || F.startsWith(`values.${P}.`))),
        children: j(D.fields, D.title)
      },
      D.title
    )) }, T.round),
    (t === void 0 || r) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ c(a, { type: "submit", disabled: E, children: e.submitLabel }),
      r
    ] })
  ] });
}
function Ve({ items: e, current: t, label: n = h("Sections") }) {
  const { Link: r } = X;
  return /* @__PURE__ */ c("nav", { "aria-label": n, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((o) => /* @__PURE__ */ c(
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
function br({ sections: e, current: t, title: n, description: r, primary: o, parent: a, children: s }) {
  de();
  const p = a ? { label: a.label, href: Z(a.href) } : void 0;
  return Cc([{ label: h("Shop") }, { label: h("Store settings"), href: Z("commerce/settings") }, ...p ? [p] : [], { label: n }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ c(Ve, { items: e, current: t, label: h("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ c(ze, { title: n, description: r, primary: o, back: p }),
      s
    ] })
  ] });
}
const ve = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  danger: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function yr({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ c("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", ve[e] ?? ve.neutral), children: t });
}
function vr() {
  Object.assign(ee.components, { AdminCard: Jc, CardFolds: Qc, Chart: er, EmptyState: tr, KpiCard: cr, MoneyInput: Ae, PageHeader: ze, SchemaFormView: fr, SectionNav: Ve, SettingsLayout: br, StatusBadge: yr });
}
Ze();
vr();
Wc();
Nc();
export {
  Pr as $,
  Jc as A,
  he as B,
  Qc as C,
  Re as D,
  tr as E,
  Te as F,
  br as G,
  Ar as H,
  Lr as I,
  ie as J,
  cr as K,
  se as L,
  Ae as M,
  Nt as N,
  wr as O,
  ze as P,
  kr as Q,
  w as R,
  yr as S,
  Oe as T,
  we as U,
  Nr as V,
  Tr as W,
  _c as X,
  $r as Y,
  Er as Z,
  Xe as _,
  Z as a,
  Mr as a0,
  _r as a1,
  yc as a2,
  Rr as a3,
  Or as a4,
  Sr as a5,
  Ir as a6,
  Fr as a7,
  pt as a8,
  ut as a9,
  Mc as aa,
  mt as ab,
  Ct as ac,
  lt as ad,
  it as ae,
  Ft as af,
  _t as ag,
  xt as ah,
  $t as ai,
  Mt as aj,
  ht as ak,
  Ge as al,
  Qe as am,
  Ye as an,
  c as b,
  O as c,
  de as d,
  gr as e,
  pr as f,
  zr as g,
  jr as h,
  X as i,
  u as j,
  Cr as k,
  ee as l,
  Vr as m,
  er as n,
  te as o,
  ke as p,
  xr as q,
  ur as r,
  Hr as s,
  h as t,
  Cc as u,
  ne as v,
  fr as w,
  H as x,
  Dr as y,
  ce as z
};
