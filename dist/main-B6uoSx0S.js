const ve = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let ee = ve;
function Be(e) {
  ee = { ...ve, ...e ?? {} };
}
function te(e, t = ee) {
  const c = e < 0, r = Math.abs(Math.round(e)), o = 10 ** t.decimals, i = Math.floor(r / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(r % o).padStart(t.decimals, "0") : "", p = i + s, m = t.space ? " " : "", d = t.position === "left" ? `${t.symbol}${m}${p}` : `${p}${m}${t.symbol}`;
  return c ? `-${d}` : d;
}
const We = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function ur(e, t = ee) {
  const c = Math.abs(e) / 10 ** t.decimals;
  if (c < 1e3)
    return te(e, t);
  const r = We.format(c), o = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${o}${r}` : `${r}${o}${t.symbol}`);
}
function Ce(e, t = ee) {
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
  parseMoney: Ce,
  components: {}
};
function qe() {
  window.SunriceCommerce = Y;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const c = e.shift();
      try {
        c?.(Y);
      } catch (r) {
        console.error("SunriceCommerceQueue call failed", r);
      }
    }
  })(), e.push = ((...c) => (c.forEach((r) => r(Y)), e.length)), window.SunriceCommerceQueue = e;
}
const w = globalThis.Sunrice?.modules?.react;
if (!w)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ze = w.Activity, Ke = w.Children, Ge = w.Component, Qe = w.Fragment, Xe = w.Profiler, Je = w.PureComponent, Ye = w.StrictMode, et = w.Suspense, tt = w.ViewTransition, nt = w.act, ct = w.addTransitionType, rt = w.cache, st = w.cacheSignal, ot = w.captureOwnerStack, at = w.cloneElement, it = w.createContext, lt = w.createElement, mt = w.createRef, dt = w.forwardRef, ut = w.isValidElement, pt = w.lazy, ht = w.memo, gt = w.startTransition, ft = w.unstable_useCacheRefresh, bt = w.use, yt = w.useActionState, xt = w.useCallback, vt = w.useContext, Ct = w.useDebugValue, St = w.useDeferredValue, wt = w.useEffect, Nt = w.useEffectEvent, kt = w.useId, Tt = w.useImperativeHandle, $t = w.useInsertionEffect, _t = w.useLayoutEffect, Et = w.useMemo, Mt = w.useOptimistic, Lt = w.useReducer, se = w.useRef, ie = w.useState, Pt = w.useSyncExternalStore, It = w.useTransition, At = w.version, Dt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: Ze,
  Children: Ke,
  Component: Ge,
  Fragment: Qe,
  Profiler: Xe,
  PureComponent: Je,
  StrictMode: Ye,
  Suspense: et,
  ViewTransition: tt,
  act: nt,
  addTransitionType: ct,
  cache: rt,
  cacheSignal: st,
  captureOwnerStack: ot,
  cloneElement: at,
  createContext: it,
  createElement: lt,
  createRef: mt,
  default: w,
  forwardRef: dt,
  isValidElement: ut,
  lazy: pt,
  memo: ht,
  startTransition: gt,
  unstable_useCacheRefresh: ft,
  use: bt,
  useActionState: yt,
  useCallback: xt,
  useContext: vt,
  useDebugValue: Ct,
  useDeferredValue: St,
  useEffect: wt,
  useEffectEvent: Nt,
  useId: kt,
  useImperativeHandle: Tt,
  useInsertionEffect: $t,
  useLayoutEffect: _t,
  useMemo: Et,
  useOptimistic: Mt,
  useReducer: Lt,
  useRef: se,
  useState: ie,
  useSyncExternalStore: Pt,
  useTransition: It,
  version: At
}, Symbol.toStringTag, { value: "Module" })), I = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!I)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
I.App;
I.Deferred;
I.Form;
const Ft = I.Head;
I.InfiniteScroll;
const Rt = I.Link;
I.WhenMounted;
I.WhenVisible;
I.config;
I.createInertiaApp;
I.http;
I.progress;
I.resetLayoutProps;
const jt = I.router;
I.setLayoutProps;
const Ot = I.useForm;
I.useFormContext;
I.useHttp;
const zt = I.usePage;
I.usePoll;
I.usePrefetch;
I.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ht = l.Badge, Vt = l.Button, Ut = l.Card, Bt = l.CardContent, Wt = l.CardDescription, qt = l.CardFooter, Zt = l.CardHeader, Kt = l.cardSummary, Gt = l.CardTitle, Qt = l.Checkbox, Xt = l.CodeEditor, Jt = l.CollapsibleCard, Yt = l.CollapsibleCardGroup, en = l.Command, tn = l.CommandEmpty, nn = l.CommandGroup, cn = l.CommandInput, rn = l.CommandItem, sn = l.CommandList, on = l.CommandSeparator, an = l.DatePicker, ln = l.DeveloperHelp, mn = l.Dialog, dn = l.DialogContent, un = l.DialogDescription, pn = l.DialogFooter, hn = l.DialogHeader, gn = l.DialogTitle, fn = l.DialogTrigger, bn = l.DropdownMenu, yn = l.DropdownMenuCheckboxItem, xn = l.DropdownMenuContent, vn = l.DropdownMenuItem, Cn = l.DropdownMenuLabel, Sn = l.DropdownMenuSeparator, wn = l.DropdownMenuTrigger, Nn = l.FormSections, kn = l.Input, Tn = l.KeptEditsNotice, $n = l.Label, _n = l.LanguageTabs, En = l.LinkAttributes, Mn = l.LinkSourcePicker, Ln = l.MediaPickerInput, Pn = l.moveItem, In = l.PageHeader, An = l.Popover, Dn = l.PopoverAnchor, Fn = l.PopoverContent, Rn = l.PopoverTrigger, jn = l.registerCommandSource, On = l.RichTextEditor, zn = l.Select, Hn = l.SelectContent, Vn = l.SelectItem, Un = l.SelectTrigger, Bn = l.SelectValue, Wn = l.Separator, qn = l.SettingsLayout, Zn = l.SettingsNav, Kn = l.Skeleton, Gn = l.SortableHandle, Qn = l.SortableList, Xn = l.Switch, Jn = l.Table, Yn = l.TableBody, ec = l.TableCell, tc = l.TableHead, nc = l.TableHeader, cc = l.TableRow, rc = l.Tabs, sc = l.TabsContent, oc = l.TabsList, ac = l.TabsTrigger, ic = l.Textarea, lc = l.Tooltip, mc = l.TooltipContent, dc = l.TooltipTrigger, uc = l.toast, pc = l.TrashBanner, hc = l.TrashHint, gc = l.TrashTitle, Se = l.useBreadcrumbs, fc = l.useEditLock, bc = l.useTablePreferences, yc = l.useUnsavedChanges, xc = l.ViewingNotice, we = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Ht,
  Button: Vt,
  Card: Ut,
  CardContent: Bt,
  CardDescription: Wt,
  CardFooter: qt,
  CardHeader: Zt,
  CardTitle: Gt,
  Checkbox: Qt,
  CodeEditor: Xt,
  CollapsibleCard: Jt,
  CollapsibleCardGroup: Yt,
  Command: en,
  CommandEmpty: tn,
  CommandGroup: nn,
  CommandInput: cn,
  CommandItem: rn,
  CommandList: sn,
  CommandSeparator: on,
  DatePicker: an,
  DeveloperHelp: ln,
  Dialog: mn,
  DialogContent: dn,
  DialogDescription: un,
  DialogFooter: pn,
  DialogHeader: hn,
  DialogTitle: gn,
  DialogTrigger: fn,
  DropdownMenu: bn,
  DropdownMenuCheckboxItem: yn,
  DropdownMenuContent: xn,
  DropdownMenuItem: vn,
  DropdownMenuLabel: Cn,
  DropdownMenuSeparator: Sn,
  DropdownMenuTrigger: wn,
  FormSections: Nn,
  Input: kn,
  KeptEditsNotice: Tn,
  Label: $n,
  LanguageTabs: _n,
  LinkAttributes: En,
  LinkSourcePicker: Mn,
  MediaPickerInput: Ln,
  PageHeader: In,
  Popover: An,
  PopoverAnchor: Dn,
  PopoverContent: Fn,
  PopoverTrigger: Rn,
  RichTextEditor: On,
  Select: zn,
  SelectContent: Hn,
  SelectItem: Vn,
  SelectTrigger: Un,
  SelectValue: Bn,
  Separator: Wn,
  SettingsLayout: qn,
  SettingsNav: Zn,
  Skeleton: Kn,
  SortableHandle: Gn,
  SortableList: Qn,
  Switch: Xn,
  Table: Jn,
  TableBody: Yn,
  TableCell: ec,
  TableHead: tc,
  TableHeader: nc,
  TableRow: cc,
  Tabs: rc,
  TabsContent: sc,
  TabsList: oc,
  TabsTrigger: ac,
  Textarea: ic,
  Tooltip: lc,
  TooltipContent: mc,
  TooltipTrigger: dc,
  TrashBanner: pc,
  TrashHint: hc,
  TrashTitle: gc,
  ViewingNotice: xc,
  cardSummary: Kt,
  moveItem: Pn,
  registerCommandSource: jn,
  toast: uc,
  useBreadcrumbs: Se,
  useEditLock: fc,
  useTablePreferences: bc,
  useUnsavedChanges: yc
}, Symbol.toStringTag, { value: "Module" })), ue = 3, Ne = () => window.Sunrice, E = Dt, O = we, Q = {
  router: jt,
  Link: Rt,
  Head: Ft,
  usePage: zt,
  useForm: Ot
}, pr = O.toast, vc = Se;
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
function Cc(e) {
  const t = Ne();
  if (t.version !== ue)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ue}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [c, r] of Object.entries(e))
    t.registerPageLoader(c, r);
}
const Sc = {
  "Commerce/Confirmations/Index": () => import("./Index-HBYRE-K-.js"),
  "Commerce/Customers/Show": () => import("./Show-CL3wW4MA.js"),
  "Commerce/Dashboard": () => import("./Dashboard-BTm3v3Vw.js"),
  "Commerce/Inventory/Index": () => import("./Index-dVICzuj6.js"),
  "Commerce/Loyalty/Section": () => import("./Section-6Nc-WUOA.js"),
  "Commerce/Loyalty/Show": () => import("./Show-DObCRBal.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-BleQ7LL3.js"),
  "Commerce/Marketing/Report": () => import("./Report-CH_znJRY.js"),
  "Commerce/Orders/Editor": () => import("./Editor-DviTLDiU.js"),
  "Commerce/Orders/Show": () => import("./Show-BPyrP8cI.js"),
  "Commerce/Products/Index": () => import("./Index-BKQq27FM.js"),
  "Commerce/Products/Import": () => import("./Import-D8AH5t1Q.js"),
  "Commerce/Reports/Show": () => import("./Show-DzaDIXgX.js"),
  "Commerce/Settings/Section": () => import("./Section-BX1NyLa0.js"),
  "Commerce/Settings/Emails": () => import("./Emails-Bib5N-C8.js"),
  "Commerce/Settings/Features": () => import("./Features-DU-pjusG.js"),
  "Commerce/Settings/Payments": () => import("./Payments-Fyg_o5Mn.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-vIr7nrxm.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-DJ7YgnPZ.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-3xOHWc9d.js")
};
function wc() {
  Cc(Sc);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Te = X.Fragment, n = X.jsx, u = X.jsxs;
X.jsx;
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
function hr(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function Nc(e, t) {
  const c = {};
  for (const [r, o] of Object.entries(e))
    r === t ? c[""] = o : r.startsWith(`${t}.`) && (c[r.slice(t.length + 1)] = o);
  return c;
}
function kc(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", _e = "__empty", oe = (e) => e === "" ? _e : e;
function Tc(e, t) {
  return e == null || e === "" && !t.some((c) => c.value === "") ? q : oe(String(e));
}
function he(e, t) {
  return e === q ? null : e === _e ? "" : t ? Number(e) : e;
}
const $c = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function me(e, t, c = {}, r = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...c, ...t };
  return e.filter((i) => $e(i, o) && !$c.has(i.type) && !i.config?.secret).flatMap((i) => {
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
      const h = le(i), k = (S) => h.find((f) => f.value === String(S))?.label ?? S;
      return [Array.isArray(s) ? s.map(k).join(", ") : s == null ? s : k(s)];
    }
    return [s];
  });
}
function Ee(e) {
  var t, c, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (c = Ee(e[t])) && (r && (r += " "), r += c);
  } else for (c in e) e[c] && (r && (r += " "), r += c);
  return r;
}
function _c() {
  for (var e, t, c = 0, r = "", o = arguments.length; c < o; c++) (e = arguments[c]) && (t = Ee(e)) && (r && (r += " "), r += t);
  return r;
}
function H(...e) {
  return _c(e);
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
const gr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), fr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), br = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), yr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), xr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), vr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), Cr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), Sr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Ec = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), wr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) }), Nr = (e) => /* @__PURE__ */ n(z, { ...e, children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }), kr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
] }), Tr = (e) => /* @__PURE__ */ u(z, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "12", cy: "5", r: "1" }),
  /* @__PURE__ */ n("circle", { cx: "12", cy: "12", r: "1" }),
  /* @__PURE__ */ n("circle", { cx: "12", cy: "19", r: "1" })
] });
function Mc(e, t) {
  const c = e.trim();
  return t ? c.toUpperCase() : c;
}
function Lc(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((c) => String(c).trim()).filter((c) => c !== "");
}
function Me({ field: e, value: t, onChange: c, errors: r, id: o, describedBy: i }) {
  const { Button: s, Popover: p, PopoverAnchor: m, PopoverContent: d, PopoverTrigger: h, Command: k, CommandEmpty: S, CommandInput: f, CommandItem: b, CommandList: x } = O, M = e.config ?? {}, C = le(e), L = M.creatable !== !1, N = M.uppercase === !0, a = Lc(t), [y, $] = E.useState(!1), [_, T] = E.useState(""), j = (v) => C.find((D) => D.value === v), A = (v) => j(v)?.label ?? v, P = (v) => C.filter((D) => D.label.toLowerCase() === A(v).toLowerCase()).length > 1, F = Mc(_, N), R = F === "" || C.some((v) => v.value.toLowerCase() === F.toLowerCase() || v.label.toLowerCase() === F.toLowerCase()), U = (v) => c(a.includes(v) ? a.filter((D) => D !== v) : [...a, v]), W = () => {
    F !== "" && !a.includes(F) && c([...a, F]), T("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(p, { open: y, onOpenChange: (v) => {
      $(v), v || T("");
    }, children: [
      /* @__PURE__ */ n(m, { asChild: !0, children: /* @__PURE__ */ u("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        r?.[""] && "cm:border-destructive"
      ), children: [
        a.map((v) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          A(v),
          P(v) && j(v)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: j(v)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": g("Remove :name", { name: A(v) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => U(v),
              children: /* @__PURE__ */ n(Ec, { className: "cm:size-3" })
            }
          )
        ] }, v)),
        /* @__PURE__ */ n(h, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": y,
            "aria-invalid": !!r?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: a.length === 0 ? String(M.placeholder ?? g("Choose…")) : g("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ n(f, { placeholder: typeof M.input_placeholder == "string" ? M.input_placeholder : g(L ? "Search or add…" : "Search…"), value: _, onValueChange: T }),
        /* @__PURE__ */ u(x, { children: [
          /* @__PURE__ */ n(S, { children: L && C.length === 0 ? g("Type to add.") : g(L && F !== "" ? "Not in the list." : "Nothing found.") }),
          L && !R && !a.includes(F) && /* @__PURE__ */ n(b, { value: `__add ${F}`, keywords: [_], onSelect: W, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: g("Add “:value”", { value: F }) }) }),
          [...C, ...a.filter((v) => !C.some((D) => D.value === v)).map((v) => ({ value: v, label: v }))].map((v) => /* @__PURE__ */ u(b, { value: `${v.label} ${v.hint ?? ""} ${v.value}`, onSelect: () => {
            U(v.value), T("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", a.includes(v.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: v.label }),
            v.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: v.hint })
          ] }, v.value))
        ] })
      ] }) })
    ] }),
    a.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => c([]), children: g("Clear all") }) })
  ] });
}
const Le = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let G = { weight: "g", dimension: "mm" };
function Pc(e) {
  G = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : G.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : G.dimension
  };
}
const $r = () => G.weight, _r = () => G.dimension;
function Er(e, t) {
  return e === null ? "" : String(Number((e / Le[t]).toFixed(6)));
}
function Mr(e, t) {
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
function Ic(e, t, c) {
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
function Lr(e, t, c) {
  return Pe(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, V.timeZone, V.label);
}
function Pr(e, t, c = { dateStyle: "medium" }) {
  return Pe(e, c, !1, V.timeZone);
}
function Ir() {
  return V.timeZone;
}
function de() {
  const { props: e } = Q.usePage(), t = e.commerce ?? {};
  return Be(t.currency), Pc(t.units), Ic(t.timezone, t.timezone_label, ke()), t;
}
function Ie({ value: e, onChange: t, id: c }) {
  const { Input: r, Label: o } = O, { timezone: i, timezone_label: s } = de(), p = s ? ` (${s})` : "", m = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(o, { htmlFor: `${c}-start`, children: [
          g("Starts"),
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
          g("Ends"),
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
    i && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: g("Store time: :zone, as the shop shows it.", { zone: s && s !== i ? `${s} (${i.replace(/_/g, " ")})` : i.replace(/_/g, " ") }) })
  ] });
}
function Ac({ field: e, id: t, value: c, errors: r, onChange: o }) {
  const { Button: i, MediaPickerInput: s, SortableList: p, SortableHandle: m } = O, d = Array.isArray(c) ? c : [], [h, k] = E.useState({}), [S, f] = E.useState(!1), b = d.filter((C) => !h[C]).join(","), x = typeof e.config?.max == "number" ? e.config.max : null;
  E.useEffect(() => {
    if (!b) return;
    const C = new AbortController(), L = new URLSearchParams();
    return b.split(",").forEach((N) => L.append("ids[]", N)), ne(`${Z("media/picker")}?${L}`, { signal: C.signal }).then(({ items: N }) => {
      C.signal.aborted || (k((a) => ({ ...a, ...Object.fromEntries(N.map((y) => [y.id, y])) })), f(!1));
    }).catch(() => {
      C.signal.aborted || f(!0);
    }), () => C.abort();
  }, [b]);
  const M = (C) => h[C]?.title || h[C]?.filename || g("Image #:id", { id: C });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    d.length > 0 && /* @__PURE__ */ n(p, { items: d, getId: String, getLabel: M, onReorder: o, className: "cm:grid cm:gap-2", children: (C, { handle: L }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(m, { ...L, label: g("Move :name", { name: M(C) }) }),
      h[C]?.thumbnail && /* @__PURE__ */ n("img", { src: h[C].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: M(C) }),
      d[0] === C && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Cover") }),
      /* @__PURE__ */ n(
        i,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": g("Remove :name", { name: M(C) }),
          onClick: () => o(d.filter((N) => N !== C)),
          children: g("Remove")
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
        onChange: (C) => o(Array.from(/* @__PURE__ */ new Set([...d, ...C ?? []])))
      }
    ),
    S && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: g("Image previews could not be loaded.") })
  ] });
}
function Ae({
  value: e,
  onChange: t,
  id: c,
  placeholder: r,
  allowNull: o = !0,
  invalid: i
}) {
  const { Input: s } = O, p = (S) => S == null ? "" : te(S).replace(/^[^\d-]+|[^\d]+$/g, ""), [m, d] = E.useState(p(e)), [h, k] = E.useState(!1);
  return E.useEffect(() => {
    h || d(p(e));
  }, [e, h]), /* @__PURE__ */ n(
    s,
    {
      id: c,
      inputMode: "decimal",
      value: m,
      placeholder: r,
      "aria-invalid": i || void 0,
      onFocus: () => k(!0),
      onChange: (S) => {
        d(S.target.value);
        const f = S.target.value.trim() === "" ? o ? null : 0 : Ce(S.target.value);
        (f !== null || S.target.value.trim() === "") && t(f);
      },
      onBlur: () => {
        k(!1), d(p(e));
      }
    }
  );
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
const Dc = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
function Fc(e) {
  const t = typeof e == "string" ? Dc.exec(e) : null;
  if (!t) return null;
  const c = Number(t[1]), r = Number(t[2]);
  return Math.abs(c) <= 90 && Math.abs(r) <= 180 && !(c === 0 && r === 0) ? [c, r] : null;
}
function Rc(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let re = null;
function jc(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (re ??= new Promise((c, r) => {
    const o = document.createElement("script");
    o.src = e, o.async = !0, o.onload = () => t.CommerceMap ? c(t.CommerceMap) : r(new Error("map")), o.onerror = () => {
      re = null, r(new Error("map"));
    }, document.head.append(o);
  }), re);
}
function Fe({ field: e, value: t, onChange: c, errors: r, id: o }) {
  const { Button: i, Input: s } = O, p = (e.config ?? {}).map ?? {}, [m, d] = E.useState(!1), [h, k] = E.useState(!1), [S, f] = E.useState(!1), b = E.useRef(null), x = E.useRef(null), M = Fc(t);
  return E.useEffect(() => {
    if (!m || !b.current || !p.script) return;
    let C = !1;
    return k(!1), f(!1), jc(p.script).then((L) => L.create(b.current, {
      provider: p.provider,
      leaflet: p.leaflet,
      tiles: p.tiles,
      attribution: p.attribution,
      googleKey: p.google_key,
      centre: M ?? [-2.5, 118],
      zoom: M ? 17 : 5,
      markerLabel: g("Store pin")
    })).then((L) => {
      if (C) {
        L.destroy();
        return;
      }
      x.current = L, f(!0);
    }).catch(() => {
      C || k(!0);
    }), () => {
      C = !0, x.current?.destroy(), x.current = null;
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
          onChange: (C) => c(C.target.value === "" ? null : C.target.value)
        }
      ),
      p.script && /* @__PURE__ */ n(i, { type: "button", variant: "outline", size: "sm", "aria-expanded": m, onClick: () => d(!m), children: g(m ? "Close map" : "Pick on map") }),
      M && /* @__PURE__ */ n("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${M.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: g("Open in Google Maps") })
    ] }),
    m && /* @__PURE__ */ u("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: g(h ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ n("div", { ref: b, role: "region", "aria-label": g("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ u("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ n(i, { type: "button", size: "sm", disabled: !S, onClick: () => {
          x.current && c(Rc(x.current.point())), d(!1);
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
], Oc = { province: 1, city: 2, district: 3, village: 4 }, J = /* @__PURE__ */ new Map();
function zc(e, t) {
  const c = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return J.has(c) || J.set(c, ne(c).then((r) => r.data).catch(() => (J.delete(c), []))), J.get(c);
}
function Re({ field: e, value: t, onChange: c, id: r }) {
  const { Label: o, Select: i, SelectTrigger: s, SelectValue: p, SelectContent: m, SelectItem: d } = O, h = e.config ?? {}, k = String(h.api ?? ""), S = Oc[h.depth ?? "district"] ?? 3, f = h.country_options ?? [], b = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, x = fe.slice(0, S), [M, C] = E.useState({}), L = [null, b.province_code, b.city_code, b.district_code];
  E.useEffect(() => {
    b.country !== "ID" || !k || x.forEach((a, y) => {
      const $ = L[y];
      y > 0 && !$ || zc(k, $).then((_) => C((T) => ({ ...T, [a.key]: _ })));
    });
  }, [k, b.country, b.province_code, b.city_code, b.district_code]);
  const N = (a, y) => {
    const $ = { ...b };
    $[x[a].key] = y || null, fe.slice(a + 1).forEach((T) => {
      $[T.key] = null;
    });
    const _ = x.slice(0, a + 1).map((T) => (M[T.key] ?? []).find((j) => j.code === $[T.key])?.name).filter((T) => !!T);
    $.label = _.length > 0 ? _.reverse().join(", ") : null, c($);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    f.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-country`, children: g("Country") }),
      /* @__PURE__ */ u(
        i,
        {
          value: b.country,
          onValueChange: (a) => c({ country: a, province_code: null, city_code: null, district_code: null, village_code: null, label: a === "ID" ? null : f.find((y) => y.value === a)?.label ?? a }),
          children: [
            /* @__PURE__ */ n(s, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(p, {}) }),
            /* @__PURE__ */ n(m, { children: f.map((a) => /* @__PURE__ */ n(d, { value: a.value, children: a.label }, a.value)) })
          ]
        }
      )
    ] }),
    b.country === "ID" && x.map((a, y) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-${a.key}`, children: a.label }),
      /* @__PURE__ */ u(
        i,
        {
          value: b[a.key] ?? q,
          disabled: y > 0 && !L[y],
          onValueChange: ($) => N(y, $ === q ? "" : $),
          children: [
            /* @__PURE__ */ n(s, { id: `${r}-${a.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(p, { placeholder: g("Choose…") }) }),
            /* @__PURE__ */ u(m, { children: [
              /* @__PURE__ */ n(d, { value: q, children: g("Choose…") }),
              (M[a.key] ?? []).map(($) => /* @__PURE__ */ n(d, { value: $.code, children: $.name }, $.code))
            ] })
          ]
        }
      )
    ] }, a.key))
  ] });
}
function je({ field: e, value: t, onChange: c, id: r }) {
  const { Input: o, Badge: i } = O, s = e.config ?? {}, p = s.single === !0, m = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", d = Array.isArray(t) ? t : [], [h, k] = E.useState(""), [S, f] = E.useState([]), [b, x] = E.useState(!1), [M, C] = E.useState(null);
  E.useEffect(() => {
    if (!b) return;
    const a = new URLSearchParams({ q: h });
    (s.types ?? []).forEach(($) => a.append("types[]", $)), (s.taxonomies ?? []).forEach(($) => a.append("taxonomies[]", $));
    const y = setTimeout(() => ne(`${s.api}?${a}`).then(($) => {
      f($.data), C(h);
    }).catch(() => {
      f([]), C(h);
    }), 200);
    return () => clearTimeout(y);
  }, [h, b]);
  const L = (a) => d.some((y) => y.type === a.type && y.id === a.id), N = { product: g("Product"), variant: g("Variant"), term: g("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((a) => /* @__PURE__ */ u(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        N[a.type],
        ":"
      ] }),
      " ",
      a.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": g("Remove :name", { name: a.label }), onClick: () => c(d.filter((y) => !(y.type === a.type && y.id === a.id))), children: "×" })
    ] }, `${a.type}:${a.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: r,
          value: h,
          placeholder: m ? g("Search products…") : s.types && s.types.every((a) => a !== "term") ? g("Search products, variants or SKUs…") : g("Search products, SKUs, categories, brands…"),
          onFocus: () => x(!0),
          onClick: () => x(!0),
          onKeyDown: (a) => {
            a.key === "Escape" && b && (a.preventDefault(), x(!1));
          },
          onBlur: () => setTimeout(() => x(!1), 150),
          onChange: (a) => {
            k(a.target.value), x(!0);
          }
        }
      ),
      b && S.length === 0 && h.trim() !== "" && M === h && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: g("No matches for “:query”.", { query: h.trim() }) }),
      b && S.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: S.map((a) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: L(a),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (y) => y.preventDefault(),
          onClick: () => {
            const y = { type: a.type, id: a.id, label: a.label };
            c(p ? [y] : [...d, y]), k(""), x(!1);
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
const Hc = E.lazy(() => import("./ProductEditor-UbUbz4yc.js")), Vc = (e) => E.createElement(E.Suspense, { fallback: null }, E.createElement(Hc, e)), Uc = {
  commerce_money: De,
  commerce_datetime_range: Ie,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: je,
  commerce_product: Vc,
  commerce_gallery: Ac,
  commerce_choices: Me
};
function Bc() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Uc).forEach(([t, c]) => e.registerFieldInput(t, c)));
}
function Wc(e) {
  return `commerce.cards.${e}`;
}
function qc(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function Zc(e, t, c) {
  const r = new Set(e);
  return c ? r.add(t) : r.delete(t), [...r].sort().slice(0, 50);
}
function Kc(e) {
  return e.length > 0 ? e : null;
}
const Oe = E.createContext(null);
function Gc({ page: e, initial: t, children: c }) {
  const [r, o] = E.useState(() => qc(t)), i = E.useRef(r), s = Z(`preferences/${Wc(e)}`), p = E.useMemo(() => ({
    isOpen: (m) => !r.includes(m),
    toggle: (m) => {
      const d = Zc(i.current, m, !i.current.includes(m));
      i.current = d, o(d), ne(s, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: Kc(d) }) }).catch(() => {
      });
    }
  }), [r, s]);
  return /* @__PURE__ */ n(Oe.Provider, { value: p, children: c });
}
function Qc(e) {
  return e.split(" · ").flatMap((t, c) => c === 0 ? [t] : [/* @__PURE__ */ n("span", { "aria-hidden": "true", className: "cm:mx-2", children: "·" }, c), t]);
}
function Xc({ id: e, title: t, summary: c, actions: r, collapsible: o = !1, className: i, contentClassName: s, children: p }) {
  const { Card: m, CardHeader: d, CardTitle: h, CardContent: k } = O, S = E.useContext(Oe), [f, b] = E.useState(!0), x = !o || (S ? S.isOpen(e) : f), M = () => S ? S.toggle(e) : b((L) => !L), C = `card-${e}`;
  return /* @__PURE__ */ u(m, { className: i, style: { rowGap: 0 }, "data-card": e, "data-state": x ? "open" : "closed", children: [
    /* @__PURE__ */ u(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ n(h, { className: "cm:min-w-0 cm:flex-1", children: o ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-expanded": x,
          "aria-controls": C,
          onClick: M,
          title: g(x ? "Collapse" : "Expand"),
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
              /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground", children: typeof c == "string" ? Qc(c) : c })
            ] }) : null
          ]
        }
      ) : t }),
      r ? /* @__PURE__ */ n("div", { className: "cm:flex cm:shrink-0 cm:items-center cm:gap-1", children: r }) : null
    ] }),
    /* @__PURE__ */ n(
      "div",
      {
        id: C,
        "data-state": x ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: x ? "1fr" : "0fr", opacity: x ? 1 : 0 },
        children: /* @__PURE__ */ n("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !x, "aria-hidden": !x || void 0, children: /* @__PURE__ */ n(k, { className: `cm:pt-5 ${s ?? ""}`, children: p }) })
      }
    )
  ] });
}
const Jc = E.lazy(() => import("./ChartImpl-DG5OJoMg.js"));
function Yc(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(E.Suspense, { fallback: t, children: /* @__PURE__ */ n(Jc, { ...e }) });
}
function er({ title: e, description: t, action: c }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    c && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: c })
  ] });
}
function Ar({ className: e }) {
  const { Card: t, CardContent: c } = O;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function tr({ kpi: e, className: t, compact: c = !1 }) {
  const { Card: r, CardContent: o } = O, { Link: i } = Q, s = e.change ?? null, p = /* @__PURE__ */ u(o, { className: H("cm:grid cm:gap-1", c ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: H("cm:font-semibold cm:tabular-nums", c ? "cm:text-lg cm:sm:text-2xl cm:break-words" : "cm:text-2xl"), children: e.value }),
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
  return /* @__PURE__ */ n(r, { className: H(c && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ n(i, { href: Z(e.href), className: "cm:block", children: p }) : p });
}
function ze({ title: e, description: t, actions: c, primary: r, menu: o, back: i, children: s }) {
  const { Head: p } = Q, { PageHeader: m } = O;
  return /* @__PURE__ */ u(Te, { children: [
    /* @__PURE__ */ n(p, { title: e }),
    /* @__PURE__ */ n(m, { title: e, description: t, actions: c, primary: r, menu: o?.length ? o : void 0, back: i, children: s })
  ] });
}
function nr(e, t, c, r) {
  const o = e.slice(0, c), i = e.slice(r), s = o !== "" && !/\s$/.test(o) ? " " : "", p = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", m = `${s}${t}${p}`;
  return { text: o + m + i, caret: o.length + m.length };
}
function cr({ id: e, value: t, onChange: c, tokens: r, multiline: o, invalid: i, describedBy: s, maxLength: p }) {
  const { Input: m, Textarea: d } = O, h = E.useRef(null), k = (f) => {
    const b = h.current, x = b?.selectionStart ?? t.length, M = b?.selectionEnd ?? t.length, C = nr(t, f, x, M);
    c(C.text), requestAnimationFrame(() => {
      b?.focus(), b?.setSelectionRange(C.caret, C.caret);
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
        onChange: (f) => c(f.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": g("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: g("Insert:") }),
      r.map((f) => {
        const b = t.includes(f.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: f.value,
            "aria-pressed": b,
            onMouseDown: (x) => x.preventDefault(),
            onClick: () => k(f.value),
            className: H(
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
const K = we, rr = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: De,
  commerce_datetime_range: Ie,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: je,
  commerce_choices: Me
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
    sr,
    {
      field: h,
      value: t?.[h.handle],
      path: `${o}.${h.handle}`,
      errors: m,
      hideLabel: !!i && h.label === i,
      scope: d,
      onChange: (k) => c({ ...t, [h.handle]: k })
    }
  ) }, h.handle)) });
}
function sr({ field: e, value: t, onChange: c, path: r, errors: o, hideLabel: i = !1, scope: s = {} }) {
  const { Label: p } = K, m = r.replace(/[^A-Za-z0-9_-]+/g, "-"), d = o[r], h = e.instructions ? `${m}-help` : void 0, k = [h, d ? `${m}-error` : void 0].filter(Boolean).join(" ") || void 0, S = e.label ?? e.handle, f = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": i ? void 0 : `${m}-label`, "aria-label": i ? S : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
      !i && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ n("h3", { id: `${m}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: S }),
          /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ n(ye, { field: e, value: t, onChange: c, id: m, path: r, errors: o, describedBy: k, label: S, scope: s }),
      i && h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
      d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (f) {
    const { Switch: x } = K;
    return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ n(x, { id: m, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": k, "aria-invalid": d !== void 0, onCheckedChange: (M) => c(M) }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ n(p, { htmlFor: m, id: `${m}-label`, className: "cm:leading-5", children: S }),
        h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground", children: e.instructions }),
        d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const b = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !f && /* @__PURE__ */ u(p, { htmlFor: e.type === "repeater" || b ? void 0 : m, id: `${m}-label`, className: i ? "cm:sr-only" : void 0, children: [
      S,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(ye, { field: e, value: t, onChange: c, id: m, path: r, errors: o, describedBy: k, label: S, scope: s }),
    h && /* @__PURE__ */ n("p", { id: h, className: "cm:text-[13px] cm:leading-[1.4] cm:text-muted-foreground cm:-mt-0.5", children: e.instructions }),
    d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function ye({ field: e, value: t, onChange: c, id: r, path: o, errors: i, describedBy: s, label: p, scope: m = {} }) {
  const { Input: d, Textarea: h, Switch: k, MediaPickerInput: S, RichTextEditor: f, Checkbox: b, Select: x, SelectTrigger: M, SelectValue: C, SelectContent: L, SelectItem: N } = K, a = i[o] !== void 0, y = e.config ?? {}, $ = rr[e.type];
  if ($)
    return /* @__PURE__ */ n($, { field: e, value: t, onChange: c, errors: Nc(i, o), id: r, describedBy: s });
  if (Array.isArray(y.tokens) && y.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      cr,
      {
        id: r,
        value: typeof t == "string" ? t : "",
        onChange: c,
        tokens: y.tokens,
        multiline: e.type === "textarea",
        invalid: a,
        describedBy: s,
        maxLength: typeof y.max == "number" ? y.max : void 0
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
          min: y.min,
          max: y.max,
          step: y.step ?? "any",
          onChange: (_) => c(kc(_.target.value))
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
      return /* @__PURE__ */ n(k, { id: r, checked: t === !0, "aria-describedby": s, onCheckedChange: (_) => c(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = le(e), T = e.type !== "select";
      if (y.multiple === !0) {
        const P = (Array.isArray(t) ? t : []).map(String), F = (R, U) => {
          const W = U ? [...P, R] : P.filter((v) => v !== R);
          c(T ? W.map(Number) : W);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((R) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(b, { checked: P.includes(R.value), onCheckedChange: (U) => F(R.value, U === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const j = Array.isArray(t) ? t[0] : t;
      if (y.display === "radio")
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
      const A = Tc(j, _);
      return /* @__PURE__ */ u(x, { value: A, onValueChange: (P) => c(he(P, T)), children: [
        /* @__PURE__ */ n(M, { id: r, className: "cm:w-full", "aria-invalid": a, "aria-describedby": s, children: /* @__PURE__ */ n(C, { placeholder: "—" }) }),
        /* @__PURE__ */ u(L, { children: [
          (!e.required || A === q) && /* @__PURE__ */ n(N, { value: q, children: "—" }),
          _.map((P) => /* @__PURE__ */ u(N, { value: oe(P.value), children: [
            P.label,
            P.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: P.hint })
          ] }, P.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ n(
        S,
        {
          id: r,
          value: t ?? null,
          multiple: y.multiple === !0,
          max: y.max,
          invalid: a,
          types: Array.isArray(y.types) ? y.types : y.image_only ? ["image"] : void 0,
          onChange: (_) => c(_)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        f,
        {
          id: r,
          value: typeof t == "string" ? t : "",
          invalid: a,
          labelledBy: `${r}-label`,
          onChange: (_) => c(_ ?? "")
        }
      );
    case "group":
      return y.per_language === !0 ? /* @__PURE__ */ n(ar, { field: e, value: t, onChange: c, path: o, errors: i }) : /* @__PURE__ */ n(ce, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: o, scope: m, onChange: (_) => c(_) });
    case "repeater":
      return /* @__PURE__ */ n(or, { field: e, value: t, onChange: c, path: o, errors: i, label: p, scope: m });
    default:
      return /* @__PURE__ */ n(
        d,
        {
          id: r,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": a,
          "aria-describedby": s,
          maxLength: void 0,
          placeholder: y.placeholder,
          onChange: (_) => c(_.target.value)
        }
      );
  }
}
const He = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !He(t)));
function or({ field: e, value: t, onChange: c, path: r, errors: o, label: i, scope: s = {} }) {
  const { Button: p } = K, m = Array.isArray(t) ? t : [], d = se([]), h = se(0);
  for (; d.current.length < m.length; ) d.current.push(h.current++);
  d.current.length = m.length;
  const [k, S] = ie(() => /* @__PURE__ */ new Set()), f = (N, a) => {
    d.current = a, c(N);
  }, b = () => Object.fromEntries((e.fields ?? []).map((N) => [N.handle, N.config?.default !== void 0 ? N.config.default : N.type === "toggle" ? !1 : null])), x = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, M = (N) => /^[aeiou]/i.test(N) ? "an" : "a", C = typeof e.config?.max == "number" ? e.config.max : null, L = (N, a) => N.map((y, $) => $ === a - 1 ? N[a] : $ === a ? N[a - 1] : y);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    m.map((N, a) => {
      const y = d.current[a], $ = `${r}.${a}`, _ = Object.keys(o).some((v) => v === $ || v.startsWith(`${$}.`)), T = e.config?.summary_targets, j = typeof T == "string" ? N[T] : null, A = Array.isArray(j) ? j.flatMap((v) => typeof v?.label == "string" && v.label ? [v.label] : []) : [], F = (A.length > 1 ? `${A[0]} +${A.length - 1}` : A[0]) ?? K.cardSummary(me(e.fields ?? [], N, s, te)), R = _ || k.has(y) || F === "", U = () => S((v) => {
        const D = new Set(v);
        return R ? D.delete(y) : D.add(y), D;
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
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: F || (He(N) && x ? `${x.charAt(0).toUpperCase()}${x.slice(1)} ${a + 1}` : g("New :item", { item: x ?? i.toLowerCase() })) })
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
              "aria-label": g("Move :number up", { number: a + 1 }),
              onClick: () => f(L(m, a), L(d.current, a)),
              children: g("Move up")
            }
          ),
          /* @__PURE__ */ n(
            p,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": g("Remove :number", { number: a + 1 }),
              onClick: () => f(m.filter((v, D) => D !== a), d.current.filter((v, D) => D !== a)),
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
            pathPrefix: $,
            scope: s,
            onChange: (v) => f(m.map((D, Ue) => Ue === a ? v : D), d.current)
          }
        ) })
      ] }, y);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      p,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: C !== null && m.length >= C,
        onClick: () => {
          const N = h.current++;
          S((a) => new Set(a).add(N)), f([...m, b()], [...d.current, N]);
        },
        children: x ? g(M(x) === "an" ? g("Add an :item") : g("Add a :item"), { item: x }) : g("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function ar({ field: e, value: t, onChange: c, path: r, errors: o }) {
  const { LanguageTabs: i } = K, s = t ?? {}, p = e.fields ?? [], m = String(e.config?.main ?? p[0]?.handle ?? ""), d = (f) => Object.keys(o).some((b) => b === `${r}.${f}` || b.startsWith(`${r}.${f}.`)), [h, k] = ie(() => p.find((f) => d(f.handle))?.handle ?? m), S = (f) => s[f] === null || s[f] === void 0 || s[f] === "";
  return /* @__PURE__ */ n(
    i,
    {
      value: h,
      onValueChange: k,
      label: e.label,
      languages: p.map((f) => ({
        code: f.handle,
        name: f.label,
        main: f.handle === m,
        missing: f.handle !== m && S(f.handle),
        status: d(f.handle) ? { tone: "warning", label: g("Has an error") } : void 0
      })),
      children: (f) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ce,
          {
            fields: p.filter((b) => b.handle === f),
            values: s,
            errors: o,
            pathPrefix: r,
            section: p.find((b) => b.handle === f)?.label ?? null,
            onChange: (b) => c(b)
          }
        )
      )
    }
  );
}
function ir({ form: e, id: t, storageKey: c, footer: r, onProcessing: o }) {
  const { Button: i, Card: s, CardContent: p, CollapsibleCard: m, CollapsibleCardGroup: d, useUnsavedChanges: h } = O, k = O.cardSummary, { data: S, setData: f, errors: b, processing: x, isDirty: M, ...C } = Q.useForm({ values: e.values }), L = E.useRef(!1), N = () => {
    L.current || (L.current = !0, C[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      L.current = !1;
    } }));
  };
  E.useEffect(() => o?.(x), [x, o]), h(M, N);
  const a = e.fields, y = e.sections?.length ? e.sections : [{ title: null, description: null, fields: a.map((T) => T.handle) }], $ = Object.keys(b), _ = (T, j = null) => /* @__PURE__ */ n(
    ce,
    {
      fields: a.filter((A) => T.includes(A.handle)),
      values: S.values,
      errors: b,
      pathPrefix: "values",
      section: j,
      onChange: (A) => f("values", A)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (T) => {
    T.preventDefault(), N();
  }, children: [
    b.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: b.section }),
    /* @__PURE__ */ n(d, { className: "cm:gap-6", children: y.map((T, j) => T.title === null ? /* @__PURE__ */ n(s, { children: /* @__PURE__ */ n(p, { children: _(T.fields) }) }, `untitled-${j}`) : /* @__PURE__ */ n(
      m,
      {
        title: T.title,
        description: T.description ?? void 0,
        summary: k(me(a.filter((A) => T.fields.includes(A.handle)), S.values)) || void 0,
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
function Ve({ items: e, current: t, label: c = g("Sections") }) {
  const { Link: r } = Q;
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
function lr({ sections: e, current: t, title: c, description: r, primary: o, parent: i, children: s }) {
  de();
  const p = i ? { label: i.label, href: Z(i.href) } : void 0;
  return vc([{ label: g("Shop") }, { label: g("Store settings"), href: Z("commerce/settings") }, ...p ? [p] : [], { label: c }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Ve, { items: e, current: t, label: g("Store settings") }),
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
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function mr({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", xe[e] ?? xe.neutral), children: t });
}
function dr() {
  Object.assign(Y.components, { AdminCard: Xc, CardFolds: Gc, Chart: Yc, EmptyState: er, KpiCard: tr, MoneyInput: Ae, PageHeader: ze, SchemaFormView: ir, SectionNav: Ve, SettingsLayout: lr, StatusBadge: mr });
}
qe();
dr();
Bc();
wc();
export {
  bc as $,
  Xc as A,
  lr as B,
  Gc as C,
  Tr as D,
  er as E,
  Te as F,
  kr as G,
  ie as H,
  se as I,
  wt as J,
  tr as K,
  gr as L,
  Ae as M,
  br as N,
  fr as O,
  ze as P,
  yr as Q,
  E as R,
  mr as S,
  je as T,
  we as U,
  xr as V,
  vr as W,
  Ec as X,
  Qe as Y,
  Cr as Z,
  Sr as _,
  Z as a,
  Er as a0,
  Mr as a1,
  hr as a2,
  $r as a3,
  _r as a4,
  ut as a5,
  dt as a6,
  _c as a7,
  lt as a8,
  vt as a9,
  it as aa,
  at as ab,
  Dt as ac,
  Et as ad,
  xt as ae,
  Tt as af,
  _t as ag,
  ht as ah,
  Ke as ai,
  Ge as aj,
  Je as ak,
  n as b,
  O as c,
  de as d,
  Lr as e,
  Pr as f,
  pr as g,
  Y as h,
  Q as i,
  u as j,
  Ar as k,
  Yc as l,
  te as m,
  ur as n,
  wr as o,
  ke as p,
  ne as q,
  ir as r,
  Ir as s,
  g as t,
  vc as u,
  H as v,
  Nr as w,
  ce as x,
  ge as y,
  Re as z
};
