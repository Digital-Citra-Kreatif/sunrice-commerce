const fe = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let Y = fe;
function Fe(e) {
  Y = { ...fe, ...e ?? {} };
}
function ee(e, t = Y) {
  const c = e < 0, r = Math.abs(Math.round(e)), o = 10 ** t.decimals, i = Math.floor(r / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), a = t.decimals > 0 ? t.decimal + String(r % o).padStart(t.decimals, "0") : "", f = i + a, d = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${d}${f}` : `${f}${d}${t.symbol}`;
  return c ? `-${m}` : m;
}
const Re = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function Qc(e, t = Y) {
  const c = Math.abs(e) / 10 ** t.decimals;
  if (c < 1e3)
    return ee(e, t);
  const r = Re.format(c), o = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${o}${r}` : `${r}${o}${t.symbol}`);
}
function be(e, t = Y) {
  let c = e.replace(t.symbol, "").replace(/\s/g, "");
  const r = c.startsWith("-");
  c = c.replace(/^-/, "").split(t.thousands).join("");
  const [o, i = ""] = c.split(t.decimal);
  if (!/^\d*$/.test(o) || !/^\d*$/.test(i) || o + i === "")
    return null;
  const a = Number(o || "0") * 10 ** t.decimals + Number(i.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return r ? -a : a;
}
const B = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, J = {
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
  formatMoney: ee,
  parseMoney: be,
  components: {}
};
function je() {
  window.SunriceCommerce = J;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const c = e.shift();
      try {
        c?.(J);
      } catch (r) {
        console.error("SunriceCommerceQueue call failed", r);
      }
    }
  })(), e.push = ((...c) => (c.forEach((r) => r(J)), e.length)), window.SunriceCommerceQueue = e;
}
const S = globalThis.Sunrice?.modules?.react;
if (!S)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Oe = S.Activity, He = S.Children, Ve = S.Component, ze = S.Fragment, Ue = S.Profiler, Be = S.PureComponent, We = S.StrictMode, qe = S.Suspense, Ke = S.ViewTransition, Ge = S.act, Qe = S.addTransitionType, Xe = S.cache, Ze = S.cacheSignal, Je = S.captureOwnerStack, Ye = S.cloneElement, et = S.createContext, tt = S.createElement, nt = S.createRef, ct = S.forwardRef, rt = S.isValidElement, st = S.lazy, ot = S.memo, at = S.startTransition, it = S.unstable_useCacheRefresh, lt = S.use, mt = S.useActionState, dt = S.useCallback, ut = S.useContext, pt = S.useDebugValue, gt = S.useDeferredValue, ht = S.useEffect, ft = S.useEffectEvent, bt = S.useId, yt = S.useImperativeHandle, vt = S.useInsertionEffect, xt = S.useLayoutEffect, St = S.useMemo, Ct = S.useOptimistic, wt = S.useReducer, ne = S.useRef, re = S.useState, Nt = S.useSyncExternalStore, kt = S.useTransition, Tt = S.version, $t = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: Oe,
  Children: He,
  Component: Ve,
  Fragment: ze,
  Profiler: Ue,
  PureComponent: Be,
  StrictMode: We,
  Suspense: qe,
  ViewTransition: Ke,
  act: Ge,
  addTransitionType: Qe,
  cache: Xe,
  cacheSignal: Ze,
  captureOwnerStack: Je,
  cloneElement: Ye,
  createContext: et,
  createElement: tt,
  createRef: nt,
  default: S,
  forwardRef: ct,
  isValidElement: rt,
  lazy: st,
  memo: ot,
  startTransition: at,
  unstable_useCacheRefresh: it,
  use: lt,
  useActionState: mt,
  useCallback: dt,
  useContext: ut,
  useDebugValue: pt,
  useDeferredValue: gt,
  useEffect: ht,
  useEffectEvent: ft,
  useId: bt,
  useImperativeHandle: yt,
  useInsertionEffect: vt,
  useLayoutEffect: xt,
  useMemo: St,
  useOptimistic: Ct,
  useReducer: wt,
  useRef: ne,
  useState: re,
  useSyncExternalStore: Nt,
  useTransition: kt,
  version: Tt
}, Symbol.toStringTag, { value: "Module" })), M = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!M)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
M.App;
M.Deferred;
M.Form;
const Et = M.Head;
M.InfiniteScroll;
const _t = M.Link;
M.WhenMounted;
M.WhenVisible;
M.config;
M.createInertiaApp;
M.http;
M.progress;
M.resetLayoutProps;
const Lt = M.router;
M.setLayoutProps;
const Mt = M.useForm;
M.useFormContext;
M.useHttp;
const Pt = M.usePage;
M.usePoll;
M.usePrefetch;
M.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const At = l.Badge, Dt = l.Button, It = l.Card, Ft = l.CardContent, Rt = l.CardDescription, jt = l.CardFooter, Ot = l.CardHeader, Ht = l.cardSummary, Vt = l.CardTitle, zt = l.Checkbox, Ut = l.CodeEditor, Bt = l.CollapsibleCard, Wt = l.CollapsibleCardGroup, qt = l.Command, Kt = l.CommandEmpty, Gt = l.CommandGroup, Qt = l.CommandInput, Xt = l.CommandItem, Zt = l.CommandList, Jt = l.CommandSeparator, Yt = l.DatePicker, en = l.DeveloperHelp, tn = l.Dialog, nn = l.DialogContent, cn = l.DialogDescription, rn = l.DialogFooter, sn = l.DialogHeader, on = l.DialogTitle, an = l.DialogTrigger, ln = l.DropdownMenu, mn = l.DropdownMenuCheckboxItem, dn = l.DropdownMenuContent, un = l.DropdownMenuItem, pn = l.DropdownMenuLabel, gn = l.DropdownMenuSeparator, hn = l.DropdownMenuTrigger, fn = l.FormSections, bn = l.Input, yn = l.KeptEditsNotice, vn = l.Label, xn = l.LanguageTabs, Sn = l.LinkAttributes, Cn = l.LinkSourcePicker, wn = l.MediaPickerInput, Nn = l.moveItem, kn = l.PageHeader, Tn = l.Popover, $n = l.PopoverAnchor, En = l.PopoverContent, _n = l.PopoverTrigger, Ln = l.registerCommandSource, Mn = l.RichTextEditor, Pn = l.Select, An = l.SelectContent, Dn = l.SelectItem, In = l.SelectTrigger, Fn = l.SelectValue, Rn = l.Separator, jn = l.SettingsLayout, On = l.SettingsNav, Hn = l.Skeleton, Vn = l.SortableHandle, zn = l.SortableList, Un = l.Switch, Bn = l.Table, Wn = l.TableBody, qn = l.TableCell, Kn = l.TableHead, Gn = l.TableHeader, Qn = l.TableRow, Xn = l.Tabs, Zn = l.TabsContent, Jn = l.TabsList, Yn = l.TabsTrigger, ec = l.Textarea, tc = l.Tooltip, nc = l.TooltipContent, cc = l.TooltipTrigger, rc = l.toast, sc = l.TrashBanner, oc = l.TrashHint, ac = l.TrashTitle, ye = l.useBreadcrumbs, ic = l.useEditLock, lc = l.useTablePreferences, mc = l.useUnsavedChanges, dc = l.ViewingNotice, ve = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: At,
  Button: Dt,
  Card: It,
  CardContent: Ft,
  CardDescription: Rt,
  CardFooter: jt,
  CardHeader: Ot,
  CardTitle: Vt,
  Checkbox: zt,
  CodeEditor: Ut,
  CollapsibleCard: Bt,
  CollapsibleCardGroup: Wt,
  Command: qt,
  CommandEmpty: Kt,
  CommandGroup: Gt,
  CommandInput: Qt,
  CommandItem: Xt,
  CommandList: Zt,
  CommandSeparator: Jt,
  DatePicker: Yt,
  DeveloperHelp: en,
  Dialog: tn,
  DialogContent: nn,
  DialogDescription: cn,
  DialogFooter: rn,
  DialogHeader: sn,
  DialogTitle: on,
  DialogTrigger: an,
  DropdownMenu: ln,
  DropdownMenuCheckboxItem: mn,
  DropdownMenuContent: dn,
  DropdownMenuItem: un,
  DropdownMenuLabel: pn,
  DropdownMenuSeparator: gn,
  DropdownMenuTrigger: hn,
  FormSections: fn,
  Input: bn,
  KeptEditsNotice: yn,
  Label: vn,
  LanguageTabs: xn,
  LinkAttributes: Sn,
  LinkSourcePicker: Cn,
  MediaPickerInput: wn,
  PageHeader: kn,
  Popover: Tn,
  PopoverAnchor: $n,
  PopoverContent: En,
  PopoverTrigger: _n,
  RichTextEditor: Mn,
  Select: Pn,
  SelectContent: An,
  SelectItem: Dn,
  SelectTrigger: In,
  SelectValue: Fn,
  Separator: Rn,
  SettingsLayout: jn,
  SettingsNav: On,
  Skeleton: Hn,
  SortableHandle: Vn,
  SortableList: zn,
  Switch: Un,
  Table: Bn,
  TableBody: Wn,
  TableCell: qn,
  TableHead: Kn,
  TableHeader: Gn,
  TableRow: Qn,
  Tabs: Xn,
  TabsContent: Zn,
  TabsList: Jn,
  TabsTrigger: Yn,
  Textarea: ec,
  Tooltip: tc,
  TooltipContent: nc,
  TooltipTrigger: cc,
  TrashBanner: sc,
  TrashHint: oc,
  TrashTitle: ac,
  ViewingNotice: dc,
  cardSummary: Ht,
  moveItem: Nn,
  registerCommandSource: Ln,
  toast: rc,
  useBreadcrumbs: ye,
  useEditLock: ic,
  useTablePreferences: lc,
  useUnsavedChanges: mc
}, Symbol.toStringTag, { value: "Module" })), le = 3, xe = () => window.Sunrice, _ = $t, j = ve, Q = {
  router: Lt,
  Link: _t,
  Head: Et,
  usePage: Pt,
  useForm: Mt
}, Xc = j.toast, uc = ye;
function y(e, t) {
  const c = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof c == "string")
    return c;
  let r = e;
  for (const o of Object.keys(t ?? {}).sort((i, a) => a.length - i.length))
    r = r.replaceAll(`:${o}`, String(t?.[o] ?? ""));
  return r;
}
function pc() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function K(e = "") {
  return e.startsWith("/") ? e : xe().adminUrl(e);
}
async function se(e, t = {}) {
  const c = document.querySelector('meta[name="csrf-token"]')?.content, r = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...c ? { "X-CSRF-TOKEN": c } : {}, ...t.headers }
  });
  if (!r.ok)
    throw new Error(`${r.status} ${r.statusText}`);
  return await r.json();
}
function gc(e) {
  const t = xe();
  if (t.version !== le)
    throw new Error(`[commerce] This bundle was built for admin runtime ${le}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [c, r] of Object.entries(e))
    t.registerPageLoader(c, r);
}
const hc = {
  "Commerce/Confirmations/Index": () => import("./Index-CgTXHs2_.js"),
  "Commerce/Customers/Show": () => import("./Show-BbI2ratW.js"),
  "Commerce/Dashboard": () => import("./Dashboard-Cc5qXpJj.js"),
  "Commerce/Inventory/Index": () => import("./Index-BvMAJ0nl.js"),
  "Commerce/Loyalty/Show": () => import("./Show-D5bG2z7p.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-B4GgdTTs.js"),
  "Commerce/Marketing/Report": () => import("./Report-DpZYUiRo.js"),
  "Commerce/Orders/Editor": () => import("./Editor-DvvvvpIx.js"),
  "Commerce/Orders/Show": () => import("./Show-CDsu5beW.js"),
  "Commerce/Products/Index": () => import("./Index-BZGesZXB.js"),
  "Commerce/Products/Import": () => import("./Import-BkkNMJS5.js"),
  "Commerce/Reports/Show": () => import("./Show-C73_Yoci.js"),
  "Commerce/Settings/Section": () => import("./Section-BhQWBadP.js"),
  "Commerce/Settings/Emails": () => import("./Emails-B5oodKw7.js"),
  "Commerce/Settings/Features": () => import("./Features-CrlzgZOk.js"),
  "Commerce/Settings/Payments": () => import("./Payments-CKnbnq9p.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-Dmy6T56X.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-FUpmtWfK.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-DExfG4gI.js")
};
function fc() {
  gc(hc);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const bc = X.Fragment, n = X.jsx, p = X.jsxs;
X.jsx;
const me = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function Se(e, t) {
  const c = e.condition;
  if (!c) return !0;
  const r = "rules" in c ? c.rules : [c];
  if (r.length === 0) return !0;
  const o = r.map((i) => {
    const a = t?.[i.field], f = a != null && a !== "" && a !== !1 && !(Array.isArray(a) && a.length === 0), d = (Array.isArray(a) ? a : [a]).map(me).includes(me(i.value));
    return i.operator === "equals" ? d : i.operator === "not_equals" ? !d : i.operator === "filled" ? f : !f;
  });
  return "rules" in c && c.match === "any" ? o.includes(!0) : !o.includes(!1);
}
function oe(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((c) => {
    if (typeof c != "object" || c === null) return { value: String(c), label: String(c) };
    const r = c, o = typeof r.hint == "string" && r.hint !== "" ? r.hint : void 0;
    return { value: String(r.value), label: String(r.label ?? r.value), ...o ? { hint: o } : {} };
  }) : [];
}
function Zc(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function yc(e, t) {
  const c = {};
  for (const [r, o] of Object.entries(e))
    r === t ? c[""] = o : r.startsWith(`${t}.`) && (c[r.slice(t.length + 1)] = o);
  return c;
}
function vc(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const W = "__none", Ce = "__empty", we = (e) => e === "" ? Ce : e;
function xc(e, t) {
  return e == null || e === "" && !t.some((c) => c.value === "") ? W : we(String(e));
}
function Sc(e, t) {
  return e === W ? null : e === Ce ? "" : t ? Number(e) : e;
}
const Cc = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_region", "commerce_targets", "entries", "terms", "media", "asset"]);
function ae(e, t, c = {}, r = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...c, ...t };
  return e.filter((i) => Se(i, o) && !Cc.has(i.type) && !i.config?.secret).flatMap((i) => {
    const a = t[i.handle];
    if (i.type === "group") return ae(i.fields ?? [], a, o, r);
    const f = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", d = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "", m = i.type === "commerce_money" && typeof a == "number" ? r(a) : a;
    if (i.type === "commerce_money" || (f || d) && a !== null && a !== void 0 && a !== "")
      return [m == null || m === "" ? m : `${f}${String(m)}${d}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const u = oe(i), $ = (N) => u.find((g) => g.value === String(N))?.label ?? N;
      return [Array.isArray(a) ? a.map($).join(", ") : a == null ? a : $(a)];
    }
    return [a];
  });
}
function Ne(e) {
  var t, c, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (c = Ne(e[t])) && (r && (r += " "), r += c);
  } else for (c in e) e[c] && (r && (r += " "), r += c);
  return r;
}
function wc() {
  for (var e, t, c = 0, r = "", o = arguments.length; c < o; c++) (e = arguments[c]) && (t = Ne(e)) && (r && (r += " "), r += t);
  return r;
}
function H(...e) {
  return wc(e);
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
const Jc = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), Yc = (e) => /* @__PURE__ */ p(O, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), er = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), tr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), nr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), cr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), rr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), sr = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Nc = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), or = (e) => /* @__PURE__ */ n(O, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) });
function kc(e, t) {
  const c = e.trim();
  return t ? c.toUpperCase() : c;
}
function Tc(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((c) => String(c).trim()).filter((c) => c !== "");
}
function ke({ field: e, value: t, onChange: c, errors: r, id: o, describedBy: i }) {
  const { Button: a, Popover: f, PopoverAnchor: d, PopoverContent: m, PopoverTrigger: u, Command: $, CommandEmpty: N, CommandInput: g, CommandItem: b, CommandList: T } = j, P = e.config ?? {}, w = oe(e), L = P.creatable !== !1, k = P.uppercase === !0, s = Tc(t), [C, v] = _.useState(!1), [I, x] = _.useState(""), R = (h) => w.find((D) => D.value === h), A = (h) => R(h)?.label ?? h, V = (h) => w.filter((D) => D.label.toLowerCase() === A(h).toLowerCase()).length > 1, E = kc(I, k), z = E === "" || w.some((h) => h.value.toLowerCase() === E.toLowerCase() || h.label.toLowerCase() === E.toLowerCase()), F = (h) => c(s.includes(h) ? s.filter((D) => D !== h) : [...s, h]), U = () => {
    E !== "" && !s.includes(E) && c([...s, E]), x("");
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ p(f, { open: C, onOpenChange: (h) => {
      v(h), h || x("");
    }, children: [
      /* @__PURE__ */ n(d, { asChild: !0, children: /* @__PURE__ */ p("div", { className: H(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        r?.[""] && "cm:border-destructive"
      ), children: [
        s.map((h) => /* @__PURE__ */ p("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          A(h),
          V(h) && R(h)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: R(h)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": `Remove ${A(h)}`,
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => F(h),
              children: /* @__PURE__ */ n(Nc, { className: "cm:size-3" })
            }
          )
        ] }, h)),
        /* @__PURE__ */ n(u, { asChild: !0, children: /* @__PURE__ */ p(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": C,
            "aria-invalid": !!r?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: s.length === 0 ? String(P.placeholder ?? y("Choose…")) : y("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ p($, { children: [
        /* @__PURE__ */ n(g, { placeholder: typeof P.input_placeholder == "string" ? P.input_placeholder : y(L ? "Search or add…" : "Search…"), value: I, onValueChange: x }),
        /* @__PURE__ */ p(T, { children: [
          /* @__PURE__ */ n(N, { children: L && w.length === 0 ? y("Type to add.") : y(L && E !== "" ? "Not in the list." : "Nothing found.") }),
          L && !z && !s.includes(E) && /* @__PURE__ */ n(b, { value: `__add ${E}`, keywords: [I], onSelect: U, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: y("Add “:value”", { value: E }) }) }),
          [...w, ...s.filter((h) => !w.some((D) => D.value === h)).map((h) => ({ value: h, label: h }))].map((h) => /* @__PURE__ */ p(b, { value: `${h.label} ${h.hint ?? ""} ${h.value}`, onSelect: () => {
            F(h.value), x("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4", s.includes(h.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: h.label }),
            h.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: h.hint })
          ] }, h.value))
        ] })
      ] }) })
    ] }),
    s.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(a, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => c([]), children: y("Clear all") }) })
  ] });
}
const Te = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let q = { weight: "g", dimension: "mm" };
function $c(e) {
  q = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : q.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : q.dimension
  };
}
const ar = () => q.weight, ir = () => q.dimension;
function lr(e, t) {
  return e === null ? "" : String(Number((e / Te[t]).toFixed(6)));
}
function mr(e, t) {
  const c = e.trim().replace(",", ".");
  if (c === "") return null;
  const r = Number(c);
  return Number.isFinite(r) ? Math.max(0, Math.round(r * Te[t])) : null;
}
function ie() {
  const { props: e } = Q.usePage(), t = e.commerce ?? {};
  return Fe(t.currency), $c(t.units), t;
}
function ce(e, t) {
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
    return ce(e);
  }
  return `${r.year}-${r.month}-${r.day}T${r.hour === "24" ? "00" : r.hour}:${r.minute}`;
}
function de(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
function $e({ value: e, onChange: t, id: c }) {
  const { Input: r, Label: o } = j, { timezone: i } = ie(), a = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ n(o, { htmlFor: `${c}-start`, children: y("Starts") }),
        /* @__PURE__ */ n(
          r,
          {
            id: `${c}-start`,
            type: "datetime-local",
            value: ce(a.start, i),
            onChange: (f) => t({ ...a, start: de(f.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ n(o, { htmlFor: `${c}-end`, children: y("Ends") }),
        /* @__PURE__ */ n(
          r,
          {
            id: `${c}-end`,
            type: "datetime-local",
            value: ce(a.end, i),
            onChange: (f) => t({ ...a, end: de(f.target.value) })
          }
        )
      ] })
    ] }),
    i && /* @__PURE__ */ p("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: [
      "Store time (",
      i.replace(/_/g, " "),
      "), as the shop shows it."
    ] })
  ] });
}
function Ec({ field: e, id: t, value: c, errors: r, onChange: o }) {
  const { Button: i, MediaPickerInput: a, SortableList: f, SortableHandle: d } = j, m = Array.isArray(c) ? c : [], [u, $] = _.useState({}), [N, g] = _.useState(!1), b = m.filter((w) => !u[w]).join(","), T = typeof e.config?.max == "number" ? e.config.max : null;
  _.useEffect(() => {
    if (!b) return;
    const w = new AbortController(), L = new URLSearchParams();
    return b.split(",").forEach((k) => L.append("ids[]", k)), se(`${K("media/picker")}?${L}`, { signal: w.signal }).then(({ items: k }) => {
      w.signal.aborted || ($((s) => ({ ...s, ...Object.fromEntries(k.map((C) => [C.id, C])) })), g(!1));
    }).catch(() => {
      w.signal.aborted || g(!0);
    }), () => w.abort();
  }, [b]);
  const P = (w) => u[w]?.title || u[w]?.filename || `Image #${w}`;
  return /* @__PURE__ */ p("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(f, { items: m, getId: String, getLabel: P, onReorder: o, className: "cm:grid cm:gap-2", children: (w, { handle: L }) => /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(d, { ...L, label: `Move ${P(w)}` }),
      u[w]?.thumbnail && /* @__PURE__ */ n("img", { src: u[w].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: P(w) }),
      m[0] === w && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: y("Cover") }),
      /* @__PURE__ */ n(
        i,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": `Remove ${P(w)}`,
          onClick: () => o(m.filter((k) => k !== w)),
          children: y("Remove")
        }
      )
    ] }) }),
    (T === null || m.length < T) && /* @__PURE__ */ n(
      a,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: T === null ? null : T - m.length,
        types: ["image"],
        invalid: !!r?.[""],
        onChange: (w) => o(Array.from(/* @__PURE__ */ new Set([...m, ...w ?? []])))
      }
    ),
    N && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: y("Image previews could not be loaded.") })
  ] });
}
function Ee({
  value: e,
  onChange: t,
  id: c,
  placeholder: r,
  allowNull: o = !0,
  invalid: i
}) {
  const { Input: a } = j, f = (N) => N == null ? "" : ee(N).replace(/^[^\d-]+|[^\d]+$/g, ""), [d, m] = _.useState(f(e)), [u, $] = _.useState(!1);
  return _.useEffect(() => {
    u || m(f(e));
  }, [e, u]), /* @__PURE__ */ n(
    a,
    {
      id: c,
      inputMode: "decimal",
      value: d,
      placeholder: r,
      "aria-invalid": i || void 0,
      onFocus: () => $(!0),
      onChange: (N) => {
        m(N.target.value);
        const g = N.target.value.trim() === "" ? o ? null : 0 : be(N.target.value);
        (g !== null || N.target.value.trim() === "") && t(g);
      },
      onBlur: () => {
        $(!1), m(f(e));
      }
    }
  );
}
function _e({ field: e, value: t, onChange: c, errors: r, id: o }) {
  return ie(), /* @__PURE__ */ n(
    Ee,
    {
      id: o,
      value: t,
      onChange: c,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!r?.[""]
    }
  );
}
const ue = [
  { key: "province_code", label: y("Province") },
  { key: "city_code", label: y("City / regency") },
  { key: "district_code", label: y("District") },
  { key: "village_code", label: y("Village") }
], _c = { province: 1, city: 2, district: 3, village: 4 }, Z = /* @__PURE__ */ new Map();
function Lc(e, t) {
  const c = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return Z.has(c) || Z.set(c, se(c).then((r) => r.data).catch(() => (Z.delete(c), []))), Z.get(c);
}
function Le({ field: e, value: t, onChange: c, id: r }) {
  const { Label: o, Select: i, SelectTrigger: a, SelectValue: f, SelectContent: d, SelectItem: m } = j, u = e.config ?? {}, $ = String(u.api ?? ""), N = _c[u.depth ?? "district"] ?? 3, g = u.country_options ?? [], b = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, T = ue.slice(0, N), [P, w] = _.useState({}), L = [null, b.province_code, b.city_code, b.district_code];
  _.useEffect(() => {
    b.country !== "ID" || !$ || T.forEach((s, C) => {
      const v = L[C];
      C > 0 && !v || Lc($, v).then((I) => w((x) => ({ ...x, [s.key]: I })));
    });
  }, [$, b.country, b.province_code, b.city_code, b.district_code]);
  const k = (s, C) => {
    const v = { ...b };
    v[T[s].key] = C || null, ue.slice(s + 1).forEach((I) => {
      v[I.key] = null;
    }), c(v);
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    g.length > 0 && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-country`, children: y("Country") }),
      /* @__PURE__ */ p(
        i,
        {
          value: b.country,
          onValueChange: (s) => c({ country: s, province_code: null, city_code: null, district_code: null, village_code: null }),
          children: [
            /* @__PURE__ */ n(a, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(f, {}) }),
            /* @__PURE__ */ n(d, { children: g.map((s) => /* @__PURE__ */ n(m, { value: s.value, children: s.label }, s.value)) })
          ]
        }
      )
    ] }),
    b.country === "ID" && T.map((s, C) => /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${r}-${s.key}`, children: s.label }),
      /* @__PURE__ */ p(
        i,
        {
          value: b[s.key] ?? W,
          disabled: C > 0 && !L[C],
          onValueChange: (v) => k(C, v === W ? "" : v),
          children: [
            /* @__PURE__ */ n(a, { id: `${r}-${s.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(f, { placeholder: y("Choose…") }) }),
            /* @__PURE__ */ p(d, { children: [
              /* @__PURE__ */ n(m, { value: W, children: y("Choose…") }),
              (P[s.key] ?? []).map((v) => /* @__PURE__ */ n(m, { value: v.code, children: v.name }, v.code))
            ] })
          ]
        }
      )
    ] }, s.key))
  ] });
}
function Me({ field: e, value: t, onChange: c, id: r }) {
  const { Input: o, Badge: i } = j, a = e.config ?? {}, f = a.single === !0, d = Array.isArray(a.types) && a.types.length === 1 && a.types[0] === "product", m = Array.isArray(t) ? t : [], [u, $] = _.useState(""), [N, g] = _.useState([]), [b, T] = _.useState(!1), [P, w] = _.useState(null);
  _.useEffect(() => {
    if (!b) return;
    const s = new URLSearchParams({ q: u });
    (a.types ?? []).forEach((v) => s.append("types[]", v)), (a.taxonomies ?? []).forEach((v) => s.append("taxonomies[]", v));
    const C = setTimeout(() => se(`${a.api}?${s}`).then((v) => {
      g(v.data), w(u);
    }).catch(() => {
      g([]), w(u);
    }), 200);
    return () => clearTimeout(C);
  }, [u, b]);
  const L = (s) => m.some((C) => C.type === s.type && C.id === s.id), k = { product: y("Product"), variant: y("Variant"), term: y("Category/brand") };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((s) => /* @__PURE__ */ p(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ p("span", { className: "cm:text-muted-foreground", children: [
        k[s.type],
        ":"
      ] }),
      " ",
      s.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": y("Remove :name", { name: s.label }), onClick: () => c(m.filter((C) => !(C.type === s.type && C.id === s.id))), children: "×" })
    ] }, `${s.type}:${s.id}`)) }),
    /* @__PURE__ */ p("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: r,
          value: u,
          placeholder: d ? y("Search products…") : a.types && a.types.every((s) => s !== "term") ? y("Search products, variants or SKUs…") : y("Search products, SKUs, categories, brands…"),
          onFocus: () => T(!0),
          onClick: () => T(!0),
          onKeyDown: (s) => {
            s.key === "Escape" && b && (s.preventDefault(), T(!1));
          },
          onBlur: () => setTimeout(() => T(!1), 150),
          onChange: (s) => {
            $(s.target.value), T(!0);
          }
        }
      ),
      b && N.length === 0 && u.trim() !== "" && P === u && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: y("No matches for “:query”.", { query: u.trim() }) }),
      b && N.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: N.map((s) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          disabled: L(s),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (C) => C.preventDefault(),
          onClick: () => {
            const C = { type: s.type, id: s.id, label: s.label };
            c(f ? [C] : [...m, C]), $(""), T(!1);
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
const Mc = _.lazy(() => import("./ProductEditor-BQs2DwFl.js")), Pc = (e) => _.createElement(_.Suspense, { fallback: null }, _.createElement(Mc, e)), Ac = {
  commerce_money: _e,
  commerce_datetime_range: $e,
  commerce_region: Le,
  commerce_targets: Me,
  commerce_product: Pc,
  commerce_gallery: Ec,
  commerce_choices: ke
};
function Dc() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Ac).forEach(([t, c]) => e.registerFieldInput(t, c)));
}
const Ic = _.lazy(() => import("./ChartImpl-DFlbaoJ0.js"));
function Fc(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(_.Suspense, { fallback: t, children: /* @__PURE__ */ n(Ic, { ...e }) });
}
function Rc({ title: e, description: t, action: c }) {
  return /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    c && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: c })
  ] });
}
function dr({ className: e }) {
  const { Card: t, CardContent: c } = j;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ p(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function jc({ kpi: e, className: t }) {
  const { Card: c, CardContent: r } = j, { Link: o } = Q, i = e.change ?? null, a = /* @__PURE__ */ p(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    i !== null && /* @__PURE__ */ p(
      "span",
      {
        className: H("cm:text-xs cm:font-medium", i > 0 ? "cm:text-emerald-600" : i < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: y("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: i > 0 ? "▲" : i < 0 ? "▼" : "•" }),
          " ",
          Math.abs(i).toLocaleString(pc(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ p("span", { className: "cm:sr-only", children: [
            " ",
            i > 0 ? y("up from the previous period") : i < 0 ? y("down from the previous period") : y("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(c, { className: t, children: e.href ? /* @__PURE__ */ n(o, { href: K(e.href), className: "cm:block", children: a }) : a });
}
function Pe({ title: e, description: t, actions: c, primary: r, menu: o, back: i, children: a }) {
  const { Head: f } = Q, { PageHeader: d } = j;
  return /* @__PURE__ */ p(bc, { children: [
    /* @__PURE__ */ n(f, { title: e }),
    /* @__PURE__ */ n(d, { title: e, description: t, actions: c, primary: r, menu: o?.length ? o : void 0, back: i, children: a })
  ] });
}
function Oc(e, t, c, r) {
  const o = e.slice(0, c), i = e.slice(r), a = o !== "" && !/\s$/.test(o) ? " " : "", f = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", d = `${a}${t}${f}`;
  return { text: o + d + i, caret: o.length + d.length };
}
function Hc({ id: e, value: t, onChange: c, tokens: r, multiline: o, invalid: i, describedBy: a, maxLength: f }) {
  const { Input: d, Textarea: m } = j, u = _.useRef(null), $ = (g) => {
    const b = u.current, T = b?.selectionStart ?? t.length, P = b?.selectionEnd ?? t.length, w = Oc(t, g, T, P);
    c(w.text), requestAnimationFrame(() => {
      b?.focus(), b?.setSelectionRange(w.caret, w.caret);
    });
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      o ? m : d,
      {
        ref: u,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: f,
        "aria-invalid": i,
        "aria-describedby": a,
        onChange: (g) => c(g.target.value)
      }
    ),
    /* @__PURE__ */ p("div", { role: "group", "aria-label": y("Insert a placeholder"), className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: y("Insert:") }),
      r.map((g) => {
        const b = t.includes(g.value);
        return /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            title: g.value,
            "aria-pressed": b,
            onMouseDown: (T) => T.preventDefault(),
            onClick: () => $(g.value),
            className: H(
              "cm:inline-flex cm:items-center cm:gap-1 cm:rounded-full cm:border cm:px-2.5 cm:py-0.5 cm:text-xs cm:transition-colors cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              b ? "cm:border-foreground/20 cm:bg-muted cm:font-medium" : "cm:border-dashed cm:text-muted-foreground cm:hover:bg-muted cm:hover:text-foreground"
            ),
            children: [
              b && /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
              g.label
            ]
          },
          g.value
        );
      })
    ] })
  ] });
}
const G = ve, Vc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: _e,
  commerce_datetime_range: $e,
  commerce_region: Le,
  commerce_targets: Me,
  commerce_choices: ke
}, pe = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function te({ fields: e, values: t, onChange: c, errors: r = {}, pathPrefix: o = "values", section: i, scope: a = {} }) {
  const f = e, d = r, m = { ...a, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: f.filter((u) => Se(u, m)).map((u) => /* @__PURE__ */ n("div", { className: H(
    "cm:min-w-0",
    pe[u.width ?? 100] ?? pe[100],
    // A switch beside an input sits level with the input, not its label.
    u.type === "toggle" && (u.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    zc,
    {
      field: u,
      value: t?.[u.handle],
      path: `${o}.${u.handle}`,
      errors: d,
      hideLabel: !!i && u.label === i,
      scope: m,
      onChange: ($) => c({ ...t, [u.handle]: $ })
    }
  ) }, u.handle)) });
}
function zc({ field: e, value: t, onChange: c, path: r, errors: o, hideLabel: i = !1, scope: a = {} }) {
  const { Label: f } = G, d = r.replace(/[^A-Za-z0-9_-]+/g, "-"), m = o[r], u = e.instructions ? `${d}-help` : void 0, $ = [u, m ? `${d}-error` : void 0].filter(Boolean).join(" ") || void 0, N = e.label ?? e.handle, g = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ p("div", { role: "group", "aria-labelledby": i ? void 0 : `${d}-label`, "aria-label": i ? N : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !i && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${d}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: N }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(ge, { field: e, value: t, onChange: c, id: d, path: r, errors: o, describedBy: $, label: N, scope: a }),
    i && u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !g && /* @__PURE__ */ p(f, { htmlFor: e.type === "repeater" ? void 0 : d, id: `${d}-label`, className: i ? "cm:sr-only" : void 0, children: [
      N,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(ge, { field: e, value: t, onChange: c, id: d, path: r, errors: o, describedBy: $, label: N, scope: a }),
    u && /* @__PURE__ */ n("p", { id: u, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${d}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function ge({ field: e, value: t, onChange: c, id: r, path: o, errors: i, describedBy: a, label: f, scope: d = {} }) {
  const { Input: m, Textarea: u, Switch: $, Label: N, MediaPickerInput: g, RichTextEditor: b, Checkbox: T, Select: P, SelectTrigger: w, SelectValue: L, SelectContent: k, SelectItem: s } = G, C = i[o] !== void 0, v = e.config ?? {}, I = Vc[e.type];
  if (I)
    return /* @__PURE__ */ n(I, { field: e, value: t, onChange: c, errors: yc(i, o), id: r, describedBy: a });
  if (Array.isArray(v.tokens) && v.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      Hc,
      {
        id: r,
        value: typeof t == "string" ? t : "",
        onChange: c,
        tokens: v.tokens,
        multiline: e.type === "textarea",
        invalid: C,
        describedBy: a,
        maxLength: typeof v.max == "number" ? v.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        u,
        {
          id: r,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": C,
          "aria-describedby": a,
          onChange: (x) => c(x.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ n(
        m,
        {
          id: r,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": C,
          "aria-describedby": a,
          min: v.min,
          max: v.max,
          step: v.step ?? "any",
          onChange: (x) => c(vc(x.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        m,
        {
          id: r,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": C,
          "aria-describedby": a,
          onChange: (x) => c(x.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n($, { id: r, checked: t === !0, "aria-describedby": a, onCheckedChange: (x) => c(x) }),
        /* @__PURE__ */ n(N, { htmlFor: r, children: f })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const x = oe(e), R = e.type !== "select";
      if (v.multiple === !0) {
        const E = (Array.isArray(t) ? t : []).map(String), z = (F, U) => {
          const h = U ? [...E, F] : E.filter((D) => D !== F);
          c(R ? h.map(Number) : h);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": a, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: x.map((F) => /* @__PURE__ */ p("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(T, { checked: E.includes(F.value), onCheckedChange: (U) => z(F.value, U === !0) }),
          F.label,
          F.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: F.hint })
        ] }, F.value)) });
      }
      const A = Array.isArray(t) ? t[0] : t, V = xc(A, x);
      return /* @__PURE__ */ p(P, { value: V, onValueChange: (E) => c(Sc(E, R)), children: [
        /* @__PURE__ */ n(w, { id: r, className: "cm:w-full", "aria-invalid": C, "aria-describedby": a, children: /* @__PURE__ */ n(L, { placeholder: "—" }) }),
        /* @__PURE__ */ p(k, { children: [
          (!e.required || V === W) && /* @__PURE__ */ n(s, { value: W, children: "—" }),
          x.map((E) => /* @__PURE__ */ p(s, { value: we(E.value), children: [
            E.label,
            E.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: E.hint })
          ] }, E.value))
        ] })
      ] });
    }
    case "media":
    case "asset":
      return /* @__PURE__ */ n(
        g,
        {
          id: r,
          value: t ?? null,
          multiple: v.multiple === !0,
          max: v.max,
          invalid: C,
          types: Array.isArray(v.types) ? v.types : v.image_only ? ["image"] : void 0,
          onChange: (x) => c(x)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        b,
        {
          id: r,
          value: typeof t == "string" ? t : "",
          invalid: C,
          labelledBy: `${r}-label`,
          onChange: (x) => c(x ?? "")
        }
      );
    case "group":
      return v.per_language === !0 ? /* @__PURE__ */ n(Bc, { field: e, value: t, onChange: c, path: o, errors: i }) : /* @__PURE__ */ n(te, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: o, scope: d, onChange: (x) => c(x) });
    case "repeater":
      return /* @__PURE__ */ n(Uc, { field: e, value: t, onChange: c, path: o, errors: i, label: f, scope: d });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: r,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": C,
          "aria-describedby": a,
          maxLength: void 0,
          placeholder: v.placeholder,
          onChange: (x) => c(x.target.value)
        }
      );
  }
}
const Ae = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Ae(t)));
function Uc({ field: e, value: t, onChange: c, path: r, errors: o, label: i, scope: a = {} }) {
  const { Button: f } = G, d = Array.isArray(t) ? t : [], m = ne([]), u = ne(0);
  for (; m.current.length < d.length; ) m.current.push(u.current++);
  m.current.length = d.length;
  const [$, N] = re(() => /* @__PURE__ */ new Set()), g = (k, s) => {
    m.current = s, c(k);
  }, b = () => Object.fromEntries((e.fields ?? []).map((k) => [k.handle, k.config?.default !== void 0 ? k.config.default : k.type === "toggle" ? !1 : null])), T = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, P = (k) => /^[aeiou]/i.test(k) ? "an" : "a", w = typeof e.config?.max == "number" ? e.config.max : null, L = (k, s) => k.map((C, v) => v === s - 1 ? k[s] : v === s ? k[s - 1] : C);
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    d.map((k, s) => {
      const C = m.current[s], v = `${r}.${s}`, I = Object.keys(o).some((h) => h === v || h.startsWith(`${v}.`)), x = e.config?.summary_targets, R = typeof x == "string" ? k[x] : null, A = Array.isArray(R) ? R.flatMap((h) => typeof h?.label == "string" && h.label ? [h.label] : []) : [], E = (A.length > 1 ? `${A[0]} +${A.length - 1}` : A[0]) ?? G.cardSummary(ae(e.fields ?? [], k, a, ee)), z = I || $.has(C) || E === "", F = () => N((h) => {
        const D = new Set(h);
        return z ? D.delete(C) : D.add(C), D;
      }), U = `${v.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ p("div", { className: H("cm:rounded-lg cm:border cm:bg-card", I && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ p(
            "button",
            {
              type: "button",
              "aria-expanded": z,
              "aria-controls": U,
              onClick: F,
              disabled: I || E === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: H("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !z && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ p("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  s + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: E || (Ae(k) && T ? `${T.charAt(0).toUpperCase()}${T.slice(1)} ${s + 1}` : y("New :item", { item: T ?? i.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            f,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: s === 0,
              "aria-label": y("Move :number up", { number: s + 1 }),
              onClick: () => g(L(d, s), L(m.current, s)),
              children: y("Move up")
            }
          ),
          /* @__PURE__ */ n(
            f,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": y("Remove :number", { number: s + 1 }),
              onClick: () => g(d.filter((h, D) => D !== s), m.current.filter((h, D) => D !== s)),
              children: y("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: U, hidden: !z, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          te,
          {
            fields: e.fields ?? [],
            values: k,
            errors: o,
            pathPrefix: v,
            scope: a,
            onChange: (h) => g(d.map((D, Ie) => Ie === s ? h : D), m.current)
          }
        ) })
      ] }, C);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      f,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: w !== null && d.length >= w,
        onClick: () => {
          const k = u.current++;
          N((s) => new Set(s).add(k)), g([...d, b()], [...m.current, k]);
        },
        children: T ? y(P(T) === "an" ? y("Add an :item") : y("Add a :item"), { item: T }) : y("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function Bc({ field: e, value: t, onChange: c, path: r, errors: o }) {
  const { LanguageTabs: i } = G, a = t ?? {}, f = e.fields ?? [], d = String(e.config?.main ?? f[0]?.handle ?? ""), m = (g) => Object.keys(o).some((b) => b === `${r}.${g}` || b.startsWith(`${r}.${g}.`)), [u, $] = re(() => f.find((g) => m(g.handle))?.handle ?? d), N = (g) => a[g] === null || a[g] === void 0 || a[g] === "";
  return /* @__PURE__ */ n(
    i,
    {
      value: u,
      onValueChange: $,
      label: e.label,
      languages: f.map((g) => ({
        code: g.handle,
        name: g.label,
        main: g.handle === d,
        missing: g.handle !== d && N(g.handle),
        status: m(g.handle) ? { tone: "warning", label: y("Has an error") } : void 0
      })),
      children: (g) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          te,
          {
            fields: f.filter((b) => b.handle === g),
            values: a,
            errors: o,
            pathPrefix: r,
            section: f.find((b) => b.handle === g)?.label ?? null,
            onChange: (b) => c(b)
          }
        )
      )
    }
  );
}
function Wc({ form: e, id: t, storageKey: c, footer: r, onProcessing: o }) {
  const { Button: i, Card: a, CardContent: f, CollapsibleCard: d, CollapsibleCardGroup: m, useUnsavedChanges: u } = j, $ = j.cardSummary, { data: N, setData: g, errors: b, processing: T, isDirty: P, ...w } = Q.useForm({ values: e.values }), L = _.useRef(!1), k = () => {
    L.current || (L.current = !0, w[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      L.current = !1;
    } }));
  };
  _.useEffect(() => o?.(T), [T, o]), u(P, k);
  const s = e.fields, C = e.sections?.length ? e.sections : [{ title: null, description: null, fields: s.map((x) => x.handle) }], v = Object.keys(b), I = (x, R = null) => /* @__PURE__ */ n(
    te,
    {
      fields: s.filter((A) => x.includes(A.handle)),
      values: N.values,
      errors: b,
      pathPrefix: "values",
      section: R,
      onChange: (A) => g("values", A)
    }
  );
  return /* @__PURE__ */ p("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (x) => {
    x.preventDefault(), k();
  }, children: [
    b.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: b.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: C.map((x, R) => x.title === null ? /* @__PURE__ */ n(a, { children: /* @__PURE__ */ n(f, { children: I(x.fields) }) }, `untitled-${R}`) : /* @__PURE__ */ n(
      d,
      {
        title: x.title,
        description: x.description ?? void 0,
        summary: $(ae(s.filter((A) => x.fields.includes(A.handle)), N.values)) || void 0,
        storageKey: c ? `${c}:${x.title}` : void 0,
        hasErrors: x.fields.some((A) => v.some((V) => V === `values.${A}` || V.startsWith(`values.${A}.`))),
        children: I(x.fields, x.title)
      },
      x.title
    )) }),
    (t === void 0 || r) && /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(i, { type: "submit", disabled: T, children: e.submitLabel }),
      r
    ] })
  ] });
}
function De({ items: e, current: t, label: c = y("Sections") }) {
  const { Link: r } = Q;
  return /* @__PURE__ */ n("nav", { "aria-label": c, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((o) => /* @__PURE__ */ n(
    r,
    {
      href: K(o.href),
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
function qc({ sections: e, current: t, title: c, description: r, primary: o, parent: i, children: a }) {
  ie();
  const f = i ? { label: i.label, href: K(i.href) } : void 0;
  return uc([{ label: y("Shop") }, { label: y("Store settings"), href: K("commerce/settings") }, ...f ? [f] : [], { label: c }]), /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(De, { items: e, current: t, label: y("Store settings") }),
    /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Pe, { title: c, description: r, primary: o, back: f }),
      a
    ] })
  ] });
}
const he = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function Kc({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: H("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", he[e] ?? he.neutral), children: t });
}
function Gc() {
  Object.assign(J.components, { Chart: Fc, EmptyState: Rc, KpiCard: jc, MoneyInput: Ee, PageHeader: Pe, SchemaFormView: Wc, SectionNav: De, SettingsLayout: qc, StatusBadge: Kc });
}
je();
Gc();
Dc();
fc();
export {
  et as $,
  tr as A,
  cr as B,
  Fc as C,
  ze as D,
  Rc as E,
  bc as F,
  rr as G,
  sr as H,
  lc as I,
  lr as J,
  dr as K,
  mr as L,
  Ee as M,
  Zc as N,
  ar as O,
  Pe as P,
  ir as Q,
  _ as R,
  Kc as S,
  Me as T,
  ve as U,
  rt as V,
  ct as W,
  Nc as X,
  wc as Y,
  tt as Z,
  ut as _,
  K as a,
  Ye as a0,
  $t as a1,
  St as a2,
  ne as a3,
  dt as a4,
  ht as a5,
  yt as a6,
  xt as a7,
  ot as a8,
  He as a9,
  Ve as aa,
  Be as ab,
  n as b,
  j as c,
  ie as d,
  J as e,
  jc as f,
  ee as g,
  Qc as h,
  Q as i,
  p as j,
  or as k,
  se as l,
  Wc as m,
  te as n,
  Xc as o,
  pc as p,
  Le as q,
  H as r,
  qc as s,
  y as t,
  uc as u,
  re as v,
  Jc as w,
  er as x,
  Yc as y,
  nr as z
};
