const be = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let ee = be;
function Oe(e) {
  ee = { ...be, ...e ?? {} };
}
function te(e, t = ee) {
  const r = e < 0, c = Math.abs(Math.round(e)), a = 10 ** t.decimals, s = Math.floor(c / a).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(c % a).padStart(t.decimals, "0") : "", b = s + o, d = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${d}${b}` : `${b}${d}${t.symbol}`;
  return r ? `-${m}` : m;
}
const ze = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function Jr(e, t = ee) {
  const r = Math.abs(e) / 10 ** t.decimals;
  if (r < 1e3)
    return te(e, t);
  const c = ze.format(r), a = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${a}${c}` : `${c}${a}${t.symbol}`);
}
function ye(e, t = ee) {
  let r = e.replace(t.symbol, "").replace(/\s/g, "");
  const c = r.startsWith("-");
  r = r.replace(/^-/, "").split(t.thousands).join("");
  const [a, s = ""] = r.split(t.decimal);
  if (!/^\d*$/.test(a) || !/^\d*$/.test(s) || a + s === "")
    return null;
  const o = Number(a || "0") * 10 ** t.decimals + Number(s.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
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
const S = globalThis.Sunrice?.modules?.react;
if (!S)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ve = S.Activity, Ue = S.Children, Be = S.Component, We = S.Fragment, qe = S.Profiler, Ke = S.PureComponent, Ze = S.StrictMode, Ge = S.Suspense, Qe = S.ViewTransition, Xe = S.act, Je = S.addTransitionType, Ye = S.cache, et = S.cacheSignal, tt = S.captureOwnerStack, nt = S.cloneElement, rt = S.createContext, ct = S.createElement, ot = S.createRef, st = S.forwardRef, at = S.isValidElement, it = S.lazy, lt = S.memo, mt = S.startTransition, dt = S.unstable_useCacheRefresh, ut = S.use, pt = S.useActionState, gt = S.useCallback, ht = S.useContext, ft = S.useDebugValue, bt = S.useDeferredValue, yt = S.useEffect, vt = S.useEffectEvent, xt = S.useId, St = S.useImperativeHandle, Ct = S.useInsertionEffect, wt = S.useLayoutEffect, Nt = S.useMemo, Tt = S.useOptimistic, kt = S.useReducer, re = S.useRef, oe = S.useState, $t = S.useSyncExternalStore, _t = S.useTransition, Et = S.version, Lt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  default: S,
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
}, Symbol.toStringTag, { value: "Module" })), M = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!M)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
M.App;
M.Deferred;
M.Form;
const Mt = M.Head;
M.InfiniteScroll;
const Pt = M.Link;
M.WhenMounted;
M.WhenVisible;
M.config;
M.createInertiaApp;
M.http;
M.progress;
M.resetLayoutProps;
const Dt = M.router;
M.setLayoutProps;
const At = M.useForm;
M.useFormContext;
M.useHttp;
const It = M.usePage;
M.usePoll;
M.usePrefetch;
M.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ft = l.Badge, Rt = l.Button, jt = l.Card, Ot = l.CardContent, zt = l.CardDescription, Ht = l.CardFooter, Vt = l.CardHeader, Ut = l.cardSummary, Bt = l.CardTitle, Wt = l.Checkbox, qt = l.CodeEditor, Kt = l.CollapsibleCard, Zt = l.CollapsibleCardGroup, Gt = l.Command, Qt = l.CommandEmpty, Xt = l.CommandGroup, Jt = l.CommandInput, Yt = l.CommandItem, en = l.CommandList, tn = l.CommandSeparator, nn = l.DatePicker, rn = l.DeveloperHelp, cn = l.Dialog, on = l.DialogContent, sn = l.DialogDescription, an = l.DialogFooter, ln = l.DialogHeader, mn = l.DialogTitle, dn = l.DialogTrigger, un = l.DropdownMenu, pn = l.DropdownMenuCheckboxItem, gn = l.DropdownMenuContent, hn = l.DropdownMenuItem, fn = l.DropdownMenuLabel, bn = l.DropdownMenuSeparator, yn = l.DropdownMenuTrigger, vn = l.FormSections, xn = l.Input, Sn = l.KeptEditsNotice, Cn = l.Label, wn = l.LanguageTabs, Nn = l.LinkAttributes, Tn = l.LinkSourcePicker, kn = l.MediaPickerInput, $n = l.moveItem, _n = l.PageHeader, En = l.Popover, Ln = l.PopoverAnchor, Mn = l.PopoverContent, Pn = l.PopoverTrigger, Dn = l.registerCommandSource, An = l.RichTextEditor, In = l.Select, Fn = l.SelectContent, Rn = l.SelectItem, jn = l.SelectTrigger, On = l.SelectValue, zn = l.Separator, Hn = l.SettingsLayout, Vn = l.SettingsNav, Un = l.Skeleton, Bn = l.SortableHandle, Wn = l.SortableList, qn = l.Switch, Kn = l.Table, Zn = l.TableBody, Gn = l.TableCell, Qn = l.TableHead, Xn = l.TableHeader, Jn = l.TableRow, Yn = l.Tabs, er = l.TabsContent, tr = l.TabsList, nr = l.TabsTrigger, rr = l.Textarea, cr = l.Tooltip, or = l.TooltipContent, sr = l.TooltipTrigger, ar = l.toast, ir = l.TrashBanner, lr = l.TrashHint, mr = l.TrashTitle, ve = l.useBreadcrumbs, dr = l.useEditLock, ur = l.useTablePreferences, pr = l.useUnsavedChanges, gr = l.ViewingNotice, xe = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  PopoverTrigger: Pn,
  RichTextEditor: An,
  Select: In,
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
  registerCommandSource: Dn,
  toast: ar,
  useBreadcrumbs: ve,
  useEditLock: dr,
  useTablePreferences: ur,
  useUnsavedChanges: pr
}, Symbol.toStringTag, { value: "Module" })), me = 3, Se = () => window.Sunrice, E = Lt, j = xe, Q = {
  router: Dt,
  Link: Pt,
  Head: Mt,
  usePage: It,
  useForm: At
}, Yr = j.toast, hr = ve;
function f(e, t) {
  const r = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof r == "string")
    return r;
  let c = e;
  for (const a of Object.keys(t ?? {}).sort((s, o) => o.length - s.length))
    c = c.replaceAll(`:${a}`, String(t?.[a] ?? ""));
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
  "Commerce/Confirmations/Index": () => import("./Index-BFUYRDff.js"),
  "Commerce/Customers/Show": () => import("./Show-DlxxxXVe.js"),
  "Commerce/Dashboard": () => import("./Dashboard-C7523Ocb.js"),
  "Commerce/Inventory/Index": () => import("./Index-DQs2gbbq.js"),
  "Commerce/Loyalty/Show": () => import("./Show-BTYqJ9G4.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-33sKeKxi.js"),
  "Commerce/Marketing/Report": () => import("./Report-rdLSX9hJ.js"),
  "Commerce/Orders/Editor": () => import("./Editor-DJdZZ0Ii.js"),
  "Commerce/Orders/Show": () => import("./Show-WWcwtKoc.js"),
  "Commerce/Products/Index": () => import("./Index-CUXVgUhU.js"),
  "Commerce/Products/Import": () => import("./Import-BGj_cSa1.js"),
  "Commerce/Reports/Show": () => import("./Show-BEGNQKze.js"),
  "Commerce/Settings/Section": () => import("./Section-CrQYkPc5.js"),
  "Commerce/Settings/Emails": () => import("./Emails-Bsoj8jq9.js"),
  "Commerce/Settings/Features": () => import("./Features-B2t44vrW.js"),
  "Commerce/Settings/Payments": () => import("./Payments-Bga8apSA.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-CEn8tUmm.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-7ouHOX8Q.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-CiQgJ6yc.js")
};
function yr() {
  fr(br);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const vr = X.Fragment, n = X.jsx, u = X.jsxs;
X.jsx;
const de = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function we(e, t) {
  const r = e.condition;
  if (!r) return !0;
  const c = "rules" in r ? r.rules : [r];
  if (c.length === 0) return !0;
  const a = c.map((s) => {
    const o = t?.[s.field], b = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), d = (Array.isArray(o) ? o : [o]).map(de).includes(de(s.value));
    return s.operator === "equals" ? d : s.operator === "not_equals" ? !d : s.operator === "filled" ? b : !b;
  });
  return "rules" in r && r.match === "any" ? a.includes(!0) : !a.includes(!1);
}
function ae(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((r) => {
    if (typeof r != "object" || r === null) return { value: String(r), label: String(r) };
    const c = r, a = typeof c.hint == "string" && c.hint !== "" ? c.hint : void 0;
    return { value: String(c.value), label: String(c.label ?? c.value), ...a ? { hint: a } : {} };
  }) : [];
}
function ec(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function xr(e, t) {
  const r = {};
  for (const [c, a] of Object.entries(e))
    c === t ? r[""] = a : c.startsWith(`${t}.`) && (r[c.slice(t.length + 1)] = a);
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
const Nr = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_region", "commerce_targets", "entries", "terms", "media", "asset"]);
function ie(e, t, r = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const a = { ...r, ...t };
  return e.filter((s) => we(s, a) && !Nr.has(s.type) && !s.config?.secret).flatMap((s) => {
    const o = t[s.handle];
    if (s.type === "group") return ie(s.fields ?? [], o, a, c);
    const b = typeof s.config?.summary_prefix == "string" ? s.config.summary_prefix : "", d = typeof s.config?.summary_suffix == "string" ? s.config.summary_suffix : "", m = s.type === "commerce_money" && typeof o == "number" ? c(o) : o;
    if (s.type === "commerce_money" || (b || d) && o !== null && o !== void 0 && o !== "")
      return [m == null || m === "" ? m : `${b}${String(m)}${d}`];
    if (s.type === "select" || s.type === "commerce_choices") {
      const p = ae(s), $ = (N) => p.find((g) => g.value === String(N))?.label ?? N;
      return [Array.isArray(o) ? o.map($).join(", ") : o == null ? o : $(o)];
    }
    return [o];
  });
}
function ke(e) {
  var t, r, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var a = e.length;
    for (t = 0; t < a; t++) e[t] && (r = ke(e[t])) && (c && (c += " "), c += r);
  } else for (r in e) e[r] && (c && (c += " "), c += r);
  return c;
}
function Tr() {
  for (var e, t, r = 0, c = "", a = arguments.length; r < a; r++) (e = arguments[r]) && (t = ke(e)) && (c && (c += " "), c += t);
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
const tc = (e) => /* @__PURE__ */ u(O, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), nc = (e) => /* @__PURE__ */ u(O, { ...e, children: [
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
function $e({ field: e, value: t, onChange: r, errors: c, id: a, describedBy: s }) {
  const { Button: o, Popover: b, PopoverAnchor: d, PopoverContent: m, PopoverTrigger: p, Command: $, CommandEmpty: N, CommandInput: g, CommandItem: y, CommandList: k } = j, P = e.config ?? {}, w = ae(e), L = P.creatable !== !1, T = P.uppercase === !0, i = _r(t), [C, v] = E.useState(!1), [I, x] = E.useState(""), R = (h) => w.find((A) => A.value === h), D = (h) => R(h)?.label ?? h, H = (h) => w.filter((A) => A.label.toLowerCase() === D(h).toLowerCase()).length > 1, _ = $r(I, T), V = _ === "" || w.some((h) => h.value.toLowerCase() === _.toLowerCase() || h.label.toLowerCase() === _.toLowerCase()), F = (h) => r(i.includes(h) ? i.filter((A) => A !== h) : [...i, h]), U = () => {
    _ !== "" && !i.includes(_) && r([...i, _]), x("");
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ u(b, { open: C, onOpenChange: (h) => {
      v(h), h || x("");
    }, children: [
      /* @__PURE__ */ n(d, { asChild: !0, children: /* @__PURE__ */ u("div", { className: z(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        i.map((h) => /* @__PURE__ */ u("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(h),
          H(h) && R(h)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: R(h)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": f("Remove :name", { name: D(h) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => F(h),
              children: /* @__PURE__ */ n(kr, { className: "cm:size-3" })
            }
          )
        ] }, h)),
        /* @__PURE__ */ n(p, { asChild: !0, children: /* @__PURE__ */ u(
          "button",
          {
            id: a,
            type: "button",
            role: "combobox",
            "aria-expanded": C,
            "aria-invalid": !!c?.[""],
            "aria-describedby": s,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: i.length === 0 ? String(P.placeholder ?? f("Choose…")) : f("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ u($, { children: [
        /* @__PURE__ */ n(g, { placeholder: typeof P.input_placeholder == "string" ? P.input_placeholder : f(L ? "Search or add…" : "Search…"), value: I, onValueChange: x }),
        /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ n(N, { children: L && w.length === 0 ? f("Type to add.") : f(L && _ !== "" ? "Not in the list." : "Nothing found.") }),
          L && !V && !i.includes(_) && /* @__PURE__ */ n(y, { value: `__add ${_}`, keywords: [I], onSelect: U, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: f("Add “:value”", { value: _ }) }) }),
          [...w, ...i.filter((h) => !w.some((A) => A.value === h)).map((h) => ({ value: h, label: h }))].map((h) => /* @__PURE__ */ u(y, { value: `${h.label} ${h.hint ?? ""} ${h.value}`, onSelect: () => {
            F(h.value), x("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4", i.includes(h.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: h.label }),
            h.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: h.hint })
          ] }, h.value))
        ] })
      ] }) })
    ] }),
    i.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => r([]), children: f("Clear all") }) })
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
    }).formatToParts(r).map((a) => [a.type, a.value]));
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
function Ee(e, t, r, c = W.timeZone, a = W.label) {
  if (!e) return "—";
  const s = new Date(e);
  if (Number.isNaN(s.getTime())) return "—";
  let o;
  try {
    o = new Intl.DateTimeFormat(W.locale, { ...t, timeZone: c }).format(s);
  } catch {
    o = new Intl.DateTimeFormat(W.locale, t).format(s);
  }
  return r && a ? `${o} ${a}` : o;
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
  const { Input: c, Label: a } = j, { timezone: s, timezone_label: o } = le(), b = o ? ` (${o})` : "", d = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(a, { htmlFor: `${r}-start`, children: [
          f("Starts"),
          b
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-start`,
            type: "datetime-local",
            value: ce(d.start, s),
            onChange: (m) => t({ ...d, start: ue(m.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ u(a, { htmlFor: `${r}-end`, children: [
          f("Ends"),
          b
        ] }),
        /* @__PURE__ */ n(
          c,
          {
            id: `${r}-end`,
            type: "datetime-local",
            value: ce(d.end, s),
            onChange: (m) => t({ ...d, end: ue(m.target.value) })
          }
        )
      ] })
    ] }),
    s && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: f("Store time: :zone, as the shop shows it.", { zone: o && o !== s ? `${o} (${s.replace(/_/g, " ")})` : s.replace(/_/g, " ") }) })
  ] });
}
function Mr({ field: e, id: t, value: r, errors: c, onChange: a }) {
  const { Button: s, MediaPickerInput: o, SortableList: b, SortableHandle: d } = j, m = Array.isArray(r) ? r : [], [p, $] = E.useState({}), [N, g] = E.useState(!1), y = m.filter((w) => !p[w]).join(","), k = typeof e.config?.max == "number" ? e.config.max : null;
  E.useEffect(() => {
    if (!y) return;
    const w = new AbortController(), L = new URLSearchParams();
    return y.split(",").forEach((T) => L.append("ids[]", T)), se(`${Z("media/picker")}?${L}`, { signal: w.signal }).then(({ items: T }) => {
      w.signal.aborted || ($((i) => ({ ...i, ...Object.fromEntries(T.map((C) => [C.id, C])) })), g(!1));
    }).catch(() => {
      w.signal.aborted || g(!0);
    }), () => w.abort();
  }, [y]);
  const P = (w) => p[w]?.title || p[w]?.filename || f("Image #:id", { id: w });
  return /* @__PURE__ */ u("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(b, { items: m, getId: String, getLabel: P, onReorder: a, className: "cm:grid cm:gap-2", children: (w, { handle: L }) => /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(d, { ...L, label: f("Move :name", { name: P(w) }) }),
      p[w]?.thumbnail && /* @__PURE__ */ n("img", { src: p[w].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: P(w) }),
      m[0] === w && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: f("Cover") }),
      /* @__PURE__ */ n(
        s,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": f("Remove :name", { name: P(w) }),
          onClick: () => a(m.filter((T) => T !== w)),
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
        onChange: (w) => a(Array.from(/* @__PURE__ */ new Set([...m, ...w ?? []])))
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
  allowNull: a = !0,
  invalid: s
}) {
  const { Input: o } = j, b = (N) => N == null ? "" : te(N).replace(/^[^\d-]+|[^\d]+$/g, ""), [d, m] = E.useState(b(e)), [p, $] = E.useState(!1);
  return E.useEffect(() => {
    p || m(b(e));
  }, [e, p]), /* @__PURE__ */ n(
    o,
    {
      id: r,
      inputMode: "decimal",
      value: d,
      placeholder: c,
      "aria-invalid": s || void 0,
      onFocus: () => $(!0),
      onChange: (N) => {
        m(N.target.value);
        const g = N.target.value.trim() === "" ? a ? null : 0 : ye(N.target.value);
        (g !== null || N.target.value.trim() === "") && t(g);
      },
      onBlur: () => {
        $(!1), m(b(e));
      }
    }
  );
}
function Pe({ field: e, value: t, onChange: r, errors: c, id: a }) {
  return le(), /* @__PURE__ */ n(
    Me,
    {
      id: a,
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
], Pr = { province: 1, city: 2, district: 3, village: 4 }, J = /* @__PURE__ */ new Map();
function Dr(e, t) {
  const r = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return J.has(r) || J.set(r, se(r).then((c) => c.data).catch(() => (J.delete(r), []))), J.get(r);
}
function De({ field: e, value: t, onChange: r, id: c }) {
  const { Label: a, Select: s, SelectTrigger: o, SelectValue: b, SelectContent: d, SelectItem: m } = j, p = e.config ?? {}, $ = String(p.api ?? ""), N = Pr[p.depth ?? "district"] ?? 3, g = p.country_options ?? [], y = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, k = pe.slice(0, N), [P, w] = E.useState({}), L = [null, y.province_code, y.city_code, y.district_code];
  E.useEffect(() => {
    y.country !== "ID" || !$ || k.forEach((i, C) => {
      const v = L[C];
      C > 0 && !v || Dr($, v).then((I) => w((x) => ({ ...x, [i.key]: I })));
    });
  }, [$, y.country, y.province_code, y.city_code, y.district_code]);
  const T = (i, C) => {
    const v = { ...y };
    v[k[i].key] = C || null, pe.slice(i + 1).forEach((I) => {
      v[I.key] = null;
    }), r(v);
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    g.length > 0 && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(a, { htmlFor: `${c}-country`, children: f("Country") }),
      /* @__PURE__ */ u(
        s,
        {
          value: y.country,
          onValueChange: (i) => r({ country: i, province_code: null, city_code: null, district_code: null, village_code: null }),
          children: [
            /* @__PURE__ */ n(o, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(b, {}) }),
            /* @__PURE__ */ n(d, { children: g.map((i) => /* @__PURE__ */ n(m, { value: i.value, children: i.label }, i.value)) })
          ]
        }
      )
    ] }),
    y.country === "ID" && k.map((i, C) => /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(a, { htmlFor: `${c}-${i.key}`, children: i.label }),
      /* @__PURE__ */ u(
        s,
        {
          value: y[i.key] ?? q,
          disabled: C > 0 && !L[C],
          onValueChange: (v) => T(C, v === q ? "" : v),
          children: [
            /* @__PURE__ */ n(o, { id: `${c}-${i.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(b, { placeholder: f("Choose…") }) }),
            /* @__PURE__ */ u(d, { children: [
              /* @__PURE__ */ n(m, { value: q, children: f("Choose…") }),
              (P[i.key] ?? []).map((v) => /* @__PURE__ */ n(m, { value: v.code, children: v.name }, v.code))
            ] })
          ]
        }
      )
    ] }, i.key))
  ] });
}
function Ae({ field: e, value: t, onChange: r, id: c }) {
  const { Input: a, Badge: s } = j, o = e.config ?? {}, b = o.single === !0, d = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", m = Array.isArray(t) ? t : [], [p, $] = E.useState(""), [N, g] = E.useState([]), [y, k] = E.useState(!1), [P, w] = E.useState(null);
  E.useEffect(() => {
    if (!y) return;
    const i = new URLSearchParams({ q: p });
    (o.types ?? []).forEach((v) => i.append("types[]", v)), (o.taxonomies ?? []).forEach((v) => i.append("taxonomies[]", v));
    const C = setTimeout(() => se(`${o.api}?${i}`).then((v) => {
      g(v.data), w(p);
    }).catch(() => {
      g([]), w(p);
    }), 200);
    return () => clearTimeout(C);
  }, [p, y]);
  const L = (i) => m.some((C) => C.type === i.type && C.id === i.id), T = { product: f("Product"), variant: f("Variant"), term: f("Category/brand") };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((i) => /* @__PURE__ */ u(s, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ u("span", { className: "cm:text-muted-foreground", children: [
        T[i.type],
        ":"
      ] }),
      " ",
      i.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": f("Remove :name", { name: i.label }), onClick: () => r(m.filter((C) => !(C.type === i.type && C.id === i.id))), children: "×" })
    ] }, `${i.type}:${i.id}`)) }),
    /* @__PURE__ */ u("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        a,
        {
          id: c,
          value: p,
          placeholder: d ? f("Search products…") : o.types && o.types.every((i) => i !== "term") ? f("Search products, variants or SKUs…") : f("Search products, SKUs, categories, brands…"),
          onFocus: () => k(!0),
          onClick: () => k(!0),
          onKeyDown: (i) => {
            i.key === "Escape" && y && (i.preventDefault(), k(!1));
          },
          onBlur: () => setTimeout(() => k(!1), 150),
          onChange: (i) => {
            $(i.target.value), k(!0);
          }
        }
      ),
      y && N.length === 0 && p.trim() !== "" && P === p && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: f("No matches for “:query”.", { query: p.trim() }) }),
      y && N.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((i) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: L(i),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (C) => C.preventDefault(),
          onClick: () => {
            const C = { type: i.type, id: i.id, label: i.label };
            r(b ? [C] : [...m, C]), $(""), k(!1);
          },
          children: [
            /* @__PURE__ */ u("span", { children: [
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
const Ar = E.lazy(() => import("./ProductEditor-d3lM9DjM.js")), Ir = (e) => E.createElement(E.Suspense, { fallback: null }, E.createElement(Ar, e)), Fr = {
  commerce_money: Pe,
  commerce_datetime_range: Le,
  commerce_region: De,
  commerce_targets: Ae,
  commerce_product: Ir,
  commerce_gallery: Mr,
  commerce_choices: $e
};
function Rr() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Fr).forEach(([t, r]) => e.registerFieldInput(t, r)));
}
const jr = E.lazy(() => import("./ChartImpl-Ck0vrdB9.js"));
function Or(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(E.Suspense, { fallback: t, children: /* @__PURE__ */ n(jr, { ...e }) });
}
function zr({ title: e, description: t, action: r }) {
  return /* @__PURE__ */ u("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    r && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: r })
  ] });
}
function fc({ className: e }) {
  const { Card: t, CardContent: r } = j;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ u(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function Hr({ kpi: e, className: t }) {
  const { Card: r, CardContent: c } = j, { Link: a } = Q, s = e.change ?? null, o = /* @__PURE__ */ u(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    s !== null && /* @__PURE__ */ u(
      "span",
      {
        className: z("cm:text-xs cm:font-medium", s > 0 ? "cm:text-emerald-600" : s < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: f("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: s > 0 ? "▲" : s < 0 ? "▼" : "•" }),
          " ",
          Math.abs(s).toLocaleString(Ce(), { maximumFractionDigits: 1 }),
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
  return /* @__PURE__ */ n(r, { className: t, children: e.href ? /* @__PURE__ */ n(a, { href: Z(e.href), className: "cm:block", children: o }) : o });
}
function Ie({ title: e, description: t, actions: r, primary: c, menu: a, back: s, children: o }) {
  const { Head: b } = Q, { PageHeader: d } = j;
  return /* @__PURE__ */ u(vr, { children: [
    /* @__PURE__ */ n(b, { title: e }),
    /* @__PURE__ */ n(d, { title: e, description: t, actions: r, primary: c, menu: a?.length ? a : void 0, back: s, children: o })
  ] });
}
function Vr(e, t, r, c) {
  const a = e.slice(0, r), s = e.slice(c), o = a !== "" && !/\s$/.test(a) ? " " : "", b = s !== "" && !/^[\s.,!?;:)]/.test(s) ? " " : "", d = `${o}${t}${b}`;
  return { text: a + d + s, caret: a.length + d.length };
}
function Ur({ id: e, value: t, onChange: r, tokens: c, multiline: a, invalid: s, describedBy: o, maxLength: b }) {
  const { Input: d, Textarea: m } = j, p = E.useRef(null), $ = (g) => {
    const y = p.current, k = y?.selectionStart ?? t.length, P = y?.selectionEnd ?? t.length, w = Vr(t, g, k, P);
    r(w.text), requestAnimationFrame(() => {
      y?.focus(), y?.setSelectionRange(w.caret, w.caret);
    });
  };
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      a ? m : d,
      {
        ref: p,
        id: e,
        value: t,
        rows: a ? 4 : void 0,
        maxLength: b,
        "aria-invalid": s,
        "aria-describedby": o,
        onChange: (g) => r(g.target.value)
      }
    ),
    /* @__PURE__ */ u("div", { role: "group", "aria-label": f("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: f("Insert:") }),
      c.map((g) => {
        const y = t.includes(g.value);
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: g.value,
            "aria-pressed": y,
            onMouseDown: (k) => k.preventDefault(),
            onClick: () => $(g.value),
            className: z(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              y ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              y && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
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
  commerce_money: Pe,
  commerce_datetime_range: Le,
  commerce_region: De,
  commerce_targets: Ae,
  commerce_choices: $e
}, ge = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ne({ fields: e, values: t, onChange: r, errors: c = {}, pathPrefix: a = "values", section: s, scope: o = {} }) {
  const b = e, d = c, m = { ...o, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: b.filter((p) => we(p, m)).map((p) => /* @__PURE__ */ n("div", { className: z(
    "cm:min-w-0",
    ge[p.width ?? 100] ?? ge[100],
    // A switch beside an input sits level with the input, not its label.
    p.type === "toggle" && (p.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    Wr,
    {
      field: p,
      value: t?.[p.handle],
      path: `${a}.${p.handle}`,
      errors: d,
      hideLabel: !!s && p.label === s,
      scope: m,
      onChange: ($) => r({ ...t, [p.handle]: $ })
    }
  ) }, p.handle)) });
}
function Wr({ field: e, value: t, onChange: r, path: c, errors: a, hideLabel: s = !1, scope: o = {} }) {
  const { Label: b } = G, d = c.replace(/[^A-Za-z0-9_-]+/g, "-"), m = a[c], p = e.instructions ? `${d}-help` : void 0, $ = [p, m ? `${d}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, g = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ u("div", { role: "group", "aria-labelledby": s ? void 0 : `${d}-label`, "aria-label": s ? N : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !s && /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${d}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(he, { field: e, value: t, onChange: r, id: d, path: c, errors: a, describedBy: $, label: N, scope: o }),
    s && p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !g && /* @__PURE__ */ u(b, { htmlFor: e.type === "repeater" ? void 0 : d, id: `${d}-label`, className: s ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(he, { field: e, value: t, onChange: r, id: d, path: c, errors: a, describedBy: $, label: N, scope: o }),
    p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function he({ field: e, value: t, onChange: r, id: c, path: a, errors: s, describedBy: o, label: b, scope: d = {} }) {
  const { Input: m, Textarea: p, Switch: $, Label: N, MediaPickerInput: g, RichTextEditor: y, Checkbox: k, Select: P, SelectTrigger: w, SelectValue: L, SelectContent: T, SelectItem: i } = G, C = s[a] !== void 0, v = e.config ?? {}, I = Br[e.type];
  if (I)
    return /* @__PURE__ */ n(I, { field: e, value: t, onChange: r, errors: xr(s, a), id: c, describedBy: o });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      Ur,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: r,
        tokens: v.tokens,
        multiline: e.type === "textarea",
        invalid: C,
        describedBy: o,
        maxLength: typeof v.max == "number" ? v.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        p,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": C,
          "aria-describedby": o,
          onChange: (x) => r(x.target.value)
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
          "aria-describedby": o,
          min: v.min,
          max: v.max,
          step: v.step ?? "any",
          onChange: (x) => r(Sr(x.target.value))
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
          "aria-describedby": o,
          onChange: (x) => r(x.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n($, { id: c, checked: t === !0, "aria-describedby": o, onCheckedChange: (x) => r(x) }),
        /* @__PURE__ */ n(N, { htmlFor: c, children: b })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const x = ae(e), R = e.type !== "select";
      if (v.multiple === !0) {
        const _ = (Array.isArray(t) ? t : []).map(String), V = (F, U) => {
          const h = U ? [..._, F] : _.filter((A) => A !== F);
          r(R ? h.map(Number) : h);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: x.map((F) => /* @__PURE__ */ u("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(k, { checked: _.includes(F.value), onCheckedChange: (U) => V(F.value, U === !0) }),
          F.label,
          F.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: F.hint })
        ] }, F.value)) });
      }
      const D = Array.isArray(t) ? t[0] : t, H = Cr(D, x);
      return /* @__PURE__ */ u(P, { value: H, onValueChange: (_) => r(wr(_, R)), children: [
        /* @__PURE__ */ n(w, { id: c, className: "cm:w-full", "aria-invalid": C, "aria-describedby": o, children: /* @__PURE__ */ n(L, { placeholder: "—" }) }),
        /* @__PURE__ */ u(T, { children: [
          (!e.required || H === q) && /* @__PURE__ */ n(i, { value: q, children: "—" }),
          x.map((_) => /* @__PURE__ */ u(i, { value: Te(_.value), children: [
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
          multiple: v.multiple === !0,
          max: v.max,
          invalid: C,
          types: Array.isArray(v.types) ? v.types : v.image_only ? ["image"] : void 0,
          onChange: (x) => r(x)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        y,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: C,
          labelledBy: `${c}-label`,
          onChange: (x) => r(x ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ n(Kr, { field: e, value: t, onChange: r, path: a, errors: s }) : /* @__PURE__ */ n(ne, { fields: e.fields ?? [], values: t ?? {}, errors: s, pathPrefix: a, scope: d, onChange: (x) => r(x) });
    case "repeater":
      return /* @__PURE__ */ n(qr, { field: e, value: t, onChange: r, path: a, errors: s, label: b, scope: d });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": C,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: v.placeholder,
          onChange: (x) => r(x.target.value)
        }
      );
  }
}
const Fe = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Fe(t)));
function qr({ field: e, value: t, onChange: r, path: c, errors: a, label: s, scope: o = {} }) {
  const { Button: b } = G, d = Array.isArray(t) ? t : [], m = re([]), p = re(0);
  for (; m.current.length < d.length; ) m.current.push(p.current++);
  m.current.length = d.length;
  const [$, N] = oe(() => /* @__PURE__ */ new Set()), g = (T, i) => {
    m.current = i, r(T);
  }, y = () => Object.fromEntries((e.fields ?? []).map((T) => [T.handle, T.config?.default !== void 0 ? T.config.default : T.type === "toggle" ? !1 : null])), k = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, P = (T) => /^[aeiou]/i.test(T) ? "an" : "a", w = typeof e.config?.max == "number" ? e.config.max : null, L = (T, i) => T.map((C, v) => v === i - 1 ? T[i] : v === i ? T[i - 1] : C);
  return /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-2", children: [
    d.map((T, i) => {
      const C = m.current[i], v = `${c}.${i}`, I = Object.keys(a).some((h) => h === v || h.startsWith(`${v}.`)), x = e.config?.summary_targets, R = typeof x == "string" ? T[x] : null, D = Array.isArray(R) ? R.flatMap((h) => typeof h?.label == "string" && h.label ? [h.label] : []) : [], _ = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? G.cardSummary(ie(e.fields ?? [], T, o, te)), V = I || $.has(C) || _ === "", F = () => N((h) => {
        const A = new Set(h);
        return V ? A.delete(C) : A.add(C), A;
      }), U = `${v.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ u("div", { className: z("cm:rounded-lg cm:border cm:bg-card", I && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-expanded": V,
              "aria-controls": U,
              onClick: F,
              disabled: I || _ === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !V && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ u("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  i + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: _ || (Fe(T) && k ? `${k.charAt(0).toUpperCase()}${k.slice(1)} ${i + 1}` : f("New :item", { item: k ?? s.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            b,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: i === 0,
              "aria-label": f("Move :number up", { number: i + 1 }),
              onClick: () => g(L(d, i), L(m.current, i)),
              children: f("Move up")
            }
          ),
          /* @__PURE__ */ n(
            b,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": f("Remove :number", { number: i + 1 }),
              onClick: () => g(d.filter((h, A) => A !== i), m.current.filter((h, A) => A !== i)),
              children: f("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: U, hidden: !V, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ne,
          {
            fields: e.fields ?? [],
            values: T,
            errors: a,
            pathPrefix: v,
            scope: o,
            onChange: (h) => g(d.map((A, je) => je === i ? h : A), m.current)
          }
        ) })
      ] }, C);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      b,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: w !== null && d.length >= w,
        onClick: () => {
          const T = p.current++;
          N((i) => new Set(i).add(T)), g([...d, y()], [...m.current, T]);
        },
        children: k ? f(P(k) === "an" ? f("Add an :item") : f("Add a :item"), { item: k }) : f("Add :item", { item: s.toLowerCase() })
      }
    ) })
  ] });
}
function Kr({ field: e, value: t, onChange: r, path: c, errors: a }) {
  const { LanguageTabs: s } = G, o = t ?? {}, b = e.fields ?? [], d = String(e.config?.main ?? b[0]?.handle ?? ""), m = (g) => Object.keys(a).some((y) => y === `${c}.${g}` || y.startsWith(`${c}.${g}.`)), [p, $] = oe(() => b.find((g) => m(g.handle))?.handle ?? d), N = (g) => o[g] === null || o[g] === void 0 || o[g] === "";
  return /* @__PURE__ */ n(
    s,
    {
      value: p,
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
            fields: b.filter((y) => y.handle === g),
            values: o,
            errors: a,
            pathPrefix: c,
            section: b.find((y) => y.handle === g)?.label ?? null,
            onChange: (y) => r(y)
          }
        )
      )
    }
  );
}
function Zr({ form: e, id: t, storageKey: r, footer: c, onProcessing: a }) {
  const { Button: s, Card: o, CardContent: b, CollapsibleCard: d, CollapsibleCardGroup: m, useUnsavedChanges: p } = j, $ = j.cardSummary, { data: N, setData: g, errors: y, processing: k, isDirty: P, ...w } = Q.useForm({ values: e.values }), L = E.useRef(!1), T = () => {
    L.current || (L.current = !0, w[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      L.current = !1;
    } }));
  };
  E.useEffect(() => a?.(k), [k, a]), p(P, T);
  const i = e.fields, C = e.sections?.length ? e.sections : [{ title: null, description: null, fields: i.map((x) => x.handle) }], v = Object.keys(y), I = (x, R = null) => /* @__PURE__ */ n(
    ne,
    {
      fields: i.filter((D) => x.includes(D.handle)),
      values: N.values,
      errors: y,
      pathPrefix: "values",
      section: R,
      onChange: (D) => g("values", D)
    }
  );
  return /* @__PURE__ */ u("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (x) => {
    x.preventDefault(), T();
  }, children: [
    y.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: y.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: C.map((x, R) => x.title === null ? /* @__PURE__ */ n(o, { children: /* @__PURE__ */ n(b, { children: I(x.fields) }) }, `untitled-${R}`) : /* @__PURE__ */ n(
      d,
      {
        title: x.title,
        description: x.description ?? void 0,
        summary: $(ie(i.filter((D) => x.fields.includes(D.handle)), N.values)) || void 0,
        storageKey: r ? `${r}:${x.title}` : void 0,
        hasErrors: x.fields.some((D) => v.some((H) => H === `values.${D}` || H.startsWith(`values.${D}.`))),
        children: I(x.fields, x.title)
      },
      x.title
    )) }),
    (t === void 0 || c) && /* @__PURE__ */ u("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(s, { type: "submit", disabled: k, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Re({ items: e, current: t, label: r = f("Sections") }) {
  const { Link: c } = Q;
  return /* @__PURE__ */ n("nav", { "aria-label": r, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((a) => /* @__PURE__ */ n(
    c,
    {
      href: Z(a.href),
      "aria-current": a.key === t ? "page" : void 0,
      className: z(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        a.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: a.label
    },
    a.key
  )) });
}
function Gr({ sections: e, current: t, title: r, description: c, primary: a, parent: s, children: o }) {
  le();
  const b = s ? { label: s.label, href: Z(s.href) } : void 0;
  return hr([{ label: f("Shop") }, { label: f("Store settings"), href: Z("commerce/settings") }, ...b ? [b] : [], { label: r }]), /* @__PURE__ */ u("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Re, { items: e, current: t, label: f("Store settings") }),
    /* @__PURE__ */ u("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Ie, { title: r, description: c, primary: a, back: b }),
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
  Object.assign(Y.components, { Chart: Or, EmptyState: zr, KpiCard: Hr, MoneyInput: Me, PageHeader: Ie, SchemaFormView: Zr, SectionNav: Re, SettingsLayout: Gr, StatusBadge: Qr });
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
  Ie as P,
  pc as Q,
  E as R,
  Qr as S,
  Ae as T,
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
  u as j,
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
  De as v,
  z as w,
  Gr as x,
  oe as y,
  tc as z
};
