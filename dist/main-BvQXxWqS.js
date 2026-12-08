const ye = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let ee = ye;
function Ue(e) {
  ee = { ...ye, ...e ?? {} };
}
function te(e, t = ee) {
  const r = e < 0, c = Math.abs(Math.round(e)), o = 10 ** t.decimals, a = Math.floor(c / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(c % o).padStart(t.decimals, "0") : "", u = a + s, d = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${d}${u}` : `${u}${d}${t.symbol}`;
  return r ? `-${m}` : m;
}
const Be = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function dc(e, t = ee) {
  const r = Math.abs(e) / 10 ** t.decimals;
  if (r < 1e3)
    return te(e, t);
  const c = Be.format(r), o = t.space ? " " : "";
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
function We() {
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
const N = globalThis.Sunrice?.modules?.react;
if (!N)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const qe = N.Activity, Ke = N.Children, Ze = N.Component, Ge = N.Fragment, Qe = N.Profiler, Xe = N.PureComponent, Je = N.StrictMode, Ye = N.Suspense, et = N.ViewTransition, tt = N.act, nt = N.addTransitionType, rt = N.cache, ct = N.cacheSignal, ot = N.captureOwnerStack, st = N.cloneElement, at = N.createContext, it = N.createElement, lt = N.createRef, mt = N.forwardRef, dt = N.isValidElement, ut = N.lazy, pt = N.memo, gt = N.startTransition, ht = N.unstable_useCacheRefresh, ft = N.use, bt = N.useActionState, yt = N.useCallback, vt = N.useContext, xt = N.useDebugValue, Ct = N.useDeferredValue, St = N.useEffect, wt = N.useEffectEvent, Nt = N.useId, kt = N.useImperativeHandle, Tt = N.useInsertionEffect, $t = N.useLayoutEffect, _t = N.useMemo, Et = N.useOptimistic, Mt = N.useReducer, oe = N.useRef, ae = N.useState, Lt = N.useSyncExternalStore, Pt = N.useTransition, At = N.version, Dt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: qe,
  Children: Ke,
  Component: Ze,
  Fragment: Ge,
  Profiler: Qe,
  PureComponent: Xe,
  StrictMode: Je,
  Suspense: Ye,
  ViewTransition: et,
  act: tt,
  addTransitionType: nt,
  cache: rt,
  cacheSignal: ct,
  captureOwnerStack: ot,
  cloneElement: st,
  createContext: at,
  createElement: it,
  createRef: lt,
  default: N,
  forwardRef: mt,
  isValidElement: dt,
  lazy: ut,
  memo: pt,
  startTransition: gt,
  unstable_useCacheRefresh: ht,
  use: ft,
  useActionState: bt,
  useCallback: yt,
  useContext: vt,
  useDebugValue: xt,
  useDeferredValue: Ct,
  useEffect: St,
  useEffectEvent: wt,
  useId: Nt,
  useImperativeHandle: kt,
  useInsertionEffect: Tt,
  useLayoutEffect: $t,
  useMemo: _t,
  useOptimistic: Et,
  useReducer: Mt,
  useRef: oe,
  useState: ae,
  useSyncExternalStore: Lt,
  useTransition: Pt,
  version: At
}, Symbol.toStringTag, { value: "Module" })), P = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!P)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
P.App;
P.Deferred;
P.Form;
const It = P.Head;
P.InfiniteScroll;
const Ft = P.Link;
P.WhenMounted;
P.WhenVisible;
P.config;
P.createInertiaApp;
P.http;
P.progress;
P.resetLayoutProps;
const Rt = P.router;
P.setLayoutProps;
const jt = P.useForm;
P.useFormContext;
P.useHttp;
const Ot = P.usePage;
P.usePoll;
P.usePrefetch;
P.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const zt = l.Badge, Ht = l.Button, Vt = l.Card, Ut = l.CardContent, Bt = l.CardDescription, Wt = l.CardFooter, qt = l.CardHeader, Kt = l.cardSummary, Zt = l.CardTitle, Gt = l.Checkbox, Qt = l.CodeEditor, Xt = l.CollapsibleCard, Jt = l.CollapsibleCardGroup, Yt = l.Command, en = l.CommandEmpty, tn = l.CommandGroup, nn = l.CommandInput, rn = l.CommandItem, cn = l.CommandList, on = l.CommandSeparator, sn = l.DatePicker, an = l.DeveloperHelp, ln = l.Dialog, mn = l.DialogContent, dn = l.DialogDescription, un = l.DialogFooter, pn = l.DialogHeader, gn = l.DialogTitle, hn = l.DialogTrigger, fn = l.DropdownMenu, bn = l.DropdownMenuCheckboxItem, yn = l.DropdownMenuContent, vn = l.DropdownMenuItem, xn = l.DropdownMenuLabel, Cn = l.DropdownMenuSeparator, Sn = l.DropdownMenuTrigger, wn = l.FormSections, Nn = l.Input, kn = l.KeptEditsNotice, Tn = l.Label, $n = l.LanguageTabs, _n = l.LinkAttributes, En = l.LinkSourcePicker, Mn = l.MediaPickerInput, Ln = l.moveItem, Pn = l.PageHeader, An = l.Popover, Dn = l.PopoverAnchor, In = l.PopoverContent, Fn = l.PopoverTrigger, Rn = l.registerCommandSource, jn = l.RichTextEditor, On = l.Select, zn = l.SelectContent, Hn = l.SelectItem, Vn = l.SelectTrigger, Un = l.SelectValue, Bn = l.Separator, Wn = l.SettingsLayout, qn = l.SettingsNav, Kn = l.Skeleton, Zn = l.SortableHandle, Gn = l.SortableList, Qn = l.Switch, Xn = l.Table, Jn = l.TableBody, Yn = l.TableCell, er = l.TableHead, tr = l.TableHeader, nr = l.TableRow, rr = l.Tabs, cr = l.TabsContent, or = l.TabsList, sr = l.TabsTrigger, ar = l.Textarea, ir = l.Tooltip, lr = l.TooltipContent, mr = l.TooltipTrigger, dr = l.toast, ur = l.TrashBanner, pr = l.TrashHint, gr = l.TrashTitle, xe = l.useBreadcrumbs, hr = l.useEditLock, fr = l.useTablePreferences, br = l.useUnsavedChanges, yr = l.ViewingNotice, Ce = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: zt,
  Button: Ht,
  Card: Vt,
  CardContent: Ut,
  CardDescription: Bt,
  CardFooter: Wt,
  CardHeader: qt,
  CardTitle: Zt,
  Checkbox: Gt,
  CodeEditor: Qt,
  CollapsibleCard: Xt,
  CollapsibleCardGroup: Jt,
  Command: Yt,
  CommandEmpty: en,
  CommandGroup: tn,
  CommandInput: nn,
  CommandItem: rn,
  CommandList: cn,
  CommandSeparator: on,
  DatePicker: sn,
  DeveloperHelp: an,
  Dialog: ln,
  DialogContent: mn,
  DialogDescription: dn,
  DialogFooter: un,
  DialogHeader: pn,
  DialogTitle: gn,
  DialogTrigger: hn,
  DropdownMenu: fn,
  DropdownMenuCheckboxItem: bn,
  DropdownMenuContent: yn,
  DropdownMenuItem: vn,
  DropdownMenuLabel: xn,
  DropdownMenuSeparator: Cn,
  DropdownMenuTrigger: Sn,
  FormSections: wn,
  Input: Nn,
  KeptEditsNotice: kn,
  Label: Tn,
  LanguageTabs: $n,
  LinkAttributes: _n,
  LinkSourcePicker: En,
  MediaPickerInput: Mn,
  PageHeader: Pn,
  Popover: An,
  PopoverAnchor: Dn,
  PopoverContent: In,
  PopoverTrigger: Fn,
  RichTextEditor: jn,
  Select: On,
  SelectContent: zn,
  SelectItem: Hn,
  SelectTrigger: Vn,
  SelectValue: Un,
  Separator: Bn,
  SettingsLayout: Wn,
  SettingsNav: qn,
  Skeleton: Kn,
  SortableHandle: Zn,
  SortableList: Gn,
  Switch: Qn,
  Table: Xn,
  TableBody: Jn,
  TableCell: Yn,
  TableHead: er,
  TableHeader: tr,
  TableRow: nr,
  Tabs: rr,
  TabsContent: cr,
  TabsList: or,
  TabsTrigger: sr,
  Textarea: ar,
  Tooltip: ir,
  TooltipContent: lr,
  TooltipTrigger: mr,
  TrashBanner: ur,
  TrashHint: pr,
  TrashTitle: gr,
  ViewingNotice: yr,
  cardSummary: Kt,
  moveItem: Ln,
  registerCommandSource: Rn,
  toast: dr,
  useBreadcrumbs: xe,
  useEditLock: hr,
  useTablePreferences: fr,
  useUnsavedChanges: br
}, Symbol.toStringTag, { value: "Module" })), de = 3, Se = () => window.Sunrice, _ = Dt, R = Ce, Q = {
  router: Rt,
  Link: Ft,
  Head: It,
  usePage: Ot,
  useForm: jt
}, uc = R.toast, vr = xe;
function h(e, t) {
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
function K(e = "") {
  return e.startsWith("/") ? e : Se().adminUrl(e);
}
async function ne(e, t = {}) {
  const r = document.querySelector('meta[name="csrf-token"]')?.content, c = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...r ? { "X-CSRF-TOKEN": r } : {}, ...t.headers }
  });
  if (!c.ok)
    throw new Error(`${c.status} ${c.statusText}`);
  return await c.json();
}
function xr(e) {
  const t = Se();
  if (t.version !== de)
    throw new Error(`[commerce] This bundle was built for admin runtime ${de}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [r, c] of Object.entries(e))
    t.registerPageLoader(r, c);
}
const Cr = {
  "Commerce/Confirmations/Index": () => import("./Index-BoTMIhjs.js"),
  "Commerce/Customers/Show": () => import("./Show-B2SfdPXP.js"),
  "Commerce/Dashboard": () => import("./Dashboard-BLSL0tY2.js"),
  "Commerce/Inventory/Index": () => import("./Index-BnF2dj5f.js"),
  "Commerce/Loyalty/Show": () => import("./Show-QFp4VXFY.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-B-n0pl7H.js"),
  "Commerce/Marketing/Report": () => import("./Report-DWcMyHeI.js"),
  "Commerce/Orders/Editor": () => import("./Editor-Cszjr6Qh.js"),
  "Commerce/Orders/Show": () => import("./Show-CC2-d7Ot.js"),
  "Commerce/Products/Index": () => import("./Index-xU9ymOYj.js"),
  "Commerce/Products/Import": () => import("./Import-Bdd3h-H7.js"),
  "Commerce/Reports/Show": () => import("./Show-Du-nMdXb.js"),
  "Commerce/Settings/Section": () => import("./Section-Cj5_rTfn.js"),
  "Commerce/Settings/Emails": () => import("./Emails-rrIamV7z.js"),
  "Commerce/Settings/Features": () => import("./Features-CDW0ZXnY.js"),
  "Commerce/Settings/Payments": () => import("./Payments-CiZHiQ4S.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-BJ0ZUwwx.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-C2tLPgUV.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-ligy9aqf.js")
};
function Sr() {
  xr(Cr);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ne = X.Fragment, n = X.jsx, p = X.jsxs;
X.jsx;
const ue = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function ke(e, t) {
  const r = e.condition;
  if (!r) return !0;
  const c = "rules" in r ? r.rules : [r];
  if (c.length === 0) return !0;
  const o = c.map((a) => {
    const s = t?.[a.field], u = s != null && s !== "" && s !== !1 && !(Array.isArray(s) && s.length === 0), d = (Array.isArray(s) ? s : [s]).map(ue).includes(ue(a.value));
    return a.operator === "equals" ? d : a.operator === "not_equals" ? !d : a.operator === "filled" ? u : !u;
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
function pc(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function wr(e, t) {
  const r = {};
  for (const [c, o] of Object.entries(e))
    c === t ? r[""] = o : c.startsWith(`${t}.`) && (r[c.slice(t.length + 1)] = o);
  return r;
}
function Nr(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", Te = "__empty", $e = (e) => e === "" ? Te : e;
function kr(e, t) {
  return e == null || e === "" && !t.some((r) => r.value === "") ? q : $e(String(e));
}
function Tr(e, t) {
  return e === q ? null : e === Te ? "" : t ? Number(e) : e;
}
const $r = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function le(e, t, r = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...r, ...t };
  return e.filter((a) => ke(a, o) && !$r.has(a.type) && !a.config?.secret).flatMap((a) => {
    const s = t[a.handle];
    if (a.type === "group") return le(a.fields ?? [], s, o, c);
    if (a.type === "commerce_region") {
      const g = s && typeof s == "object" ? s.label : null;
      return typeof g == "string" && g !== "" ? [g] : [];
    }
    const u = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", d = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", m = a.type === "commerce_money" && typeof s == "number" ? c(s) : s;
    if (a.type === "commerce_money" || (u || d) && s !== null && s !== void 0 && s !== "")
      return [m == null || m === "" ? m : `${u}${String(m)}${d}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const g = ie(a), $ = (k) => g.find((f) => f.value === String(k))?.label ?? k;
      return [Array.isArray(s) ? s.map($).join(", ") : s == null ? s : $(s)];
    }
    return [s];
  });
}
function _e(e) {
  var t, r, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (r = _e(e[t])) && (c && (c += " "), c += r);
  } else for (r in e) e[r] && (c && (c += " "), c += r);
  return c;
}
function _r() {
  for (var e, t, r = 0, c = "", o = arguments.length; r < o; r++) (e = arguments[r]) && (t = _e(e)) && (c && (c += " "), c += t);
  return c;
}
function z(...e) {
  return _r(e);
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
const gc = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), hc = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), fc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), bc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), yc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), vc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), xc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), Cc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Er = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), Sc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) }), wc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) });
function Mr(e, t) {
  const r = e.trim();
  return t ? r.toUpperCase() : r;
}
function Lr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((r) => String(r).trim()).filter((r) => r !== "");
}
function Ee({ field: e, value: t, onChange: r, errors: c, id: o, describedBy: a }) {
  const { Button: s, Popover: u, PopoverAnchor: d, PopoverContent: m, PopoverTrigger: g, Command: $, CommandEmpty: k, CommandInput: f, CommandItem: b, CommandList: v } = R, E = e.config ?? {}, x = ie(e), M = E.creatable !== !1, T = E.uppercase === !0, i = Lr(t), [w, S] = _.useState(!1), [I, C] = _.useState(""), F = (y) => x.find((D) => D.value === y), A = (y) => F(y)?.label ?? y, H = (y) => x.filter((D) => D.label.toLowerCase() === A(y).toLowerCase()).length > 1, L = Mr(I, T), V = L === "" || x.some((y) => y.value.toLowerCase() === L.toLowerCase() || y.label.toLowerCase() === L.toLowerCase()), j = (y) => r(i.includes(y) ? i.filter((D) => D !== y) : [...i, y]), U = () => {
    L !== "" && !i.includes(L) && r([...i, L]), C("");
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ p(u, { open: w, onOpenChange: (y) => {
      S(y), y || C("");
    }, children: [
      /* @__PURE__ */ n(d, { asChild: !0, children: /* @__PURE__ */ p("div", { className: z(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        i.map((y) => /* @__PURE__ */ p("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          A(y),
          H(y) && F(y)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: F(y)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": h("Remove :name", { name: A(y) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => j(y),
              children: /* @__PURE__ */ n(Er, { className: "cm:size-3" })
            }
          )
        ] }, y)),
        /* @__PURE__ */ n(g, { asChild: !0, children: /* @__PURE__ */ p(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": w,
            "aria-invalid": !!c?.[""],
            "aria-describedby": a,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: i.length === 0 ? String(E.placeholder ?? h("Choose…")) : h("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ p($, { children: [
        /* @__PURE__ */ n(f, { placeholder: typeof E.input_placeholder == "string" ? E.input_placeholder : h(M ? "Search or add…" : "Search…"), value: I, onValueChange: C }),
        /* @__PURE__ */ p(v, { children: [
          /* @__PURE__ */ n(k, { children: M && x.length === 0 ? h("Type to add.") : h(M && L !== "" ? "Not in the list." : "Nothing found.") }),
          M && !V && !i.includes(L) && /* @__PURE__ */ n(b, { value: `__add ${L}`, keywords: [I], onSelect: U, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: h("Add “:value”", { value: L }) }) }),
          [...x, ...i.filter((y) => !x.some((D) => D.value === y)).map((y) => ({ value: y, label: y }))].map((y) => /* @__PURE__ */ p(b, { value: `${y.label} ${y.hint ?? ""} ${y.value}`, onSelect: () => {
            j(y.value), C("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4", i.includes(y.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: y.label }),
            y.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: y.hint })
          ] }, y.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => r([]), children: h("Clear all") }) })
  ] });
}
const Me = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let Z = { weight: "g", dimension: "mm" };
function Pr(e) {
  Z = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : Z.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : Z.dimension
  };
}
const Nc = () => Z.weight, kc = () => Z.dimension;
function Tc(e, t) {
  return e === null ? "" : String(Number((e / Me[t]).toFixed(6)));
}
function $c(e, t) {
  const r = e.trim().replace(",", ".");
  if (r === "") return null;
  const c = Number(r);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * Me[t])) : null;
}
function se(e, t) {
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
    return se(e);
  }
  return `${c.year}-${c.month}-${c.day}T${c.hour === "24" ? "00" : c.hour}:${c.minute}`;
}
function pe(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let W = {};
function Ar(e, t, r) {
  W = { timeZone: e || void 0, label: t || void 0, locale: r || void 0 };
}
function Le(e, t, r, c = W.timeZone, o = W.label) {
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
function _c(e, t, r) {
  return Le(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, W.timeZone, W.label);
}
function Ec(e, t, r = { dateStyle: "medium" }) {
  return Le(e, r, !1, W.timeZone);
}
function me() {
  const { props: e } = Q.usePage(), t = e.commerce ?? {};
  return Ue(t.currency), Pr(t.units), Ar(t.timezone, t.timezone_label, we()), t;
}
function Pe({ value: e, onChange: t, id: r }) {
  const { Input: c, Label: o } = R, { timezone: a, timezone_label: s } = me(), u = s ? ` (${s})` : "", d = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ p(o, { htmlFor: `${r}-start`, children: [
          h("Starts"),
          u
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-start`,
            type: "datetime-local",
            value: se(d.start, a),
            onChange: (m) => t({ ...d, start: pe(m.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ p(o, { htmlFor: `${r}-end`, children: [
          h("Ends"),
          u
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-end`,
            type: "datetime-local",
            value: se(d.end, a),
            onChange: (m) => t({ ...d, end: pe(m.target.value) })
          }
        )
      ] })
    ] }),
    a && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: h("Store time: :zone, as the shop shows it.", { zone: s && s !== a ? `${s} (${a.replace(/_/g, " ")})` : a.replace(/_/g, " ") }) })
  ] });
}
function Dr({ field: e, id: t, value: r, errors: c, onChange: o }) {
  const { Button: a, MediaPickerInput: s, SortableList: u, SortableHandle: d } = R, m = Array.isArray(r) ? r : [], [g, $] = _.useState({}), [k, f] = _.useState(!1), b = m.filter((x) => !g[x]).join(","), v = typeof e.config?.max == "number" ? e.config.max : null;
  _.useEffect(() => {
    if (!b) return;
    const x = new AbortController(), M = new URLSearchParams();
    return b.split(",").forEach((T) => M.append("ids[]", T)), ne(`${K("media/picker")}?${M}`, { signal: x.signal }).then(({ items: T }) => {
      x.signal.aborted || ($((i) => ({ ...i, ...Object.fromEntries(T.map((w) => [w.id, w])) })), f(!1));
    }).catch(() => {
      x.signal.aborted || f(!0);
    }), () => x.abort();
  }, [b]);
  const E = (x) => g[x]?.title || g[x]?.filename || h("Image #:id", { id: x });
  return /* @__PURE__ */ p("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(u, { items: m, getId: String, getLabel: E, onReorder: o, className: "cm:grid cm:gap-2", children: (x, { handle: M }) => /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(d, { ...M, label: h("Move :name", { name: E(x) }) }),
      g[x]?.thumbnail && /* @__PURE__ */ n("img", { src: g[x].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: E(x) }),
      m[0] === x && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Cover") }),
      /* @__PURE__ */ n(
        a,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": h("Remove :name", { name: E(x) }),
          onClick: () => o(m.filter((T) => T !== x)),
          children: h("Remove")
        }
      )
    ] }) }),
    (v === null || m.length < v) && /* @__PURE__ */ n(
      s,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: v === null ? null : v - m.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (x) => o(Array.from(/* @__PURE__ */ new Set([...m, ...x ?? []])))
      }
    ),
    k && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: h("Image previews could not be loaded.") })
  ] });
}
function Ae({
  value: e,
  onChange: t,
  id: r,
  placeholder: c,
  allowNull: o = !0,
  invalid: a
}) {
  const { Input: s } = R, u = (k) => k == null ? "" : te(k).replace(/^[^\d-]+|[^\d]+$/g, ""), [d, m] = _.useState(u(e)), [g, $] = _.useState(!1);
  return _.useEffect(() => {
    g || m(u(e));
  }, [e, g]), /* @__PURE__ */ n(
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
        $(!1), m(u(e));
      }
    }
  );
}
function De({ field: e, value: t, onChange: r, errors: c, id: o }) {
  return me(), /* @__PURE__ */ n(
    Ae,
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
function Fr(e) {
  const t = typeof e == "string" ? Ir.exec(e) : null;
  if (!t) return null;
  const r = Number(t[1]), c = Number(t[2]);
  return Math.abs(r) <= 90 && Math.abs(c) <= 180 && !(r === 0 && c === 0) ? [r, c] : null;
}
function Rr(e) {
  return e.map((t) => String(Math.round(t * 1e7) / 1e7)).join(", ");
}
let ce = null;
function jr(e) {
  const t = window;
  return t.CommerceMap ? Promise.resolve(t.CommerceMap) : (ce ??= new Promise((r, c) => {
    const o = document.createElement("script");
    o.src = e, o.async = !0, o.onload = () => t.CommerceMap ? r(t.CommerceMap) : c(new Error("map")), o.onerror = () => {
      ce = null, c(new Error("map"));
    }, document.head.append(o);
  }), ce);
}
function Ie({ field: e, value: t, onChange: r, errors: c, id: o }) {
  const { Button: a, Input: s } = R, u = (e.config ?? {}).map ?? {}, [d, m] = _.useState(!1), [g, $] = _.useState(!1), [k, f] = _.useState(!1), b = _.useRef(null), v = _.useRef(null), E = Fr(t);
  return _.useEffect(() => {
    if (!d || !b.current || !u.script) return;
    let x = !1;
    return $(!1), f(!1), jr(u.script).then((M) => M.create(b.current, {
      provider: u.provider,
      leaflet: u.leaflet,
      tiles: u.tiles,
      attribution: u.attribution,
      googleKey: u.google_key,
      centre: E ?? [-2.5, 118],
      zoom: E ? 17 : 5,
      markerLabel: h("Store pin")
    })).then((M) => {
      if (x) {
        M.destroy();
        return;
      }
      v.current = M, f(!0);
    }).catch(() => {
      x || $(!0);
    }), () => {
      x = !0, v.current?.destroy(), v.current = null;
    };
  }, [d]), /* @__PURE__ */ p("div", { className: "cm:space-y-2", children: [
    /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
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
      u.script && /* @__PURE__ */ n(a, { type: "button", variant: "outline", size: "sm", "aria-expanded": d, onClick: () => m(!d), children: h(d ? "Close map" : "Pick on map") }),
      E && /* @__PURE__ */ n("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${E.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: h("Open in Google Maps") })
    ] }),
    d && /* @__PURE__ */ p("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: h(g ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ n("div", { ref: b, role: "region", "aria-label": h("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ p("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ n(a, { type: "button", size: "sm", disabled: !k, onClick: () => {
          v.current && r(Rr(v.current.point())), m(!1);
        }, children: h("Use this pin") }),
        /* @__PURE__ */ n(a, { type: "button", variant: "ghost", size: "sm", onClick: () => m(!1), children: h("Cancel") })
      ] })
    ] })
  ] });
}
const ge = [
  { key: "province_code", label: h("Province") },
  { key: "city_code", label: h("City / regency") },
  { key: "district_code", label: h("District") },
  { key: "village_code", label: h("Village") }
], Or = { province: 1, city: 2, district: 3, village: 4 }, J = /* @__PURE__ */ new Map();
function zr(e, t) {
  const r = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return J.has(r) || J.set(r, ne(r).then((c) => c.data).catch(() => (J.delete(r), []))), J.get(r);
}
function Fe({ field: e, value: t, onChange: r, id: c }) {
  const { Label: o, Select: a, SelectTrigger: s, SelectValue: u, SelectContent: d, SelectItem: m } = R, g = e.config ?? {}, $ = String(g.api ?? ""), k = Or[g.depth ?? "district"] ?? 3, f = g.country_options ?? [], b = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, v = ge.slice(0, k), [E, x] = _.useState({}), M = [null, b.province_code, b.city_code, b.district_code];
  _.useEffect(() => {
    b.country !== "ID" || !$ || v.forEach((i, w) => {
      const S = M[w];
      w > 0 && !S || zr($, S).then((I) => x((C) => ({ ...C, [i.key]: I })));
    });
  }, [$, b.country, b.province_code, b.city_code, b.district_code]);
  const T = (i, w) => {
    const S = { ...b };
    S[v[i].key] = w || null, ge.slice(i + 1).forEach((C) => {
      S[C.key] = null;
    });
    const I = v.slice(0, i + 1).map((C) => (E[C.key] ?? []).find((F) => F.code === S[C.key])?.name).filter((C) => !!C);
    S.label = I.length > 0 ? I.reverse().join(", ") : null, r(S);
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    f.length > 0 && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${c}-country`, children: h("Country") }),
      /* @__PURE__ */ p(
        a,
        {
          value: b.country,
          onValueChange: (i) => r({ country: i, province_code: null, city_code: null, district_code: null, village_code: null, label: i === "ID" ? null : f.find((w) => w.value === i)?.label ?? i }),
          children: [
            /* @__PURE__ */ n(s, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(u, {}) }),
            /* @__PURE__ */ n(d, { children: f.map((i) => /* @__PURE__ */ n(m, { value: i.value, children: i.label }, i.value)) })
          ]
        }
      )
    ] }),
    b.country === "ID" && v.map((i, w) => /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${c}-${i.key}`, children: i.label }),
      /* @__PURE__ */ p(
        a,
        {
          value: b[i.key] ?? q,
          disabled: w > 0 && !M[w],
          onValueChange: (S) => T(w, S === q ? "" : S),
          children: [
            /* @__PURE__ */ n(s, { id: `${c}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(u, { placeholder: h("Choose…") }) }),
            /* @__PURE__ */ p(d, { children: [
              /* @__PURE__ */ n(m, { value: q, children: h("Choose…") }),
              (E[i.key] ?? []).map((S) => /* @__PURE__ */ n(m, { value: S.code, children: S.name }, S.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function Re({ field: e, value: t, onChange: r, id: c }) {
  const { Input: o, Badge: a } = R, s = e.config ?? {}, u = s.single === !0, d = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", m = Array.isArray(t) ? t : [], [g, $] = _.useState(""), [k, f] = _.useState([]), [b, v] = _.useState(!1), [E, x] = _.useState(null);
  _.useEffect(() => {
    if (!b) return;
    const i = new URLSearchParams({ q: g });
    (s.types ?? []).forEach((S) => i.append("types[]", S)), (s.taxonomies ?? []).forEach((S) => i.append("taxonomies[]", S));
    const w = setTimeout(() => ne(`${s.api}?${i}`).then((S) => {
      f(S.data), x(g);
    }).catch(() => {
      f([]), x(g);
    }), 200);
    return () => clearTimeout(w);
  }, [g, b]);
  const M = (i) => m.some((w) => w.type === i.type && w.id === i.id), T = { product: h("Product"), variant: h("Variant"), term: h("Category/brand") };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((i) => /* @__PURE__ */ p(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ p("span", { className: "cm:text-muted-foreground", children: [
        T[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": h("Remove :name", { name: i.label }), onClick: () => r(m.filter((w) => !(w.type === i.type && w.id === i.id))), children: "×" })
    ] }, `${i.type}:${i.id}`)) }),
    /* @__PURE__ */ p("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: c,
          value: g,
          placeholder: d ? h("Search products…") : s.types && s.types.every((i) => i !== "term") ? h("Search products, variants or SKUs…") : h("Search products, SKUs, categories, brands…"),
          onFocus: () => v(!0),
          onClick: () => v(!0),
          onKeyDown: (i) => {
            i.key === "Escape" && b && (i.preventDefault(), v(!1));
          },
          onBlur: () => setTimeout(() => v(!1), 150),
          onChange: (i) => {
            $(i.target.value), v(!0);
          }
        }
      ),
      b && k.length === 0 && g.trim() !== "" && E === g && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: h("No matches for “:query”.", { query: g.trim() }) }),
      b && k.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: k.map((i) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          disabled: M(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (w) => w.preventDefault(),
          onClick: () => {
            const w = { type: i.type, id: i.id, label: i.label };
            r(u ? [w] : [...m, w]), $(""), v(!1);
          },
          children: [
            /* @__PURE__ */ p("span", { children: [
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
const Hr = _.lazy(() => import("./ProductEditor-DCLBNoJz.js")), Vr = (e) => _.createElement(_.Suspense, { fallback: null }, _.createElement(Hr, e)), Ur = {
  commerce_money: De,
  commerce_datetime_range: Pe,
  commerce_region: Fe,
  commerce_map_point: Ie,
  commerce_targets: Re,
  commerce_product: Vr,
  commerce_gallery: Dr,
  commerce_choices: Ee
};
function Br() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Ur).forEach(([t, r]) => e.registerFieldInput(t, r)));
}
function Wr(e) {
  return `commerce.cards.${e}`;
}
function qr(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => typeof t == "string" && /^[A-Za-z0-9._-]{1,60}$/.test(t)))].sort() : [];
}
function Kr(e, t, r) {
  const c = new Set(e);
  return r ? c.add(t) : c.delete(t), [...c].sort().slice(0, 50);
}
function Zr(e) {
  return e.length > 0 ? e : null;
}
const je = _.createContext(null);
function Gr({ page: e, initial: t, children: r }) {
  const [c, o] = _.useState(() => qr(t)), a = _.useRef(c), s = K(`preferences/${Wr(e)}`), u = _.useMemo(() => ({
    isOpen: (d) => !c.includes(d),
    toggle: (d) => {
      const m = Kr(a.current, d, !a.current.includes(d));
      a.current = m, o(m), ne(s, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: Zr(m) }) }).catch(() => {
      });
    }
  }), [c, s]);
  return /* @__PURE__ */ n(je.Provider, { value: u, children: r });
}
function Qr({ id: e, title: t, summary: r, actions: c, collapsible: o = !1, className: a, contentClassName: s, children: u }) {
  const { Card: d, CardHeader: m, CardTitle: g, CardContent: $ } = R, k = _.useContext(je), [f, b] = _.useState(!0), v = !o || (k ? k.isOpen(e) : f), E = () => k ? k.toggle(e) : b((M) => !M), x = `card-${e}`;
  return /* @__PURE__ */ p(d, { className: a, style: { rowGap: 0 }, "data-card": e, "data-state": v ? "open" : "closed", children: [
    /* @__PURE__ */ p(m, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ n(g, { className: "cm:min-w-0 cm:flex-1", children: o ? /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          "aria-expanded": v,
          "aria-controls": x,
          onClick: E,
          title: h(v ? "Collapse" : "Expand"),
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
                className: `cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform cm:duration-200 cm:ease-out cm:group-hover:text-foreground cm:motion-reduce:transition-none ${v ? "" : "cm:-rotate-90"}`,
                children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" })
              }
            ),
            /* @__PURE__ */ n("span", { className: "cm:shrink-0", children: t }),
            !v && r ? /* @__PURE__ */ p(Ne, { children: [
              /* @__PURE__ */ n("span", { "aria-hidden": "true", className: "cm:font-normal cm:text-muted-foreground", children: "·" }),
              /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:text-muted-foreground", children: r })
            ] }) : null
          ]
        }
      ) : t }),
      c ? /* @__PURE__ */ n("div", { className: "cm:flex cm:shrink-0 cm:items-center cm:gap-1", children: c }) : null
    ] }),
    /* @__PURE__ */ n(
      "div",
      {
        id: x,
        "data-state": v ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: v ? "1fr" : "0fr", opacity: v ? 1 : 0 },
        children: /* @__PURE__ */ n("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !v, "aria-hidden": !v || void 0, children: /* @__PURE__ */ n($, { className: `cm:pt-5 ${s ?? ""}`, children: u }) })
      }
    )
  ] });
}
const Xr = _.lazy(() => import("./ChartImpl-uFBo2txR.js"));
function Jr(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(_.Suspense, { fallback: t, children: /* @__PURE__ */ n(Xr, { ...e }) });
}
function Yr({ title: e, description: t, action: r }) {
  return /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    r && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: r })
  ] });
}
function Mc({ className: e }) {
  const { Card: t, CardContent: r } = R;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ p(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function ec({ kpi: e, className: t }) {
  const { Card: r, CardContent: c } = R, { Link: o } = Q, a = e.change ?? null, s = /* @__PURE__ */ p(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    a !== null && /* @__PURE__ */ p(
      "span",
      {
        className: z("cm:text-xs cm:font-medium", a > 0 ? "cm:text-emerald-600" : a < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: h("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: a > 0 ? "▲" : a < 0 ? "▼" : "•" }),
          " ",
          Math.abs(a).toLocaleString(we(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ p("span", { className: "cm:sr-only", children: [
            " ",
            a > 0 ? h("up from the previous period") : a < 0 ? h("down from the previous period") : h("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(r, { className: t, children: e.href ? /* @__PURE__ */ n(o, { href: K(e.href), className: "cm:block", children: s }) : s });
}
function Oe({ title: e, description: t, actions: r, primary: c, menu: o, back: a, children: s }) {
  const { Head: u } = Q, { PageHeader: d } = R;
  return /* @__PURE__ */ p(Ne, { children: [
    /* @__PURE__ */ n(u, { title: e }),
    /* @__PURE__ */ n(d, { title: e, description: t, actions: r, primary: c, menu: o?.length ? o : void 0, back: a, children: s })
  ] });
}
function tc(e, t, r, c) {
  const o = e.slice(0, r), a = e.slice(c), s = o !== "" && !/\s$/.test(o) ? " " : "", u = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", d = `${s}${t}${u}`;
  return { text: o + d + a, caret: o.length + d.length };
}
function nc({ id: e, value: t, onChange: r, tokens: c, multiline: o, invalid: a, describedBy: s, maxLength: u }) {
  const { Input: d, Textarea: m } = R, g = _.useRef(null), $ = (f) => {
    const b = g.current, v = b?.selectionStart ?? t.length, E = b?.selectionEnd ?? t.length, x = tc(t, f, v, E);
    r(x.text), requestAnimationFrame(() => {
      b?.focus(), b?.setSelectionRange(x.caret, x.caret);
    });
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      o ? m : d,
      {
        ref: g,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: u,
        "aria-invalid": a,
        "aria-describedby": s,
        onChange: (f) => r(f.target.value)
      }
    ),
    /* @__PURE__ */ p("div", { role: "group", "aria-label": h("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Insert:") }),
      c.map((f) => {
        const b = t.includes(f.value);
        return /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            title: f.value,
            "aria-pressed": b,
            onMouseDown: (v) => v.preventDefault(),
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
const G = Ce, rc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: De,
  commerce_datetime_range: Pe,
  commerce_region: Fe,
  commerce_map_point: Ie,
  commerce_targets: Re,
  commerce_choices: Ee
}, he = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function re({ fields: e, values: t, onChange: r, errors: c = {}, pathPrefix: o = "values", section: a, scope: s = {} }) {
  const u = e, d = c, m = { ...s, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: u.filter((g) => ke(g, m)).map((g) => /* @__PURE__ */ n("div", { className: z(
    "cm:min-w-0",
    he[g.width ?? 100] ?? he[100],
    // A switch beside an input sits level with the input, not its label.
    g.type === "toggle" && (g.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    cc,
    {
      field: g,
      value: t?.[g.handle],
      path: `${o}.${g.handle}`,
      errors: d,
      hideLabel: !!a && g.label === a,
      scope: m,
      onChange: ($) => r({ ...t, [g.handle]: $ })
    }
  ) }, g.handle)) });
}
function cc({ field: e, value: t, onChange: r, path: c, errors: o, hideLabel: a = !1, scope: s = {} }) {
  const { Label: u } = G, d = c.replace(/[^A-Za-z0-9_-]+/g, "-"), m = o[c], g = e.instructions ? `${d}-help` : void 0, $ = [g, m ? `${d}-error` : void 0].filter(Boolean).join(" ") || void 0, k = e.label ?? e.handle, f = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ p("div", { role: "group", "aria-labelledby": a ? void 0 : `${d}-label`, "aria-label": a ? k : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !a && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${d}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: k }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(fe, { field: e, value: t, onChange: r, id: d, path: c, errors: o, describedBy: $, label: k, scope: s }),
    a && g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !f && /* @__PURE__ */ p(u, { htmlFor: e.type === "repeater" ? void 0 : d, id: `${d}-label`, className: a ? "cm:sr-only" : void 0, children: [
      k,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(fe, { field: e, value: t, onChange: r, id: d, path: c, errors: o, describedBy: $, label: k, scope: s }),
    g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function fe({ field: e, value: t, onChange: r, id: c, path: o, errors: a, describedBy: s, label: u, scope: d = {} }) {
  const { Input: m, Textarea: g, Switch: $, Label: k, MediaPickerInput: f, RichTextEditor: b, Checkbox: v, Select: E, SelectTrigger: x, SelectValue: M, SelectContent: T, SelectItem: i } = G, w = a[o] !== void 0, S = e.config ?? {}, I = rc[e.type];
  if (I)
    return /* @__PURE__ */ n(I, { field: e, value: t, onChange: r, errors: wr(a, o), id: c, describedBy: s });
  if (Array.isArray(S.tokens) && S.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      nc,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: r,
        tokens: S.tokens,
        multiline: e.type === "textarea",
        invalid: w,
        describedBy: s,
        maxLength: typeof S.max == "number" ? S.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        g,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": w,
          "aria-describedby": s,
          onChange: (C) => r(C.target.value)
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
          "aria-invalid": w,
          "aria-describedby": s,
          min: S.min,
          max: S.max,
          step: S.step ?? "any",
          onChange: (C) => r(Nr(C.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": w,
          "aria-describedby": s,
          onChange: (C) => r(C.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n($, { id: c, checked: t === !0, "aria-describedby": s, onCheckedChange: (C) => r(C) }),
        /* @__PURE__ */ n(k, { htmlFor: c, children: u })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const C = ie(e), F = e.type !== "select";
      if (S.multiple === !0) {
        const L = (Array.isArray(t) ? t : []).map(String), V = (j, U) => {
          const y = U ? [...L, j] : L.filter((D) => D !== j);
          r(F ? y.map(Number) : y);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: C.map((j) => /* @__PURE__ */ p("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(v, { checked: L.includes(j.value), onCheckedChange: (U) => V(j.value, U === !0) }),
          j.label,
          j.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: j.hint })
        ] }, j.value)) });
      }
      const A = Array.isArray(t) ? t[0] : t, H = kr(A, C);
      return /* @__PURE__ */ p(E, { value: H, onValueChange: (L) => r(Tr(L, F)), children: [
        /* @__PURE__ */ n(x, { id: c, className: "cm:w-full", "aria-invalid": w, "aria-describedby": s, children: /* @__PURE__ */ n(M, { placeholder: "—" }) }),
        /* @__PURE__ */ p(T, { children: [
          (!e.required || H === q) && /* @__PURE__ */ n(i, { value: q, children: "—" }),
          C.map((L) => /* @__PURE__ */ p(i, { value: $e(L.value), children: [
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
          invalid: w,
          types: Array.isArray(S.types) ? S.types : S.image_only ? ["image"] : void 0,
          onChange: (C) => r(C)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        b,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: w,
          labelledBy: `${c}-label`,
          onChange: (C) => r(C ?? "")
        }
      );
    case "group":
      return S.per_language === !0 ? /* @__PURE__ */ n(sc, { field: e, value: t, onChange: r, path: o, errors: a }) : /* @__PURE__ */ n(re, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: o, scope: d, onChange: (C) => r(C) });
    case "repeater":
      return /* @__PURE__ */ n(oc, { field: e, value: t, onChange: r, path: o, errors: a, label: u, scope: d });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": w,
          "aria-describedby": s,
          maxLength: void 0,
          placeholder: S.placeholder,
          onChange: (C) => r(C.target.value)
        }
      );
  }
}
const ze = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !ze(t)));
function oc({ field: e, value: t, onChange: r, path: c, errors: o, label: a, scope: s = {} }) {
  const { Button: u } = G, d = Array.isArray(t) ? t : [], m = oe([]), g = oe(0);
  for (; m.current.length < d.length; ) m.current.push(g.current++);
  m.current.length = d.length;
  const [$, k] = ae(() => /* @__PURE__ */ new Set()), f = (T, i) => {
    m.current = i, r(T);
  }, b = () => Object.fromEntries((e.fields ?? []).map((T) => [T.handle, T.config?.default !== void 0 ? T.config.default : T.type === "toggle" ? !1 : null])), v = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, E = (T) => /^[aeiou]/i.test(T) ? "an" : "a", x = typeof e.config?.max == "number" ? e.config.max : null, M = (T, i) => T.map((w, S) => S === i - 1 ? T[i] : S === i ? T[i - 1] : w);
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    d.map((T, i) => {
      const w = m.current[i], S = `${c}.${i}`, I = Object.keys(o).some((y) => y === S || y.startsWith(`${S}.`)), C = e.config?.summary_targets, F = typeof C == "string" ? T[C] : null, A = Array.isArray(F) ? F.flatMap((y) => typeof y?.label == "string" && y.label ? [y.label] : []) : [], L = (A.length > 1 ? `${A[0]} +${A.length - 1}` : A[0]) ?? G.cardSummary(le(e.fields ?? [], T, s, te)), V = I || $.has(w) || L === "", j = () => k((y) => {
        const D = new Set(y);
        return V ? D.delete(w) : D.add(w), D;
      }), U = `${S.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ p("div", { className: z("cm:rounded-lg cm:border cm:bg-card", I && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ p(
            "button",
            {
              type: "button",
              "aria-expanded": V,
              "aria-controls": U,
              onClick: j,
              disabled: I || L === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !V && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ p("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  i + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: L || (ze(T) && v ? `${v.charAt(0).toUpperCase()}${v.slice(1)} ${i + 1}` : h("New :item", { item: v ?? a.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            u,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: i === 0,
              "aria-label": h("Move :number up", { number: i + 1 }),
              onClick: () => f(M(d, i), M(m.current, i)),
              children: h("Move up")
            }
          ),
          /* @__PURE__ */ n(
            u,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": h("Remove :number", { number: i + 1 }),
              onClick: () => f(d.filter((y, D) => D !== i), m.current.filter((y, D) => D !== i)),
              children: h("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: U, hidden: !V, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          re,
          {
            fields: e.fields ?? [],
            values: T,
            errors: o,
            pathPrefix: S,
            scope: s,
            onChange: (y) => f(d.map((D, Ve) => Ve === i ? y : D), m.current)
          }
        ) })
      ] }, w);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      u,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: x !== null && d.length >= x,
        onClick: () => {
          const T = g.current++;
          k((i) => new Set(i).add(T)), f([...d, b()], [...m.current, T]);
        },
        children: v ? h(E(v) === "an" ? h("Add an :item") : h("Add a :item"), { item: v }) : h("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function sc({ field: e, value: t, onChange: r, path: c, errors: o }) {
  const { LanguageTabs: a } = G, s = t ?? {}, u = e.fields ?? [], d = String(e.config?.main ?? u[0]?.handle ?? ""), m = (f) => Object.keys(o).some((b) => b === `${c}.${f}` || b.startsWith(`${c}.${f}.`)), [g, $] = ae(() => u.find((f) => m(f.handle))?.handle ?? d), k = (f) => s[f] === null || s[f] === void 0 || s[f] === "";
  return /* @__PURE__ */ n(
    a,
    {
      value: g,
      onValueChange: $,
      label: e.label,
      languages: u.map((f) => ({
        code: f.handle,
        name: f.label,
        main: f.handle === d,
        missing: f.handle !== d && k(f.handle),
        status: m(f.handle) ? { tone: "warning", label: h("Has an error") } : void 0
      })),
      children: (f) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          re,
          {
            fields: u.filter((b) => b.handle === f),
            values: s,
            errors: o,
            pathPrefix: c,
            section: u.find((b) => b.handle === f)?.label ?? null,
            onChange: (b) => r(b)
          }
        )
      )
    }
  );
}
function ac({ form: e, id: t, storageKey: r, footer: c, onProcessing: o }) {
  const { Button: a, Card: s, CardContent: u, CollapsibleCard: d, CollapsibleCardGroup: m, useUnsavedChanges: g } = R, $ = R.cardSummary, { data: k, setData: f, errors: b, processing: v, isDirty: E, ...x } = Q.useForm({ values: e.values }), M = _.useRef(!1), T = () => {
    M.current || (M.current = !0, x[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      M.current = !1;
    } }));
  };
  _.useEffect(() => o?.(v), [v, o]), g(E, T);
  const i = e.fields, w = e.sections?.length ? e.sections : [{ title: null, description: null, fields: i.map((C) => C.handle) }], S = Object.keys(b), I = (C, F = null) => /* @__PURE__ */ n(
    re,
    {
      fields: i.filter((A) => C.includes(A.handle)),
      values: k.values,
      errors: b,
      pathPrefix: "values",
      section: F,
      onChange: (A) => f("values", A)
    }
  );
  return /* @__PURE__ */ p("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (C) => {
    C.preventDefault(), T();
  }, children: [
    b.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: b.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: w.map((C, F) => C.title === null ? /* @__PURE__ */ n(s, { children: /* @__PURE__ */ n(u, { children: I(C.fields) }) }, `untitled-${F}`) : /* @__PURE__ */ n(
      d,
      {
        title: C.title,
        description: C.description ?? void 0,
        summary: $(le(i.filter((A) => C.fields.includes(A.handle)), k.values)) || void 0,
        storageKey: r ? `${r}:${C.title}` : void 0,
        hasErrors: C.fields.some((A) => S.some((H) => H === `values.${A}` || H.startsWith(`values.${A}.`))),
        children: I(C.fields, C.title)
      },
      C.title
    )) }),
    (t === void 0 || c) && /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(a, { type: "submit", disabled: v, children: e.submitLabel }),
      c
    ] })
  ] });
}
function He({ items: e, current: t, label: r = h("Sections") }) {
  const { Link: c } = Q;
  return /* @__PURE__ */ n("nav", { "aria-label": r, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((o) => /* @__PURE__ */ n(
    c,
    {
      href: K(o.href),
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
function ic({ sections: e, current: t, title: r, description: c, primary: o, parent: a, children: s }) {
  me();
  const u = a ? { label: a.label, href: K(a.href) } : void 0;
  return vr([{ label: h("Shop") }, { label: h("Store settings"), href: K("commerce/settings") }, ...u ? [u] : [], { label: r }]), /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(He, { items: e, current: t, label: h("Store settings") }),
    /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Oe, { title: r, description: c, primary: o, back: u }),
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
function lc({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: z("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", be[e] ?? be.neutral), children: t });
}
function mc() {
  Object.assign(Y.components, { AdminCard: Qr, CardFolds: Gr, Chart: Jr, EmptyState: Yr, KpiCard: ec, MoneyInput: Ae, PageHeader: Oe, SchemaFormView: ac, SectionNav: He, SettingsLayout: ic, StatusBadge: lc });
}
We();
mc();
Br();
Sr();
export {
  kc as $,
  Qr as A,
  ae as B,
  Jr as C,
  gc as D,
  Yr as E,
  Ne as F,
  fc as G,
  hc as H,
  bc as I,
  yc as J,
  Mc as K,
  vc as L,
  Ae as M,
  Ge as N,
  xc as O,
  Oe as P,
  Cc as Q,
  _ as R,
  lc as S,
  Re as T,
  Ce as U,
  fr as V,
  Tc as W,
  Er as X,
  $c as Y,
  pc as Z,
  Nc as _,
  K as a,
  dt as a0,
  mt as a1,
  _r as a2,
  it as a3,
  vt as a4,
  at as a5,
  st as a6,
  Dt as a7,
  _t as a8,
  oe as a9,
  yt as aa,
  St as ab,
  kt as ac,
  $t as ad,
  pt as ae,
  Ke as af,
  Ze as ag,
  Xe as ah,
  n as b,
  R as c,
  me as d,
  Y as e,
  Ec as f,
  ec as g,
  te as h,
  Q as i,
  p as j,
  dc as k,
  Sc as l,
  ne as m,
  _c as n,
  ac as o,
  we as p,
  wc as q,
  re as r,
  pe as s,
  h as t,
  vr as u,
  uc as v,
  Fe as w,
  Gr as x,
  z as y,
  ic as z
};
