const Se = { symbol: "Rp", position: "left", space: !0, thousands: ".", decimal: ",", decimals: 0 };
let Y = Se;
function Xe(e) {
  Y = { ...Se, ...e ?? {} };
}
function Ye() {
  return Y;
}
const Ne = " ";
function re(e, t = Y) {
  const n = e < 0, c = Math.abs(Math.round(e)), s = 10 ** t.decimals, a = Math.floor(c / s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % s).padStart(t.decimals, "0") : "", p = a + o, l = t.space ? Ne : "", m = t.position === "left" ? `${t.symbol}${l}${p}` : `${p}${l}${t.symbol}`;
  return n ? `-${m}` : m;
}
const Je = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function _c(e, t = Y) {
  const n = Math.abs(e) / 10 ** t.decimals;
  if (n < 1e3)
    return re(e, t);
  const c = Je.format(n), s = t.space ? Ne : "";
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
function et() {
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
const tt = k.Activity, nt = k.Children, rt = k.Component, ct = k.Fragment, st = k.Profiler, ot = k.PureComponent, at = k.StrictMode, it = k.Suspense, lt = k.ViewTransition, mt = k.act, dt = k.addTransitionType, ut = k.cache, pt = k.cacheSignal, gt = k.captureOwnerStack, ht = k.cloneElement, ft = k.createContext, bt = k.createElement, yt = k.createRef, vt = k.forwardRef, xt = k.isValidElement, Ct = k.lazy, wt = k.memo, St = k.startTransition, Nt = k.unstable_useCacheRefresh, kt = k.use, Tt = k.useActionState, $t = k.useCallback, Et = k.useContext, Mt = k.useDebugValue, _t = k.useDeferredValue, Dt = k.useEffect, Lt = k.useEffectEvent, Pt = k.useId, At = k.useImperativeHandle, It = k.useInsertionEffect, Ft = k.useLayoutEffect, Rt = k.useMemo, Ot = k.useOptimistic, jt = k.useReducer, ae = k.useRef, me = k.useState, zt = k.useSyncExternalStore, Ht = k.useTransition, Vt = k.version, Bt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: tt,
  Children: nt,
  Component: rt,
  Fragment: ct,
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
  useImperativeHandle: At,
  useInsertionEffect: It,
  useLayoutEffect: Ft,
  useMemo: Rt,
  useOptimistic: Ot,
  useReducer: jt,
  useRef: ae,
  useState: me,
  useSyncExternalStore: zt,
  useTransition: Ht,
  version: Vt
}, Symbol.toStringTag, { value: "Module" })), A = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!A)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
A.App;
A.Deferred;
A.Form;
const Ut = A.Head;
A.InfiniteScroll;
const Wt = A.Link;
A.WhenMounted;
A.WhenVisible;
A.config;
A.createInertiaApp;
A.http;
A.progress;
A.resetLayoutProps;
const qt = A.router;
A.setLayoutProps;
const Zt = A.useForm;
A.useFormContext;
A.useHttp;
const Gt = A.usePage;
A.usePoll;
A.usePrefetch;
A.useRemember;
const d = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!d)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Kt = d.Badge, Qt = d.Button, Xt = d.Card, Yt = d.CardContent, Jt = d.CardDescription, en = d.CardFooter, tn = d.CardHeader, nn = d.cardSummary, rn = d.CardTitle, cn = d.Checkbox, sn = d.CodeEditor, on = d.CollapsibleCard, an = d.CollapsibleCardGroup, ln = d.Command, mn = d.CommandEmpty, dn = d.CommandGroup, un = d.CommandInput, pn = d.CommandItem, gn = d.CommandList, hn = d.CommandSeparator, fn = d.DatePicker, bn = d.DeveloperHelp, yn = d.Dialog, vn = d.DialogContent, xn = d.DialogDescription, Cn = d.DialogFooter, wn = d.DialogHeader, Sn = d.DialogTitle, Nn = d.DialogTrigger, kn = d.DropdownMenu, Tn = d.DropdownMenuCheckboxItem, $n = d.DropdownMenuContent, En = d.DropdownMenuItem, Mn = d.DropdownMenuLabel, _n = d.DropdownMenuSeparator, Dn = d.DropdownMenuTrigger, Ln = d.FormSections, Pn = d.Input, An = d.KeptEditsNotice, In = d.Label, Fn = d.LanguageTabs, Rn = d.LinkAttributes, On = d.LinkSourcePicker, jn = d.MediaPickerInput, zn = d.moveItem, Hn = d.PageHeader, Vn = d.Popover, Bn = d.PopoverAnchor, Un = d.PopoverContent, Wn = d.PopoverTrigger, qn = d.registerCommandSource, Zn = d.RichTextEditor, Gn = d.Select, Kn = d.SelectContent, Qn = d.SelectItem, Xn = d.SelectTrigger, Yn = d.SelectValue, Jn = d.Separator, er = d.SettingsLayout, tr = d.SettingsNav, nr = d.Skeleton, rr = d.SortableHandle, cr = d.SortableList, sr = d.Switch, or = d.Table, ar = d.TableBody, ir = d.TableCell, lr = d.TableHead, mr = d.TableHeader, dr = d.TableRow, ur = d.Tabs, pr = d.TabsContent, gr = d.TabsList, hr = d.TabsTrigger, fr = d.Textarea, br = d.Tooltip, yr = d.TooltipContent, vr = d.TooltipTrigger, xr = d.toast, Cr = d.TrashBanner, wr = d.TrashHint, Sr = d.TrashTitle, Te = d.useBreadcrumbs, Nr = d.useEditLock, kr = d.useTablePreferences, Tr = d.useUnsavedChanges, $r = d.ViewingNotice, $e = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Kt,
  Button: Qt,
  Card: Xt,
  CardContent: Yt,
  CardDescription: Jt,
  CardFooter: en,
  CardHeader: tn,
  CardTitle: rn,
  Checkbox: cn,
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
  KeptEditsNotice: An,
  Label: In,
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
  SettingsLayout: er,
  SettingsNav: tr,
  Skeleton: nr,
  SortableHandle: rr,
  SortableList: cr,
  Switch: sr,
  Table: or,
  TableBody: ar,
  TableCell: ir,
  TableHead: lr,
  TableHeader: mr,
  TableRow: dr,
  Tabs: ur,
  TabsContent: pr,
  TabsList: gr,
  TabsTrigger: hr,
  Textarea: fr,
  Tooltip: br,
  TooltipContent: yr,
  TooltipTrigger: vr,
  TrashBanner: Cr,
  TrashHint: wr,
  TrashTitle: Sr,
  ViewingNotice: $r,
  cardSummary: nn,
  moveItem: zn,
  registerCommandSource: qn,
  toast: xr,
  useBreadcrumbs: Te,
  useEditLock: Nr,
  useTablePreferences: kr,
  useUnsavedChanges: Tr
}, Symbol.toStringTag, { value: "Module" })), ge = 3, Ee = () => window.Sunrice, w = Bt, R = $e, J = {
  router: qt,
  Link: Wt,
  Head: Ut,
  usePage: Gt,
  useForm: Zt
}, Dc = R.toast, Er = Te;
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
function K(e = "") {
  return e.startsWith("/") ? e : Ee().adminUrl(e);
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
function Mr(e) {
  const t = Ee();
  if (t.version !== ge)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ge}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [n, c] of Object.entries(e))
    t.registerPageLoader(n, c);
}
const _r = {
  "Commerce/Confirmations/Index": () => import("./Index-BvWTZUwL.js"),
  "Commerce/Customers/Show": () => import("./Show-DJo_ZYtd.js"),
  "Commerce/Dashboard": () => import("./Dashboard-DFfK9fg4.js"),
  "Commerce/Inventory/Index": () => import("./Index-BOz-U6R2.js"),
  "Commerce/Loyalty/Section": () => import("./Section-BJ6wtWTE.js"),
  "Commerce/Loyalty/Show": () => import("./Show-Ykj-omvz.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-Dj47xXac.js"),
  "Commerce/Marketing/Report": () => import("./Report-BvrMJE5L.js"),
  "Commerce/Orders/Editor": () => import("./Editor-B_pdHu6f.js"),
  "Commerce/Orders/Show": () => import("./Show-BmUuFPn1.js"),
  "Commerce/Products/Index": () => import("./Index-StKxAE52.js"),
  "Commerce/Products/Import": () => import("./Import-C7LGKzNO.js"),
  "Commerce/Reports/Show": () => import("./Show-DrZkpovx.js"),
  "Commerce/Settings/Section": () => import("./Section-C8e_U0DL.js"),
  "Commerce/Settings/Emails": () => import("./Emails-CzsCyqmE.js"),
  "Commerce/Settings/Features": () => import("./Features-DDQkJgJL.js"),
  "Commerce/Settings/Payments": () => import("./Payments-nmFzTAm4.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-BDPzhMwj.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-WgOqb1L7.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-O0mOalr5.js")
};
function Dr() {
  Mr(_r);
}
const ee = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!ee)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const _e = ee.Fragment, r = ee.jsx, u = ee.jsxs;
ee.jsx;
const he = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function De(e, t) {
  const n = e.condition;
  if (!n) return !0;
  const c = "rules" in n ? n.rules : [n];
  if (c.length === 0) return !0;
  const s = c.map((a) => {
    const o = t?.[a.field], p = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), l = (Array.isArray(o) ? o : [o]).map(he).includes(he(a.value));
    return a.operator === "equals" ? l : a.operator === "not_equals" ? !l : a.operator === "filled" ? p : !p;
  });
  return "rules" in n && n.match === "any" ? s.includes(!0) : !s.includes(!1);
}
function de(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((n) => {
    if (typeof n != "object" || n === null) return { value: String(n), label: String(n) };
    const c = n, s = typeof c.hint == "string" && c.hint !== "" ? c.hint : void 0;
    return { value: String(c.value), label: String(c.label ?? c.value), ...s ? { hint: s } : {} };
  }) : [];
}
function Lc(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function Lr(e, t) {
  const n = {};
  for (const [c, s] of Object.entries(e))
    c === t ? n[""] = s : c.startsWith(`${t}.`) && (n[c.slice(t.length + 1)] = s);
  return n;
}
function Pr(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const G = "__none", Le = "__empty", ie = (e) => e === "" ? Le : e;
function Ar(e, t) {
  return e == null || e === "" && !t.some((n) => n.value === "") ? G : ie(String(e));
}
function fe(e, t) {
  return e === G ? null : e === Le ? "" : t ? Number(e) : e;
}
const Ir = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function ue(e, t, n = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const s = { ...n, ...t };
  return e.filter((a) => De(a, s) && !Ir.has(a.type) && !a.config?.secret).flatMap((a) => {
    const o = t[a.handle];
    if (a.type === "group") return ue(a.fields ?? [], o, s, c);
    if (a.type === "commerce_region") {
      const h = o && typeof o == "object" ? o.label : null;
      return typeof h == "string" && h !== "" ? [h] : [];
    }
    const p = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", l = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", m = a.type === "commerce_money" && typeof o == "number" ? c(o) : o;
    if (a.type === "commerce_money" || (p || l) && o !== null && o !== void 0 && o !== "")
      return [m == null || m === "" ? m : `${p}${String(m)}${l}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const h = de(a), S = (N) => h.find((b) => b.value === String(N))?.label ?? N;
      return [Array.isArray(o) ? o.map(S).join(", ") : o == null ? o : S(o)];
    }
    return [o];
  });
}
function Pe(e) {
  var t, n, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var s = e.length;
    for (t = 0; t < s; t++) e[t] && (n = Pe(e[t])) && (c && (c += " "), c += n);
  } else for (n in e) e[n] && (c && (c += " "), c += n);
  return c;
}
function Fr() {
  for (var e, t, n = 0, c = "", s = arguments.length; n < s; n++) (e = arguments[n]) && (t = Pe(e)) && (c && (c += " "), c += t);
  return c;
}
function H(...e) {
  return Fr(e);
}
function j({ className: e, children: t }) {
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
const Pc = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ r("path", { d: "m21 21-4.3-4.3" })
] }), Ac = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ r("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ r("path", { d: "M9 3v18M15 3v18" })
] }), Ic = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), Rr = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), Fc = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), Rc = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), Oc = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "m15 18-6-6 6-6" }) }), jc = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "m9 18 6-6-6-6" }) }), Ae = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "M18 6 6 18M6 6l12 12" }) }), zc = (e) => /* @__PURE__ */ r(j, { ...e, children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }), Hc = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ r("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ r("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), Vc = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "5", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "19", cy: "12", r: "1" })
] }), Bc = (e) => /* @__PURE__ */ u(j, { ...e, children: [
  /* @__PURE__ */ r("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ r("circle", { cx: "12", cy: "19", r: "1" })
] });
function Or(e, t) {
  const n = e.trim();
  return t ? n.toUpperCase() : n;
}
function jr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((n) => String(n).trim()).filter((n) => n !== "");
}
function Ie({ field: e, value: t, onChange: n, errors: c, id: s, describedBy: a }) {
  const { Button: o, Popover: p, PopoverAnchor: l, PopoverContent: m, PopoverTrigger: h, Command: S, CommandEmpty: N, CommandInput: b, CommandItem: f, CommandList: y } = R, x = e.config ?? {}, $ = de(e), C = x.creatable !== !1, E = x.uppercase === !0, i = jr(t), [v, M] = w.useState(!1), [_, I] = w.useState(""), O = (T) => $.find((V) => V.value === T), D = (T) => O(T)?.label ?? T, L = (T) => $.filter((V) => V.label.toLowerCase() === D(T).toLowerCase()).length > 1, P = Or(_, E), F = P === "" || $.some((T) => T.value.toLowerCase() === P.toLowerCase() || T.label.toLowerCase() === P.toLowerCase()), B = (T) => n(i.includes(T) ? i.filter((V) => V !== T) : [...i, T]), Z = () => {
    P !== "" && !i.includes(P) && n([...i, P]), I("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: v, onOpenChange: (T) => {
      M(T), T || I("");
    }, children: [
      /* @__PURE__ */ r(l, { asChild: !0, children: /* @__PURE__ */ u("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        i.map((T) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(T),
          L(T) && O(T)?.hint && /* @__PURE__ */ r("span", { className: "cm:font-normal cm:text-muted-foreground", children: O(T)?.hint }),
          /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              "aria-label": g("Remove :name", { name: D(T) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => B(T),
              children: /* @__PURE__ */ r(Ae, { className: "cm:size-3" })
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
      /* @__PURE__ */ r(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(S, { children: [
        /* @__PURE__ */ r(b, { placeholder: typeof x.input_placeholder == "string" ? x.input_placeholder : g(C ? "Search or add…" : "Search…"), value: _, onValueChange: I }),
        /* @__PURE__ */ u(y, { children: [
          /* @__PURE__ */ r(N, { children: C && $.length === 0 ? g("Type to add.") : g(C && P !== "" ? "Not in the list." : "Nothing found.") }),
          C && !F && !i.includes(P) && /* @__PURE__ */ r(f, { value: `__add ${P}`, keywords: [_], onSelect: Z, children: /* @__PURE__ */ r("span", { className: "cm:truncate", children: g("Add “:value”", { value: P }) }) }),
          [...$, ...i.filter((T) => !$.some((V) => V.value === T)).map((T) => ({ value: T, label: T }))].map((T) => /* @__PURE__ */ u(f, { value: `${T.label} ${T.hint ?? ""} ${T.value}`, onSelect: () => {
            B(T.value), I("");
          }, children: [
            /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", i.includes(T.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ r("span", { className: "cm:truncate", children: T.label }),
            T.hint && /* @__PURE__ */ r("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: T.hint })
          ] }, T.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ r("div", { children: /* @__PURE__ */ r(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => n([]), children: g("Clear all") }) })
  ] });
}
const Fe = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let X = { weight: "g", dimension: "mm" };
function zr(e) {
  X = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : X.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : X.dimension
  };
}
const Uc = () => X.weight, Wc = () => X.dimension;
function qc(e, t) {
  return e === null ? "" : String(Number((e / Fe[t]).toFixed(6)));
}
function Zc(e, t) {
  const n = e.trim().replace(",", ".");
  if (n === "") return null;
  const c = Number(n);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * Fe[t])) : null;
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
function be(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let q = {};
function Hr(e, t, n) {
  q = { timeZone: e || void 0, label: t || void 0, locale: n || void 0 };
}
const Re = { day: "numeric", month: "short", year: "numeric" }, Vr = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
function ye(e = q.locale) {
  return e === "en" ? "en-GB" : e;
}
function Oe(e, t, n = q.timeZone) {
  if (!e) return "—";
  const c = /^\d{4}-\d{2}-\d{2}$/.test(e), s = new Date(e);
  if (Number.isNaN(s.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(ye(), { ...t, timeZone: c ? "UTC" : n }).format(s);
  } catch {
    return new Intl.DateTimeFormat(ye(), t).format(s);
  }
}
function Gc(e, t) {
  return Oe(e, { ...Re, ...Vr }, t ?? q.timeZone);
}
function Kc(e, t, n = Re) {
  return Oe(e, n, q.timeZone);
}
function Qc() {
  return q.timeZone;
}
function Br(e, t, n = (/* @__PURE__ */ new Date()).getFullYear()) {
  if (e === t) return !0;
  const [c, s] = [e, t].map((a) => new Intl.DateTimeFormat("en-GB", { timeZone: a, dateStyle: "short", timeStyle: "short" }));
  return Array.from({ length: 53 }, (a, o) => Date.UTC(n, 0, 1 + o * 7, 12)).every((a) => c.format(a) === s.format(a));
}
function Xc(e = new Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const t = q.timeZone;
  if (!t) return null;
  try {
    if (Br(t, e)) return null;
  } catch {
  }
  return { city: t.includes("/") ? t.split("/").pop().replace(/_/g, " ") : null, label: q.label ?? t };
}
function pe() {
  const { props: e } = J.usePage(), t = e.commerce ?? {};
  return Xe(t.currency), zr(t.units), Hr(t.timezone, t.timezone_label, Me()), t;
}
function je({ value: e, onChange: t, id: n }) {
  const { Input: c, Label: s } = R, { timezone: a, timezone_label: o } = pe(), p = o ? ` (${o})` : "", l = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(s, { htmlFor: `${n}-start`, children: [
          g("Starts"),
          p
        ] }),
        /* @__PURE__ */ r(
          c,
          {
            id: `${n}-start`,
            type: "datetime-local",
            value: le(l.start, a),
            onChange: (m) => t({ ...l, start: be(m.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(s, { htmlFor: `${n}-end`, children: [
          g("Ends"),
          p
        ] }),
        /* @__PURE__ */ r(
          c,
          {
            id: `${n}-end`,
            type: "datetime-local",
            value: le(l.end, a),
            onChange: (m) => t({ ...l, end: be(m.target.value) })
          }
        )
      ] })
    ] }),
    a && /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: g("Store time: :zone, as the shop shows it.", { zone: o && o !== a ? `${o} (${a.replace(/_/g, " ")})` : a.replace(/_/g, " ") }) })
  ] });
}
function ze({ name: e, onClick: t }) {
  const { Button: n } = R;
  return /* @__PURE__ */ r(n, { type: "button", size: "icon", variant: "ghost", className: "cm:size-8 cm:shrink-0", title: g("Remove"), "aria-label": g("Remove :name", { name: e }), onClick: t, children: /* @__PURE__ */ r(Ae, {}) });
}
function Ur({ field: e, id: t, value: n, errors: c, onChange: s }) {
  const { MediaPickerInput: a, SortableList: o, SortableHandle: p } = R, l = Array.isArray(n) ? n : [], [m, h] = w.useState({}), [S, N] = w.useState(!1), b = l.filter((x) => !m[x]).join(","), f = typeof e.config?.max == "number" ? e.config.max : null;
  w.useEffect(() => {
    if (!b) return;
    const x = new AbortController(), $ = new URLSearchParams();
    return b.split(",").forEach((C) => $.append("ids[]", C)), ce(`${K("media/picker")}?${$}`, { signal: x.signal }).then(({ items: C }) => {
      x.signal.aborted || (h((E) => ({ ...E, ...Object.fromEntries(C.map((i) => [i.id, i])) })), N(!1));
    }).catch(() => {
      x.signal.aborted || N(!0);
    }), () => x.abort();
  }, [b]);
  const y = (x) => m[x]?.title || m[x]?.filename || g("Image #:id", { id: x });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    l.length > 0 && /* @__PURE__ */ r(o, { items: l, getId: String, getLabel: y, onReorder: s, className: "cm:grid cm:gap-2", children: (x, { handle: $ }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ r(p, { ...$, label: g("Move :name", { name: y(x) }) }),
      m[x]?.thumbnail && /* @__PURE__ */ r("img", { src: m[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ r("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: y(x) }),
      l[0] === x && /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Cover") }),
      /* @__PURE__ */ r(ze, { name: y(x), onClick: () => s(l.filter((C) => C !== x)) })
    ] }) }),
    (f === null || l.length < f) && /* @__PURE__ */ r(
      a,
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
    S && /* @__PURE__ */ r("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: g("Image previews could not be loaded.") })
  ] });
}
function He({
  value: e,
  onChange: t,
  id: n,
  placeholder: c,
  allowNull: s = !0,
  invalid: a,
  symbol: o = !1,
  describedBy: p,
  label: l
}) {
  const { Input: m } = R, h = (C) => C == null ? "" : re(C).replace(/^[^\d-]+|[^\d]+$/g, ""), [S, N] = w.useState(h(e)), [b, f] = w.useState(!1);
  w.useEffect(() => {
    b || N(h(e));
  }, [e, b]);
  const y = Ye(), x = { [y.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${y.symbol.length}ch + 1.25rem)` }, $ = /* @__PURE__ */ r(
    m,
    {
      id: n,
      "aria-label": l,
      inputMode: "decimal",
      value: S,
      placeholder: c,
      "aria-invalid": a || void 0,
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
    /* @__PURE__ */ r("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${y.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: y.symbol }),
    $
  ] }) : $;
}
function Ve({ field: e, value: t, onChange: n, errors: c, id: s }) {
  return pe(), /* @__PURE__ */ r(
    He,
    {
      id: s,
      value: t,
      onChange: n,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!c?.[""]
    }
  );
}
const Wr = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function qr(e) {
  const t = typeof e == "string" ? Wr.exec(e) : null;
  if (!t) return null;
  const n = Number(t[1]), c = Number(t[2]);
  return Math.abs(n) <= 90 && Math.abs(c) <= 180 && !(n === 0 && c === 0) ? [n, c] : null;
}
function Zr(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let oe = null;
function Gr(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (oe ??= new Promise((n, c) => {
    const s = document.createElement("script");
    s.src = e, s.async = !0, s.onload = () => t.CommerceMap ? n(t.CommerceMap) : c(new Error("map")), s.onerror = () => {
      oe = null, c(new Error("map"));
    }, document.head.append(s);
  }), oe);
}
function Be({ field: e, value: t, onChange: n, errors: c, id: s }) {
  const { Button: a, Input: o } = R, p = (e.config ?? {}).map ?? {}, [l, m] = w.useState(!1), [h, S] = w.useState(!1), [N, b] = w.useState(!1), f = w.useRef(null), y = w.useRef(null), x = qr(t);
  return w.useEffect(() => {
    if (!l || !f.current || !p.script) return;
    let $ = !1;
    return S(!1), b(!1), Gr(p.script).then((C) => C.create(f.current, {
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
      p.script && /* @__PURE__ */ r(a, { type: "button", variant: "outline", size: "sm", "aria-expanded": l, onClick: () => m(!l), children: g(l ? "Close map" : "Pick on map") }),
      x && /* @__PURE__ */ r("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${x.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: g("Open in Google Maps") })
    ] }),
    l && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", children: g(h ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ r("div", { ref: f, role: "region", "aria-label": g("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ r(a, { type: "button", size: "sm", disabled: !N, onClick: () => {
          y.current && n(Zr(y.current.point())), m(!1);
        }, children: g("Use this pin") }),
        /* @__PURE__ */ r(a, { type: "button", variant: "ghost", size: "sm", onClick: () => m(!1), children: g("Cancel") })
      ] })
    ] })
  ] });
}
const ve = [
  { key: "province_code", label: g("Province") },
  { key: "city_code", label: g("City / regency") },
  { key: "district_code", label: g("District") },
  { key: "village_code", label: g("Village") }
], Kr = { province: 1, city: 2, district: 3, village: 4 }, te = /* @__PURE__ */ new Map();
function Qr(e, t) {
  const n = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return te.has(n) || te.set(n, ce(n).then((c) => c.data).catch(() => (te.delete(n), []))), te.get(n);
}
function Ue({ field: e, value: t, onChange: n, id: c }) {
  const { Label: s, Select: a, SelectTrigger: o, SelectValue: p, SelectContent: l, SelectItem: m } = R, h = e.config ?? {}, S = String(h.api ?? ""), N = Kr[h.depth ?? "district"] ?? 3, b = h.country_options ?? [], f = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, y = ve.slice(0, N), [x, $] = w.useState({}), C = [null, f.province_code, f.city_code, f.district_code];
  w.useEffect(() => {
    f.country !== "ID" || !S || y.forEach((i, v) => {
      const M = C[v];
      v > 0 && !M || Qr(S, M).then((_) => $((I) => ({ ...I, [i.key]: _ })));
    });
  }, [S, f.country, f.province_code, f.city_code, f.district_code]);
  const E = (i, v) => {
    const M = { ...f };
    M[y[i].key] = v || null, ve.slice(i + 1).forEach((I) => {
      M[I.key] = null;
    });
    const _ = y.slice(0, i + 1).map((I) => (x[I.key] ?? []).find((O) => O.code === M[I.key])?.name).filter((I) => !!I);
    M.label = _.length > 0 ? _.reverse().join(", ") : null, n(M);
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
            /* @__PURE__ */ r(l, { children: b.map((i) => /* @__PURE__ */ r(m, { value: i.value, children: i.label }, i.value)) })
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
          disabled: v > 0 && !C[v],
          onValueChange: (M) => E(v, M === G ? "" : M),
          children: [
            /* @__PURE__ */ r(o, { id: `${c}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ r(p, { placeholder: g("Choose…") }) }),
            /* @__PURE__ */ u(l, { children: [
              /* @__PURE__ */ r(m, { value: G, children: g("Choose…") }),
              (x[i.key] ?? []).map((M) => /* @__PURE__ */ r(m, { value: M.code, children: M.name }, M.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function We({ field: e, value: t, onChange: n, id: c }) {
  const { Input: s, Badge: a } = R, o = e.config ?? {}, p = o.single === !0, l = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", m = Array.isArray(t) ? t : [], [h, S] = w.useState(""), [N, b] = w.useState([]), [f, y] = w.useState(!1), [x, $] = w.useState(null);
  w.useEffect(() => {
    if (!f) return;
    const i = new URLSearchParams({ q: h });
    (o.types ?? []).forEach((M) => i.append("types[]", M)), (o.taxonomies ?? []).forEach((M) => i.append("taxonomies[]", M));
    const v = setTimeout(() => ce(`${o.api}?${i}`).then((M) => {
      b(M.data), $(h);
    }).catch(() => {
      b([]), $(h);
    }), 200);
    return () => clearTimeout(v);
  }, [h, f]);
  const C = (i) => m.some((v) => v.type === i.type && v.id === i.id), E = { product: g("Product"), variant: g("Variant"), term: g("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((i) => /* @__PURE__ */ u(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        E[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ r("button", { type: "button", "aria-label": g("Remove :name", { name: i.label }), onClick: () => n(m.filter((v) => !(v.type === i.type && v.id === i.id))), children: "×" })
    ] }, `${i.type}:${i.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ r(
        s,
        {
          id: c,
          value: h,
          placeholder: l ? g("Search products…") : o.types && o.types.every((i) => i !== "term") ? g("Search products, variants or SKUs…") : g("Search products, SKUs, categories, brands…"),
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
          disabled: C(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (v) => v.preventDefault(),
          onClick: () => {
            const v = { type: i.type, id: i.id, label: i.label };
            n(p ? [v] : [...m, v]), S(""), y(!1);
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
const Xr = w.lazy(() => import("./ProductEditor-DkHwS355.js")), Yr = (e) => w.createElement(w.Suspense, { fallback: null }, w.createElement(Xr, e)), Jr = {
  commerce_money: Ve,
  commerce_datetime_range: je,
  commerce_region: Ue,
  commerce_map_point: Be,
  commerce_targets: We,
  commerce_product: Yr,
  commerce_gallery: Ur,
  commerce_choices: Ie
};
function ec() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Jr).forEach(([t, n]) => e.registerFieldInput(t, n)));
}
function tc(e) {
  return `commerce.cards.${e}`;
}
function nc(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function rc(e, t, n) {
  const c = new Set(e);
  return n ? c.add(t) : c.delete(t), [...c].sort().slice(0, 50);
}
function cc(e) {
  return e.length > 0 ? e : null;
}
const qe = w.createContext(null);
function sc({ page: e, initial: t, children: n }) {
  const [c, s] = w.useState(() => nc(t)), a = w.useRef(c), o = K(`preferences/${tc(e)}`), p = w.useMemo(() => ({
    isOpen: (l) => !c.includes(l),
    toggle: (l) => {
      const m = rc(a.current, l, !a.current.includes(l));
      a.current = m, s(m), ce(o, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: cc(m) }) }).catch(() => {
      });
    }
  }), [c, o]);
  return /* @__PURE__ */ r(qe.Provider, { value: p, children: n });
}
function oc(e) {
  return e.split(" · ").flatMap((t, n) => n === 0 ? [t] : [/* @__PURE__ */ r("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, n), t]);
}
function ac({ id: e, title: t, summary: n, actions: c, collapsible: s = !1, className: a, contentClassName: o, children: p }) {
  const { Card: l, CardHeader: m, CardTitle: h, CardContent: S } = R, N = w.useContext(qe), [b, f] = w.useState(!0), y = !s || (N ? N.isOpen(e) : b), x = () => N ? N.toggle(e) : f((C) => !C), $ = `card-${e}`;
  return /* @__PURE__ */ u(l, { className: a, style: { rowGap: 0 }, "data-card": e, "data-state": y ? "open" : "closed", children: [
    /* @__PURE__ */ u(m, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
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
            !y && n ? /* @__PURE__ */ u(_e, { children: [
              /* @__PURE__ */ r("span", { "aria-hidden": "true", className: "cm:font-normal cm:text-muted-foreground", children: "·" }),
              /* @__PURE__ */ r("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground", children: typeof n == "string" ? oc(n) : n })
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
const ic = w.lazy(() => import("./ChartImpl-Mzmndm5S.js"));
function lc(e) {
  const t = /* @__PURE__ */ r("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ r(w.Suspense, { fallback: t, children: /* @__PURE__ */ r(ic, { ...e }) });
}
function mc({ title: e, description: t, action: n }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ r("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ r("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    n && /* @__PURE__ */ r("div", { className: "cm:mt-2", children: n })
  ] });
}
function dc(e, t) {
  return new Intl.NumberFormat(Me(), t).format(e);
}
const uc = (e) => `min(var(--figure), ${Math.floor(170 / Math.max(e.length, 1))}cqi)`;
function Yc({ className: e }) {
  const { Card: t, CardContent: n } = R;
  return /* @__PURE__ */ r(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(n, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ r("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ r("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ r("span", { className: "cm:h-4" })
  ] }) });
}
function pc({ kpi: e, className: t, compact: n = !1 }) {
  const { Card: c, CardContent: s } = R, { Link: a } = J, o = e.change ?? null, p = /* @__PURE__ */ u(s, { className: H("cm:grid cm:gap-1", n ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ r("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ r("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ r("span", { className: H("cm:block cm:font-semibold cm:tabular-nums cm:break-words", n ? "cm:[--figure:1.125rem] cm:sm:[--figure:1.5rem]" : "cm:[--figure:1.5rem]"), style: { fontSize: uc(e.value) }, children: e.value }) }),
    o !== null && /* @__PURE__ */ u(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", o > 0 ? "cm:text-emerald-600" : o < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: g("Compared with the previous period"),
        children: [
          /* @__PURE__ */ r("span", { "aria-hidden": !0, children: o > 0 ? "▲" : o < 0 ? "▼" : "•" }),
          " ",
          dc(Math.abs(o), { maximumFractionDigits: 1 }),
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
function Ze({ title: e, description: t, actions: n, primary: c, menu: s, back: a, children: o }) {
  const { Head: p } = J, { PageHeader: l } = R;
  return /* @__PURE__ */ u(_e, { children: [
    /* @__PURE__ */ r(p, { title: e }),
    /* @__PURE__ */ r(l, { title: e, description: t, actions: n, primary: c, menu: s?.length ? s : void 0, back: a, children: o })
  ] });
}
function gc(e, t, n, c) {
  const s = e.slice(0, n), a = e.slice(c), o = s !== "" && !/\s$/.test(s) ? " " : "", p = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", l = `${o}${t}${p}`;
  return { text: s + l + a, caret: s.length + l.length };
}
function hc({ id: e, value: t, onChange: n, tokens: c, multiline: s, invalid: a, describedBy: o, maxLength: p }) {
  const { Input: l, Textarea: m } = R, h = w.useRef(null), S = (b) => {
    const f = h.current, y = f?.selectionStart ?? t.length, x = f?.selectionEnd ?? t.length, $ = gc(t, b, y, x);
    n($.text), requestAnimationFrame(() => {
      f?.focus(), f?.setSelectionRange($.caret, $.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ r(
      s ? m : l,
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
const Q = $e, fc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: Ve,
  commerce_datetime_range: je,
  commerce_region: Ue,
  commerce_map_point: Be,
  commerce_targets: We,
  commerce_choices: Ie
}, xe = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function se({ fields: e, values: t, onChange: n, errors: c = {}, pathPrefix: s = "values", section: a, scope: o = {} }) {
  const p = e, l = c, m = { ...o, ...t ?? {} };
  return /* @__PURE__ */ r("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((h) => De(h, m)).map((h) => /* @__PURE__ */ r("div", { className: H(
    "cm:min-w-0",
    xe[h.width ?? 100] ?? xe[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    h.type === "toggle" && (h.width ?? 100) < 100 && !h.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ r(
    bc,
    {
      field: h,
      value: t?.[h.handle],
      path: `${s}.${h.handle}`,
      errors: l,
      hideLabel: !!a && h.label === a,
      scope: m,
      onChange: (S) => n({ ...t, [h.handle]: S })
    }
  ) }, h.handle)) });
}
function bc({ field: e, value: t, onChange: n, path: c, errors: s, hideLabel: a = !1, scope: o = {} }) {
  const { Label: p } = Q, l = c.replace(/[^A-Za-z0-9_-]+/g, "-"), m = s[c], h = e.instructions ? `${l}-help` : void 0, S = [h, m ? `${l}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": a ? void 0 : `${l}-label`, "aria-label": a ? N : void 0, className: "cm:grid cm:grid-cols-1 cm:gap-4", "data-field": e.handle, children: [
      !a && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ r("h3", { id: `${l}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
          /* @__PURE__ */ r("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ r(Ce, { field: e, value: t, onChange: n, id: l, path: c, errors: s, describedBy: S, label: N, scope: o }),
      a && h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      m && /* @__PURE__ */ r("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: m })
    ] });
  if (b) {
    const { Switch: y } = Q;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ r(y, { id: l, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": S, "aria-invalid": m !== void 0, onCheckedChange: (x) => n(x) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ r(p, { htmlFor: l, id: `${l}-label`, className: "cm:leading-5", children: N }),
        h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        m && /* @__PURE__ */ r("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: m })
      ] })
    ] });
  }
  const f = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || f ? void 0 : l, id: `${l}-label`, className: a ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ r("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ r(Ce, { field: e, value: t, onChange: n, id: l, path: c, errors: s, describedBy: S, label: N, scope: o }),
    h && /* @__PURE__ */ r("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    m && /* @__PURE__ */ r("p", { id: `${l}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function Ce({ field: e, value: t, onChange: n, id: c, path: s, errors: a, describedBy: o, label: p, scope: l = {} }) {
  const { Input: m, Textarea: h, Switch: S, MediaPickerInput: N, RichTextEditor: b, Checkbox: f, Select: y, SelectTrigger: x, SelectValue: $, SelectContent: C, SelectItem: E } = Q, i = a[s] !== void 0, v = e.config ?? {}, M = fc[e.type];
  if (M)
    return /* @__PURE__ */ r(M, { field: e, value: t, onChange: n, errors: Lr(a, s), id: c, describedBy: o });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ r(
      hc,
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
          onChange: (_) => n(_.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ r(
        m,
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
          onChange: (_) => n(Pr(_.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ r(
        m,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": i,
          "aria-describedby": o,
          onChange: (_) => n(_.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ r(S, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (_) => n(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = de(e), I = e.type !== "select";
      if (v.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), P = (F, B) => {
          const Z = B ? [...L, F] : L.filter((T) => T !== F);
          n(I ? Z.map(Number) : Z);
        };
        return /* @__PURE__ */ r("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((F) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ r(f, { checked: L.includes(F.value), onCheckedChange: (B) => P(F.value, B === !0) }),
          F.label,
          F.hint && /* @__PURE__ */ r("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: F.hint })
        ] }, F.value)) });
      }
      const O = Array.isArray(t) ? t[0] : t;
      if (v.display === "radio")
        return /* @__PURE__ */ r("div", { role: "radiogroup", "aria-labelledby": `${c}-label`, "aria-describedby": o, "aria-invalid": i, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: _.map((L) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ r(
            "input",
            {
              type: "radio",
              name: c,
              value: L.value,
              checked: String(O ?? "") === L.value,
              onChange: () => n(fe(ie(L.value), I)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ u("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ r("span", { className: "cm:font-medium cm:leading-5", children: L.label }),
            L.hint && /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: L.hint })
          ] })
        ] }, L.value)) });
      const D = Ar(O, _);
      return /* @__PURE__ */ u(y, { value: D, onValueChange: (L) => n(fe(L, I)), children: [
        /* @__PURE__ */ r(x, { id: c, className: "cm:w-full", "aria-invalid": i, "aria-describedby": o, children: /* @__PURE__ */ r($, { placeholder: "—" }) }),
        /* @__PURE__ */ u(C, { children: [
          (!e.required || D === G) && /* @__PURE__ */ r(E, { value: G, children: "—" }),
          _.map((L) => /* @__PURE__ */ u(E, { value: ie(L.value), children: [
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
          onChange: (_) => n(_)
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
          onChange: (_) => n(_ ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ r(vc, { field: e, value: t, onChange: n, path: s, errors: a }) : /* @__PURE__ */ r(se, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: s, scope: l, onChange: (_) => n(_) });
    case "repeater":
      return /* @__PURE__ */ r(yc, { field: e, value: t, onChange: n, path: s, errors: a, label: p, scope: l });
    default:
      return /* @__PURE__ */ r(
        m,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": i,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: v.placeholder,
          onChange: (_) => n(_.target.value)
        }
      );
  }
}
const Ge = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Ge(t)));
function yc({ field: e, value: t, onChange: n, path: c, errors: s, label: a, scope: o = {} }) {
  const { Button: p } = Q, l = Array.isArray(t) ? t : [], m = ae([]), h = ae(0);
  for (; m.current.length < l.length; ) m.current.push(h.current++);
  m.current.length = l.length;
  const [S, N] = me(() => /* @__PURE__ */ new Set()), b = (E, i) => {
    m.current = i, n(E);
  }, f = () => Object.fromEntries((e.fields ?? []).map((E) => [E.handle, E.config?.default !== void 0 ? E.config.default : E.type === "toggle" ? !1 : null])), y = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, x = (E) => /^[aeiou]/i.test(E) ? "an" : "a", $ = typeof e.config?.max == "number" ? e.config.max : null, C = (E, i) => E.map((v, M) => M === i - 1 ? E[i] : M === i ? E[i - 1] : v);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:grid-cols-1 cm:gap-2", children: [
    l.map((E, i) => {
      const v = m.current[i], M = `${c}.${i}`, _ = Object.keys(s).some((z) => z === M || z.startsWith(`${M}.`)), I = e.config?.summary_targets, O = typeof I == "string" ? E[I] : null, D = Array.isArray(O) ? O.flatMap((z) => typeof z?.label == "string" && z.label ? [z.label] : []) : [], P = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? Q.cardSummary(ue(e.fields ?? [], E, o, re)), F = _ || S.has(v) || P === "", B = P || (Ge(E) && y ? `${y.charAt(0).toUpperCase()}${y.slice(1)} ${i + 1}` : g("New :item", { item: y ?? a.toLowerCase() })), Z = `${i + 1}. ${B.split(" · ")[0]}`, T = () => N((z) => {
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
                /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !F && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "m6 9 6 6 6-6" }) }),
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
              onClick: () => b(C(l, i), C(m.current, i)),
              children: /* @__PURE__ */ r(Rr, {})
            }
          ),
          /* @__PURE__ */ r(ze, { name: Z, onClick: () => b(l.filter((z, U) => U !== i), m.current.filter((z, U) => U !== i)) })
        ] }),
        /* @__PURE__ */ r("div", { id: V, hidden: !F, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ r(
          se,
          {
            fields: e.fields ?? [],
            values: E,
            errors: s,
            pathPrefix: M,
            scope: o,
            onChange: (z) => b(l.map((U, Qe) => Qe === i ? z : U), m.current)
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
          const E = h.current++;
          N((i) => new Set(i).add(E)), b([...l, f()], [...m.current, E]);
        },
        children: y ? g(x(y) === "an" ? g("Add an :item") : g("Add a :item"), { item: y }) : g("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function vc({ field: e, value: t, onChange: n, path: c, errors: s }) {
  const { LanguageTabs: a } = Q, o = t ?? {}, p = e.fields ?? [], l = String(e.config?.main ?? p[0]?.handle ?? ""), m = (b) => Object.keys(s).some((f) => f === `${c}.${b}` || f.startsWith(`${c}.${b}.`)), [h, S] = me(() => p.find((b) => m(b.handle))?.handle ?? l), N = (b) => o[b] === null || o[b] === void 0 || o[b] === "";
  return /* @__PURE__ */ r(
    a,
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
function xc(e, t = {}) {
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
function wc() {
  const e = document.activeElement instanceof HTMLElement ? document.activeElement : null, n = e?.closest('[role="menu"]')?.getAttribute("aria-labelledby");
  return n ? document.getElementById(n) ?? e : e;
}
function Sc() {
  const { Button: e, Dialog: t, DialogContent: n, DialogDescription: c, DialogFooter: s, DialogHeader: a, DialogTitle: o } = R, [p, l] = w.useState(!1), [m, h] = w.useState(null), S = w.useRef(null), N = w.useRef(null), b = w.useRef(null), f = w.useMemo(() => Cc((C) => {
    l(C !== null), C && h(C);
  }), []);
  w.useEffect(() => () => f.settle(!1), [f]);
  const y = w.useCallback((C, E = {}) => (S.current = wc(), f.ask(xc(C, { title: g("Are you sure?"), ...E }))), [f]), x = m?.description ? void 0 : { "aria-describedby": void 0 }, $ = /* @__PURE__ */ r(t, { open: p, onOpenChange: (C) => {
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
        /* @__PURE__ */ u(a, { className: "cm:gap-1.5", children: [
          /* @__PURE__ */ r(o, { className: "cm:leading-snug", children: m?.title }),
          m?.description && /* @__PURE__ */ r(c, { children: m.description })
        ] }),
        /* @__PURE__ */ u(s, { children: [
          /* @__PURE__ */ r(e, { ref: N, type: "button", variant: "outline", onClick: () => f.settle(!1), children: m?.cancelLabel || g("Cancel") }),
          /* @__PURE__ */ r(e, { ref: b, type: "button", variant: m?.destructive ? "destructive" : "default", onClick: () => f.settle(!0), children: m?.confirmLabel || g("Continue") })
        ] })
      ]
    }
  ) });
  return [y, $];
}
function Nc(e, t, n, c) {
  const s = w.useRef(n ?? null), [a, o] = w.useState(0), [p, l] = w.useState(0), m = e.errors.version, h = () => {
    s.current = n ?? null, e.setData(t), e.setDefaults(t), e.clearErrors(), o((S) => S + 1);
  };
  return w.useEffect(() => {
    n && s.current && n !== s.current && !e.isDirty && !e.processing && !m && h();
  }, [n, e.isDirty, e.processing]), {
    round: a,
    version: () => s.current,
    saved: (S) => {
      s.current = c(S.props) ?? null;
    },
    refused: (S) => {
      S.version && l((N) => N + 1);
    },
    notice: (S) => m ? /* @__PURE__ */ r(
      kc,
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
function kc({ message: e, processing: t, onSaveMine: n, onLoadTheirs: c }) {
  const { Button: s } = R, [a, o] = Sc(), p = w.useRef(null);
  return w.useEffect(() => {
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
function Tc({ form: e, id: t, storageKey: n, footer: c, onProcessing: s }) {
  const { Button: a, Card: o, CardContent: p, CollapsibleCard: l, CollapsibleCardGroup: m, useUnsavedChanges: h } = R, S = R.cardSummary, N = J.useForm({ values: e.values }), { data: b, setData: f, errors: y, processing: x, isDirty: $, ...C } = N, E = Nc(N, { values: e.values }, e.version, (D) => D.form?.version), i = w.useRef(!1), v = () => {
    i.current || (i.current = !0, C.transform((D) => ({ ...D, version: E.version() })), C[e.method](e.action, { preserveScroll: !0, onSuccess: E.saved, onError: E.refused, onFinish: () => {
      i.current = !1;
    } }));
  };
  w.useEffect(() => s?.(x), [x, s]), h($, v);
  const M = e.fields, _ = e.sections?.length ? e.sections : [{ title: null, description: null, fields: M.map((D) => D.handle) }], I = Object.keys(y), O = (D, L = null) => /* @__PURE__ */ r(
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
    y.section && /* @__PURE__ */ r("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ r(m, { className: "cm:gap-6", children: _.map((D, L) => D.title === null ? /* @__PURE__ */ r(o, { children: /* @__PURE__ */ r(p, { children: O(D.fields) }) }, `untitled-${L}`) : /* @__PURE__ */ r(
      l,
      {
        title: D.title,
        description: D.description ?? void 0,
        summary: S(ue(M.filter((P) => D.fields.includes(P.handle)), b.values)) || void 0,
        storageKey: n ? `${n}:${D.title}` : void 0,
        hasErrors: D.fields.some((P) => I.some((F) => F === `values.${P}` || F.startsWith(`values.${P}.`))),
        children: O(D.fields, D.title)
      },
      D.title
    )) }, E.round),
    (t === void 0 || c) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ r(a, { type: "submit", disabled: x, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Ke({ items: e, current: t, label: n = g("Sections") }) {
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
function $c({ sections: e, current: t, title: n, description: c, primary: s, parent: a, children: o }) {
  pe();
  const p = a ? { label: a.label, href: K(a.href) } : void 0;
  return Er([{ label: g("Shop") }, { label: g("Store settings"), href: K("commerce/settings") }, ...p ? [p] : [], { label: n }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ r(Ke, { items: e, current: t, label: g("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ r(Ze, { title: n, description: c, primary: s, back: p }),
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
function Ec({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ r("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", we[e] ?? we.neutral), children: t });
}
function Mc() {
  Object.assign(ne.components, { AdminCard: ac, CardFolds: sc, Chart: lc, EmptyState: mc, KpiCard: pc, MoneyInput: He, PageHeader: Ze, SchemaFormView: Tc, SectionNav: Ke, SettingsLayout: $c, StatusBadge: Ec });
}
et();
Mc();
ec();
Dr();
export {
  Fc as $,
  ac as A,
  zc as B,
  sc as C,
  ze as D,
  mc as E,
  _e as F,
  se as G,
  be as H,
  Ue as I,
  $c as J,
  pc as K,
  Bc as L,
  He as M,
  Hc as N,
  me as O,
  Ze as P,
  ae as Q,
  w as R,
  Ec as S,
  We as T,
  Dt as U,
  Pc as V,
  $e as W,
  Ae as X,
  Ic as Y,
  Ac as Z,
  Rr as _,
  Er as a,
  Rc as a0,
  ct as a1,
  Vc as a2,
  Oc as a3,
  jc as a4,
  kr as a5,
  Xc as a6,
  qc as a7,
  Zc as a8,
  Lc as a9,
  Uc as aa,
  Wc as ab,
  xt as ac,
  vt as ad,
  Fr as ae,
  bt as af,
  Et as ag,
  ft as ah,
  ht as ai,
  Bt as aj,
  Rt as ak,
  $t as al,
  At as am,
  Ft as an,
  wt as ao,
  nt as ap,
  rt as aq,
  ot as ar,
  K as b,
  r as c,
  R as d,
  Nc as e,
  Kc as f,
  Sc as g,
  dc as h,
  J as i,
  u as j,
  Gc as k,
  Dc as l,
  ne as m,
  Yc as n,
  lc as o,
  Me as p,
  re as q,
  _c as r,
  Qc as s,
  g as t,
  pe as u,
  ye as v,
  wc as w,
  ce as x,
  Tc as y,
  H as z
};
