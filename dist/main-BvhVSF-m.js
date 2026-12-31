const Ne = { symbol: "Rp", position: "left", space: !0, thousands: ".", decimal: ",", decimals: 0 };
let Y = Ne;
function Qe(e) {
  Y = { ...Ne, ...e ?? {} };
}
function Xe() {
  return Y;
}
const ke = " ";
function re(e, t = Y) {
  const n = e < 0, c = Math.abs(Math.round(e)), s = 10 ** t.decimals, a = Math.floor(c / s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % s).padStart(t.decimals, "0") : "", p = a + o, m = t.space ? ke : "", d = t.position === "left" ? `${t.symbol}${m}${p}` : `${p}${m}${t.symbol}`;
  return n ? `-${d}` : d;
}
const Ye = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function Ac(e, t = Y) {
  const n = Math.abs(e) / 10 ** t.decimals;
  if (n < 1e3)
    return re(e, t);
  const c = Ye.format(n), s = t.space ? ke : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${s}${c}` : `${c}${s}${t.symbol}`);
}
function Te(e, t = Y) {
  let n = e.replace(t.symbol, "").replace(/\s/g, "");
  const c = n.startsWith("-");
  n = n.replace(/^-/, "").split(t.thousands).join("");
  const [s, a = ""] = n.split(t.decimal);
  if (!/^\d*$/.test(s) || !/^\d*$/.test(a) || s + a === "")
    return null;
  const o = Number(s || "0") * 10 ** t.decimals + Number(a.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return c ? -o : o;
}
const W = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, ne = {
  version: 1,
  registerOrderPanel: (e, t) => {
    W.orderPanels[e] = t;
  },
  registerDashboardWidget: (e, t) => {
    W.dashboardWidgets[e] = t;
  },
  registerSettingsSection: (e, t) => {
    W.settingsSections[e] = t;
  },
  registerProductTab: (e, t) => {
    W.productTabs[e] = t;
  },
  orderPanels: () => W.orderPanels,
  dashboardWidgets: () => W.dashboardWidgets,
  settingsSections: () => W.settingsSections,
  productTabs: () => W.productTabs,
  formatMoney: re,
  parseMoney: Te,
  components: {}
};
function Je() {
  window.SunriceCommerce = ne;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const n = e.shift();
      try {
        n?.(ne);
      } catch (c) {
        console.error("SunriceCommerceQueue call failed", c);
      }
    }
  })(), e.push = ((...n) => (n.forEach((c) => c(ne)), e.length)), window.SunriceCommerceQueue = e;
}
const k = globalThis.Sunrice?.modules?.react;
if (!k)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const et = k.Activity, tt = k.Children, nt = k.Component, rt = k.Fragment, ct = k.Profiler, st = k.PureComponent, ot = k.StrictMode, at = k.Suspense, it = k.ViewTransition, lt = k.act, mt = k.addTransitionType, dt = k.cache, ut = k.cacheSignal, pt = k.captureOwnerStack, ht = k.cloneElement, gt = k.createContext, ft = k.createElement, bt = k.createRef, yt = k.forwardRef, vt = k.isValidElement, xt = k.lazy, wt = k.memo, St = k.startTransition, Ct = k.unstable_useCacheRefresh, Nt = k.use, kt = k.useActionState, Tt = k.useCallback, $t = k.useContext, Mt = k.useDebugValue, Et = k.useDeferredValue, Dt = k.useEffect, _t = k.useEffectEvent, Lt = k.useId, Pt = k.useImperativeHandle, At = k.useInsertionEffect, It = k.useLayoutEffect, Ft = k.useMemo, Rt = k.useOptimistic, Ot = k.useReducer, ae = k.useRef, me = k.useState, jt = k.useSyncExternalStore, zt = k.useTransition, Ht = k.version, Vt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: et,
  Children: tt,
  Component: nt,
  Fragment: rt,
  Profiler: ct,
  PureComponent: st,
  StrictMode: ot,
  Suspense: at,
  ViewTransition: it,
  act: lt,
  addTransitionType: mt,
  cache: dt,
  cacheSignal: ut,
  captureOwnerStack: pt,
  cloneElement: ht,
  createContext: gt,
  createElement: ft,
  createRef: bt,
  default: k,
  forwardRef: yt,
  isValidElement: vt,
  lazy: xt,
  memo: wt,
  startTransition: St,
  unstable_useCacheRefresh: Ct,
  use: Nt,
  useActionState: kt,
  useCallback: Tt,
  useContext: $t,
  useDebugValue: Mt,
  useDeferredValue: Et,
  useEffect: Dt,
  useEffectEvent: _t,
  useId: Lt,
  useImperativeHandle: Pt,
  useInsertionEffect: At,
  useLayoutEffect: It,
  useMemo: Ft,
  useOptimistic: Rt,
  useReducer: Ot,
  useRef: ae,
  useState: me,
  useSyncExternalStore: jt,
  useTransition: zt,
  version: Ht
}, Symbol.toStringTag, { value: "Module" })), A = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!A)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
A.App;
A.Deferred;
A.Form;
const Bt = A.Head;
A.InfiniteScroll;
const Ut = A.Link;
A.WhenMounted;
A.WhenVisible;
A.config;
A.createInertiaApp;
A.http;
A.progress;
A.resetLayoutProps;
const Wt = A.router;
A.setLayoutProps;
const qt = A.useForm;
A.useFormContext;
A.useHttp;
const Zt = A.usePage;
A.usePoll;
A.usePrefetch;
A.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Gt = l.Badge, Kt = l.Button, Qt = l.Card, Xt = l.CardContent, Yt = l.CardDescription, Jt = l.CardFooter, en = l.CardHeader, tn = l.cardSummary, nn = l.CardTitle, rn = l.Checkbox, cn = l.CodeEditor, sn = l.CollapsibleCard, on = l.CollapsibleCardGroup, an = l.Command, ln = l.CommandEmpty, mn = l.CommandGroup, dn = l.CommandInput, un = l.CommandItem, pn = l.CommandList, hn = l.CommandSeparator, gn = l.DatePicker, fn = l.DeveloperHelp, bn = l.Dialog, yn = l.DialogContent, vn = l.DialogDescription, xn = l.DialogFooter, wn = l.DialogHeader, Sn = l.DialogTitle, Cn = l.DialogTrigger, Nn = l.DropdownMenu, kn = l.DropdownMenuCheckboxItem, Tn = l.DropdownMenuContent, $n = l.DropdownMenuItem, Mn = l.DropdownMenuLabel, En = l.DropdownMenuSeparator, Dn = l.DropdownMenuTrigger, _n = l.FormSections, Ln = l.Input, Pn = l.KeptEditsNotice, An = l.Label, In = l.LanguageTabs, Fn = l.LinkAttributes, Rn = l.LinkSourcePicker, On = l.ListFooter, jn = l.MediaPickerInput, zn = l.moveItem, Hn = l.NothingMatches, Vn = l.PageHeader, Bn = l.Popover, Un = l.PopoverAnchor, Wn = l.PopoverContent, qn = l.PopoverTrigger, Zn = l.registerCommandSource, Gn = l.RichTextEditor, Kn = l.SearchInput, Qn = l.Select, Xn = l.SelectContent, Yn = l.SelectItem, Jn = l.SelectTrigger, er = l.SelectValue, tr = l.Separator, nr = l.SettingsLayout, rr = l.SettingsNav, cr = l.Skeleton, sr = l.SortableHandle, or = l.SortableList, ar = l.Switch, ir = l.Table, lr = l.TableBody, mr = l.TableCell, dr = l.TableHead, ur = l.TableHeader, pr = l.TableRow, hr = l.Tabs, gr = l.TabsContent, fr = l.TabsList, br = l.TabsTrigger, yr = l.Textarea, vr = l.Tooltip, xr = l.TooltipContent, wr = l.TooltipTrigger, Sr = l.toast, Cr = l.TrashBanner, Nr = l.TrashHint, kr = l.TrashTitle, $e = l.useBreadcrumbs, Tr = l.useEditLock, $r = l.useTablePreferences, Mr = l.useUnsavedChanges, Er = l.ViewingNotice, de = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Gt,
  Button: Kt,
  Card: Qt,
  CardContent: Xt,
  CardDescription: Yt,
  CardFooter: Jt,
  CardHeader: en,
  CardTitle: nn,
  Checkbox: rn,
  CodeEditor: cn,
  CollapsibleCard: sn,
  CollapsibleCardGroup: on,
  Command: an,
  CommandEmpty: ln,
  CommandGroup: mn,
  CommandInput: dn,
  CommandItem: un,
  CommandList: pn,
  CommandSeparator: hn,
  DatePicker: gn,
  DeveloperHelp: fn,
  Dialog: bn,
  DialogContent: yn,
  DialogDescription: vn,
  DialogFooter: xn,
  DialogHeader: wn,
  DialogTitle: Sn,
  DialogTrigger: Cn,
  DropdownMenu: Nn,
  DropdownMenuCheckboxItem: kn,
  DropdownMenuContent: Tn,
  DropdownMenuItem: $n,
  DropdownMenuLabel: Mn,
  DropdownMenuSeparator: En,
  DropdownMenuTrigger: Dn,
  FormSections: _n,
  Input: Ln,
  KeptEditsNotice: Pn,
  Label: An,
  LanguageTabs: In,
  LinkAttributes: Fn,
  LinkSourcePicker: Rn,
  ListFooter: On,
  MediaPickerInput: jn,
  NothingMatches: Hn,
  PageHeader: Vn,
  Popover: Bn,
  PopoverAnchor: Un,
  PopoverContent: Wn,
  PopoverTrigger: qn,
  RichTextEditor: Gn,
  SearchInput: Kn,
  Select: Qn,
  SelectContent: Xn,
  SelectItem: Yn,
  SelectTrigger: Jn,
  SelectValue: er,
  Separator: tr,
  SettingsLayout: nr,
  SettingsNav: rr,
  Skeleton: cr,
  SortableHandle: sr,
  SortableList: or,
  Switch: ar,
  Table: ir,
  TableBody: lr,
  TableCell: mr,
  TableHead: dr,
  TableHeader: ur,
  TableRow: pr,
  Tabs: hr,
  TabsContent: gr,
  TabsList: fr,
  TabsTrigger: br,
  Textarea: yr,
  Tooltip: vr,
  TooltipContent: xr,
  TooltipTrigger: wr,
  TrashBanner: Cr,
  TrashHint: Nr,
  TrashTitle: kr,
  ViewingNotice: Er,
  cardSummary: tn,
  moveItem: zn,
  registerCommandSource: Zn,
  toast: Sr,
  useBreadcrumbs: $e,
  useEditLock: Tr,
  useTablePreferences: $r,
  useUnsavedChanges: Mr
}, Symbol.toStringTag, { value: "Module" })), fe = 3, Me = () => window.Sunrice, S = Vt, F = de, J = {
  router: Wt,
  Link: Ut,
  Head: Bt,
  usePage: Zt,
  useForm: qt
}, Ic = F.toast, Dr = $e;
function g(e, t) {
  const n = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof n == "string")
    return n;
  let c = e;
  for (const s of Object.keys(t ?? {}).sort((a, o) => o.length - a.length))
    c = c.replaceAll(`:${s}`, String(t?.[s] ?? ""));
  return c;
}
function Ee() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function K(e = "") {
  return e.startsWith("/") ? e : Me().adminUrl(e);
}
async function ce(e, t = {}) {
  const n = document.querySelector('meta[name="csrf-token"]')?.content, c = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...n ? { "X-CSRF-TOKEN": n } : {}, ...t.headers }
  });
  if (!c.ok)
    throw new Error(`${c.status} ${c.statusText}`);
  return await c.json();
}
function _r(e) {
  const t = Me();
  if (t.version !== fe)
    throw new Error(`[commerce] This bundle was built for admin runtime ${fe}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [n, c] of Object.entries(e))
    t.registerPageLoader(n, c);
}
const Lr = {
  "Commerce/Confirmations/Index": () => import("./Index-3uqOzOSt.js"),
  "Commerce/Customers/Show": () => import("./Show-B-QgiTkV.js"),
  "Commerce/Dashboard": () => import("./Dashboard-foOudSz7.js"),
  "Commerce/Inventory/Index": () => import("./Index-EB3SBuSl.js"),
  "Commerce/Loyalty/Section": () => import("./Section-rUOn984x.js"),
  "Commerce/Loyalty/Show": () => import("./Show-B7_cnQmX.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-BVa1ya1e.js"),
  "Commerce/Marketing/Report": () => import("./Report-Cq-DPPjt.js"),
  "Commerce/Orders/Editor": () => import("./Editor-C4_BOGAh.js"),
  "Commerce/Orders/Show": () => import("./Show-DW6SZlho.js"),
  "Commerce/Products/Index": () => import("./Index-Ct6NqqvI.js"),
  "Commerce/Products/Import": () => import("./Import-BzIV6Bw4.js"),
  "Commerce/Reports/Show": () => import("./Show-CgPFoaJl.js"),
  "Commerce/Settings/Section": () => import("./Section-CcUOkXrb.js"),
  "Commerce/Settings/Emails": () => import("./Emails-Ibm_0prC.js"),
  "Commerce/Settings/Features": () => import("./Features-CKlTQQ83.js"),
  "Commerce/Settings/Payments": () => import("./Payments-BM8lZbdE.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-Caku00EX.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-Cz9C901R.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-B2eoFm3M.js")
};
function Pr() {
  _r(Lr);
}
const ee = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!ee)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const ue = ee.Fragment, r = ee.jsx, u = ee.jsxs;
ee.jsx;
const be = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function De(e, t) {
  const n = e.condition;
  if (!n) return !0;
  const c = "rules" in n ? n.rules : [n];
  if (c.length === 0) return !0;
  const s = c.map((a) => {
    const o = t?.[a.field], p = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), m = (Array.isArray(o) ? o : [o]).map(be).includes(be(a.value));
    return a.operator === "equals" ? m : a.operator === "not_equals" ? !m : a.operator === "filled" ? p : !p;
  });
  return "rules" in n && n.match === "any" ? s.includes(!0) : !s.includes(!1);
}
function pe(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((n) => {
    if (typeof n != "object" || n === null) return { value: String(n), label: String(n) };
    const c = n, s = typeof c.hint == "string" && c.hint !== "" ? c.hint : void 0;
    return { value: String(c.value), label: String(c.label ?? c.value), ...s ? { hint: s } : {} };
  }) : [];
}
function Fc(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function Ar(e, t) {
  const n = {};
  for (const [c, s] of Object.entries(e))
    c === t ? n[""] = s : c.startsWith(`${t}.`) && (n[c.slice(t.length + 1)] = s);
  return n;
}
function Ir(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const Q = "__none", _e = "__empty", ie = (e) => e === "" ? _e : e;
function Fr(e, t) {
  return e == null || e === "" && !t.some((n) => n.value === "") ? Q : ie(String(e));
}
function ye(e, t) {
  return e === Q ? null : e === _e ? "" : t ? Number(e) : e;
}
const Rr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function he(e, t, n = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const s = { ...n, ...t };
  return e.filter((a) => De(a, s) && !Rr.has(a.type) && !a.config?.secret).flatMap((a) => {
    const o = t[a.handle];
    if (a.type === "group") return he(a.fields ?? [], o, s, c);
    if (a.type === "commerce_region") {
      const h = o && typeof o == "object" ? o.label : null;
      return typeof h == "string" && h !== "" ? [h] : [];
    }
    const p = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", m = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", d = a.type === "commerce_money" && typeof o == "number" ? c(o) : o;
    if (a.type === "commerce_money" || (p || m) && o !== null && o !== void 0 && o !== "")
      return [d == null || d === "" ? d : `${p}${String(d)}${m}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const h = pe(a), C = (N) => h.find((b) => b.value === String(N))?.label ?? N;
      return [Array.isArray(o) ? o.map(C).join(", ") : o == null ? o : C(o)];
    }
    return [o];
  });
}
function Le(e) {
  var t, n, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var s = e.length;
    for (t = 0; t < s; t++) e[t] && (n = Le(e[t])) && (c && (c += " "), c += n);
  } else for (n in e) e[n] && (c && (c += " "), c += n);
  return c;
}
function Or() {
  for (var e, t, n = 0, c = "", s = arguments.length; n < s; n++) (e = arguments[n]) && (t = Le(e)) && (c && (c += " "), c += t);
  return c;
}
function H(...e) {
  return Or(e);
}
function z({ className: e, children: t }) {
  return /* @__PURE__ */ r(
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
const Rc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ r("path", { d: "M9 3v18M15 3v18" })
] }), Oc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), jr = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), jc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), zc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), Pe = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M18 6 6 18M6 6l12 12" }) }), Hc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }), Vc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ r("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), Bc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "5", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "19", cy: "12", r: "1" })
] }), Uc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "19", r: "1" })
] }), Wc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" }) }), qc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }),
  /* @__PURE__ */ r("path", { d: "M3 3v5h5" })
] });
function zr(e, t) {
  const n = e.trim();
  return t ? n.toUpperCase() : n;
}
function Hr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((n) => String(n).trim()).filter((n) => n !== "");
}
function Ae({ field: e, value: t, onChange: n, errors: c, id: s, describedBy: a }) {
  const { Button: o, Popover: p, PopoverAnchor: m, PopoverContent: d, PopoverTrigger: h, Command: C, CommandEmpty: N, CommandInput: b, CommandItem: f, CommandList: y } = F, w = e.config ?? {}, T = pe(e), v = w.creatable !== !1, M = w.uppercase === !0, i = Hr(t), [x, E] = S.useState(!1), [D, I] = S.useState(""), O = ($) => T.find((V) => V.value === $), _ = ($) => O($)?.label ?? $, L = ($) => T.filter((V) => V.label.toLowerCase() === _($).toLowerCase()).length > 1, P = zr(D, M), R = P === "" || T.some(($) => $.value.toLowerCase() === P.toLowerCase() || $.label.toLowerCase() === P.toLowerCase()), B = ($) => n(i.includes($) ? i.filter((V) => V !== $) : [...i, $]), G = () => {
    P !== "" && !i.includes(P) && n([...i, P]), I("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: x, onOpenChange: ($) => {
      E($), $ || I("");
    }, children: [
      /* @__PURE__ */ r(m, { asChild: !0, children: /* @__PURE__ */ u("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        i.map(($) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          _($),
          L($) && O($)?.hint && /* @__PURE__ */ r("span", { className: "cm:font-normal cm:text-muted-foreground", children: O($)?.hint }),
          /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              "aria-label": g("Remove :name", { name: _($) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => B($),
              children: /* @__PURE__ */ r(Pe, { className: "cm:size-3" })
            }
          )
        ] }, $)),
        /* @__PURE__ */ r(h, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: s,
            type: "button",
            role: "combobox",
            "aria-expanded": x,
            "aria-invalid": !!c?.[""],
            "aria-describedby": a,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: i.length === 0 ? String(w.placeholder ?? g("Choose…")) : g("Add…") }),
              /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ r(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(C, { children: [
        /* @__PURE__ */ r(b, { placeholder: typeof w.input_placeholder == "string" ? w.input_placeholder : g(v ? "Search or add…" : "Search…"), value: D, onValueChange: I }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ r(N, { children: v && T.length === 0 ? g("Type to add.") : g(v && P !== "" ? "Not in the list." : "Nothing found.") }),
          v && !R && !i.includes(P) && /* @__PURE__ */ r(f, { value: `__add ${P}`, keywords: [D], onSelect: G, children: /* @__PURE__ */ r("span", { className: "cm:truncate", children: g("Add “:value”", { value: P }) }) }),
          [...T, ...i.filter(($) => !T.some((V) => V.value === $)).map(($) => ({ value: $, label: $ }))].map(($) => /* @__PURE__ */ u(f, { value: `${$.label} ${$.hint ?? ""} ${$.value}`, onSelect: () => {
            B($.value), I("");
          }, children: [
            /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", i.includes($.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ r("span", { className: "cm:truncate", children: $.label }),
            $.hint && /* @__PURE__ */ r("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: $.hint })
          ] }, $.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ r("div", { children: /* @__PURE__ */ r(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => n([]), children: g("Clear all") }) })
  ] });
}
const Ie = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let X = { weight: "g", dimension: "mm" };
function Vr(e) {
  X = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : X.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : X.dimension
  };
}
const Zc = () => X.weight, Gc = () => X.dimension;
function Kc(e, t) {
  return e === null ? "" : String(Number((e / Ie[t]).toFixed(6)));
}
function Qc(e, t) {
  const n = e.trim().replace(",", ".");
  if (n === "") return null;
  const c = Number(n);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * Ie[t])) : null;
}
function le(e, t) {
  if (!e) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(e)) return e.slice(0, 16);
  const n = new Date(e);
  if (Number.isNaN(n.getTime())) return "";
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
    }).formatToParts(n).map((s) => [s.type, s.value]));
  } catch {
    return le(e);
  }
  return `${c.year}-${c.month}-${c.day}T${c.hour === "24" ? "00" : c.hour}:${c.minute}`;
}
function ve(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let Z = {};
function Br(e, t, n) {
  Z = { timeZone: e || void 0, label: t || void 0, locale: n || void 0 };
}
const Fe = { day: "numeric", month: "short", year: "numeric" }, Ur = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
function xe(e = Z.locale) {
  return e === "en" ? "en-GB" : e;
}
function Re(e, t, n = Z.timeZone) {
  if (!e) return "—";
  const c = /^\d{4}-\d{2}-\d{2}$/.test(e), s = new Date(e);
  if (Number.isNaN(s.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(xe(), { ...t, timeZone: c ? "UTC" : n }).format(s);
  } catch {
    return new Intl.DateTimeFormat(xe(), t).format(s);
  }
}
function Xc(e, t) {
  return Re(e, { ...Fe, ...Ur }, t ?? Z.timeZone);
}
function Yc(e, t, n = Fe) {
  return Re(e, n, Z.timeZone);
}
function Jc() {
  return Z.timeZone;
}
function Wr(e, t, n = (/* @__PURE__ */ new Date()).getFullYear()) {
  if (e === t) return !0;
  const [c, s] = [e, t].map((a) => new Intl.DateTimeFormat("en-GB", { timeZone: a, dateStyle: "short", timeStyle: "short" }));
  return Array.from({ length: 53 }, (a, o) => Date.UTC(n, 0, 1 + o * 7, 12)).every((a) => c.format(a) === s.format(a));
}
function es(e = new Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const t = Z.timeZone;
  if (!t) return null;
  try {
    if (Wr(t, e)) return null;
  } catch {
  }
  return { city: t.includes("/") ? t.split("/").pop().replace(/_/g, " ") : null, label: Z.label ?? t };
}
function ge() {
  const { props: e } = J.usePage(), t = e.commerce ?? {};
  return Qe(t.currency), Vr(t.units), Br(t.timezone, t.timezone_label, Ee()), t;
}
function Oe({ value: e, onChange: t, id: n }) {
  const { Label: c } = F, { timezone: s, timezone_label: a } = ge(), o = a ? ` (${a})` : "", p = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(c, { htmlFor: `${n}-start`, children: [
          g("Starts"),
          o
        ] }),
        /* @__PURE__ */ r(
          F.DatePicker,
          {
            id: `${n}-start`,
            withTime: !0,
            value: le(p.start, s),
            onChange: (m) => t({ ...p, start: ve(m ?? "") })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(c, { htmlFor: `${n}-end`, children: [
          g("Ends"),
          o
        ] }),
        /* @__PURE__ */ r(
          F.DatePicker,
          {
            id: `${n}-end`,
            withTime: !0,
            value: le(p.end, s),
            onChange: (m) => t({ ...p, end: ve(m ?? "") })
          }
        )
      ] })
    ] }),
    s && /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: g("Store time: :zone, as the shop shows it.", { zone: a && a !== s ? `${a} (${s.replace(/_/g, " ")})` : s.replace(/_/g, " ") }) })
  ] });
}
function je({ name: e, onClick: t }) {
  const { Button: n } = F;
  return /* @__PURE__ */ r(n, { type: "button", size: "icon", variant: "ghost", className: "cm:size-8 cm:shrink-0", title: g("Remove"), "aria-label": g("Remove :name", { name: e }), onClick: t, children: /* @__PURE__ */ r(Pe, {}) });
}
function qr({ field: e, id: t, value: n, errors: c, onChange: s }) {
  const { MediaPickerInput: a, SortableList: o, SortableHandle: p } = F, m = Array.isArray(n) ? n : [], [d, h] = S.useState({}), [C, N] = S.useState(!1), b = m.filter((w) => !d[w]).join(","), f = typeof e.config?.max == "number" ? e.config.max : null;
  S.useEffect(() => {
    if (!b) return;
    const w = new AbortController(), T = new URLSearchParams();
    return b.split(",").forEach((v) => T.append("ids[]", v)), ce(`${K("media/picker")}?${T}`, { signal: w.signal }).then(({ items: v }) => {
      w.signal.aborted || (h((M) => ({ ...M, ...Object.fromEntries(v.map((i) => [i.id, i])) })), N(!1));
    }).catch(() => {
      w.signal.aborted || N(!0);
    }), () => w.abort();
  }, [b]);
  const y = (w) => d[w]?.title || d[w]?.filename || g("Image #:id", { id: w });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ r(o, { items: m, getId: String, getLabel: y, onReorder: s, className: "cm:grid cm:gap-2", children: (w, { handle: T }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ r(p, { ...T, label: g("Move :name", { name: y(w) }) }),
      d[w]?.thumbnail && /* @__PURE__ */ r("img", { src: d[w].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ r("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: y(w) }),
      m[0] === w && /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Cover") }),
      /* @__PURE__ */ r(je, { name: y(w), onClick: () => s(m.filter((v) => v !== w)) })
    ] }) }),
    (f === null || m.length < f) && /* @__PURE__ */ r(
      a,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: f === null ? null : f - m.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (w) => s(Array.from(/* @__PURE__ */ new Set([...m, ...w ?? []])))
      }
    ),
    C && /* @__PURE__ */ r("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: g("Image previews could not be loaded.") })
  ] });
}
function ze({
  value: e,
  onChange: t,
  id: n,
  placeholder: c,
  allowNull: s = !0,
  invalid: a,
  symbol: o = !1,
  describedBy: p,
  label: m
}) {
  const { Input: d } = F, h = (v) => v == null ? "" : re(v).replace(/^[^\d-]+|[^\d]+$/g, ""), [C, N] = S.useState(h(e)), [b, f] = S.useState(!1);
  S.useEffect(() => {
    b || N(h(e));
  }, [e, b]);
  const y = Xe(), w = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, T = /* @__PURE__ */ r(
    d,
    {
      id: n,
      "aria-label": m,
      inputMode: "decimal",
      value: C,
      placeholder: c,
      "aria-invalid": a || void 0,
      "aria-describedby": p,
      className: o ? "cm:tabular-nums" : void 0,
      style: o ? w : void 0,
      onFocus: () => f(!0),
      onChange: (v) => {
        N(v.target.value);
        const M = v.target.value.trim() === "" ? s ? null : 0 : Te(v.target.value);
        (M !== null || v.target.value.trim() === "") && t(M);
      },
      onBlur: () => {
        f(!1), N(h(e));
      }
    }
  );
  return o ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ r("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    T
  ] }) : T;
}
function He({ field: e, value: t, onChange: n, errors: c, id: s }) {
  return ge(), /* @__PURE__ */ r(
    ze,
    {
      id: s,
      value: t,
      onChange: n,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!c?.[""]
    }
  );
}
const Zr = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function Gr(e) {
  const t = typeof e == "string" ? Zr.exec(e) : null;
  if (!t) return null;
  const n = Number(t[1]), c = Number(t[2]);
  return Math.abs(n) <= 90 && Math.abs(c) <= 180 && !(n === 0 && c === 0) ? [n, c] : null;
}
function Kr(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let oe = null;
function Qr(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (oe ??= new Promise((n, c) => {
    const s = document.createElement("script");
    s.src = e, s.async = !0, s.onload = () => t.CommerceMap ? n(t.CommerceMap) : c(new Error("map")), s.onerror = () => {
      oe = null, c(new Error("map"));
    }, document.head.append(s);
  }), oe);
}
function Ve({ field: e, value: t, onChange: n, errors: c, id: s }) {
  const { Button: a, Input: o } = F, p = (e.config ?? {}).map ?? {}, [m, d] = S.useState(!1), [h, C] = S.useState(!1), [N, b] = S.useState(!1), f = S.useRef(null), y = S.useRef(null), w = Gr(t);
  return S.useEffect(() => {
    if (!m || !f.current || !p.script) return;
    let T = !1;
    return C(!1), b(!1), Qr(p.script).then((v) => v.create(f.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: w ?? [-2.5, 118],
      zoom: w ? 17 : 5,
      markerLabel: g("Store pin")
    })).then((v) => {
      if (T) {
        v.destroy();
        return;
      }
      y.current = v, b(!0);
    }).catch(() => {
      T || C(!0);
    }), () => {
      T = !0, y.current?.destroy(), y.current = null;
    };
  }, [m]), /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
    /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ r(
        o,
        {
          id: s,
          className: "cm:max-w-xs",
          value: t ?? "",
          placeholder: String(e.config?.placeholder ?? "-6.2297, 106.8166"),
          "aria-invalid": c?.[""] ? !0 : void 0,
          onChange: (T) => n(T.target.value === "" ? null : T.target.value)
        }
      ),
      p.script && /* @__PURE__ */ r(a, { type: "button", variant: "outline", size: "sm", "aria-expanded": m, onClick: () => d(!m), children: g(m ? "Close map" : "Pick on map") }),
      w && /* @__PURE__ */ r("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${w.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: g("Open in Google Maps") })
    ] }),
    m && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", children: g(h ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ r("div", { ref: f, role: "region", "aria-label": g("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ r(a, { type: "button", size: "sm", disabled: !N, onClick: () => {
          y.current && n(Kr(y.current.point())), d(!1);
        }, children: g("Use this pin") }),
        /* @__PURE__ */ r(a, { type: "button", variant: "ghost", size: "sm", onClick: () => d(!1), children: g("Cancel") })
      ] })
    ] })
  ] });
}
const we = [
  { key: "province_code", label: g("Province") },
  { key: "city_code", label: g("City / regency") },
  { key: "district_code", label: g("District") },
  { key: "village_code", label: g("Village") }
], Xr = { province: 1, city: 2, district: 3, village: 4 }, te = /* @__PURE__ */ new Map();
function Yr(e, t) {
  const n = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return te.has(n) || te.set(n, ce(n).then((c) => c.data).catch(() => (te.delete(n), []))), te.get(n);
}
function Be({ field: e, value: t, onChange: n, id: c }) {
  const { Label: s, Select: a, SelectTrigger: o, SelectValue: p, SelectContent: m, SelectItem: d } = F, h = e.config ?? {}, C = String(h.api ?? ""), N = Xr[h.depth ?? "district"] ?? 3, b = h.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = we.slice(0, N), [w, T] = S.useState({}), v = [null, f.province_code, f.city_code, f.district_code];
  S.useEffect(() => {
    f.country !== "ID" || !C || y.forEach((i, x) => {
      const E = v[x];
      x > 0 && !E || Yr(C, E).then((D) => T((I) => ({ ...I, [i.key]: D })));
    });
  }, [C, f.country, f.province_code, f.city_code, f.district_code]);
  const M = (i, x) => {
    const E = { ...f };
    E[y[i].key] = x || null, we.slice(i + 1).forEach((I) => {
      E[I.key] = null;
    });
    const D = y.slice(0, i + 1).map((I) => (w[I.key] ?? []).find((O) => O.code === E[I.key])?.name).filter((I) => !!I);
    E.label = D.length > 0 ? D.reverse().join(", ") : null, n(E);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ r(s, { htmlFor: `${c}-country`, children: g("Country") }),
      /* @__PURE__ */ u(
        a,
        {
          value: f.country,
          onValueChange: (i) => n({ country: i, province_code: null, city_code: null, district_code: null, village_code: null, label: i === "ID" ? null : b.find((x) => x.value === i)?.label ?? i }),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ r(p, {}) }),
            /* @__PURE__ */ r(m, { children: b.map((i) => /* @__PURE__ */ r(d, { value: i.value, children: i.label }, i.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && y.map((i, x) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ r(s, { htmlFor: `${c}-${i.key}`, children: i.label }),
      /* @__PURE__ */ u(
        a,
        {
          value: f[i.key] ?? Q,
          disabled: x > 0 && !v[x],
          onValueChange: (E) => M(x, E === Q ? "" : E),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ r(p, { placeholder: g("Choose…") }) }),
            /* @__PURE__ */ u(m, { children: [
              /* @__PURE__ */ r(d, { value: Q, children: g("Choose…") }),
              (w[i.key] ?? []).map((E) => /* @__PURE__ */ r(d, { value: E.code, children: E.name }, E.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function Ue({ field: e, value: t, onChange: n, id: c }) {
  const { Input: s, Badge: a } = F, o = e.config ?? {}, p = o.single === !0, m = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", d = Array.isArray(t) ? t : [], [h, C] = S.useState(""), [N, b] = S.useState([]), [f, y] = S.useState(!1), [w, T] = S.useState(null);
  S.useEffect(() => {
    if (!f) return;
    const i = new URLSearchParams({ q: h });
    (o.types ?? []).forEach((E) => i.append("types[]", E)), (o.taxonomies ?? []).forEach((E) => i.append("taxonomies[]", E));
    const x = setTimeout(() => ce(`${o.api}?${i}`).then((E) => {
      b(E.data), T(h);
    }).catch(() => {
      b([]), T(h);
    }), 200);
    return () => clearTimeout(x);
  }, [h, f]);
  const v = (i) => d.some((x) => x.type === i.type && x.id === i.id), M = { product: g("Product"), variant: g("Variant"), term: g("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((i) => /* @__PURE__ */ u(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        M[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ r("button", { type: "button", "aria-label": g("Remove :name", { name: i.label }), onClick: () => n(d.filter((x) => !(x.type === i.type && x.id === i.id))), children: "×" })
    ] }, `${i.type}:${i.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ r(
        s,
        {
          id: c,
          value: h,
          placeholder: m ? g("Search products…") : o.types && o.types.every((i) => i !== "term") ? g("Search products, variants or SKUs…") : g("Search products, SKUs, categories, brands…"),
          onFocus: () => y(!0),
          onClick: () => y(!0),
          onKeyDown: (i) => {
            i.key === "Escape" && f && (i.preventDefault(), y(!1));
          },
          onBlur: () => setTimeout(() => y(!1), 150),
          onChange: (i) => {
            C(i.target.value), y(!0);
          }
        }
      ),
      f && N.length === 0 && h.trim() !== "" && w === h && /* @__PURE__ */ r("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: g("No matches for “:query”.", { query: h.trim() }) }),
      f && N.length > 0 && /* @__PURE__ */ r("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((i) => /* @__PURE__ */ r("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: v(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (x) => x.preventDefault(),
          onClick: () => {
            const x = { type: i.type, id: i.id, label: i.label };
            n(p ? [x] : [...d, x]), C(""), y(!1);
          },
          children: [
            /* @__PURE__ */ u("span", { children: [
              i.label,
              i.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: i.hint })
            ] }),
            /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: i.group })
          ]
        }
      ) }, `${i.type}:${i.id}`)) })
    ] })
  ] });
}
const Jr = S.lazy(() => import("./ProductEditor-ZfGsu2UX.js")), ec = (e) => S.createElement(S.Suspense, { fallback: S.createElement(F.Skeleton, { className: "cm:h-64 cm:w-full", "aria-busy": !0 }) }, S.createElement(Jr, e)), tc = {
  commerce_money: He,
  commerce_datetime_range: Oe,
  commerce_region: Be,
  commerce_map_point: Ve,
  commerce_targets: Ue,
  commerce_product: ec,
  commerce_gallery: qr,
  commerce_choices: Ae
};
function nc() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(tc).forEach(([t, n]) => e.registerFieldInput(t, n)));
}
function rc(e) {
  return `commerce.cards.${e}`;
}
function cc(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function sc(e, t, n) {
  const c = new Set(e);
  return n ? c.add(t) : c.delete(t), [...c].sort().slice(0, 50);
}
function oc(e) {
  return e.length > 0 ? e : null;
}
const We = S.createContext(null);
function ac({ page: e, initial: t, children: n }) {
  const [c, s] = S.useState(() => cc(t)), a = S.useRef(c), o = K(`preferences/${rc(e)}`), p = S.useMemo(() => ({
    isOpen: (m) => !c.includes(m),
    toggle: (m) => {
      const d = sc(a.current, m, !a.current.includes(m));
      a.current = d, s(d), ce(o, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: oc(d) }) }).catch(() => {
      });
    }
  }), [c, o]);
  return /* @__PURE__ */ r(We.Provider, { value: p, children: n });
}
function ic(e) {
  return e.split(" · ").flatMap((t, n) => n === 0 ? [t] : [/* @__PURE__ */ r("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, n), t]);
}
function lc({ id: e, title: t, summary: n, actions: c, collapsible: s = !1, className: a, contentClassName: o, children: p }) {
  const { Card: m, CardHeader: d, CardTitle: h, CardContent: C } = F, N = S.useContext(We), [b, f] = S.useState(!0), y = !s || (N ? N.isOpen(e) : b), w = () => N ? N.toggle(e) : f((v) => !v), T = `card-${e}`;
  return /* @__PURE__ */ u(m, { className: a, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ r(h, { className: "cm:min-w-0 cm:flex-1", children: s ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": y,
          "aria-controls": T,
          onClick: w,
          title: g(y ? "Collapse" : "Expand"),
          className: "cm:group cm:-mx-1.5 cm:-my-1.5 cm:flex cm:w-[calc(100%+0.75rem)] cm:min-w-0 cm:cursor-pointer cm:items-center cm:gap-2 cm:rounded-md cm:px-1.5 cm:py-1.5 cm:text-left cm:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
          children: [
            /* @__PURE__ */ r(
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
                children: /* @__PURE__ */ r("path", { d: "m6 9 6 6 6-6" })
              }
            ),
            /* @__PURE__ */ r("span", { className: "cm:shrink-0", children: t }),
            !y && n ? /* @__PURE__ */ u(ue, { children: [
              /* @__PURE__ */ r("span", { "aria-hidden": "true", className: "cm:font-normal cm:text-muted-foreground", children: "·" }),
              /* @__PURE__ */ r("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground", children: typeof n == "string" ? ic(n) : n })
            ] }) : null
          ]
        }
      ) : t }),
      c ? /* @__PURE__ */ r("div", { className: "cm:flex cm:shrink-0 cm:items-center cm:gap-1", children: c }) : null
    ] }),
    /* @__PURE__ */ r(
      "div",
      {
        id: T,
        "data-state": y ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: y ? "1fr" : "0fr", opacity: y ? 1 : 0 },
        children: /* @__PURE__ */ r("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !y, "aria-hidden": !y || void 0, children: /* @__PURE__ */ r(C, { className: `cm:pt-5 ${o ?? ""}`, children: p }) })
      }
    )
  ] });
}
const mc = S.lazy(() => import("./ChartImpl-Btj9GS1o.js"));
function dc(e) {
  const t = /* @__PURE__ */ r("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ r(S.Suspense, { fallback: t, children: /* @__PURE__ */ r(mc, { ...e }) });
}
function uc({ title: e, description: t, action: n }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ r("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ r("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    n && /* @__PURE__ */ r("div", { className: "cm:mt-2", children: n })
  ] });
}
function pc(e, t) {
  return new Intl.NumberFormat(Ee(), t).format(e);
}
const hc = (e) => `min(var(--figure), ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function ts({ className: e }) {
  const { Card: t, CardContent: n, Skeleton: c } = F;
  return /* @__PURE__ */ r(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(n, { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ r(c, { className: "cm:my-0.5 cm:h-4 cm:w-24" }),
    /* @__PURE__ */ r(c, { className: "cm:my-1 cm:h-6 cm:w-20" }),
    /* @__PURE__ */ r("span", { className: "cm:h-4" })
  ] }) });
}
function gc({ kpi: e, className: t, compact: n = !1 }) {
  const { Card: c, CardContent: s } = F, { Link: a } = J, o = e.change ?? null, p = /* @__PURE__ */ u(s, { className: H("cm:grid cm:gap-1", n ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : void 0), children: [
    /* @__PURE__ */ r("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ r("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ r("span", { className: H("cm:block cm:font-semibold cm:tabular-nums cm:break-words", n ? "cm:[--figure:1.125rem] cm:sm:[--figure:1.5rem]" : "cm:[--figure:1.5rem]"), style: { fontSize: hc(e.value) }, children: e.value }) }),
    o !== null && /* @__PURE__ */ u(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", o > 0 ? "cm:text-emerald-600" : o < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: g("Compared with the previous period"),
        children: [
          /* @__PURE__ */ r("span", { "aria-hidden": !0, children: o > 0 ? "▲" : o < 0 ? "▼" : "•" }),
          " ",
          pc(Math.abs(o), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ u("span", { className: "cm:sr-only", children: [
            " ",
            o > 0 ? g("up from the previous period") : o < 0 ? g("down from the previous period") : g("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ r(c, { className: H(n && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ r(a, { href: K(e.href), className: "cm:block", children: p }) : p });
}
function qe({ title: e, description: t, actions: n, primary: c, menu: s, back: a, children: o, trashed: p }) {
  const { Head: m } = J, { PageHeader: d, TrashTitle: h } = F;
  return /* @__PURE__ */ u(ue, { children: [
    /* @__PURE__ */ r(m, { title: e }),
    /* @__PURE__ */ r(d, { title: p ? /* @__PURE__ */ r(h, { children: e }) : e, description: t, actions: n, primary: c, menu: s?.length ? s : void 0, back: a, children: o })
  ] });
}
function ns() {
  return /* @__PURE__ */ r("span", { "aria-hidden": !0, className: "cm:size-4 cm:animate-spin cm:rounded-full cm:border-2 cm:border-current cm:border-r-transparent" });
}
function fc(e, t, n, c) {
  const s = e.slice(0, n), a = e.slice(c), o = s !== "" && !/\s$/.test(s) ? " " : "", p = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", m = `${o}${t}${p}`;
  return { text: s + m + a, caret: s.length + m.length };
}
function bc({ id: e, value: t, onChange: n, tokens: c, multiline: s, invalid: a, describedBy: o, maxLength: p }) {
  const { Input: m, Textarea: d } = F, h = S.useRef(null), C = (b) => {
    const f = h.current, y = f?.selectionStart ?? t.length, w = f?.selectionEnd ?? t.length, T = fc(t, b, y, w);
    n(T.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange(T.caret, T.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ r(
      s ? d : m,
      {
        ref: h,
        id: e,
        value: t,
        rows: s ? 4 : void 0,
        maxLength: p,
        "aria-invalid": a,
        "aria-describedby": o,
        onChange: (b) => n(b.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": g("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Insert:") }),
      c.map((b) => {
        const f = t.includes(b.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: b.value,
            "aria-pressed": f,
            onMouseDown: (y) => y.preventDefault(),
            onClick: () => C(b.value),
            className: H(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              f ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              f && /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }),
              b.label
            ]
          },
          b.value
        );
      })
    ] })
  ] });
}
const q = de, yc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: He,
  commerce_datetime_range: Oe,
  commerce_region: Be,
  commerce_map_point: Ve,
  commerce_targets: Ue,
  commerce_choices: Ae
}, Se = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function se({ fields: e, values: t, onChange: n, errors: c = {}, pathPrefix: s = "values", section: a, scope: o = {} }) {
  const p = e, m = c, d = { ...o, ...t ?? {} };
  return /* @__PURE__ */ r("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((h) => De(h, d)).map((h) => /* @__PURE__ */ r("div", { className: H(
    "cm:min-w-0",
    Se[h.width ?? 100] ?? Se[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    h.type === "toggle" && (h.width ?? 100) < 100 && !h.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ r(
    vc,
    {
      field: h,
      value: t?.[h.handle],
      path: `${s}.${h.handle}`,
      errors: m,
      hideLabel: !!a && h.label === a,
      scope: d,
      onChange: (C) => n({ ...t, [h.handle]: C })
    }
  ) }, h.handle)) });
}
function vc({ field: e, value: t, onChange: n, path: c, errors: s, hideLabel: a = !1, scope: o = {} }) {
  const { Label: p } = q, m = c.replace(/[^A-Za-z0-9_-]+/g, "-"), d = s[c], h = e.instructions ? `${m}-help` : void 0, C = [h, d ? `${m}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, b = e.config?.developer_help, f = b && /* @__PURE__ */ r(q.DeveloperHelp, { text: b.instructions, code: b.code }), y = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": a ? void 0 : `${m}-label`, "aria-label": a ? N : void 0, className: "cm:grid cm:grid-cols-1 cm:gap-4", "data-field": e.handle, children: [
      !a && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ r("h3", { id: `${m}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
          /* @__PURE__ */ r("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ r(Ce, { field: e, value: t, onChange: n, id: m, path: c, errors: s, describedBy: C, label: N, scope: o }),
      a && h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      f,
      d && /* @__PURE__ */ r("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (y) {
    const { Switch: T } = q;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ r(T, { id: m, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": C, "aria-invalid": d !== void 0, onCheckedChange: (v) => n(v) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ r(p, { htmlFor: m, id: `${m}-label`, className: "cm:leading-5", children: N }),
        h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        f,
        d && /* @__PURE__ */ r("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const w = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-1.5", "data-field": e.handle, children: [
    !y && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || w ? void 0 : m, id: `${m}-label`, className: a ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ r("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ r(Ce, { field: e, value: t, onChange: n, id: m, path: c, errors: s, describedBy: C, label: N, scope: o }),
    h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    f,
    d && /* @__PURE__ */ r("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function Ce({ field: e, value: t, onChange: n, id: c, path: s, errors: a, describedBy: o, label: p, scope: m = {} }) {
  const { Input: d, Textarea: h, Switch: C, MediaPickerInput: N, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: w, SelectValue: T, SelectContent: v, SelectItem: M } = q, i = a[s] !== void 0, x = e.config ?? {}, E = yc[e.type];
  if (E)
    return /* @__PURE__ */ r(E, { field: e, value: t, onChange: n, errors: Ar(a, s), id: c, describedBy: o });
  if (Array.isArray(x.tokens) && x.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ r(
      bc,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: n,
        tokens: x.tokens,
        multiline: e.type === "textarea",
        invalid: i,
        describedBy: o,
        maxLength: typeof x.max == "number" ? x.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ r(
        h,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": i,
          "aria-describedby": o,
          onChange: (D) => n(D.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ r(
        d,
        {
          id: c,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": i,
          "aria-describedby": o,
          min: x.min,
          max: x.max,
          step: x.step ?? "any",
          onChange: (D) => n(Ir(D.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ r(q.DatePicker, { id: c, value: typeof t == "string" ? t : null, invalid: i, "aria-describedby": o, onChange: n });
    case "toggle":
      return /* @__PURE__ */ r(C, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (D) => n(D) });
    case "select":
    case "entries":
    case "terms": {
      const D = pe(e), I = e.type !== "select";
      if (x.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), P = (R, B) => {
          const G = B ? [...L, R] : L.filter(($) => $ !== R);
          n(I ? G.map(Number) : G);
        };
        return /* @__PURE__ */ r("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: D.map((R) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ r(f, { checked: L.includes(R.value), onCheckedChange: (B) => P(R.value, B === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const O = Array.isArray(t) ? t[0] : t;
      if (x.display === "radio")
        return /* @__PURE__ */ r("div", { role: "radiogroup", "aria-labelledby": `${c}-label`, "aria-describedby": o, "aria-invalid": i, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: D.map((L) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ r(
            "input",
            {
              type: "radio",
              name: c,
              value: L.value,
              checked: String(O ?? "") === L.value,
              onChange: () => n(ye(ie(L.value), I)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ r("span", { className: "cm:font-medium cm:leading-5", children: L.label }),
            L.hint && /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: L.hint })
          ] })
        ] }, L.value)) });
      const _ = Fr(O, D);
      return /* @__PURE__ */ u(y, { value: _, onValueChange: (L) => n(ye(L, I)), children: [
        /* @__PURE__ */ r(w, { id: c, className: "cm:w-full", "aria-invalid": i, "aria-describedby": o, children: /* @__PURE__ */ r(T, { placeholder: "—" }) }),
        /* @__PURE__ */ u(v, { children: [
          (!e.required || _ === Q) && /* @__PURE__ */ r(M, { value: Q, children: "—" }),
          D.map((L) => /* @__PURE__ */ u(M, { value: ie(L.value), children: [
            L.label,
            L.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: L.hint })
          ] }, L.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ r(
        N,
        {
          id: c,
          value: t ?? null,
          multiple: x.multiple === !0,
          max: x.max,
          invalid: i,
          types: Array.isArray(x.types) ? x.types : x.image_only ? ["image"] : void 0,
          onChange: (D) => n(D)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ r(
        b,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: i,
          labelledBy: `${c}-label`,
          onChange: (D) => n(D ?? "")
        }
      );
    case "group":
      return x.per_language === !0 ? /* @__PURE__ */ r(wc, { field: e, value: t, onChange: n, path: s, errors: a }) : /* @__PURE__ */ r(se, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: s, scope: m, onChange: (D) => n(D) });
    case "repeater":
      return /* @__PURE__ */ r(xc, { field: e, value: t, onChange: n, path: s, errors: a, label: p, scope: m });
    default:
      return /* @__PURE__ */ r(
        d,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": i,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: x.placeholder,
          onChange: (D) => n(D.target.value)
        }
      );
  }
}
const Ze = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Ze(t)));
function xc({ field: e, value: t, onChange: n, path: c, errors: s, label: a, scope: o = {} }) {
  const { Button: p } = q, m = Array.isArray(t) ? t : [], d = ae([]), h = ae(0);
  for (; d.current.length < m.length; ) d.current.push(h.current++);
  d.current.length = m.length;
  const [C, N] = me(() => /* @__PURE__ */ new Set()), b = (M, i) => {
    d.current = i, n(M);
  }, f = () => Object.fromEntries((e.fields ?? []).map((M) => [M.handle, M.config?.default !== void 0 ? M.config.default : M.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, w = (M) => /^[aeiou]/i.test(M) ? "an" : "a", T = typeof e.config?.max == "number" ? e.config.max : null, v = (M, i) => M.map((x, E) => E === i - 1 ? M[i] : E === i ? M[i - 1] : x);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-2", children: [
    m.map((M, i) => {
      const x = d.current[i], E = `${c}.${i}`, D = Object.keys(s).some((j) => j === E || j.startsWith(`${E}.`)), I = e.config?.summary_targets, O = typeof I == "string" ? M[I] : null, _ = Array.isArray(O) ? O.flatMap((j) => typeof j?.label == "string" && j.label ? [j.label] : []) : [], P = (_.length > 1 ? `${_[0]} +${_.length - 1}` : _[0]) ?? q.cardSummary(he(e.fields ?? [], M, o, re)), R = D || C.has(x) || P === "", B = P || (Ze(M) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${i + 1}` : g("New :item", { item: y ?? a.toLowerCase() })), G = `${i + 1}. ${B.split(" · ")[0]}`, $ = () => N((j) => {
        const U = new Set(j);
        return R ? U.delete(x) : U.add(x), U;
      }), V = `${E.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: H("cm:rounded-lg cm:border cm:bg-card", D && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": R,
              "aria-controls": V,
              onClick: $,
              disabled: D || P === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !R && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  i + 1,
                  "."
                ] }),
                /* @__PURE__ */ r("span", { className: "cm:truncate cm:font-medium", children: B })
              ]
            }
          ),
          /* @__PURE__ */ r(
            p,
            {
              type: "button",
              size: "icon",
              variant: "ghost",
              className: "cm:size-8 cm:shrink-0",
              disabled: i === 0,
              title: g("Move up"),
              "aria-label": g("Move :name up", { name: G }),
              onClick: () => b(v(m, i), v(d.current, i)),
              children: /* @__PURE__ */ r(jr, {})
            }
          ),
          /* @__PURE__ */ r(je, { name: G, onClick: () => b(m.filter((j, U) => U !== i), d.current.filter((j, U) => U !== i)) })
        ] }),
        /* @__PURE__ */ r("div", { id: V, hidden: !R, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ r(
          se,
          {
            fields: e.fields ?? [],
            values: M,
            errors: s,
            pathPrefix: E,
            scope: o,
            onChange: (j) => b(m.map((U, Ke) => Ke === i ? j : U), d.current)
          }
        ) })
      ] }, x);
    }),
    /* @__PURE__ */ r("div", { children: /* @__PURE__ */ r(
      p,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: T !== null && m.length >= T,
        onClick: () => {
          const M = h.current++;
          N((i) => new Set(i).add(M)), b([...m, f()], [...d.current, M]);
        },
        children: y ? g(w(y) === "an" ? g("Add an :item") : g("Add a :item"), { item: y }) : g("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function wc({ field: e, value: t, onChange: n, path: c, errors: s }) {
  const { LanguageTabs: a } = q, o = t ?? {}, p = e.fields ?? [], m = String(e.config?.main ?? p[0]?.handle ?? ""), d = (b) => Object.keys(s).some((f) => f === `${c}.${b}` || f.startsWith(`${c}.${b}.`)), [h, C] = me(() => p.find((b) => d(b.handle))?.handle ?? m), N = (b) => o[b] === null || o[b] === void 0 || o[b] === "";
  return /* @__PURE__ */ r(
    a,
    {
      value: h,
      onValueChange: C,
      label: e.label,
      languages: p.map((b) => ({
        code: b.handle,
        name: b.label,
        main: b.handle === m,
        missing: b.handle !== m && N(b.handle),
        status: d(b.handle) ? { tone: "warning", label: g("Has an error") } : void 0
      })),
      children: (b) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ r(
          se,
          {
            fields: p.filter((f) => f.handle === b),
            values: o,
            errors: s,
            pathPrefix: c,
            section: p.find((f) => f.handle === b)?.label ?? null,
            onChange: (f) => n(f)
          }
        )
      )
    }
  );
}
function Sc(e, t = {}) {
  if (typeof e != "string")
    return { ...t, ...e, title: e.title || t.title || "" };
  const n = e.trim(), c = /^([^?]+\?)\s+(\S[\s\S]*)$/.exec(n);
  return c ? { ...t, title: c[1], description: c[2] } : n.endsWith("?") || !t.title ? { ...t, title: n, description: t.description ?? null } : { ...t, title: t.title, description: n };
}
function Cc(e) {
  let t = null;
  return {
    ask(n) {
      const c = t;
      return t = null, c?.(!1), new Promise((s) => {
        t = s, e(n);
      });
    },
    settle(n) {
      const c = t;
      t = null, e(null), c?.(n);
    },
    get pending() {
      return t !== null;
    }
  };
}
function Nc() {
  const e = document.activeElement instanceof HTMLElement ? document.activeElement : null, n = e?.closest('[role="menu"]')?.getAttribute("aria-labelledby");
  return n ? document.getElementById(n) ?? e : e;
}
function kc() {
  const { Button: e, Dialog: t, DialogContent: n, DialogDescription: c, DialogFooter: s, DialogHeader: a, DialogTitle: o } = F, [p, m] = S.useState(!1), [d, h] = S.useState(null), C = S.useRef(null), N = S.useRef(null), b = S.useRef(null), f = S.useMemo(() => Cc((v) => {
    m(v !== null), v && h(v);
  }), []);
  S.useEffect(() => () => f.settle(!1), [f]);
  const y = S.useCallback((v, M = {}) => (C.current = Nc(), f.ask(Sc(v, { title: g("Are you sure?"), ...M }))), [f]), w = d?.description ? void 0 : { "aria-describedby": void 0 }, T = /* @__PURE__ */ r(t, { open: p, onOpenChange: (v) => {
    v || f.settle(!1);
  }, children: /* @__PURE__ */ u(
    n,
    {
      role: "alertdialog",
      showCloseButton: !1,
      "data-commerce-confirm": "",
      ...w,
      onInteractOutside: (v) => v.preventDefault(),
      onOpenAutoFocus: (v) => {
        v.preventDefault(), (d?.destructive ? N : b).current?.focus();
      },
      onCloseAutoFocus: (v) => {
        v.preventDefault(), C.current?.isConnected && C.current.focus();
      },
      children: [
        /* @__PURE__ */ u(a, { className: "cm:gap-1.5", children: [
          /* @__PURE__ */ r(o, { className: "cm:leading-snug", children: d?.title }),
          d?.description && /* @__PURE__ */ r(c, { children: d.description })
        ] }),
        /* @__PURE__ */ u(s, { children: [
          /* @__PURE__ */ r(e, { ref: N, type: "button", variant: "outline", onClick: () => f.settle(!1), children: d?.cancelLabel || g("Cancel") }),
          /* @__PURE__ */ r(e, { ref: b, type: "button", variant: d?.destructive ? "destructive" : "default", onClick: () => f.settle(!0), children: d?.confirmLabel || g("Continue") })
        ] })
      ]
    }
  ) });
  return [y, T];
}
function Tc(e, t, n, c) {
  const s = S.useRef(n ?? null), [a, o] = S.useState(0), [p, m] = S.useState(0), d = e.errors.version, h = () => {
    s.current = n ?? null, e.setData(t), e.setDefaults(t), e.clearErrors(), o((C) => C + 1);
  };
  return S.useEffect(() => {
    n && s.current && n !== s.current && !e.isDirty && !e.processing && !d && h();
  }, [n, e.isDirty, e.processing]), {
    round: a,
    version: () => s.current,
    saved: (C) => {
      s.current = c(C.props) ?? null;
    },
    refused: (C) => {
      C.version && m((N) => N + 1);
    },
    notice: (C) => d ? /* @__PURE__ */ r(
      $c,
      {
        message: d,
        processing: e.processing,
        onLoadTheirs: h,
        onSaveMine: () => {
          s.current = n ?? null, C();
        }
      },
      p
    ) : null
  };
}
function $c({ message: e, processing: t, onSaveMine: n, onLoadTheirs: c }) {
  const { Button: s } = F, [a, o] = kc(), p = S.useRef(null);
  return S.useEffect(() => {
    p.current?.scrollIntoView({ block: "center" });
  }, []), /* @__PURE__ */ u("div", { ref: p, role: "alert", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-lg cm:border cm:border-destructive cm:p-3 cm:text-sm cm:text-destructive", children: [
    /* @__PURE__ */ r("span", { children: e }),
    /* @__PURE__ */ u("span", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
      /* @__PURE__ */ r(s, { type: "button", variant: "outline", size: "sm", className: "cm:text-foreground", onClick: c, children: g("Load theirs") }),
      /* @__PURE__ */ r(s, { type: "button", variant: "destructive", size: "sm", disabled: t, onClick: async () => {
        await a({ title: g("Save your version over theirs?"), description: g("Their changes are replaced."), confirmLabel: g("Save mine anyway"), destructive: !0 }) && n();
      }, children: g("Save mine anyway") })
    ] }),
    o
  ] });
}
function Mc({ form: e, id: t, storageKey: n, footer: c, onProcessing: s }) {
  const { Button: a, Card: o, CardContent: p, CollapsibleCard: m, CollapsibleCardGroup: d, useUnsavedChanges: h } = F, C = F.cardSummary, N = J.useForm({ values: e.values }), { data: b, setData: f, errors: y, processing: w, isDirty: T, ...v } = N, M = Tc(N, { values: e.values }, e.version, (_) => _.form?.version), i = S.useRef(!1), x = () => {
    i.current || (i.current = !0, v.transform((_) => ({ ..._, version: M.version() })), v[e.method](e.action, { preserveScroll: !0, onSuccess: M.saved, onError: M.refused, onFinish: () => {
      i.current = !1;
    } }));
  };
  S.useEffect(() => s?.(w), [w, s]), h(T, x);
  const E = e.fields, D = e.sections?.length ? e.sections : [{ title: null, description: null, fields: E.map((_) => _.handle) }], I = Object.keys(y), O = (_, L = null) => /* @__PURE__ */ r(
    se,
    {
      fields: E.filter((P) => _.includes(P.handle)),
      values: b.values,
      errors: y,
      pathPrefix: "values",
      section: L,
      onChange: (P) => f("values", P)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (_) => {
    _.preventDefault(), x();
  }, children: [
    M.notice(x),
    y.section && /* @__PURE__ */ r("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ r(d, { className: "cm:gap-6", children: D.map((_, L) => _.title === null ? /* @__PURE__ */ r(o, { children: /* @__PURE__ */ r(p, { children: O(_.fields) }) }, `untitled-${L}`) : /* @__PURE__ */ r(
      m,
      {
        title: _.title,
        description: _.description ?? void 0,
        summary: C(he(E.filter((P) => _.fields.includes(P.handle)), b.values)) || void 0,
        storageKey: n ? `${n}:${_.title}` : void 0,
        hasErrors: _.fields.some((P) => I.some((R) => R === `values.${P}` || R.startsWith(`values.${P}.`))),
        children: O(_.fields, _.title)
      },
      _.title
    )) }, M.round),
    (t === void 0 || c) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ r(a, { type: "submit", disabled: w, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Ge({ items: e, current: t, label: n = g("Sections") }) {
  const { Link: c } = J;
  return /* @__PURE__ */ r("nav", { "aria-label": n, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((s) => /* @__PURE__ */ r(
    c,
    {
      href: K(s.href),
      "aria-current": s.key === t ? "page" : void 0,
      className: H(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        s.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: s.label
    },
    s.key
  )) });
}
function Ec({ sections: e, current: t, title: n, description: c, primary: s, parent: a, children: o }) {
  ge();
  const p = a ? { label: a.label, href: K(a.href) } : void 0;
  return Dr([{ label: g("Shop"), href: K("commerce") }, { label: g("Store settings"), href: K("commerce/settings") }, ...p ? [p] : [], { label: n }]), /* @__PURE__ */ u(Dc, { settingsNavigation: { sections: e, current: t }, children: [
    /* @__PURE__ */ r(qe, { title: n, description: c, primary: s, back: p }),
    o
  ] });
}
function Dc({ settingsNavigation: e, children: t }) {
  if (!e) return /* @__PURE__ */ r(ue, { children: t });
  const { sections: n, current: c } = e, s = /* @__PURE__ */ r(Ge, { items: n, current: c, label: g("Store settings") });
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ r("div", { className: "cm:hidden cm:lg:block", children: n.length === 1 ? s : /* @__PURE__ */ r(F.SettingsNav, { items: n.map(({ key: a, label: o, href: p }) => ({ key: a, label: o, url: p })), current: c }) }),
    /* @__PURE__ */ u("details", { className: "cm:lg:hidden", children: [
      /* @__PURE__ */ r("summary", { className: "cm:cursor-pointer cm:py-2.5 cm:text-sm cm:font-medium", children: g("Store settings") }),
      s
    ] }, c),
    /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: t })
  ] });
}
const _c = {
  ok: "success",
  success: "success",
  warning: "warning",
  error: "destructive",
  danger: "destructive",
  outline: "outline"
};
function Lc({ tone: e = "neutral", children: t }) {
  const { Badge: n } = de;
  return /* @__PURE__ */ r(n, { variant: _c[e] ?? "secondary", children: t });
}
function Pc() {
  Object.assign(ne.components, { AdminCard: lc, CardFolds: ac, Chart: dc, EmptyState: uc, KpiCard: gc, MoneyInput: ze, PageHeader: qe, SchemaFormView: Mc, SectionNav: Ge, SettingsLayout: Ec, StatusBadge: Lc });
}
Je();
Pc();
nc();
Pr();
export {
  Rc as $,
  lc as A,
  Hc as B,
  ac as C,
  je as D,
  uc as E,
  ue as F,
  se as G,
  ve as H,
  Be as I,
  H as J,
  gc as K,
  Ec as L,
  ze as M,
  Uc as N,
  Vc as O,
  qe as P,
  Dc as Q,
  S as R,
  Lc as S,
  Ue as T,
  me as U,
  Dt as V,
  ae as W,
  de as X,
  Pe as Y,
  Oc as Z,
  Wc as _,
  Dr as a,
  jr as a0,
  jc as a1,
  zc as a2,
  qc as a3,
  Bc as a4,
  $r as a5,
  es as a6,
  Kc as a7,
  Qc as a8,
  Fc as a9,
  Zc as aa,
  Gc as ab,
  vt as ac,
  yt as ad,
  Or as ae,
  ft as af,
  $t as ag,
  gt as ah,
  ht as ai,
  Vt as aj,
  Ft as ak,
  Tt as al,
  Pt as am,
  It as an,
  wt as ao,
  rt as ap,
  tt as aq,
  nt as ar,
  st as as,
  K as b,
  r as c,
  F as d,
  Tc as e,
  Yc as f,
  kc as g,
  ns as h,
  J as i,
  u as j,
  pc as k,
  Xc as l,
  Ic as m,
  ne as n,
  ts as o,
  Ee as p,
  dc as q,
  re as r,
  Jc as s,
  g as t,
  ge as u,
  Ac as v,
  xe as w,
  Nc as x,
  ce as y,
  Mc as z
};
