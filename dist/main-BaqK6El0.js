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
  const n = e < 0, c = Math.abs(Math.round(e)), s = 10 ** t.decimals, i = Math.floor(c / s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % s).padStart(t.decimals, "0") : "", p = i + o, l = t.space ? Ne : "", d = t.position === "left" ? `${t.symbol}${l}${p}` : `${p}${l}${t.symbol}`;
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
  const [s, i = ""] = n.split(t.decimal);
  if (!/^\d*$/.test(s) || !/^\d*$/.test(i) || s + i === "")
    return null;
  const o = Number(s || "0") * 10 ** t.decimals + Number(i.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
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
const et = k.Activity, tt = k.Children, nt = k.Component, rt = k.Fragment, ct = k.Profiler, st = k.PureComponent, ot = k.StrictMode, at = k.Suspense, it = k.ViewTransition, lt = k.act, mt = k.addTransitionType, dt = k.cache, ut = k.cacheSignal, pt = k.captureOwnerStack, gt = k.cloneElement, ht = k.createContext, ft = k.createElement, bt = k.createRef, yt = k.forwardRef, vt = k.isValidElement, xt = k.lazy, Ct = k.memo, wt = k.startTransition, St = k.unstable_useCacheRefresh, Nt = k.use, kt = k.useActionState, Tt = k.useCallback, $t = k.useContext, Mt = k.useDebugValue, Et = k.useDeferredValue, _t = k.useEffect, Dt = k.useEffectEvent, Lt = k.useId, Pt = k.useImperativeHandle, It = k.useInsertionEffect, At = k.useLayoutEffect, Ft = k.useMemo, Rt = k.useOptimistic, Ot = k.useReducer, ae = k.useRef, me = k.useState, jt = k.useSyncExternalStore, zt = k.useTransition, Vt = k.version, Ht = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  cloneElement: gt,
  createContext: ht,
  createElement: ft,
  createRef: bt,
  default: k,
  forwardRef: yt,
  isValidElement: vt,
  lazy: xt,
  memo: Ct,
  startTransition: wt,
  unstable_useCacheRefresh: St,
  use: Nt,
  useActionState: kt,
  useCallback: Tt,
  useContext: $t,
  useDebugValue: Mt,
  useDeferredValue: Et,
  useEffect: _t,
  useEffectEvent: Dt,
  useId: Lt,
  useImperativeHandle: Pt,
  useInsertionEffect: It,
  useLayoutEffect: At,
  useMemo: Ft,
  useOptimistic: Rt,
  useReducer: Ot,
  useRef: ae,
  useState: me,
  useSyncExternalStore: jt,
  useTransition: zt,
  version: Vt
}, Symbol.toStringTag, { value: "Module" })), I = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!I)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
I.App;
I.Deferred;
I.Form;
const Bt = I.Head;
I.InfiniteScroll;
const Ut = I.Link;
I.WhenMounted;
I.WhenVisible;
I.config;
I.createInertiaApp;
I.http;
I.progress;
I.resetLayoutProps;
const Wt = I.router;
I.setLayoutProps;
const qt = I.useForm;
I.useFormContext;
I.useHttp;
const Zt = I.usePage;
I.usePoll;
I.usePrefetch;
I.useRemember;
const m = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!m)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Gt = m.Badge, Kt = m.Button, Qt = m.Card, Xt = m.CardContent, Yt = m.CardDescription, Jt = m.CardFooter, en = m.CardHeader, tn = m.cardSummary, nn = m.CardTitle, rn = m.Checkbox, cn = m.CodeEditor, sn = m.CollapsibleCard, on = m.CollapsibleCardGroup, an = m.Command, ln = m.CommandEmpty, mn = m.CommandGroup, dn = m.CommandInput, un = m.CommandItem, pn = m.CommandList, gn = m.CommandSeparator, hn = m.DatePicker, fn = m.DeveloperHelp, bn = m.Dialog, yn = m.DialogContent, vn = m.DialogDescription, xn = m.DialogFooter, Cn = m.DialogHeader, wn = m.DialogTitle, Sn = m.DialogTrigger, Nn = m.DropdownMenu, kn = m.DropdownMenuCheckboxItem, Tn = m.DropdownMenuContent, $n = m.DropdownMenuItem, Mn = m.DropdownMenuLabel, En = m.DropdownMenuSeparator, _n = m.DropdownMenuTrigger, Dn = m.FormSections, Ln = m.Input, Pn = m.KeptEditsNotice, In = m.Label, An = m.LanguageTabs, Fn = m.LinkAttributes, Rn = m.LinkSourcePicker, On = m.ListFooter, jn = m.MediaPickerInput, zn = m.moveItem, Vn = m.NothingMatches, Hn = m.PageHeader, Bn = m.Popover, Un = m.PopoverAnchor, Wn = m.PopoverContent, qn = m.PopoverTrigger, Zn = m.registerCommandSource, Gn = m.RichTextEditor, Kn = m.SearchInput, Qn = m.Select, Xn = m.SelectContent, Yn = m.SelectItem, Jn = m.SelectTrigger, er = m.SelectValue, tr = m.Separator, nr = m.SettingsLayout, rr = m.SettingsNav, cr = m.Skeleton, sr = m.SortableHandle, or = m.SortableList, ar = m.Switch, ir = m.Table, lr = m.TableBody, mr = m.TableCell, dr = m.TableHead, ur = m.TableHeader, pr = m.TableRow, gr = m.Tabs, hr = m.TabsContent, fr = m.TabsList, br = m.TabsTrigger, yr = m.Textarea, vr = m.Tooltip, xr = m.TooltipContent, Cr = m.TooltipTrigger, wr = m.toast, Sr = m.TrashBanner, Nr = m.TrashHint, kr = m.TrashTitle, Te = m.useBreadcrumbs, Tr = m.useEditLock, $r = m.useTablePreferences, Mr = m.useUnsavedChanges, Er = m.ViewingNotice, de = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  CommandSeparator: gn,
  DatePicker: hn,
  DeveloperHelp: fn,
  Dialog: bn,
  DialogContent: yn,
  DialogDescription: vn,
  DialogFooter: xn,
  DialogHeader: Cn,
  DialogTitle: wn,
  DialogTrigger: Sn,
  DropdownMenu: Nn,
  DropdownMenuCheckboxItem: kn,
  DropdownMenuContent: Tn,
  DropdownMenuItem: $n,
  DropdownMenuLabel: Mn,
  DropdownMenuSeparator: En,
  DropdownMenuTrigger: _n,
  FormSections: Dn,
  Input: Ln,
  KeptEditsNotice: Pn,
  Label: In,
  LanguageTabs: An,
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
  Tabs: gr,
  TabsContent: hr,
  TabsList: fr,
  TabsTrigger: br,
  Textarea: yr,
  Tooltip: vr,
  TooltipContent: xr,
  TooltipTrigger: Cr,
  TrashBanner: Sr,
  TrashHint: Nr,
  TrashTitle: kr,
  ViewingNotice: Er,
  cardSummary: tn,
  moveItem: zn,
  registerCommandSource: Zn,
  toast: wr,
  useBreadcrumbs: Te,
  useEditLock: Tr,
  useTablePreferences: $r,
  useUnsavedChanges: Mr
}, Symbol.toStringTag, { value: "Module" })), he = 3, $e = () => window.Sunrice, w = Ht, R = de, J = {
  router: Wt,
  Link: Ut,
  Head: Bt,
  usePage: Zt,
  useForm: qt
}, Ic = R.toast, _r = Te;
function h(e, t) {
  const n = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof n == "string")
    return n;
  let c = e;
  for (const s of Object.keys(t ?? {}).sort((i, o) => o.length - i.length))
    c = c.replaceAll(`:${s}`, String(t?.[s] ?? ""));
  return c;
}
function Me() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function K(e = "") {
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
function Dr(e) {
  const t = $e();
  if (t.version !== he)
    throw new Error(`[commerce] This bundle was built for admin runtime ${he}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [n, c] of Object.entries(e))
    t.registerPageLoader(n, c);
}
const Lr = {
  "Commerce/Confirmations/Index": () => import("./Index-DP5Dg1Za.js"),
  "Commerce/Customers/Show": () => import("./Show-G1PZNtmr.js"),
  "Commerce/Dashboard": () => import("./Dashboard-UNeBX8k0.js"),
  "Commerce/Inventory/Index": () => import("./Index-4i0uP-MR.js"),
  "Commerce/Loyalty/Section": () => import("./Section-Cs-usSfL.js"),
  "Commerce/Loyalty/Show": () => import("./Show-Bwb5jk3s.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-CVsVDqZa.js"),
  "Commerce/Marketing/Report": () => import("./Report-aatLyVx0.js"),
  "Commerce/Orders/Editor": () => import("./Editor-Sheff4Tm.js"),
  "Commerce/Orders/Show": () => import("./Show-C7S6D8xi.js"),
  "Commerce/Products/Index": () => import("./Index-Duhhh25z.js"),
  "Commerce/Products/Import": () => import("./Import-Co71QDpt.js"),
  "Commerce/Reports/Show": () => import("./Show-7bMdfRoa.js"),
  "Commerce/Settings/Section": () => import("./Section-BinJEJaw.js"),
  "Commerce/Settings/Emails": () => import("./Emails-BVFkf2CU.js"),
  "Commerce/Settings/Features": () => import("./Features-3WEdiJT7.js"),
  "Commerce/Settings/Payments": () => import("./Payments-Dzv_xQx-.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-CA68qRkm.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-MVF0PqjY.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-BaB7qi4B.js")
};
function Pr() {
  Dr(Lr);
}
const ee = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!ee)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ee = ee.Fragment, r = ee.jsx, u = ee.jsxs;
ee.jsx;
const fe = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function _e(e, t) {
  const n = e.condition;
  if (!n) return !0;
  const c = "rules" in n ? n.rules : [n];
  if (c.length === 0) return !0;
  const s = c.map((i) => {
    const o = t?.[i.field], p = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), l = (Array.isArray(o) ? o : [o]).map(fe).includes(fe(i.value));
    return i.operator === "equals" ? l : i.operator === "not_equals" ? !l : i.operator === "filled" ? p : !p;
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
function Ac(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function Ir(e, t) {
  const n = {};
  for (const [c, s] of Object.entries(e))
    c === t ? n[""] = s : c.startsWith(`${t}.`) && (n[c.slice(t.length + 1)] = s);
  return n;
}
function Ar(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const G = "__none", De = "__empty", ie = (e) => e === "" ? De : e;
function Fr(e, t) {
  return e == null || e === "" && !t.some((n) => n.value === "") ? G : ie(String(e));
}
function be(e, t) {
  return e === G ? null : e === De ? "" : t ? Number(e) : e;
}
const Rr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function pe(e, t, n = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const s = { ...n, ...t };
  return e.filter((i) => _e(i, s) && !Rr.has(i.type) && !i.config?.secret).flatMap((i) => {
    const o = t[i.handle];
    if (i.type === "group") return pe(i.fields ?? [], o, s, c);
    if (i.type === "commerce_region") {
      const g = o && typeof o == "object" ? o.label : null;
      return typeof g == "string" && g !== "" ? [g] : [];
    }
    const p = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", l = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "", d = i.type === "commerce_money" && typeof o == "number" ? c(o) : o;
    if (i.type === "commerce_money" || (p || l) && o !== null && o !== void 0 && o !== "")
      return [d == null || d === "" ? d : `${p}${String(d)}${l}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const g = ue(i), S = (N) => g.find((b) => b.value === String(N))?.label ?? N;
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
function Ie({ field: e, value: t, onChange: n, errors: c, id: s, describedBy: i }) {
  const { Button: o, Popover: p, PopoverAnchor: l, PopoverContent: d, PopoverTrigger: g, Command: S, CommandEmpty: N, CommandInput: b, CommandItem: f, CommandList: y } = R, x = e.config ?? {}, $ = ue(e), C = x.creatable !== !1, M = x.uppercase === !0, a = Vr(t), [v, E] = w.useState(!1), [_, A] = w.useState(""), O = (T) => $.find((H) => H.value === T), D = (T) => O(T)?.label ?? T, L = (T) => $.filter((H) => H.label.toLowerCase() === D(T).toLowerCase()).length > 1, P = zr(_, M), F = P === "" || $.some((T) => T.value.toLowerCase() === P.toLowerCase() || T.label.toLowerCase() === P.toLowerCase()), B = (T) => n(a.includes(T) ? a.filter((H) => H !== T) : [...a, T]), Z = () => {
    P !== "" && !a.includes(P) && n([...a, P]), A("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: v, onOpenChange: (T) => {
      E(T), T || A("");
    }, children: [
      /* @__PURE__ */ r(l, { asChild: !0, children: /* @__PURE__ */ u("div", { className: V(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        a.map((T) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(T),
          L(T) && O(T)?.hint && /* @__PURE__ */ r("span", { className: "cm:font-normal cm:text-muted-foreground", children: O(T)?.hint }),
          /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              "aria-label": h("Remove :name", { name: D(T) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => B(T),
              children: /* @__PURE__ */ r(Pe, { className: "cm:size-3" })
            }
          )
        ] }, T)),
        /* @__PURE__ */ r(g, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: s,
            type: "button",
            role: "combobox",
            "aria-expanded": v,
            "aria-invalid": !!c?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: a.length === 0 ? String(x.placeholder ?? h("Choose…")) : h("Add…") }),
              /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ r(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(S, { children: [
        /* @__PURE__ */ r(b, { placeholder: typeof x.input_placeholder == "string" ? x.input_placeholder : h(C ? "Search or add…" : "Search…"), value: _, onValueChange: A }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ r(N, { children: C && $.length === 0 ? h("Type to add.") : h(C && P !== "" ? "Not in the list." : "Nothing found.") }),
          C && !F && !a.includes(P) && /* @__PURE__ */ r(f, { value: `__add ${P}`, keywords: [_], onSelect: Z, children: /* @__PURE__ */ r("span", { className: "cm:truncate", children: h("Add “:value”", { value: P }) }) }),
          [...$, ...a.filter((T) => !$.some((H) => H.value === T)).map((T) => ({ value: T, label: T }))].map((T) => /* @__PURE__ */ u(f, { value: `${T.label} ${T.hint ?? ""} ${T.value}`, onSelect: () => {
            B(T.value), A("");
          }, children: [
            /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: V("cm:size-4", a.includes(T.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ r("span", { className: "cm:truncate", children: T.label }),
            T.hint && /* @__PURE__ */ r("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: T.hint })
          ] }, T.value))
        ] })
      ] }) })
    ] }),
    a.length > 1 && /* @__PURE__ */ r("div", { children: /* @__PURE__ */ r(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => n([]), children: h("Clear all") }) })
  ] });
}
const Ae = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let X = { weight: "g", dimension: "mm" };
function Hr(e) {
  X = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : X.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : X.dimension
  };
}
const qc = () => X.weight, Zc = () => X.dimension;
function Gc(e, t) {
  return e === null ? "" : String(Number((e / Ae[t]).toFixed(6)));
}
function Kc(e, t) {
  const n = e.trim().replace(",", ".");
  if (n === "") return null;
  const c = Number(n);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * Ae[t])) : null;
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
  const c = (s, i) => new Intl.DateTimeFormat("en-GB", { timeZone: s, dateStyle: "short", timeStyle: "short" }).format(Date.UTC(n, i, 15, 12));
  return e === t || [0, 6].every((s) => c(e, s) === c(t, s));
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
function ge() {
  const { props: e } = J.usePage(), t = e.commerce ?? {};
  return Qe(t.currency), Hr(t.units), Br(t.timezone, t.timezone_label, Me()), t;
}
function Oe({ value: e, onChange: t, id: n }) {
  const { Input: c, Label: s } = R, { timezone: i, timezone_label: o } = ge(), p = o ? ` (${o})` : "", l = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(s, { htmlFor: `${n}-start`, children: [
          h("Starts"),
          p
        ] }),
        /* @__PURE__ */ r(
          c,
          {
            id: `${n}-start`,
            type: "datetime-local",
            value: le(l.start, i),
            onChange: (d) => t({ ...l, start: ye(d.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(s, { htmlFor: `${n}-end`, children: [
          h("Ends"),
          p
        ] }),
        /* @__PURE__ */ r(
          c,
          {
            id: `${n}-end`,
            type: "datetime-local",
            value: le(l.end, i),
            onChange: (d) => t({ ...l, end: ye(d.target.value) })
          }
        )
      ] })
    ] }),
    i && /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: h("Store time: :zone, as the shop shows it.", { zone: o && o !== i ? `${o} (${i.replace(/_/g, " ")})` : i.replace(/_/g, " ") }) })
  ] });
}
function je({ name: e, onClick: t }) {
  const { Button: n } = R;
  return /* @__PURE__ */ r(n, { type: "button", size: "icon", variant: "ghost", className: "cm:size-8 cm:shrink-0", title: h("Remove"), "aria-label": h("Remove :name", { name: e }), onClick: t, children: /* @__PURE__ */ r(Pe, {}) });
}
function qr({ field: e, id: t, value: n, errors: c, onChange: s }) {
  const { MediaPickerInput: i, SortableList: o, SortableHandle: p } = R, l = Array.isArray(n) ? n : [], [d, g] = w.useState({}), [S, N] = w.useState(!1), b = l.filter((x) => !d[x]).join(","), f = typeof e.config?.max == "number" ? e.config.max : null;
  w.useEffect(() => {
    if (!b) return;
    const x = new AbortController(), $ = new URLSearchParams();
    return b.split(",").forEach((C) => $.append("ids[]", C)), ce(`${K("media/picker")}?${$}`, { signal: x.signal }).then(({ items: C }) => {
      x.signal.aborted || (g((M) => ({ ...M, ...Object.fromEntries(C.map((a) => [a.id, a])) })), N(!1));
    }).catch(() => {
      x.signal.aborted || N(!0);
    }), () => x.abort();
  }, [b]);
  const y = (x) => d[x]?.title || d[x]?.filename || h("Image #:id", { id: x });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    l.length > 0 && /* @__PURE__ */ r(o, { items: l, getId: String, getLabel: y, onReorder: s, className: "cm:grid cm:gap-2", children: (x, { handle: $ }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ r(p, { ...$, label: h("Move :name", { name: y(x) }) }),
      d[x]?.thumbnail && /* @__PURE__ */ r("img", { src: d[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ r("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: y(x) }),
      l[0] === x && /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Cover") }),
      /* @__PURE__ */ r(je, { name: y(x), onClick: () => s(l.filter((C) => C !== x)) })
    ] }) }),
    (f === null || l.length < f) && /* @__PURE__ */ r(
      i,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: f === null ? null : f - l.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (x) => s(Array.from(/* @__PURE__ */ new Set([...l, ...x ?? []])))
      }
    ),
    S && /* @__PURE__ */ r("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: h("Image previews could not be loaded.") })
  ] });
}
function ze({
  value: e,
  onChange: t,
  id: n,
  placeholder: c,
  allowNull: s = !0,
  invalid: i,
  symbol: o = !1,
  describedBy: p,
  label: l
}) {
  const { Input: d } = R, g = (C) => C == null ? "" : re(C).replace(/^[^\d-]+|[^\d]+$/g, ""), [S, N] = w.useState(g(e)), [b, f] = w.useState(!1);
  w.useEffect(() => {
    b || N(g(e));
  }, [e, b]);
  const y = Xe(), x = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, $ = /* @__PURE__ */ r(
    d,
    {
      id: n,
      "aria-label": l,
      inputMode: "decimal",
      value: S,
      placeholder: c,
      "aria-invalid": i || void 0,
      "aria-describedby": p,
      className: o ? "cm:tabular-nums" : void 0,
      style: o ? x : void 0,
      onFocus: () => f(!0),
      onChange: (C) => {
        N(C.target.value);
        const M = C.target.value.trim() === "" ? s ? null : 0 : ke(C.target.value);
        (M !== null || C.target.value.trim() === "") && t(M);
      },
      onBlur: () => {
        f(!1), N(g(e));
      }
    }
  );
  return o ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ r("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    $
  ] }) : $;
}
function Ve({ field: e, value: t, onChange: n, errors: c, id: s }) {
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
function He({ field: e, value: t, onChange: n, errors: c, id: s }) {
  const { Button: i, Input: o } = R, p = (e.config ?? {}).map ?? {}, [l, d] = w.useState(!1), [g, S] = w.useState(!1), [N, b] = w.useState(!1), f = w.useRef(null), y = w.useRef(null), x = Gr(t);
  return w.useEffect(() => {
    if (!l || !f.current || !p.script) return;
    let $ = !1;
    return S(!1), b(!1), Qr(p.script).then((C) => C.create(f.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: x ?? [-2.5, 118],
      zoom: x ? 17 : 5,
      markerLabel: h("Store pin")
    })).then((C) => {
      if ($) {
        C.destroy();
        return;
      }
      y.current = C, b(!0);
    }).catch(() => {
      $ || S(!0);
    }), () => {
      $ = !0, y.current?.destroy(), y.current = null;
    };
  }, [l]), /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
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
      p.script && /* @__PURE__ */ r(i, { type: "button", variant: "outline", size: "sm", "aria-expanded": l, onClick: () => d(!l), children: h(l ? "Close map" : "Pick on map") }),
      x && /* @__PURE__ */ r("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${x.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: h("Open in Google Maps") })
    ] }),
    l && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", children: h(g ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ r("div", { ref: f, role: "region", "aria-label": h("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ r(i, { type: "button", size: "sm", disabled: !N, onClick: () => {
          y.current && n(Kr(y.current.point())), d(!1);
        }, children: h("Use this pin") }),
        /* @__PURE__ */ r(i, { type: "button", variant: "ghost", size: "sm", onClick: () => d(!1), children: h("Cancel") })
      ] })
    ] })
  ] });
}
const xe = [
  { key: "province_code", label: h("Province") },
  { key: "city_code", label: h("City / regency") },
  { key: "district_code", label: h("District") },
  { key: "village_code", label: h("Village") }
], Xr = { province: 1, city: 2, district: 3, village: 4 }, te = /* @__PURE__ */ new Map();
function Yr(e, t) {
  const n = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return te.has(n) || te.set(n, ce(n).then((c) => c.data).catch(() => (te.delete(n), []))), te.get(n);
}
function Be({ field: e, value: t, onChange: n, id: c }) {
  const { Label: s, Select: i, SelectTrigger: o, SelectValue: p, SelectContent: l, SelectItem: d } = R, g = e.config ?? {}, S = String(g.api ?? ""), N = Xr[g.depth ?? "district"] ?? 3, b = g.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = xe.slice(0, N), [x, $] = w.useState({}), C = [null, f.province_code, f.city_code, f.district_code];
  w.useEffect(() => {
    f.country !== "ID" || !S || y.forEach((a, v) => {
      const E = C[v];
      v > 0 && !E || Yr(S, E).then((_) => $((A) => ({ ...A, [a.key]: _ })));
    });
  }, [S, f.country, f.province_code, f.city_code, f.district_code]);
  const M = (a, v) => {
    const E = { ...f };
    E[y[a].key] = v || null, xe.slice(a + 1).forEach((A) => {
      E[A.key] = null;
    });
    const _ = y.slice(0, a + 1).map((A) => (x[A.key] ?? []).find((O) => O.code === E[A.key])?.name).filter((A) => !!A);
    E.label = _.length > 0 ? _.reverse().join(", ") : null, n(E);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ r(s, { htmlFor: `${c}-country`, children: h("Country") }),
      /* @__PURE__ */ u(
        i,
        {
          value: f.country,
          onValueChange: (a) => n({ country: a, province_code: null, city_code: null, district_code: null, village_code: null, label: a === "ID" ? null : b.find((v) => v.value === a)?.label ?? a }),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ r(p, {}) }),
            /* @__PURE__ */ r(l, { children: b.map((a) => /* @__PURE__ */ r(d, { value: a.value, children: a.label }, a.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && y.map((a, v) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ r(s, { htmlFor: `${c}-${a.key}`, children: a.label }),
      /* @__PURE__ */ u(
        i,
        {
          value: f[a.key] ?? G,
          disabled: v > 0 && !C[v],
          onValueChange: (E) => M(v, E === G ? "" : E),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-${a.key}`, className: "cm:w-full", children: /* @__PURE__ */ r(p, { placeholder: h("Choose…") }) }),
            /* @__PURE__ */ u(l, { children: [
              /* @__PURE__ */ r(d, { value: G, children: h("Choose…") }),
              (x[a.key] ?? []).map((E) => /* @__PURE__ */ r(d, { value: E.code, children: E.name }, E.code))
            ] })
          ]
        }
      )
    ] }, a.key))
  ] });
}
function Ue({ field: e, value: t, onChange: n, id: c }) {
  const { Input: s, Badge: i } = R, o = e.config ?? {}, p = o.single === !0, l = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", d = Array.isArray(t) ? t : [], [g, S] = w.useState(""), [N, b] = w.useState([]), [f, y] = w.useState(!1), [x, $] = w.useState(null);
  w.useEffect(() => {
    if (!f) return;
    const a = new URLSearchParams({ q: g });
    (o.types ?? []).forEach((E) => a.append("types[]", E)), (o.taxonomies ?? []).forEach((E) => a.append("taxonomies[]", E));
    const v = setTimeout(() => ce(`${o.api}?${a}`).then((E) => {
      b(E.data), $(g);
    }).catch(() => {
      b([]), $(g);
    }), 200);
    return () => clearTimeout(v);
  }, [g, f]);
  const C = (a) => d.some((v) => v.type === a.type && v.id === a.id), M = { product: h("Product"), variant: h("Variant"), term: h("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((a) => /* @__PURE__ */ u(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        M[a.type],
        ":"
      ] }),
      " ",
      a.label,
      /* @__PURE__ */ r("button", { type: "button", "aria-label": h("Remove :name", { name: a.label }), onClick: () => n(d.filter((v) => !(v.type === a.type && v.id === a.id))), children: "×" })
    ] }, `${a.type}:${a.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ r(
        s,
        {
          id: c,
          value: g,
          placeholder: l ? h("Search products…") : o.types && o.types.every((a) => a !== "term") ? h("Search products, variants or SKUs…") : h("Search products, SKUs, categories, brands…"),
          onFocus: () => y(!0),
          onClick: () => y(!0),
          onKeyDown: (a) => {
            a.key === "Escape" && f && (a.preventDefault(), y(!1));
          },
          onBlur: () => setTimeout(() => y(!1), 150),
          onChange: (a) => {
            S(a.target.value), y(!0);
          }
        }
      ),
      f && N.length === 0 && g.trim() !== "" && x === g && /* @__PURE__ */ r("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: h("No matches for “:query”.", { query: g.trim() }) }),
      f && N.length > 0 && /* @__PURE__ */ r("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((a) => /* @__PURE__ */ r("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: C(a),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (v) => v.preventDefault(),
          onClick: () => {
            const v = { type: a.type, id: a.id, label: a.label };
            n(p ? [v] : [...d, v]), S(""), y(!1);
          },
          children: [
            /* @__PURE__ */ u("span", { children: [
              a.label,
              a.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: a.hint })
            ] }),
            /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: a.group })
          ]
        }
      ) }, `${a.type}:${a.id}`)) })
    ] })
  ] });
}
const Jr = w.lazy(() => import("./ProductEditor-B0HjV7mq.js")), ec = (e) => w.createElement(w.Suspense, { fallback: null }, w.createElement(Jr, e)), tc = {
  commerce_money: Ve,
  commerce_datetime_range: Oe,
  commerce_region: Be,
  commerce_map_point: He,
  commerce_targets: Ue,
  commerce_product: ec,
  commerce_gallery: qr,
  commerce_choices: Ie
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
const We = w.createContext(null);
function ac({ page: e, initial: t, children: n }) {
  const [c, s] = w.useState(() => cc(t)), i = w.useRef(c), o = K(`preferences/${rc(e)}`), p = w.useMemo(() => ({
    isOpen: (l) => !c.includes(l),
    toggle: (l) => {
      const d = sc(i.current, l, !i.current.includes(l));
      i.current = d, s(d), ce(o, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: oc(d) }) }).catch(() => {
      });
    }
  }), [c, o]);
  return /* @__PURE__ */ r(We.Provider, { value: p, children: n });
}
function ic(e) {
  return e.split(" · ").flatMap((t, n) => n === 0 ? [t] : [/* @__PURE__ */ r("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, n), t]);
}
function lc({ id: e, title: t, summary: n, actions: c, collapsible: s = !1, className: i, contentClassName: o, children: p }) {
  const { Card: l, CardHeader: d, CardTitle: g, CardContent: S } = R, N = w.useContext(We), [b, f] = w.useState(!0), y = !s || (N ? N.isOpen(e) : b), x = () => N ? N.toggle(e) : f((C) => !C), $ = `card-${e}`;
  return /* @__PURE__ */ u(l, { className: i, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ r(g, { className: "cm:min-w-0 cm:flex-1", children: s ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": y,
          "aria-controls": $,
          onClick: x,
          title: h(y ? "Collapse" : "Expand"),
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
const mc = w.lazy(() => import("./ChartImpl-PRXPMqwi.js"));
function dc(e) {
  const t = /* @__PURE__ */ r("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ r(w.Suspense, { fallback: t, children: /* @__PURE__ */ r(mc, { ...e }) });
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
const gc = (e) => `min(var(--figure), ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function es({ className: e }) {
  const { Card: t, CardContent: n } = R;
  return /* @__PURE__ */ r(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(n, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ r("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ r("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ r("span", { className: "cm:h-4" })
  ] }) });
}
function hc({ kpi: e, className: t, compact: n = !1 }) {
  const { Card: c, CardContent: s } = R, { Link: i } = J, o = e.change ?? null, p = /* @__PURE__ */ u(s, { className: V("cm:grid cm:gap-1", n ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ r("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ r("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ r("span", { className: V("cm:block cm:font-semibold cm:tabular-nums cm:break-words", n ? "cm:[--figure:1.125rem] cm:sm:[--figure:1.5rem]" : "cm:[--figure:1.5rem]"), style: { fontSize: gc(e.value) }, children: e.value }) }),
    o !== null && /* @__PURE__ */ u(
      "span",
      {
        className: V("cm:text-xs cm:font-medium", o > 0 ? "cm:text-emerald-600" : o < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: h("Compared with the previous period"),
        children: [
          /* @__PURE__ */ r("span", { "aria-hidden": !0, children: o > 0 ? "▲" : o < 0 ? "▼" : "•" }),
          " ",
          pc(Math.abs(o), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ u("span", { className: "cm:sr-only", children: [
            " ",
            o > 0 ? h("up from the previous period") : o < 0 ? h("down from the previous period") : h("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ r(c, { className: V(n && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ r(i, { href: K(e.href), className: "cm:block", children: p }) : p });
}
function qe({ title: e, description: t, actions: n, primary: c, menu: s, back: i, children: o, trashed: p }) {
  const { Head: l } = J, { PageHeader: d, TrashTitle: g } = R;
  return /* @__PURE__ */ u(Ee, { children: [
    /* @__PURE__ */ r(l, { title: e }),
    /* @__PURE__ */ r(d, { title: p ? /* @__PURE__ */ r(g, { children: e }) : e, description: t, actions: n, primary: c, menu: s?.length ? s : void 0, back: i, children: o })
  ] });
}
function fc(e, t, n, c) {
  const s = e.slice(0, n), i = e.slice(c), o = s !== "" && !/\s$/.test(s) ? " " : "", p = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", l = `${o}${t}${p}`;
  return { text: s + l + i, caret: s.length + l.length };
}
function bc({ id: e, value: t, onChange: n, tokens: c, multiline: s, invalid: i, describedBy: o, maxLength: p }) {
  const { Input: l, Textarea: d } = R, g = w.useRef(null), S = (b) => {
    const f = g.current, y = f?.selectionStart ?? t.length, x = f?.selectionEnd ?? t.length, $ = fc(t, b, y, x);
    n($.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange($.caret, $.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ r(
      s ? d : l,
      {
        ref: g,
        id: e,
        value: t,
        rows: s ? 4 : void 0,
        maxLength: p,
        "aria-invalid": i,
        "aria-describedby": o,
        onChange: (b) => n(b.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": h("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Insert:") }),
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
const Q = de, yc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: Ve,
  commerce_datetime_range: Oe,
  commerce_region: Be,
  commerce_map_point: He,
  commerce_targets: Ue,
  commerce_choices: Ie
}, Ce = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function se({ fields: e, values: t, onChange: n, errors: c = {}, pathPrefix: s = "values", section: i, scope: o = {} }) {
  const p = e, l = c, d = { ...o, ...t ?? {} };
  return /* @__PURE__ */ r("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((g) => _e(g, d)).map((g) => /* @__PURE__ */ r("div", { className: V(
    "cm:min-w-0",
    Ce[g.width ?? 100] ?? Ce[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    g.type === "toggle" && (g.width ?? 100) < 100 && !g.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ r(
    vc,
    {
      field: g,
      value: t?.[g.handle],
      path: `${s}.${g.handle}`,
      errors: l,
      hideLabel: !!i && g.label === i,
      scope: d,
      onChange: (S) => n({ ...t, [g.handle]: S })
    }
  ) }, g.handle)) });
}
function vc({ field: e, value: t, onChange: n, path: c, errors: s, hideLabel: i = !1, scope: o = {} }) {
  const { Label: p } = Q, l = c.replace(/[^A-Za-z0-9_-]+/g, "-"), d = s[c], g = e.instructions ? `${l}-help` : void 0, S = [g, d ? `${l}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": i ? void 0 : `${l}-label`, "aria-label": i ? N : void 0, className: "cm:grid cm:grid-cols-1 cm:gap-4", "data-field": e.handle, children: [
      !i && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ r("h3", { id: `${l}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
          /* @__PURE__ */ r("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        g && /* @__PURE__ */ r("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ r(we, { field: e, value: t, onChange: n, id: l, path: c, errors: s, describedBy: S, label: N, scope: o }),
      i && g && /* @__PURE__ */ r("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      d && /* @__PURE__ */ r("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (b) {
    const { Switch: y } = Q;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ r(y, { id: l, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": S, "aria-invalid": d !== void 0, onCheckedChange: (x) => n(x) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ r(p, { htmlFor: l, id: `${l}-label`, className: "cm:leading-5", children: N }),
        g && /* @__PURE__ */ r("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        d && /* @__PURE__ */ r("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const f = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || f ? void 0 : l, id: `${l}-label`, className: i ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ r("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ r(we, { field: e, value: t, onChange: n, id: l, path: c, errors: s, describedBy: S, label: N, scope: o }),
    g && /* @__PURE__ */ r("p", { id: g, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    d && /* @__PURE__ */ r("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function we({ field: e, value: t, onChange: n, id: c, path: s, errors: i, describedBy: o, label: p, scope: l = {} }) {
  const { Input: d, Textarea: g, Switch: S, MediaPickerInput: N, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: x, SelectValue: $, SelectContent: C, SelectItem: M } = Q, a = i[s] !== void 0, v = e.config ?? {}, E = yc[e.type];
  if (E)
    return /* @__PURE__ */ r(E, { field: e, value: t, onChange: n, errors: Ir(i, s), id: c, describedBy: o });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ r(
      bc,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: n,
        tokens: v.tokens,
        multiline: e.type === "textarea",
        invalid: a,
        describedBy: o,
        maxLength: typeof v.max == "number" ? v.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ r(
        g,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": o,
          onChange: (_) => n(_.target.value)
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
          "aria-invalid": a,
          "aria-describedby": o,
          min: v.min,
          max: v.max,
          step: v.step ?? "any",
          onChange: (_) => n(Ar(_.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ r(
        d,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": o,
          onChange: (_) => n(_.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ r(S, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (_) => n(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = ue(e), A = e.type !== "select";
      if (v.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), P = (F, B) => {
          const Z = B ? [...L, F] : L.filter((T) => T !== F);
          n(A ? Z.map(Number) : Z);
        };
        return /* @__PURE__ */ r("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((F) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ r(f, { checked: L.includes(F.value), onCheckedChange: (B) => P(F.value, B === !0) }),
          F.label,
          F.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: F.hint })
        ] }, F.value)) });
      }
      const O = Array.isArray(t) ? t[0] : t;
      if (v.display === "radio")
        return /* @__PURE__ */ r("div", { role: "radiogroup", "aria-labelledby": `${c}-label`, "aria-describedby": o, "aria-invalid": a, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: _.map((L) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ r(
            "input",
            {
              type: "radio",
              name: c,
              value: L.value,
              checked: String(O ?? "") === L.value,
              onChange: () => n(be(ie(L.value), A)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ r("span", { className: "cm:font-medium cm:leading-5", children: L.label }),
            L.hint && /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: L.hint })
          ] })
        ] }, L.value)) });
      const D = Fr(O, _);
      return /* @__PURE__ */ u(y, { value: D, onValueChange: (L) => n(be(L, A)), children: [
        /* @__PURE__ */ r(x, { id: c, className: "cm:w-full", "aria-invalid": a, "aria-describedby": o, children: /* @__PURE__ */ r($, { placeholder: "—" }) }),
        /* @__PURE__ */ u(C, { children: [
          (!e.required || D === G) && /* @__PURE__ */ r(M, { value: G, children: "—" }),
          _.map((L) => /* @__PURE__ */ u(M, { value: ie(L.value), children: [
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
          invalid: a,
          types: Array.isArray(v.types) ? v.types : v.image_only ? ["image"] : void 0,
          onChange: (_) => n(_)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ r(
        b,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: a,
          labelledBy: `${c}-label`,
          onChange: (_) => n(_ ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ r(Cc, { field: e, value: t, onChange: n, path: s, errors: i }) : /* @__PURE__ */ r(se, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: s, scope: l, onChange: (_) => n(_) });
    case "repeater":
      return /* @__PURE__ */ r(xc, { field: e, value: t, onChange: n, path: s, errors: i, label: p, scope: l });
    default:
      return /* @__PURE__ */ r(
        d,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": a,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: v.placeholder,
          onChange: (_) => n(_.target.value)
        }
      );
  }
}
const Ze = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Ze(t)));
function xc({ field: e, value: t, onChange: n, path: c, errors: s, label: i, scope: o = {} }) {
  const { Button: p } = Q, l = Array.isArray(t) ? t : [], d = ae([]), g = ae(0);
  for (; d.current.length < l.length; ) d.current.push(g.current++);
  d.current.length = l.length;
  const [S, N] = me(() => /* @__PURE__ */ new Set()), b = (M, a) => {
    d.current = a, n(M);
  }, f = () => Object.fromEntries((e.fields ?? []).map((M) => [M.handle, M.config?.default !== void 0 ? M.config.default : M.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, x = (M) => /^[aeiou]/i.test(M) ? "an" : "a", $ = typeof e.config?.max == "number" ? e.config.max : null, C = (M, a) => M.map((v, E) => E === a - 1 ? M[a] : E === a ? M[a - 1] : v);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-2", children: [
    l.map((M, a) => {
      const v = d.current[a], E = `${c}.${a}`, _ = Object.keys(s).some((j) => j === E || j.startsWith(`${E}.`)), A = e.config?.summary_targets, O = typeof A == "string" ? M[A] : null, D = Array.isArray(O) ? O.flatMap((j) => typeof j?.label == "string" && j.label ? [j.label] : []) : [], P = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? Q.cardSummary(pe(e.fields ?? [], M, o, re)), F = _ || S.has(v) || P === "", B = P || (Ze(M) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${a + 1}` : h("New :item", { item: y ?? i.toLowerCase() })), Z = `${a + 1}. ${B.split(" · ")[0]}`, T = () => N((j) => {
        const U = new Set(j);
        return F ? U.delete(v) : U.add(v), U;
      }), H = `${E.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: V("cm:rounded-lg cm:border cm:bg-card", _ && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": F,
              "aria-controls": H,
              onClick: T,
              disabled: _ || P === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: V("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !F && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  a + 1,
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
              disabled: a === 0,
              title: h("Move up"),
              "aria-label": h("Move :name up", { name: Z }),
              onClick: () => b(C(l, a), C(d.current, a)),
              children: /* @__PURE__ */ r(jr, {})
            }
          ),
          /* @__PURE__ */ r(je, { name: Z, onClick: () => b(l.filter((j, U) => U !== a), d.current.filter((j, U) => U !== a)) })
        ] }),
        /* @__PURE__ */ r("div", { id: H, hidden: !F, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ r(
          se,
          {
            fields: e.fields ?? [],
            values: M,
            errors: s,
            pathPrefix: E,
            scope: o,
            onChange: (j) => b(l.map((U, Ke) => Ke === a ? j : U), d.current)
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
        disabled: $ !== null && l.length >= $,
        onClick: () => {
          const M = g.current++;
          N((a) => new Set(a).add(M)), b([...l, f()], [...d.current, M]);
        },
        children: y ? h(x(y) === "an" ? h("Add an :item") : h("Add a :item"), { item: y }) : h("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function Cc({ field: e, value: t, onChange: n, path: c, errors: s }) {
  const { LanguageTabs: i } = Q, o = t ?? {}, p = e.fields ?? [], l = String(e.config?.main ?? p[0]?.handle ?? ""), d = (b) => Object.keys(s).some((f) => f === `${c}.${b}` || f.startsWith(`${c}.${b}.`)), [g, S] = me(() => p.find((b) => d(b.handle))?.handle ?? l), N = (b) => o[b] === null || o[b] === void 0 || o[b] === "";
  return /* @__PURE__ */ r(
    i,
    {
      value: g,
      onValueChange: S,
      label: e.label,
      languages: p.map((b) => ({
        code: b.handle,
        name: b.label,
        main: b.handle === l,
        missing: b.handle !== l && N(b.handle),
        status: d(b.handle) ? { tone: "warning", label: h("Has an error") } : void 0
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
function wc(e, t = {}) {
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
  const { Button: e, Dialog: t, DialogContent: n, DialogDescription: c, DialogFooter: s, DialogHeader: i, DialogTitle: o } = R, [p, l] = w.useState(!1), [d, g] = w.useState(null), S = w.useRef(null), N = w.useRef(null), b = w.useRef(null), f = w.useMemo(() => Sc((C) => {
    l(C !== null), C && g(C);
  }), []);
  w.useEffect(() => () => f.settle(!1), [f]);
  const y = w.useCallback((C, M = {}) => (S.current = Nc(), f.ask(wc(C, { title: h("Are you sure?"), ...M }))), [f]), x = d?.description ? void 0 : { "aria-describedby": void 0 }, $ = /* @__PURE__ */ r(t, { open: p, onOpenChange: (C) => {
    C || f.settle(!1);
  }, children: /* @__PURE__ */ u(
    n,
    {
      role: "alertdialog",
      showCloseButton: !1,
      "data-commerce-confirm": "",
      ...x,
      onInteractOutside: (C) => C.preventDefault(),
      onOpenAutoFocus: (C) => {
        C.preventDefault(), (d?.destructive ? N : b).current?.focus();
      },
      onCloseAutoFocus: (C) => {
        C.preventDefault(), S.current?.isConnected && S.current.focus();
      },
      children: [
        /* @__PURE__ */ u(i, { className: "cm:gap-1.5", children: [
          /* @__PURE__ */ r(o, { className: "cm:leading-snug", children: d?.title }),
          d?.description && /* @__PURE__ */ r(c, { children: d.description })
        ] }),
        /* @__PURE__ */ u(s, { children: [
          /* @__PURE__ */ r(e, { ref: N, type: "button", variant: "outline", onClick: () => f.settle(!1), children: d?.cancelLabel || h("Cancel") }),
          /* @__PURE__ */ r(e, { ref: b, type: "button", variant: d?.destructive ? "destructive" : "default", onClick: () => f.settle(!0), children: d?.confirmLabel || h("Continue") })
        ] })
      ]
    }
  ) });
  return [y, $];
}
function Tc(e, t, n, c) {
  const s = w.useRef(n ?? null), [i, o] = w.useState(0), [p, l] = w.useState(0), d = e.errors.version, g = () => {
    s.current = n ?? null, e.setData(t), e.setDefaults(t), e.clearErrors(), o((S) => S + 1);
  };
  return w.useEffect(() => {
    n && s.current && n !== s.current && !e.isDirty && !e.processing && !d && g();
  }, [n, e.isDirty, e.processing]), {
    round: i,
    version: () => s.current,
    saved: (S) => {
      s.current = c(S.props) ?? null;
    },
    refused: (S) => {
      S.version && l((N) => N + 1);
    },
    notice: (S) => d ? /* @__PURE__ */ r(
      $c,
      {
        message: d,
        processing: e.processing,
        onLoadTheirs: g,
        onSaveMine: () => {
          s.current = n ?? null, S();
        }
      },
      p
    ) : null
  };
}
function $c({ message: e, processing: t, onSaveMine: n, onLoadTheirs: c }) {
  const { Button: s } = R, [i, o] = kc(), p = w.useRef(null);
  return w.useEffect(() => {
    p.current?.scrollIntoView({ block: "center" });
  }, []), /* @__PURE__ */ u("div", { ref: p, role: "alert", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-lg cm:border cm:border-destructive cm:p-3 cm:text-sm cm:text-destructive", children: [
    /* @__PURE__ */ r("span", { children: e }),
    /* @__PURE__ */ u("span", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
      /* @__PURE__ */ r(s, { type: "button", variant: "outline", size: "sm", className: "cm:text-foreground", onClick: c, children: h("Load theirs") }),
      /* @__PURE__ */ r(s, { type: "button", variant: "destructive", size: "sm", disabled: t, onClick: async () => {
        await i({ title: h("Save your version over theirs?"), description: h("Their changes are replaced."), confirmLabel: h("Save mine anyway"), destructive: !0 }) && n();
      }, children: h("Save mine anyway") })
    ] }),
    o
  ] });
}
function Mc({ form: e, id: t, storageKey: n, footer: c, onProcessing: s }) {
  const { Button: i, Card: o, CardContent: p, CollapsibleCard: l, CollapsibleCardGroup: d, useUnsavedChanges: g } = R, S = R.cardSummary, N = J.useForm({ values: e.values }), { data: b, setData: f, errors: y, processing: x, isDirty: $, ...C } = N, M = Tc(N, { values: e.values }, e.version, (D) => D.form?.version), a = w.useRef(!1), v = () => {
    a.current || (a.current = !0, C.transform((D) => ({ ...D, version: M.version() })), C[e.method](e.action, { preserveScroll: !0, onSuccess: M.saved, onError: M.refused, onFinish: () => {
      a.current = !1;
    } }));
  };
  w.useEffect(() => s?.(x), [x, s]), g($, v);
  const E = e.fields, _ = e.sections?.length ? e.sections : [{ title: null, description: null, fields: E.map((D) => D.handle) }], A = Object.keys(y), O = (D, L = null) => /* @__PURE__ */ r(
    se,
    {
      fields: E.filter((P) => D.includes(P.handle)),
      values: b.values,
      errors: y,
      pathPrefix: "values",
      section: L,
      onChange: (P) => f("values", P)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (D) => {
    D.preventDefault(), v();
  }, children: [
    M.notice(v),
    y.section && /* @__PURE__ */ r("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ r(d, { className: "cm:gap-6", children: _.map((D, L) => D.title === null ? /* @__PURE__ */ r(o, { children: /* @__PURE__ */ r(p, { children: O(D.fields) }) }, `untitled-${L}`) : /* @__PURE__ */ r(
      l,
      {
        title: D.title,
        description: D.description ?? void 0,
        summary: S(pe(E.filter((P) => D.fields.includes(P.handle)), b.values)) || void 0,
        storageKey: n ? `${n}:${D.title}` : void 0,
        hasErrors: D.fields.some((P) => A.some((F) => F === `values.${P}` || F.startsWith(`values.${P}.`))),
        children: O(D.fields, D.title)
      },
      D.title
    )) }, M.round),
    (t === void 0 || c) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ r(i, { type: "submit", disabled: x, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Ge({ items: e, current: t, label: n = h("Sections") }) {
  const { Link: c } = J;
  return /* @__PURE__ */ r("nav", { "aria-label": n, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((s) => /* @__PURE__ */ r(
    c,
    {
      href: K(s.href),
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
function Ec({ sections: e, current: t, title: n, description: c, primary: s, parent: i, children: o }) {
  ge();
  const p = i ? { label: i.label, href: K(i.href) } : void 0;
  return _r([{ label: h("Shop") }, { label: h("Store settings"), href: K("commerce/settings") }, ...p ? [p] : [], { label: n }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ r(Ge, { items: e, current: t, label: h("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ r(qe, { title: n, description: c, primary: s, back: p }),
      o
    ] })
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
function Dc({ tone: e = "neutral", children: t }) {
  const { Badge: n } = de;
  return /* @__PURE__ */ r(n, { variant: _c[e] ?? "secondary", children: t });
}
function Lc() {
  Object.assign(ne.components, { AdminCard: lc, CardFolds: ac, Chart: dc, EmptyState: uc, KpiCard: hc, MoneyInput: ze, PageHeader: qe, SchemaFormView: Mc, SectionNav: Ge, SettingsLayout: Ec, StatusBadge: Dc });
}
Je();
Lc();
nc();
Pr();
export {
  Oc as $,
  lc as A,
  zc as B,
  ac as C,
  je as D,
  uc as E,
  Ee as F,
  se as G,
  ye as H,
  Be as I,
  Ec as J,
  hc as K,
  Bc as L,
  ze as M,
  Vc as N,
  me as O,
  qe as P,
  _t as Q,
  w as R,
  Dc as S,
  Ue as T,
  ae as U,
  de as V,
  Rc as W,
  Pe as X,
  Uc as Y,
  Fc as Z,
  jr as _,
  _r as a,
  jc as a0,
  Wc as a1,
  Hc as a2,
  $r as a3,
  Jc as a4,
  Gc as a5,
  Kc as a6,
  Ac as a7,
  qc as a8,
  Zc as a9,
  vt as aa,
  yt as ab,
  Or as ac,
  ft as ad,
  $t as ae,
  ht as af,
  gt as ag,
  Ht as ah,
  Ft as ai,
  Tt as aj,
  Pt as ak,
  At as al,
  Ct as am,
  rt as an,
  tt as ao,
  nt as ap,
  st as aq,
  K as b,
  r as c,
  R as d,
  Tc as e,
  Xc as f,
  kc as g,
  pc as h,
  J as i,
  u as j,
  Qc as k,
  Ic as l,
  ne as m,
  es as n,
  dc as o,
  Me as p,
  re as q,
  Pc as r,
  Yc as s,
  h as t,
  ge as u,
  ve as v,
  Nc as w,
  ce as x,
  Mc as y,
  V as z
};
