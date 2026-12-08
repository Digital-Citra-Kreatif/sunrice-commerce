const xe = { symbol: "Rp", position: "left", space: !1, thousands: ".", decimal: ",", decimals: 0 };
let ee = xe;
function Be(e) {
  ee = { ...xe, ...e ?? {} };
}
function te(e, t = ee) {
  const r = e < 0, c = Math.abs(Math.round(e)), o = 10 ** t.decimals, i = Math.floor(c / o).toString().replace(/\B(?=(\d{3})+(?!\d))/g, t.thousands), s = t.decimals > 0 ? t.decimal + String(c % o).padStart(t.decimals, "0") : "", u = i + s, m = t.space ? " " : "", d = t.position === "left" ? `${t.symbol}${m}${u}` : `${u}${m}${t.symbol}`;
  return r ? `-${d}` : d;
}
const We = new Intl.NumberFormat(typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0, { notation: "compact", maximumFractionDigits: 2 });
function dc(e, t = ee) {
  const r = Math.abs(e) / 10 ** t.decimals;
  if (r < 1e3)
    return te(e, t);
  const c = We.format(r), o = t.space ? " " : "";
  return (e < 0 ? "-" : "") + (t.position === "left" ? `${t.symbol}${o}${c}` : `${c}${o}${t.symbol}`);
}
function Ce(e, t = ee) {
  let r = e.replace(t.symbol, "").replace(/\s/g, "");
  const c = r.startsWith("-");
  r = r.replace(/^-/, "").split(t.thousands).join("");
  const [o, i = ""] = r.split(t.decimal);
  if (!/^\d*$/.test(o) || !/^\d*$/.test(i) || o + i === "")
    return null;
  const s = Number(o || "0") * 10 ** t.decimals + Number(i.padEnd(t.decimals, "0").slice(0, t.decimals) || "0");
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
  parseMoney: Ce,
  components: {}
};
function qe() {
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
const Ze = w.Activity, Ke = w.Children, Ge = w.Component, Qe = w.Fragment, Xe = w.Profiler, Je = w.PureComponent, Ye = w.StrictMode, et = w.Suspense, tt = w.ViewTransition, nt = w.act, rt = w.addTransitionType, ct = w.cache, st = w.cacheSignal, ot = w.captureOwnerStack, at = w.cloneElement, it = w.createContext, lt = w.createElement, mt = w.createRef, dt = w.forwardRef, ut = w.isValidElement, pt = w.lazy, gt = w.memo, ht = w.startTransition, ft = w.unstable_useCacheRefresh, bt = w.use, yt = w.useActionState, vt = w.useCallback, xt = w.useContext, Ct = w.useDebugValue, St = w.useDeferredValue, wt = w.useEffect, Nt = w.useEffectEvent, kt = w.useId, Tt = w.useImperativeHandle, $t = w.useInsertionEffect, _t = w.useLayoutEffect, Et = w.useMemo, Mt = w.useOptimistic, Lt = w.useReducer, se = w.useRef, ie = w.useState, Pt = w.useSyncExternalStore, At = w.useTransition, Dt = w.version, It = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  addTransitionType: rt,
  cache: ct,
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
  memo: gt,
  startTransition: ht,
  unstable_useCacheRefresh: ft,
  use: bt,
  useActionState: yt,
  useCallback: vt,
  useContext: xt,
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
  useTransition: At,
  version: Dt
}, Symbol.toStringTag, { value: "Module" })), A = globalThis.Sunrice?.modules?.["@inertiajs/react"];
if (!A)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
A.App;
A.Deferred;
A.Form;
const Ft = A.Head;
A.InfiniteScroll;
const Rt = A.Link;
A.WhenMounted;
A.WhenVisible;
A.config;
A.createInertiaApp;
A.http;
A.progress;
A.resetLayoutProps;
const jt = A.router;
A.setLayoutProps;
const Ot = A.useForm;
A.useFormContext;
A.useHttp;
const zt = A.usePage;
A.usePoll;
A.usePrefetch;
A.useRemember;
const l = globalThis.Sunrice?.modules?.["@imajiner/admin-sdk/ui"];
if (!l)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Ht = l.Badge, Vt = l.Button, Ut = l.Card, Bt = l.CardContent, Wt = l.CardDescription, qt = l.CardFooter, Zt = l.CardHeader, Kt = l.cardSummary, Gt = l.CardTitle, Qt = l.Checkbox, Xt = l.CodeEditor, Jt = l.CollapsibleCard, Yt = l.CollapsibleCardGroup, en = l.Command, tn = l.CommandEmpty, nn = l.CommandGroup, rn = l.CommandInput, cn = l.CommandItem, sn = l.CommandList, on = l.CommandSeparator, an = l.DatePicker, ln = l.DeveloperHelp, mn = l.Dialog, dn = l.DialogContent, un = l.DialogDescription, pn = l.DialogFooter, gn = l.DialogHeader, hn = l.DialogTitle, fn = l.DialogTrigger, bn = l.DropdownMenu, yn = l.DropdownMenuCheckboxItem, vn = l.DropdownMenuContent, xn = l.DropdownMenuItem, Cn = l.DropdownMenuLabel, Sn = l.DropdownMenuSeparator, wn = l.DropdownMenuTrigger, Nn = l.FormSections, kn = l.Input, Tn = l.KeptEditsNotice, $n = l.Label, _n = l.LanguageTabs, En = l.LinkAttributes, Mn = l.LinkSourcePicker, Ln = l.MediaPickerInput, Pn = l.moveItem, An = l.PageHeader, Dn = l.Popover, In = l.PopoverAnchor, Fn = l.PopoverContent, Rn = l.PopoverTrigger, jn = l.registerCommandSource, On = l.RichTextEditor, zn = l.Select, Hn = l.SelectContent, Vn = l.SelectItem, Un = l.SelectTrigger, Bn = l.SelectValue, Wn = l.Separator, qn = l.SettingsLayout, Zn = l.SettingsNav, Kn = l.Skeleton, Gn = l.SortableHandle, Qn = l.SortableList, Xn = l.Switch, Jn = l.Table, Yn = l.TableBody, er = l.TableCell, tr = l.TableHead, nr = l.TableHeader, rr = l.TableRow, cr = l.Tabs, sr = l.TabsContent, or = l.TabsList, ar = l.TabsTrigger, ir = l.Textarea, lr = l.Tooltip, mr = l.TooltipContent, dr = l.TooltipTrigger, ur = l.toast, pr = l.TrashBanner, gr = l.TrashHint, hr = l.TrashTitle, Se = l.useBreadcrumbs, fr = l.useEditLock, br = l.useTablePreferences, yr = l.useUnsavedChanges, vr = l.ViewingNotice, we = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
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
  CommandInput: rn,
  CommandItem: cn,
  CommandList: sn,
  CommandSeparator: on,
  DatePicker: an,
  DeveloperHelp: ln,
  Dialog: mn,
  DialogContent: dn,
  DialogDescription: un,
  DialogFooter: pn,
  DialogHeader: gn,
  DialogTitle: hn,
  DialogTrigger: fn,
  DropdownMenu: bn,
  DropdownMenuCheckboxItem: yn,
  DropdownMenuContent: vn,
  DropdownMenuItem: xn,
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
  PageHeader: An,
  Popover: Dn,
  PopoverAnchor: In,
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
  TableCell: er,
  TableHead: tr,
  TableHeader: nr,
  TableRow: rr,
  Tabs: cr,
  TabsContent: sr,
  TabsList: or,
  TabsTrigger: ar,
  Textarea: ir,
  Tooltip: lr,
  TooltipContent: mr,
  TooltipTrigger: dr,
  TrashBanner: pr,
  TrashHint: gr,
  TrashTitle: hr,
  ViewingNotice: vr,
  cardSummary: Kt,
  moveItem: Pn,
  registerCommandSource: jn,
  toast: ur,
  useBreadcrumbs: Se,
  useEditLock: fr,
  useTablePreferences: br,
  useUnsavedChanges: yr
}, Symbol.toStringTag, { value: "Module" })), ue = 3, Ne = () => window.Sunrice, E = It, O = we, Q = {
  router: jt,
  Link: Rt,
  Head: Ft,
  usePage: zt,
  useForm: Ot
}, uc = O.toast, xr = Se;
function h(e, t) {
  const r = typeof window < "u" && typeof window.Sunrice?.t == "function" ? window.Sunrice.t(e, t) : null;
  if (typeof r == "string")
    return r;
  let c = e;
  for (const o of Object.keys(t ?? {}).sort((i, s) => s.length - i.length))
    c = c.replaceAll(`:${o}`, String(t?.[o] ?? ""));
  return c;
}
function ke() {
  return typeof document < "u" && document.documentElement.lang !== "" ? document.documentElement.lang : void 0;
}
function Z(e = "") {
  return e.startsWith("/") ? e : Ne().adminUrl(e);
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
function Cr(e) {
  const t = Ne();
  if (t.version !== ue)
    throw new Error(`[commerce] This bundle was built for admin runtime ${ue}, but the panel runs ${t.version}. Update sunrice/commerce.`);
  for (const [r, c] of Object.entries(e))
    t.registerPageLoader(r, c);
}
const Sr = {
  "Commerce/Confirmations/Index": () => import("./Index-DIKa8BTS.js"),
  "Commerce/Customers/Show": () => import("./Show-BRS5seAr.js"),
  "Commerce/Dashboard": () => import("./Dashboard-CVWRUZ7n.js"),
  "Commerce/Inventory/Index": () => import("./Index-O6LaEP4n.js"),
  "Commerce/Loyalty/Show": () => import("./Show-1Wy1SWWs.js"),
  "Commerce/Marketing/Editor": () => import("./Editor-DyIAqbHa.js"),
  "Commerce/Marketing/Report": () => import("./Report-CdDO8EFk.js"),
  "Commerce/Orders/Editor": () => import("./Editor-WJ40slJT.js"),
  "Commerce/Orders/Show": () => import("./Show-D9x5F59j.js"),
  "Commerce/Products/Index": () => import("./Index-DrwxRthL.js"),
  "Commerce/Products/Import": () => import("./Import-BVI7PFb1.js"),
  "Commerce/Reports/Show": () => import("./Show-CQH2AZNQ.js"),
  "Commerce/Settings/Section": () => import("./Section-BbVYIIBJ.js"),
  "Commerce/Settings/Emails": () => import("./Emails-DtZJlxEQ.js"),
  "Commerce/Settings/Features": () => import("./Features-DPodAf7D.js"),
  "Commerce/Settings/Payments": () => import("./Payments-DgeqZKbu.js"),
  "Commerce/Settings/Shipping": () => import("./Shipping-BP8xUQhO.js"),
  "Commerce/Shared/SchemaForm": () => import("./SchemaForm-Cu3R98vb.js"),
  "Commerce/Shared/ResourceIndex": () => import("./ResourceIndex-BU01vDVd.js")
};
function wr() {
  Cr(Sr);
}
const X = globalThis.Sunrice?.modules?.["react/jsx-runtime"];
if (!X)
  throw new Error("[commerce] This script needs the Sunrice admin panel (window.Sunrice.modules is missing).");
const Te = X.Fragment, n = X.jsx, p = X.jsxs;
X.jsx;
const pe = (e) => e === !0 ? "true" : e === !1 ? "false" : e == null || typeof e == "object" ? "" : String(e);
function $e(e, t) {
  const r = e.condition;
  if (!r) return !0;
  const c = "rules" in r ? r.rules : [r];
  if (c.length === 0) return !0;
  const o = c.map((i) => {
    const s = t?.[i.field], u = s != null && s !== "" && s !== !1 && !(Array.isArray(s) && s.length === 0), m = (Array.isArray(s) ? s : [s]).map(pe).includes(pe(i.value));
    return i.operator === "equals" ? m : i.operator === "not_equals" ? !m : i.operator === "filled" ? u : !u;
  });
  return "rules" in r && r.match === "any" ? o.includes(!0) : !o.includes(!1);
}
function le(e) {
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
function Nr(e, t) {
  const r = {};
  for (const [c, o] of Object.entries(e))
    c === t ? r[""] = o : c.startsWith(`${t}.`) && (r[c.slice(t.length + 1)] = o);
  return r;
}
function kr(e) {
  if (e.trim() === "") return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
const q = "__none", _e = "__empty", oe = (e) => e === "" ? _e : e;
function Tr(e, t) {
  return e == null || e === "" && !t.some((r) => r.value === "") ? q : oe(String(e));
}
function ge(e, t) {
  return e === q ? null : e === _e ? "" : t ? Number(e) : e;
}
const $r = /* @__PURE__ */ new Set(["toggle", "password", "secret", "commerce_targets", "entries", "terms", "media", "asset"]);
function me(e, t, r = {}, c = String) {
  if (!t || typeof t != "object" || Array.isArray(t)) return [];
  const o = { ...r, ...t };
  return e.filter((i) => $e(i, o) && !$r.has(i.type) && !i.config?.secret).flatMap((i) => {
    const s = t[i.handle];
    if (i.type === "group") return me(i.fields ?? [], s, o, c);
    if (i.type === "commerce_region") {
      const g = s && typeof s == "object" ? s.label : null;
      return typeof g == "string" && g !== "" ? [g] : [];
    }
    const u = typeof i.config?.summary_prefix == "string" ? i.config.summary_prefix : "", m = typeof i.config?.summary_suffix == "string" ? i.config.summary_suffix : "", d = i.type === "commerce_money" && typeof s == "number" ? c(s) : s;
    if (i.type === "commerce_money" || (u || m) && s !== null && s !== void 0 && s !== "")
      return [d == null || d === "" ? d : `${u}${String(d)}${m}`];
    if (i.type === "select" || i.type === "commerce_choices") {
      const g = le(i), k = (S) => g.find((f) => f.value === String(S))?.label ?? S;
      return [Array.isArray(s) ? s.map(k).join(", ") : s == null ? s : k(s)];
    }
    return [s];
  });
}
function Ee(e) {
  var t, r, c = "";
  if (typeof e == "string" || typeof e == "number") c += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (r = Ee(e[t])) && (c && (c += " "), c += r);
  } else for (r in e) e[r] && (c && (c += " "), c += r);
  return c;
}
function _r() {
  for (var e, t, r = 0, c = "", o = arguments.length; r < o; r++) (e = arguments[r]) && (t = Ee(e)) && (c && (c += " "), c += t);
  return c;
}
function z(...e) {
  return _r(e);
}
function H({ className: e, children: t }) {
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
const gc = (e) => /* @__PURE__ */ p(H, { ...e, children: [
  /* @__PURE__ */ n("circle", { cx: "11", cy: "11", r: "8" }),
  /* @__PURE__ */ n("path", { d: "m21 21-4.3-4.3" })
] }), hc = (e) => /* @__PURE__ */ p(H, { ...e, children: [
  /* @__PURE__ */ n("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
  /* @__PURE__ */ n("path", { d: "M9 3v18M15 3v18" })
] }), fc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }) }), bc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "m5 12 7-7 7 7M12 19V5" }) }), yc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "M12 5v14M19 12l-7 7-7-7" }) }), vc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" }) }), xc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "m15 18-6-6 6-6" }) }), Cc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "m9 18 6-6-6-6" }) }), Er = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "M18 6 6 18M6 6l12 12" }) }), Sc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "m14 6 4 4M4 20l4-.8L20 7l-4-4L4 15z" }) }), wc = (e) => /* @__PURE__ */ n(H, { ...e, children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) });
function Mr(e, t) {
  const r = e.trim();
  return t ? r.toUpperCase() : r;
}
function Lr(e) {
  return (Array.isArray(e) ? e : typeof e == "string" ? e.split(",") : []).map((r) => String(r).trim()).filter((r) => r !== "");
}
function Me({ field: e, value: t, onChange: r, errors: c, id: o, describedBy: i }) {
  const { Button: s, Popover: u, PopoverAnchor: m, PopoverContent: d, PopoverTrigger: g, Command: k, CommandEmpty: S, CommandInput: f, CommandItem: b, CommandList: v } = O, M = e.config ?? {}, C = le(e), L = M.creatable !== !1, N = M.uppercase === !0, a = Lr(t), [y, $] = E.useState(!1), [_, T] = E.useState(""), j = (x) => C.find((I) => I.value === x), D = (x) => j(x)?.label ?? x, P = (x) => C.filter((I) => I.label.toLowerCase() === D(x).toLowerCase()).length > 1, F = Mr(_, N), R = F === "" || C.some((x) => x.value.toLowerCase() === F.toLowerCase() || x.label.toLowerCase() === F.toLowerCase()), U = (x) => r(a.includes(x) ? a.filter((I) => I !== x) : [...a, x]), W = () => {
    F !== "" && !a.includes(F) && r([...a, F]), T("");
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ p(u, { open: y, onOpenChange: (x) => {
      $(x), x || T("");
    }, children: [
      /* @__PURE__ */ n(m, { asChild: !0, children: /* @__PURE__ */ p("div", { className: z(
        "cm:flex cm:min-h-10 cm:w-full cm:flex-wrap cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:border-input/80 cm:bg-card cm:px-2 cm:py-1.5 cm:text-sm cm:shadow-xs",
        "cm:focus-within:ring-2 cm:focus-within:ring-ring",
        c?.[""] && "cm:border-destructive"
      ), children: [
        a.map((x) => /* @__PURE__ */ p("span", { className: "cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-muted cm:py-0.5 cm:pr-1 cm:pl-2 cm:text-xs cm:font-medium", children: [
          D(x),
          P(x) && j(x)?.hint && /* @__PURE__ */ n("span", { className: "cm:font-normal cm:text-muted-foreground", children: j(x)?.hint }),
          /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-label": h("Remove :name", { name: D(x) }),
              className: "cm:rounded cm:p-0.5 cm:hover:bg-background cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              onClick: () => U(x),
              children: /* @__PURE__ */ n(Er, { className: "cm:size-3" })
            }
          )
        ] }, x)),
        /* @__PURE__ */ n(g, { asChild: !0, children: /* @__PURE__ */ p(
          "button",
          {
            id: o,
            type: "button",
            role: "combobox",
            "aria-expanded": y,
            "aria-invalid": !!c?.[""],
            "aria-describedby": i,
            className: "cm:flex cm:min-w-24 cm:flex-1 cm:items-center cm:justify-between cm:gap-2 cm:self-stretch cm:px-1 cm:text-left cm:focus-visible:outline-none",
            children: [
              /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: a.length === 0 ? String(M.placeholder ?? h("Choose…")) : h("Add…") }),
              /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4 cm:shrink-0 cm:opacity-50", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m7 15 5 5 5-5M7 9l5-5 5 5" }) })
            ]
          }
        ) })
      ] }) }),
      /* @__PURE__ */ n(d, { className: "cm:w-(--radix-popover-trigger-width) cm:min-w-64 cm:p-0", align: "start", children: /* @__PURE__ */ p(k, { children: [
        /* @__PURE__ */ n(f, { placeholder: typeof M.input_placeholder == "string" ? M.input_placeholder : h(L ? "Search or add…" : "Search…"), value: _, onValueChange: T }),
        /* @__PURE__ */ p(v, { children: [
          /* @__PURE__ */ n(S, { children: L && C.length === 0 ? h("Type to add.") : h(L && F !== "" ? "Not in the list." : "Nothing found.") }),
          L && !R && !a.includes(F) && /* @__PURE__ */ n(b, { value: `__add ${F}`, keywords: [_], onSelect: W, children: /* @__PURE__ */ n("span", { className: "cm:truncate", children: h("Add “:value”", { value: F }) }) }),
          [...C, ...a.filter((x) => !C.some((I) => I.value === x)).map((x) => ({ value: x, label: x }))].map((x) => /* @__PURE__ */ p(b, { value: `${x.label} ${x.hint ?? ""} ${x.value}`, onSelect: () => {
            U(x.value), T("");
          }, children: [
            /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4", a.includes(x.value) ? "cm:opacity-100" : "cm:opacity-0"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "M20 6 9 17l-5-5" }) }),
            /* @__PURE__ */ n("span", { className: "cm:truncate", children: x.label }),
            x.hint && /* @__PURE__ */ n("span", { className: "cm:ml-auto cm:shrink-0 cm:pl-3 cm:text-xs cm:text-muted-foreground", children: x.hint })
          ] }, x.value))
        ] })
      ] }) })
    ] }),
    a.length > 1 && /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(s, { type: "button", variant: "ghost", size: "sm", className: "cm:h-7 cm:px-2 cm:text-xs", onClick: () => r([]), children: h("Clear all") }) })
  ] });
}
const Le = { g: 1, kg: 1e3, mm: 1, cm: 10, m: 1e3 };
let G = { weight: "g", dimension: "mm" };
function Pr(e) {
  G = {
    weight: e?.weight === "kg" ? "kg" : e?.weight === "g" ? "g" : G.weight,
    dimension: e?.dimension === "cm" || e?.dimension === "m" || e?.dimension === "mm" ? e.dimension : G.dimension
  };
}
const Nc = () => G.weight, kc = () => G.dimension;
function Tc(e, t) {
  return e === null ? "" : String(Number((e / Le[t]).toFixed(6)));
}
function $c(e, t) {
  const r = e.trim().replace(",", ".");
  if (r === "") return null;
  const c = Number(r);
  return Number.isFinite(c) ? Math.max(0, Math.round(c * Le[t])) : null;
}
function ae(e, t) {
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
    return ae(e);
  }
  return `${c.year}-${c.month}-${c.day}T${c.hour === "24" ? "00" : c.hour}:${c.minute}`;
}
function he(e) {
  return e ? e.length === 16 ? `${e}:00` : e : null;
}
let V = {};
function Ar(e, t, r) {
  V = { timeZone: e || void 0, label: t || void 0, locale: r || void 0 };
}
function Pe(e, t, r, c = V.timeZone, o = V.label) {
  if (!e) return "—";
  const i = new Date(e);
  if (Number.isNaN(i.getTime())) return "—";
  let s;
  try {
    s = new Intl.DateTimeFormat(V.locale, { ...t, timeZone: c }).format(i);
  } catch {
    s = new Intl.DateTimeFormat(V.locale, t).format(i);
  }
  return r && o ? `${s} ${o}` : s;
}
function _c(e, t, r) {
  return Pe(e, { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }, !0, V.timeZone, V.label);
}
function Ec(e, t, r = { dateStyle: "medium" }) {
  return Pe(e, r, !1, V.timeZone);
}
function Mc() {
  return V.timeZone;
}
function de() {
  const { props: e } = Q.usePage(), t = e.commerce ?? {};
  return Be(t.currency), Pr(t.units), Ar(t.timezone, t.timezone_label, ke()), t;
}
function Ae({ value: e, onChange: t, id: r }) {
  const { Input: c, Label: o } = O, { timezone: i, timezone_label: s } = de(), u = s ? ` (${s})` : "", m = { start: e?.start ?? null, end: e?.end ?? null };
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
            value: ae(m.start, i),
            onChange: (d) => t({ ...m, start: he(d.target.value) })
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
            value: ae(m.end, i),
            onChange: (d) => t({ ...m, end: he(d.target.value) })
          }
        )
      ] })
    ] }),
    i && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", "data-store-timezone": !0, children: h("Store time: :zone, as the shop shows it.", { zone: s && s !== i ? `${s} (${i.replace(/_/g, " ")})` : i.replace(/_/g, " ") }) })
  ] });
}
function Dr({ field: e, id: t, value: r, errors: c, onChange: o }) {
  const { Button: i, MediaPickerInput: s, SortableList: u, SortableHandle: m } = O, d = Array.isArray(r) ? r : [], [g, k] = E.useState({}), [S, f] = E.useState(!1), b = d.filter((C) => !g[C]).join(","), v = typeof e.config?.max == "number" ? e.config.max : null;
  E.useEffect(() => {
    if (!b) return;
    const C = new AbortController(), L = new URLSearchParams();
    return b.split(",").forEach((N) => L.append("ids[]", N)), ne(`${Z("media/picker")}?${L}`, { signal: C.signal }).then(({ items: N }) => {
      C.signal.aborted || (k((a) => ({ ...a, ...Object.fromEntries(N.map((y) => [y.id, y])) })), f(!1));
    }).catch(() => {
      C.signal.aborted || f(!0);
    }), () => C.abort();
  }, [b]);
  const M = (C) => g[C]?.title || g[C]?.filename || h("Image #:id", { id: C });
  return /* @__PURE__ */ p("div", { id: t, className: "cm:grid cm:gap-3", children: [
    d.length > 0 && /* @__PURE__ */ n(u, { items: d, getId: String, getLabel: M, onReorder: o, className: "cm:grid cm:gap-2", children: (C, { handle: L }) => /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:items-center cm:gap-3 cm:rounded-md cm:border cm:bg-card cm:p-2", children: [
      /* @__PURE__ */ n(m, { ...L, label: h("Move :name", { name: M(C) }) }),
      g[C]?.thumbnail && /* @__PURE__ */ n("img", { src: g[C].thumbnail, alt: "", className: "cm:size-10 cm:rounded cm:object-cover" }),
      /* @__PURE__ */ n("span", { className: "cm:min-w-0 cm:flex-1 cm:truncate cm:text-sm", children: M(C) }),
      d[0] === C && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: h("Cover") }),
      /* @__PURE__ */ n(
        i,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          "aria-label": h("Remove :name", { name: M(C) }),
          onClick: () => o(d.filter((N) => N !== C)),
          children: h("Remove")
        }
      )
    ] }) }),
    (v === null || d.length < v) && /* @__PURE__ */ n(
      s,
      {
        id: t ? `${t}-picker` : void 0,
        value: null,
        multiple: !0,
        max: v === null ? null : v - d.length,
        types: ["image"],
        invalid: !!c?.[""],
        onChange: (C) => o(Array.from(/* @__PURE__ */ new Set([...d, ...C ?? []])))
      }
    ),
    S && /* @__PURE__ */ n("p", { role: "status", className: "cm:text-sm cm:text-muted-foreground", children: h("Image previews could not be loaded.") })
  ] });
}
function De({
  value: e,
  onChange: t,
  id: r,
  placeholder: c,
  allowNull: o = !0,
  invalid: i
}) {
  const { Input: s } = O, u = (S) => S == null ? "" : te(S).replace(/^[^\d-]+|[^\d]+$/g, ""), [m, d] = E.useState(u(e)), [g, k] = E.useState(!1);
  return E.useEffect(() => {
    g || d(u(e));
  }, [e, g]), /* @__PURE__ */ n(
    s,
    {
      id: r,
      inputMode: "decimal",
      value: m,
      placeholder: c,
      "aria-invalid": i || void 0,
      onFocus: () => k(!0),
      onChange: (S) => {
        d(S.target.value);
        const f = S.target.value.trim() === "" ? o ? null : 0 : Ce(S.target.value);
        (f !== null || S.target.value.trim() === "") && t(f);
      },
      onBlur: () => {
        k(!1), d(u(e));
      }
    }
  );
}
function Ie({ field: e, value: t, onChange: r, errors: c, id: o }) {
  return de(), /* @__PURE__ */ n(
    De,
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
function Fe({ field: e, value: t, onChange: r, errors: c, id: o }) {
  const { Button: i, Input: s } = O, u = (e.config ?? {}).map ?? {}, [m, d] = E.useState(!1), [g, k] = E.useState(!1), [S, f] = E.useState(!1), b = E.useRef(null), v = E.useRef(null), M = Fr(t);
  return E.useEffect(() => {
    if (!m || !b.current || !u.script) return;
    let C = !1;
    return k(!1), f(!1), jr(u.script).then((L) => L.create(b.current, {
      provider: u.provider,
      leaflet: u.leaflet,
      tiles: u.tiles,
      attribution: u.attribution,
      googleKey: u.google_key,
      centre: M ?? [-2.5, 118],
      zoom: M ? 17 : 5,
      markerLabel: h("Store pin")
    })).then((L) => {
      if (C) {
        L.destroy();
        return;
      }
      v.current = L, f(!0);
    }).catch(() => {
      C || k(!0);
    }), () => {
      C = !0, v.current?.destroy(), v.current = null;
    };
  }, [m]), /* @__PURE__ */ p("div", { className: "cm:space-y-2", children: [
    /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
      /* @__PURE__ */ n(
        s,
        {
          id: o,
          className: "cm:max-w-xs",
          value: t ?? "",
          placeholder: String(e.config?.placeholder ?? "-6.2297, 106.8166"),
          "aria-invalid": c?.[""] ? !0 : void 0,
          onChange: (C) => r(C.target.value === "" ? null : C.target.value)
        }
      ),
      u.script && /* @__PURE__ */ n(i, { type: "button", variant: "outline", size: "sm", "aria-expanded": m, onClick: () => d(!m), children: h(m ? "Close map" : "Pick on map") }),
      M && /* @__PURE__ */ n("a", { className: "cm:text-sm cm:underline cm:underline-offset-4", href: `https://www.google.com/maps/search/?api=1&query=${M.join(",")}`, target: "_blank", rel: "noopener noreferrer", children: h("Open in Google Maps") })
    ] }),
    m && /* @__PURE__ */ p("div", { className: "cm:space-y-2", children: [
      /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: h(g ? "The map couldn't load. Type the point instead." : "Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.") }),
      /* @__PURE__ */ n("div", { ref: b, role: "region", "aria-label": h("Map"), className: "cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" }),
      /* @__PURE__ */ p("div", { className: "cm:flex cm:gap-2", children: [
        /* @__PURE__ */ n(i, { type: "button", size: "sm", disabled: !S, onClick: () => {
          v.current && r(Rr(v.current.point())), d(!1);
        }, children: h("Use this pin") }),
        /* @__PURE__ */ n(i, { type: "button", variant: "ghost", size: "sm", onClick: () => d(!1), children: h("Cancel") })
      ] })
    ] })
  ] });
}
const fe = [
  { key: "province_code", label: h("Province") },
  { key: "city_code", label: h("City / regency") },
  { key: "district_code", label: h("District") },
  { key: "village_code", label: h("Village") }
], Or = { province: 1, city: 2, district: 3, village: 4 }, J = /* @__PURE__ */ new Map();
function zr(e, t) {
  const r = t ? `${e}?parent=${encodeURIComponent(t)}` : e;
  return J.has(r) || J.set(r, ne(r).then((c) => c.data).catch(() => (J.delete(r), []))), J.get(r);
}
function Re({ field: e, value: t, onChange: r, id: c }) {
  const { Label: o, Select: i, SelectTrigger: s, SelectValue: u, SelectContent: m, SelectItem: d } = O, g = e.config ?? {}, k = String(g.api ?? ""), S = Or[g.depth ?? "district"] ?? 3, f = g.country_options ?? [], b = { country: "ID", province_code: null, city_code: null, district_code: null, village_code: null, ...t ?? {} }, v = fe.slice(0, S), [M, C] = E.useState({}), L = [null, b.province_code, b.city_code, b.district_code];
  E.useEffect(() => {
    b.country !== "ID" || !k || v.forEach((a, y) => {
      const $ = L[y];
      y > 0 && !$ || zr(k, $).then((_) => C((T) => ({ ...T, [a.key]: _ })));
    });
  }, [k, b.country, b.province_code, b.city_code, b.district_code]);
  const N = (a, y) => {
    const $ = { ...b };
    $[v[a].key] = y || null, fe.slice(a + 1).forEach((T) => {
      $[T.key] = null;
    });
    const _ = v.slice(0, a + 1).map((T) => (M[T.key] ?? []).find((j) => j.code === $[T.key])?.name).filter((T) => !!T);
    $.label = _.length > 0 ? _.reverse().join(", ") : null, r($);
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-x-5 cm:gap-y-4 cm:sm:grid-cols-2", children: [
    f.length > 0 && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${c}-country`, children: h("Country") }),
      /* @__PURE__ */ p(
        i,
        {
          value: b.country,
          onValueChange: (a) => r({ country: a, province_code: null, city_code: null, district_code: null, village_code: null, label: a === "ID" ? null : f.find((y) => y.value === a)?.label ?? a }),
          children: [
            /* @__PURE__ */ n(s, { id: `${c}-country`, className: "cm:w-full", children: /* @__PURE__ */ n(u, {}) }),
            /* @__PURE__ */ n(m, { children: f.map((a) => /* @__PURE__ */ n(d, { value: a.value, children: a.label }, a.value)) })
          ]
        }
      )
    ] }),
    b.country === "ID" && v.map((a, y) => /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ n(o, { htmlFor: `${c}-${a.key}`, children: a.label }),
      /* @__PURE__ */ p(
        i,
        {
          value: b[a.key] ?? q,
          disabled: y > 0 && !L[y],
          onValueChange: ($) => N(y, $ === q ? "" : $),
          children: [
            /* @__PURE__ */ n(s, { id: `${c}-${a.key}`, className: "cm:w-full", children: /* @__PURE__ */ n(u, { placeholder: h("Choose…") }) }),
            /* @__PURE__ */ p(m, { children: [
              /* @__PURE__ */ n(d, { value: q, children: h("Choose…") }),
              (M[a.key] ?? []).map(($) => /* @__PURE__ */ n(d, { value: $.code, children: $.name }, $.code))
            ] })
          ]
        }
      )
    ] }, a.key))
  ] });
}
function je({ field: e, value: t, onChange: r, id: c }) {
  const { Input: o, Badge: i } = O, s = e.config ?? {}, u = s.single === !0, m = Array.isArray(s.types) && s.types.length === 1 && s.types[0] === "product", d = Array.isArray(t) ? t : [], [g, k] = E.useState(""), [S, f] = E.useState([]), [b, v] = E.useState(!1), [M, C] = E.useState(null);
  E.useEffect(() => {
    if (!b) return;
    const a = new URLSearchParams({ q: g });
    (s.types ?? []).forEach(($) => a.append("types[]", $)), (s.taxonomies ?? []).forEach(($) => a.append("taxonomies[]", $));
    const y = setTimeout(() => ne(`${s.api}?${a}`).then(($) => {
      f($.data), C(g);
    }).catch(() => {
      f([]), C(g);
    }), 200);
    return () => clearTimeout(y);
  }, [g, b]);
  const L = (a) => d.some((y) => y.type === a.type && y.id === a.id), N = { product: h("Product"), variant: h("Variant"), term: h("Category/brand") };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    d.length > 0 && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-1.5", children: d.map((a) => /* @__PURE__ */ p(i, { variant: "secondary", className: "cm:gap-1", children: [
      /* @__PURE__ */ p("span", { className: "cm:text-muted-foreground", children: [
        N[a.type],
        ":"
      ] }),
      " ",
      a.label,
      /* @__PURE__ */ n("button", { type: "button", "aria-label": h("Remove :name", { name: a.label }), onClick: () => r(d.filter((y) => !(y.type === a.type && y.id === a.id))), children: "×" })
    ] }, `${a.type}:${a.id}`)) }),
    /* @__PURE__ */ p("div", { className: "cm:relative", children: [
      /* @__PURE__ */ n(
        o,
        {
          id: c,
          value: g,
          placeholder: m ? h("Search products…") : s.types && s.types.every((a) => a !== "term") ? h("Search products, variants or SKUs…") : h("Search products, SKUs, categories, brands…"),
          onFocus: () => v(!0),
          onClick: () => v(!0),
          onKeyDown: (a) => {
            a.key === "Escape" && b && (a.preventDefault(), v(!1));
          },
          onBlur: () => setTimeout(() => v(!1), 150),
          onChange: (a) => {
            k(a.target.value), v(!0);
          }
        }
      ),
      b && S.length === 0 && g.trim() !== "" && M === g && /* @__PURE__ */ n("p", { role: "status", className: "cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow", children: h("No matches for “:query”.", { query: g.trim() }) }),
      b && S.length > 0 && /* @__PURE__ */ n("ul", { className: "cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow", children: S.map((a) => /* @__PURE__ */ n("li", { children: /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          disabled: L(a),
          className: "cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50",
          onMouseDown: (y) => y.preventDefault(),
          onClick: () => {
            const y = { type: a.type, id: a.id, label: a.label };
            r(u ? [y] : [...d, y]), k(""), v(!1);
          },
          children: [
            /* @__PURE__ */ p("span", { children: [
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
const Hr = E.lazy(() => import("./ProductEditor-D8fwEv3w.js")), Vr = (e) => E.createElement(E.Suspense, { fallback: null }, E.createElement(Hr, e)), Ur = {
  commerce_money: Ie,
  commerce_datetime_range: Ae,
  commerce_region: Re,
  commerce_map_point: Fe,
  commerce_targets: je,
  commerce_product: Vr,
  commerce_gallery: Dr,
  commerce_choices: Me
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
function Zr(e, t, r) {
  const c = new Set(e);
  return r ? c.add(t) : c.delete(t), [...c].sort().slice(0, 50);
}
function Kr(e) {
  return e.length > 0 ? e : null;
}
const Oe = E.createContext(null);
function Gr({ page: e, initial: t, children: r }) {
  const [c, o] = E.useState(() => qr(t)), i = E.useRef(c), s = Z(`preferences/${Wr(e)}`), u = E.useMemo(() => ({
    isOpen: (m) => !c.includes(m),
    toggle: (m) => {
      const d = Zr(i.current, m, !i.current.includes(m));
      i.current = d, o(d), ne(s, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: Kr(d) }) }).catch(() => {
      });
    }
  }), [c, s]);
  return /* @__PURE__ */ n(Oe.Provider, { value: u, children: r });
}
function Qr({ id: e, title: t, summary: r, actions: c, collapsible: o = !1, className: i, contentClassName: s, children: u }) {
  const { Card: m, CardHeader: d, CardTitle: g, CardContent: k } = O, S = E.useContext(Oe), [f, b] = E.useState(!0), v = !o || (S ? S.isOpen(e) : f), M = () => S ? S.toggle(e) : b((L) => !L), C = `card-${e}`;
  return /* @__PURE__ */ p(m, { className: i, style: { rowGap: 0 }, "data-card": e, "data-state": v ? "open" : "closed", children: [
    /* @__PURE__ */ p(d, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
      /* @__PURE__ */ n(g, { className: "cm:min-w-0 cm:flex-1", children: o ? /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          "aria-expanded": v,
          "aria-controls": C,
          onClick: M,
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
            !v && r ? /* @__PURE__ */ p(Te, { children: [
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
        id: C,
        "data-state": v ? "open" : "closed",
        className: "cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none",
        style: { gridTemplateRows: v ? "1fr" : "0fr", opacity: v ? 1 : 0 },
        children: /* @__PURE__ */ n("div", { className: "cm:min-h-0 cm:overflow-hidden", inert: !v, "aria-hidden": !v || void 0, children: /* @__PURE__ */ n(k, { className: `cm:pt-5 ${s ?? ""}`, children: u }) })
      }
    )
  ] });
}
const Xr = E.lazy(() => import("./ChartImpl-xIQJYwNl.js"));
function Jr(e) {
  const t = /* @__PURE__ */ n("div", { className: "cm:animate-pulse cm:rounded-md cm:bg-muted", style: { height: e.height ?? 260 } });
  return /* @__PURE__ */ n(E.Suspense, { fallback: t, children: /* @__PURE__ */ n(Xr, { ...e }) });
}
function Yr({ title: e, description: t, action: r }) {
  return /* @__PURE__ */ p("div", { className: "cm:flex cm:flex-col cm:items-center cm:gap-2 cm:rounded-lg cm:border cm:border-dashed cm:px-6 cm:py-10 cm:text-center", children: [
    /* @__PURE__ */ n("p", { className: "cm:font-medium", children: e }),
    t && /* @__PURE__ */ n("p", { className: "cm:max-w-md cm:text-sm cm:text-muted-foreground", children: t }),
    r && /* @__PURE__ */ n("div", { className: "cm:mt-2", children: r })
  ] });
}
function Lc({ className: e }) {
  const { Card: t, CardContent: r } = O;
  return /* @__PURE__ */ n(t, { "aria-hidden": "true", className: e, children: /* @__PURE__ */ p(r, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
    /* @__PURE__ */ n("span", { className: "cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" }),
    /* @__PURE__ */ n("span", { className: "cm:h-4" })
  ] }) });
}
function ec({ kpi: e, className: t, compact: r = !1 }) {
  const { Card: c, CardContent: o } = O, { Link: i } = Q, s = e.change ?? null, u = /* @__PURE__ */ p(o, { className: z("cm:grid cm:gap-1", r ? "cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5" : "cm:pt-6"), children: [
    /* @__PURE__ */ n("span", { className: "cm:text-sm cm:text-muted-foreground", children: e.label }),
    /* @__PURE__ */ n("span", { className: z("cm:font-semibold cm:tabular-nums", r ? "cm:text-lg cm:sm:text-2xl cm:break-words" : "cm:text-2xl"), children: e.value }),
    s !== null && /* @__PURE__ */ p(
      "span",
      {
        className: z("cm:text-xs cm:font-medium", s > 0 ? "cm:text-emerald-600" : s < 0 ? "cm:text-red-600" : "cm:text-muted-foreground"),
        title: h("Compared with the previous period"),
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, children: s > 0 ? "▲" : s < 0 ? "▼" : "•" }),
          " ",
          Math.abs(s).toLocaleString(ke(), { maximumFractionDigits: 1 }),
          "%",
          /* @__PURE__ */ p("span", { className: "cm:sr-only", children: [
            " ",
            s > 0 ? h("up from the previous period") : s < 0 ? h("down from the previous period") : h("from the previous period")
          ] })
        ]
      }
    ),
    e.hint && /* @__PURE__ */ n("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.hint })
  ] });
  return /* @__PURE__ */ n(c, { className: z(r && "cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0", t), children: e.href ? /* @__PURE__ */ n(i, { href: Z(e.href), className: "cm:block", children: u }) : u });
}
function ze({ title: e, description: t, actions: r, primary: c, menu: o, back: i, children: s }) {
  const { Head: u } = Q, { PageHeader: m } = O;
  return /* @__PURE__ */ p(Te, { children: [
    /* @__PURE__ */ n(u, { title: e }),
    /* @__PURE__ */ n(m, { title: e, description: t, actions: r, primary: c, menu: o?.length ? o : void 0, back: i, children: s })
  ] });
}
function tc(e, t, r, c) {
  const o = e.slice(0, r), i = e.slice(c), s = o !== "" && !/\s$/.test(o) ? " " : "", u = i !== "" && !/^[\s.,!?;:)]/.test(i) ? " " : "", m = `${s}${t}${u}`;
  return { text: o + m + i, caret: o.length + m.length };
}
function nc({ id: e, value: t, onChange: r, tokens: c, multiline: o, invalid: i, describedBy: s, maxLength: u }) {
  const { Input: m, Textarea: d } = O, g = E.useRef(null), k = (f) => {
    const b = g.current, v = b?.selectionStart ?? t.length, M = b?.selectionEnd ?? t.length, C = tc(t, f, v, M);
    r(C.text), requestAnimationFrame(() => {
      b?.focus(), b?.setSelectionRange(C.caret, C.caret);
    });
  };
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    /* @__PURE__ */ n(
      o ? d : m,
      {
        ref: g,
        id: e,
        value: t,
        rows: o ? 4 : void 0,
        maxLength: u,
        "aria-invalid": i,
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
            onClick: () => k(f.value),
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
const K = we, rc = {
  // eslint-disable-line @typescript-eslint/no-explicit-any
  commerce_money: Ie,
  commerce_datetime_range: Ae,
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
function re({ fields: e, values: t, onChange: r, errors: c = {}, pathPrefix: o = "values", section: i, scope: s = {} }) {
  const u = e, m = c, d = { ...s, ...t ?? {} };
  return /* @__PURE__ */ n("div", { className: "cm:grid cm:grid-cols-1 cm:gap-x-5 cm:gap-y-6 cm:md:grid-cols-12", children: u.filter((g) => $e(g, d)).map((g) => /* @__PURE__ */ n("div", { className: z(
    "cm:min-w-0",
    be[g.width ?? 100] ?? be[100],
    // A switch without help beside an input sits level with the input, not its label; one with help
    // starts at the top of its row like the field beside it (two toggles side by side line up).
    g.type === "toggle" && (g.width ?? 100) < 100 && !g.instructions && "cm:md:self-end cm:md:pb-2.5"
  ), children: /* @__PURE__ */ n(
    cc,
    {
      field: g,
      value: t?.[g.handle],
      path: `${o}.${g.handle}`,
      errors: m,
      hideLabel: !!i && g.label === i,
      scope: d,
      onChange: (k) => r({ ...t, [g.handle]: k })
    }
  ) }, g.handle)) });
}
function cc({ field: e, value: t, onChange: r, path: c, errors: o, hideLabel: i = !1, scope: s = {} }) {
  const { Label: u } = K, m = c.replace(/[^A-Za-z0-9_-]+/g, "-"), d = o[c], g = e.instructions ? `${m}-help` : void 0, k = [g, d ? `${m}-error` : void 0].filter(Boolean).join(" ") || void 0, S = e.label ?? e.handle, f = e.type === "toggle";
  if (e.type === "group" || e.type === "commerce_region")
    return /* @__PURE__ */ p("div", { role: "group", "aria-labelledby": i ? void 0 : `${m}-label`, "aria-label": i ? S : void 0, className: "cm:grid cm:gap-4", "data-field": e.handle, children: [
      !i && /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1", children: [
        /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
          /* @__PURE__ */ n("h3", { id: `${m}-label`, className: "cm:text-sm cm:font-medium cm:text-foreground", children: S }),
          /* @__PURE__ */ n("div", { "aria-hidden": "true", className: "cm:h-px cm:flex-1 cm:bg-border" })
        ] }),
        g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions })
      ] }),
      /* @__PURE__ */ n(ye, { field: e, value: t, onChange: r, id: m, path: c, errors: o, describedBy: k, label: S, scope: s }),
      i && g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
      d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
    ] });
  if (f) {
    const { Switch: v } = K;
    return /* @__PURE__ */ p("div", { className: "cm:flex cm:items-start cm:gap-3", "data-field": e.handle, children: [
      /* @__PURE__ */ n(v, { id: m, className: "cm:mt-0.5 cm:shrink-0", checked: t === !0, "aria-describedby": k, "aria-invalid": d !== void 0, onCheckedChange: (M) => r(M) }),
      /* @__PURE__ */ p("div", { className: "cm:grid cm:min-w-0 cm:gap-1", children: [
        /* @__PURE__ */ n(u, { htmlFor: m, id: `${m}-label`, className: "cm:leading-5", children: S }),
        g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
        d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
      ] })
    ] });
  }
  const b = e.type === "select" && e.config?.display === "radio";
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-1.5", "data-field": e.handle, children: [
    !f && /* @__PURE__ */ p(u, { htmlFor: e.type === "repeater" || b ? void 0 : m, id: `${m}-label`, className: i ? "cm:sr-only" : void 0, children: [
      S,
      e.required && /* @__PURE__ */ n("span", { className: "cm:text-destructive", children: " *" })
    ] }),
    /* @__PURE__ */ n(ye, { field: e, value: t, onChange: r, id: m, path: c, errors: o, describedBy: k, label: S, scope: s }),
    g && /* @__PURE__ */ n("p", { id: g, className: "cm:text-sm cm:text-muted-foreground", children: e.instructions }),
    d && /* @__PURE__ */ n("p", { id: `${m}-error`, className: "cm:text-sm cm:text-destructive", children: d })
  ] });
}
function ye({ field: e, value: t, onChange: r, id: c, path: o, errors: i, describedBy: s, label: u, scope: m = {} }) {
  const { Input: d, Textarea: g, Switch: k, MediaPickerInput: S, RichTextEditor: f, Checkbox: b, Select: v, SelectTrigger: M, SelectValue: C, SelectContent: L, SelectItem: N } = K, a = i[o] !== void 0, y = e.config ?? {}, $ = rc[e.type];
  if ($)
    return /* @__PURE__ */ n($, { field: e, value: t, onChange: r, errors: Nr(i, o), id: c, describedBy: s });
  if (Array.isArray(y.tokens) && y.tokens.length > 0 && (e.type === "text" || e.type === "textarea"))
    return /* @__PURE__ */ n(
      nc,
      {
        id: c,
        value: typeof t == "string" ? t : "",
        onChange: r,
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
        g,
        {
          id: c,
          rows: 4,
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": s,
          onChange: (_) => r(_.target.value)
        }
      );
    case "number":
      return /* @__PURE__ */ n(
        d,
        {
          id: c,
          type: "number",
          inputMode: "decimal",
          value: t == null ? "" : String(t),
          "aria-invalid": a,
          "aria-describedby": s,
          min: y.min,
          max: y.max,
          step: y.step ?? "any",
          onChange: (_) => r(kr(_.target.value))
        }
      );
    case "date":
      return /* @__PURE__ */ n(
        d,
        {
          id: c,
          type: "date",
          value: typeof t == "string" ? t : "",
          "aria-invalid": a,
          "aria-describedby": s,
          onChange: (_) => r(_.target.value || null)
        }
      );
    case "toggle":
      return /* @__PURE__ */ n(k, { id: c, checked: t === !0, "aria-describedby": s, onCheckedChange: (_) => r(_) });
    case "select":
    case "entries":
    case "terms": {
      const _ = le(e), T = e.type !== "select";
      if (y.multiple === !0) {
        const P = (Array.isArray(t) ? t : []).map(String), F = (R, U) => {
          const W = U ? [...P, R] : P.filter((x) => x !== R);
          r(T ? W.map(Number) : W);
        };
        return /* @__PURE__ */ n("div", { role: "group", "aria-labelledby": `${c}-label`, "aria-describedby": s, className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: _.map((R) => /* @__PURE__ */ p("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
          /* @__PURE__ */ n(b, { checked: P.includes(R.value), onCheckedChange: (U) => F(R.value, U === !0) }),
          R.label,
          R.hint && /* @__PURE__ */ n("span", { className: "cm:ml-1.5 cm:text-xs cm:text-muted-foreground", children: R.hint })
        ] }, R.value)) });
      }
      const j = Array.isArray(t) ? t[0] : t;
      if (y.display === "radio")
        return /* @__PURE__ */ n("div", { role: "radiogroup", "aria-labelledby": `${c}-label`, "aria-describedby": s, "aria-invalid": a, className: "cm:grid cm:gap-2 cm:sm:grid-cols-3", children: _.map((P) => /* @__PURE__ */ p("label", { className: "cm:flex cm:cursor-pointer cm:items-start cm:gap-2.5 cm:rounded-lg cm:border cm:bg-background cm:p-3 cm:text-sm cm:transition-colors cm:hover:bg-muted/50 cm:has-checked:border-primary cm:has-checked:bg-muted/60 cm:has-focus-visible:ring-2 cm:has-focus-visible:ring-ring", children: [
          /* @__PURE__ */ n(
            "input",
            {
              type: "radio",
              name: c,
              value: P.value,
              checked: String(j ?? "") === P.value,
              onChange: () => r(ge(oe(P.value), T)),
              className: "cm:mt-0.5 cm:size-4 cm:shrink-0 cm:accent-primary cm:focus-visible:outline-none"
            }
          ),
          /* @__PURE__ */ p("span", { className: "cm:grid cm:gap-0.5", children: [
            /* @__PURE__ */ n("span", { className: "cm:font-medium cm:leading-5", children: P.label }),
            P.hint && /* @__PURE__ */ n("span", { className: "cm:text-muted-foreground", children: P.hint })
          ] })
        ] }, P.value)) });
      const D = Tr(j, _);
      return /* @__PURE__ */ p(v, { value: D, onValueChange: (P) => r(ge(P, T)), children: [
        /* @__PURE__ */ n(M, { id: c, className: "cm:w-full", "aria-invalid": a, "aria-describedby": s, children: /* @__PURE__ */ n(C, { placeholder: "—" }) }),
        /* @__PURE__ */ p(L, { children: [
          (!e.required || D === q) && /* @__PURE__ */ n(N, { value: q, children: "—" }),
          _.map((P) => /* @__PURE__ */ p(N, { value: oe(P.value), children: [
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
          id: c,
          value: t ?? null,
          multiple: y.multiple === !0,
          max: y.max,
          invalid: a,
          types: Array.isArray(y.types) ? y.types : y.image_only ? ["image"] : void 0,
          onChange: (_) => r(_)
        }
      );
    case "rich_text":
      return /* @__PURE__ */ n(
        f,
        {
          id: c,
          value: typeof t == "string" ? t : "",
          invalid: a,
          labelledBy: `${c}-label`,
          onChange: (_) => r(_ ?? "")
        }
      );
    case "group":
      return y.per_language === !0 ? /* @__PURE__ */ n(oc, { field: e, value: t, onChange: r, path: o, errors: i }) : /* @__PURE__ */ n(re, { fields: e.fields ?? [], values: t ?? {}, errors: i, pathPrefix: o, scope: m, onChange: (_) => r(_) });
    case "repeater":
      return /* @__PURE__ */ n(sc, { field: e, value: t, onChange: r, path: o, errors: i, label: u, scope: m });
    default:
      return /* @__PURE__ */ n(
        d,
        {
          id: c,
          value: typeof t == "string" || typeof t == "number" ? String(t) : "",
          "aria-invalid": a,
          "aria-describedby": s,
          maxLength: void 0,
          placeholder: y.placeholder,
          onChange: (_) => r(_.target.value)
        }
      );
  }
}
const He = (e) => Object.values(e ?? {}).some((t) => t != null && t !== "" && t !== !1 && !(Array.isArray(t) && t.length === 0) && !(typeof t == "object" && !Array.isArray(t) && !He(t)));
function sc({ field: e, value: t, onChange: r, path: c, errors: o, label: i, scope: s = {} }) {
  const { Button: u } = K, m = Array.isArray(t) ? t : [], d = se([]), g = se(0);
  for (; d.current.length < m.length; ) d.current.push(g.current++);
  d.current.length = m.length;
  const [k, S] = ie(() => /* @__PURE__ */ new Set()), f = (N, a) => {
    d.current = a, r(N);
  }, b = () => Object.fromEntries((e.fields ?? []).map((N) => [N.handle, N.config?.default !== void 0 ? N.config.default : N.type === "toggle" ? !1 : null])), v = typeof e.config?.item_label == "string" && e.config.item_label !== "" ? e.config.item_label : null, M = (N) => /^[aeiou]/i.test(N) ? "an" : "a", C = typeof e.config?.max == "number" ? e.config.max : null, L = (N, a) => N.map((y, $) => $ === a - 1 ? N[a] : $ === a ? N[a - 1] : y);
  return /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-2", children: [
    m.map((N, a) => {
      const y = d.current[a], $ = `${c}.${a}`, _ = Object.keys(o).some((x) => x === $ || x.startsWith(`${$}.`)), T = e.config?.summary_targets, j = typeof T == "string" ? N[T] : null, D = Array.isArray(j) ? j.flatMap((x) => typeof x?.label == "string" && x.label ? [x.label] : []) : [], F = (D.length > 1 ? `${D[0]} +${D.length - 1}` : D[0]) ?? K.cardSummary(me(e.fields ?? [], N, s, te)), R = _ || k.has(y) || F === "", U = () => S((x) => {
        const I = new Set(x);
        return R ? I.delete(y) : I.add(y), I;
      }), W = `${$.replace(/[^A-Za-z0-9_-]+/g, "-")}-row`;
      return /* @__PURE__ */ p("div", { className: z("cm:rounded-lg cm:border cm:bg-card", _ && "cm:border-destructive/50"), children: [
        /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-1 cm:pr-2", children: [
          /* @__PURE__ */ p(
            "button",
            {
              type: "button",
              "aria-expanded": R,
              "aria-controls": W,
              onClick: U,
              disabled: _ || F === "",
              className: "cm:flex cm:min-w-0 cm:flex-1 cm:items-center cm:gap-2 cm:rounded-lg cm:px-3 cm:py-2.5 cm:text-left cm:text-sm cm:disabled:cursor-default cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
              children: [
                /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: z("cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform", !R && "cm:-rotate-90"), fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ n("path", { d: "m6 9 6 6 6-6" }) }),
                /* @__PURE__ */ p("span", { className: "cm:shrink-0 cm:tabular-nums cm:text-muted-foreground", children: [
                  a + 1,
                  "."
                ] }),
                /* @__PURE__ */ n("span", { className: "cm:truncate cm:font-medium", children: F || (He(N) && v ? `${v.charAt(0).toUpperCase()}${v.slice(1)} ${a + 1}` : h("New :item", { item: v ?? i.toLowerCase() })) })
              ]
            }
          ),
          /* @__PURE__ */ n(
            u,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              disabled: a === 0,
              "aria-label": h("Move :number up", { number: a + 1 }),
              onClick: () => f(L(m, a), L(d.current, a)),
              children: h("Move up")
            }
          ),
          /* @__PURE__ */ n(
            u,
            {
              type: "button",
              size: "sm",
              variant: "ghost",
              "aria-label": h("Remove :number", { number: a + 1 }),
              onClick: () => f(m.filter((x, I) => I !== a), d.current.filter((x, I) => I !== a)),
              children: h("Remove")
            }
          )
        ] }),
        /* @__PURE__ */ n("div", { id: W, hidden: !R, className: "cm:border-t cm:p-4", children: /* @__PURE__ */ n(
          re,
          {
            fields: e.fields ?? [],
            values: N,
            errors: o,
            pathPrefix: $,
            scope: s,
            onChange: (x) => f(m.map((I, Ue) => Ue === a ? x : I), d.current)
          }
        ) })
      ] }, y);
    }),
    /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(
      u,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        disabled: C !== null && m.length >= C,
        onClick: () => {
          const N = g.current++;
          S((a) => new Set(a).add(N)), f([...m, b()], [...d.current, N]);
        },
        children: v ? h(M(v) === "an" ? h("Add an :item") : h("Add a :item"), { item: v }) : h("Add :item", { item: i.toLowerCase() })
      }
    ) })
  ] });
}
function oc({ field: e, value: t, onChange: r, path: c, errors: o }) {
  const { LanguageTabs: i } = K, s = t ?? {}, u = e.fields ?? [], m = String(e.config?.main ?? u[0]?.handle ?? ""), d = (f) => Object.keys(o).some((b) => b === `${c}.${f}` || b.startsWith(`${c}.${f}.`)), [g, k] = ie(() => u.find((f) => d(f.handle))?.handle ?? m), S = (f) => s[f] === null || s[f] === void 0 || s[f] === "";
  return /* @__PURE__ */ n(
    i,
    {
      value: g,
      onValueChange: k,
      label: e.label,
      languages: u.map((f) => ({
        code: f.handle,
        name: f.label,
        main: f.handle === m,
        missing: f.handle !== m && S(f.handle),
        status: d(f.handle) ? { tone: "warning", label: h("Has an error") } : void 0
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
  const { Button: i, Card: s, CardContent: u, CollapsibleCard: m, CollapsibleCardGroup: d, useUnsavedChanges: g } = O, k = O.cardSummary, { data: S, setData: f, errors: b, processing: v, isDirty: M, ...C } = Q.useForm({ values: e.values }), L = E.useRef(!1), N = () => {
    L.current || (L.current = !0, C[e.method](e.action, { preserveScroll: !0, onFinish: () => {
      L.current = !1;
    } }));
  };
  E.useEffect(() => o?.(v), [v, o]), g(M, N);
  const a = e.fields, y = e.sections?.length ? e.sections : [{ title: null, description: null, fields: a.map((T) => T.handle) }], $ = Object.keys(b), _ = (T, j = null) => /* @__PURE__ */ n(
    re,
    {
      fields: a.filter((D) => T.includes(D.handle)),
      values: S.values,
      errors: b,
      pathPrefix: "values",
      section: j,
      onChange: (D) => f("values", D)
    }
  );
  return /* @__PURE__ */ p("form", { id: t, className: "cm:flex cm:flex-col cm:gap-6", onSubmit: (T) => {
    T.preventDefault(), N();
  }, children: [
    b.section && /* @__PURE__ */ n("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: b.section }),
    /* @__PURE__ */ n(d, { className: "cm:gap-6", children: y.map((T, j) => T.title === null ? /* @__PURE__ */ n(s, { children: /* @__PURE__ */ n(u, { children: _(T.fields) }) }, `untitled-${j}`) : /* @__PURE__ */ n(
      m,
      {
        title: T.title,
        description: T.description ?? void 0,
        summary: k(me(a.filter((D) => T.fields.includes(D.handle)), S.values)) || void 0,
        storageKey: r ? `${r}:${T.title}` : void 0,
        hasErrors: T.fields.some((D) => $.some((P) => P === `values.${D}` || P.startsWith(`values.${D}.`))),
        children: _(T.fields, T.title)
      },
      T.title
    )) }),
    (t === void 0 || c) && /* @__PURE__ */ p("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
      t === void 0 && /* @__PURE__ */ n(i, { type: "submit", disabled: v, children: e.submitLabel }),
      c
    ] })
  ] });
}
function Ve({ items: e, current: t, label: r = h("Sections") }) {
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
function ic({ sections: e, current: t, title: r, description: c, primary: o, parent: i, children: s }) {
  de();
  const u = i ? { label: i.label, href: Z(i.href) } : void 0;
  return xr([{ label: h("Shop") }, { label: h("Store settings"), href: Z("commerce/settings") }, ...u ? [u] : [], { label: r }]), /* @__PURE__ */ p("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start", children: [
    /* @__PURE__ */ n(Ve, { items: e, current: t, label: h("Store settings") }),
    /* @__PURE__ */ p("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
      /* @__PURE__ */ n(ze, { title: r, description: c, primary: o, back: u }),
      s
    ] })
  ] });
}
const ve = {
  ok: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  success: "cm:bg-emerald-500/10 cm:text-emerald-700 cm:dark:text-emerald-400",
  warning: "cm:bg-amber-500/10 cm:text-amber-700 cm:dark:text-amber-400",
  error: "cm:bg-red-500/10 cm:text-red-700 cm:dark:text-red-400",
  info: "cm:bg-sky-500/10 cm:text-sky-700 cm:dark:text-sky-400",
  neutral: "cm:bg-muted cm:text-muted-foreground"
};
function lc({ tone: e = "neutral", children: t }) {
  return /* @__PURE__ */ n("span", { className: z("cm:inline-flex cm:items-center cm:rounded-full cm:px-2 cm:py-0.5 cm:text-xs cm:font-medium", ve[e] ?? ve.neutral), children: t });
}
function mc() {
  Object.assign(Y.components, { AdminCard: Qr, CardFolds: Gr, Chart: Jr, EmptyState: Yr, KpiCard: ec, MoneyInput: De, PageHeader: ze, SchemaFormView: ac, SectionNav: Ve, SettingsLayout: ic, StatusBadge: lc });
}
qe();
mc();
Br();
wr();
export {
  $c as $,
  Qr as A,
  ic as B,
  Gr as C,
  ie as D,
  Yr as E,
  Te as F,
  se as G,
  wt as H,
  gc as I,
  fc as J,
  ec as K,
  hc as L,
  De as M,
  bc as N,
  yc as O,
  ze as P,
  vc as Q,
  E as R,
  lc as S,
  je as T,
  we as U,
  Qe as V,
  xc as W,
  Er as X,
  Cc as Y,
  br as Z,
  Tc as _,
  Z as a,
  pc as a0,
  Nc as a1,
  kc as a2,
  ut as a3,
  dt as a4,
  _r as a5,
  lt as a6,
  xt as a7,
  it as a8,
  at as a9,
  It as aa,
  Et as ab,
  vt as ac,
  Tt as ad,
  _t as ae,
  gt as af,
  Ke as ag,
  Ge as ah,
  Je as ai,
  n as b,
  O as c,
  de as d,
  _c as e,
  Ec as f,
  uc as g,
  Y as h,
  Q as i,
  p as j,
  Lc as k,
  Jr as l,
  te as m,
  dc as n,
  Sc as o,
  ke as p,
  ne as q,
  ac as r,
  Mc as s,
  h as t,
  xr as u,
  wc as v,
  re as w,
  he as x,
  Re as y,
  z
};
