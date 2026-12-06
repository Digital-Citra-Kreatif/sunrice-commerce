const ye = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let ee = ye;
function He(e) {
  ee = { ...ye, ...e ?? {} };
}
function te(e, t = ee) {
  const r = e < 0, c = Math.abs(Math.round(e)), o = 10 ** t.decimals, a = Math.floor(c / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(c % o).padStart(t.decimals, "0") : "", g = a + s, d = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${d}${g}` : `${g}${d}${t.symbol}`;
  return r ? `-${m}` : m;
}
const Ve = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function cc(e, t = ee) {
  const r = Math.abs(e) / 10 ** t.decimals;
  if (r < 1e3)
    return te(e, t);
  const c = Ve.format(r), o = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${o}${c}` : `${c}${o}${t.symbol}`);
}
function ve(e, t = ee) {
  let r = e.replace(t.symbol, "").replace(/\s/g, "");
  const c = r.startsWith("-");
  r = r.replace(/^-/, "").split(t.thousands).join("");
  const [o, a = ""] = r.split(t.decimal);
  if (!/^\d*$/.test(o) || !/^\d*$/.test(a) || o + a === "")
    return null;
  const s = Number(o || "0") * 10 ** t.decimals + Number(a.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return c ? -s : s;
}
const B = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, Y = {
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
  parseMoney: ve,
  components: {}
};
function Ue() {
  window.SunriceCommerce = Y;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const r = e.shift();
      try {
        r?.(Y);
      } catch (c) {
        console.error("SunriceCommerceQueue call failed", c);
      }
    }
  })(), e.push = ((...r) => (r.forEach((c) => c(Y)), e.length)), window.SunriceCommerceQueue = e;
}
const w = globalThis.Sunrice?.modules?.react;
if (!w)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Be = w.Activity, We = w.Children, qe = w.Component, Ke = w.Fragment, Ze = w.Profiler, Ge = w.PureComponent, Qe = w.StrictMode, Xe = w.Suspense, Je = w.ViewTransition, Ye = w.act, et = w.addTransitionType, tt = w.cache, nt = w.cacheSignal, rt = w.captureOwnerStack, ct = w.cloneElement, ot = w.createContext, st = w.createElement, at = w.createRef, it = w.forwardRef, lt = w.isValidElement, mt = w.lazy, dt = w.memo, ut = w.startTransition, pt = w.unstable_useCacheRefresh, gt = w.use, ht = w.useActionState, ft = w.useCallback, bt = w.useContext, yt = w.useDebugValue, vt = w.useDeferredValue, xt = w.useEffect, St = w.useEffectEvent, Ct = w.useId, wt = w.useImperativeHandle, Nt = w.useInsertionEffect, kt = w.useLayoutEffect, Tt = w.useMemo, $t = w.useOptimistic, _t = w.useReducer, ce = w.useRef, se = w.useState, Et = w.useSyncExternalStore, Mt = w.useTransition, Lt = w.version, Pt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: Be,
  Children: We,
  Component: qe,
  Fragment: Ke,
  Profiler: Ze,
  PureComponent: Ge,
  StrictMode: Qe,
  Suspense: Xe,
  ViewTransition: Je,
  act: Ye,
  addTransitionType: et,
  cache: tt,
  cacheSignal: nt,
  captureOwnerStack: rt,
  cloneElement: ct,
  createContext: ot,
  createElement: st,
  createRef: at,
  default: w,
  forwardRef: it,
  isValidElement: lt,
  lazy: mt,
  memo: dt,
  startTransition: ut,
  unstable_useCacheRefresh: pt,
  use: gt,
  useActionState: ht,
  useCallback: ft,
  useContext: bt,
  useDebugValue: yt,
  useDeferredValue: vt,
  useEffect: xt,
  useEffectEvent: St,
  useId: Ct,
  useImperativeHandle: wt,
  useInsertionEffect: Nt,
  useLayoutEffect: kt,
  useMemo: Tt,
  useOptimistic: $t,
  useReducer: _t,
  useRef: ce,
  useState: se,
  useSyncExternalStore: Et,
  useTransition: Mt,
  version: Lt
}, Symbol.toStringTag, { value: "Module" })), P = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!P)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
P.App;
P.Deferred;
P.Form;
const Dt = P.Head;
P.InfiniteScroll;
const It = P.Link;
P.WhenMounted;
P.WhenVisible;
P.config;
P.createInertiaApp;
P.http;
P.progress;
P.resetLayoutProps;
const At = P.router;
P.setLayoutProps;
const Ft = P.useForm;
P.useFormContext;
P.useHttp;
const Rt = P.usePage;
P.usePoll;
P.usePrefetch;
P.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const jt = l.Badge, Ot = l.Button, zt = l.Card, Ht = l.CardContent, Vt = l.CardDescription, Ut = l.CardFooter, Bt = l.CardHeader, Wt = l.cardSummary, qt = l.CardTitle, Kt = l.Checkbox, Zt = l.CodeEditor, Gt = l.CollapsibleCard, Qt = l.CollapsibleCardGroup, Xt = l.Command, Jt = l.CommandEmpty, Yt = l.CommandGroup, en = l.CommandInput, tn = l.CommandItem, nn = l.CommandList, rn = l.CommandSeparator, cn = l.DatePicker, on = l.DeveloperHelp, sn = l.Dialog, an = l.DialogContent, ln = l.DialogDescription, mn = l.DialogFooter, dn = l.DialogHeader, un = l.DialogTitle, pn = l.DialogTrigger, gn = l.DropdownMenu, hn = l.DropdownMenuCheckboxItem, fn = l.DropdownMenuContent, bn = l.DropdownMenuItem, yn = l.DropdownMenuLabel, vn = l.DropdownMenuSeparator, xn = l.DropdownMenuTrigger, Sn = l.FormSections, Cn = l.Input, wn = l.KeptEditsNotice, Nn = l.Label, kn = l.LanguageTabs, Tn = l.LinkAttributes, $n = l.LinkSourcePicker, _n = l.MediaPickerInput, En = l.moveItem, Mn = l.PageHeader, Ln = l.Popover, Pn = l.PopoverAnchor, Dn = l.PopoverContent, In = l.PopoverTrigger, An = l.registerCommandSource, Fn = l.RichTextEditor, Rn = l.Select, jn = l.SelectContent, On = l.SelectItem, zn = l.SelectTrigger, Hn = l.SelectValue, Vn = l.Separator, Un = l.SettingsLayout, Bn = l.SettingsNav, Wn = l.Skeleton, qn = l.SortableHandle, Kn = l.SortableList, Zn = l.Switch, Gn = l.Table, Qn = l.TableBody, Xn = l.TableCell, Jn = l.TableHead, Yn = l.TableHeader, er = l.TableRow, tr = l.Tabs, nr = l.TabsContent, rr = l.TabsList, cr = l.TabsTrigger, or = l.Textarea, sr = l.Tooltip, ar = l.TooltipContent, ir = l.TooltipTrigger, lr = l.toast, mr = l.TrashBanner, dr = l.TrashHint, ur = l.TrashTitle, xe = l.useBreadcrumbs, pr = l.useEditLock, gr = l.useTablePreferences, hr = l.useUnsavedChanges, fr = l.ViewingNotice, Se = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: jt,
  Button: Ot,
  Card: zt,
  CardContent: Ht,
  CardDescription: Vt,
  CardFooter: Ut,
  CardHeader: Bt,
  CardTitle: qt,
  Checkbox: Kt,
  CodeEditor: Zt,
  CollapsibleCard: Gt,
  CollapsibleCardGroup: Qt,
  Command: Xt,
  CommandEmpty: Jt,
  CommandGroup: Yt,
  CommandInput: en,
  CommandItem: tn,
  CommandList: nn,
  CommandSeparator: rn,
  DatePicker: cn,
  DeveloperHelp: on,
  Dialog: sn,
  DialogContent: an,
  DialogDescription: ln,
  DialogFooter: mn,
  DialogHeader: dn,
  DialogTitle: un,
  DialogTrigger: pn,
  DropdownMenu: gn,
  DropdownMenuCheckboxItem: hn,
  DropdownMenuContent: fn,
  DropdownMenuItem: bn,
  DropdownMenuLabel: yn,
  DropdownMenuSeparator: vn,
  DropdownMenuTrigger: xn,
  FormSections: Sn,
  Input: Cn,
  KeptEditsNotice: wn,
  Label: Nn,
  LanguageTabs: kn,
  LinkAttributes: Tn,
  LinkSourcePicker: $n,
  MediaPickerInput: _n,
  PageHeader: Mn,
  Popover: Ln,
  PopoverAnchor: Pn,
  PopoverContent: Dn,
  PopoverTrigger: In,
  RichTextEditor: Fn,
  Select: Rn,
  SelectContent: jn,
  SelectItem: On,
  SelectTrigger: zn,
  SelectValue: Hn,
  Separator: Vn,
  SettingsLayout: Un,
  SettingsNav: Bn,
  Skeleton: Wn,
  SortableHandle: qn,
  SortableList: Kn,
  Switch: Zn,
  Table: Gn,
  TableBody: Qn,
  TableCell: Xn,
  TableHead: Jn,
  TableHeader: Yn,
  TableRow: er,
  Tabs: tr,
  TabsContent: nr,
  TabsList: rr,
  TabsTrigger: cr,
  Textarea: or,
  Tooltip: sr,
  TooltipContent: ar,
  TooltipTrigger: ir,
  TrashBanner: mr,
  TrashHint: dr,
  TrashTitle: ur,
  ViewingNotice: fr,
  cardSummary: Wt,
  moveItem: En,
  registerCommandSource: An,
  toast: lr,
  useBreadcrumbs: xe,
  useEditLock: pr,
  useTablePreferences: gr,
  useUnsavedChanges: hr
}, Symbol.toStringTag, { value: "Module" })), de = 3, Ce = () => window.Sunrice, _ = Pt, j = Se, Q = {
  router: At,
  Link: It,
  Head: Dt,
  usePage: Rt,
  useForm: Ft
}, oc = j.toast, br = xe;
function p(e, t) {
  const r = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof r == "string")
    return r;
  let c = e;
  for (const o of Object.keys(t ?? {}).sort((a, s) => s.length - a.length))
    c = c.replaceAll(`:${o}`, String(t?.[o] ?? ""));
  return c;
}
function we() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function Z(e = "") {
  return e.startsWith("/") ? e : Ce().adminUrl(e);
}
async function ae(e, t = {}) {
  const r = document.querySelector('meta[name="csrf-token"]')?.content, c = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...r ? { "X-CSRF-TOKEN": r } : {}, ...t.headers }
  });
  if (!c.ok)
    throw new Error(`${c.status} ${c.statusText}`);
  return await c.json();
}
function yr(e) {
  const t = Ce();
  if (t.version !== de)
    throw new Error(`[commerce] This bundle was built for admin runtime ${de}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [r, c] of Object.entries(e))
    t.registerPageLoader(r, c);
}
const vr = {
  "Commerce/Confirmations/Index": () => import("./Index-KZo6w-SK.js"),
  "Commerce/Customers/Show": () => import("./Show-CJyq4l8y.js"),
  "Commerce/Dashboard": () => import("./Dashboard-BBf9w1_C.js"),
  "Commerce/Inventory/Index": () => import("./Index-BUDU6lJr.js"),
  "Commerce/Loyalty/Show": () => import("./Show-BDdd7-rd.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-Dsz99TeU.js"),
  "Commerce/Marketing/Report": () => import("./Report-C04RQ-y6.js"),
  "Commerce/Orders/Editor": () => import("./Editor-EXIKVeco.js"),
  "Commerce/Orders/Show": () => import("./Show-DgZ2lvtb.js"),
  "Commerce/Products/Index": () => import("./Index-BDnpGKJw.js"),
  "Commerce/Products/Import": () => import("./Import-P8EOfTu0.js"),
  "Commerce/Reports/Show": () => import("./Show-CsFstqJu.js"),
  "Commerce/Settings/Section": () => import("./Section-CnTa7gmk.js"),
  "Commerce/Settings/Emails": () => import("./Emails-kmCyYu2S.js"),
  "Commerce/Settings/Features": () => import("./Features-GmF03qmi.js"),
  "Commerce/Settings/Payments": () => import("./Payments-D0Pdw3oS.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-BMy6Q67U.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-KJu_Lxpi.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-DAm7kYsT.js")
};
function xr() {
  yr(vr);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Sr = X.Fragment, n = X.jsx, h = X.jsxs;
X.jsx;
const ue = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function Ne(e, t) {
  const r = e.condition;
  if (!r) return !0;
  const c = "rules" in r ? r.rules : [r];
  if (c.length === 0) return !0;
  const o = c.map((a) => {
    const s = t?.[a.field], g = s != null && s !== "" && s !== !1 && !(Array.isArray(s) && s.length === 0), d = (Array.isArray(s) ? s : [s]).map(ue).includes(ue(a.value));
    return a.operator === "equals" ? d : a.operator === "not_equals" ? !d : a.operator === "filled" ? g : !g;
  });
  return "rules" in r && r.match === "any" ? o.includes(!0) : !o.includes(!1);
}
function ie(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((r) => {
    if (typeof r != "object" || r === null) return { value: String(r), label: String(r) };
    const c = r, o = typeof c.hint == "string" && c.hint !== "" ? c.hint : void 0;
    return { value: String(c.value), label: String(c.label ?? c.value), ...o ? { hint: o } : {} };
  }) : [];
}
function sc(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function Cr(e, t) {
  const r = {};
  for (const [c, o] of Object.entries(e))
    c === t ? r[""] = o : c.startsWith(`${t}.`) && (r[c.slice(t.length + 1)] = o);
  return r;
}
function wr(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", ke = "__empty", Te = (e) => e === "" ? ke : e;
function Nr(e, t) {
  return e == null || e === "" && !t.some((r) => r.value === "") ? q : Te(String(e));
}
function kr(e, t) {
  return e === q ? null : e === ke ? "" : t ? Number(e) : e;
}
const Tr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function le(e, t, r = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...r, ...t };
  return e.filter((a) => Ne(a, o) && !Tr.has(a.type) && !a.config?.secret).flatMap((a) => {
    const s = t[a.handle];
    if (a.type === "group") return le(a.fields ?? [], s, o, c);
    if (a.type === "commerce_region") {
      const u = s && typeof s == "object" ? s.label : null;
      return typeof u == "string" && u !== "" ? [u] : [];
    }
    const g = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", d = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", m = a.type === "commerce_money" && typeof s == "number" ? c(s) : s;
    if (a.type === "commerce_money" || (g || d) && s !== null && s !== void 0 && s !== "")
      return [m == null || m === "" ? m : `${g}${String(m)}${d}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const u = ie(a), $ = (k) => u.find((f) => f.value === String(k))?.label ?? k;
      return [Array.isArray(s) ? s.map($).join(", ") : s == null ? s : $(s)];
    }
    return [s];
  });
}
function $e(e) {
  var t, r, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (r = $e(e[t])) && (c && (c += " "), c += r);
  } else for (r in e) e[r] && (c && (c += " "), c += r);
  return c;
}
function $r() {
  for (var e, t, r = 0, c = "", o = arguments.length; r < o; r++) (e = arguments[r]) && (t = $e(e)) && (c && (c += " "), c += t);
  return c;
}
function z(...e) {
  return $r(e);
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
const ac = (e) => /* @__PURE__ */ h(O, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), ic = (e) => /* @__PURE__ */ h(O, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), lc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), mc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), dc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), uc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), pc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), gc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), _r = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), hc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) }), fc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) });
function Er(e, t) {
  const r = e.trim();
  return t ? r.toUpperCase() : r;
}
function Mr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((r) => String(r).trim()).filter((r) => r !== "");
}
function _e({ field: e, value: t, onChange: r, errors: c, id: o, describedBy: a }) {
  const { Button: s, Popover: g, PopoverAnchor: d, PopoverContent: m, PopoverTrigger: u, Command: $, CommandEmpty: k, CommandInput: f, CommandItem: b, CommandList: N } = j, E = e.config ?? {}, x = ie(e), M = E.creatable !== !1, T = E.uppercase === !0, i = Mr(t), [C, S] = _.useState(!1), [A, v] = _.useState(""), F = (y) => x.find((I) => I.value === y), D = (y) => F(y)?.label ?? y, H = (y) => x.filter((I) => I.label.toLowerCase() === D(y).toLowerCase()).length > 1, L = Er(A, T), V = L === "" || x.some((y) => y.value.toLowerCase() === L.toLowerCase() || y.label.toLowerCase() === L.toLowerCase()), R = (y) => r(i.includes(y) ? i.filter((I) => I !== y) : [...i, y]), U = () => {
    L !== "" && !i.includes(L) && r([...i, L]), v("");
  };
  return /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ h(g, { open: C, onOpenChange: (y) => {
      S(y), y || v("");
    }, children: [
      /* @__PURE__ */ n(d, { asChild: !0, children: /* @__PURE__ */ h("div", { className: z(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        i.map((y) => /* @__PURE__ */ h("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(y),
          H(y) && F(y)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: F(y)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": p("Remove :name", { name: D(y) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => R(y),
              children: /* @__PURE__ */ n(_r, { className: "cm:size-3" })
            }
          )
        ] }, y)),
        /* @__PURE__ */ n(u, { asChild: !0, children: /* @__PURE__ */ h(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": C,
            "aria-invalid": !!c?.[""],
            "aria-describedby": a,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: i.length === 0 ? String(E.placeholder ?? p("Choose…")) : p("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ h($, { children: [
        /* @__PURE__ */ n(f, { placeholder: typeof E.input_placeholder == "string" ? E.input_placeholder : p(M ? "Search or add…" : "Search…"), value: A, onValueChange: v }),
        /* @__PURE__ */ h(N, { children: [
          /* @__PURE__ */ n(k, { children: M && x.length === 0 ? p("Type to add.") : p(M && L !== "" ? "Not in the list." : "Nothing found.") }),
          M && !V && !i.includes(L) && /* @__PURE__ */ n(b, { value: `__add ${L}`, keywords: [A], onSelect: U, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: p("Add “:value”", { value: L }) }) }),
          [...x, ...i.filter((y) => !x.some((I) => I.value === y)).map((y) => ({ value: y, label: y }))].map((y) => /* @__PURE__ */ h(b, { value: `${y.label} ${y.hint ?? ""} ${y.value}`, onSelect: () => {
            R(y.value), v("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4", i.includes(y.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: y.label }),
            y.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: y.hint })
          ] }, y.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => r([]), children: p("Clear all") }) })
  ] });
}
const Ee = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let K = { weight: "g", dimension: "mm" };
function Lr(e) {
  K = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : K.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : K.dimension
  };
}
const bc = () => K.weight, yc = () => K.dimension;
function vc(e, t) {
  return e === null ? "" : String(Number((e / Ee[t]).toFixed(6)));
}
function xc(e, t) {
  const r = e.trim().replace(",", ".");
  if (r === "") return null;
  const c = Number(r);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * Ee[t])) : null;
}
function oe(e, t) {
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
    }).formatToParts(r).map((o) => [o.type, o.value]));
  } catch {
    return oe(e);
  }
  return `${c.year}-${c.month}-${c.day}T${c.hour === "24" ? "00" : c.hour}:${c.minute}`;
}
function pe(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let W = {};
function Pr(e, t, r) {
  W = { timeZone: e || void 0, label: t || void 0, locale: r || void 0 };
}
function Me(e, t, r, c = W.timeZone, o = W.label) {
  if (!e) return "—";
  const a = new Date(e);
  if (Number.isNaN(a.getTime())) return "—";
  let s;
  try {
    s = new Intl.DateTimeFormat(W.locale, { ...t, timeZone: c }).format(a);
  } catch {
    s = new Intl.DateTimeFormat(W.locale, t).format(a);
  }
  return r && o ? `${s} ${o}` : s;
}
function Sc(e, t, r) {
  return Me(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, W.timeZone, W.label);
}
function Cc(e, t, r = { dateStyle: "medium" }) {
  return Me(e, r, !1, W.timeZone);
}
function me() {
  const { props: e } = Q.usePage(), t = e.commerce ?? {};
  return He(t.currency), Lr(t.units), Pr(t.timezone, t.timezone_label, we()), t;
}
function Le({ value: e, onChange: t, id: r }) {
  const { Input: c, Label: o } = j, { timezone: a, timezone_label: s } = me(), g = s ? ` (${s})` : "", d = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ h(o, { htmlFor: `${r}-start`, children: [
          p("Starts"),
          g
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-start`,
            type: "datetime-local",
            value: oe(d.start, a),
            onChange: (m) => t({ ...d, start: pe(m.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ h(o, { htmlFor: `${r}-end`, children: [
          p("Ends"),
          g
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-end`,
            type: "datetime-local",
            value: oe(d.end, a),
            onChange: (m) => t({ ...d, end: pe(m.target.value) })
          }
        )
      ] })
    ] }),
    a && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: p("Store time: :zone, as the shop shows it.", { zone: s && s !== a ? `${s} (${a.replace(/_/g, " ")})` : a.replace(/_/g, " ") }) })
  ] });
}
function Dr({ field: e, id: t, value: r, errors: c, onChange: o }) {
  const { Button: a, MediaPickerInput: s, SortableList: g, SortableHandle: d } = j, m = Array.isArray(r) ? r : [], [u, $] = _.useState({}), [k, f] = _.useState(!1), b = m.filter((x) => !u[x]).join(","), N = typeof e.config?.max == "number" ? e.config.max : null;
  _.useEffect(() => {
    if (!b) return;
    const x = new AbortController(), M = new URLSearchParams();
    return b.split(",").forEach((T) => M.append("ids[]", T)), ae(`${Z("media/picker")}?${M}`, { signal: x.signal }).then(({ items: T }) => {
      x.signal.aborted || ($((i) => ({ ...i, ...Object.fromEntries(T.map((C) => [C.id, C])) })), f(!1));
    }).catch(() => {
      x.signal.aborted || f(!0);
    }), () => x.abort();
  }, [b]);
  const E = (x) => u[x]?.title || u[x]?.filename || p("Image #:id", { id: x });
  return /* @__PURE__ */ h("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(g, { items: m, getId: String, getLabel: E, onReorder: o, className: "cm:grid cm:gap-2", children: (x, { handle: M }) => /* @__PURE__ */ h("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(d, { ...M, label: p("Move :name", { name: E(x) }) }),
      u[x]?.thumbnail && /* @__PURE__ */ n("img", { src: u[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: E(x) }),
      m[0] === x && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: p("Cover") }),
      /* @__PURE__ */ n(
        a,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": p("Remove :name", { name: E(x) }),
          onClick: () => o(m.filter((T) => T !== x)),
          children: p("Remove")
        }
      )
    ] }) }),
    (N === null || m.length < N) && /* @__PURE__ */ n(
      s,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: N === null ? null : N - m.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (x) => o(Array.from(/* @__PURE__ */ new Set([...m, ...x ?? []])))
      }
    ),
    k && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: p("Image previews could not be loaded.") })
  ] });
}
function Pe({
  value: e,
  onChange: t,
  id: r,
  placeholder: c,
  allowNull: o = !0,
  invalid: a
}) {
  const { Input: s } = j, g = (k) => k == null ? "" : te(k).replace(/^[^\d-]+|[^\d]+$/g, ""), [d, m] = _.useState(g(e)), [u, $] = _.useState(!1);
  return _.useEffect(() => {
    u || m(g(e));
  }, [e, u]), /* @__PURE__ */ n(
    s,
    {
      id: r,
      inputMode: "decimal",
      value: d,
      placeholder: c,
      "aria-invalid": a || void 0,
      onFocus: () => $(!0),
      onChange: (k) => {
        m(k.target.value);
        const f = k.target.value.trim() === "" ? o ? null : 0 : ve(k.target.value);
        (f !== null || k.target.value.trim() === "") && t(f);
      },
      onBlur: () => {
        $(!1), m(g(e));
      }
    }
  );
}
function De({ field: e, value: t, onChange: r, errors: c, id: o }) {
  return me(), /* @__PURE__ */ n(
    Pe,
    {
      id: o,
      value: t,
      onChange: r,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!c?.[""]
    }
  );
}
const Ir = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function Ar(e) {
  const t = typeof e == "string" ? Ir.exec(e) : null;
  if (!t) return null;
  const r = Number(t[1]), c = Number(t[2]);
  return Math.abs(r) <= 90 && Math.abs(c) <= 180 && !(r === 0 && c === 0) ? [r, c] : null;
}
function Fr(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let re = null;
function Rr(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (re ??= new Promise((r, c) => {
    const o = document.createElement("script");
    o.src = e, o.async = !0, o.onload = () => t.CommerceMap ? r(t.CommerceMap) : c(new Error("map")), o.onerror = () => {
      re = null, c(new Error("map"));
    }, document.head.append(o);
  }), re);
}
function Ie({ field: e, value: t, onChange: r, errors: c, id: o }) {
  const { Button: a, Input: s } = j, g = (e.config ?? {}).map ?? {}, [d, m] = _.useState(!1), [u, $] = _.useState(!1), [k, f] = _.useState(!1), b = _.useRef(null), N = _.useRef(null), E = Ar(t);
  return _.useEffect(() => {
    if (!d || !b.current || !g.script) return;
    let x = !1;
    return $(!1), f(!1), Rr(g.script).then((M) => M.create(b.current, {
      provider: g.provider,
      leaflet: g.leaflet,
      tiles: g.tiles,
      attribution: g.attribution,
      googleKey: g.google_key,
      centre: E ?? [-2.5, 118],
      zoom: E ? 17 : 5,
      markerLabel: p("Store pin")
    })).then((M) => {
      if (x) {
        M.destroy();
        return;
      }
      N.current = M, f(!0);
    }).catch(() => {
      x || $(!0);
    }), () => {
      x = !0, N.current?.destroy(), N.current = null;
    };
  }, [d]), /* @__PURE__ */ h("div", { className: "cm:space-y-2", children: [
    /* @__PURE__ */ h("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        s,
        {
          id: o,
          className: "cm:max-w-xs",
          value: t ?? "",
          placeholder: String(e.config?.placeholder ?? "-6.2297, 106.8166"),
          "aria-invalid": c?.[""] ? !0 : void 0,
          onChange: (x) => r(x.target.value === "" ? null : x.target.value)
        }
      ),
      g.script && /* @__PURE__ */ n(a, { type: "button", variant: "outline", size: "sm", "aria-expanded": d, onClick: () => m(!d), children: p(d ? "Close map" : "Pick on map") }),
      E && /* @__PURE__ */ n("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${E.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: p("Open in Google Maps") })
    ] }),
    d && /* @__PURE__ */ h("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: p(u ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ n("div", { ref: b, role: "region", "aria-label": p("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ h("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ n(a, { type: "button", size: "sm", disabled: !k, onClick: () => {
          N.current && r(Fr(N.current.point())), m(!1);
        }, children: p("Use this pin") }),
        /* @__PURE__ */ n(a, { type: "button", variant: "ghost", size: "sm", onClick: () => m(!1), children: p("Cancel") })
      ] })
    ] })
  ] });
}
const ge = [
  { key: "province_code", label: p("Province") },
  { key: "city_code", label: p("City / regency") },
  { key: "district_code", label: p("District") },
  { key: "village_code", label: p("Village") }
], jr = { province: 1, city: 2, district: 3, village: 4 }, J = /* @__PURE__ */ new Map();
function Or(e, t) {
  const r = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return J.has(r) || J.set(r, ae(r).then((c) => c.data).catch(() => (J.delete(r), []))), J.get(r);
}
function Ae({ field: e, value: t, onChange: r, id: c }) {
  const { Label: o, Select: a, SelectTrigger: s, SelectValue: g, SelectContent: d, SelectItem: m } = j, u = e.config ?? {}, $ = String(u.api ?? ""), k = jr[u.depth ?? "district"] ?? 3, f = u.country_options ?? [], b = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, N = ge.slice(0, k), [E, x] = _.useState({}), M = [null, b.province_code, b.city_code, b.district_code];
  _.useEffect(() => {
    b.country !== "ID" || !$ || N.forEach((i, C) => {
      const S = M[C];
      C > 0 && !S || Or($, S).then((A) => x((v) => ({ ...v, [i.key]: A })));
    });
  }, [$, b.country, b.province_code, b.city_code, b.district_code]);
  const T = (i, C) => {
    const S = { ...b };
    S[N[i].key] = C || null, ge.slice(i + 1).forEach((v) => {
      S[v.key] = null;
    });
    const A = N.slice(0, i + 1).map((v) => (E[v.key] ?? []).find((F) => F.code === S[v.key])?.name).filter((v) => !!v);
    S.label = A.length > 0 ? A.reverse().join(", ") : null, r(S);
  };
  return /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    f.length > 0 && /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${c}-country`, children: p("Country") }),
      /* @__PURE__ */ h(
        a,
        {
          value: b.country,
          onValueChange: (i) => r({ country: i, province_code: null, city_code: null, district_code: null, village_code: null, label: i === "ID" ? null : f.find((C) => C.value === i)?.label ?? i }),
          children: [
            /* @__PURE__ */ n(s, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(g, {}) }),
            /* @__PURE__ */ n(d, { children: f.map((i) => /* @__PURE__ */ n(m, { value: i.value, children: i.label }, i.value)) })
          ]
        }
      )
    ] }),
    b.country === "ID" && N.map((i, C) => /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${c}-${i.key}`, children: i.label }),
      /* @__PURE__ */ h(
        a,
        {
          value: b[i.key] ?? q,
          disabled: C > 0 && !M[C],
          onValueChange: (S) => T(C, S === q ? "" : S),
          children: [
            /* @__PURE__ */ n(s, { id: `${c}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(g, { placeholder: p("Choose…") }) }),
            /* @__PURE__ */ h(d, { children: [
              /* @__PURE__ */ n(m, { value: q, children: p("Choose…") }),
              (E[i.key] ?? []).map((S) => /* @__PURE__ */ n(m, { value: S.code, children: S.name }, S.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function Fe({ field: e, value: t, onChange: r, id: c }) {
  const { Input: o, Badge: a } = j, s = e.config ?? {}, g = s.single === !0, d = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", m = Array.isArray(t) ? t : [], [u, $] = _.useState(""), [k, f] = _.useState([]), [b, N] = _.useState(!1), [E, x] = _.useState(null);
  _.useEffect(() => {
    if (!b) return;
    const i = new URLSearchParams({ q: u });
    (s.types ?? []).forEach((S) => i.append("types[]", S)), (s.taxonomies ?? []).forEach((S) => i.append("taxonomies[]", S));
    const C = setTimeout(() => ae(`${s.api}?${i}`).then((S) => {
      f(S.data), x(u);
    }).catch(() => {
      f([]), x(u);
    }), 200);
    return () => clearTimeout(C);
  }, [u, b]);
  const M = (i) => m.some((C) => C.type === i.type && C.id === i.id), T = { product: p("Product"), variant: p("Variant"), term: p("Category/brand") };
  return /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((i) => /* @__PURE__ */ h(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ h("span", { className: "cm:text-muted-foreground", children: [
        T[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": p("Remove :name", { name: i.label }), onClick: () => r(m.filter((C) => !(C.type === i.type && C.id === i.id))), children: "×" })
    ] }, `${i.type}:${i.id}`)) }),
    /* @__PURE__ */ h("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: c,
          value: u,
          placeholder: d ? p("Search products…") : s.types && s.types.every((i) => i !== "term") ? p("Search products, variants or SKUs…") : p("Search products, SKUs, categories, brands…"),
          onFocus: () => N(!0),
          onClick: () => N(!0),
          onKeyDown: (i) => {
            i.key === "Escape" && b && (i.preventDefault(), N(!1));
          },
          onBlur: () => setTimeout(() => N(!1), 150),
          onChange: (i) => {
            $(i.target.value), N(!0);
          }
        }
      ),
      b && k.length === 0 && u.trim() !== "" && E === u && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: p("No matches for “:query”.", { query: u.trim() }) }),
      b && k.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: k.map((i) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ h(
        "button",
        {
          type: "button",
          disabled: M(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (C) => C.preventDefault(),
          onClick: () => {
            const C = { type: i.type, id: i.id, label: i.label };
            r(g ? [C] : [...m, C]), $(""), N(!1);
          },
          children: [
            /* @__PURE__ */ h("span", { children: [
              i.label,
              i.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: i.hint })
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: i.group })
          ]
        }
      ) }, `${i.type}:${i.id}`)) })
    ] })
  ] });
}
const zr = _.lazy(() => import("./ProductEditor-BILZ313m.js")), Hr = (e) => _.createElement(_.Suspense, { fallback: null }, _.createElement(zr, e)), Vr = {
  commerce_money: De,
  commerce_datetime_range: Le,
  commerce_region: Ae,
  commerce_map_point: Ie,
  commerce_targets: Fe,
  commerce_product: Hr,
  commerce_gallery: Dr,
  commerce_choices: _e
};
function Ur() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Vr).forEach(([t, r]) => e.registerFieldInput(t, r)));
}
const Br = _.lazy(() => import("./ChartImpl-DSD7u3ks.js"));
function Wr(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(_.Suspense, { fallback: t, children: /* @__PURE__ */ n(Br, { ...e }) });
}
function qr({ title: e, description: t, action: r }) {
  return /* @__PURE__ */ h("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    r && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: r })
  ] });
}
function wc({ className: e }) {
  const { Card: t, CardContent: r } = j;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ h(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function Kr({ kpi: e, className: t }) {
  const { Card: r, CardContent: c } = j, { Link: o } = Q, a = e.change ?? null, s = /* @__PURE__ */ h(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    a !== null && /* @__PURE__ */ h(
      "span",
      {
        className: z("cm:text-xs cm:font-medium", a > 0 ? "cm:text-emerald-600" : a < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: p("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: a > 0 ? "▲" : a < 0 ? "▼" : "•" }),
          " ",
          Math.abs(a).toLocaleString(we(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ h("span", { className: "cm:sr-only", children: [
            " ",
            a > 0 ? p("up from the previous period") : a < 0 ? p("down from the previous period") : p("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(r, { className: t, children: e.href ? /* @__PURE__ */ n(o, { href: Z(e.href), className: "cm:block", children: s }) : s });
}
function Re({ title: e, description: t, actions: r, primary: c, menu: o, back: a, children: s }) {
  const { Head: g } = Q, { PageHeader: d } = j;
  return /* @__PURE__ */ h(Sr, { children: [
    /* @__PURE__ */ n(g, { title: e }),
    /* @__PURE__ */ n(d, { title: e, description: t, actions: r, primary: c, menu: o?.length ? o : void 0, back: a, children: s })
  ] });
}
function Zr(e, t, r, c) {
  const o = e.slice(0, r), a = e.slice(c), s = o !== "" && !/\s$/.test(o) ? " " : "", g = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", d = `${s}${t}${g}`;
  return { text: o + d + a, caret: o.length + d.length };
}
function Gr({ id: e, value: t, onChange: r, tokens: c, multiline: o, invalid: a, describedBy: s, maxLength: g }) {
  const { Input: d, Textarea: m } = j, u = _.useRef(null), $ = (f) => {
    const b = u.current, N = b?.selectionStart ?? t.length, E = b?.selectionEnd ?? t.length, x = Zr(t, f, N, E);
    r(x.text), requestAnimationFrame(() => {
      b?.focus(), b?.setSelectionRange(x.caret, x.caret);
    });
  };
  return /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      o ? m : d,
      {
        ref: u,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: g,
        "aria-invalid": a,
        "aria-describedby": s,
        onChange: (f) => r(f.target.value)
      }
    ),
    /* @__PURE__ */ h("div", { role: "group", "aria-label": p("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: p("Insert:") }),
      c.map((f) => {
        const b = t.includes(f.value);
        return /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            title: f.value,
            "aria-pressed": b,
            onMouseDown: (N) => N.preventDefault(),
            onClick: () => $(f.value),
            className: z(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              b ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              b && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
              f.label
            ]
          },
          f.value
        );
      })
    ] })
  ] });
}
const G = Se, Qr = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: De,
  commerce_datetime_range: Le,
  commerce_region: Ae,
  commerce_map_point: Ie,
  commerce_targets: Fe,
  commerce_choices: _e
}, he = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ne({ fields: e, values: t, onChange: r, errors: c = {}, pathPrefix: o = "values", section: a, scope: s = {} }) {
  const g = e, d = c, m = { ...s, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: g.filter((u) => Ne(u, m)).map((u) => /* @__PURE__ */ n("div", { className: z(
    "cm:min-w-0",
    he[u.width ?? 100] ?? he[100],
    // A switch beside an input sits level with the input, not its label.
    u.type === "toggle" && (u.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    Xr,
    {
      field: u,
      value: t?.[u.handle],
      path: `${o}.${u.handle}`,
      errors: d,
      hideLabel: !!a && u.label === a,
      scope: m,
      onChange: ($) => r({ ...t, [u.handle]: $ })
    }
  ) }, u.handle)) });
}
function Xr({ field: e, value: t, onChange: r, path: c, errors: o, hideLabel: a = !1, scope: s = {} }) {
  const { Label: g } = G, d = c.replace(/[^A-Za-z0-9_-]+/g, "-"), m = o[c], u = e.instructions ? `${d}-help` : void 0, $ = [u, m ? `${d}-error` : void 0].filter(Boolean).join(" ") || void 0, k = e.label ?? e.handle, f = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ h("div", { role: "group", "aria-labelledby": a ? void 0 : `${d}-label`, "aria-label": a ? k : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !a && /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ h("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${d}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: k }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(fe, { field: e, value: t, onChange: r, id: d, path: c, errors: o, describedBy: $, label: k, scope: s }),
    a && u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !f && /* @__PURE__ */ h(g, { htmlFor: e.type === "repeater" ? void 0 : d, id: `${d}-label`, className: a ? "cm:sr-only" : void 0, children: [
      k,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(fe, { field: e, value: t, onChange: r, id: d, path: c, errors: o, describedBy: $, label: k, scope: s }),
    u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function fe({ field: e, value: t, onChange: r, id: c, path: o, errors: a, describedBy: s, label: g, scope: d = {} }) {
  const { Input: m, Textarea: u, Switch: $, Label: k, MediaPickerInput: f, RichTextEditor: b, Checkbox: N, Select: E, SelectTrigger: x, SelectValue: M, SelectContent: T, SelectItem: i } = G, C = a[o] !== void 0, S = e.config ?? {}, A = Qr[e.type];
  if (A)
    return /* @__PURE__ */ n(A, { field: e, value: t, onChange: r, errors: Cr(a, o), id: c, describedBy: s });
  if (Array.isArray(S.tokens) && S.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      Gr,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: r,
        tokens: S.tokens,
        multiline: e.type === "textarea",
        invalid: C,
        describedBy: s,
        maxLength: typeof S.max == "number" ? S.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        u,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": C,
          "aria-describedby": s,
          onChange: (v) => r(v.target.value)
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
          "aria-invalid": C,
          "aria-describedby": s,
          min: S.min,
          max: S.max,
          step: S.step ?? "any",
          onChange: (v) => r(wr(v.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": C,
          "aria-describedby": s,
          onChange: (v) => r(v.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ h("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n($, { id: c, checked: t === !0, "aria-describedby": s, onCheckedChange: (v) => r(v) }),
        /* @__PURE__ */ n(k, { htmlFor: c, children: g })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const v = ie(e), F = e.type !== "select";
      if (S.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), V = (R, U) => {
          const y = U ? [...L, R] : L.filter((I) => I !== R);
          r(F ? y.map(Number) : y);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: v.map((R) => /* @__PURE__ */ h("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(N, { checked: L.includes(R.value), onCheckedChange: (U) => V(R.value, U === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const D = Array.isArray(t) ? t[0] : t, H = Nr(D, v);
      return /* @__PURE__ */ h(E, { value: H, onValueChange: (L) => r(kr(L, F)), children: [
        /* @__PURE__ */ n(x, { id: c, className: "cm:w-full", "aria-invalid": C, "aria-describedby": s, children: /* @__PURE__ */ n(M, { placeholder: "—" }) }),
        /* @__PURE__ */ h(T, { children: [
          (!e.required || H === q) && /* @__PURE__ */ n(i, { value: q, children: "—" }),
          v.map((L) => /* @__PURE__ */ h(i, { value: Te(L.value), children: [
            L.label,
            L.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: L.hint })
          ] }, L.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ n(
        f,
        {
          id: c,
          value: t ?? null,
          multiple: S.multiple === !0,
          max: S.max,
          invalid: C,
          types: Array.isArray(S.types) ? S.types : S.image_only ? ["image"] : void 0,
          onChange: (v) => r(v)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        b,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: C,
          labelledBy: `${c}-label`,
          onChange: (v) => r(v ?? "")
        }
      );
    case "group":
      return S.per_language === !0 ? /* @__PURE__ */ n(Yr, { field: e, value: t, onChange: r, path: o, errors: a }) : /* @__PURE__ */ n(ne, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: o, scope: d, onChange: (v) => r(v) });
    case "repeater":
      return /* @__PURE__ */ n(Jr, { field: e, value: t, onChange: r, path: o, errors: a, label: g, scope: d });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": C,
          "aria-describedby": s,
          maxLength: void 0,
          placeholder: S.placeholder,
          onChange: (v) => r(v.target.value)
        }
      );
  }
}
const je = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !je(t)));
function Jr({ field: e, value: t, onChange: r, path: c, errors: o, label: a, scope: s = {} }) {
  const { Button: g } = G, d = Array.isArray(t) ? t : [], m = ce([]), u = ce(0);
  for (; m.current.length < d.length; ) m.current.push(u.current++);
  m.current.length = d.length;
  const [$, k] = se(() => /* @__PURE__ */ new Set()), f = (T, i) => {
    m.current = i, r(T);
  }, b = () => Object.fromEntries((e.fields ?? []).map((T) => [T.handle, T.config?.default !== void 0 ? T.config.default : T.type === "toggle" ? !1 : null])), N = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, E = (T) => /^[aeiou]/i.test(T) ? "an" : "a", x = typeof e.config?.max == "number" ? e.config.max : null, M = (T, i) => T.map((C, S) => S === i - 1 ? T[i] : S === i ? T[i - 1] : C);
  return /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-2", children: [
    d.map((T, i) => {
      const C = m.current[i], S = `${c}.${i}`, A = Object.keys(o).some((y) => y === S || y.startsWith(`${S}.`)), v = e.config?.summary_targets, F = typeof v == "string" ? T[v] : null, D = Array.isArray(F) ? F.flatMap((y) => typeof y?.label == "string" && y.label ? [y.label] : []) : [], L = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? G.cardSummary(le(e.fields ?? [], T, s, te)), V = A || $.has(C) || L === "", R = () => k((y) => {
        const I = new Set(y);
        return V ? I.delete(C) : I.add(C), I;
      }), U = `${S.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ h("div", { className: z("cm:rounded-lg cm:border cm:bg-card", A && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ h("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              "aria-expanded": V,
              "aria-controls": U,
              onClick: R,
              disabled: A || L === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !V && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ h("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  i + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: L || (je(T) && N ? `${N.charAt(0).toUpperCase()}${N.slice(1)} ${i + 1}` : p("New :item", { item: N ?? a.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            g,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: i === 0,
              "aria-label": p("Move :number up", { number: i + 1 }),
              onClick: () => f(M(d, i), M(m.current, i)),
              children: p("Move up")
            }
          ),
          /* @__PURE__ */ n(
            g,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": p("Remove :number", { number: i + 1 }),
              onClick: () => f(d.filter((y, I) => I !== i), m.current.filter((y, I) => I !== i)),
              children: p("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: U, hidden: !V, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ne,
          {
            fields: e.fields ?? [],
            values: T,
            errors: o,
            pathPrefix: S,
            scope: s,
            onChange: (y) => f(d.map((I, ze) => ze === i ? y : I), m.current)
          }
        ) })
      ] }, C);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      g,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: x !== null && d.length >= x,
        onClick: () => {
          const T = u.current++;
          k((i) => new Set(i).add(T)), f([...d, b()], [...m.current, T]);
        },
        children: N ? p(E(N) === "an" ? p("Add an :item") : p("Add a :item"), { item: N }) : p("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function Yr({ field: e, value: t, onChange: r, path: c, errors: o }) {
  const { LanguageTabs: a } = G, s = t ?? {}, g = e.fields ?? [], d = String(e.config?.main ?? g[0]?.handle ?? ""), m = (f) => Object.keys(o).some((b) => b === `${c}.${f}` || b.startsWith(`${c}.${f}.`)), [u, $] = se(() => g.find((f) => m(f.handle))?.handle ?? d), k = (f) => s[f] === null || s[f] === void 0 || s[f] === "";
  return /* @__PURE__ */ n(
    a,
    {
      value: u,
      onValueChange: $,
      label: e.label,
      languages: g.map((f) => ({
        code: f.handle,
        name: f.label,
        main: f.handle === d,
        missing: f.handle !== d && k(f.handle),
        status: m(f.handle) ? { tone: "warning", label: p("Has an error") } : void 0
      })),
      children: (f) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ne,
          {
            fields: g.filter((b) => b.handle === f),
            values: s,
            errors: o,
            pathPrefix: c,
            section: g.find((b) => b.handle === f)?.label ?? null,
            onChange: (b) => r(b)
          }
        )
      )
    }
  );
}
function ec({ form: e, id: t, storageKey: r, footer: c, onProcessing: o }) {
  const { Button: a, Card: s, CardContent: g, CollapsibleCard: d, CollapsibleCardGroup: m, useUnsavedChanges: u } = j, $ = j.cardSummary, { data: k, setData: f, errors: b, processing: N, isDirty: E, ...x } = Q.useForm({ values: e.values }), M = _.useRef(!1), T = () => {
    M.current || (M.current = !0, x[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      M.current = !1;
    } }));
  };
  _.useEffect(() => o?.(N), [N, o]), u(E, T);
  const i = e.fields, C = e.sections?.length ? e.sections : [{ title: null, description: null, fields: i.map((v) => v.handle) }], S = Object.keys(b), A = (v, F = null) => /* @__PURE__ */ n(
    ne,
    {
      fields: i.filter((D) => v.includes(D.handle)),
      values: k.values,
      errors: b,
      pathPrefix: "values",
      section: F,
      onChange: (D) => f("values", D)
    }
  );
  return /* @__PURE__ */ h("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (v) => {
    v.preventDefault(), T();
  }, children: [
    b.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: b.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: C.map((v, F) => v.title === null ? /* @__PURE__ */ n(s, { children: /* @__PURE__ */ n(g, { children: A(v.fields) }) }, `untitled-${F}`) : /* @__PURE__ */ n(
      d,
      {
        title: v.title,
        description: v.description ?? void 0,
        summary: $(le(i.filter((D) => v.fields.includes(D.handle)), k.values)) || void 0,
        storageKey: r ? `${r}:${v.title}` : void 0,
        hasErrors: v.fields.some((D) => S.some((H) => H === `values.${D}` || H.startsWith(`values.${D}.`))),
        children: A(v.fields, v.title)
      },
      v.title
    )) }),
    (t === void 0 || c) && /* @__PURE__ */ h("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(a, { type: "submit", disabled: N, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Oe({ items: e, current: t, label: r = p("Sections") }) {
  const { Link: c } = Q;
  return /* @__PURE__ */ n("nav", { "aria-label": r, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((o) => /* @__PURE__ */ n(
    c,
    {
      href: Z(o.href),
      "aria-current": o.key === t ? "page" : void 0,
      className: z(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        o.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: o.label
    },
    o.key
  )) });
}
function tc({ sections: e, current: t, title: r, description: c, primary: o, parent: a, children: s }) {
  me();
  const g = a ? { label: a.label, href: Z(a.href) } : void 0;
  return br([{ label: p("Shop") }, { label: p("Store settings"), href: Z("commerce/settings") }, ...g ? [g] : [], { label: r }]), /* @__PURE__ */ h("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Oe, { items: e, current: t, label: p("Store settings") }),
    /* @__PURE__ */ h("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Re, { title: r, description: c, primary: o, back: g }),
      s
    ] })
  ] });
}
const be = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function nc({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: z("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", be[e] ?? be.neutral), children: t });
}
function rc() {
  Object.assign(Y.components, { Chart: Wr, EmptyState: qr, KpiCard: Kr, MoneyInput: Pe, PageHeader: Re, SchemaFormView: ec, SectionNav: Oe, SettingsLayout: tc, StatusBadge: nc });
}
Ue();
rc();
Ur();
xr();
export {
  it as $,
  ac as A,
  lc as B,
  Wr as C,
  ic as D,
  qr as E,
  Sr as F,
  mc as G,
  dc as H,
  uc as I,
  Ke as J,
  wc as K,
  pc as L,
  Pe as M,
  gc as N,
  gr as O,
  Re as P,
  vc as Q,
  _ as R,
  nc as S,
  Fe as T,
  Se as U,
  xc as V,
  sc as W,
  _r as X,
  bc as Y,
  yc as Z,
  lt as _,
  Z as a,
  $r as a0,
  st as a1,
  bt as a2,
  ot as a3,
  ct as a4,
  Pt as a5,
  Tt as a6,
  ce as a7,
  ft as a8,
  xt as a9,
  wt as aa,
  kt as ab,
  dt as ac,
  We as ad,
  qe as ae,
  Ge as af,
  n as b,
  j as c,
  me as d,
  Y as e,
  Cc as f,
  Kr as g,
  te as h,
  Q as i,
  h as j,
  cc as k,
  hc as l,
  ae as m,
  Sc as n,
  ec as o,
  we as p,
  fc as q,
  ne as r,
  pe as s,
  p as t,
  br as u,
  oc as v,
  Ae as w,
  z as x,
  tc as y,
  se as z
};
