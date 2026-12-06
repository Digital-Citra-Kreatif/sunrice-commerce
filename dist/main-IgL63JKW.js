const be = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let ee = be;
function Oe(e) {
  ee = { ...be, ...e ?? {} };
}
function te(e, t = ee) {
  const r = e < 0, c = Math.abs(Math.round(e)), i = 10 ** t.decimals, a = Math.floor(c / i).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % i).padStart(t.decimals, "0") : "", b = a + o, d = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${d}${b}` : `${b}${d}${t.symbol}`;
  return r ? `-${m}` : m;
}
const ze = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function Jr(e, t = ee) {
  const r = Math.abs(e) / 10 ** t.decimals;
  if (r < 1e3)
    return te(e, t);
  const c = ze.format(r), i = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${i}${c}` : `${c}${i}${t.symbol}`);
}
function ye(e, t = ee) {
  let r = e.replace(t.symbol, "").replace(/\s/g, "");
  const c = r.startsWith("-");
  r = r.replace(/^-/, "").split(t.thousands).join("");
  const [i, a = ""] = r.split(t.decimal);
  if (!/^\d*$/.test(i) || !/^\d*$/.test(a) || i + a === "")
    return null;
  const o = Number(i || "0") * 10 ** t.decimals + Number(a.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return c ? -o : o;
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
  parseMoney: ye,
  components: {}
};
function He() {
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
const C = globalThis.Sunrice?.modules?.react;
if (!C)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ve = C.Activity, Ue = C.Children, Be = C.Component, We = C.Fragment, qe = C.Profiler, Ke = C.PureComponent, Ze = C.StrictMode, Ge = C.Suspense, Qe = C.ViewTransition, Xe = C.act, Je = C.addTransitionType, Ye = C.cache, et = C.cacheSignal, tt = C.captureOwnerStack, nt = C.cloneElement, rt = C.createContext, ct = C.createElement, ot = C.createRef, st = C.forwardRef, at = C.isValidElement, it = C.lazy, lt = C.memo, mt = C.startTransition, dt = C.unstable_useCacheRefresh, ut = C.use, pt = C.useActionState, gt = C.useCallback, ht = C.useContext, ft = C.useDebugValue, bt = C.useDeferredValue, yt = C.useEffect, vt = C.useEffectEvent, xt = C.useId, St = C.useImperativeHandle, Ct = C.useInsertionEffect, wt = C.useLayoutEffect, Nt = C.useMemo, Tt = C.useOptimistic, kt = C.useReducer, re = C.useRef, oe = C.useState, $t = C.useSyncExternalStore, _t = C.useTransition, Et = C.version, Lt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: Ve,
  Children: Ue,
  Component: Be,
  Fragment: We,
  Profiler: qe,
  PureComponent: Ke,
  StrictMode: Ze,
  Suspense: Ge,
  ViewTransition: Qe,
  act: Xe,
  addTransitionType: Je,
  cache: Ye,
  cacheSignal: et,
  captureOwnerStack: tt,
  cloneElement: nt,
  createContext: rt,
  createElement: ct,
  createRef: ot,
  default: C,
  forwardRef: st,
  isValidElement: at,
  lazy: it,
  memo: lt,
  startTransition: mt,
  unstable_useCacheRefresh: dt,
  use: ut,
  useActionState: pt,
  useCallback: gt,
  useContext: ht,
  useDebugValue: ft,
  useDeferredValue: bt,
  useEffect: yt,
  useEffectEvent: vt,
  useId: xt,
  useImperativeHandle: St,
  useInsertionEffect: Ct,
  useLayoutEffect: wt,
  useMemo: Nt,
  useOptimistic: Tt,
  useReducer: kt,
  useRef: re,
  useState: oe,
  useSyncExternalStore: $t,
  useTransition: _t,
  version: Et
}, Symbol.toStringTag, { value: "Module" })), D = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!D)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
D.App;
D.Deferred;
D.Form;
const Mt = D.Head;
D.InfiniteScroll;
const Dt = D.Link;
D.WhenMounted;
D.WhenVisible;
D.config;
D.createInertiaApp;
D.http;
D.progress;
D.resetLayoutProps;
const Pt = D.router;
D.setLayoutProps;
const It = D.useForm;
D.useFormContext;
D.useHttp;
const At = D.usePage;
D.usePoll;
D.usePrefetch;
D.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ft = l.Badge, Rt = l.Button, jt = l.Card, Ot = l.CardContent, zt = l.CardDescription, Ht = l.CardFooter, Vt = l.CardHeader, Ut = l.cardSummary, Bt = l.CardTitle, Wt = l.Checkbox, qt = l.CodeEditor, Kt = l.CollapsibleCard, Zt = l.CollapsibleCardGroup, Gt = l.Command, Qt = l.CommandEmpty, Xt = l.CommandGroup, Jt = l.CommandInput, Yt = l.CommandItem, en = l.CommandList, tn = l.CommandSeparator, nn = l.DatePicker, rn = l.DeveloperHelp, cn = l.Dialog, on = l.DialogContent, sn = l.DialogDescription, an = l.DialogFooter, ln = l.DialogHeader, mn = l.DialogTitle, dn = l.DialogTrigger, un = l.DropdownMenu, pn = l.DropdownMenuCheckboxItem, gn = l.DropdownMenuContent, hn = l.DropdownMenuItem, fn = l.DropdownMenuLabel, bn = l.DropdownMenuSeparator, yn = l.DropdownMenuTrigger, vn = l.FormSections, xn = l.Input, Sn = l.KeptEditsNotice, Cn = l.Label, wn = l.LanguageTabs, Nn = l.LinkAttributes, Tn = l.LinkSourcePicker, kn = l.MediaPickerInput, $n = l.moveItem, _n = l.PageHeader, En = l.Popover, Ln = l.PopoverAnchor, Mn = l.PopoverContent, Dn = l.PopoverTrigger, Pn = l.registerCommandSource, In = l.RichTextEditor, An = l.Select, Fn = l.SelectContent, Rn = l.SelectItem, jn = l.SelectTrigger, On = l.SelectValue, zn = l.Separator, Hn = l.SettingsLayout, Vn = l.SettingsNav, Un = l.Skeleton, Bn = l.SortableHandle, Wn = l.SortableList, qn = l.Switch, Kn = l.Table, Zn = l.TableBody, Gn = l.TableCell, Qn = l.TableHead, Xn = l.TableHeader, Jn = l.TableRow, Yn = l.Tabs, er = l.TabsContent, tr = l.TabsList, nr = l.TabsTrigger, rr = l.Textarea, cr = l.Tooltip, or = l.TooltipContent, sr = l.TooltipTrigger, ar = l.toast, ir = l.TrashBanner, lr = l.TrashHint, mr = l.TrashTitle, ve = l.useBreadcrumbs, dr = l.useEditLock, ur = l.useTablePreferences, pr = l.useUnsavedChanges, gr = l.ViewingNotice, xe = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Ft,
  Button: Rt,
  Card: jt,
  CardContent: Ot,
  CardDescription: zt,
  CardFooter: Ht,
  CardHeader: Vt,
  CardTitle: Bt,
  Checkbox: Wt,
  CodeEditor: qt,
  CollapsibleCard: Kt,
  CollapsibleCardGroup: Zt,
  Command: Gt,
  CommandEmpty: Qt,
  CommandGroup: Xt,
  CommandInput: Jt,
  CommandItem: Yt,
  CommandList: en,
  CommandSeparator: tn,
  DatePicker: nn,
  DeveloperHelp: rn,
  Dialog: cn,
  DialogContent: on,
  DialogDescription: sn,
  DialogFooter: an,
  DialogHeader: ln,
  DialogTitle: mn,
  DialogTrigger: dn,
  DropdownMenu: un,
  DropdownMenuCheckboxItem: pn,
  DropdownMenuContent: gn,
  DropdownMenuItem: hn,
  DropdownMenuLabel: fn,
  DropdownMenuSeparator: bn,
  DropdownMenuTrigger: yn,
  FormSections: vn,
  Input: xn,
  KeptEditsNotice: Sn,
  Label: Cn,
  LanguageTabs: wn,
  LinkAttributes: Nn,
  LinkSourcePicker: Tn,
  MediaPickerInput: kn,
  PageHeader: _n,
  Popover: En,
  PopoverAnchor: Ln,
  PopoverContent: Mn,
  PopoverTrigger: Dn,
  RichTextEditor: In,
  Select: An,
  SelectContent: Fn,
  SelectItem: Rn,
  SelectTrigger: jn,
  SelectValue: On,
  Separator: zn,
  SettingsLayout: Hn,
  SettingsNav: Vn,
  Skeleton: Un,
  SortableHandle: Bn,
  SortableList: Wn,
  Switch: qn,
  Table: Kn,
  TableBody: Zn,
  TableCell: Gn,
  TableHead: Qn,
  TableHeader: Xn,
  TableRow: Jn,
  Tabs: Yn,
  TabsContent: er,
  TabsList: tr,
  TabsTrigger: nr,
  Textarea: rr,
  Tooltip: cr,
  TooltipContent: or,
  TooltipTrigger: sr,
  TrashBanner: ir,
  TrashHint: lr,
  TrashTitle: mr,
  ViewingNotice: gr,
  cardSummary: Ut,
  moveItem: $n,
  registerCommandSource: Pn,
  toast: ar,
  useBreadcrumbs: ve,
  useEditLock: dr,
  useTablePreferences: ur,
  useUnsavedChanges: pr
}, Symbol.toStringTag, { value: "Module" })), me = 3, Se = () => window.Sunrice, E = Lt, j = xe, Q = {
  router: Pt,
  Link: Dt,
  Head: Mt,
  usePage: At,
  useForm: It
}, Yr = j.toast, hr = ve;
function f(e, t) {
  const r = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof r == "string")
    return r;
  let c = e;
  for (const i of Object.keys(t ?? {}).sort((a, o) => o.length - a.length))
    c = c.replaceAll(`:${i}`, String(t?.[i] ?? ""));
  return c;
}
function Ce() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function Z(e = "") {
  return e.startsWith("/") ? e : Se().adminUrl(e);
}
async function se(e, t = {}) {
  const r = document.querySelector('meta[name="csrf-token"]')?.content, c = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...r ? { "X-CSRF-TOKEN": r } : {}, ...t.headers }
  });
  if (!c.ok)
    throw new Error(`${c.status} ${c.statusText}`);
  return await c.json();
}
function fr(e) {
  const t = Se();
  if (t.version !== me)
    throw new Error(`[commerce] This bundle was built for admin runtime ${me}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [r, c] of Object.entries(e))
    t.registerPageLoader(r, c);
}
const br = {
  "Commerce/Confirmations/Index": () => import("./Index-DqYlRJ5h.js"),
  "Commerce/Customers/Show": () => import("./Show-Dh6Ungbj.js"),
  "Commerce/Dashboard": () => import("./Dashboard-tE1sYalM.js"),
  "Commerce/Inventory/Index": () => import("./Index-Daz9DnBM.js"),
  "Commerce/Loyalty/Show": () => import("./Show-tY76doui.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-DQUA2-3P.js"),
  "Commerce/Marketing/Report": () => import("./Report-BtnI8kpX.js"),
  "Commerce/Orders/Editor": () => import("./Editor-DgmLyUnz.js"),
  "Commerce/Orders/Show": () => import("./Show-CXOzoKvW.js"),
  "Commerce/Products/Index": () => import("./Index-DTyQ4IbX.js"),
  "Commerce/Products/Import": () => import("./Import-CEFrrKmF.js"),
  "Commerce/Reports/Show": () => import("./Show-6I-niu-j.js"),
  "Commerce/Settings/Section": () => import("./Section-iITX6YcS.js"),
  "Commerce/Settings/Emails": () => import("./Emails-dR7c21nL.js"),
  "Commerce/Settings/Features": () => import("./Features-CDW7NCeJ.js"),
  "Commerce/Settings/Payments": () => import("./Payments-DuXajQwL.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-DSO1lum0.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-BB99TcB1.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-YcT_s_7n.js")
};
function yr() {
  fr(br);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const vr = X.Fragment, n = X.jsx, p = X.jsxs;
X.jsx;
const de = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function we(e, t) {
  const r = e.condition;
  if (!r) return !0;
  const c = "rules" in r ? r.rules : [r];
  if (c.length === 0) return !0;
  const i = c.map((a) => {
    const o = t?.[a.field], b = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), d = (Array.isArray(o) ? o : [o]).map(de).includes(de(a.value));
    return a.operator === "equals" ? d : a.operator === "not_equals" ? !d : a.operator === "filled" ? b : !b;
  });
  return "rules" in r && r.match === "any" ? i.includes(!0) : !i.includes(!1);
}
function ae(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((r) => {
    if (typeof r != "object" || r === null) return { value: String(r), label: String(r) };
    const c = r, i = typeof c.hint == "string" && c.hint !== "" ? c.hint : void 0;
    return { value: String(c.value), label: String(c.label ?? c.value), ...i ? { hint: i } : {} };
  }) : [];
}
function ec(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function xr(e, t) {
  const r = {};
  for (const [c, i] of Object.entries(e))
    c === t ? r[""] = i : c.startsWith(`${t}.`) && (r[c.slice(t.length + 1)] = i);
  return r;
}
function Sr(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", Ne = "__empty", Te = (e) => e === "" ? Ne : e;
function Cr(e, t) {
  return e == null || e === "" && !t.some((r) => r.value === "") ? q : Te(String(e));
}
function wr(e, t) {
  return e === q ? null : e === Ne ? "" : t ? Number(e) : e;
}
const Nr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function ie(e, t, r = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const i = { ...r, ...t };
  return e.filter((a) => we(a, i) && !Nr.has(a.type) && !a.config?.secret).flatMap((a) => {
    const o = t[a.handle];
    if (a.type === "group") return ie(a.fields ?? [], o, i, c);
    if (a.type === "commerce_region") {
      const u = o && typeof o == "object" ? o.label : null;
      return typeof u == "string" && u !== "" ? [u] : [];
    }
    const b = typeof a.config?.summary_prefix == "string" ? a.config.summary_prefix : "", d = typeof a.config?.summary_suffix == "string" ? a.config.summary_suffix : "", m = a.type === "commerce_money" && typeof o == "number" ? c(o) : o;
    if (a.type === "commerce_money" || (b || d) && o !== null && o !== void 0 && o !== "")
      return [m == null || m === "" ? m : `${b}${String(m)}${d}`];
    if (a.type === "select" || a.type === "commerce_choices") {
      const u = ae(a), $ = (N) => u.find((g) => g.value === String(N))?.label ?? N;
      return [Array.isArray(o) ? o.map($).join(", ") : o == null ? o : $(o)];
    }
    return [o];
  });
}
function ke(e) {
  var t, r, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var i = e.length;
    for (t = 0; t < i; t++) e[t] && (r = ke(e[t])) && (c && (c += " "), c += r);
  } else for (r in e) e[r] && (c && (c += " "), c += r);
  return c;
}
function Tr() {
  for (var e, t, r = 0, c = "", i = arguments.length; r < i; r++) (e = arguments[r]) && (t = ke(e)) && (c && (c += " "), c += t);
  return c;
}
function z(...e) {
  return Tr(e);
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
const tc = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), nc = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), rc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), cc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), oc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), sc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), ac = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), ic = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), kr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), lc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) });
function $r(e, t) {
  const r = e.trim();
  return t ? r.toUpperCase() : r;
}
function _r(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((r) => String(r).trim()).filter((r) => r !== "");
}
function $e({ field: e, value: t, onChange: r, errors: c, id: i, describedBy: a }) {
  const { Button: o, Popover: b, PopoverAnchor: d, PopoverContent: m, PopoverTrigger: u, Command: $, CommandEmpty: N, CommandInput: g, CommandItem: v, CommandList: k } = j, L = e.config ?? {}, w = ae(e), M = L.creatable !== !1, T = L.uppercase === !0, s = _r(t), [S, x] = E.useState(!1), [A, y] = E.useState(""), F = (h) => w.find((I) => I.value === h), P = (h) => F(h)?.label ?? h, H = (h) => w.filter((I) => I.label.toLowerCase() === P(h).toLowerCase()).length > 1, _ = $r(A, T), V = _ === "" || w.some((h) => h.value.toLowerCase() === _.toLowerCase() || h.label.toLowerCase() === _.toLowerCase()), R = (h) => r(s.includes(h) ? s.filter((I) => I !== h) : [...s, h]), U = () => {
    _ !== "" && !s.includes(_) && r([...s, _]), y("");
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ p(b, { open: S, onOpenChange: (h) => {
      x(h), h || y("");
    }, children: [
      /* @__PURE__ */ n(d, { asChild: !0, children: /* @__PURE__ */ p("div", { className: z(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        s.map((h) => /* @__PURE__ */ p("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          P(h),
          H(h) && F(h)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: F(h)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": f("Remove :name", { name: P(h) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => R(h),
              children: /* @__PURE__ */ n(kr, { className: "cm:size-3" })
            }
          )
        ] }, h)),
        /* @__PURE__ */ n(u, { asChild: !0, children: /* @__PURE__ */ p(
          "button",
          {
            id: i,
            type: "button",
            role: "combobox",
            "aria-expanded": S,
            "aria-invalid": !!c?.[""],
            "aria-describedby": a,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: s.length === 0 ? String(L.placeholder ?? f("Choose…")) : f("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ p($, { children: [
        /* @__PURE__ */ n(g, { placeholder: typeof L.input_placeholder == "string" ? L.input_placeholder : f(M ? "Search or add…" : "Search…"), value: A, onValueChange: y }),
        /* @__PURE__ */ p(k, { children: [
          /* @__PURE__ */ n(N, { children: M && w.length === 0 ? f("Type to add.") : f(M && _ !== "" ? "Not in the list." : "Nothing found.") }),
          M && !V && !s.includes(_) && /* @__PURE__ */ n(v, { value: `__add ${_}`, keywords: [A], onSelect: U, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: f("Add “:value”", { value: _ }) }) }),
          [...w, ...s.filter((h) => !w.some((I) => I.value === h)).map((h) => ({ value: h, label: h }))].map((h) => /* @__PURE__ */ p(v, { value: `${h.label} ${h.hint ?? ""} ${h.value}`, onSelect: () => {
            R(h.value), y("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4", s.includes(h.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: h.label }),
            h.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: h.hint })
          ] }, h.value))
        ] })
      ] }) })
    ] }),
    s.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => r([]), children: f("Clear all") }) })
  ] });
}
const _e = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let K = { weight: "g", dimension: "mm" };
function Er(e) {
  K = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : K.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : K.dimension
  };
}
const mc = () => K.weight, dc = () => K.dimension;
function uc(e, t) {
  return e === null ? "" : String(Number((e / _e[t]).toFixed(6)));
}
function pc(e, t) {
  const r = e.trim().replace(",", ".");
  if (r === "") return null;
  const c = Number(r);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * _e[t])) : null;
}
function ce(e, t) {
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
    }).formatToParts(r).map((i) => [i.type, i.value]));
  } catch {
    return ce(e);
  }
  return `${c.year}-${c.month}-${c.day}T${c.hour === "24" ? "00" : c.hour}:${c.minute}`;
}
function ue(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let W = {};
function Lr(e, t, r) {
  W = { timeZone: e || void 0, label: t || void 0, locale: r || void 0 };
}
function Ee(e, t, r, c = W.timeZone, i = W.label) {
  if (!e) return "—";
  const a = new Date(e);
  if (Number.isNaN(a.getTime())) return "—";
  let o;
  try {
    o = new Intl.DateTimeFormat(W.locale, { ...t, timeZone: c }).format(a);
  } catch {
    o = new Intl.DateTimeFormat(W.locale, t).format(a);
  }
  return r && i ? `${o} ${i}` : o;
}
function gc(e, t, r) {
  return Ee(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, W.timeZone, W.label);
}
function hc(e, t, r = { dateStyle: "medium" }) {
  return Ee(e, r, !1, W.timeZone);
}
function le() {
  const { props: e } = Q.usePage(), t = e.commerce ?? {};
  return Oe(t.currency), Er(t.units), Lr(t.timezone, t.timezone_label, Ce()), t;
}
function Le({ value: e, onChange: t, id: r }) {
  const { Input: c, Label: i } = j, { timezone: a, timezone_label: o } = le(), b = o ? ` (${o})` : "", d = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ p(i, { htmlFor: `${r}-start`, children: [
          f("Starts"),
          b
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-start`,
            type: "datetime-local",
            value: ce(d.start, a),
            onChange: (m) => t({ ...d, start: ue(m.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ p(i, { htmlFor: `${r}-end`, children: [
          f("Ends"),
          b
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-end`,
            type: "datetime-local",
            value: ce(d.end, a),
            onChange: (m) => t({ ...d, end: ue(m.target.value) })
          }
        )
      ] })
    ] }),
    a && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: f("Store time: :zone, as the shop shows it.", { zone: o && o !== a ? `${o} (${a.replace(/_/g, " ")})` : a.replace(/_/g, " ") }) })
  ] });
}
function Mr({ field: e, id: t, value: r, errors: c, onChange: i }) {
  const { Button: a, MediaPickerInput: o, SortableList: b, SortableHandle: d } = j, m = Array.isArray(r) ? r : [], [u, $] = E.useState({}), [N, g] = E.useState(!1), v = m.filter((w) => !u[w]).join(","), k = typeof e.config?.max == "number" ? e.config.max : null;
  E.useEffect(() => {
    if (!v) return;
    const w = new AbortController(), M = new URLSearchParams();
    return v.split(",").forEach((T) => M.append("ids[]", T)), se(`${Z("media/picker")}?${M}`, { signal: w.signal }).then(({ items: T }) => {
      w.signal.aborted || ($((s) => ({ ...s, ...Object.fromEntries(T.map((S) => [S.id, S])) })), g(!1));
    }).catch(() => {
      w.signal.aborted || g(!0);
    }), () => w.abort();
  }, [v]);
  const L = (w) => u[w]?.title || u[w]?.filename || f("Image #:id", { id: w });
  return /* @__PURE__ */ p("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(b, { items: m, getId: String, getLabel: L, onReorder: i, className: "cm:grid cm:gap-2", children: (w, { handle: M }) => /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(d, { ...M, label: f("Move :name", { name: L(w) }) }),
      u[w]?.thumbnail && /* @__PURE__ */ n("img", { src: u[w].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: L(w) }),
      m[0] === w && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: f("Cover") }),
      /* @__PURE__ */ n(
        a,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": f("Remove :name", { name: L(w) }),
          onClick: () => i(m.filter((T) => T !== w)),
          children: f("Remove")
        }
      )
    ] }) }),
    (k === null || m.length < k) && /* @__PURE__ */ n(
      o,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: k === null ? null : k - m.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (w) => i(Array.from(/* @__PURE__ */ new Set([...m, ...w ?? []])))
      }
    ),
    N && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: f("Image previews could not be loaded.") })
  ] });
}
function Me({
  value: e,
  onChange: t,
  id: r,
  placeholder: c,
  allowNull: i = !0,
  invalid: a
}) {
  const { Input: o } = j, b = (N) => N == null ? "" : te(N).replace(/^[^\d-]+|[^\d]+$/g, ""), [d, m] = E.useState(b(e)), [u, $] = E.useState(!1);
  return E.useEffect(() => {
    u || m(b(e));
  }, [e, u]), /* @__PURE__ */ n(
    o,
    {
      id: r,
      inputMode: "decimal",
      value: d,
      placeholder: c,
      "aria-invalid": a || void 0,
      onFocus: () => $(!0),
      onChange: (N) => {
        m(N.target.value);
        const g = N.target.value.trim() === "" ? i ? null : 0 : ye(N.target.value);
        (g !== null || N.target.value.trim() === "") && t(g);
      },
      onBlur: () => {
        $(!1), m(b(e));
      }
    }
  );
}
function De({ field: e, value: t, onChange: r, errors: c, id: i }) {
  return le(), /* @__PURE__ */ n(
    Me,
    {
      id: i,
      value: t,
      onChange: r,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!c?.[""]
    }
  );
}
const pe = [
  { key: "province_code", label: f("Province") },
  { key: "city_code", label: f("City / regency") },
  { key: "district_code", label: f("District") },
  { key: "village_code", label: f("Village") }
], Dr = { province: 1, city: 2, district: 3, village: 4 }, J = /* @__PURE__ */ new Map();
function Pr(e, t) {
  const r = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return J.has(r) || J.set(r, se(r).then((c) => c.data).catch(() => (J.delete(r), []))), J.get(r);
}
function Pe({ field: e, value: t, onChange: r, id: c }) {
  const { Label: i, Select: a, SelectTrigger: o, SelectValue: b, SelectContent: d, SelectItem: m } = j, u = e.config ?? {}, $ = String(u.api ?? ""), N = Dr[u.depth ?? "district"] ?? 3, g = u.country_options ?? [], v = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, k = pe.slice(0, N), [L, w] = E.useState({}), M = [null, v.province_code, v.city_code, v.district_code];
  E.useEffect(() => {
    v.country !== "ID" || !$ || k.forEach((s, S) => {
      const x = M[S];
      S > 0 && !x || Pr($, x).then((A) => w((y) => ({ ...y, [s.key]: A })));
    });
  }, [$, v.country, v.province_code, v.city_code, v.district_code]);
  const T = (s, S) => {
    const x = { ...v };
    x[k[s].key] = S || null, pe.slice(s + 1).forEach((y) => {
      x[y.key] = null;
    });
    const A = k.slice(0, s + 1).map((y) => (L[y.key] ?? []).find((F) => F.code === x[y.key])?.name).filter((y) => !!y);
    x.label = A.length > 0 ? A.reverse().join(", ") : null, r(x);
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    g.length > 0 && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(i, { htmlFor: `${c}-country`, children: f("Country") }),
      /* @__PURE__ */ p(
        a,
        {
          value: v.country,
          onValueChange: (s) => r({ country: s, province_code: null, city_code: null, district_code: null, village_code: null, label: s === "ID" ? null : g.find((S) => S.value === s)?.label ?? s }),
          children: [
            /* @__PURE__ */ n(o, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(b, {}) }),
            /* @__PURE__ */ n(d, { children: g.map((s) => /* @__PURE__ */ n(m, { value: s.value, children: s.label }, s.value)) })
          ]
        }
      )
    ] }),
    v.country === "ID" && k.map((s, S) => /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(i, { htmlFor: `${c}-${s.key}`, children: s.label }),
      /* @__PURE__ */ p(
        a,
        {
          value: v[s.key] ?? q,
          disabled: S > 0 && !M[S],
          onValueChange: (x) => T(S, x === q ? "" : x),
          children: [
            /* @__PURE__ */ n(o, { id: `${c}-${s.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(b, { placeholder: f("Choose…") }) }),
            /* @__PURE__ */ p(d, { children: [
              /* @__PURE__ */ n(m, { value: q, children: f("Choose…") }),
              (L[s.key] ?? []).map((x) => /* @__PURE__ */ n(m, { value: x.code, children: x.name }, x.code))
            ] })
          ]
        }
      )
    ] }, s.key))
  ] });
}
function Ie({ field: e, value: t, onChange: r, id: c }) {
  const { Input: i, Badge: a } = j, o = e.config ?? {}, b = o.single === !0, d = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", m = Array.isArray(t) ? t : [], [u, $] = E.useState(""), [N, g] = E.useState([]), [v, k] = E.useState(!1), [L, w] = E.useState(null);
  E.useEffect(() => {
    if (!v) return;
    const s = new URLSearchParams({ q: u });
    (o.types ?? []).forEach((x) => s.append("types[]", x)), (o.taxonomies ?? []).forEach((x) => s.append("taxonomies[]", x));
    const S = setTimeout(() => se(`${o.api}?${s}`).then((x) => {
      g(x.data), w(u);
    }).catch(() => {
      g([]), w(u);
    }), 200);
    return () => clearTimeout(S);
  }, [u, v]);
  const M = (s) => m.some((S) => S.type === s.type && S.id === s.id), T = { product: f("Product"), variant: f("Variant"), term: f("Category/brand") };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((s) => /* @__PURE__ */ p(a, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ p("span", { className: "cm:text-muted-foreground", children: [
        T[s.type],
        ":"
      ] }),
      " ",
      s.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": f("Remove :name", { name: s.label }), onClick: () => r(m.filter((S) => !(S.type === s.type && S.id === s.id))), children: "×" })
    ] }, `${s.type}:${s.id}`)) }),
    /* @__PURE__ */ p("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        i,
        {
          id: c,
          value: u,
          placeholder: d ? f("Search products…") : o.types && o.types.every((s) => s !== "term") ? f("Search products, variants or SKUs…") : f("Search products, SKUs, categories, brands…"),
          onFocus: () => k(!0),
          onClick: () => k(!0),
          onKeyDown: (s) => {
            s.key === "Escape" && v && (s.preventDefault(), k(!1));
          },
          onBlur: () => setTimeout(() => k(!1), 150),
          onChange: (s) => {
            $(s.target.value), k(!0);
          }
        }
      ),
      v && N.length === 0 && u.trim() !== "" && L === u && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: f("No matches for “:query”.", { query: u.trim() }) }),
      v && N.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((s) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          disabled: M(s),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (S) => S.preventDefault(),
          onClick: () => {
            const S = { type: s.type, id: s.id, label: s.label };
            r(b ? [S] : [...m, S]), $(""), k(!1);
          },
          children: [
            /* @__PURE__ */ p("span", { children: [
              s.label,
              s.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: s.hint })
            ] }),
            /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: s.group })
          ]
        }
      ) }, `${s.type}:${s.id}`)) })
    ] })
  ] });
}
const Ir = E.lazy(() => import("./ProductEditor-DumAmYZk.js")), Ar = (e) => E.createElement(E.Suspense, { fallback: null }, E.createElement(Ir, e)), Fr = {
  commerce_money: De,
  commerce_datetime_range: Le,
  commerce_region: Pe,
  commerce_targets: Ie,
  commerce_product: Ar,
  commerce_gallery: Mr,
  commerce_choices: $e
};
function Rr() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Fr).forEach(([t, r]) => e.registerFieldInput(t, r)));
}
const jr = E.lazy(() => import("./ChartImpl-CUZv8XOk.js"));
function Or(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(E.Suspense, { fallback: t, children: /* @__PURE__ */ n(jr, { ...e }) });
}
function zr({ title: e, description: t, action: r }) {
  return /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    r && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: r })
  ] });
}
function fc({ className: e }) {
  const { Card: t, CardContent: r } = j;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ p(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function Hr({ kpi: e, className: t }) {
  const { Card: r, CardContent: c } = j, { Link: i } = Q, a = e.change ?? null, o = /* @__PURE__ */ p(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    a !== null && /* @__PURE__ */ p(
      "span",
      {
        className: z("cm:text-xs cm:font-medium", a > 0 ? "cm:text-emerald-600" : a < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: f("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: a > 0 ? "▲" : a < 0 ? "▼" : "•" }),
          " ",
          Math.abs(a).toLocaleString(Ce(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ p("span", { className: "cm:sr-only", children: [
            " ",
            a > 0 ? f("up from the previous period") : a < 0 ? f("down from the previous period") : f("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(r, { className: t, children: e.href ? /* @__PURE__ */ n(i, { href: Z(e.href), className: "cm:block", children: o }) : o });
}
function Ae({ title: e, description: t, actions: r, primary: c, menu: i, back: a, children: o }) {
  const { Head: b } = Q, { PageHeader: d } = j;
  return /* @__PURE__ */ p(vr, { children: [
    /* @__PURE__ */ n(b, { title: e }),
    /* @__PURE__ */ n(d, { title: e, description: t, actions: r, primary: c, menu: i?.length ? i : void 0, back: a, children: o })
  ] });
}
function Vr(e, t, r, c) {
  const i = e.slice(0, r), a = e.slice(c), o = i !== "" && !/\s$/.test(i) ? " " : "", b = a !== "" && !/^[\s.,!?;:)]/.test(a) ? " " : "", d = `${o}${t}${b}`;
  return { text: i + d + a, caret: i.length + d.length };
}
function Ur({ id: e, value: t, onChange: r, tokens: c, multiline: i, invalid: a, describedBy: o, maxLength: b }) {
  const { Input: d, Textarea: m } = j, u = E.useRef(null), $ = (g) => {
    const v = u.current, k = v?.selectionStart ?? t.length, L = v?.selectionEnd ?? t.length, w = Vr(t, g, k, L);
    r(w.text), requestAnimationFrame(() => {
      v?.focus(), v?.setSelectionRange(w.caret, w.caret);
    });
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      i ? m : d,
      {
        ref: u,
        id: e,
        value: t,
        rows: i ? 4 : void 0,
        maxLength: b,
        "aria-invalid": a,
        "aria-describedby": o,
        onChange: (g) => r(g.target.value)
      }
    ),
    /* @__PURE__ */ p("div", { role: "group", "aria-label": f("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: f("Insert:") }),
      c.map((g) => {
        const v = t.includes(g.value);
        return /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            title: g.value,
            "aria-pressed": v,
            onMouseDown: (k) => k.preventDefault(),
            onClick: () => $(g.value),
            className: z(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              v ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              v && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
              g.label
            ]
          },
          g.value
        );
      })
    ] })
  ] });
}
const G = xe, Br = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: De,
  commerce_datetime_range: Le,
  commerce_region: Pe,
  commerce_targets: Ie,
  commerce_choices: $e
}, ge = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ne({ fields: e, values: t, onChange: r, errors: c = {}, pathPrefix: i = "values", section: a, scope: o = {} }) {
  const b = e, d = c, m = { ...o, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: b.filter((u) => we(u, m)).map((u) => /* @__PURE__ */ n("div", { className: z(
    "cm:min-w-0",
    ge[u.width ?? 100] ?? ge[100],
    // A switch beside an input sits level with the input, not its label.
    u.type === "toggle" && (u.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    Wr,
    {
      field: u,
      value: t?.[u.handle],
      path: `${i}.${u.handle}`,
      errors: d,
      hideLabel: !!a && u.label === a,
      scope: m,
      onChange: ($) => r({ ...t, [u.handle]: $ })
    }
  ) }, u.handle)) });
}
function Wr({ field: e, value: t, onChange: r, path: c, errors: i, hideLabel: a = !1, scope: o = {} }) {
  const { Label: b } = G, d = c.replace(/[^A-Za-z0-9_-]+/g, "-"), m = i[c], u = e.instructions ? `${d}-help` : void 0, $ = [u, m ? `${d}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, g = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ p("div", { role: "group", "aria-labelledby": a ? void 0 : `${d}-label`, "aria-label": a ? N : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !a && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${d}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(he, { field: e, value: t, onChange: r, id: d, path: c, errors: i, describedBy: $, label: N, scope: o }),
    a && u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !g && /* @__PURE__ */ p(b, { htmlFor: e.type === "repeater" ? void 0 : d, id: `${d}-label`, className: a ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(he, { field: e, value: t, onChange: r, id: d, path: c, errors: i, describedBy: $, label: N, scope: o }),
    u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function he({ field: e, value: t, onChange: r, id: c, path: i, errors: a, describedBy: o, label: b, scope: d = {} }) {
  const { Input: m, Textarea: u, Switch: $, Label: N, MediaPickerInput: g, RichTextEditor: v, Checkbox: k, Select: L, SelectTrigger: w, SelectValue: M, SelectContent: T, SelectItem: s } = G, S = a[i] !== void 0, x = e.config ?? {}, A = Br[e.type];
  if (A)
    return /* @__PURE__ */ n(A, { field: e, value: t, onChange: r, errors: xr(a, i), id: c, describedBy: o });
  if (Array.isArray(x.tokens) && x.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      Ur,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: r,
        tokens: x.tokens,
        multiline: e.type === "textarea",
        invalid: S,
        describedBy: o,
        maxLength: typeof x.max == "number" ? x.max : void 0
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
          "aria-invalid": S,
          "aria-describedby": o,
          onChange: (y) => r(y.target.value)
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
          "aria-invalid": S,
          "aria-describedby": o,
          min: x.min,
          max: x.max,
          step: x.step ?? "any",
          onChange: (y) => r(Sr(y.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": S,
          "aria-describedby": o,
          onChange: (y) => r(y.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n($, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (y) => r(y) }),
        /* @__PURE__ */ n(N, { htmlFor: c, children: b })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const y = ae(e), F = e.type !== "select";
      if (x.multiple === !0) {
        const _ = (Array.isArray(t) ? t : []).map(String), V = (R, U) => {
          const h = U ? [..._, R] : _.filter((I) => I !== R);
          r(F ? h.map(Number) : h);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: y.map((R) => /* @__PURE__ */ p("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(k, { checked: _.includes(R.value), onCheckedChange: (U) => V(R.value, U === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const P = Array.isArray(t) ? t[0] : t, H = Cr(P, y);
      return /* @__PURE__ */ p(L, { value: H, onValueChange: (_) => r(wr(_, F)), children: [
        /* @__PURE__ */ n(w, { id: c, className: "cm:w-full", "aria-invalid": S, "aria-describedby": o, children: /* @__PURE__ */ n(M, { placeholder: "—" }) }),
        /* @__PURE__ */ p(T, { children: [
          (!e.required || H === q) && /* @__PURE__ */ n(s, { value: q, children: "—" }),
          y.map((_) => /* @__PURE__ */ p(s, { value: Te(_.value), children: [
            _.label,
            _.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: _.hint })
          ] }, _.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ n(
        g,
        {
          id: c,
          value: t ?? null,
          multiple: x.multiple === !0,
          max: x.max,
          invalid: S,
          types: Array.isArray(x.types) ? x.types : x.image_only ? ["image"] : void 0,
          onChange: (y) => r(y)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        v,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: S,
          labelledBy: `${c}-label`,
          onChange: (y) => r(y ?? "")
        }
      );
    case "group":
      return x.per_language === !0 ? /* @__PURE__ */ n(Kr, { field: e, value: t, onChange: r, path: i, errors: a }) : /* @__PURE__ */ n(ne, { fields: e.fields ?? [], values: t ?? {}, errors: a, pathPrefix: i, scope: d, onChange: (y) => r(y) });
    case "repeater":
      return /* @__PURE__ */ n(qr, { field: e, value: t, onChange: r, path: i, errors: a, label: b, scope: d });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": S,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: x.placeholder,
          onChange: (y) => r(y.target.value)
        }
      );
  }
}
const Fe = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Fe(t)));
function qr({ field: e, value: t, onChange: r, path: c, errors: i, label: a, scope: o = {} }) {
  const { Button: b } = G, d = Array.isArray(t) ? t : [], m = re([]), u = re(0);
  for (; m.current.length < d.length; ) m.current.push(u.current++);
  m.current.length = d.length;
  const [$, N] = oe(() => /* @__PURE__ */ new Set()), g = (T, s) => {
    m.current = s, r(T);
  }, v = () => Object.fromEntries((e.fields ?? []).map((T) => [T.handle, T.config?.default !== void 0 ? T.config.default : T.type === "toggle" ? !1 : null])), k = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, L = (T) => /^[aeiou]/i.test(T) ? "an" : "a", w = typeof e.config?.max == "number" ? e.config.max : null, M = (T, s) => T.map((S, x) => x === s - 1 ? T[s] : x === s ? T[s - 1] : S);
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    d.map((T, s) => {
      const S = m.current[s], x = `${c}.${s}`, A = Object.keys(i).some((h) => h === x || h.startsWith(`${x}.`)), y = e.config?.summary_targets, F = typeof y == "string" ? T[y] : null, P = Array.isArray(F) ? F.flatMap((h) => typeof h?.label == "string" && h.label ? [h.label] : []) : [], _ = (P.length > 1 ? `${P[0]} +${P.length - 1}` : P[0]) ?? G.cardSummary(ie(e.fields ?? [], T, o, te)), V = A || $.has(S) || _ === "", R = () => N((h) => {
        const I = new Set(h);
        return V ? I.delete(S) : I.add(S), I;
      }), U = `${x.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ p("div", { className: z("cm:rounded-lg cm:border cm:bg-card", A && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ p(
            "button",
            {
              type: "button",
              "aria-expanded": V,
              "aria-controls": U,
              onClick: R,
              disabled: A || _ === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !V && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ p("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  s + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: _ || (Fe(T) && k ? `${k.charAt(0).toUpperCase()}${k.slice(1)} ${s + 1}` : f("New :item", { item: k ?? a.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            b,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: s === 0,
              "aria-label": f("Move :number up", { number: s + 1 }),
              onClick: () => g(M(d, s), M(m.current, s)),
              children: f("Move up")
            }
          ),
          /* @__PURE__ */ n(
            b,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": f("Remove :number", { number: s + 1 }),
              onClick: () => g(d.filter((h, I) => I !== s), m.current.filter((h, I) => I !== s)),
              children: f("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: U, hidden: !V, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ne,
          {
            fields: e.fields ?? [],
            values: T,
            errors: i,
            pathPrefix: x,
            scope: o,
            onChange: (h) => g(d.map((I, je) => je === s ? h : I), m.current)
          }
        ) })
      ] }, S);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      b,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: w !== null && d.length >= w,
        onClick: () => {
          const T = u.current++;
          N((s) => new Set(s).add(T)), g([...d, v()], [...m.current, T]);
        },
        children: k ? f(L(k) === "an" ? f("Add an :item") : f("Add a :item"), { item: k }) : f("Add :item", { item: a.toLowerCase() })
      }
    ) })
  ] });
}
function Kr({ field: e, value: t, onChange: r, path: c, errors: i }) {
  const { LanguageTabs: a } = G, o = t ?? {}, b = e.fields ?? [], d = String(e.config?.main ?? b[0]?.handle ?? ""), m = (g) => Object.keys(i).some((v) => v === `${c}.${g}` || v.startsWith(`${c}.${g}.`)), [u, $] = oe(() => b.find((g) => m(g.handle))?.handle ?? d), N = (g) => o[g] === null || o[g] === void 0 || o[g] === "";
  return /* @__PURE__ */ n(
    a,
    {
      value: u,
      onValueChange: $,
      label: e.label,
      languages: b.map((g) => ({
        code: g.handle,
        name: g.label,
        main: g.handle === d,
        missing: g.handle !== d && N(g.handle),
        status: m(g.handle) ? { tone: "warning", label: f("Has an error") } : void 0
      })),
      children: (g) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ne,
          {
            fields: b.filter((v) => v.handle === g),
            values: o,
            errors: i,
            pathPrefix: c,
            section: b.find((v) => v.handle === g)?.label ?? null,
            onChange: (v) => r(v)
          }
        )
      )
    }
  );
}
function Zr({ form: e, id: t, storageKey: r, footer: c, onProcessing: i }) {
  const { Button: a, Card: o, CardContent: b, CollapsibleCard: d, CollapsibleCardGroup: m, useUnsavedChanges: u } = j, $ = j.cardSummary, { data: N, setData: g, errors: v, processing: k, isDirty: L, ...w } = Q.useForm({ values: e.values }), M = E.useRef(!1), T = () => {
    M.current || (M.current = !0, w[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      M.current = !1;
    } }));
  };
  E.useEffect(() => i?.(k), [k, i]), u(L, T);
  const s = e.fields, S = e.sections?.length ? e.sections : [{ title: null, description: null, fields: s.map((y) => y.handle) }], x = Object.keys(v), A = (y, F = null) => /* @__PURE__ */ n(
    ne,
    {
      fields: s.filter((P) => y.includes(P.handle)),
      values: N.values,
      errors: v,
      pathPrefix: "values",
      section: F,
      onChange: (P) => g("values", P)
    }
  );
  return /* @__PURE__ */ p("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (y) => {
    y.preventDefault(), T();
  }, children: [
    v.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: v.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: S.map((y, F) => y.title === null ? /* @__PURE__ */ n(o, { children: /* @__PURE__ */ n(b, { children: A(y.fields) }) }, `untitled-${F}`) : /* @__PURE__ */ n(
      d,
      {
        title: y.title,
        description: y.description ?? void 0,
        summary: $(ie(s.filter((P) => y.fields.includes(P.handle)), N.values)) || void 0,
        storageKey: r ? `${r}:${y.title}` : void 0,
        hasErrors: y.fields.some((P) => x.some((H) => H === `values.${P}` || H.startsWith(`values.${P}.`))),
        children: A(y.fields, y.title)
      },
      y.title
    )) }),
    (t === void 0 || c) && /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(a, { type: "submit", disabled: k, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Re({ items: e, current: t, label: r = f("Sections") }) {
  const { Link: c } = Q;
  return /* @__PURE__ */ n("nav", { "aria-label": r, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((i) => /* @__PURE__ */ n(
    c,
    {
      href: Z(i.href),
      "aria-current": i.key === t ? "page" : void 0,
      className: z(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        i.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: i.label
    },
    i.key
  )) });
}
function Gr({ sections: e, current: t, title: r, description: c, primary: i, parent: a, children: o }) {
  le();
  const b = a ? { label: a.label, href: Z(a.href) } : void 0;
  return hr([{ label: f("Shop") }, { label: f("Store settings"), href: Z("commerce/settings") }, ...b ? [b] : [], { label: r }]), /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Re, { items: e, current: t, label: f("Store settings") }),
    /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Ae, { title: r, description: c, primary: i, back: b }),
      o
    ] })
  ] });
}
const fe = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function Qr({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: z("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", fe[e] ?? fe.neutral), children: t });
}
function Xr() {
  Object.assign(Y.components, { Chart: Or, EmptyState: zr, KpiCard: Hr, MoneyInput: Me, PageHeader: Ae, SchemaFormView: Zr, SectionNav: Re, SettingsLayout: Gr, StatusBadge: Qr });
}
He();
Xr();
Rr();
yr();
export {
  Tr as $,
  rc as A,
  nc as B,
  Or as C,
  cc as D,
  zr as E,
  vr as F,
  oc as G,
  sc as H,
  We as I,
  ac as J,
  fc as K,
  ic as L,
  Me as M,
  ur as N,
  uc as O,
  Ae as P,
  pc as Q,
  E as R,
  Qr as S,
  Ie as T,
  xe as U,
  ec as V,
  mc as W,
  kr as X,
  dc as Y,
  at as Z,
  st as _,
  Z as a,
  ct as a0,
  ht as a1,
  rt as a2,
  nt as a3,
  Lt as a4,
  Nt as a5,
  re as a6,
  gt as a7,
  yt as a8,
  St as a9,
  wt as aa,
  lt as ab,
  Ue as ac,
  Be as ad,
  Ke as ae,
  n as b,
  j as c,
  le as d,
  Y as e,
  hc as f,
  Hr as g,
  te as h,
  Q as i,
  p as j,
  Jr as k,
  lc as l,
  se as m,
  gc as n,
  Zr as o,
  Ce as p,
  ne as q,
  ue as r,
  Yr as s,
  f as t,
  hr as u,
  Pe as v,
  z as w,
  Gr as x,
  oe as y,
  tc as z
};
