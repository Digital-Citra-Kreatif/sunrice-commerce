import { R as i, t as e, j as c, d as W, c as t, B as nt, i as le, u as ct, a as rt, b as g, e as at, g as st, P as it, F as oe, S as lt, h as ot, l as mt, k as me, D as dt, G as ut, H as ht, y as je, m as de, T as gt } from "./main-BvhVSF-m.js";
import { I as j } from "./InputError-CTioTRfO.js";
import { S as pt } from "./StoreTimeNote-Blq00Gme.js";
import { u as ft } from "./following-j9XijHwR.js";
import { g as vt, u as bt, s as xt, M as yt, a as wt, d as Fe, b as ue, i as Nt } from "./MissedNotice-DWB--BDm.js";
function St({ tags: r, onPick: p }) {
  const { Card: _, CardContent: m, CardHeader: f, CardTitle: b, CardDescription: x } = W, [q, $] = i.useState(null), [z, P] = i.useState(""), d = i.useRef(null);
  i.useEffect(() => () => {
    d.current && clearTimeout(d.current);
  }, []);
  const o = {
    customer: e("Customer"),
    orders: e("Orders"),
    cart: e("Cart and wishlist"),
    store: e("Store and links"),
    voucher: e("Voucher"),
    other: e("Other")
  }, D = `{first_name|${e("there")}}`, C = (l) => {
    p(l).then((u) => {
      u !== "failed" && ($({ tag: l, result: u }), P(u === "inserted" ? e(":tag inserted.", { tag: `{${l}}` }) : e("Copied :tag. Paste it into the text.", { tag: `{${l}}` })), d.current && clearTimeout(d.current), d.current = setTimeout(() => $(null), 1800));
    });
  };
  return /* @__PURE__ */ c(_, { "data-smart-tags": !0, children: [
    /* @__PURE__ */ c(f, { children: [
      /* @__PURE__ */ t(b, { children: e("Smart tags") }),
      /* @__PURE__ */ t(x, { children: e("Replaced for each customer. Click one to insert it at the cursor, or to copy it for the email text.") })
    ] }),
    /* @__PURE__ */ c(m, { className: "cm:grid cm:gap-4", children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-1", children: vt(r).map(([l, u]) => /* @__PURE__ */ c("section", { "aria-labelledby": `smart-tags-${l}`, className: "cm:grid cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ t("h3", { id: `smart-tags-${l}`, className: "cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: o[l] ?? l }),
        /* @__PURE__ */ t("ul", { className: "cm:-mx-2 cm:grid", children: u.map(([y, E]) => {
          const V = q?.tag === y ? q.result : null;
          return /* @__PURE__ */ t("li", { children: /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "data-smart-tag": y,
              onMouseDown: (te) => te.preventDefault(),
              onClick: () => C(y),
              className: "cm:relative cm:grid cm:w-full cm:justify-items-start cm:gap-0.5 cm:rounded-md cm:px-2 cm:py-1 cm:text-left cm:transition-colors cm:hover:bg-muted cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-muted/60 cm:px-1.5 cm:py-px cm:font-mono cm:text-xs cm:leading-4 cm:text-foreground", children: `{${y}}` }),
                /* @__PURE__ */ t("span", { className: "cm:text-xs cm:leading-4 cm:text-muted-foreground", children: e(E) }),
                V && /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:absolute cm:top-1 cm:right-1 cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-card cm:px-1.5 cm:py-px cm:text-xs cm:leading-4 cm:font-medium cm:whitespace-nowrap cm:text-emerald-700 cm:shadow-sm cm:ring-1 cm:ring-emerald-600/20 cm:dark:text-emerald-400", children: [
                  /* @__PURE__ */ t(nt, { className: "cm:size-3.5" }),
                  V === "inserted" ? e("Inserted") : e("Copied")
                ] })
              ]
            }
          ) }, y);
        }) })
      ] }, l)) }),
      /* @__PURE__ */ c("p", { className: "cm:rounded-md cm:bg-muted/60 cm:px-3 cm:py-2 cm:text-xs cm:leading-5 cm:text-muted-foreground", children: [
        e("Tip: add a fallback for empty values after a bar:"),
        " ",
        /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-background cm:px-1 cm:font-mono cm:text-foreground", children: D })
      ] }),
      /* @__PURE__ */ t("p", { className: "cm:sr-only", "aria-live": "polite", children: z })
    ] })
  ] });
}
function Ct(r, p) {
  const [_, m] = i.useState(!1);
  return i.useEffect(() => {
    const f = r.current;
    if (!f) return;
    const b = () => m(f.offsetHeight + p * 2 <= window.innerHeight);
    b();
    const x = typeof ResizeObserver > "u" ? null : new ResizeObserver(b);
    return x?.observe(f), window.addEventListener("resize", b), () => {
      x?.disconnect(), window.removeEventListener("resize", b);
    };
  }, [r, p]), _;
}
const Pe = 80, kt = { active: "ok", paused: "warning", missed: "warning" };
function Rt({ campaign: r, locales: p, mainLocale: _, rules: m, tags: f, triggers: b, templates: x, reachable: q, bodyFields: $, currency: z, timezones: P = [] }) {
  const {
    Card: d,
    CardContent: o,
    CardHeader: D,
    CardTitle: C,
    CardDescription: l,
    Button: u,
    Input: y,
    Label: E,
    Switch: V,
    Tabs: te,
    TabsList: He,
    TabsTrigger: Ie,
    TabsContent: ze,
    Select: B,
    SelectContent: U,
    SelectItem: A,
    SelectTrigger: G,
    SelectValue: J,
    Dialog: he,
    DialogContent: ge,
    DialogHeader: pe,
    DialogTitle: fe,
    DialogDescription: ve,
    DialogFooter: Ve
  } = W, { router: H } = le, v = r.type === "automation", be = v ? "commerce/marketing/automations" : "commerce/marketing/campaigns", { timezone_label: xe } = ct();
  rt([
    { label: e("Shop"), href: g("commerce") },
    { label: e("Marketing"), href: g("commerce/marketing") },
    { label: v ? e("Automations") : e("Campaigns"), href: g(be) },
    { label: r.id ? r.name : e("New") }
  ]);
  const Ae = W.useUnsavedChanges, ye = {
    name: r.name,
    trigger: r.trigger ?? "",
    delay: r.delay ?? "",
    voucher_code: r.voucher_code,
    audience: r.audience,
    content: r.content,
    quiet_hours: r.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: P[0] ?? e("UTC") },
    frequency_cap: r.frequency_cap ?? { emails: 3, days: 7 }
  }, L = le.useForm(ye), Q = at(L, ye, r.version, (n) => n.campaign?.version), { data: a, setData: N, errors: Y, processing: ne, isDirty: F } = L, [R, Le] = i.useState(_), [O, we] = i.useState(null), [Me, Ne] = i.useState(!1), [k, We] = i.useState(null), [Se, Ce] = i.useState(!1), [Be, ke] = i.useState(!1), [Ue, M] = i.useState(!1), [K, _e] = i.useState(""), [ce, Ge] = st(), Te = i.useRef(null), Z = b.find((n) => n.key === a.trigger), De = r.id !== null && !F, Je = ft(JSON.stringify(a.audience), ne, 400, async () => {
    ue(a.audience, m) && (Ne(!0), await je(g("commerce/marketing/audience"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audience: a.audience })
    }).then(we).catch(() => we(null)).finally(() => Ne(!1)));
  }), X = (n) => N("audience", n), qe = (n, s) => X({
    ...a.audience,
    rules: a.audience.rules.map((w, h) => h === n ? s.rule !== void 0 ? { rule: s.rule, value: Fe(m[s.rule]) } : { ...w, ...s } : w)
  }), re = (n, s) => N("content", { ...a.content, [R]: { ...a.content[R], [n]: s } }), Qe = (n) => {
    const s = Te.current;
    if (s && document.body.contains(s.el)) {
      const { text: h, cursor: T } = Nt(s.el.value, n, s.el.selectionStart, s.el.selectionEnd);
      return re(s.part, h), requestAnimationFrame(() => {
        s.el.focus(), s.el.setSelectionRange(T, T);
      }), Promise.resolve("inserted");
    }
    const w = () => (de.error(e("Type :tag into the text.", { tag: `{${n}}` })), "failed");
    return navigator.clipboard ? navigator.clipboard.writeText(`{${n}}`).then(() => "copied", w) : Promise.resolve(w());
  }, $e = i.useRef(null), Ee = Ct($e, Pe), ae = i.useRef(!1), se = () => {
    if (ae.current) return;
    ae.current = !0, L.transform((s) => ({ ...s, version: Q.version() }));
    const n = { preserveScroll: !0, onSuccess: Q.saved, onError: (s) => {
      Q.refused(s), s.version || de.error(e("Check the highlighted fields."));
    }, onFinish: () => {
      ae.current = !1;
    } };
    Je(() => r.id ? L.put(g(`commerce/marketing/${r.id}`), n) : L.post(g(v ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), n));
  };
  Ae(F, se);
  const Oe = () => ({ content: a.content, audience: a.audience, voucher_code: a.voucher_code, locale: R, trigger: v ? a.trigger : void 0 }), Ye = () => {
    Ce(!0), je(g("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Oe())
    }).then(We).catch(() => de.error(e("The preview couldn't be made."))).finally(() => Ce(!1));
  }, Ke = () => H.post(g("commerce/marketing/test"), Oe(), { preserveScroll: !0 }), Ze = async (n) => {
    const s = x.find((w) => w.key === n);
    s && (F && !await ce({ title: e("Replace the audience and texts with this template?"), description: e("What you wrote here is replaced."), confirmLabel: e("Replace") }) || N({ ...a, audience: s.audience, content: { ...a.content, ...s.content }, name: a.name || s.label }));
  }, Xe = async (n) => {
    const s = b.find((h) => h.key === n);
    if (!s) return;
    const w = F && !await ce({ title: e('Start from the ":name" texts?', { name: s.label }), description: e("Your texts are replaced with its texts."), confirmLabel: e("Use its texts"), cancelLabel: e("Keep my texts") });
    N({ ...a, trigger: n, delay: s.delay.default, content: w ? a.content : { ...a.content, ...s.content } });
  }, Re = a.content[R] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, et = Object.values(a.content).map((n) => `${n.subject} ${n.preheader} ${n.body} ${n.button_label} ${n.button_url}`).join(" "), ie = bt(et, Object.keys(f)), S = (n) => Y[n], ee = (n, s, w, h) => {
    const T = `content.${R}.${n}`;
    return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ t(E, { htmlFor: T, children: s }),
      /* @__PURE__ */ t(
        y,
        {
          id: T,
          value: Re[n],
          placeholder: w,
          "aria-invalid": S(T) ? !0 : void 0,
          onFocus: (I) => {
            Te.current = { part: n, el: I.target };
          },
          onChange: (I) => re(n, I.target.value)
        }
      ),
      h && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: h }),
      /* @__PURE__ */ t(j, { message: S(T) })
    ] });
  };
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(
      it,
      {
        primary: /* @__PURE__ */ c(u, { onClick: se, disabled: ne, children: [
          ne && /* @__PURE__ */ t(ot, {}),
          e("Save")
        ] }),
        back: { href: g(be), label: e("Back") },
        menu: r.id ? [
          ...F ? [] : [{ label: e("Duplicate"), onSelect: () => H.post(g(`commerce/marketing/${r.id}/duplicate`)) }],
          { label: e("Delete"), destructive: !0, onSelect: async () => {
            await ce({ title: e('Delete ":name"?', { name: r.name }), description: e("Its results go too. This can't be undone."), confirmLabel: e("Delete"), destructive: !0 }) && H.delete(g(`commerce/marketing/${r.id}`));
          } }
        ] : void 0,
        title: r.id ? r.name : v ? e("New automation") : e("New campaign"),
        description: v ? e("Sent by itself to each customer the trigger finds, while it is on.") : e("Sent once, to the customers who match the audience and accept marketing."),
        actions: /* @__PURE__ */ c(oe, { children: [
          r.id && /* @__PURE__ */ t(lt, { tone: kt[r.status] ?? "neutral", children: xt(r.status) }),
          r.id && v && /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ t(
              V,
              {
                checked: r.status === "active",
                disabled: F,
                "aria-label": e("Automation on"),
                onCheckedChange: (n) => H.post(g(`commerce/marketing/${r.id}/status`), { active: n }, { preserveScroll: !0 })
              }
            ),
            r.status === "active" ? e("Switched on") : e("Switched off")
          ] }),
          r.id && r.sent_count > 0 && /* @__PURE__ */ t(u, { variant: "outline", asChild: !0, children: /* @__PURE__ */ t(le.Link, { href: g(`commerce/marketing/${r.id}`), children: e("Results") }) }),
          /* @__PURE__ */ t(u, { variant: "outline", onClick: Ke, children: e("Send me a test") }),
          !v && /* @__PURE__ */ t(u, { variant: "outline", disabled: !De, title: De ? void 0 : e("Save first"), onClick: () => M(!0), children: e("Send…") })
        ] }),
        children: ["scheduled", "missed"].includes(r.status) && /* @__PURE__ */ t(pt, { className: "cm:mt-1.5" })
      }
    ),
    Q.notice(se),
    r.status === "scheduled" && r.scheduled_at && /* @__PURE__ */ c("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ t("span", { children: e("Scheduled for :date. Changes you save go out with it.", { date: mt(r.scheduled_at) }) }),
      /* @__PURE__ */ t(u, { size: "sm", variant: "outline", onClick: () => H.post(g(`commerce/marketing/${r.id}/unschedule`), {}, { preserveScroll: !0 }), children: e("Back to draft") })
    ] }),
    r.status === "missed" && /* @__PURE__ */ t(
      yt,
      {
        id: r.id,
        name: r.name,
        due: r.scheduled_at,
        graceMinutes: r.grace_minutes ?? null,
        disabled: F,
        onReschedule: () => {
          _e(""), M(!0);
        }
      }
    ),
    Y.campaign && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: Y.campaign }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        x.length > 0 && /* @__PURE__ */ c(d, { children: [
          /* @__PURE__ */ c(D, { children: [
            /* @__PURE__ */ t(C, { children: e("Start from") }),
            /* @__PURE__ */ t(l, { children: e("A template fills in the audience and the texts. You can change everything.") })
          ] }),
          /* @__PURE__ */ t(o, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: x.map((n) => /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onClick: () => Ze(n.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ t("span", { className: "cm:block cm:text-sm cm:font-medium", children: n.label }),
                /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: n.description })
              ]
            },
            n.key
          )) })
        ] }),
        /* @__PURE__ */ c(d, { children: [
          /* @__PURE__ */ t(D, { children: /* @__PURE__ */ t(C, { children: e("Details") }) }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(E, { htmlFor: "name", children: e("Name") }),
              /* @__PURE__ */ t(
                y,
                {
                  id: "name",
                  value: a.name,
                  placeholder: v ? e("Abandoned cart reminder") : e("May newsletter"),
                  onChange: (n) => N("name", n.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Only staff see it.") }),
              /* @__PURE__ */ t(j, { message: S("name") })
            ] }),
            v && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(E, { htmlFor: "trigger", children: e("When") }),
                /* @__PURE__ */ c(B, { value: a.trigger, onValueChange: Xe, children: [
                  /* @__PURE__ */ t(G, { id: "trigger", children: /* @__PURE__ */ t(J, { placeholder: e("Choose a trigger") }) }),
                  /* @__PURE__ */ t(U, { children: b.map((n) => /* @__PURE__ */ t(A, { value: n.key, children: n.label }, n.key)) })
                ] }),
                Z && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: Z.description }),
                /* @__PURE__ */ t(j, { message: S("trigger") })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(E, { htmlFor: "delay", children: Z?.delay.label ?? e("Delay") }),
                /* @__PURE__ */ t(
                  y,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: Z?.delay.unit === "percent" ? 90 : void 0,
                    value: a.delay,
                    className: "cm:max-w-32",
                    onChange: (n) => N("delay", n.target.value)
                  }
                ),
                /* @__PURE__ */ t(j, { message: S("delay") })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(E, { htmlFor: "voucher_code", children: e("Voucher code (optional)") }),
              /* @__PURE__ */ t(
                y,
                {
                  id: "voucher_code",
                  value: a.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (n) => N("voucher_code", n.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Shown where the text has :tag. Create the voucher in Shop → Vouchers.", { tag: "{voucher_code}" }) })
            ] })
          ] })
        ] }),
        v && /* @__PURE__ */ c(d, { children: [
          /* @__PURE__ */ c(D, { children: [
            /* @__PURE__ */ t(C, { children: e("Sending rules") }),
            /* @__PURE__ */ t(l, { children: e("Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended).") })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(
                  V,
                  {
                    checked: a.quiet_hours.enabled,
                    "aria-label": e("Quiet hours"),
                    onCheckedChange: (n) => N("quiet_hours", { ...a.quiet_hours, enabled: n })
                  }
                ),
                e("Don't send at night")
              ] }),
              a.quiet_hours.enabled && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("No emails from") }),
                /* @__PURE__ */ t(
                  y,
                  {
                    type: "time",
                    "aria-label": e("Quiet from"),
                    className: "cm:w-36",
                    value: a.quiet_hours.start,
                    onChange: (n) => N("quiet_hours", { ...a.quiet_hours, start: n.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("to") }),
                /* @__PURE__ */ t(
                  y,
                  {
                    type: "time",
                    "aria-label": e("Quiet until"),
                    className: "cm:w-36",
                    value: a.quiet_hours.end,
                    onChange: (n) => N("quiet_hours", { ...a.quiet_hours, end: n.target.value })
                  }
                ),
                /* @__PURE__ */ c(B, { value: a.quiet_hours.timezone, onValueChange: (n) => N("quiet_hours", { ...a.quiet_hours, timezone: n }), children: [
                  /* @__PURE__ */ t(G, { className: "cm:w-48", "aria-label": e("Timezone"), children: /* @__PURE__ */ t(J, {}) }),
                  /* @__PURE__ */ t(U, { children: Array.from(/* @__PURE__ */ new Set([a.quiet_hours.timezone, ...P])).map((n) => /* @__PURE__ */ t(A, { value: n, children: n.replace("_", " ") }, n)) })
                ] })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Emails due at night wait until the morning.") }),
              /* @__PURE__ */ t(j, { message: S("quiet_hours.start") ?? S("quiet_hours.end") ?? S("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ t(E, { children: e("Frequency cap") }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("Skip customers who got") }),
                /* @__PURE__ */ t(
                  y,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": e("Emails"),
                    className: "cm:w-20",
                    value: a.frequency_cap.emails,
                    onChange: (n) => N("frequency_cap", { ...a.frequency_cap, emails: n.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("marketing emails in the last") }),
                /* @__PURE__ */ t(
                  y,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": e("Days"),
                    className: "cm:w-20",
                    value: a.frequency_cap.days,
                    onChange: (n) => N("frequency_cap", { ...a.frequency_cap, days: n.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("days") })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Counts every campaign and automation. 0 turns it off.") }),
              /* @__PURE__ */ t(j, { message: S("frequency_cap.emails") ?? S("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(d, { children: [
          /* @__PURE__ */ c(D, { children: [
            /* @__PURE__ */ t(C, { children: e("Email recipients") }),
            /* @__PURE__ */ t(l, { children: v ? e("Optional: only customers who also match these rules get it.") : e("Customers who accept marketing (:count), narrowed by these rules.", { count: me(q) }) })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-3", children: [
            a.audience.rules.length > 1 && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              e("Match"),
              /* @__PURE__ */ c(B, { value: a.audience.match, onValueChange: (n) => X({ ...a.audience, match: n }), children: [
                /* @__PURE__ */ t(G, { className: "cm:w-28", "aria-label": e("Match"), children: /* @__PURE__ */ t(J, {}) }),
                /* @__PURE__ */ c(U, { children: [
                  /* @__PURE__ */ t(A, { value: "all", children: e("all rules") }),
                  /* @__PURE__ */ t(A, { value: "any", children: e("any rule") })
                ] })
              ] })
            ] }),
            a.audience.rules.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: v ? e("No extra rules: everyone the trigger finds.") : e("No rules: everyone who accepts marketing.") }),
            a.audience.rules.map((n, s) => {
              const w = m[n.rule];
              return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ c(B, { value: n.rule, onValueChange: (h) => qe(s, { rule: h }), children: [
                  /* @__PURE__ */ t(G, { "aria-label": e("Rule"), children: /* @__PURE__ */ t(J, { placeholder: e("Choose a rule") }) }),
                  /* @__PURE__ */ t(U, { children: wt(m).map(([h, T]) => /* @__PURE__ */ c(i.Fragment, { children: [
                    /* @__PURE__ */ t("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: h }),
                    T.map(([I, tt]) => /* @__PURE__ */ t(A, { value: I, children: tt.label }, I))
                  ] }, h)) })
                ] }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ t(_t, { def: w, value: n.value, currency: z, path: `audience.rules.${s}.value`, onChange: (h) => qe(s, { value: h }) }),
                  /* @__PURE__ */ t(j, { message: S(`audience.rules.${s}.value`) ?? S(`audience.rules.${s}.rule`) })
                ] }),
                /* @__PURE__ */ t(
                  dt,
                  {
                    name: w?.label ?? n.rule,
                    onClick: () => X({ ...a.audience, rules: a.audience.rules.filter((h, T) => T !== s) })
                  }
                )
              ] }, s);
            }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ t(
                u,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => X({ ...a.audience, rules: [...a.audience.rules, { rule: "no_order_for_days", value: Fe(m.no_order_for_days) }] }),
                  children: e("Add rule")
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-sm", "aria-live": "polite", children: v && a.audience.rules.length === 0 ? null : ue(a.audience, m) ? Me || O === null ? /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Counting…") }) : O.count === 1 ? e("1 customer matches these rules now.") : e(":count customers match these rules now.", { count: me(O.count) }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Fill in the rules to see who matches.") }) })
            ] }),
            O && O.sample.length > 0 && ue(a.audience, m) && !(v && a.audience.rules.length === 0) && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("For example: :names", { names: O.sample.map((n) => n.name || n.email).join(", ") }) })
          ] })
        ] }),
        /* @__PURE__ */ c(d, { children: [
          /* @__PURE__ */ c(D, { children: [
            /* @__PURE__ */ t(C, { children: e("Email") }),
            /* @__PURE__ */ t(l, { children: e("Each customer gets it in their language; empty parts use :language.", { language: p.find((n) => n.code === _)?.name ?? _ }) })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c(te, { value: R, onValueChange: Le, children: [
              p.length > 1 && /* @__PURE__ */ t(He, { children: p.map((n) => /* @__PURE__ */ c(Ie, { value: n.code, children: [
                n.name,
                n.code === _ ? " " + e("(main)") : ""
              ] }, n.code)) }),
              p.map((n) => /* @__PURE__ */ t(ze, { value: n.code, className: "cm:grid cm:gap-4 cm:pt-2", children: n.code === R && /* @__PURE__ */ c(oe, { children: [
                ee("subject", e("Subject"), e("Hi {first_name|there}, something new for you")),
                ee("preheader", e("Preview text"), e("Shown after the subject in the inbox"), e("Optional. Most inboxes show it next to the subject.")),
                /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ t(
                  ut,
                  {
                    fields: $,
                    values: { body: Re.body },
                    errors: Y,
                    pathPrefix: `content.${R}`,
                    onChange: (s) => re("body", String(s.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  ee("button_label", e("Button text"), e("Shop now"), e("Optional. Leave empty for no button.")),
                  ee("button_url", e("Button link"), "{store_url}", e("https://…, /a-page, or a smart tag like {cart_url}."))
                ] })
              ] }) }, n.code))
            ] }),
            ie.length > 0 && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: e(ie.length === 1 ? "Unknown smart tag: :tags. They will be sent as typed." : "Unknown smart tags: :tags. They will be sent as typed.", { tags: ie.map((n) => `{${n}}`).join(", ") }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { ref: $e, "data-editor-side": !0, className: `cm:grid cm:content-start cm:gap-6 cm:lg:self-start${Ee ? " cm:lg:sticky" : ""}`, style: Ee ? { top: Pe } : void 0, children: [
        /* @__PURE__ */ t(St, { tags: f, onPick: Qe }),
        /* @__PURE__ */ c(d, { children: [
          /* @__PURE__ */ c(D, { children: [
            /* @__PURE__ */ t(C, { children: e("Preview") }),
            /* @__PURE__ */ t(l, { children: k ? e("With the first matching customer (:name), in the language you are editing.", { name: k.to }) : e("With the first matching customer, in the language you are editing.") })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ t(u, { type: "button", variant: "outline", onClick: Ye, disabled: Se, children: Se ? e("Rendering…") : k ? e("Refresh preview") : e("Show preview") }),
            k && /* @__PURE__ */ c(oe, { children: [
              /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Subject:") }),
                " ",
                k.subject
              ] }),
              /* @__PURE__ */ t(
                u,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => ke(!0),
                  children: e("Open full size")
                }
              ),
              /* @__PURE__ */ t(Tt, { html: k.html })
            ] })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(he, { open: Ue, onOpenChange: M, children: /* @__PURE__ */ c(ge, { children: [
      /* @__PURE__ */ c(pe, { children: [
        /* @__PURE__ */ t(fe, { children: e('Send ":name"', { name: r.name }) }),
        /* @__PURE__ */ c(ve, { children: [
          O ? (O.count === 1 ? e("1 customer matches now.") : e(":count customers match now.", { count: me(O.count) })) + " " : "",
          e("The audience is counted again when sending starts; each customer gets it once.")
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ c(E, { htmlFor: "send_at", children: [
          e("Send at (optional)"),
          xe ? ` · ${xe}` : ""
        ] }),
        /* @__PURE__ */ t(W.DatePicker, { id: "send_at", withTime: !0, value: K, onChange: (n) => _e(n ?? "") }),
        /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Empty: now. Emails go out in the background, in batches.") }),
        /* @__PURE__ */ t(j, { message: S("at") })
      ] }),
      /* @__PURE__ */ c(Ve, { children: [
        /* @__PURE__ */ t(u, { variant: "outline", onClick: () => M(!1), children: e("Not yet") }),
        /* @__PURE__ */ t(u, { onClick: () => H.post(g(`commerce/marketing/${r.id}/send`), K ? { at: ht(K) } : {}, {
          preserveScroll: !0,
          onSuccess: () => M(!1)
        }), children: K ? e("Schedule") : e("Send now") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(he, { open: Be, onOpenChange: ke, children: /* @__PURE__ */ c(ge, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ c(pe, { children: [
        /* @__PURE__ */ c(fe, { children: [
          e("Email preview"),
          k ? `: ${k.subject}` : ""
        ] }),
        /* @__PURE__ */ t(ve, { children: k ? e("Rendered for :name.", { name: k.to }) : "" })
      ] }),
      k && /* @__PURE__ */ t("iframe", { title: e("Email preview (full size)"), srcDoc: k.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) }),
    Ge
  ] });
}
function _t({ def: r, value: p, currency: _, path: m, onChange: f }) {
  const { Input: b, Select: x, SelectContent: q, SelectItem: $, SelectTrigger: z, SelectValue: P } = W;
  if (!r || r.input === "none") return /* @__PURE__ */ t("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (r.input === "select")
    return /* @__PURE__ */ c(x, { value: String(p ?? ""), onValueChange: f, children: [
      /* @__PURE__ */ t(z, { "aria-label": r.label, children: /* @__PURE__ */ t(P, { placeholder: e("Choose") }) }),
      /* @__PURE__ */ t(q, { children: (r.options ?? []).map((o) => /* @__PURE__ */ t($, { value: o.value, children: o.label }, o.value)) })
    ] });
  if (r.input === "products" || r.input === "categories") {
    const o = { handle: m, type: "commerce_targets", config: { api: g("commerce/api/targets"), types: r.input === "products" ? ["product"] : ["term"] } }, D = (Array.isArray(p) ? p : []).map((C) => ({ ...C, type: r.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ t(gt, { field: o, value: D, id: m.replace(/\W+/g, "-"), onChange: (C) => f((C ?? []).map((l) => ({ id: l.id, label: l.label }))) });
  }
  const d = r.input === "days" || r.input === "number" || r.input === "money";
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    r.input === "money" && /* @__PURE__ */ t("span", { className: "cm:text-sm cm:text-muted-foreground", children: _ }),
    /* @__PURE__ */ t(
      b,
      {
        "aria-label": r.label,
        type: d ? "number" : "text",
        min: d ? 0 : void 0,
        value: String(p ?? ""),
        onChange: (o) => f(d && o.target.value !== "" ? Number(o.target.value) : o.target.value)
      }
    ),
    r.input === "days" && /* @__PURE__ */ t("span", { className: "cm:text-sm cm:text-muted-foreground", children: e("days") })
  ] });
}
function Tt({ html: r }) {
  const m = i.useRef(null), [f, b] = i.useState(0.45);
  return i.useEffect(() => {
    const x = m.current;
    if (!x) return;
    const q = () => b(Math.min(1, x.clientWidth / 640) || 0.45);
    q();
    const $ = typeof ResizeObserver > "u" ? null : new ResizeObserver(q);
    return $?.observe(x), () => $?.disconnect();
  }, []), /* @__PURE__ */ t("div", { ref: m, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * f }, children: /* @__PURE__ */ t("iframe", { title: e("Email preview"), srcDoc: r, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${f})`, transformOrigin: "0 0" } }) });
}
export {
  Rt as default
};
