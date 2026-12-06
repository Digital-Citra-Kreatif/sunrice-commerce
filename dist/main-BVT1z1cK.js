const he = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let J = he;
function Ie(e) {
  J = { ...he, ...e ?? {} };
}
function Y(e, t = J) {
  const c = e < 0, r = Math.abs(Math.round(e)), a = 10 ** t.decimals, l = Math.floor(r / a).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), o = t.decimals > 0 ? t.decimal + String(r % a).padStart(t.decimals, "0") : "", f = l + o, u = t.space ? " " : "", m = t.position === "left" ? `${t.symbol}${u}${f}` : `${f}${u}${t.symbol}`;
  return c ? `-${m}` : m;
}
const Fe = new Intl.NumberFormat(void 0, { notation: "compact", maximumFractionDigits: 2 });
function Kc(e, t = J) {
  const c = Math.abs(e) / 10 ** t.decimals;
  if (c < 1e3)
    return Y(e, t);
  const r = Fe.format(c), a = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${a}${r}` : `${r}${a}${t.symbol}`);
}
function fe(e, t = J) {
  let c = e.replace(t.symbol, "").replace(/\s/g, "");
  const r = c.startsWith("-");
  c = c.replace(/^-/, "").split(t.thousands).join("");
  const [a, l = ""] = c.split(t.decimal);
  if (!/^\d*$/.test(a) || !/^\d*$/.test(l) || a + l === "")
    return null;
  const o = Number(a || "0") * 10 ** t.decimals + Number(l.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
  return r ? -o : o;
}
const U = {
  orderPanels: {},
  dashboardWidgets: {},
  settingsSections: {},
  productTabs: {}
}, Z = {
  version: 1,
  registerOrderPanel: (e, t) => {
    U.orderPanels[e] = t;
  },
  registerDashboardWidget: (e, t) => {
    U.dashboardWidgets[e] = t;
  },
  registerSettingsSection: (e, t) => {
    U.settingsSections[e] = t;
  },
  registerProductTab: (e, t) => {
    U.productTabs[e] = t;
  },
  orderPanels: () => U.orderPanels,
  dashboardWidgets: () => U.dashboardWidgets,
  settingsSections: () => U.settingsSections,
  productTabs: () => U.productTabs,
  formatMoney: Y,
  parseMoney: fe,
  components: {}
};
function Re() {
  window.SunriceCommerce = Z;
  const e = window.SunriceCommerceQueue ?? [];
  (() => {
    for (; e.length > 0; ) {
      const c = e.shift();
      try {
        c?.(Z);
      } catch (r) {
        console.error("SunriceCommerceQueue call failed", r);
      }
    }
  })(), e.push = ((...c) => (c.forEach((r) => r(Z)), e.length)), window.SunriceCommerceQueue = e;
}
const v = globalThis.Sunrice?.modules?.react;
if (!v)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const je = v.Activity, Oe = v.Children, He = v.Component, Ve = v.Fragment, ze = v.Profiler, Ue = v.PureComponent, Be = v.StrictMode, We = v.Suspense, qe = v.ViewTransition, Ke = v.act, Ge = v.addTransitionType, Qe = v.cache, Xe = v.cacheSignal, Ze = v.captureOwnerStack, Je = v.cloneElement, Ye = v.createContext, et = v.createElement, tt = v.createRef, nt = v.forwardRef, ct = v.isValidElement, rt = v.lazy, st = v.memo, ot = v.startTransition, at = v.unstable_useCacheRefresh, it = v.use, lt = v.useActionState, mt = v.useCallback, dt = v.useContext, ut = v.useDebugValue, pt = v.useDeferredValue, gt = v.useEffect, ht = v.useEffectEvent, ft = v.useId, bt = v.useImperativeHandle, yt = v.useInsertionEffect, xt = v.useLayoutEffect, vt = v.useMemo, St = v.useOptimistic, Ct = v.useReducer, te = v.useRef, ce = v.useState, wt = v.useSyncExternalStore, Nt = v.useTransition, kt = v.version, Tt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Activity: je,
  Children: Oe,
  Component: He,
  Fragment: Ve,
  Profiler: ze,
  PureComponent: Ue,
  StrictMode: Be,
  Suspense: We,
  ViewTransition: qe,
  act: Ke,
  addTransitionType: Ge,
  cache: Qe,
  cacheSignal: Xe,
  captureOwnerStack: Ze,
  cloneElement: Je,
  createContext: Ye,
  createElement: et,
  createRef: tt,
  default: v,
  forwardRef: nt,
  isValidElement: ct,
  lazy: rt,
  memo: st,
  startTransition: ot,
  unstable_useCacheRefresh: at,
  use: it,
  useActionState: lt,
  useCallback: mt,
  useContext: dt,
  useDebugValue: ut,
  useDeferredValue: pt,
  useEffect: gt,
  useEffectEvent: ht,
  useId: ft,
  useImperativeHandle: bt,
  useInsertionEffect: yt,
  useLayoutEffect: xt,
  useMemo: vt,
  useOptimistic: St,
  useReducer: Ct,
  useRef: te,
  useState: ce,
  useSyncExternalStore: wt,
  useTransition: Nt,
  version: kt
}, Symbol.toStringTag, { value: "Module" })), L = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!L)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
L.App;
L.Deferred;
L.Form;
const $t = L.Head;
L.InfiniteScroll;
const _t = L.Link;
L.WhenMounted;
L.WhenVisible;
L.config;
L.createInertiaApp;
L.http;
L.progress;
L.resetLayoutProps;
const Et = L.router;
L.setLayoutProps;
const Lt = L.useForm;
L.useFormContext;
L.useHttp;
const Mt = L.usePage;
L.usePoll;
L.usePrefetch;
L.useRemember;
const i = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!i)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Pt = i.Badge, At = i.Button, Dt = i.Card, It = i.CardContent, Ft = i.CardDescription, Rt = i.CardFooter, jt = i.CardHeader, Ot = i.cardSummary, Ht = i.CardTitle, Vt = i.Checkbox, zt = i.CodeEditor, Ut = i.CollapsibleCard, Bt = i.CollapsibleCardGroup, Wt = i.Command, qt = i.CommandEmpty, Kt = i.CommandGroup, Gt = i.CommandInput, Qt = i.CommandItem, Xt = i.CommandList, Zt = i.CommandSeparator, Jt = i.DatePicker, Yt = i.DeveloperHelp, en = i.Dialog, tn = i.DialogContent, nn = i.DialogDescription, cn = i.DialogFooter, rn = i.DialogHeader, sn = i.DialogTitle, on = i.DialogTrigger, an = i.DropdownMenu, ln = i.DropdownMenuCheckboxItem, mn = i.DropdownMenuContent, dn = i.DropdownMenuItem, un = i.DropdownMenuLabel, pn = i.DropdownMenuSeparator, gn = i.DropdownMenuTrigger, hn = i.FormSections, fn = i.Input, bn = i.KeptEditsNotice, yn = i.Label, xn = i.LanguageTabs, vn = i.LinkAttributes, Sn = i.LinkSourcePicker, Cn = i.MediaPickerInput, wn = i.moveItem, Nn = i.PageHeader, kn = i.Popover, Tn = i.PopoverAnchor, $n = i.PopoverContent, _n = i.PopoverTrigger, En = i.registerCommandSource, Ln = i.RichTextEditor, Mn = i.Select, Pn = i.SelectContent, An = i.SelectItem, Dn = i.SelectTrigger, In = i.SelectValue, Fn = i.Separator, Rn = i.SettingsLayout, jn = i.SettingsNav, On = i.Skeleton, Hn = i.SortableHandle, Vn = i.SortableList, zn = i.Switch, Un = i.Table, Bn = i.TableBody, Wn = i.TableCell, qn = i.TableHead, Kn = i.TableHeader, Gn = i.TableRow, Qn = i.Tabs, Xn = i.TabsContent, Zn = i.TabsList, Jn = i.TabsTrigger, Yn = i.Textarea, ec = i.Tooltip, tc = i.TooltipContent, nc = i.TooltipTrigger, cc = i.toast, rc = i.TrashBanner, sc = i.TrashHint, oc = i.TrashTitle, be = i.useBreadcrumbs, ac = i.useEditLock, ic = i.useTablePreferences, lc = i.useUnsavedChanges, mc = i.ViewingNotice, ye = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Badge: Pt,
  Button: At,
  Card: Dt,
  CardContent: It,
  CardDescription: Ft,
  CardFooter: Rt,
  CardHeader: jt,
  CardTitle: Ht,
  Checkbox: Vt,
  CodeEditor: zt,
  CollapsibleCard: Ut,
  CollapsibleCardGroup: Bt,
  Command: Wt,
  CommandEmpty: qt,
  CommandGroup: Kt,
  CommandInput: Gt,
  CommandItem: Qt,
  CommandList: Xt,
  CommandSeparator: Zt,
  DatePicker: Jt,
  DeveloperHelp: Yt,
  Dialog: en,
  DialogContent: tn,
  DialogDescription: nn,
  DialogFooter: cn,
  DialogHeader: rn,
  DialogTitle: sn,
  DialogTrigger: on,
  DropdownMenu: an,
  DropdownMenuCheckboxItem: ln,
  DropdownMenuContent: mn,
  DropdownMenuItem: dn,
  DropdownMenuLabel: un,
  DropdownMenuSeparator: pn,
  DropdownMenuTrigger: gn,
  FormSections: hn,
  Input: fn,
  KeptEditsNotice: bn,
  Label: yn,
  LanguageTabs: xn,
  LinkAttributes: vn,
  LinkSourcePicker: Sn,
  MediaPickerInput: Cn,
  PageHeader: Nn,
  Popover: kn,
  PopoverAnchor: Tn,
  PopoverContent: $n,
  PopoverTrigger: _n,
  RichTextEditor: Ln,
  Select: Mn,
  SelectContent: Pn,
  SelectItem: An,
  SelectTrigger: Dn,
  SelectValue: In,
  Separator: Fn,
  SettingsLayout: Rn,
  SettingsNav: jn,
  Skeleton: On,
  SortableHandle: Hn,
  SortableList: Vn,
  Switch: zn,
  Table: Un,
  TableBody: Bn,
  TableCell: Wn,
  TableHead: qn,
  TableHeader: Kn,
  TableRow: Gn,
  Tabs: Qn,
  TabsContent: Xn,
  TabsList: Zn,
  TabsTrigger: Jn,
  Textarea: Yn,
  Tooltip: ec,
  TooltipContent: tc,
  TooltipTrigger: nc,
  TrashBanner: rc,
  TrashHint: sc,
  TrashTitle: oc,
  ViewingNotice: mc,
  cardSummary: Ot,
  moveItem: wn,
  registerCommandSource: En,
  toast: cc,
  useBreadcrumbs: be,
  useEditLock: ac,
  useTablePreferences: ic,
  useUnsavedChanges: lc
}, Symbol.toStringTag, { value: "Module" })), ie = 3, xe = () => window.Sunrice, _ = Tt, R = ye, G = {
  router: Et,
  Link: _t,
  Head: $t,
  usePage: Mt,
  useForm: Lt
}, Gc = R.toast, dc = be;
function q(e = "") {
  return e.startsWith("/") ? e : xe().adminUrl(e);
}
async function re(e, t = {}) {
  const c = document.querySelector('meta[name="csrf-token"]')?.content, r = await fetch(e, {
    credentials: "same-origin",
    ...t,
    headers: { Accept: "application/json", "X-Requested-With": "XMLHttpRequest", ...c ? { "X-CSRF-TOKEN": c } : {}, ...t.headers }
  });
  if (!r.ok)
    throw new Error(`${r.status} ${r.statusText}`);
  return await r.json();
}
function uc(e) {
  const t = xe();
  if (t.version !== ie)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ie}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [c, r] of Object.entries(e))
    t.registerPageLoader(c, r);
}
const pc = {
  "Commerce/Confirmations/Index": () => import("./Index-CAPoHYvN.js"),
  "Commerce/Customers/Show": () => import("./Show-UodHxrqX.js"),
  "Commerce/Dashboard": () => import("./Dashboard-D9Fh_hk8.js"),
  "Commerce/Inventory/Index": () => import("./Index-5PACdR0r.js"),
  "Commerce/Loyalty/Show": () => import("./Show-DgGQa1Cv.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-ZjTAoi_D.js"),
  "Commerce/Marketing/Report": () => import("./Report-OHQ8qEL_.js"),
  "Commerce/Orders/Editor": () => import("./Editor-D4hfu70g.js"),
  "Commerce/Orders/Show": () => import("./Show-sY2-2Cfg.js"),
  "Commerce/Products/Index": () => import("./Index-DogeHrOu.js"),
  "Commerce/Products/Import": () => import("./Import-C-MDwDB6.js"),
  "Commerce/Reports/Show": () => import("./Show-icy30JSv.js"),
  "Commerce/Settings/Section": () => import("./Section-DYOzrAaG.js"),
  "Commerce/Settings/Emails": () => import("./Emails-BccDFWgg.js"),
  "Commerce/Settings/Features": () => import("./Features-BbcFvQeW.js"),
  "Commerce/Settings/Payments": () => import("./Payments-DXse_jWT.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-BmqbZzVO.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-DF2D6Pu8.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-DMUlGzWn.js")
};
function gc() {
  uc(pc);
}
const Q = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!Q)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const hc = Q.Fragment, n = Q.jsx, d = Q.jsxs;
Q.jsx;
const le = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function ve(e, t) {
  const c = e.condition;
  if (!c) return !0;
  const r = "rules" in c ? c.rules : [c];
  if (r.length === 0) return !0;
  const a = r.map((l) => {
    const o = t?.[l.field], f = o != null && o !== "" && o !== !1 && !(Array.isArray(o) && o.length === 0), u = (Array.isArray(o) ? o : [o]).map(le).includes(le(l.value));
    return l.operator === "equals" ? u : l.operator === "not_equals" ? !u : l.operator === "filled" ? f : !f;
  });
  return "rules" in c && c.match === "any" ? a.includes(!0) : !a.includes(!1);
}
function se(e) {
  const t = e.config?.options;
  return Array.isArray(t) ? t.map((c) => {
    if (typeof c != "object" || c === null) return { value: String(c), label: String(c) };
    const r = c, a = typeof r.hint == "string" && r.hint !== "" ? r.hint : void 0;
    return { value: String(r.value), label: String(r.label ?? r.value), ...a ? { hint: a } : {} };
  }) : [];
}
function Qc(e) {
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(e) ? e.charAt(0).toUpperCase() + e.slice(1).replace(/[-_]/g, " ") : e;
}
function fc(e, t) {
  const c = {};
  for (const [r, a] of Object.entries(e))
    r === t ? c[""] = a : r.startsWith(`${t}.`) && (c[r.slice(t.length + 1)] = a);
  return c;
}
function bc(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const B = "__none", Se = "__empty", Ce = (e) => e === "" ? Se : e;
function yc(e, t) {
  return e == null || e === "" && !t.some((c) => c.value === "") ? B : Ce(String(e));
}
function xc(e, t) {
  return e === B ? null : e === Se ? "" : t ? Number(e) : e;
}
const vc = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_region", "commerce_targets", "entries", "terms", "media", "asset"]);
function oe(e, t, c = {}, r = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const a = { ...c, ...t };
  return e.filter((l) => ve(l, a) && !vc.has(l.type) && !l.config?.secret).flatMap((l) => {
    const o = t[l.handle];
    if (l.type === "group") return oe(l.fields ?? [], o, a, r);
    const f = typeof l.config?.summary_prefix == "string" ? l.config.summary_prefix : "", u = typeof l.config?.summary_suffix == "string" ? l.config.summary_suffix : "", m = l.type === "commerce_money" && typeof o == "number" ? r(o) : o;
    if (l.type === "commerce_money" || (f || u) && o !== null && o !== void 0 && o !== "")
      return [m == null || m === "" ? m : `${f}${String(m)}${u}`];
    if (l.type === "select" || l.type === "commerce_choices") {
      const p = se(l), T = (w) => p.find((g) => g.value === String(w))?.label ?? w;
      return [Array.isArray(o) ? o.map(T).join(", ") : o == null ? o : T(o)];
    }
    return [o];
  });
}
function we(e) {
  var t, c, r = "";
  if (typeof e == "string" || typeof e == "number") r += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var a = e.length;
    for (t = 0; t < a; t++) e[t] && (c = we(e[t])) && (r && (r += " "), r += c);
  } else for (c in e) e[c] && (r && (r += " "), r += c);
  return r;
}
function Sc() {
  for (var e, t, c = 0, r = "", a = arguments.length; c < a; c++) (e = arguments[c]) && (t = we(e)) && (r && (r += " "), r += t);
  return r;
}
function O(...e) {
  return Sc(e);
}
function j({ className: e, children: t }) {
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
const Xc = (e) => /* @__PURE__ */ d(j, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), Zc = (e) => /* @__PURE__ */ d(j, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), Jc = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), Yc = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), er = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), tr = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), nr = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), cr = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Cc = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), rr = (e) => /* @__PURE__ */ n(j, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) });
function wc(e, t) {
  const c = e.trim();
  return t ? c.toUpperCase() : c;
}
function Nc(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((c) => String(c).trim()).filter((c) => c !== "");
}
function Ne({ field: e, value: t, onChange: c, errors: r, id: a, describedBy: l }) {
  const { Button: o, Popover: f, PopoverAnchor: u, PopoverContent: m, PopoverTrigger: p, Command: T, CommandEmpty: w, CommandInput: g, CommandItem: b, CommandList: k } = R, M = e.config ?? {}, C = se(e), E = M.creatable !== !1, N = M.uppercase === !0, s = Nc(t), [S, y] = _.useState(!1), [D, x] = _.useState(""), F = (h) => C.find((A) => A.value === h), P = (h) => F(h)?.label ?? h, H = (h) => C.filter((A) => A.label.toLowerCase() === P(h).toLowerCase()).length > 1, $ = wc(D, N), V = $ === "" || C.some((h) => h.value.toLowerCase() === $.toLowerCase() || h.label.toLowerCase() === $.toLowerCase()), I = (h) => c(s.includes(h) ? s.filter((A) => A !== h) : [...s, h]), z = () => {
    $ !== "" && !s.includes($) && c([...s, $]), x("");
  };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ d(f, { open: S, onOpenChange: (h) => {
      y(h), h || x("");
    }, children: [
      /* @__PURE__ */ n(u, { asChild: !0, children: /* @__PURE__ */ d("div", { className: O(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        r?.[""] && "cm:border-destructive"
      ), children: [
        s.map((h) => /* @__PURE__ */ d("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          P(h),
          H(h) && F(h)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: F(h)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": `Remove ${P(h)}`,
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => I(h),
              children: /* @__PURE__ */ n(Cc, { className: "cm:size-3" })
            }
          )
        ] }, h)),
        /* @__PURE__ */ n(p, { asChild: !0, children: /* @__PURE__ */ d(
          "button",
          {
            id: a,
            type: "button",
            role: "combobox",
            "aria-expanded": S,
            "aria-invalid": !!r?.[""],
            "aria-describedby": l,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: s.length === 0 ? String(M.placeholder ?? "Choose…") : "Add…" }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(m, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ d(T, { children: [
        /* @__PURE__ */ n(g, { placeholder: typeof M.input_placeholder == "string" ? M.input_placeholder : E ? "Search or add…" : "Search…", value: D, onValueChange: x }),
        /* @__PURE__ */ d(k, { children: [
          /* @__PURE__ */ n(w, { children: E && C.length === 0 ? "Type to add." : E && $ !== "" ? "Not in the list." : "Nothing found." }),
          E && !V && !s.includes($) && /* @__PURE__ */ n(b, { value: `__add ${$}`, keywords: [D], onSelect: z, children: /* @__PURE__ */ d("span", { className: "cm:truncate", children: [
            "Add “",
            $,
            "”"
          ] }) }),
          [...C, ...s.filter((h) => !C.some((A) => A.value === h)).map((h) => ({ value: h, label: h }))].map((h) => /* @__PURE__ */ d(b, { value: `${h.label} ${h.hint ?? ""} ${h.value}`, onSelect: () => {
            I(h.value), x("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: O("cm:size-4", s.includes(h.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: h.label }),
            h.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: h.hint })
          ] }, h.value))
        ] })
      ] }) })
    ] }),
    s.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(o, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => c([]), children: "Clear all" }) })
  ] });
}
const ke = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let W = { weight: "g", dimension: "mm" };
function kc(e) {
  W = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : W.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : W.dimension
  };
}
const sr = () => W.weight, or = () => W.dimension;
function ar(e, t) {
  return e === null ? "" : String(Number((e / ke[t]).toFixed(6)));
}
function ir(e, t) {
  const c = e.trim().replace(",", ".");
  if (c === "") return null;
  const r = Number(c);
  return Number.isFinite(r) ? Math.max(0, Math.round(r * ke[t])) : null;
}
function ae() {
  const { props: e } = G.usePage(), t = e.commerce ?? {};
  return Ie(t.currency), kc(t.units), t;
}
function ne(e, t) {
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
    }).formatToParts(c).map((a) => [a.type, a.value]));
  } catch {
    return ne(e);
  }
  return `${r.year}-${r.month}-${r.day}T${r.hour === "24" ? "00" : r.hour}:${r.minute}`;
}
function me(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
function Te({ value: e, onChange: t, id: c }) {
  const { Input: r, Label: a } = R, { timezone: l } = ae(), o = { start: e?.start ?? null, end: e?.end ?? null };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1.5", children: [
    /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: [
      /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ n(a, { htmlFor: `${c}-start`, children: "Starts" }),
        /* @__PURE__ */ n(
          r,
          {
            id: `${c}-start`,
            type: "datetime-local",
            value: ne(o.start, l),
            onChange: (f) => t({ ...o, start: me(f.target.value) })
          }
        )
      ] }),
      /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ n(a, { htmlFor: `${c}-end`, children: "Ends" }),
        /* @__PURE__ */ n(
          r,
          {
            id: `${c}-end`,
            type: "datetime-local",
            value: ne(o.end, l),
            onChange: (f) => t({ ...o, end: me(f.target.value) })
          }
        )
      ] })
    ] }),
    l && /* @__PURE__ */ d("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: [
      "Store time (",
      l.replace(/_/g, " "),
      "), as the shop shows it."
    ] })
  ] });
}
function Tc({ field: e, id: t, value: c, errors: r, onChange: a }) {
  const { Button: l, MediaPickerInput: o, SortableList: f, SortableHandle: u } = R, m = Array.isArray(c) ? c : [], [p, T] = _.useState({}), [w, g] = _.useState(!1), b = m.filter((C) => !p[C]).join(","), k = typeof e.config?.max == "number" ? e.config.max : null;
  _.useEffect(() => {
    if (!b) return;
    const C = new AbortController(), E = new URLSearchParams();
    return b.split(",").forEach((N) => E.append("ids[]", N)), re(`${q("media/picker")}?${E}`, { signal: C.signal }).then(({ items: N }) => {
      C.signal.aborted || (T((s) => ({ ...s, ...Object.fromEntries(N.map((S) => [S.id, S])) })), g(!1));
    }).catch(() => {
      C.signal.aborted || g(!0);
    }), () => C.abort();
  }, [b]);
  const M = (C) => p[C]?.title || p[C]?.filename || `Image #${C}`;
  return /* @__PURE__ */ d("div", { id: t, className: "cm:grid cm:gap-3", children: [
    m.length > 0 && /* @__PURE__ */ n(f, { items: m, getId: String, getLabel: M, onReorder: a, className: "cm:grid cm:gap-2", children: (C, { handle: E }) => /* @__PURE__ */ d("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(u, { ...E, label: `Move ${M(C)}` }),
      p[C]?.thumbnail && /* @__PURE__ */ n("img", { src: p[C].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: M(C) }),
      m[0] === C && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: "Cover" }),
      /* @__PURE__ */ n(
        l,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": `Remove ${M(C)}`,
          onClick: () => a(m.filter((N) => N !== C)),
          children: "Remove"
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
        invalid: !!r?.[""],
        onChange: (C) => a(Array.from(/* @__PURE__ */ new Set([...m, ...C ?? []])))
      }
    ),
    w && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: "Image previews could not be loaded." })
  ] });
}
function $e({
  value: e,
  onChange: t,
  id: c,
  placeholder: r,
  allowNull: a = !0,
  invalid: l
}) {
  const { Input: o } = R, f = (w) => w == null ? "" : Y(w).replace(/^[^\d-]+|[^\d]+$/g, ""), [u, m] = _.useState(f(e)), [p, T] = _.useState(!1);
  return _.useEffect(() => {
    p || m(f(e));
  }, [e, p]), /* @__PURE__ */ n(
    o,
    {
      id: c,
      inputMode: "decimal",
      value: u,
      placeholder: r,
      "aria-invalid": l || void 0,
      onFocus: () => T(!0),
      onChange: (w) => {
        m(w.target.value);
        const g = w.target.value.trim() === "" ? a ? null : 0 : fe(w.target.value);
        (g !== null || w.target.value.trim() === "") && t(g);
      },
      onBlur: () => {
        T(!1), m(f(e));
      }
    }
  );
}
function _e({ field: e, value: t, onChange: c, errors: r, id: a }) {
  return ae(), /* @__PURE__ */ n(
    $e,
    {
      id: a,
      value: t,
      onChange: c,
      allowNull: e.config?.allow_null !== !1,
      invalid: !!r?.[""]
    }
  );
}
const de = [
  { key: "province_code", label: "Province" },
  { key: "city_code", label: "City / regency" },
  { key: "district_code", label: "District" },
  { key: "village_code", label: "Village" }
], $c = { province: 1, city: 2, district: 3, village: 4 }, X = /* @__PURE__ */ new Map();
function _c(e, t) {
  const c = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return X.has(c) || X.set(c, re(c).then((r) => r.data).catch(() => (X.delete(c), []))), X.get(c);
}
function Ee({ field: e, value: t, onChange: c, id: r }) {
  const { Label: a, Select: l, SelectTrigger: o, SelectValue: f, SelectContent: u, SelectItem: m } = R, p = e.config ?? {}, T = String(p.api ?? ""), w = $c[p.depth ?? "district"] ?? 3, g = p.country_options ?? [], b = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, k = de.slice(0, w), [M, C] = _.useState({}), E = [null, b.province_code, b.city_code, b.district_code];
  _.useEffect(() => {
    b.country !== "ID" || !T || k.forEach((s, S) => {
      const y = E[S];
      S > 0 && !y || _c(T, y).then((D) => C((x) => ({ ...x, [s.key]: D })));
    });
  }, [T, b.country, b.province_code, b.city_code, b.district_code]);
  const N = (s, S) => {
    const y = { ...b };
    y[k[s].key] = S || null, de.slice(s + 1).forEach((D) => {
      y[D.key] = null;
    }), c(y);
  };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    g.length > 0 && /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(a, { htmlFor: `${r}-country`, children: "Country" }),
      /* @__PURE__ */ d(
        l,
        {
          value: b.country,
          onValueChange: (s) => c({ country: s, province_code: null, city_code: null, district_code: null, village_code: null }),
          children: [
            /* @__PURE__ */ n(o, { id: `${r}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(f, {}) }),
            /* @__PURE__ */ n(u, { children: g.map((s) => /* @__PURE__ */ n(m, { value: s.value, children: s.label }, s.value)) })
          ]
        }
      )
    ] }),
    b.country === "ID" && k.map((s, S) => /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(a, { htmlFor: `${r}-${s.key}`, children: s.label }),
      /* @__PURE__ */ d(
        l,
        {
          value: b[s.key] ?? B,
          disabled: S > 0 && !E[S],
          onValueChange: (y) => N(S, y === B ? "" : y),
          children: [
            /* @__PURE__ */ n(o, { id: `${r}-${s.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(f, { placeholder: "Choose…" }) }),
            /* @__PURE__ */ d(u, { children: [
              /* @__PURE__ */ n(m, { value: B, children: "Choose…" }),
              (M[s.key] ?? []).map((y) => /* @__PURE__ */ n(m, { value: y.code, children: y.name }, y.code))
            ] })
          ]
        }
      )
    ] }, s.key))
  ] });
}
function Le({ field: e, value: t, onChange: c, id: r }) {
  const { Input: a, Badge: l } = R, o = e.config ?? {}, f = o.single === !0, u = Array.isArray(o.types) && o.types.length === 1 && o.types[0] === "product", m = Array.isArray(t) ? t : [], [p, T] = _.useState(""), [w, g] = _.useState([]), [b, k] = _.useState(!1), [M, C] = _.useState(null);
  _.useEffect(() => {
    if (!b) return;
    const s = new URLSearchParams({ q: p });
    (o.types ?? []).forEach((y) => s.append("types[]", y)), (o.taxonomies ?? []).forEach((y) => s.append("taxonomies[]", y));
    const S = setTimeout(() => re(`${o.api}?${s}`).then((y) => {
      g(y.data), C(p);
    }).catch(() => {
      g([]), C(p);
    }), 200);
    return () => clearTimeout(S);
  }, [p, b]);
  const E = (s) => m.some((S) => S.type === s.type && S.id === s.id), N = { product: "Product", variant: "Variant", term: "Category/brand" };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-2", children: [
    m.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: m.map((s) => /* @__PURE__ */ d(l, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ d("span", { className: "cm:text-muted-foreground", children: [
        N[s.type],
        ":"
      ] }),
      " ",
      s.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": `Remove ${s.label}`, onClick: () => c(m.filter((S) => !(S.type === s.type && S.id === s.id))), children: "×" })
    ] }, `${s.type}:${s.id}`)) }),
    /* @__PURE__ */ d("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        a,
        {
          id: r,
          value: p,
          placeholder: u ? "Search products…" : o.types && o.types.every((s) => s !== "term") ? "Search products, variants or SKUs…" : "Search products, SKUs, categories, brands…",
          onFocus: () => k(!0),
          onClick: () => k(!0),
          onKeyDown: (s) => {
            s.key === "Escape" && b && (s.preventDefault(), k(!1));
          },
          onBlur: () => setTimeout(() => k(!1), 150),
          onChange: (s) => {
            T(s.target.value), k(!0);
          }
        }
      ),
      b && w.length === 0 && p.trim() !== "" && M === p && /* @__PURE__ */ d("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: [
        "No matches for “",
        p.trim(),
        "”."
      ] }),
      b && w.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: w.map((s) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          disabled: E(s),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (S) => S.preventDefault(),
          onClick: () => {
            const S = { type: s.type, id: s.id, label: s.label };
            c(f ? [S] : [...m, S]), T(""), k(!1);
          },
          children: [
            /* @__PURE__ */ d("span", { children: [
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
const Ec = _.lazy(() => import("./ProductEditor-ylzTm5_B.js")), Lc = (e) => _.createElement(_.Suspense, { fallback: null }, _.createElement(Ec, e)), Mc = {
  commerce_money: _e,
  commerce_datetime_range: Te,
  commerce_region: Ee,
  commerce_targets: Le,
  commerce_product: Lc,
  commerce_gallery: Tc,
  commerce_choices: Ne
};
function Pc() {
  (window.SunriceCmsQueue ??= []).push((e) => Object.entries(Mc).forEach(([t, c]) => e.registerFieldInput(t, c)));
}
const Ac = _.lazy(() => import("./ChartImpl-DSpNzTOk.js"));
function Dc(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(_.Suspense, { fallback: t, children: /* @__PURE__ */ n(Ac, { ...e }) });
}
function Ic({ title: e, description: t, action: c }) {
  return /* @__PURE__ */ d("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    c && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: c })
  ] });
}
function lr({ className: e }) {
  const { Card: t, CardContent: c } = R;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ d(c, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function Fc({ kpi: e, className: t }) {
  const { Card: c, CardContent: r } = R, { Link: a } = G, l = e.change ?? null, o = /* @__PURE__ */ d(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: e.value }),
    l !== null && /* @__PURE__ */ d(
      "span",
      {
        className: O("cm:text-xs cm:font-medium", l > 0 ? "cm:text-emerald-600" : l < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: "Compared with the previous period",
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: l > 0 ? "▲" : l < 0 ? "▼" : "•" }),
          " ",
          Math.abs(l).toLocaleString(void 0, { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ d("span", { className: "cm:sr-only", children: [
            l > 0 ? " up" : l < 0 ? " down" : "",
            " from the previous period"
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(c, { className: t, children: e.href ? /* @__PURE__ */ n(a, { href: q(e.href), className: "cm:block", children: o }) : o });
}
function Me({ title: e, description: t, actions: c, primary: r, menu: a, back: l, children: o }) {
  const { Head: f } = G, { PageHeader: u } = R;
  return /* @__PURE__ */ d(hc, { children: [
    /* @__PURE__ */ n(f, { title: e }),
    /* @__PURE__ */ n(u, { title: e, description: t, actions: c, primary: r, menu: a?.length ? a : void 0, back: l, children: o })
  ] });
}
function Rc(e, t, c, r) {
  const a = e.slice(0, c), l = e.slice(r), o = a !== "" && !/\s$/.test(a) ? " " : "", f = l !== "" && !/^[\s.,!?;:)]/.test(l) ? " " : "", u = `${o}${t}${f}`;
  return { text: a + u + l, caret: a.length + u.length };
}
function jc({ id: e, value: t, onChange: c, tokens: r, multiline: a, invalid: l, describedBy: o, maxLength: f }) {
  const { Input: u, Textarea: m } = R, p = _.useRef(null), T = (g) => {
    const b = p.current, k = b?.selectionStart ?? t.length, M = b?.selectionEnd ?? t.length, C = Rc(t, g, k, M);
    c(C.text), requestAnimationFrame(() => {
      b?.focus(), b?.setSelectionRange(C.caret, C.caret);
    });
  };
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      a ? m : u,
      {
        ref: p,
        id: e,
        value: t,
        rows: a ? 4 : void 0,
        maxLength: f,
        "aria-invalid": l,
        "aria-describedby": o,
        onChange: (g) => c(g.target.value)
      }
    ),
    /* @__PURE__ */ d("div", { role: "group", "aria-label": "Insert a placeholder", className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
      /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: "Insert:" }),
      r.map((g) => {
        const b = t.includes(g.value);
        return /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            title: g.value,
            "aria-pressed": b,
            onMouseDown: (k) => k.preventDefault(),
            onClick: () => T(g.value),
            className: O(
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
const K = ye, Oc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: _e,
  commerce_datetime_range: Te,
  commerce_region: Ee,
  commerce_targets: Le,
  commerce_choices: Ne
}, ue = {
  25: "cm:md:col-span-3",
  33: "cm:md:col-span-4",
  50: "cm:md:col-span-6",
  66: "cm:md:col-span-8",
  75: "cm:md:col-span-9",
  100: "cm:md:col-span-12"
};
function ee({ fields: e, values: t, onChange: c, errors: r = {}, pathPrefix: a = "values", section: l, scope: o = {} }) {
  const f = e, u = r, m = { ...o, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: f.filter((p) => ve(p, m)).map((p) => /* @__PURE__ */ n("div", { className: O(
    "cm:min-w-0",
    ue[p.width ?? 100] ?? ue[100],
    // A switch beside an input sits level with the input, not its label.
    p.type === "toggle" && (p.width ?? 100) < 100 && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    Hc,
    {
      field: p,
      value: t?.[p.handle],
      path: `${a}.${p.handle}`,
      errors: u,
      hideLabel: !!l && p.label === l,
      scope: m,
      onChange: (T) => c({ ...t, [p.handle]: T })
    }
  ) }, p.handle)) });
}
function Hc({ field: e, value: t, onChange: c, path: r, errors: a, hideLabel: l = !1, scope: o = {} }) {
  const { Label: f } = K, u = r.replace(/[^A-Za-z0-9_-]+/g, "-"), m = a[r], p = e.instructions ? `${u}-help` : void 0, T = [p, m ? `${u}-error` : void 0].filter(Boolean).join(" ") || void 0, w = e.label ?? e.handle, g = e.type === "toggle";
  return e.type === "group" || e.type === "commerce_region" ? /* @__PURE__ */ d("div", { role: "group", "aria-labelledby": l ? void 0 : `${u}-label`, "aria-label": l ? w : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
    !l && /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
      /* @__PURE__ */ d("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n("h3", { id: `${u}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: w }),
        /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
      ] }),
      p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
    ] }),
    /* @__PURE__ */ n(pe, { field: e, value: t, onChange: c, id: u, path: r, errors: a, describedBy: T, label: w, scope: o }),
    l && p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${u}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] }) : /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !g && /* @__PURE__ */ d(f, { htmlFor: e.type === "repeater" ? void 0 : u, id: `${u}-label`, className: l ? "cm:sr-only" : void 0, children: [
      w,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(pe, { field: e, value: t, onChange: c, id: u, path: r, errors: a, describedBy: T, label: w, scope: o }),
    p && /* @__PURE__ */ n("p", { id: p, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    m && /* @__PURE__ */ n("p", { id: `${u}-error`, className: "cm:text-sm cm:text-destructive", children: m })
  ] });
}
function pe({ field: e, value: t, onChange: c, id: r, path: a, errors: l, describedBy: o, label: f, scope: u = {} }) {
  const { Input: m, Textarea: p, Switch: T, Label: w, MediaPickerInput: g, RichTextEditor: b, Checkbox: k, Select: M, SelectTrigger: C, SelectValue: E, SelectContent: N, SelectItem: s } = K, S = l[a] !== void 0, y = e.config ?? {}, D = Oc[e.type];
  if (D)
    return /* @__PURE__ */ n(D, { field: e, value: t, onChange: c, errors: fc(l, a), id: r, describedBy: o });
  if (Array.isArray(y.tokens) && y.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      jc,
      {
        id: r,
        value: typeof t == "string" ? t : "",
        onChange: c,
        tokens: y.tokens,
        multiline: e.type === "textarea",
        invalid: S,
        describedBy: o,
        maxLength: typeof y.max == "number" ? y.max : void 0
      }
    );
  switch (e.type) {
    case "textarea":
      return /* @__PURE__ */ n(
        p,
        {
          id: r,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": S,
          "aria-describedby": o,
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
          "aria-invalid": S,
          "aria-describedby": o,
          min: y.min,
          max: y.max,
          step: y.step ?? "any",
          onChange: (x) => c(bc(x.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        m,
        {
          id: r,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": S,
          "aria-describedby": o,
          onChange: (x) => c(x.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ d("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
        /* @__PURE__ */ n(T, { id: r, checked: t === !0, "aria-describedby": o, onCheckedChange: (x) => c(x) }),
        /* @__PURE__ */ n(w, { htmlFor: r, children: f })
      ] });
    case "select":
    case "entries":
    case "terms": {
      const x = se(e), F = e.type !== "select";
      if (y.multiple === !0) {
        const $ = (Array.isArray(t) ? t : []).map(String), V = (I, z) => {
          const h = z ? [...$, I] : $.filter((A) => A !== I);
          c(F ? h.map(Number) : h);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${r}-label`, "aria-describedby": o, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: x.map((I) => /* @__PURE__ */ d("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(k, { checked: $.includes(I.value), onCheckedChange: (z) => V(I.value, z === !0) }),
          I.label,
          I.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: I.hint })
        ] }, I.value)) });
      }
      const P = Array.isArray(t) ? t[0] : t, H = yc(P, x);
      return /* @__PURE__ */ d(M, { value: H, onValueChange: ($) => c(xc($, F)), children: [
        /* @__PURE__ */ n(C, { id: r, className: "cm:w-full", "aria-invalid": S, "aria-describedby": o, children: /* @__PURE__ */ n(E, { placeholder: "—" }) }),
        /* @__PURE__ */ d(N, { children: [
          (!e.required || H === B) && /* @__PURE__ */ n(s, { value: B, children: "—" }),
          x.map(($) => /* @__PURE__ */ d(s, { value: Ce($.value), children: [
            $.label,
            $.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: $.hint })
          ] }, $.value))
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
          multiple: y.multiple === !0,
          max: y.max,
          invalid: S,
          types: Array.isArray(y.types) ? y.types : y.image_only ? ["image"] : void 0,
          onChange: (x) => c(x)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        b,
        {
          id: r,
          value: typeof t == "string" ? t : "",
          invalid: S,
          labelledBy: `${r}-label`,
          onChange: (x) => c(x ?? "")
        }
      );
    case "group":
      return y.per_language === !0 ? /* @__PURE__ */ n(zc, { field: e, value: t, onChange: c, path: a, errors: l }) : /* @__PURE__ */ n(ee, { fields: e.fields ?? [], values: t ?? {}, errors: l, pathPrefix: a, scope: u, onChange: (x) => c(x) });
    case "repeater":
      return /* @__PURE__ */ n(Vc, { field: e, value: t, onChange: c, path: a, errors: l, label: f, scope: u });
    default:
      return /* @__PURE__ */ n(
        m,
        {
          id: r,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": S,
          "aria-describedby": o,
          maxLength: void 0,
          placeholder: y.placeholder,
          onChange: (x) => c(x.target.value)
        }
      );
  }
}
const Pe = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !Pe(t)));
function Vc({ field: e, value: t, onChange: c, path: r, errors: a, label: l, scope: o = {} }) {
  const { Button: f } = K, u = Array.isArray(t) ? t : [], m = te([]), p = te(0);
  for (; m.current.length < u.length; ) m.current.push(p.current++);
  m.current.length = u.length;
  const [T, w] = ce(() => /* @__PURE__ */ new Set()), g = (N, s) => {
    m.current = s, c(N);
  }, b = () => Object.fromEntries((e.fields ?? []).map((N) => [N.handle, N.config?.default !== void 0 ? N.config.default : N.type === "toggle" ? !1 : null])), k = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, M = (N) => /^[aeiou]/i.test(N) ? "an" : "a", C = typeof e.config?.max == "number" ? e.config.max : null, E = (N, s) => N.map((S, y) => y === s - 1 ? N[s] : y === s ? N[s - 1] : S);
  return /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-2", children: [
    u.map((N, s) => {
      const S = m.current[s], y = `${r}.${s}`, D = Object.keys(a).some((h) => h === y || h.startsWith(`${y}.`)), x = e.config?.summary_targets, F = typeof x == "string" ? N[x] : null, P = Array.isArray(F) ? F.flatMap((h) => typeof h?.label == "string" && h.label ? [h.label] : []) : [], $ = (P.length > 1 ? `${P[0]} +${P.length - 1}` : P[0]) ?? K.cardSummary(oe(e.fields ?? [], N, o, Y)), V = D || T.has(S) || $ === "", I = () => w((h) => {
        const A = new Set(h);
        return V ? A.delete(S) : A.add(S), A;
      }), z = `${y.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ d("div", { className: O("cm:rounded-lg cm:border cm:bg-card", D && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ d("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ d(
            "button",
            {
              type: "button",
              "aria-expanded": V,
              "aria-controls": z,
              onClick: I,
              disabled: D || $ === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: O("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !V && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ d("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  s + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: $ || (Pe(N) && k ? `${k.charAt(0).toUpperCase()}${k.slice(1)} ${s + 1}` : `New ${k ?? l.toLowerCase()}`) })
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
              "aria-label": `Move ${s + 1} up`,
              onClick: () => g(E(u, s), E(m.current, s)),
              children: "Move up"
            }
          ),
          /* @__PURE__ */ n(
            f,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": `Remove ${s + 1}`,
              onClick: () => g(u.filter((h, A) => A !== s), m.current.filter((h, A) => A !== s)),
              children: "Remove"
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: z, hidden: !V, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          ee,
          {
            fields: e.fields ?? [],
            values: N,
            errors: a,
            pathPrefix: y,
            scope: o,
            onChange: (h) => g(u.map((A, De) => De === s ? h : A), m.current)
          }
        ) })
      ] }, S);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      f,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: C !== null && u.length >= C,
        onClick: () => {
          const N = p.current++;
          w((s) => new Set(s).add(N)), g([...u, b()], [...m.current, N]);
        },
        children: k ? `Add ${M(k)} ${k}` : `Add ${l.toLowerCase()}`
      }
    ) })
  ] });
}
function zc({ field: e, value: t, onChange: c, path: r, errors: a }) {
  const { LanguageTabs: l } = K, o = t ?? {}, f = e.fields ?? [], u = String(e.config?.main ?? f[0]?.handle ?? ""), m = (g) => Object.keys(a).some((b) => b === `${r}.${g}` || b.startsWith(`${r}.${g}.`)), [p, T] = ce(() => f.find((g) => m(g.handle))?.handle ?? u), w = (g) => o[g] === null || o[g] === void 0 || o[g] === "";
  return /* @__PURE__ */ n(
    l,
    {
      value: p,
      onValueChange: T,
      label: e.label,
      languages: f.map((g) => ({
        code: g.handle,
        name: g.label,
        main: g.handle === u,
        missing: g.handle !== u && w(g.handle),
        status: m(g.handle) ? { tone: "warning", label: "Has an error" } : void 0
      })),
      children: (g) => (
        // The tab names the language, so its field doesn't.
        /* @__PURE__ */ n(
          ee,
          {
            fields: f.filter((b) => b.handle === g),
            values: o,
            errors: a,
            pathPrefix: r,
            section: f.find((b) => b.handle === g)?.label ?? null,
            onChange: (b) => c(b)
          }
        )
      )
    }
  );
}
function Uc({ form: e, id: t, storageKey: c, footer: r, onProcessing: a }) {
  const { Button: l, Card: o, CardContent: f, CollapsibleCard: u, CollapsibleCardGroup: m, useUnsavedChanges: p } = R, T = R.cardSummary, { data: w, setData: g, errors: b, processing: k, isDirty: M, ...C } = G.useForm({ values: e.values }), E = _.useRef(!1), N = () => {
    E.current || (E.current = !0, C[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      E.current = !1;
    } }));
  };
  _.useEffect(() => a?.(k), [k, a]), p(M, N);
  const s = e.fields, S = e.sections?.length ? e.sections : [{ title: null, description: null, fields: s.map((x) => x.handle) }], y = Object.keys(b), D = (x, F = null) => /* @__PURE__ */ n(
    ee,
    {
      fields: s.filter((P) => x.includes(P.handle)),
      values: w.values,
      errors: b,
      pathPrefix: "values",
      section: F,
      onChange: (P) => g("values", P)
    }
  );
  return /* @__PURE__ */ d("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (x) => {
    x.preventDefault(), N();
  }, children: [
    b.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: b.section }),
    /* @__PURE__ */ n(m, { className: "cm:gap-6", children: S.map((x, F) => x.title === null ? /* @__PURE__ */ n(o, { children: /* @__PURE__ */ n(f, { children: D(x.fields) }) }, `untitled-${F}`) : /* @__PURE__ */ n(
      u,
      {
        title: x.title,
        description: x.description ?? void 0,
        summary: T(oe(s.filter((P) => x.fields.includes(P.handle)), w.values)) || void 0,
        storageKey: c ? `${c}:${x.title}` : void 0,
        hasErrors: x.fields.some((P) => y.some((H) => H === `values.${P}` || H.startsWith(`values.${P}.`))),
        children: D(x.fields, x.title)
      },
      x.title
    )) }),
    (t === void 0 || r) && /* @__PURE__ */ d("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(l, { type: "submit", disabled: k, children: e.submitLabel }),
      r
    ] })
  ] });
}
function Ae({ items: e, current: t, label: c = "Sections" }) {
  const { Link: r } = G;
  return /* @__PURE__ */ n("nav", { "aria-label": c, className: "cm:grid cm:gap-1 cm:max-lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]", children: e.map((a) => /* @__PURE__ */ n(
    r,
    {
      href: q(a.href),
      "aria-current": a.key === t ? "page" : void 0,
      className: O(
        "cm:flex cm:min-h-10 cm:items-center cm:rounded-md cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:transition-colors cm:hover:bg-muted cm:hover:text-foreground",
        a.key === t && "cm:bg-muted cm:font-semibold cm:text-foreground"
      ),
      children: a.label
    },
    a.key
  )) });
}
function Bc({ sections: e, current: t, title: c, description: r, primary: a, parent: l, children: o }) {
  ae();
  const f = l ? { label: l.label, href: q(l.href) } : void 0;
  return dc([{ label: "Shop" }, { label: "Store settings", href: q("commerce/settings") }, ...f ? [f] : [], { label: c }]), /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Ae, { items: e, current: t, label: "Store settings" }),
    /* @__PURE__ */ d("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(Me, { title: c, description: r, primary: a, back: f }),
      o
    ] })
  ] });
}
const ge = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function Wc({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: O("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", ge[e] ?? ge.neutral), children: t });
}
function qc() {
  Object.assign(Z.components, { Chart: Dc, EmptyState: Ic, KpiCard: Fc, MoneyInput: $e, PageHeader: Me, SchemaFormView: Uc, SectionNav: Ae, SettingsLayout: Bc, StatusBadge: Wc });
}
Re();
qc();
Pc();
gc();
export {
  Tt as $,
  Yc as A,
  nr as B,
  Dc as C,
  cr as D,
  Ic as E,
  hc as F,
  ic as G,
  ar as H,
  ir as I,
  Qc as J,
  lr as K,
  sr as L,
  $e as M,
  or as N,
  ct as O,
  Me as P,
  nt as Q,
  _ as R,
  Wc as S,
  Le as T,
  ye as U,
  Sc as V,
  et as W,
  Cc as X,
  dt as Y,
  Ye as Z,
  Je as _,
  q as a,
  vt as a0,
  te as a1,
  mt as a2,
  gt as a3,
  bt as a4,
  xt as a5,
  st as a6,
  Oe as a7,
  He as a8,
  Ue as a9,
  n as b,
  R as c,
  ae as d,
  Z as e,
  Fc as f,
  Y as g,
  Kc as h,
  G as i,
  d as j,
  rr as k,
  re as l,
  Uc as m,
  ee as n,
  Ee as o,
  O as p,
  Bc as q,
  ce as r,
  Xc as s,
  Gc as t,
  dc as u,
  Jc as v,
  Zc as w,
  er as x,
  tr as y,
  Ve as z
};
