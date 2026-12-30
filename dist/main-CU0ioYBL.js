const Se = { symbol: "Rp", position: "left", space: !0, thousands: ".", decimal: ",", decimals: 0 };
let Y = Se;
function Xe(e) {
  Y = { ...Se, ...e ?? {} };
}
function Ye() {
  return Y;
}
const Ne = " ";
function ce(e, t = Y) {
  const n = e < 0, r = Math.abs(Math.round(e)), s = 10 ** t.decimals, i = Math.floor(r / s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(r % s).padStart(t.decimals, "0") : "", p = i + o, l = t.space ? Ne : "", m = t.position === "left" ? `${t.symbol}${l}${p}` : `${p}${l}${t.symbol}`;
  return n ? `-${m}` : m;
}
const Je = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function _r(e, t = Y) {
  const n = Math.abs(e) / 10 ** t.decimals;
  if (n < 1e3)
    return ce(e, t);
  const r = Je.format(n), s = t.space ? Ne : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${s}${r}` : `${r}${s}${t.symbol}`);
}
function ke(e, t = Y) {
  let n = e.replace(t.symbol, "").replace(/\s/g, "");
  const r = n.startsWith("-");
  n = n.replace(/^-/, "").split(t.thousands).join("");
  const [s, i = ""] = n.split(t.decimal);
  if (!/^\d*$/.test(s) || !/^\d*$/.test(i) || s + i === "")
    return null;
  const o = Number(s || "0") * 10 ** t.decimals + Number(i.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return r ? -o : o;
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
  formatMoney: ce,
  parseMoney: ke,
  components: {}
};
function et() {
  window.SunriceCommerce = ne;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const n = e.shift();
      try {
        n?.(ne);
      } catch (r) {
        console.error("SunriceCommerceQueue call failed", r);
      }
    }
  })(), e.push = ((...n) => (n.forEach((r) => r(ne)), e.length)), window.SunriceCommerceQueue = e;
}
const k = globalThis.Sunrice?.modules?.react;
if (!k)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const tt = k.Activity, nt = k.Children, ct = k.Component, rt = k.Fragment, st = k.Profiler, ot = k.PureComponent, at = k.StrictMode, it = k.Suspense, lt = k.ViewTransition, mt = k.act, dt = k.addTransitionType, ut = k.cache, pt = k.cacheSignal, gt = k.captureOwnerStack, ht = k.cloneElement, ft = k.createContext, bt = k.createElement, yt = k.createRef, vt = k.forwardRef, xt = k.isValidElement, Ct = k.lazy, wt = k.memo, St = k.startTransition, Nt = k.unstable_useCacheRefresh, kt = k.use, Tt = k.useActionState, $t = k.useCallback, Et = k.useContext, Mt = k.useDebugValue, _t = k.useDeferredValue, Dt = k.useEffect, Lt = k.useEffectEvent, Pt = k.useId, It = k.useImperativeHandle, At = k.useInsertionEffect, Ft = k.useLayoutEffect, Rt = k.useMemo, Ot = k.useOptimistic, jt = k.useReducer, ae = k.useRef, me = k.useState, zt = k.useSyncExternalStore, Ht = k.useTransition, Vt = k.version, Bt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: tt,
  Children: nt,
  Component: ct,
  Fragment: rt,
  Profiler: st,
  PureComponent: ot,
  StrictMode: at,
  Suspense: it,
  ViewTransition: lt,
  act: mt,
  addTransitionType: dt,
  cache: ut,
  cacheSignal: pt,
  captureOwnerStack: gt,
  cloneElement: ht,
  createContext: ft,
  createElement: bt,
  createRef: yt,
  default: k,
  forwardRef: vt,
  isValidElement: xt,
  lazy: Ct,
  memo: wt,
  startTransition: St,
  unstable_useCacheRefresh: Nt,
  use: kt,
  useActionState: Tt,
  useCallback: $t,
  useContext: Et,
  useDebugValue: Mt,
  useDeferredValue: _t,
  useEffect: Dt,
  useEffectEvent: Lt,
  useId: Pt,
  useImperativeHandle: It,
  useInsertionEffect: At,
  useLayoutEffect: Ft,
  useMemo: Rt,
  useOptimistic: Ot,
  useReducer: jt,
  useRef: ae,
  useState: me,
  useSyncExternalStore: zt,
  useTransition: Ht,
  version: Vt
}, Symbol.toStringTag, { value: "Module" })), I = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!I)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
I.App;
I.Deferred;
I.Form;
const Ut = I.Head;
I.InfiniteScroll;
const Wt = I.Link;
I.WhenMounted;
I.WhenVisible;
I.config;
I.createInertiaApp;
I.http;
I.progress;
I.resetLayoutProps;
const qt = I.router;
I.setLayoutProps;
const Zt = I.useForm;
I.useFormContext;
I.useHttp;
const Gt = I.usePage;
I.usePoll;
I.usePrefetch;
I.useRemember;
const d = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!d)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Kt = d.Badge, Qt = d.Button, Xt = d.Card, Yt = d.CardContent, Jt = d.CardDescription, en = d.CardFooter, tn = d.CardHeader, nn = d.cardSummary, cn = d.CardTitle, rn = d.Checkbox, sn = d.CodeEditor, on = d.CollapsibleCard, an = d.CollapsibleCardGroup, ln = d.Command, mn = d.CommandEmpty, dn = d.CommandGroup, un = d.CommandInput, pn = d.CommandItem, gn = d.CommandList, hn = d.CommandSeparator, fn = d.DatePicker, bn = d.DeveloperHelp, yn = d.Dialog, vn = d.DialogContent, xn = d.DialogDescription, Cn = d.DialogFooter, wn = d.DialogHeader, Sn = d.DialogTitle, Nn = d.DialogTrigger, kn = d.DropdownMenu, Tn = d.DropdownMenuCheckboxItem, $n = d.DropdownMenuContent, En = d.DropdownMenuItem, Mn = d.DropdownMenuLabel, _n = d.DropdownMenuSeparator, Dn = d.DropdownMenuTrigger, Ln = d.FormSections, Pn = d.Input, In = d.KeptEditsNotice, An = d.Label, Fn = d.LanguageTabs, Rn = d.LinkAttributes, On = d.LinkSourcePicker, jn = d.MediaPickerInput, zn = d.moveItem, Hn = d.PageHeader, Vn = d.Popover, Bn = d.PopoverAnchor, Un = d.PopoverContent, Wn = d.PopoverTrigger, qn = d.registerCommandSource, Zn = d.RichTextEditor, Gn = d.Select, Kn = d.SelectContent, Qn = d.SelectItem, Xn = d.SelectTrigger, Yn = d.SelectValue, Jn = d.Separator, ec = d.SettingsLayout, tc = d.SettingsNav, nc = d.Skeleton, cc = d.SortableHandle, rc = d.SortableList, sc = d.Switch, oc = d.Table, ac = d.TableBody, ic = d.TableCell, lc = d.TableHead, mc = d.TableHeader, dc = d.TableRow, uc = d.Tabs, pc = d.TabsContent, gc = d.TabsList, hc = d.TabsTrigger, fc = d.Textarea, bc = d.Tooltip, yc = d.TooltipContent, vc = d.TooltipTrigger, xc = d.toast, Cc = d.TrashBanner, wc = d.TrashHint, Sc = d.TrashTitle, Te = d.useBreadcrumbs, Nc = d.useEditLock, kc = d.useTablePreferences, Tc = d.useUnsavedChanges, $c = d.ViewingNotice, $e = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Kt,
  Button: Qt,
  Card: Xt,
  CardContent: Yt,
  CardDescription: Jt,
  CardFooter: en,
  CardHeader: tn,
  CardTitle: cn,
  Checkbox: rn,
  CodeEditor: sn,
  CollapsibleCard: on,
  CollapsibleCardGroup: an,
  Command: ln,
  CommandEmpty: mn,
  CommandGroup: dn,
  CommandInput: un,
  CommandItem: pn,
  CommandList: gn,
  CommandSeparator: hn,
  DatePicker: fn,
  DeveloperHelp: bn,
  Dialog: yn,
  DialogContent: vn,
  DialogDescription: xn,
  DialogFooter: Cn,
  DialogHeader: wn,
  DialogTitle: Sn,
  DialogTrigger: Nn,
  DropdownMenu: kn,
  DropdownMenuCheckboxItem: Tn,
  DropdownMenuContent: $n,
  DropdownMenuItem: En,
  DropdownMenuLabel: Mn,
  DropdownMenuSeparator: _n,
  DropdownMenuTrigger: Dn,
  FormSections: Ln,
  Input: Pn,
  KeptEditsNotice: In,
  Label: An,
  LanguageTabs: Fn,
  LinkAttributes: Rn,
  LinkSourcePicker: On,
  MediaPickerInput: jn,
  PageHeader: Hn,
  Popover: Vn,
  PopoverAnchor: Bn,
  PopoverContent: Un,
  PopoverTrigger: Wn,
  RichTextEditor: Zn,
  Select: Gn,
  SelectContent: Kn,
  SelectItem: Qn,
  SelectTrigger: Xn,
  SelectValue: Yn,
  Separator: Jn,
  SettingsLayout: ec,
  SettingsNav: tc,
  Skeleton: nc,
  SortableHandle: cc,
  SortableList: rc,
  Switch: sc,
  Table: oc,
  TableBody: ac,
  TableCell: ic,
  TableHead: lc,
  TableHeader: mc,
  TableRow: dc,
  Tabs: uc,
  TabsContent: pc,
  TabsList: gc,
  TabsTrigger: hc,
  Textarea: fc,
  Tooltip: bc,
  TooltipContent: yc,
  TooltipTrigger: vc,
  TrashBanner: Cc,
  TrashHint: wc,
  TrashTitle: Sc,
  ViewingNotice: $c,
  cardSummary: nn,
  moveItem: zn,
  registerCommandSource: qn,
  toast: xc,
  useBreadcrumbs: Te,
  useEditLock: Nc,
  useTablePreferences: kc,
  useUnsavedChanges: Tc
}, Symbol.toStringTag, { value: "Module" })), ge = 3, Ee = () => window.Sunrice, w = Bt, R = $e, J = {
  router: qt,
  Link: Wt,
  Head: Ut,
  usePage: Gt,
  useForm: Zt
}, Dr = R.toast, Ec = Te;
function g(e, t) {
  const n = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof n == "string")
    return n;
  let r = e;
  for (const s of Object.keys(t ?? {}).sort((i, o) => o.length - i.length))
    r = r.replaceAll(`:${s}`, String(t?.[s] ?? ""));
  return r;
}
function Me() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function K(e = "") {
  return e.startsWith("/") ? e : Ee().adminUrl(e);
}
async function re(e, t = {}) {
  const n = document.querySelector('meta[name="csrf-token"]')?.content, r = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...n ? { "X-CSRF-TOKEN": n } : {}, ...t.headers }
  });
  if (!r.ok)
    throw new Error(`${r.status} ${r.statusText}`);
  return await r.json();
}
function Mc(e) {
  const t = Ee();
  if (t.version !== ge)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ge}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [n, r] of Object.entries(e))
    t.registerPageLoader(n, r);
}
const _c = {
  "Commerce/Confirmations/Index": () => import("./Index-CeNOcfH1.js"),
  "Commerce/Customers/Show": () => import("./Show-DBpgIUXl.js"),
  "Commerce/Dashboard": () => import("./Dashboard-ZLAFVQZh.js"),
  "Commerce/Inventory/Index": () => import("./Index-Dzoxr-7U.js"),
  "Commerce/Loyalty/Section": () => import("./Section-Cafa1FW-.js"),
  "Commerce/Loyalty/Show": () => import("./Show-V3jzSJBl.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-BPbpcLc3.js"),
  "Commerce/Marketing/Report": () => import("./Report-CqcTaEwA.js"),
  "Commerce/Orders/Editor": () => import("./Editor-XhLN_hNo.js"),
  "Commerce/Orders/Show": () => import("./Show-mq2Txx9w.js"),
  "Commerce/Products/Index": () => import("./Index-DDNm_iHS.js"),
  "Commerce/Products/Import": () => import("./Import-TX0Q7yxV.js"),
  "Commerce/Reports/Show": () => import("./Show-It8pM-Fa.js"),
  "Commerce/Settings/Section": () => import("./Section-BSOxmqo7.js"),
  "Commerce/Settings/Emails": () => import("./Emails-BxL5sjMy.js"),
  "Commerce/Settings/Features": () => import("./Features-1nWcSTt8.js"),
  "Commerce/Settings/Payments": () => import("./Payments-DGIgx2Vg.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-C4zy2SKn.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-AxdNTcAH.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-D0tYJUeC.js")
};
function Dc() {
  Mc(_c);
}
const ee = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!ee)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const _e = ee.Fragment, c = ee.jsx, u = ee.jsxs;
ee.jsx;
const he = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function De(e, t) {
  const n = e.condition;
  if (!n) return !0;
  const r = "rules" in n ? n.rules : [n];
  if (r.length === 0) return !0;
  const s = r.map((i) => {
    const o = t?.[i.field], p = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), l = (Array.isArray(o) ? o : [o]).map(he).includes(he(i.value));
    return i.operator === "equals" ? l : i.operator === "not_equals" ? !l : i.operator === "filled" ? p : !p;
  });
  return "rules" in n && n.match === "any" ? s.includes(!0) : !s.includes(!1);
}
function de(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((n) => {
    if (typeof n != "object" || n === null) return { value: String(n), label: String(n) };
    const r = n, s = typeof r.hint == "string" && r.hint !== "" ? r.hint : void 0;
    return { value: String(r.value), label: String(r.label ?? r.value), ...s ? { hint: s } : {} };
  }) : [];
}
function Lr(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function Lc(e, t) {
  const n = {};
  for (const [r, s] of Object.entries(e))
    r === t ? n[""] = s : r.startsWith(`${t}.`) && (n[r.slice(t.length + 1)] = s);
  return n;
}
function Pc(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const G = "__none", Le = "__empty", ie = (e) => e === "" ? Le : e;
function Ic(e, t) {
  return e == null || e === "" && !t.some((n) => n.value === "") ? G : ie(String(e));
}
function fe(e, t) {
  return e === G ? null : e === Le ? "" : t ? Number(e) : e;
}
const Ac = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function ue(e, t, n = {}, r = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const s = { ...n, ...t };
  return e.filter((i) => De(i, s) && !Ac.has(i.type) && !i.config?.secret).flatMap((i) => {
    const o = t[i.handle];
    if (i.type === "group") return ue(i.fields ?? [], o, s, r);
    if (i.type === "commerce_region") {
      const h = o && typeof o == "object" ? o.label : null;
      return typeof h == "string" && h !== "" ? [h] : [];
    }
    const p = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", l = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "", m = i.type === "commerce_money" && typeof o == "number" ? r(o) : o;
    if (i.type === "commerce_money" || (p || l) && o !== null && o !== void 0 && o !== "")
      return [m == null || m === "" ? m : `${p}${String(m)}${l}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const h = de(i), S = (N) => h.find((b) => b.value === String(N))?.label ?? N;
      return [Array.isArray(o) ? o.map(S).join(", ") : o == null ? o : S(o)];
    }
    return [o];
  });
}
function Pe(e) {
  var t, n, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var s = e.length;
    for (t = 0; t < s; t++) e[t] && (n = Pe(e[t])) && (r && (r += " "), r += n);
  } else for (n in e) e[n] && (r && (r += " "), r += n);
  return r;
}
function Fc() {
  for (var e, t, n = 0, r = "", s = arguments.length; n < s; n++) (e = arguments[n]) && (t = Pe(e)) && (r && (r += " "), r += t);
  return r;
}
function H(...e) {
  return Fc(e);
}
function j({ className: e, children: t }) {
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
const Pr = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ c("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ c("path", { d: "m21 21-4.3-4.3" })
] }), Ir = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ c("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ c("path", { d: "M9 3v18M15 3v18" })
] }), Ar = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), Rc = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), Fr = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), Rr = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), Or = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "m15 18-6-6 6-6" }) }), jr = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "m9 18 6-6-6-6" }) }), Ie = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "M18 6 6 18M6 6l12 12" }) }), zr = (e) => /* @__PURE__ */ c(j, { ...e, children: /* @__PURE__ */ c("path", { d: "M20 6 9 17l-5-5" }) }), Hr = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ c("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ c("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), Vr = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ c("circle", { cx: "5", cy: "12", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "19", cy: "12", r: "1" })
] }), Br = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ c("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ c("circle", { cx: "12", cy: "19", r: "1" })
] });
function Oc(e, t) {
  const n = e.trim();
  return t ? n.toUpperCase() : n;
}
function jc(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((n) => String(n).trim()).filter((n) => n !== "");
}
function Ae({ field: e, value: t, onChange: n, errors: r, id: s, describedBy: i }) {
  const { Button: o, Popover: p, PopoverAnchor: l, PopoverContent: m, PopoverTrigger: h, Command: S, CommandEmpty: N, CommandInput: b, CommandItem: f, CommandList: y } = R, x = e.config ?? {}, $ = de(e), C = x.creatable !== !1, E = x.uppercase === !0, a = jc(t), [v, M] = w.useState(!1), [_, A] = w.useState(""), O = (T) => $.find((V) => V.value === T), D = (T) => O(T)?.label ?? T, L = (T) => $.filter((V) => V.label.toLowerCase() === D(T).toLowerCase()).length > 1, P = Oc(_, E), F = P === "" || $.some((T) => T.value.toLowerCase() === P.toLowerCase() || T.label.toLowerCase() === P.toLowerCase()), B = (T) => n(a.includes(T) ? a.filter((V) => V !== T) : [...a, T]), Z = () => {
    P !== "" && !a.includes(P) && n([...a, P]), A("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: v, onOpenChange: (T) => {
      M(T), T || A("");
    }, children: [
      /* @__PURE__ */ c(l, { asChild: !0, children: /* @__PURE__ */ u("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        r?.[""] && "cm:border-destructive"
      ), children: [
        a.map((T) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(T),
          L(T) && O(T)?.hint && /* @__PURE__ */ c("span", { className: "cm:font-normal cm:text-muted-foreground", children: O(T)?.hint }),
          /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "aria-label": g("Remove :name", { name: D(T) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => B(T),
              children: /* @__PURE__ */ c(Ie, { className: "cm:size-3" })
            }
          )
        ] }, T)),
        /* @__PURE__ */ c(h, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: s,
            type: "button",
            role: "combobox",
            "aria-expanded": v,
            "aria-invalid": !!r?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: a.length === 0 ? String(x.placeholder ?? g("Choose…")) : g("Add…") }),
              /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ c(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(S, { children: [
        /* @__PURE__ */ c(b, { placeholder: typeof x.input_placeholder == "string" ? x.input_placeholder : g(C ? "Search or add…" : "Search…"), value: _, onValueChange: A }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ c(N, { children: C && $.length === 0 ? g("Type to add.") : g(C && P !== "" ? "Not in the list." : "Nothing found.") }),
          C && !F && !a.includes(P) && /* @__PURE__ */ c(f, { value: `__add ${P}`, keywords: [_], onSelect: Z, children: /* @__PURE__ */ c("span", { className: "cm:truncate", children: g("Add “:value”", { value: P }) }) }),
          [...$, ...a.filter((T) => !$.some((V) => V.value === T)).map((T) => ({ value: T, label: T }))].map((T) => /* @__PURE__ */ u(f, { value: `${T.label} ${T.hint ?? ""} ${T.value}`, onSelect: () => {
            B(T.value), A("");
          }, children: [
            /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", a.includes(T.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ c("span", { className: "cm:truncate", children: T.label }),
            T.hint && /* @__PURE__ */ c("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: T.hint })
          ] }, T.value))
        ] })
      ] }) })
    ] }),
    a.length > 1 && /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => n([]), children: g("Clear all") }) })
  ] });
}
const Fe = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let X = { weight: "g", dimension: "mm" };
function zc(e) {
  X = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : X.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : X.dimension
  };
}
const Ur = () => X.weight, Wr = () => X.dimension;
function qr(e, t) {
  return e === null ? "" : String(Number((e / Fe[t]).toFixed(6)));
}
function Zr(e, t) {
  const n = e.trim().replace(",", ".");
  if (n === "") return null;
  const r = Number(n);
  return Number.isFinite(r) ? Math.max(0, Math.round(r * Fe[t])) : null;
}
function le(e, t) {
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
    }).formatToParts(n).map((s) => [s.type, s.value]));
  } catch {
    return le(e);
  }
  return `${r.year}-${r.month}-${r.day}T${r.hour === "24" ? "00" : r.hour}:${r.minute}`;
}
function be(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let q = {};
function Hc(e, t, n) {
  q = { timeZone: e || void 0, label: t || void 0, locale: n || void 0 };
}
const Re = { day: "numeric", month: "short", year: "numeric" }, Vc = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
function ye(e = q.locale) {
  return e === "en" ? "en-GB" : e;
}
function Oe(e, t, n = q.timeZone) {
  if (!e) return "—";
  const r = /^\d{4}-\d{2}-\d{2}$/.test(e), s = new Date(e);
  if (Number.isNaN(s.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(ye(), { ...t, timeZone: r ? "UTC" : n }).format(s);
  } catch {
    return new Intl.DateTimeFormat(ye(), t).format(s);
  }
}
function Gr(e, t) {
  return Oe(e, { ...Re, ...Vc }, t ?? q.timeZone);
}
function Kr(e, t, n = Re) {
  return Oe(e, n, q.timeZone);
}
function Qr() {
  return q.timeZone;
}
function Bc(e, t, n = (/* @__PURE__ */ new Date()).getFullYear()) {
  const r = (s, i) => new Intl.DateTimeFormat("en-GB", { timeZone: s, dateStyle: "short", timeStyle: "short" }).format(Date.UTC(n, i, 15, 12));
  return e === t || [0, 6].every((s) => r(e, s) === r(t, s));
}
function Xr(e = new Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const t = q.timeZone;
  if (!t) return null;
  try {
    if (Bc(t, e)) return null;
  } catch {
  }
  return { city: t.includes("/") ? t.split("/").pop().replace(/_/g, " ") : null, label: q.label ?? t };
}
function pe() {
  const { props: e } = J.usePage(), t = e.commerce ?? {};
  return Xe(t.currency), zc(t.units), Hc(t.timezone, t.timezone_label, Me()), t;
}
function je({ value: e, onChange: t, id: n }) {
  const { Input: r, Label: s } = R, { timezone: i, timezone_label: o } = pe(), p = o ? ` (${o})` : "", l = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(s, { htmlFor: `${n}-start`, children: [
          g("Starts"),
          p
        ] }),
        /* @__PURE__ */ c(
          r,
          {
            id: `${n}-start`,
            type: "datetime-local",
            value: le(l.start, i),
            onChange: (m) => t({ ...l, start: be(m.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(s, { htmlFor: `${n}-end`, children: [
          g("Ends"),
          p
        ] }),
        /* @__PURE__ */ c(
          r,
          {
            id: `${n}-end`,
            type: "datetime-local",
            value: le(l.end, i),
            onChange: (m) => t({ ...l, end: be(m.target.value) })
          }
        )
      ] })
    ] }),
    i && /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: g("Store time: :zone, as the shop shows it.", { zone: o && o !== i ? `${o} (${i.replace(/_/g, " ")})` : i.replace(/_/g, " ") }) })
  ] });
}
function ze({ name: e, onClick: t }) {
  const { Button: n } = R;
  return /* @__PURE__ */ c(n, { type: "button", size: "icon", variant: "ghost", className: "cm:size-8 cm:shrink-0", title: g("Remove"), "aria-label": g("Remove :name", { name: e }), onClick: t, children: /* @__PURE__ */ c(Ie, {}) });
}
function Uc({ field: e, id: t, value: n, errors: r, onChange: s }) {
  const { MediaPickerInput: i, SortableList: o, SortableHandle: p } = R, l = Array.isArray(n) ? n : [], [m, h] = w.useState({}), [S, N] = w.useState(!1), b = l.filter((x) => !m[x]).join(","), f = typeof e.config?.max == "number" ? e.config.max : null;
  w.useEffect(() => {
    if (!b) return;
    const x = new AbortController(), $ = new URLSearchParams();
    return b.split(",").forEach((C) => $.append("ids[]", C)), re(`${K("media/picker")}?${$}`, { signal: x.signal }).then(({ items: C }) => {
      x.signal.aborted || (h((E) => ({ ...E, ...Object.fromEntries(C.map((a) => [a.id, a])) })), N(!1));
    }).catch(() => {
      x.signal.aborted || N(!0);
    }), () => x.abort();
  }, [b]);
  const y = (x) => m[x]?.title || m[x]?.filename || g("Image #:id", { id: x });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    l.length > 0 && /* @__PURE__ */ c(o, { items: l, getId: String, getLabel: y, onReorder: s, className: "cm:grid cm:gap-2", children: (x, { handle: $ }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ c(p, { ...$, label: g("Move :name", { name: y(x) }) }),
      m[x]?.thumbnail && /* @__PURE__ */ c("img", { src: m[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ c("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: y(x) }),
      l[0] === x && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Cover") }),
      /* @__PURE__ */ c(ze, { name: y(x), onClick: () => s(l.filter((C) => C !== x)) })
    ] }) }),
    (f === null || l.length < f) && /* @__PURE__ */ c(
      i,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: f === null ? null : f - l.length,
        types: ["image"],
        invalid: !!r?.[""],
        onChange: (x) => s(Array.from(/* @__PURE__ */ new Set([...l, ...x ?? []])))
      }
    ),
    S && /* @__PURE__ */ c("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: g("Image previews could not be loaded.") })
  ] });
}
function He({
  value: e,
  onChange: t,
  id: n,
  placeholder: r,
  allowNull: s = !0,
  invalid: i,
  symbol: o = !1,
  describedBy: p,
  label: l
}) {
  const { Input: m } = R, h = (C) => C == null ? "" : ce(C).replace(/^[^\d-]+|[^\d]+$/g, ""), [S, N] = w.useState(h(e)), [b, f] = w.useState(!1);
  w.useEffect(() => {
    b || N(h(e));
  }, [e, b]);
  const y = Ye(), x = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, $ = /* @__PURE__ */ c(
    m,
    {
      id: n,
      "aria-label": l,
      inputMode: "decimal",
      value: S,
      placeholder: r,
      "aria-invalid": i || void 0,
      "aria-describedby": p,
      className: o ? "cm:tabular-nums" : void 0,
      style: o ? x : void 0,
      onFocus: () => f(!0),
      onChange: (C) => {
        N(C.target.value);
        const E = C.target.value.trim() === "" ? s ? null : 0 : ke(C.target.value);
        (E !== null || C.target.value.trim() === "") && t(E);
      },
      onBlur: () => {
        f(!1), N(h(e));
      }
    }
  );
  return o ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ c("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    $
  ] }) : $;
}
function Ve({ field: e, value: t, onChange: n, errors: r, id: s }) {
  return pe(), /* @__PURE__ */ c(
    He,
    {
      id: s,
      value: t,
      onChange: n,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!r?.[""]
    }
  );
}
const Wc = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function qc(e) {
  const t = typeof e == "string" ? Wc.exec(e) : null;
  if (!t) return null;
  const n = Number(t[1]), r = Number(t[2]);
  return Math.abs(n) <= 90 && Math.abs(r) <= 180 && !(n === 0 && r === 0) ? [n, r] : null;
}
function Zc(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let oe = null;
function Gc(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (oe ??= new Promise((n, r) => {
    const s = document.createElement("script");
    s.src = e, s.async = !0, s.onload = () => t.CommerceMap ? n(t.CommerceMap) : r(new Error("map")), s.onerror = () => {
      oe = null, r(new Error("map"));
    }, document.head.append(s);
  }), oe);
}
function Be({ field: e, value: t, onChange: n, errors: r, id: s }) {
  const { Button: i, Input: o } = R, p = (e.config ?? {}).map ?? {}, [l, m] = w.useState(!1), [h, S] = w.useState(!1), [N, b] = w.useState(!1), f = w.useRef(null), y = w.useRef(null), x = qc(t);
  return w.useEffect(() => {
    if (!l || !f.current || !p.script) return;
    let $ = !1;
    return S(!1), b(!1), Gc(p.script).then((C) => C.create(f.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: x ?? [-2.5, 118],
      zoom: x ? 17 : 5,
      markerLabel: g("Store pin")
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
      /* @__PURE__ */ c(
        o,
        {
          id: s,
          className: "cm:max-w-xs",
          value: t ?? "",
          placeholder: String(e.config?.placeholder ?? "-6.2297, 106.8166"),
          "aria-invalid": r?.[""] ? !0 : void 0,
          onChange: ($) => n($.target.value === "" ? null : $.target.value)
        }
      ),
      p.script && /* @__PURE__ */ c(i, { type: "button", variant: "outline", size: "sm", "aria-expanded": l, onClick: () => m(!l), children: g(l ? "Close map" : "Pick on map") }),
      x && /* @__PURE__ */ c("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${x.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: g("Open in Google Maps") })
    ] }),
    l && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: g(h ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ c("div", { ref: f, role: "region", "aria-label": g("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ c(i, { type: "button", size: "sm", disabled: !N, onClick: () => {
          y.current && n(Zc(y.current.point())), m(!1);
        }, children: g("Use this pin") }),
        /* @__PURE__ */ c(i, { type: "button", variant: "ghost", size: "sm", onClick: () => m(!1), children: g("Cancel") })
      ] })
    ] })
  ] });
}
const ve = [
  { key: "province_code", label: g("Province") },
  { key: "city_code", label: g("City / regency") },
  { key: "district_code", label: g("District") },
  { key: "village_code", label: g("Village") }
], Kc = { province: 1, city: 2, district: 3, village: 4 }, te = /* @__PURE__ */ new Map();
function Qc(e, t) {
  const n = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return te.has(n) || te.set(n, re(n).then((r) => r.data).catch(() => (te.delete(n), []))), te.get(n);
}
function Ue({ field: e, value: t, onChange: n, id: r }) {
  const { Label: s, Select: i, SelectTrigger: o, SelectValue: p, SelectContent: l, SelectItem: m } = R, h = e.config ?? {}, S = String(h.api ?? ""), N = Kc[h.depth ?? "district"] ?? 3, b = h.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = ve.slice(0, N), [x, $] = w.useState({}), C = [null, f.province_code, f.city_code, f.district_code];
  w.useEffect(() => {
    f.country !== "ID" || !S || y.forEach((a, v) => {
      const M = C[v];
      v > 0 && !M || Qc(S, M).then((_) => $((A) => ({ ...A, [a.key]: _ })));
    });
  }, [S, f.country, f.province_code, f.city_code, f.district_code]);
  const E = (a, v) => {
    const M = { ...f };
    M[y[a].key] = v || null, ve.slice(a + 1).forEach((A) => {
      M[A.key] = null;
    });
    const _ = y.slice(0, a + 1).map((A) => (x[A.key] ?? []).find((O) => O.code === M[A.key])?.name).filter((A) => !!A);
    M.label = _.length > 0 ? _.reverse().join(", ") : null, n(M);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ c(s, { htmlFor: `${r}-country`, children: g("Country") }),
      /* @__PURE__ */ u(
        i,
        {
          value: f.country,
          onValueChange: (a) => n({ country: a, province_code: null, city_code: null, district_code: null, village_code: null, label: a === "ID" ? null : b.find((v) => v.value === a)?.label ?? a }),
          children: [
            /* @__PURE__ */ c(o, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ c(p, {}) }),
            /* @__PURE__ */ c(l, { children: b.map((a) => /* @__PURE__ */ c(m, { value: a.value, children: a.label }, a.value)) })
          ]
        }
      )
    ] }),
    f.country === "ID" && y.map((a, v) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ c(s, { htmlFor: `${r}-${a.key}`, children: a.label }),
      /* @__PURE__ */ u(
        i,
        {
          value: f[a.key] ?? G,
          disabled: v > 0 && !C[v],
          onValueChange: (M) => E(v, M === G ? "" : M),
          children: [
            /* @__PURE__ */ c(o, { id: `${r}-${a.key}`, className: "cm:w-full", children: /* @__PURE__ */ c(p, { placeholder: g("Choose…") }) }),
            /* @__PURE__ */ u(l, { children: [
              /* @__PURE__ */ c(m, { value: G, children: g("Choose…") }),
              (x[a.key] ?? []).map((M) => /* @__PURE__ */ c(m, { value: M.code, children: M.name }, M.code))
            ] })
          ]
        }
      )
    ] }, a.key))
  ] });
}
function We({ field: e, value: t, onChange: n, id: r }) {
  const { Input: s, Badge: i } = R, o = e.config ?? {}, p = o.single === !0, l = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", m = Array.isArray(t) ? t : [], [h, S] = w.useState(""), [N, b] = w.useState([]), [f, y] = w.useState(!1), [x, $] = w.useState(null);
  w.useEffect(() => {
    if (!f) return;
    const a = new URLSearchParams({ q: h });
    (o.types ?? []).forEach((M) => a.append("types[]", M)), (o.taxonomies ?? []).forEach((M) => a.append("taxonomies[]", M));
    const v = setTimeout(() => re(`${o.api}?${a}`).then((M) => {
      b(M.data), $(h);
    }).catch(() => {
      b([]), $(h);
    }), 200);
    return () => clearTimeout(v);
  }, [h, f]);
  const C = (a) => m.some((v) => v.type === a.type && v.id === a.id), E = { product: g("Product"), variant: g("Variant"), term: g("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((a) => /* @__PURE__ */ u(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        E[a.type],
        ":"
      ] }),
      " ",
      a.label,
      /* @__PURE__ */ c("button", { type: "button", "aria-label": g("Remove :name", { name: a.label }), onClick: () => n(m.filter((v) => !(v.type === a.type && v.id === a.id))), children: "×" })
    ] }, `${a.type}:${a.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ c(
        s,
        {
          id: r,
          value: h,
          placeholder: l ? g("Search products…") : o.types && o.types.every((a) => a !== "term") ? g("Search products, variants or SKUs…") : g("Search products, SKUs, categories, brands…"),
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
      f && N.length === 0 && h.trim() !== "" && x === h && /* @__PURE__ */ c("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: g("No matches for “:query”.", { query: h.trim() }) }),
      f && N.length > 0 && /* @__PURE__ */ c("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((a) => /* @__PURE__ */ c("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: C(a),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (v) => v.preventDefault(),
          onClick: () => {
            const v = { type: a.type, id: a.id, label: a.label };
            n(p ? [v] : [...m, v]), S(""), y(!1);
          },
          children: [
            /* @__PURE__ */ u("span", { children: [
              a.label,
              a.hint && /* @__PURE__ */ c("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: a.hint })
            ] }),
            /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: a.group })
          ]
        }
      ) }, `${a.type}:${a.id}`)) })
    ] })
  ] });
}
const Xc = w.lazy(() => import("./ProductEditor-CPJQ-6dn.js")), Yc = (e) => w.createElement(w.Suspense, { fallback: null }, w.createElement(Xc, e)), Jc = {
  commerce_money: Ve,
  commerce_datetime_range: je,
  commerce_region: Ue,
  commerce_map_point: Be,
  commerce_targets: We,
  commerce_product: Yc,
  commerce_gallery: Uc,
  commerce_choices: Ae
};
function er() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Jc).forEach(([t, n]) => e.registerFieldInput(t, n)));
}
function tr(e) {
  return `commerce.cards.${e}`;
}
function nr(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function cr(e, t, n) {
  const r = new Set(e);
  return n ? r.add(t) : r.delete(t), [...r].sort().slice(0, 50);
}
function rr(e) {
  return e.length > 0 ? e : null;
}
const qe = w.createContext(null);
function sr({ page: e, initial: t, children: n }) {
  const [r, s] = w.useState(() => nr(t)), i = w.useRef(r), o = K(`preferences/${tr(e)}`), p = w.useMemo(() => ({
    isOpen: (l) => !r.includes(l),
    toggle: (l) => {
      const m = cr(i.current, l, !i.current.includes(l));
      i.current = m, s(m), re(o, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: rr(m) }) }).catch(() => {
      });
    }
  }), [r, o]);
  return /* @__PURE__ */ c(qe.Provider, { value: p, children: n });
}
function or(e) {
  return e.split(" · ").flatMap((t, n) => n === 0 ? [t] : [/* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, n), t]);
}
function ar({ id: e, title: t, summary: n, actions: r, collapsible: s = !1, className: i, contentClassName: o, children: p }) {
  const { Card: l, CardHeader: m, CardTitle: h, CardContent: S } = R, N = w.useContext(qe), [b, f] = w.useState(!0), y = !s || (N ? N.isOpen(e) : b), x = () => N ? N.toggle(e) : f((C) => !C), $ = `card-${e}`;
  return /* @__PURE__ */ u(l, { className: i, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(m, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ c(h, { className: "cm:min-w-0 cm:flex-1", children: s ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": y,
          "aria-controls": $,
          onClick: x,
          title: g(y ? "Collapse" : "Expand"),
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
            !y && n ? /* @__PURE__ */ u(_e, { children: [
              /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:font-normal cm:text-muted-foreground", children: "·" }),
              /* @__PURE__ */ c("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground", children: typeof n == "string" ? or(n) : n })
            ] }) : null
          ]
        }
      ) : t }),
      r ? /* @__PURE__ */ c("div", { className: "cm:flex cm:shrink-0 cm:items-center cm:gap-1", children: r }) : null
    ] }),
    /* @__PURE__ */ c(
      "div",
      {
        id: $,
        "data-state": y ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: y ? "1fr" : "0fr", opacity: y ? 1 : 0 },
        children: /* @__PURE__ */ c("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !y, "aria-hidden": !y || void 0, children: /* @__PURE__ */ c(S, { className: `cm:pt-5 ${o ?? ""}`, children: p }) })
      }
    )
  ] });
}
const ir = w.lazy(() => import("./ChartImpl-CKAaWLEJ.js"));
function lr(e) {
  const t = /* @__PURE__ */ c("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ c(w.Suspense, { fallback: t, children: /* @__PURE__ */ c(ir, { ...e }) });
}
function mr({ title: e, description: t, action: n }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ c("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ c("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    n && /* @__PURE__ */ c("div", { className: "cm:mt-2", children: n })
  ] });
}
function dr(e, t) {
  return new Intl.NumberFormat(Me(), t).format(e);
}
const ur = (e) => `min(var(--figure), ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function Yr({ className: e }) {
  const { Card: t, CardContent: n } = R;
  return /* @__PURE__ */ c(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(n, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ c("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ c("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ c("span", { className: "cm:h-4" })
  ] }) });
}
function pr({ kpi: e, className: t, compact: n = !1 }) {
  const { Card: r, CardContent: s } = R, { Link: i } = J, o = e.change ?? null, p = /* @__PURE__ */ u(s, { className: H("cm:grid cm:gap-1", n ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ c("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ c("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ c("span", { className: H("cm:block cm:font-semibold cm:tabular-nums cm:break-words", n ? "cm:[--figure:1.125rem] cm:sm:[--figure:1.5rem]" : "cm:[--figure:1.5rem]"), style: { fontSize: ur(e.value) }, children: e.value }) }),
    o !== null && /* @__PURE__ */ u(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", o > 0 ? "cm:text-emerald-600" : o < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: g("Compared with the previous period"),
        children: [
          /* @__PURE__ */ c("span", { "aria-hidden": !0, children: o > 0 ? "▲" : o < 0 ? "▼" : "•" }),
          " ",
          dr(Math.abs(o), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ u("span", { className: "cm:sr-only", children: [
            " ",
            o > 0 ? g("up from the previous period") : o < 0 ? g("down from the previous period") : g("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ c(r, { className: H(n && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ c(i, { href: K(e.href), className: "cm:block", children: p }) : p });
}
function Ze({ title: e, description: t, actions: n, primary: r, menu: s, back: i, children: o }) {
  const { Head: p } = J, { PageHeader: l } = R;
  return /* @__PURE__ */ u(_e, { children: [
    /* @__PURE__ */ c(p, { title: e }),
    /* @__PURE__ */ c(l, { title: e, description: t, actions: n, primary: r, menu: s?.length ? s : void 0, back: i, children: o })
  ] });
}
function gr(e, t, n, r) {
  const s = e.slice(0, n), i = e.slice(r), o = s !== "" && !/\s$/.test(s) ? " " : "", p = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", l = `${o}${t}${p}`;
  return { text: s + l + i, caret: s.length + l.length };
}
function hr({ id: e, value: t, onChange: n, tokens: r, multiline: s, invalid: i, describedBy: o, maxLength: p }) {
  const { Input: l, Textarea: m } = R, h = w.useRef(null), S = (b) => {
    const f = h.current, y = f?.selectionStart ?? t.length, x = f?.selectionEnd ?? t.length, $ = gr(t, b, y, x);
    n($.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange($.caret, $.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ c(
      s ? m : l,
      {
        ref: h,
        id: e,
        value: t,
        rows: s ? 4 : void 0,
        maxLength: p,
        "aria-invalid": i,
        "aria-describedby": o,
        onChange: (b) => n(b.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": g("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ c("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Insert:") }),
      r.map((b) => {
        const f = t.includes(b.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: b.value,
            "aria-pressed": f,
            onMouseDown: (y) => y.preventDefault(),
            onClick: () => S(b.value),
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
const Q = $e, fr = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: Ve,
  commerce_datetime_range: je,
  commerce_region: Ue,
  commerce_map_point: Be,
  commerce_targets: We,
  commerce_choices: Ae
}, xe = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function se({ fields: e, values: t, onChange: n, errors: r = {}, pathPrefix: s = "values", section: i, scope: o = {} }) {
  const p = e, l = r, m = { ...o, ...t ?? {} };
  return /* @__PURE__ */ c("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((h) => De(h, m)).map((h) => /* @__PURE__ */ c("div", { className: H(
    "cm:min-w-0",
    xe[h.width ?? 100] ?? xe[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    h.type === "toggle" && (h.width ?? 100) < 100 && !h.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ c(
    br,
    {
      field: h,
      value: t?.[h.handle],
      path: `${s}.${h.handle}`,
      errors: l,
      hideLabel: !!i && h.label === i,
      scope: m,
      onChange: (S) => n({ ...t, [h.handle]: S })
    }
  ) }, h.handle)) });
}
function br({ field: e, value: t, onChange: n, path: r, errors: s, hideLabel: i = !1, scope: o = {} }) {
  const { Label: p } = Q, l = r.replace(/[^A-Za-z0-9_-]+/g, "-"), m = s[r], h = e.instructions ? `${l}-help` : void 0, S = [h, m ? `${l}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": i ? void 0 : `${l}-label`, "aria-label": i ? N : void 0, className: "cm:grid cm:grid-cols-1 cm:gap-4", "data-field": e.handle, children: [
      !i && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ c("h3", { id: `${l}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
          /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        h && /* @__PURE__ */ c("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ c(Ce, { field: e, value: t, onChange: n, id: l, path: r, errors: s, describedBy: S, label: N, scope: o }),
      i && h && /* @__PURE__ */ c("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      m && /* @__PURE__ */ c("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: m })
    ] });
  if (b) {
    const { Switch: y } = Q;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ c(y, { id: l, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": S, "aria-invalid": m !== void 0, onCheckedChange: (x) => n(x) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ c(p, { htmlFor: l, id: `${l}-label`, className: "cm:leading-5", children: N }),
        h && /* @__PURE__ */ c("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        m && /* @__PURE__ */ c("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: m })
      ] })
    ] });
  }
  const f = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || f ? void 0 : l, id: `${l}-label`, className: i ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ c("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ c(Ce, { field: e, value: t, onChange: n, id: l, path: r, errors: s, describedBy: S, label: N, scope: o }),
    h && /* @__PURE__ */ c("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    m && /* @__PURE__ */ c("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function Ce({ field: e, value: t, onChange: n, id: r, path: s, errors: i, describedBy: o, label: p, scope: l = {} }) {
  const { Input: m, Textarea: h, Switch: S, MediaPickerInput: N, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: x, SelectValue: $, SelectContent: C, SelectItem: E } = Q, a = i[s] !== void 0, v = e.config ?? {}, M = fr[e.type];
  if (M)
    return /* @__PURE__ */ c(M, { field: e, value: t, onChange: n, errors: Lc(i, s), id: r, describedBy: o });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ c(
      hr,
      {
        id: r,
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
      return /* @__PURE__ */ c(
        h,
        {
          id: r,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": o,
          onChange: (_) => n(_.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ c(
        m,
        {
          id: r,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": a,
          "aria-describedby": o,
          min: v.min,
          max: v.max,
          step: v.step ?? "any",
          onChange: (_) => n(Pc(_.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ c(
        m,
        {
          id: r,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": o,
          onChange: (_) => n(_.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ c(S, { id: r, checked: t === !0, "aria-describedby": o, onCheckedChange: (_) => n(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = de(e), A = e.type !== "select";
      if (v.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), P = (F, B) => {
          const Z = B ? [...L, F] : L.filter((T) => T !== F);
          n(A ? Z.map(Number) : Z);
        };
        return /* @__PURE__ */ c("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((F) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ c(f, { checked: L.includes(F.value), onCheckedChange: (B) => P(F.value, B === !0) }),
          F.label,
          F.hint && /* @__PURE__ */ c("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: F.hint })
        ] }, F.value)) });
      }
      const O = Array.isArray(t) ? t[0] : t;
      if (v.display === "radio")
        return /* @__PURE__ */ c("div", { role: "radiogroup", "aria-labelledby": `${r}-label`, "aria-describedby": o, "aria-invalid": a, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: _.map((L) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ c(
            "input",
            {
              type: "radio",
              name: r,
              value: L.value,
              checked: String(O ?? "") === L.value,
              onChange: () => n(fe(ie(L.value), A)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ c("span", { className: "cm:font-medium cm:leading-5", children: L.label }),
            L.hint && /* @__PURE__ */ c("span", { className: "cm:text-muted-foreground", children: L.hint })
          ] })
        ] }, L.value)) });
      const D = Ic(O, _);
      return /* @__PURE__ */ u(y, { value: D, onValueChange: (L) => n(fe(L, A)), children: [
        /* @__PURE__ */ c(x, { id: r, className: "cm:w-full", "aria-invalid": a, "aria-describedby": o, children: /* @__PURE__ */ c($, { placeholder: "—" }) }),
        /* @__PURE__ */ u(C, { children: [
          (!e.required || D === G) && /* @__PURE__ */ c(E, { value: G, children: "—" }),
          _.map((L) => /* @__PURE__ */ u(E, { value: ie(L.value), children: [
            L.label,
            L.hint && /* @__PURE__ */ c("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: L.hint })
          ] }, L.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ c(
        N,
        {
          id: r,
          value: t ?? null,
          multiple: v.multiple === !0,
          max: v.max,
          invalid: a,
          types: Array.isArray(v.types) ? v.types : v.image_only ? ["image"] : void 0,
          onChange: (_) => n(_)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ c(
        b,
        {
          id: r,
          value: typeof t == "string" ? t : "",
          invalid: a,
          labelledBy: `${r}-label`,
          onChange: (_) => n(_ ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ c(vr, { field: e, value: t, onChange: n, path: s, errors: i }) : /* @__PURE__ */ c(se, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: s, scope: l, onChange: (_) => n(_) });
    case "repeater":
      return /* @__PURE__ */ c(yr, { field: e, value: t, onChange: n, path: s, errors: i, label: p, scope: l });
    default:
      return /* @__PURE__ */ c(
        m,
        {
          id: r,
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
const Ge = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Ge(t)));
function yr({ field: e, value: t, onChange: n, path: r, errors: s, label: i, scope: o = {} }) {
  const { Button: p } = Q, l = Array.isArray(t) ? t : [], m = ae([]), h = ae(0);
  for (; m.current.length < l.length; ) m.current.push(h.current++);
  m.current.length = l.length;
  const [S, N] = me(() => /* @__PURE__ */ new Set()), b = (E, a) => {
    m.current = a, n(E);
  }, f = () => Object.fromEntries((e.fields ?? []).map((E) => [E.handle, E.config?.default !== void 0 ? E.config.default : E.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, x = (E) => /^[aeiou]/i.test(E) ? "an" : "a", $ = typeof e.config?.max == "number" ? e.config.max : null, C = (E, a) => E.map((v, M) => M === a - 1 ? E[a] : M === a ? E[a - 1] : v);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-2", children: [
    l.map((E, a) => {
      const v = m.current[a], M = `${r}.${a}`, _ = Object.keys(s).some((z) => z === M || z.startsWith(`${M}.`)), A = e.config?.summary_targets, O = typeof A == "string" ? E[A] : null, D = Array.isArray(O) ? O.flatMap((z) => typeof z?.label == "string" && z.label ? [z.label] : []) : [], P = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? Q.cardSummary(ue(e.fields ?? [], E, o, ce)), F = _ || S.has(v) || P === "", B = P || (Ge(E) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${a + 1}` : g("New :item", { item: y ?? i.toLowerCase() })), Z = `${a + 1}. ${B.split(" · ")[0]}`, T = () => N((z) => {
        const U = new Set(z);
        return F ? U.delete(v) : U.add(v), U;
      }), V = `${M.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: H("cm:rounded-lg cm:border cm:bg-card", _ && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": F,
              "aria-controls": V,
              onClick: T,
              disabled: _ || P === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ c("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !F && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ c("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  a + 1,
                  "."
                ] }),
                /* @__PURE__ */ c("span", { className: "cm:truncate cm:font-medium", children: B })
              ]
            }
          ),
          /* @__PURE__ */ c(
            p,
            {
              type: "button",
              size: "icon",
              variant: "ghost",
              className: "cm:size-8 cm:shrink-0",
              disabled: a === 0,
              title: g("Move up"),
              "aria-label": g("Move :name up", { name: Z }),
              onClick: () => b(C(l, a), C(m.current, a)),
              children: /* @__PURE__ */ c(Rc, {})
            }
          ),
          /* @__PURE__ */ c(ze, { name: Z, onClick: () => b(l.filter((z, U) => U !== a), m.current.filter((z, U) => U !== a)) })
        ] }),
        /* @__PURE__ */ c("div", { id: V, hidden: !F, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ c(
          se,
          {
            fields: e.fields ?? [],
            values: E,
            errors: s,
            pathPrefix: M,
            scope: o,
            onChange: (z) => b(l.map((U, Qe) => Qe === a ? z : U), m.current)
          }
        ) })
      ] }, v);
    }),
    /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c(
      p,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: $ !== null && l.length >= $,
        onClick: () => {
          const E = h.current++;
          N((a) => new Set(a).add(E)), b([...l, f()], [...m.current, E]);
        },
        children: y ? g(x(y) === "an" ? g("Add an :item") : g("Add a :item"), { item: y }) : g("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function vr({ field: e, value: t, onChange: n, path: r, errors: s }) {
  const { LanguageTabs: i } = Q, o = t ?? {}, p = e.fields ?? [], l = String(e.config?.main ?? p[0]?.handle ?? ""), m = (b) => Object.keys(s).some((f) => f === `${r}.${b}` || f.startsWith(`${r}.${b}.`)), [h, S] = me(() => p.find((b) => m(b.handle))?.handle ?? l), N = (b) => o[b] === null || o[b] === void 0 || o[b] === "";
  return /* @__PURE__ */ c(
    i,
    {
      value: h,
      onValueChange: S,
      label: e.label,
      languages: p.map((b) => ({
        code: b.handle,
        name: b.label,
        main: b.handle === l,
        missing: b.handle !== l && N(b.handle),
        status: m(b.handle) ? { tone: "warning", label: g("Has an error") } : void 0
      })),
      children: (b) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ c(
          se,
          {
            fields: p.filter((f) => f.handle === b),
            values: o,
            errors: s,
            pathPrefix: r,
            section: p.find((f) => f.handle === b)?.label ?? null,
            onChange: (f) => n(f)
          }
        )
      )
    }
  );
}
function xr(e, t = {}) {
  if (typeof e != "string")
    return { ...t, ...e, title: e.title || t.title || "" };
  const n = e.trim(), r = /^([^?]+\?)\s+(\S[\s\S]*)$/.exec(n);
  return r ? { ...t, title: r[1], description: r[2] } : n.endsWith("?") || !t.title ? { ...t, title: n, description: t.description ?? null } : { ...t, title: t.title, description: n };
}
function Cr(e) {
  let t = null;
  return {
    ask(n) {
      const r = t;
      return t = null, r?.(!1), new Promise((s) => {
        t = s, e(n);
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
function wr() {
  const e = document.activeElement instanceof HTMLElement ? document.activeElement : null, n = e?.closest('[role="menu"]')?.getAttribute("aria-labelledby");
  return n ? document.getElementById(n) ?? e : e;
}
function Sr() {
  const { Button: e, Dialog: t, DialogContent: n, DialogDescription: r, DialogFooter: s, DialogHeader: i, DialogTitle: o } = R, [p, l] = w.useState(!1), [m, h] = w.useState(null), S = w.useRef(null), N = w.useRef(null), b = w.useRef(null), f = w.useMemo(() => Cr((C) => {
    l(C !== null), C && h(C);
  }), []);
  w.useEffect(() => () => f.settle(!1), [f]);
  const y = w.useCallback((C, E = {}) => (S.current = wr(), f.ask(xr(C, { title: g("Are you sure?"), ...E }))), [f]), x = m?.description ? void 0 : { "aria-describedby": void 0 }, $ = /* @__PURE__ */ c(t, { open: p, onOpenChange: (C) => {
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
        C.preventDefault(), (m?.destructive ? N : b).current?.focus();
      },
      onCloseAutoFocus: (C) => {
        C.preventDefault(), S.current?.isConnected && S.current.focus();
      },
      children: [
        /* @__PURE__ */ u(i, { className: "cm:gap-1.5", children: [
          /* @__PURE__ */ c(o, { className: "cm:leading-snug", children: m?.title }),
          m?.description && /* @__PURE__ */ c(r, { children: m.description })
        ] }),
        /* @__PURE__ */ u(s, { children: [
          /* @__PURE__ */ c(e, { ref: N, type: "button", variant: "outline", onClick: () => f.settle(!1), children: m?.cancelLabel || g("Cancel") }),
          /* @__PURE__ */ c(e, { ref: b, type: "button", variant: m?.destructive ? "destructive" : "default", onClick: () => f.settle(!0), children: m?.confirmLabel || g("Continue") })
        ] })
      ]
    }
  ) });
  return [y, $];
}
function Nr(e, t, n, r) {
  const s = w.useRef(n ?? null), [i, o] = w.useState(0), [p, l] = w.useState(0), m = e.errors.version, h = () => {
    s.current = n ?? null, e.setData(t), e.setDefaults(t), e.clearErrors(), o((S) => S + 1);
  };
  return w.useEffect(() => {
    n && s.current && n !== s.current && !e.isDirty && !e.processing && !m && h();
  }, [n, e.isDirty, e.processing]), {
    round: i,
    version: () => s.current,
    saved: (S) => {
      s.current = r(S.props) ?? null;
    },
    refused: (S) => {
      S.version && l((N) => N + 1);
    },
    notice: (S) => m ? /* @__PURE__ */ c(
      kr,
      {
        message: m,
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
function kr({ message: e, processing: t, onSaveMine: n, onLoadTheirs: r }) {
  const { Button: s } = R, [i, o] = Sr(), p = w.useRef(null);
  return w.useEffect(() => {
    p.current?.scrollIntoView({ block: "center" });
  }, []), /* @__PURE__ */ u("div", { ref: p, role: "alert", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-lg cm:border cm:border-destructive cm:p-3 cm:text-sm cm:text-destructive", children: [
    /* @__PURE__ */ c("span", { children: e }),
    /* @__PURE__ */ u("span", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
      /* @__PURE__ */ c(s, { type: "button", variant: "outline", size: "sm", className: "cm:text-foreground", onClick: r, children: g("Load theirs") }),
      /* @__PURE__ */ c(s, { type: "button", variant: "destructive", size: "sm", disabled: t, onClick: async () => {
        await i({ title: g("Save your version over theirs?"), description: g("Their changes are replaced."), confirmLabel: g("Save mine anyway"), destructive: !0 }) && n();
      }, children: g("Save mine anyway") })
    ] }),
    o
  ] });
}
function Tr({ form: e, id: t, storageKey: n, footer: r, onProcessing: s }) {
  const { Button: i, Card: o, CardContent: p, CollapsibleCard: l, CollapsibleCardGroup: m, useUnsavedChanges: h } = R, S = R.cardSummary, N = J.useForm({ values: e.values }), { data: b, setData: f, errors: y, processing: x, isDirty: $, ...C } = N, E = Nr(N, { values: e.values }, e.version, (D) => D.form?.version), a = w.useRef(!1), v = () => {
    a.current || (a.current = !0, C.transform((D) => ({ ...D, version: E.version() })), C[e.method](e.action, { preserveScroll: !0, onSuccess: E.saved, onError: E.refused, onFinish: () => {
      a.current = !1;
    } }));
  };
  w.useEffect(() => s?.(x), [x, s]), h($, v);
  const M = e.fields, _ = e.sections?.length ? e.sections : [{ title: null, description: null, fields: M.map((D) => D.handle) }], A = Object.keys(y), O = (D, L = null) => /* @__PURE__ */ c(
    se,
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
    D.preventDefault(), v();
  }, children: [
    E.notice(v),
    y.section && /* @__PURE__ */ c("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ c(m, { className: "cm:gap-6", children: _.map((D, L) => D.title === null ? /* @__PURE__ */ c(o, { children: /* @__PURE__ */ c(p, { children: O(D.fields) }) }, `untitled-${L}`) : /* @__PURE__ */ c(
      l,
      {
        title: D.title,
        description: D.description ?? void 0,
        summary: S(ue(M.filter((P) => D.fields.includes(P.handle)), b.values)) || void 0,
        storageKey: n ? `${n}:${D.title}` : void 0,
        hasErrors: D.fields.some((P) => A.some((F) => F === `values.${P}` || F.startsWith(`values.${P}.`))),
        children: O(D.fields, D.title)
      },
      D.title
    )) }, E.round),
    (t === void 0 || r) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ c(i, { type: "submit", disabled: x, children: e.submitLabel }),
      r
    ] })
  ] });
}
function Ke({ items: e, current: t, label: n = g("Sections") }) {
  const { Link: r } = J;
  return /* @__PURE__ */ c("nav", { "aria-label": n, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((s) => /* @__PURE__ */ c(
    r,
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
function $r({ sections: e, current: t, title: n, description: r, primary: s, parent: i, children: o }) {
  pe();
  const p = i ? { label: i.label, href: K(i.href) } : void 0;
  return Ec([{ label: g("Shop") }, { label: g("Store settings"), href: K("commerce/settings") }, ...p ? [p] : [], { label: n }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ c(Ke, { items: e, current: t, label: g("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ c(Ze, { title: n, description: r, primary: s, back: p }),
      o
    ] })
  ] });
}
const we = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  danger: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function Er({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ c("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", we[e] ?? we.neutral), children: t });
}
function Mr() {
  Object.assign(ne.components, { AdminCard: ar, CardFolds: sr, Chart: lr, EmptyState: mr, KpiCard: pr, MoneyInput: He, PageHeader: Ze, SchemaFormView: Tr, SectionNav: Ke, SettingsLayout: $r, StatusBadge: Er });
}
et();
Mr();
er();
Dc();
export {
  Fr as $,
  ar as A,
  zr as B,
  sr as C,
  ze as D,
  mr as E,
  _e as F,
  se as G,
  be as H,
  Ue as I,
  $r as J,
  pr as K,
  Br as L,
  He as M,
  Hr as N,
  me as O,
  Ze as P,
  ae as Q,
  w as R,
  Er as S,
  We as T,
  Dt as U,
  Pr as V,
  $e as W,
  Ie as X,
  Ar as Y,
  Ir as Z,
  Rc as _,
  Ec as a,
  Rr as a0,
  rt as a1,
  Vr as a2,
  Or as a3,
  jr as a4,
  kc as a5,
  Xr as a6,
  qr as a7,
  Zr as a8,
  Lr as a9,
  Ur as aa,
  Wr as ab,
  xt as ac,
  vt as ad,
  Fc as ae,
  bt as af,
  Et as ag,
  ft as ah,
  ht as ai,
  Bt as aj,
  Rt as ak,
  $t as al,
  It as am,
  Ft as an,
  wt as ao,
  nt as ap,
  ct as aq,
  ot as ar,
  K as b,
  c,
  R as d,
  Nr as e,
  Kr as f,
  Sr as g,
  dr as h,
  J as i,
  u as j,
  Gr as k,
  Dr as l,
  ne as m,
  Yr as n,
  lr as o,
  Me as p,
  ce as q,
  _r as r,
  Qr as s,
  g as t,
  pe as u,
  ye as v,
  wr as w,
  re as x,
  Tr as y,
  H as z
};
