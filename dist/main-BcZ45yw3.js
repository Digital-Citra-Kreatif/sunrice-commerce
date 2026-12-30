const ve = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let Q = ve;
function Be(e) {
  Q = { ...ve, ...e ?? {} };
}
function We() {
  return Q;
}
function te(e, t = Q) {
  const c = e < 0, r = Math.abs(Math.round(e)), o = 10 ** t.decimals, i = Math.floor(r / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(r % o).padStart(t.decimals, "0") : "", p = i + s, m = t.space ? " " : "", d = t.position === "left" ? `${t.symbol}${m}${p}` : `${p}${m}${t.symbol}`;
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
}, Symbol.toStringTag, { value: "Module" })), ue = 3, Ne = () => window.Sunrice, M = Ft, O = we, X = {
  router: Ot,
  Link: jt,
  Head: Rt,
  usePage: Ht,
  useForm: zt
}, gr = O.toast, Cc = Se;
function f(e, t) {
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
  "Commerce/Confirmations/Index": () => import("./Index-0j-bujDz.js"),
  "Commerce/Customers/Show": () => import("./Show-CzweN0Jh.js"),
  "Commerce/Dashboard": () => import("./Dashboard-BMAUNKlb.js"),
  "Commerce/Inventory/Index": () => import("./Index-C87zx2Jj.js"),
  "Commerce/Loyalty/Section": () => import("./Section-D2joMogc.js"),
  "Commerce/Loyalty/Show": () => import("./Show-BUsKCiC2.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-DAS0V2WF.js"),
  "Commerce/Marketing/Report": () => import("./Report-BAWnX_VJ.js"),
  "Commerce/Orders/Editor": () => import("./Editor-CL45tXQP.js"),
  "Commerce/Orders/Show": () => import("./Show-w-0qi96L.js"),
  "Commerce/Products/Index": () => import("./Index-1w2udjJJ.js"),
  "Commerce/Products/Import": () => import("./Import-CwlNh5n8.js"),
  "Commerce/Reports/Show": () => import("./Show-Df4HOxB3.js"),
  "Commerce/Settings/Section": () => import("./Section-oM3bOKnC.js"),
  "Commerce/Settings/Emails": () => import("./Emails-B_krg2si.js"),
  "Commerce/Settings/Features": () => import("./Features-8cfAPyxZ.js"),
  "Commerce/Settings/Payments": () => import("./Payments-DYrDuOyM.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-BRbBxBLa.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-B3yhR8FA.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-CkE53AmW.js")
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
    const s = t?.[i.field], p = s != null && s !== "" && s !== !1 && !(Array.isArray(s) && s.length === 0), m = (Array.isArray(s) ? s : [s]).map(pe).includes(pe(i.value));
    return i.operator === "equals" ? m : i.operator === "not_equals" ? !m : i.operator === "filled" ? p : !p;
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
      const h = s && typeof s == "object" ? s.label : null;
      return typeof h == "string" && h !== "" ? [h] : [];
    }
    const p = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", m = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "", d = i.type === "commerce_money" && typeof s == "number" ? r(s) : s;
    if (i.type === "commerce_money" || (p || m) && s !== null && s !== void 0 && s !== "")
      return [d == null || d === "" ? d : `${p}${String(d)}${m}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const h = le(i), N = (w) => h.find((b) => b.value === String(w))?.label ?? w;
      return [Array.isArray(s) ? s.map(N).join(", ") : s == null ? s : N(s)];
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
] }), xr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), vr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), Cr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), Sr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), wr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), Nr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Ec = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), kr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) }), Tr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }), $r = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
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
  const { Button: s, Popover: p, PopoverAnchor: m, PopoverContent: d, PopoverTrigger: h, Command: N, CommandEmpty: w, CommandInput: b, CommandItem: g, CommandList: x } = O, E = e.config ?? {}, y = le(e), L = E.creatable !== !1, k = E.uppercase === !0, a = Pc(t), [v, $] = M.useState(!1), [_, T] = M.useState(""), j = (C) => y.find((D) => D.value === C), A = (C) => j(C)?.label ?? C, P = (C) => y.filter((D) => D.label.toLowerCase() === A(C).toLowerCase()).length > 1, F = Lc(_, k), R = F === "" || y.some((C) => C.value.toLowerCase() === F.toLowerCase() || C.label.toLowerCase() === F.toLowerCase()), U = (C) => c(a.includes(C) ? a.filter((D) => D !== C) : [...a, C]), W = () => {
    F !== "" && !a.includes(F) && c([...a, F]), T("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: v, onOpenChange: (C) => {
      $(C), C || T("");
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
              "aria-label": f("Remove :name", { name: A(C) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => U(C),
              children: /* @__PURE__ */ n(Ec, { className: "cm:size-3" })
            }
          )
        ] }, C)),
        /* @__PURE__ */ n(h, { asChild: !0, children: /* @__PURE__ */ u(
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
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: a.length === 0 ? String(E.placeholder ?? f("Choose…")) : f("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(N, { children: [
        /* @__PURE__ */ n(b, { placeholder: typeof E.input_placeholder == "string" ? E.input_placeholder : f(L ? "Search or add…" : "Search…"), value: _, onValueChange: T }),
        /* @__PURE__ */ u(x, { children: [
          /* @__PURE__ */ n(w, { children: L && y.length === 0 ? f("Type to add.") : f(L && F !== "" ? "Not in the list." : "Nothing found.") }),
          L && !R && !a.includes(F) && /* @__PURE__ */ n(g, { value: `__add ${F}`, keywords: [_], onSelect: W, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: f("Add “:value”", { value: F }) }) }),
          [...y, ...a.filter((C) => !y.some((D) => D.value === C)).map((C) => ({ value: C, label: C }))].map((C) => /* @__PURE__ */ u(g, { value: `${C.label} ${C.hint ?? ""} ${C.value}`, onSelect: () => {
            U(C.value), T("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", a.includes(C.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: C.label }),
            C.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: C.hint })
          ] }, C.value))
        ] })
      ] }) })
    ] }),
    a.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => c([]), children: f("Clear all") }) })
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
  const { Input: r, Label: o } = O, { timezone: i, timezone_label: s } = de(), p = s ? ` (${s})` : "", m = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(o, { htmlFor: `${c}-start`, children: [
          f("Starts"),
          p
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
          f("Ends"),
          p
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
    i && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: f("Store time: :zone, as the shop shows it.", { zone: s && s !== i ? `${s} (${i.replace(/_/g, " ")})` : i.replace(/_/g, " ") }) })
  ] });
}
function Dc({ field: e, id: t, value: c, errors: r, onChange: o }) {
  const { Button: i, MediaPickerInput: s, SortableList: p, SortableHandle: m } = O, d = Array.isArray(c) ? c : [], [h, N] = M.useState({}), [w, b] = M.useState(!1), g = d.filter((y) => !h[y]).join(","), x = typeof e.config?.max == "number" ? e.config.max : null;
  M.useEffect(() => {
    if (!g) return;
    const y = new AbortController(), L = new URLSearchParams();
    return g.split(",").forEach((k) => L.append("ids[]", k)), ne(`${Z("media/picker")}?${L}`, { signal: y.signal }).then(({ items: k }) => {
      y.signal.aborted || (N((a) => ({ ...a, ...Object.fromEntries(k.map((v) => [v.id, v])) })), b(!1));
    }).catch(() => {
      y.signal.aborted || b(!0);
    }), () => y.abort();
  }, [g]);
  const E = (y) => h[y]?.title || h[y]?.filename || f("Image #:id", { id: y });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    d.length > 0 && /* @__PURE__ */ n(p, { items: d, getId: String, getLabel: E, onReorder: o, className: "cm:grid cm:gap-2", children: (y, { handle: L }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(m, { ...L, label: f("Move :name", { name: E(y) }) }),
      h[y]?.thumbnail && /* @__PURE__ */ n("img", { src: h[y].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: E(y) }),
      d[0] === y && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: f("Cover") }),
      /* @__PURE__ */ n(
        i,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": f("Remove :name", { name: E(y) }),
          onClick: () => o(d.filter((k) => k !== y)),
          children: f("Remove")
        }
      )
    ] }) }),
    (x === null || d.length < x) && /* @__PURE__ */ n(
      s,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: x === null ? null : x - d.length,
        types: ["image"],
        invalid: !!r?.[""],
        onChange: (y) => o(Array.from(/* @__PURE__ */ new Set([...d, ...y ?? []])))
      }
    ),
    w && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: f("Image previews could not be loaded.") })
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
  describedBy: p
}) {
  const { Input: m } = O, d = (y) => y == null ? "" : te(y).replace(/^[^\d-]+|[^\d]+$/g, ""), [h, N] = M.useState(d(e)), [w, b] = M.useState(!1);
  M.useEffect(() => {
    w || N(d(e));
  }, [e, w]);
  const g = We(), x = { [g.position === "left" ? "paddingLeft" : "paddingRight"]: `calc(${g.symbol.length}ch + 1.25rem)` }, E = /* @__PURE__ */ n(
    m,
    {
      id: c,
      inputMode: "decimal",
      value: h,
      placeholder: r,
      "aria-invalid": i || void 0,
      "aria-describedby": p,
      className: s ? "cm:tabular-nums" : void 0,
      style: s ? x : void 0,
      onFocus: () => b(!0),
      onChange: (y) => {
        N(y.target.value);
        const L = y.target.value.trim() === "" ? o ? null : 0 : Ce(y.target.value);
        (L !== null || y.target.value.trim() === "") && t(L);
      },
      onBlur: () => {
        b(!1), N(d(e));
      }
    }
  );
  return s ? /* @__PURE__ */ u("div", { className: "cm:relative", children: [
    /* @__PURE__ */ n("span", { "aria-hidden": "true", className: `cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${g.position === "left" ? "cm:left-3" : "cm:right-3"}`, children: g.symbol }),
    E
  ] }) : E;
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
  const { Button: i, Input: s } = O, p = (e.config ?? {}).map ?? {}, [m, d] = M.useState(!1), [h, N] = M.useState(!1), [w, b] = M.useState(!1), g = M.useRef(null), x = M.useRef(null), E = Rc(t);
  return M.useEffect(() => {
    if (!m || !g.current || !p.script) return;
    let y = !1;
    return N(!1), b(!1), Oc(p.script).then((L) => L.create(g.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: E ?? [-2.5, 118],
      zoom: E ? 17 : 5,
      markerLabel: f("Store pin")
    })).then((L) => {
      if (y) {
        L.destroy();
        return;
      }
      x.current = L, b(!0);
    }).catch(() => {
      y || N(!0);
    }), () => {
      y = !0, x.current?.destroy(), x.current = null;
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
          onChange: (y) => c(y.target.value === "" ? null : y.target.value)
        }
      ),
      p.script && /* @__PURE__ */ n(i, { type: "button", variant: "outline", size: "sm", "aria-expanded": m, onClick: () => d(!m), children: f(m ? "Close map" : "Pick on map") }),
      E && /* @__PURE__ */ n("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${E.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: f("Open in Google Maps") })
    ] }),
    m && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: f(h ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ n("div", { ref: g, role: "region", "aria-label": f("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ n(i, { type: "button", size: "sm", disabled: !w, onClick: () => {
          x.current && c(jc(x.current.point())), d(!1);
        }, children: f("Use this pin") }),
        /* @__PURE__ */ n(i, { type: "button", variant: "ghost", size: "sm", onClick: () => d(!1), children: f("Cancel") })
      ] })
    ] })
  ] });
}
const fe = [
  { key: "province_code", label: f("Province") },
  { key: "city_code", label: f("City / regency") },
  { key: "district_code", label: f("District") },
  { key: "village_code", label: f("Village") }
], zc = { province: 1, city: 2, district: 3, village: 4 }, Y = /* @__PURE__ */ new Map();
function Hc(e, t) {
  const c = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return Y.has(c) || Y.set(c, ne(c).then((r) => r.data).catch(() => (Y.delete(c), []))), Y.get(c);
}
function Re({ field: e, value: t, onChange: c, id: r }) {
  const { Label: o, Select: i, SelectTrigger: s, SelectValue: p, SelectContent: m, SelectItem: d } = O, h = e.config ?? {}, N = String(h.api ?? ""), w = zc[h.depth ?? "district"] ?? 3, b = h.country_options ?? [], g = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, x = fe.slice(0, w), [E, y] = M.useState({}), L = [null, g.province_code, g.city_code, g.district_code];
  M.useEffect(() => {
    g.country !== "ID" || !N || x.forEach((a, v) => {
      const $ = L[v];
      v > 0 && !$ || Hc(N, $).then((_) => y((T) => ({ ...T, [a.key]: _ })));
    });
  }, [N, g.country, g.province_code, g.city_code, g.district_code]);
  const k = (a, v) => {
    const $ = { ...g };
    $[x[a].key] = v || null, fe.slice(a + 1).forEach((T) => {
      $[T.key] = null;
    });
    const _ = x.slice(0, a + 1).map((T) => (E[T.key] ?? []).find((j) => j.code === $[T.key])?.name).filter((T) => !!T);
    $.label = _.length > 0 ? _.reverse().join(", ") : null, c($);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    b.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-country`, children: f("Country") }),
      /* @__PURE__ */ u(
        i,
        {
          value: g.country,
          onValueChange: (a) => c({ country: a, province_code: null, city_code: null, district_code: null, village_code: null, label: a === "ID" ? null : b.find((v) => v.value === a)?.label ?? a }),
          children: [
            /* @__PURE__ */ n(s, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(p, {}) }),
            /* @__PURE__ */ n(m, { children: b.map((a) => /* @__PURE__ */ n(d, { value: a.value, children: a.label }, a.value)) })
          ]
        }
      )
    ] }),
    g.country === "ID" && x.map((a, v) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-${a.key}`, children: a.label }),
      /* @__PURE__ */ u(
        i,
        {
          value: g[a.key] ?? q,
          disabled: v > 0 && !L[v],
          onValueChange: ($) => k(v, $ === q ? "" : $),
          children: [
            /* @__PURE__ */ n(s, { id: `${r}-${a.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(p, { placeholder: f("Choose…") }) }),
            /* @__PURE__ */ u(m, { children: [
              /* @__PURE__ */ n(d, { value: q, children: f("Choose…") }),
              (E[a.key] ?? []).map(($) => /* @__PURE__ */ n(d, { value: $.code, children: $.name }, $.code))
            ] })
          ]
        }
      )
    ] }, a.key))
  ] });
}
function je({ field: e, value: t, onChange: c, id: r }) {
  const { Input: o, Badge: i } = O, s = e.config ?? {}, p = s.single === !0, m = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", d = Array.isArray(t) ? t : [], [h, N] = M.useState(""), [w, b] = M.useState([]), [g, x] = M.useState(!1), [E, y] = M.useState(null);
  M.useEffect(() => {
    if (!g) return;
    const a = new URLSearchParams({ q: h });
    (s.types ?? []).forEach(($) => a.append("types[]", $)), (s.taxonomies ?? []).forEach(($) => a.append("taxonomies[]", $));
    const v = setTimeout(() => ne(`${s.api}?${a}`).then(($) => {
      b($.data), y(h);
    }).catch(() => {
      b([]), y(h);
    }), 200);
    return () => clearTimeout(v);
  }, [h, g]);
  const L = (a) => d.some((v) => v.type === a.type && v.id === a.id), k = { product: f("Product"), variant: f("Variant"), term: f("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((a) => /* @__PURE__ */ u(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        k[a.type],
        ":"
      ] }),
      " ",
      a.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": f("Remove :name", { name: a.label }), onClick: () => c(d.filter((v) => !(v.type === a.type && v.id === a.id))), children: "×" })
    ] }, `${a.type}:${a.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: r,
          value: h,
          placeholder: m ? f("Search products…") : s.types && s.types.every((a) => a !== "term") ? f("Search products, variants or SKUs…") : f("Search products, SKUs, categories, brands…"),
          onFocus: () => x(!0),
          onClick: () => x(!0),
          onKeyDown: (a) => {
            a.key === "Escape" && g && (a.preventDefault(), x(!1));
          },
          onBlur: () => setTimeout(() => x(!1), 150),
          onChange: (a) => {
            N(a.target.value), x(!0);
          }
        }
      ),
      g && w.length === 0 && h.trim() !== "" && E === h && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: f("No matches for “:query”.", { query: h.trim() }) }),
      g && w.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: w.map((a) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: L(a),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (v) => v.preventDefault(),
          onClick: () => {
            const v = { type: a.type, id: a.id, label: a.label };
            c(p ? [v] : [...d, v]), N(""), x(!1);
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
const Vc = M.lazy(() => import("./ProductEditor-BVKUXAwP.js")), Uc = (e) => M.createElement(M.Suspense, { fallback: null }, M.createElement(Vc, e)), Bc = {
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
const Oe = M.createContext(null);
function Qc({ page: e, initial: t, children: c }) {
  const [r, o] = M.useState(() => Zc(t)), i = M.useRef(r), s = Z(`preferences/${qc(e)}`), p = M.useMemo(() => ({
    isOpen: (m) => !r.includes(m),
    toggle: (m) => {
      const d = Kc(i.current, m, !i.current.includes(m));
      i.current = d, o(d), ne(s, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: Gc(d) }) }).catch(() => {
      });
    }
  }), [r, s]);
  return /* @__PURE__ */ n(Oe.Provider, { value: p, children: c });
}
function Xc(e) {
  return e.split(" · ").flatMap((t, c) => c === 0 ? [t] : [/* @__PURE__ */ n("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, c), t]);
}
function Jc({ id: e, title: t, summary: c, actions: r, collapsible: o = !1, className: i, contentClassName: s, children: p }) {
  const { Card: m, CardHeader: d, CardTitle: h, CardContent: N } = O, w = M.useContext(Oe), [b, g] = M.useState(!0), x = !o || (w ? w.isOpen(e) : b), E = () => w ? w.toggle(e) : g((L) => !L), y = `card-${e}`;
  return /* @__PURE__ */ u(m, { className: i, style: { rowGap: 0 }, "data-card": e, "data-state": x ? "open" : "closed", children: [
    /* @__PURE__ */ u(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ n(h, { className: "cm:min-w-0 cm:flex-1", children: o ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": x,
          "aria-controls": y,
          onClick: E,
          title: f(x ? "Collapse" : "Expand"),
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
                className: `cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform cm:duration-200 cm:ease-out cm:group-hover:text-foreground cm:motion-reduce:transition-none ${x ? "" : "cm:-rotate-90"}`,
                children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" })
              }
            ),
            /* @__PURE__ */ n("span", { className: "cm:shrink-0", children: t }),
            !x && c ? /* @__PURE__ */ u(Te, { children: [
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
        id: y,
        "data-state": x ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: x ? "1fr" : "0fr", opacity: x ? 1 : 0 },
        children: /* @__PURE__ */ n("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !x, "aria-hidden": !x || void 0, children: /* @__PURE__ */ n(N, { className: `cm:pt-5 ${s ?? ""}`, children: p }) })
      }
    )
  ] });
}
const Yc = M.lazy(() => import("./ChartImpl-1BVfSBPE.js"));
function er(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(M.Suspense, { fallback: t, children: /* @__PURE__ */ n(Yc, { ...e }) });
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
  const { Card: r, CardContent: o } = O, { Link: i } = X, s = e.change ?? null, p = /* @__PURE__ */ u(o, { className: H("cm:grid cm:gap-1", c ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:@container cm:min-w-0", children: /* @__PURE__ */ n("span", { className: H("cm:block cm:font-semibold cm:tabular-nums cm:break-words", c ? "cm:text-lg cm:sm:text-2xl" : "cm:text-2xl"), style: c ? void 0 : { fontSize: nr(e.value) }, children: e.value }) }),
    s !== null && /* @__PURE__ */ u(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", s > 0 ? "cm:text-emerald-600" : s < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: f("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: s > 0 ? "▲" : s < 0 ? "▼" : "•" }),
          " ",
          Math.abs(s).toLocaleString(ke(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ u("span", { className: "cm:sr-only", children: [
            " ",
            s > 0 ? f("up from the previous period") : s < 0 ? f("down from the previous period") : f("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(r, { className: H(c && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ n(i, { href: Z(e.href), className: "cm:block", children: p }) : p });
}
function ze({ title: e, description: t, actions: c, primary: r, menu: o, back: i, children: s }) {
  const { Head: p } = X, { PageHeader: m } = O;
  return /* @__PURE__ */ u(Te, { children: [
    /* @__PURE__ */ n(p, { title: e }),
    /* @__PURE__ */ n(m, { title: e, description: t, actions: c, primary: r, menu: o?.length ? o : void 0, back: i, children: s })
  ] });
}
function rr(e, t, c, r) {
  const o = e.slice(0, c), i = e.slice(r), s = o !== "" && !/\s$/.test(o) ? " " : "", p = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", m = `${s}${t}${p}`;
  return { text: o + m + i, caret: o.length + m.length };
}
function sr({ id: e, value: t, onChange: c, tokens: r, multiline: o, invalid: i, describedBy: s, maxLength: p }) {
  const { Input: m, Textarea: d } = O, h = M.useRef(null), N = (b) => {
    const g = h.current, x = g?.selectionStart ?? t.length, E = g?.selectionEnd ?? t.length, y = rr(t, b, x, E);
    c(y.text), requestAnimationFrame(() => {
      g?.focus(), g?.setSelectionRange(y.caret, y.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      o ? d : m,
      {
        ref: h,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: p,
        "aria-invalid": i,
        "aria-describedby": s,
        onChange: (b) => c(b.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": f("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: f("Insert:") }),
      r.map((b) => {
        const g = t.includes(b.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: b.value,
            "aria-pressed": g,
            onMouseDown: (x) => x.preventDefault(),
            onClick: () => N(b.value),
            className: H(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              g ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              g && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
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
  const p = e, m = r, d = { ...s, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: p.filter((h) => $e(h, d)).map((h) => /* @__PURE__ */ n("div", { className: H(
    "cm:min-w-0",
    be[h.width ?? 100] ?? be[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    h.type === "toggle" && (h.width ?? 100) < 100 && !h.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    ar,
    {
      field: h,
      value: t?.[h.handle],
      path: `${o}.${h.handle}`,
      errors: m,
      hideLabel: !!i && h.label === i,
      scope: d,
      onChange: (N) => c({ ...t, [h.handle]: N })
    }
  ) }, h.handle)) });
}
function ar({ field: e, value: t, onChange: c, path: r, errors: o, hideLabel: i = !1, scope: s = {} }) {
  const { Label: p } = K, m = r.replace(/[^A-Za-z0-9_-]+/g, "-"), d = o[r], h = e.instructions ? `${m}-help` : void 0, N = [h, d ? `${m}-error` : void 0].filter(Boolean).join(" ") || void 0, w = e.label ?? e.handle, b = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": i ? void 0 : `${m}-label`, "aria-label": i ? w : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
      !i && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ n("h3", { id: `${m}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: w }),
          /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ n(ye, { field: e, value: t, onChange: c, id: m, path: r, errors: o, describedBy: N, label: w, scope: s }),
      i && h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (b) {
    const { Switch: x } = K;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ n(x, { id: m, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": N, "aria-invalid": d !== void 0, onCheckedChange: (E) => c(E) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ n(p, { htmlFor: m, id: `${m}-label`, className: "cm:leading-5", children: w }),
        h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const g = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !b && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || g ? void 0 : m, id: `${m}-label`, className: i ? "cm:sr-only" : void 0, children: [
      w,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(ye, { field: e, value: t, onChange: c, id: m, path: r, errors: o, describedBy: N, label: w, scope: s }),
    h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function ye({ field: e, value: t, onChange: c, id: r, path: o, errors: i, describedBy: s, label: p, scope: m = {} }) {
  const { Input: d, Textarea: h, Switch: N, MediaPickerInput: w, RichTextEditor: b, Checkbox: g, Select: x, SelectTrigger: E, SelectValue: y, SelectContent: L, SelectItem: k } = K, a = i[o] !== void 0, v = e.config ?? {}, $ = or[e.type];
  if ($)
    return /* @__PURE__ */ n($, { field: e, value: t, onChange: c, errors: kc(i, o), id: r, describedBy: s });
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
        h,
        {
          id: r,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": s,
          onChange: (_) => c(_.target.value)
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
          onChange: (_) => c(Tc(_.target.value))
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
          onChange: (_) => c(_.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ n(N, { id: r, checked: t === !0, "aria-describedby": s, onCheckedChange: (_) => c(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = le(e), T = e.type !== "select";
      if (v.multiple === !0) {
        const P = (Array.isArray(t) ? t : []).map(String), F = (R, U) => {
          const W = U ? [...P, R] : P.filter((C) => C !== R);
          c(T ? W.map(Number) : W);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((R) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(g, { checked: P.includes(R.value), onCheckedChange: (U) => F(R.value, U === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const j = Array.isArray(t) ? t[0] : t;
      if (v.display === "radio")
        return /* @__PURE__ */ n("div", { role: "radiogroup", "aria-labelledby": `${r}-label`, "aria-describedby": s, "aria-invalid": a, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: _.map((P) => /* @__PURE__ */ u("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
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
      const A = $c(j, _);
      return /* @__PURE__ */ u(x, { value: A, onValueChange: (P) => c(he(P, T)), children: [
        /* @__PURE__ */ n(E, { id: r, className: "cm:w-full", "aria-invalid": a, "aria-describedby": s, children: /* @__PURE__ */ n(y, { placeholder: "—" }) }),
        /* @__PURE__ */ u(L, { children: [
          (!e.required || A === q) && /* @__PURE__ */ n(k, { value: q, children: "—" }),
          _.map((P) => /* @__PURE__ */ u(k, { value: oe(P.value), children: [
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
          onChange: (_) => c(_)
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
          onChange: (_) => c(_ ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ n(lr, { field: e, value: t, onChange: c, path: o, errors: i }) : /* @__PURE__ */ n(ce, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: o, scope: m, onChange: (_) => c(_) });
    case "repeater":
      return /* @__PURE__ */ n(ir, { field: e, value: t, onChange: c, path: o, errors: i, label: p, scope: m });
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
          onChange: (_) => c(_.target.value)
        }
      );
  }
}
const He = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !He(t)));
function ir({ field: e, value: t, onChange: c, path: r, errors: o, label: i, scope: s = {} }) {
  const { Button: p } = K, m = Array.isArray(t) ? t : [], d = se([]), h = se(0);
  for (; d.current.length < m.length; ) d.current.push(h.current++);
  d.current.length = m.length;
  const [N, w] = ie(() => /* @__PURE__ */ new Set()), b = (k, a) => {
    d.current = a, c(k);
  }, g = () => Object.fromEntries((e.fields ?? []).map((k) => [k.handle, k.config?.default !== void 0 ? k.config.default : k.type === "toggle" ? !1 : null])), x = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, E = (k) => /^[aeiou]/i.test(k) ? "an" : "a", y = typeof e.config?.max == "number" ? e.config.max : null, L = (k, a) => k.map((v, $) => $ === a - 1 ? k[a] : $ === a ? k[a - 1] : v);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    m.map((k, a) => {
      const v = d.current[a], $ = `${r}.${a}`, _ = Object.keys(o).some((C) => C === $ || C.startsWith(`${$}.`)), T = e.config?.summary_targets, j = typeof T == "string" ? k[T] : null, A = Array.isArray(j) ? j.flatMap((C) => typeof C?.label == "string" && C.label ? [C.label] : []) : [], F = (A.length > 1 ? `${A[0]} +${A.length - 1}` : A[0]) ?? K.cardSummary(me(e.fields ?? [], k, s, te)), R = _ || N.has(v) || F === "", U = () => w((C) => {
        const D = new Set(C);
        return R ? D.delete(v) : D.add(v), D;
      }), W = `${$.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: H("cm:rounded-lg cm:border cm:bg-card", _ && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": R,
              "aria-controls": W,
              onClick: U,
              disabled: _ || F === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !R && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  a + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: F || (He(k) && x ? `${x.charAt(0).toUpperCase()}${x.slice(1)} ${a + 1}` : f("New :item", { item: x ?? i.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            p,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: a === 0,
              "aria-label": f("Move :number up", { number: a + 1 }),
              onClick: () => b(L(m, a), L(d.current, a)),
              children: f("Move up")
            }
          ),
          /* @__PURE__ */ n(
            p,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": f("Remove :number", { number: a + 1 }),
              onClick: () => b(m.filter((C, D) => D !== a), d.current.filter((C, D) => D !== a)),
              children: f("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: W, hidden: !R, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ce,
          {
            fields: e.fields ?? [],
            values: k,
            errors: o,
            pathPrefix: $,
            scope: s,
            onChange: (C) => b(m.map((D, Ue) => Ue === a ? C : D), d.current)
          }
        ) })
      ] }, v);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      p,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: y !== null && m.length >= y,
        onClick: () => {
          const k = h.current++;
          w((a) => new Set(a).add(k)), b([...m, g()], [...d.current, k]);
        },
        children: x ? f(E(x) === "an" ? f("Add an :item") : f("Add a :item"), { item: x }) : f("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function lr({ field: e, value: t, onChange: c, path: r, errors: o }) {
  const { LanguageTabs: i } = K, s = t ?? {}, p = e.fields ?? [], m = String(e.config?.main ?? p[0]?.handle ?? ""), d = (b) => Object.keys(o).some((g) => g === `${r}.${b}` || g.startsWith(`${r}.${b}.`)), [h, N] = ie(() => p.find((b) => d(b.handle))?.handle ?? m), w = (b) => s[b] === null || s[b] === void 0 || s[b] === "";
  return /* @__PURE__ */ n(
    i,
    {
      value: h,
      onValueChange: N,
      label: e.label,
      languages: p.map((b) => ({
        code: b.handle,
        name: b.label,
        main: b.handle === m,
        missing: b.handle !== m && w(b.handle),
        status: d(b.handle) ? { tone: "warning", label: f("Has an error") } : void 0
      })),
      children: (b) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ce,
          {
            fields: p.filter((g) => g.handle === b),
            values: s,
            errors: o,
            pathPrefix: r,
            section: p.find((g) => g.handle === b)?.label ?? null,
            onChange: (g) => c(g)
          }
        )
      )
    }
  );
}
function mr({ form: e, id: t, storageKey: c, footer: r, onProcessing: o }) {
  const { Button: i, Card: s, CardContent: p, CollapsibleCard: m, CollapsibleCardGroup: d, useUnsavedChanges: h } = O, N = O.cardSummary, { data: w, setData: b, errors: g, processing: x, isDirty: E, ...y } = X.useForm({ values: e.values }), L = M.useRef(!1), k = () => {
    L.current || (L.current = !0, y[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      L.current = !1;
    } }));
  };
  M.useEffect(() => o?.(x), [x, o]), h(E, k);
  const a = e.fields, v = e.sections?.length ? e.sections : [{ title: null, description: null, fields: a.map((T) => T.handle) }], $ = Object.keys(g), _ = (T, j = null) => /* @__PURE__ */ n(
    ce,
    {
      fields: a.filter((A) => T.includes(A.handle)),
      values: w.values,
      errors: g,
      pathPrefix: "values",
      section: j,
      onChange: (A) => b("values", A)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (T) => {
    T.preventDefault(), k();
  }, children: [
    g.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: g.section }),
    /* @__PURE__ */ n(d, { className: "cm:gap-6", children: v.map((T, j) => T.title === null ? /* @__PURE__ */ n(s, { children: /* @__PURE__ */ n(p, { children: _(T.fields) }) }, `untitled-${j}`) : /* @__PURE__ */ n(
      m,
      {
        title: T.title,
        description: T.description ?? void 0,
        summary: N(me(a.filter((A) => T.fields.includes(A.handle)), w.values)) || void 0,
        storageKey: c ? `${c}:${T.title}` : void 0,
        hasErrors: T.fields.some((A) => $.some((P) => P === `values.${A}` || P.startsWith(`values.${A}.`))),
        children: _(T.fields, T.title)
      },
      T.title
    )) }),
    (t === void 0 || r) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(i, { type: "submit", disabled: x, children: e.submitLabel }),
      r
    ] })
  ] });
}
function Ve({ items: e, current: t, label: c = f("Sections") }) {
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
  const p = i ? { label: i.label, href: Z(i.href) } : void 0;
  return Cc([{ label: f("Shop") }, { label: f("Store settings"), href: Z("commerce/settings") }, ...p ? [p] : [], { label: c }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Ve, { items: e, current: t, label: f("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(ze, { title: c, description: r, primary: o, back: p }),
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
  dr as B,
  Qc as C,
  _r as D,
  tr as E,
  Te as F,
  $r as G,
  ie as H,
  se as I,
  Nt as J,
  cr as K,
  br as L,
  Ae as M,
  xr as N,
  yr as O,
  ze as P,
  vr as Q,
  M as R,
  ur as S,
  je as T,
  we as U,
  Cr as V,
  Sr as W,
  Ec as X,
  Xe as Y,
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
  kr as o,
  ke as p,
  ne as q,
  mr as r,
  Dr as s,
  f as t,
  Cc as u,
  H as v,
  Tr as w,
  ce as x,
  ge as y,
  Re as z
};
