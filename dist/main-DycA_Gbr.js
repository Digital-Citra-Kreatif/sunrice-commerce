const Se = { symbol: "Rp", position: "left", space: !0, thousands: ".", decimal: ",", decimals: 0 };
let Y = Se;
function Qe(e) {
  Y = { ...Se, ...e ?? {} };
}
function Xe() {
  return Y;
}
const Ne = " ";
function re(e, t = Y) {
  const n = e < 0, c = Math.abs(Math.round(e)), s = 10 ** t.decimals, a = Math.floor(c / s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % s).padStart(t.decimals, "0") : "", p = a + o, m = t.space ? Ne : "", d = t.position === "left" ? `${t.symbol}${m}${p}` : `${p}${m}${t.symbol}`;
  return n ? `-${d}` : d;
}
const Ye = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function Pc(e, t = Y) {
  const n = Math.abs(e) / 10 ** t.decimals;
  if (n < 1e3)
    return re(e, t);
  const c = Ye.format(n), s = t.space ? Ne : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${s}${c}` : `${c}${s}${t.symbol}`);
}
function ke(e, t = Y) {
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
  parseMoney: ke,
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
const et = k.Activity, tt = k.Children, nt = k.Component, rt = k.Fragment, ct = k.Profiler, st = k.PureComponent, ot = k.StrictMode, at = k.Suspense, it = k.ViewTransition, lt = k.act, mt = k.addTransitionType, dt = k.cache, ut = k.cacheSignal, pt = k.captureOwnerStack, ht = k.cloneElement, gt = k.createContext, ft = k.createElement, bt = k.createRef, yt = k.forwardRef, vt = k.isValidElement, xt = k.lazy, wt = k.memo, Ct = k.startTransition, St = k.unstable_useCacheRefresh, Nt = k.use, kt = k.useActionState, Tt = k.useCallback, $t = k.useContext, Mt = k.useDebugValue, Et = k.useDeferredValue, Dt = k.useEffect, _t = k.useEffectEvent, Lt = k.useId, Pt = k.useImperativeHandle, At = k.useInsertionEffect, It = k.useLayoutEffect, Ft = k.useMemo, Rt = k.useOptimistic, Ot = k.useReducer, ae = k.useRef, me = k.useState, jt = k.useSyncExternalStore, zt = k.useTransition, Vt = k.version, Ht = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  startTransition: Ct,
  unstable_useCacheRefresh: St,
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
  version: Vt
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
const Gt = l.Badge, Kt = l.Button, Qt = l.Card, Xt = l.CardContent, Yt = l.CardDescription, Jt = l.CardFooter, en = l.CardHeader, tn = l.cardSummary, nn = l.CardTitle, rn = l.Checkbox, cn = l.CodeEditor, sn = l.CollapsibleCard, on = l.CollapsibleCardGroup, an = l.Command, ln = l.CommandEmpty, mn = l.CommandGroup, dn = l.CommandInput, un = l.CommandItem, pn = l.CommandList, hn = l.CommandSeparator, gn = l.DatePicker, fn = l.DeveloperHelp, bn = l.Dialog, yn = l.DialogContent, vn = l.DialogDescription, xn = l.DialogFooter, wn = l.DialogHeader, Cn = l.DialogTitle, Sn = l.DialogTrigger, Nn = l.DropdownMenu, kn = l.DropdownMenuCheckboxItem, Tn = l.DropdownMenuContent, $n = l.DropdownMenuItem, Mn = l.DropdownMenuLabel, En = l.DropdownMenuSeparator, Dn = l.DropdownMenuTrigger, _n = l.FormSections, Ln = l.Input, Pn = l.KeptEditsNotice, An = l.Label, In = l.LanguageTabs, Fn = l.LinkAttributes, Rn = l.LinkSourcePicker, On = l.ListFooter, jn = l.MediaPickerInput, zn = l.moveItem, Vn = l.NothingMatches, Hn = l.PageHeader, Bn = l.Popover, Un = l.PopoverAnchor, Wn = l.PopoverContent, qn = l.PopoverTrigger, Zn = l.registerCommandSource, Gn = l.RichTextEditor, Kn = l.SearchInput, Qn = l.Select, Xn = l.SelectContent, Yn = l.SelectItem, Jn = l.SelectTrigger, er = l.SelectValue, tr = l.Separator, nr = l.SettingsLayout, rr = l.SettingsNav, cr = l.Skeleton, sr = l.SortableHandle, or = l.SortableList, ar = l.Switch, ir = l.Table, lr = l.TableBody, mr = l.TableCell, dr = l.TableHead, ur = l.TableHeader, pr = l.TableRow, hr = l.Tabs, gr = l.TabsContent, fr = l.TabsList, br = l.TabsTrigger, yr = l.Textarea, vr = l.Tooltip, xr = l.TooltipContent, wr = l.TooltipTrigger, Cr = l.toast, Sr = l.TrashBanner, Nr = l.TrashHint, kr = l.TrashTitle, Te = l.useBreadcrumbs, Tr = l.useEditLock, $r = l.useTablePreferences, Mr = l.useUnsavedChanges, Er = l.ViewingNotice, de = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  DialogTitle: Cn,
  DialogTrigger: Sn,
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
  NothingMatches: Vn,
  PageHeader: Hn,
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
  TrashBanner: Sr,
  TrashHint: Nr,
  TrashTitle: kr,
  ViewingNotice: Er,
  cardSummary: tn,
  moveItem: zn,
  registerCommandSource: Zn,
  toast: Cr,
  useBreadcrumbs: Te,
  useEditLock: Tr,
  useTablePreferences: $r,
  useUnsavedChanges: Mr
}, Symbol.toStringTag, { value: "Module" })), ge = 3, $e = () => window.Sunrice, C = Ht, F = de, J = {
  router: Wt,
  Link: Ut,
  Head: Bt,
  usePage: Zt,
  useForm: qt
}, Ac = F.toast, Dr = Te;
function g(e, t) {
  const n = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof n == "string")
    return n;
  let c = e;
  for (const s of Object.keys(t ?? {}).sort((a, o) => o.length - a.length))
    c = c.replaceAll(`:${s}`, String(t?.[s] ?? ""));
  return c;
}
function Me() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function Q(e = "") {
  return e.startsWith("/") ? e : $e().adminUrl(e);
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
  const t = $e();
  if (t.version !== ge)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ge}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [n, c] of Object.entries(e))
    t.registerPageLoader(n, c);
}
const Lr = {
  "Commerce/Confirmations/Index": () => import("./Index-B67vOwB3.js"),
  "Commerce/Customers/Show": () => import("./Show-DNjCa0SR.js"),
  "Commerce/Dashboard": () => import("./Dashboard-D9JdP65U.js"),
  "Commerce/Inventory/Index": () => import("./Index-Dz8Mm-Y8.js"),
  "Commerce/Loyalty/Section": () => import("./Section-YZY4HmSH.js"),
  "Commerce/Loyalty/Show": () => import("./Show-D4NtI_7K.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-DWeOzxr3.js"),
  "Commerce/Marketing/Report": () => import("./Report-B1Pt326f.js"),
  "Commerce/Orders/Editor": () => import("./Editor-AZyR-zmv.js"),
  "Commerce/Orders/Show": () => import("./Show-B2QEmpQ6.js"),
  "Commerce/Products/Index": () => import("./Index-CgtHtSq_.js"),
  "Commerce/Products/Import": () => import("./Import-BXVZWobm.js"),
  "Commerce/Reports/Show": () => import("./Show-CtBEgABW.js"),
  "Commerce/Settings/Section": () => import("./Section-CiyFYcBs.js"),
  "Commerce/Settings/Emails": () => import("./Emails-BRerKQ9m.js"),
  "Commerce/Settings/Features": () => import("./Features-Bs66VWgB.js"),
  "Commerce/Settings/Payments": () => import("./Payments-BE05Id9c.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-Dd6wArVm.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-Cm02gYU4.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-D4aGBnIN.js")
};
function Pr() {
  _r(Lr);
}
const ee = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!ee)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ee = ee.Fragment, r = ee.jsx, u = ee.jsxs;
ee.jsx;
const fe = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function De(e, t) {
  const n = e.condition;
  if (!n) return !0;
  const c = "rules" in n ? n.rules : [n];
  if (c.length === 0) return !0;
  const s = c.map((a) => {
    const o = t?.[a.field], p = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), m = (Array.isArray(o) ? o : [o]).map(fe).includes(fe(a.value));
    return a.operator === "equals" ? m : a.operator === "not_equals" ? !m : a.operator === "filled" ? p : !p;
  });
  return "rules" in n && n.match === "any" ? s.includes(!0) : !s.includes(!1);
}
function ue(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((n) => {
    if (typeof n != "object" || n === null) return { value: String(n), label: String(n) };
    const c = n, s = typeof c.hint == "string" && c.hint !== "" ? c.hint : void 0;
    return { value: String(c.value), label: String(c.label ?? c.value), ...s ? { hint: s } : {} };
  }) : [];
}
function Ic(e) {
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
const G = "__none", _e = "__empty", ie = (e) => e === "" ? _e : e;
function Fr(e, t) {
  return e == null || e === "" && !t.some((n) => n.value === "") ? G : ie(String(e));
}
function be(e, t) {
  return e === G ? null : e === _e ? "" : t ? Number(e) : e;
}
const Rr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function pe(e, t, n = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const s = { ...n, ...t };
  return e.filter((a) => De(a, s) && !Rr.has(a.type) && !a.config?.secret).flatMap((a) => {
    const o = t[a.handle];
    if (a.type === "group") return pe(a.fields ?? [], o, s, c);
    if (a.type === "commerce_region") {
      const h = o && typeof o == "object" ? o.label : null;
      return typeof h == "string" && h !== "" ? [h] : [];
    }
    const p = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", m = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", d = a.type === "commerce_money" && typeof o == "number" ? c(o) : o;
    if (a.type === "commerce_money" || (p || m) && o !== null && o !== void 0 && o !== "")
      return [d == null || d === "" ? d : `${p}${String(d)}${m}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const h = ue(a), S = (N) => h.find((b) => b.value === String(N))?.label ?? N;
      return [Array.isArray(o) ? o.map(S).join(", ") : o == null ? o : S(o)];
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
function V(...e) {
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
const Fc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ r("path", { d: "M9 3v18M15 3v18" })
] }), Rc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), jr = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), Oc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), jc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), Pe = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M18 6 6 18M6 6l12 12" }) }), zc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }), Vc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ r("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), Hc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "5", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "19", cy: "12", r: "1" })
] }), Bc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "19", r: "1" })
] }), Uc = (e) => /* @__PURE__ */ r(z, { ...e, children: /* @__PURE__ */ r("path", { d: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" }) }), Wc = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ r("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }),
  /* @__PURE__ */ r("path", { d: "M3 3v5h5" })
] });
function zr(e, t) {
  const n = e.trim();
  return t ? n.toUpperCase() : n;
}
function Vr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((n) => String(n).trim()).filter((n) => n !== "");
}
function Ae({ field: e, value: t, onChange: n, errors: c, id: s, describedBy: a }) {
  const { Button: o, Popover: p, PopoverAnchor: m, PopoverContent: d, PopoverTrigger: h, Command: S, CommandEmpty: N, CommandInput: b, CommandItem: f, CommandList: y } = F, x = e.config ?? {}, $ = ue(e), w = x.creatable !== !1, M = x.uppercase === !0, i = Vr(t), [v, E] = C.useState(!1), [D, I] = C.useState(""), O = (T) => $.find((H) => H.value === T), _ = (T) => O(T)?.label ?? T, L = (T) => $.filter((H) => H.label.toLowerCase() === _(T).toLowerCase()).length > 1, P = zr(D, M), R = P === "" || $.some((T) => T.value.toLowerCase() === P.toLowerCase() || T.label.toLowerCase() === P.toLowerCase()), B = (T) => n(i.includes(T) ? i.filter((H) => H !== T) : [...i, T]), Z = () => {
    P !== "" && !i.includes(P) && n([...i, P]), I("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: v, onOpenChange: (T) => {
      E(T), T || I("");
    }, children: [
      /* @__PURE__ */ r(m, { asChild: !0, children: /* @__PURE__ */ u("div", { className: V(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        i.map((T) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          _(T),
          L(T) && O(T)?.hint && /* @__PURE__ */ r("span", { className: "cm:font-normal cm:text-muted-foreground", children: O(T)?.hint }),
          /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              "aria-label": g("Remove :name", { name: _(T) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => B(T),
              children: /* @__PURE__ */ r(Pe, { className: "cm:size-3" })
            }
          )
        ] }, T)),
        /* @__PURE__ */ r(h, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: s,
            type: "button",
            role: "combobox",
            "aria-expanded": v,
            "aria-invalid": !!c?.[""],
            "aria-describedby": a,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: i.length === 0 ? String(x.placeholder ?? g("Choose…")) : g("Add…") }),
              /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ r(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(S, { children: [
        /* @__PURE__ */ r(b, { placeholder: typeof x.input_placeholder == "string" ? x.input_placeholder : g(w ? "Search or add…" : "Search…"), value: D, onValueChange: I }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ r(N, { children: w && $.length === 0 ? g("Type to add.") : g(w && P !== "" ? "Not in the list." : "Nothing found.") }),
          w && !R && !i.includes(P) && /* @__PURE__ */ r(f, { value: `__add ${P}`, keywords: [D], onSelect: Z, children: /* @__PURE__ */ r("span", { className: "cm:truncate", children: g("Add “:value”", { value: P }) }) }),
          [...$, ...i.filter((T) => !$.some((H) => H.value === T)).map((T) => ({ value: T, label: T }))].map((T) => /* @__PURE__ */ u(f, { value: `${T.label} ${T.hint ?? ""} ${T.value}`, onSelect: () => {
            B(T.value), I("");
          }, children: [
            /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: V("cm:size-4", i.includes(T.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ r("span", { className: "cm:truncate", children: T.label }),
            T.hint && /* @__PURE__ */ r("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: T.hint })
          ] }, T.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ r("div", { children: /* @__PURE__ */ r(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => n([]), children: g("Clear all") }) })
  ] });
}
const Ie = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let X = { weight: "g", dimension: "mm" };
function Hr(e) {
  X = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : X.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : X.dimension
  };
}
const qc = () => X.weight, Zc = () => X.dimension;
function Gc(e, t) {
  return e === null ? "" : String(Number((e / Ie[t]).toFixed(6)));
}
function Kc(e, t) {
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
function ye(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let q = {};
function Br(e, t, n) {
  q = { timeZone: e || void 0, label: t || void 0, locale: n || void 0 };
}
const Fe = { day: "numeric", month: "short", year: "numeric" }, Ur = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
function ve(e = q.locale) {
  return e === "en" ? "en-GB" : e;
}
function Re(e, t, n = q.timeZone) {
  if (!e) return "—";
  const c = /^\d{4}-\d{2}-\d{2}$/.test(e), s = new Date(e);
  if (Number.isNaN(s.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(ve(), { ...t, timeZone: c ? "UTC" : n }).format(s);
  } catch {
    return new Intl.DateTimeFormat(ve(), t).format(s);
  }
}
function Qc(e, t) {
  return Re(e, { ...Fe, ...Ur }, t ?? q.timeZone);
}
function Xc(e, t, n = Fe) {
  return Re(e, n, q.timeZone);
}
function Yc() {
  return q.timeZone;
}
function Wr(e, t, n = (/* @__PURE__ */ new Date()).getFullYear()) {
  if (e === t) return !0;
  const [c, s] = [e, t].map((a) => new Intl.DateTimeFormat("en-GB", { timeZone: a, dateStyle: "short", timeStyle: "short" }));
  return Array.from({ length: 53 }, (a, o) => Date.UTC(n, 0, 1 + o * 7, 12)).every((a) => c.format(a) === s.format(a));
}
function Jc(e = new Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const t = q.timeZone;
  if (!t) return null;
  try {
    if (Wr(t, e)) return null;
  } catch {
  }
  return { city: t.includes("/") ? t.split("/").pop().replace(/_/g, " ") : null, label: q.label ?? t };
}
function he() {
  const { props: e } = J.usePage(), t = e.commerce ?? {};
  return Qe(t.currency), Hr(t.units), Br(t.timezone, t.timezone_label, Me()), t;
}
function Oe({ value: e, onChange: t, id: n }) {
  const { Label: c } = F, { timezone: s, timezone_label: a } = he(), o = a ? ` (${a})` : "", p = { start: e?.start ?? null, end: e?.end ?? null };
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
            onChange: (m) => t({ ...p, start: ye(m ?? "") })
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
            onChange: (m) => t({ ...p, end: ye(m ?? "") })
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
  const { MediaPickerInput: a, SortableList: o, SortableHandle: p } = F, m = Array.isArray(n) ? n : [], [d, h] = C.useState({}), [S, N] = C.useState(!1), b = m.filter((x) => !d[x]).join(","), f = typeof e.config?.max == "number" ? e.config.max : null;
  C.useEffect(() => {
    if (!b) return;
    const x = new AbortController(), $ = new URLSearchParams();
    return b.split(",").forEach((w) => $.append("ids[]", w)), ce(`${Q("media/picker")}?${$}`, { signal: x.signal }).then(({ items: w }) => {
      x.signal.aborted || (h((M) => ({ ...M, ...Object.fromEntries(w.map((i) => [i.id, i])) })), N(!1));
    }).catch(() => {
      x.signal.aborted || N(!0);
    }), () => x.abort();
  }, [b]);
  const y = (x) => d[x]?.title || d[x]?.filename || g("Image #:id", { id: x });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ r(o, { items: m, getId: String, getLabel: y, onReorder: s, className: "cm:grid cm:gap-2", children: (x, { handle: $ }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ r(p, { ...$, label: g("Move :name", { name: y(x) }) }),
      d[x]?.thumbnail && /* @__PURE__ */ r("img", { src: d[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ r("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: y(x) }),
      m[0] === x && /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Cover") }),
      /* @__PURE__ */ r(je, { name: y(x), onClick: () => s(m.filter((w) => w !== x)) })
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
        onChange: (x) => s(Array.from(/* @__PURE__ */ new Set([...m, ...x ?? []])))
      }
    ),
    S && /* @__PURE__ */ r("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: g("Image previews could not be loaded.") })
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
  const { Input: d } = F, h = (w) => w == null ? "" : re(w).replace(/^[^\d-]+|[^\d]+$/g, ""), [S, N] = C.useState(h(e)), [b, f] = C.useState(!1);
  C.useEffect(() => {
    b || N(h(e));
  }, [e, b]);
  const y = Xe(), x = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, $ = /* @__PURE__ */ r(
    d,
    {
      id: n,
      "aria-label": m,
      inputMode: "decimal",
      value: S,
      placeholder: c,
      "aria-invalid": a || void 0,
      "aria-describedby": p,
      className: o ? "cm:tabular-nums" : void 0,
      style: o ? x : void 0,
      onFocus: () => f(!0),
      onChange: (w) => {
        N(w.target.value);
        const M = w.target.value.trim() === "" ? s ? null : 0 : ke(w.target.value);
        (M !== null || w.target.value.trim() === "") && t(M);
      },
      onBlur: () => {
        f(!1), N(h(e));
      }
    }
  );
  return o ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ r("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    $
  ] }) : $;
}
function Ve({ field: e, value: t, onChange: n, errors: c, id: s }) {
  return he(), /* @__PURE__ */ r(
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
function He({ field: e, value: t, onChange: n, errors: c, id: s }) {
  const { Button: a, Input: o } = F, p = (e.config ?? {}).map ?? {}, [m, d] = C.useState(!1), [h, S] = C.useState(!1), [N, b] = C.useState(!1), f = C.useRef(null), y = C.useRef(null), x = Gr(t);
  return C.useEffect(() => {
    if (!m || !f.current || !p.script) return;
    let $ = !1;
    return S(!1), b(!1), Qr(p.script).then((w) => w.create(f.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: x ?? [-2.5, 118],
      zoom: x ? 17 : 5,
      markerLabel: g("Store pin")
    })).then((w) => {
      if ($) {
        w.destroy();
        return;
      }
      y.current = w, b(!0);
    }).catch(() => {
      $ || S(!0);
    }), () => {
      $ = !0, y.current?.destroy(), y.current = null;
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
          onChange: ($) => n($.target.value === "" ? null : $.target.value)
        }
      ),
      p.script && /* @__PURE__ */ r(a, { type: "button", variant: "outline", size: "sm", "aria-expanded": m, onClick: () => d(!m), children: g(m ? "Close map" : "Pick on map") }),
      x && /* @__PURE__ */ r("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${x.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: g("Open in Google Maps") })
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
const xe = [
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
  const { Label: s, Select: a, SelectTrigger: o, SelectValue: p, SelectContent: m, SelectItem: d } = F, h = e.config ?? {}, S = String(h.api ?? ""), N = Xr[h.depth ?? "district"] ?? 3, b = h.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = xe.slice(0, N), [x, $] = C.useState({}), w = [null, f.province_code, f.city_code, f.district_code];
  C.useEffect(() => {
    f.country !== "ID" || !S || y.forEach((i, v) => {
      const E = w[v];
      v > 0 && !E || Yr(S, E).then((D) => $((I) => ({ ...I, [i.key]: D })));
    });
  }, [S, f.country, f.province_code, f.city_code, f.district_code]);
  const M = (i, v) => {
    const E = { ...f };
    E[y[i].key] = v || null, xe.slice(i + 1).forEach((I) => {
      E[I.key] = null;
    });
    const D = y.slice(0, i + 1).map((I) => (x[I.key] ?? []).find((O) => O.code === E[I.key])?.name).filter((I) => !!I);
    E.label = D.length > 0 ? D.reverse().join(", ") : null, n(E);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ r(s, { htmlFor: `${c}-country`, children: g("Country") }),
      /* @__PURE__ */ u(
        a,
        {
          value: f.country,
          onValueChange: (i) => n({ country: i, province_code: null, city_code: null, district_code: null, village_code: null, label: i === "ID" ? null : b.find((v) => v.value === i)?.label ?? i }),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ r(p, {}) }),
            /* @__PURE__ */ r(m, { children: b.map((i) => /* @__PURE__ */ r(d, { value: i.value, children: i.label }, i.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && y.map((i, v) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ r(s, { htmlFor: `${c}-${i.key}`, children: i.label }),
      /* @__PURE__ */ u(
        a,
        {
          value: f[i.key] ?? G,
          disabled: v > 0 && !w[v],
          onValueChange: (E) => M(v, E === G ? "" : E),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ r(p, { placeholder: g("Choose…") }) }),
            /* @__PURE__ */ u(m, { children: [
              /* @__PURE__ */ r(d, { value: G, children: g("Choose…") }),
              (x[i.key] ?? []).map((E) => /* @__PURE__ */ r(d, { value: E.code, children: E.name }, E.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function Ue({ field: e, value: t, onChange: n, id: c }) {
  const { Input: s, Badge: a } = F, o = e.config ?? {}, p = o.single === !0, m = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", d = Array.isArray(t) ? t : [], [h, S] = C.useState(""), [N, b] = C.useState([]), [f, y] = C.useState(!1), [x, $] = C.useState(null);
  C.useEffect(() => {
    if (!f) return;
    const i = new URLSearchParams({ q: h });
    (o.types ?? []).forEach((E) => i.append("types[]", E)), (o.taxonomies ?? []).forEach((E) => i.append("taxonomies[]", E));
    const v = setTimeout(() => ce(`${o.api}?${i}`).then((E) => {
      b(E.data), $(h);
    }).catch(() => {
      b([]), $(h);
    }), 200);
    return () => clearTimeout(v);
  }, [h, f]);
  const w = (i) => d.some((v) => v.type === i.type && v.id === i.id), M = { product: g("Product"), variant: g("Variant"), term: g("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((i) => /* @__PURE__ */ u(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        M[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ r("button", { type: "button", "aria-label": g("Remove :name", { name: i.label }), onClick: () => n(d.filter((v) => !(v.type === i.type && v.id === i.id))), children: "×" })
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
            S(i.target.value), y(!0);
          }
        }
      ),
      f && N.length === 0 && h.trim() !== "" && x === h && /* @__PURE__ */ r("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: g("No matches for “:query”.", { query: h.trim() }) }),
      f && N.length > 0 && /* @__PURE__ */ r("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((i) => /* @__PURE__ */ r("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: w(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (v) => v.preventDefault(),
          onClick: () => {
            const v = { type: i.type, id: i.id, label: i.label };
            n(p ? [v] : [...d, v]), S(""), y(!1);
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
const Jr = C.lazy(() => import("./ProductEditor-DlM7i3fi.js")), ec = (e) => C.createElement(C.Suspense, { fallback: C.createElement(F.Skeleton, { className: "cm:h-64 cm:w-full", "aria-busy": !0 }) }, C.createElement(Jr, e)), tc = {
  commerce_money: Ve,
  commerce_datetime_range: Oe,
  commerce_region: Be,
  commerce_map_point: He,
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
const We = C.createContext(null);
function ac({ page: e, initial: t, children: n }) {
  const [c, s] = C.useState(() => cc(t)), a = C.useRef(c), o = Q(`preferences/${rc(e)}`), p = C.useMemo(() => ({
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
  const { Card: m, CardHeader: d, CardTitle: h, CardContent: S } = F, N = C.useContext(We), [b, f] = C.useState(!0), y = !s || (N ? N.isOpen(e) : b), x = () => N ? N.toggle(e) : f((w) => !w), $ = `card-${e}`;
  return /* @__PURE__ */ u(m, { className: a, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ r(h, { className: "cm:min-w-0 cm:flex-1", children: s ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": y,
          "aria-controls": $,
          onClick: x,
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
            !y && n ? /* @__PURE__ */ u(Ee, { children: [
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
        id: $,
        "data-state": y ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: y ? "1fr" : "0fr", opacity: y ? 1 : 0 },
        children: /* @__PURE__ */ r("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !y, "aria-hidden": !y || void 0, children: /* @__PURE__ */ r(S, { className: `cm:pt-5 ${o ?? ""}`, children: p }) })
      }
    )
  ] });
}
const mc = C.lazy(() => import("./ChartImpl-C2YZNpYo.js"));
function dc(e) {
  const t = /* @__PURE__ */ r("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ r(C.Suspense, { fallback: t, children: /* @__PURE__ */ r(mc, { ...e }) });
}
function uc({ title: e, description: t, action: n }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ r("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ r("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    n && /* @__PURE__ */ r("div", { className: "cm:mt-2", children: n })
  ] });
}
function pc(e, t) {
  return new Intl.NumberFormat(Me(), t).format(e);
}
const hc = (e) => `min(var(--figure), ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function es({ className: e }) {
  const { Card: t, CardContent: n, Skeleton: c } = F;
  return /* @__PURE__ */ r(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(n, { className: "cm:grid cm:gap-1", children: [
    /* @__PURE__ */ r(c, { className: "cm:my-0.5 cm:h-4 cm:w-24" }),
    /* @__PURE__ */ r(c, { className: "cm:my-1 cm:h-6 cm:w-20" }),
    /* @__PURE__ */ r("span", { className: "cm:h-4" })
  ] }) });
}
function gc({ kpi: e, className: t, compact: n = !1 }) {
  const { Card: c, CardContent: s } = F, { Link: a } = J, o = e.change ?? null, p = /* @__PURE__ */ u(s, { className: V("cm:grid cm:gap-1", n ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : void 0), children: [
    /* @__PURE__ */ r("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ r("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ r("span", { className: V("cm:block cm:font-semibold cm:tabular-nums cm:break-words", n ? "cm:[--figure:1.125rem] cm:sm:[--figure:1.5rem]" : "cm:[--figure:1.5rem]"), style: { fontSize: hc(e.value) }, children: e.value }) }),
    o !== null && /* @__PURE__ */ u(
      "span",
      {
        className: V("cm:text-xs cm:font-medium", o > 0 ? "cm:text-emerald-600" : o < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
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
  return /* @__PURE__ */ r(c, { className: V(n && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ r(a, { href: Q(e.href), className: "cm:block", children: p }) : p });
}
function qe({ title: e, description: t, actions: n, primary: c, menu: s, back: a, children: o, trashed: p }) {
  const { Head: m } = J, { PageHeader: d, TrashTitle: h } = F;
  return /* @__PURE__ */ u(Ee, { children: [
    /* @__PURE__ */ r(m, { title: e }),
    /* @__PURE__ */ r(d, { title: p ? /* @__PURE__ */ r(h, { children: e }) : e, description: t, actions: n, primary: c, menu: s?.length ? s : void 0, back: a, children: o })
  ] });
}
function ts() {
  return /* @__PURE__ */ r("span", { "aria-hidden": !0, className: "cm:size-4 cm:animate-spin cm:rounded-full cm:border-2 cm:border-current cm:border-r-transparent" });
}
function fc(e, t, n, c) {
  const s = e.slice(0, n), a = e.slice(c), o = s !== "" && !/\s$/.test(s) ? " " : "", p = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", m = `${o}${t}${p}`;
  return { text: s + m + a, caret: s.length + m.length };
}
function bc({ id: e, value: t, onChange: n, tokens: c, multiline: s, invalid: a, describedBy: o, maxLength: p }) {
  const { Input: m, Textarea: d } = F, h = C.useRef(null), S = (b) => {
    const f = h.current, y = f?.selectionStart ?? t.length, x = f?.selectionEnd ?? t.length, $ = fc(t, b, y, x);
    n($.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange($.caret, $.caret);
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
            onClick: () => S(b.value),
            className: V(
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
const K = de, yc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: Ve,
  commerce_datetime_range: Oe,
  commerce_region: Be,
  commerce_map_point: He,
  commerce_targets: Ue,
  commerce_choices: Ae
}, we = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function se({ fields: e, values: t, onChange: n, errors: c = {}, pathPrefix: s = "values", section: a, scope: o = {} }) {
  const p = e, m = c, d = { ...o, ...t ?? {} };
  return /* @__PURE__ */ r("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((h) => De(h, d)).map((h) => /* @__PURE__ */ r("div", { className: V(
    "cm:min-w-0",
    we[h.width ?? 100] ?? we[100],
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
      onChange: (S) => n({ ...t, [h.handle]: S })
    }
  ) }, h.handle)) });
}
function vc({ field: e, value: t, onChange: n, path: c, errors: s, hideLabel: a = !1, scope: o = {} }) {
  const { Label: p } = K, m = c.replace(/[^A-Za-z0-9_-]+/g, "-"), d = s[c], h = e.instructions ? `${m}-help` : void 0, S = [h, d ? `${m}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": a ? void 0 : `${m}-label`, "aria-label": a ? N : void 0, className: "cm:grid cm:grid-cols-1 cm:gap-4", "data-field": e.handle, children: [
      !a && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ r("h3", { id: `${m}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
          /* @__PURE__ */ r("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ r(Ce, { field: e, value: t, onChange: n, id: m, path: c, errors: s, describedBy: S, label: N, scope: o }),
      a && h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      d && /* @__PURE__ */ r("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (b) {
    const { Switch: y } = K;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ r(y, { id: m, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": S, "aria-invalid": d !== void 0, onCheckedChange: (x) => n(x) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ r(p, { htmlFor: m, id: `${m}-label`, className: "cm:leading-5", children: N }),
        h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        d && /* @__PURE__ */ r("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const f = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || f ? void 0 : m, id: `${m}-label`, className: a ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ r("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ r(Ce, { field: e, value: t, onChange: n, id: m, path: c, errors: s, describedBy: S, label: N, scope: o }),
    h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    d && /* @__PURE__ */ r("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function Ce({ field: e, value: t, onChange: n, id: c, path: s, errors: a, describedBy: o, label: p, scope: m = {} }) {
  const { Input: d, Textarea: h, Switch: S, MediaPickerInput: N, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: x, SelectValue: $, SelectContent: w, SelectItem: M } = K, i = a[s] !== void 0, v = e.config ?? {}, E = yc[e.type];
  if (E)
    return /* @__PURE__ */ r(E, { field: e, value: t, onChange: n, errors: Ar(a, s), id: c, describedBy: o });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ r(
      bc,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: n,
        tokens: v.tokens,
        multiline: e.type === "textarea",
        invalid: i,
        describedBy: o,
        maxLength: typeof v.max == "number" ? v.max : void 0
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
          min: v.min,
          max: v.max,
          step: v.step ?? "any",
          onChange: (D) => n(Ir(D.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ r(K.DatePicker, { id: c, value: typeof t == "string" ? t : null, invalid: i, "aria-describedby": o, onChange: n });
    case "toggle":
      return /* @__PURE__ */ r(S, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (D) => n(D) });
    case "select":
    case "entries":
    case "terms": {
      const D = ue(e), I = e.type !== "select";
      if (v.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), P = (R, B) => {
          const Z = B ? [...L, R] : L.filter((T) => T !== R);
          n(I ? Z.map(Number) : Z);
        };
        return /* @__PURE__ */ r("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: D.map((R) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ r(f, { checked: L.includes(R.value), onCheckedChange: (B) => P(R.value, B === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const O = Array.isArray(t) ? t[0] : t;
      if (v.display === "radio")
        return /* @__PURE__ */ r("div", { role: "radiogroup", "aria-labelledby": `${c}-label`, "aria-describedby": o, "aria-invalid": i, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: D.map((L) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ r(
            "input",
            {
              type: "radio",
              name: c,
              value: L.value,
              checked: String(O ?? "") === L.value,
              onChange: () => n(be(ie(L.value), I)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ r("span", { className: "cm:font-medium cm:leading-5", children: L.label }),
            L.hint && /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: L.hint })
          ] })
        ] }, L.value)) });
      const _ = Fr(O, D);
      return /* @__PURE__ */ u(y, { value: _, onValueChange: (L) => n(be(L, I)), children: [
        /* @__PURE__ */ r(x, { id: c, className: "cm:w-full", "aria-invalid": i, "aria-describedby": o, children: /* @__PURE__ */ r($, { placeholder: "—" }) }),
        /* @__PURE__ */ u(w, { children: [
          (!e.required || _ === G) && /* @__PURE__ */ r(M, { value: G, children: "—" }),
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
          multiple: v.multiple === !0,
          max: v.max,
          invalid: i,
          types: Array.isArray(v.types) ? v.types : v.image_only ? ["image"] : void 0,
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
      return v.per_language === !0 ? /* @__PURE__ */ r(wc, { field: e, value: t, onChange: n, path: s, errors: a }) : /* @__PURE__ */ r(se, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: s, scope: m, onChange: (D) => n(D) });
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
          placeholder: v.placeholder,
          onChange: (D) => n(D.target.value)
        }
      );
  }
}
const Ze = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Ze(t)));
function xc({ field: e, value: t, onChange: n, path: c, errors: s, label: a, scope: o = {} }) {
  const { Button: p } = K, m = Array.isArray(t) ? t : [], d = ae([]), h = ae(0);
  for (; d.current.length < m.length; ) d.current.push(h.current++);
  d.current.length = m.length;
  const [S, N] = me(() => /* @__PURE__ */ new Set()), b = (M, i) => {
    d.current = i, n(M);
  }, f = () => Object.fromEntries((e.fields ?? []).map((M) => [M.handle, M.config?.default !== void 0 ? M.config.default : M.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, x = (M) => /^[aeiou]/i.test(M) ? "an" : "a", $ = typeof e.config?.max == "number" ? e.config.max : null, w = (M, i) => M.map((v, E) => E === i - 1 ? M[i] : E === i ? M[i - 1] : v);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-2", children: [
    m.map((M, i) => {
      const v = d.current[i], E = `${c}.${i}`, D = Object.keys(s).some((j) => j === E || j.startsWith(`${E}.`)), I = e.config?.summary_targets, O = typeof I == "string" ? M[I] : null, _ = Array.isArray(O) ? O.flatMap((j) => typeof j?.label == "string" && j.label ? [j.label] : []) : [], P = (_.length > 1 ? `${_[0]} +${_.length - 1}` : _[0]) ?? K.cardSummary(pe(e.fields ?? [], M, o, re)), R = D || S.has(v) || P === "", B = P || (Ze(M) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${i + 1}` : g("New :item", { item: y ?? a.toLowerCase() })), Z = `${i + 1}. ${B.split(" · ")[0]}`, T = () => N((j) => {
        const U = new Set(j);
        return R ? U.delete(v) : U.add(v), U;
      }), H = `${E.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: V("cm:rounded-lg cm:border cm:bg-card", D && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": R,
              "aria-controls": H,
              onClick: T,
              disabled: D || P === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: V("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !R && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m6 9 6 6 6-6" }) }),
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
              "aria-label": g("Move :name up", { name: Z }),
              onClick: () => b(w(m, i), w(d.current, i)),
              children: /* @__PURE__ */ r(jr, {})
            }
          ),
          /* @__PURE__ */ r(je, { name: Z, onClick: () => b(m.filter((j, U) => U !== i), d.current.filter((j, U) => U !== i)) })
        ] }),
        /* @__PURE__ */ r("div", { id: H, hidden: !R, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ r(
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
      ] }, v);
    }),
    /* @__PURE__ */ r("div", { children: /* @__PURE__ */ r(
      p,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: $ !== null && m.length >= $,
        onClick: () => {
          const M = h.current++;
          N((i) => new Set(i).add(M)), b([...m, f()], [...d.current, M]);
        },
        children: y ? g(x(y) === "an" ? g("Add an :item") : g("Add a :item"), { item: y }) : g("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function wc({ field: e, value: t, onChange: n, path: c, errors: s }) {
  const { LanguageTabs: a } = K, o = t ?? {}, p = e.fields ?? [], m = String(e.config?.main ?? p[0]?.handle ?? ""), d = (b) => Object.keys(s).some((f) => f === `${c}.${b}` || f.startsWith(`${c}.${b}.`)), [h, S] = me(() => p.find((b) => d(b.handle))?.handle ?? m), N = (b) => o[b] === null || o[b] === void 0 || o[b] === "";
  return /* @__PURE__ */ r(
    a,
    {
      value: h,
      onValueChange: S,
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
function Cc(e, t = {}) {
  if (typeof e != "string")
    return { ...t, ...e, title: e.title || t.title || "" };
  const n = e.trim(), c = /^([^?]+\?)\s+(\S[\s\S]*)$/.exec(n);
  return c ? { ...t, title: c[1], description: c[2] } : n.endsWith("?") || !t.title ? { ...t, title: n, description: t.description ?? null } : { ...t, title: t.title, description: n };
}
function Sc(e) {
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
  const { Button: e, Dialog: t, DialogContent: n, DialogDescription: c, DialogFooter: s, DialogHeader: a, DialogTitle: o } = F, [p, m] = C.useState(!1), [d, h] = C.useState(null), S = C.useRef(null), N = C.useRef(null), b = C.useRef(null), f = C.useMemo(() => Sc((w) => {
    m(w !== null), w && h(w);
  }), []);
  C.useEffect(() => () => f.settle(!1), [f]);
  const y = C.useCallback((w, M = {}) => (S.current = Nc(), f.ask(Cc(w, { title: g("Are you sure?"), ...M }))), [f]), x = d?.description ? void 0 : { "aria-describedby": void 0 }, $ = /* @__PURE__ */ r(t, { open: p, onOpenChange: (w) => {
    w || f.settle(!1);
  }, children: /* @__PURE__ */ u(
    n,
    {
      role: "alertdialog",
      showCloseButton: !1,
      "data-commerce-confirm": "",
      ...x,
      onInteractOutside: (w) => w.preventDefault(),
      onOpenAutoFocus: (w) => {
        w.preventDefault(), (d?.destructive ? N : b).current?.focus();
      },
      onCloseAutoFocus: (w) => {
        w.preventDefault(), S.current?.isConnected && S.current.focus();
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
  return [y, $];
}
function Tc(e, t, n, c) {
  const s = C.useRef(n ?? null), [a, o] = C.useState(0), [p, m] = C.useState(0), d = e.errors.version, h = () => {
    s.current = n ?? null, e.setData(t), e.setDefaults(t), e.clearErrors(), o((S) => S + 1);
  };
  return C.useEffect(() => {
    n && s.current && n !== s.current && !e.isDirty && !e.processing && !d && h();
  }, [n, e.isDirty, e.processing]), {
    round: a,
    version: () => s.current,
    saved: (S) => {
      s.current = c(S.props) ?? null;
    },
    refused: (S) => {
      S.version && m((N) => N + 1);
    },
    notice: (S) => d ? /* @__PURE__ */ r(
      $c,
      {
        message: d,
        processing: e.processing,
        onLoadTheirs: h,
        onSaveMine: () => {
          s.current = n ?? null, S();
        }
      },
      p
    ) : null
  };
}
function $c({ message: e, processing: t, onSaveMine: n, onLoadTheirs: c }) {
  const { Button: s } = F, [a, o] = kc(), p = C.useRef(null);
  return C.useEffect(() => {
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
  const { Button: a, Card: o, CardContent: p, CollapsibleCard: m, CollapsibleCardGroup: d, useUnsavedChanges: h } = F, S = F.cardSummary, N = J.useForm({ values: e.values }), { data: b, setData: f, errors: y, processing: x, isDirty: $, ...w } = N, M = Tc(N, { values: e.values }, e.version, (_) => _.form?.version), i = C.useRef(!1), v = () => {
    i.current || (i.current = !0, w.transform((_) => ({ ..._, version: M.version() })), w[e.method](e.action, { preserveScroll: !0, onSuccess: M.saved, onError: M.refused, onFinish: () => {
      i.current = !1;
    } }));
  };
  C.useEffect(() => s?.(x), [x, s]), h($, v);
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
    _.preventDefault(), v();
  }, children: [
    M.notice(v),
    y.section && /* @__PURE__ */ r("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ r(d, { className: "cm:gap-6", children: D.map((_, L) => _.title === null ? /* @__PURE__ */ r(o, { children: /* @__PURE__ */ r(p, { children: O(_.fields) }) }, `untitled-${L}`) : /* @__PURE__ */ r(
      m,
      {
        title: _.title,
        description: _.description ?? void 0,
        summary: S(pe(E.filter((P) => _.fields.includes(P.handle)), b.values)) || void 0,
        storageKey: n ? `${n}:${_.title}` : void 0,
        hasErrors: _.fields.some((P) => I.some((R) => R === `values.${P}` || R.startsWith(`values.${P}.`))),
        children: O(_.fields, _.title)
      },
      _.title
    )) }, M.round),
    (t === void 0 || c) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ r(a, { type: "submit", disabled: x, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Ge({ items: e, current: t, label: n = g("Sections") }) {
  const { Link: c } = J;
  return /* @__PURE__ */ r("nav", { "aria-label": n, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((s) => /* @__PURE__ */ r(
    c,
    {
      href: Q(s.href),
      "aria-current": s.key === t ? "page" : void 0,
      className: V(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        s.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: s.label
    },
    s.key
  )) });
}
function Ec({ sections: e, current: t, title: n, description: c, primary: s, parent: a, children: o }) {
  he();
  const p = a ? { label: a.label, href: Q(a.href) } : void 0;
  return Dr([{ label: g("Shop") }, { label: g("Store settings"), href: Q("commerce/settings") }, ...p ? [p] : [], { label: n }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ r(Ge, { items: e, current: t, label: g("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ r(qe, { title: n, description: c, primary: s, back: p }),
      o
    ] })
  ] });
}
const Dc = {
  ok: "success",
  success: "success",
  warning: "warning",
  error: "destructive",
  danger: "destructive",
  outline: "outline"
};
function _c({ tone: e = "neutral", children: t }) {
  const { Badge: n } = de;
  return /* @__PURE__ */ r(n, { variant: Dc[e] ?? "secondary", children: t });
}
function Lc() {
  Object.assign(ne.components, { AdminCard: lc, CardFolds: ac, Chart: dc, EmptyState: uc, KpiCard: gc, MoneyInput: ze, PageHeader: qe, SchemaFormView: Mc, SectionNav: Ge, SettingsLayout: Ec, StatusBadge: _c });
}
Je();
Lc();
nc();
Pr();
export {
  jr as $,
  lc as A,
  zc as B,
  ac as C,
  je as D,
  uc as E,
  Ee as F,
  se as G,
  ye as H,
  Be as I,
  V as J,
  gc as K,
  Ec as L,
  ze as M,
  Bc as N,
  Vc as O,
  qe as P,
  me as Q,
  C as R,
  _c as S,
  Ue as T,
  Dt as U,
  ae as V,
  de as W,
  Pe as X,
  Rc as Y,
  Uc as Z,
  Fc as _,
  Dr as a,
  Oc as a0,
  jc as a1,
  Wc as a2,
  Hc as a3,
  $r as a4,
  Jc as a5,
  Gc as a6,
  Kc as a7,
  Ic as a8,
  qc as a9,
  Zc as aa,
  vt as ab,
  yt as ac,
  Or as ad,
  ft as ae,
  $t as af,
  gt as ag,
  ht as ah,
  Ht as ai,
  Ft as aj,
  Tt as ak,
  Pt as al,
  It as am,
  wt as an,
  rt as ao,
  tt as ap,
  nt as aq,
  st as ar,
  Q as b,
  r as c,
  F as d,
  Tc as e,
  Xc as f,
  kc as g,
  ts as h,
  J as i,
  u as j,
  pc as k,
  Qc as l,
  Ac as m,
  ne as n,
  es as o,
  Me as p,
  dc as q,
  re as r,
  Yc as s,
  g as t,
  he as u,
  Pc as v,
  ve as w,
  Nc as x,
  ce as y,
  Mc as z
};
