import { R as i, t as e, j as n, c as ie, b as t, w as Ye, i as re, d as Ze, u as Xe, a as b, q as qe, P as et, F as Z, S as tt, e as ct, x as nt, y as rt, g as ae, T as at } from "./main-Dg9-k4o0.js";
import { I as j } from "./InputError-BVOClB7J.js";
import { g as st, a as se, u as it, s as lt, M as ot, b as mt, d as $e, i as dt } from "./MissedNotice-CG-1Iipr.js";
import { u as ut } from "./ConfirmDialog-CaGWMdTb.js";
function ht({ tags: r, onPick: p }) {
  const { Card: _, CardContent: d, CardHeader: f, CardTitle: x, CardDescription: y } = ie, [D, E] = i.useState(null), [I, P] = i.useState(""), u = i.useRef(null);
  i.useEffect(() => () => {
    u.current && clearTimeout(u.current);
  }, []);
  const m = {
    customer: e("Customer"),
    orders: e("Orders"),
    cart: e("Cart and wishlist"),
    store: e("Store and links"),
    voucher: e("Voucher"),
    other: e("Other")
  }, $ = `{first_name|${e("there")}}`, C = (l) => {
    p(l).then((o) => {
      o !== "failed" && (E({ tag: l, result: o }), P(o === "inserted" ? e(":tag inserted.", { tag: `{${l}}` }) : e("Copied :tag. Paste it into the text.", { tag: `{${l}}` })), u.current && clearTimeout(u.current), u.current = setTimeout(() => E(null), 1800));
    });
  };
  return /* @__PURE__ */ n(_, { "data-smart-tags": !0, children: [
    /* @__PURE__ */ n(f, { children: [
      /* @__PURE__ */ t(x, { children: e("Smart tags") }),
      /* @__PURE__ */ t(y, { children: e("Replaced for each customer. Click one to insert it at the cursor, or to copy it for the email text.") })
    ] }),
    /* @__PURE__ */ n(d, { className: "cm:grid cm:gap-4", children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-1", children: st(r).map(([l, o]) => /* @__PURE__ */ n("section", { "aria-labelledby": `smart-tags-${l}`, className: "cm:grid cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ t("h3", { id: `smart-tags-${l}`, className: "cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: m[l] ?? l }),
        /* @__PURE__ */ t("ul", { className: "cm:-mx-2 cm:grid", children: o.map(([v, O]) => {
          const H = D?.tag === v ? D.result : null;
          return /* @__PURE__ */ t("li", { children: /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "data-smart-tag": v,
              onMouseDown: (X) => X.preventDefault(),
              onClick: () => C(v),
              className: "cm:relative cm:grid cm:w-full cm:justify-items-start cm:gap-0.5 cm:rounded-md cm:px-2 cm:py-1 cm:text-left cm:transition-colors cm:hover:bg-muted cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-muted/60 cm:px-1.5 cm:py-px cm:font-mono cm:text-xs cm:leading-4 cm:text-foreground", children: `{${v}}` }),
                /* @__PURE__ */ t("span", { className: "cm:text-xs cm:leading-4 cm:text-muted-foreground", children: e(O) }),
                H && /* @__PURE__ */ n("span", { "aria-hidden": "true", className: "cm:absolute cm:top-1 cm:right-1 cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-card cm:px-1.5 cm:py-px cm:text-xs cm:leading-4 cm:font-medium cm:whitespace-nowrap cm:text-emerald-700 cm:shadow-sm cm:ring-1 cm:ring-emerald-600/20 cm:dark:text-emerald-400", children: [
                  /* @__PURE__ */ t(Ye, { className: "cm:size-3.5" }),
                  H === "inserted" ? e("Inserted") : e("Copied")
                ] })
              ]
            }
          ) }, v);
        }) })
      ] }, l)) }),
      /* @__PURE__ */ n("p", { className: "cm:rounded-md cm:bg-muted/60 cm:px-3 cm:py-2 cm:text-xs cm:leading-5 cm:text-muted-foreground", children: [
        e("Tip: add a fallback for empty values after a bar:"),
        " ",
        /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-background cm:px-1 cm:font-mono cm:text-foreground", children: $ })
      ] }),
      /* @__PURE__ */ t("p", { className: "cm:sr-only", "aria-live": "polite", children: I })
    ] })
  ] });
}
function gt(r, p) {
  const [_, d] = i.useState(!1);
  return i.useEffect(() => {
    const f = r.current;
    if (!f) return;
    const x = () => d(f.offsetHeight + p * 2 <= window.innerHeight);
    x();
    const y = typeof ResizeObserver > "u" ? null : new ResizeObserver(x);
    return y?.observe(f), window.addEventListener("resize", x), () => {
      y?.disconnect(), window.removeEventListener("resize", x);
    };
  }, [r, p]), _;
}
const De = 80, pt = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral", missed: "warning" };
function Nt({ campaign: r, locales: p, mainLocale: _, rules: d, tags: f, triggers: x, templates: y, reachable: D, bodyFields: E, currency: I, timezones: P = [] }) {
  const {
    Card: u,
    CardContent: m,
    CardHeader: $,
    CardTitle: C,
    CardDescription: l,
    Button: o,
    Input: v,
    Label: O,
    Switch: H,
    Tabs: X,
    TabsList: Ee,
    TabsTrigger: Oe,
    TabsContent: Re,
    Select: M,
    SelectContent: W,
    SelectItem: L,
    SelectTrigger: B,
    SelectValue: U,
    Dialog: le,
    DialogContent: oe,
    DialogHeader: me,
    DialogTitle: de,
    DialogDescription: ue,
    DialogFooter: je
  } = ie, { router: F } = re, h = r.type === "automation", Pe = h ? "commerce/marketing/automations" : "commerce/marketing/campaigns", { timezone_label: he } = Ze();
  Xe([
    { label: e("Shop"), href: b("commerce") },
    { label: e("Marketing"), href: b("commerce/marketing") },
    { label: h ? e("Automations") : e("Campaigns"), href: b(Pe) },
    { label: r.id ? r.name : e("New") }
  ]);
  const ee = re.useForm({
    name: r.name,
    trigger: r.trigger ?? "",
    delay: r.delay ?? "",
    voucher_code: r.voucher_code,
    audience: r.audience,
    content: r.content,
    quiet_hours: r.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: P[0] ?? e("UTC") },
    frequency_cap: r.frequency_cap ?? { emails: 3, days: 7 }
  }), { data: a, setData: w, errors: G, processing: ge, isDirty: V } = ee, [R, Fe] = i.useState(_), [T, pe] = i.useState(null), [ze, fe] = i.useState(!1), [k, Ie] = i.useState(null), [ve, be] = i.useState(!1), [He, xe] = i.useState(!1), [Le, A] = i.useState(!1), [J, ye] = i.useState(""), [te, Ve] = ut(), we = i.useRef(null), Q = x.find((c) => c.key === a.trigger), Ne = r.id !== null && !V, Ae = JSON.stringify(a.audience);
  i.useEffect(() => {
    if (!se(a.audience, d)) return;
    fe(!0);
    const c = setTimeout(() => {
      qe(b("commerce/marketing/audience"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: a.audience })
      }).then(pe).catch(() => pe(null)).finally(() => fe(!1));
    }, 400);
    return () => clearTimeout(c);
  }, [Ae]);
  const K = (c) => w("audience", c), Se = (c, s) => K({
    ...a.audience,
    rules: a.audience.rules.map((S, g) => g === c ? s.rule !== void 0 ? { rule: s.rule, value: $e(d[s.rule]) } : { ...S, ...s } : S)
  }), ce = (c, s) => w("content", { ...a.content, [R]: { ...a.content[R], [c]: s } }), Me = (c) => {
    const s = we.current;
    if (s && document.body.contains(s.el)) {
      const { text: g, cursor: q } = dt(s.el.value, c, s.el.selectionStart, s.el.selectionEnd);
      return ce(s.part, g), requestAnimationFrame(() => {
        s.el.focus(), s.el.setSelectionRange(q, q);
      }), Promise.resolve("inserted");
    }
    const S = () => (ae.error(e("Type :tag into the text.", { tag: `{${c}}` })), "failed");
    return navigator.clipboard ? navigator.clipboard.writeText(`{${c}}`).then(() => "copied", S) : Promise.resolve(S());
  }, Ce = i.useRef(null), ke = gt(Ce, De), We = () => {
    const c = { preserveScroll: !0, onError: () => ae.error(e("Check the highlighted fields.")) };
    r.id ? ee.put(b(`commerce/marketing/${r.id}`), c) : ee.post(b(h ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), c);
  }, _e = () => ({ content: a.content, audience: a.audience, voucher_code: a.voucher_code, locale: R, trigger: h ? a.trigger : void 0 }), Be = () => {
    be(!0), qe(b("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(_e())
    }).then(Ie).catch(() => ae.error(e("The preview couldn't be made."))).finally(() => be(!1));
  }, Ue = () => F.post(b("commerce/marketing/test"), _e(), { preserveScroll: !0 }), Ge = async (c) => {
    const s = y.find((S) => S.key === c);
    s && (V && !await te({ title: e("Replace the audience and texts with this template?"), description: e("What you wrote here is replaced."), confirmLabel: e("Replace") }) || w({ ...a, audience: s.audience, content: { ...a.content, ...s.content }, name: a.name || s.label }));
  }, Je = async (c) => {
    const s = x.find((g) => g.key === c);
    if (!s) return;
    const S = V && !await te({ title: e('Start from the ":name" texts?', { name: s.label }), description: e("Your texts are replaced with its texts."), confirmLabel: e("Use its texts"), cancelLabel: e("Keep my texts") });
    w({ ...a, trigger: c, delay: s.delay.default, content: S ? a.content : { ...a.content, ...s.content } });
  }, Te = a.content[R] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, Qe = Object.values(a.content).map((c) => `${c.subject} ${c.preheader} ${c.body} ${c.button_label} ${c.button_url}`).join(" "), ne = it(Qe, Object.keys(f)), N = (c) => G[c], Y = (c, s, S, g) => {
    const q = `content.${R}.${c}`;
    return /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ t(O, { htmlFor: q, children: s }),
      /* @__PURE__ */ t(
        v,
        {
          id: q,
          value: Te[c],
          placeholder: S,
          "aria-invalid": N(q) ? !0 : void 0,
          onFocus: (z) => {
            we.current = { part: c, el: z.target };
          },
          onChange: (z) => ce(c, z.target.value)
        }
      ),
      g && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: g }),
      /* @__PURE__ */ t(j, { message: N(q) })
    ] });
  };
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(
      et,
      {
        title: r.id ? r.name : h ? e("New automation") : e("New campaign"),
        description: h ? e("Sent by itself to each customer the trigger finds, while it is on.") : e("Sent once, to the customers who match the audience and accept marketing."),
        actions: /* @__PURE__ */ n(Z, { children: [
          r.id && /* @__PURE__ */ t(tt, { tone: pt[r.status] ?? "neutral", children: lt(r.status) }),
          r.id && h && /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ t(
              H,
              {
                checked: r.status === "active",
                disabled: V,
                "aria-label": e("Automation on"),
                onCheckedChange: (c) => F.post(b(`commerce/marketing/${r.id}/status`), { active: c }, { preserveScroll: !0 })
              }
            ),
            r.status === "active" ? e("Switched on") : e("Switched off")
          ] }),
          r.id && r.sent_count > 0 && /* @__PURE__ */ t(o, { variant: "outline", asChild: !0, children: /* @__PURE__ */ t(re.Link, { href: b(`commerce/marketing/${r.id}`), children: e("Results") }) }),
          /* @__PURE__ */ t(o, { variant: "outline", onClick: Ue, children: e("Send me a test") }),
          /* @__PURE__ */ t(o, { onClick: We, disabled: ge, children: ge ? e("Saving…") : e("Save") }),
          !h && /* @__PURE__ */ t(o, { variant: "default", disabled: !Ne, title: Ne ? void 0 : e("Save first"), onClick: () => A(!0), children: e("Send…") })
        ] })
      }
    ),
    r.status === "scheduled" && r.scheduled_at && /* @__PURE__ */ n("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ t("span", { children: e("Scheduled for :date. Changes you save go out with it.", { date: ct(r.scheduled_at) }) }),
      /* @__PURE__ */ t(o, { size: "sm", variant: "outline", onClick: () => F.post(b(`commerce/marketing/${r.id}/unschedule`), {}, { preserveScroll: !0 }), children: e("Back to draft") })
    ] }),
    r.status === "missed" && /* @__PURE__ */ t(
      ot,
      {
        id: r.id,
        name: r.name,
        due: r.scheduled_at,
        graceMinutes: r.grace_minutes ?? null,
        disabled: V,
        onReschedule: () => {
          ye(""), A(!0);
        }
      }
    ),
    G.campaign && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: G.campaign }),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        y.length > 0 && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ n($, { children: [
            /* @__PURE__ */ t(C, { children: e("Start from") }),
            /* @__PURE__ */ t(l, { children: e("A template fills in the audience and the texts. You can change everything.") })
          ] }),
          /* @__PURE__ */ t(m, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: y.map((c) => /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onClick: () => Ge(c.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ t("span", { className: "cm:block cm:text-sm cm:font-medium", children: c.label }),
                /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: c.description })
              ]
            },
            c.key
          )) })
        ] }),
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ t($, { children: /* @__PURE__ */ t(C, { children: e("Details") }) }),
          /* @__PURE__ */ n(m, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(O, { htmlFor: "name", children: e("Name") }),
              /* @__PURE__ */ t(
                v,
                {
                  id: "name",
                  value: a.name,
                  placeholder: h ? e("Abandoned cart reminder") : e("May newsletter"),
                  onChange: (c) => w("name", c.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Only staff see it.") }),
              /* @__PURE__ */ t(j, { message: N("name") })
            ] }),
            h && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(O, { htmlFor: "trigger", children: e("When") }),
                /* @__PURE__ */ n(M, { value: a.trigger, onValueChange: Je, children: [
                  /* @__PURE__ */ t(B, { id: "trigger", children: /* @__PURE__ */ t(U, { placeholder: e("Choose a trigger") }) }),
                  /* @__PURE__ */ t(W, { children: x.map((c) => /* @__PURE__ */ t(L, { value: c.key, children: c.label }, c.key)) })
                ] }),
                Q && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: Q.description }),
                /* @__PURE__ */ t(j, { message: N("trigger") })
              ] }),
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(O, { htmlFor: "delay", children: Q?.delay.label ?? e("Delay") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: Q?.delay.unit === "percent" ? 90 : void 0,
                    value: a.delay,
                    className: "cm:max-w-32",
                    onChange: (c) => w("delay", c.target.value)
                  }
                ),
                /* @__PURE__ */ t(j, { message: N("delay") })
              ] })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(O, { htmlFor: "voucher_code", children: e("Voucher code (optional)") }),
              /* @__PURE__ */ t(
                v,
                {
                  id: "voucher_code",
                  value: a.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (c) => w("voucher_code", c.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Shown where the text has :tag. Create the voucher in Shop → Vouchers.", { tag: "{voucher_code}" }) })
            ] })
          ] })
        ] }),
        h && /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ n($, { children: [
            /* @__PURE__ */ t(C, { children: e("Sending rules") }),
            /* @__PURE__ */ t(l, { children: e("Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended).") })
          ] }),
          /* @__PURE__ */ n(m, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(
                  H,
                  {
                    checked: a.quiet_hours.enabled,
                    "aria-label": e("Quiet hours"),
                    onCheckedChange: (c) => w("quiet_hours", { ...a.quiet_hours, enabled: c })
                  }
                ),
                e("Don't send at night")
              ] }),
              a.quiet_hours.enabled && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("No emails from") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    type: "time",
                    "aria-label": e("Quiet from"),
                    className: "cm:w-36",
                    value: a.quiet_hours.start,
                    onChange: (c) => w("quiet_hours", { ...a.quiet_hours, start: c.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("to") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    type: "time",
                    "aria-label": e("Quiet until"),
                    className: "cm:w-36",
                    value: a.quiet_hours.end,
                    onChange: (c) => w("quiet_hours", { ...a.quiet_hours, end: c.target.value })
                  }
                ),
                /* @__PURE__ */ n(M, { value: a.quiet_hours.timezone, onValueChange: (c) => w("quiet_hours", { ...a.quiet_hours, timezone: c }), children: [
                  /* @__PURE__ */ t(B, { className: "cm:w-48", "aria-label": e("Timezone"), children: /* @__PURE__ */ t(U, {}) }),
                  /* @__PURE__ */ t(W, { children: Array.from(/* @__PURE__ */ new Set([a.quiet_hours.timezone, ...P])).map((c) => /* @__PURE__ */ t(L, { value: c, children: c.replace("_", " ") }, c)) })
                ] })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Emails due at night wait until the morning.") }),
              /* @__PURE__ */ t(j, { message: N("quiet_hours.start") ?? N("quiet_hours.end") ?? N("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ t(O, { children: e("Frequency cap") }),
              /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("Skip customers who got") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": e("Emails"),
                    className: "cm:w-20",
                    value: a.frequency_cap.emails,
                    onChange: (c) => w("frequency_cap", { ...a.frequency_cap, emails: c.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("marketing emails in the last") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": e("Days"),
                    className: "cm:w-20",
                    value: a.frequency_cap.days,
                    onChange: (c) => w("frequency_cap", { ...a.frequency_cap, days: c.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("days") })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Counts every campaign and automation. 0 turns it off.") }),
              /* @__PURE__ */ t(j, { message: N("frequency_cap.emails") ?? N("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ n($, { children: [
            /* @__PURE__ */ t(C, { children: e("Audience") }),
            /* @__PURE__ */ t(l, { children: h ? e("Optional: only customers who also match these rules get it.") : e("Customers who accept marketing (:count), narrowed by these rules.", { count: D.toLocaleString() }) })
          ] }),
          /* @__PURE__ */ n(m, { className: "cm:grid cm:gap-3", children: [
            a.audience.rules.length > 1 && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              e("Match"),
              /* @__PURE__ */ n(M, { value: a.audience.match, onValueChange: (c) => K({ ...a.audience, match: c }), children: [
                /* @__PURE__ */ t(B, { className: "cm:w-28", "aria-label": e("Match"), children: /* @__PURE__ */ t(U, {}) }),
                /* @__PURE__ */ n(W, { children: [
                  /* @__PURE__ */ t(L, { value: "all", children: e("all rules") }),
                  /* @__PURE__ */ t(L, { value: "any", children: e("any rule") })
                ] })
              ] })
            ] }),
            a.audience.rules.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: h ? e("No extra rules: everyone the trigger finds.") : e("No rules: everyone who accepts marketing.") }),
            a.audience.rules.map((c, s) => {
              const S = d[c.rule];
              return /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ n(M, { value: c.rule, onValueChange: (g) => Se(s, { rule: g }), children: [
                  /* @__PURE__ */ t(B, { "aria-label": e("Rule"), children: /* @__PURE__ */ t(U, { placeholder: e("Choose a rule") }) }),
                  /* @__PURE__ */ t(W, { children: mt(d).map(([g, q]) => /* @__PURE__ */ n(i.Fragment, { children: [
                    /* @__PURE__ */ t("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: g }),
                    q.map(([z, Ke]) => /* @__PURE__ */ t(L, { value: z, children: Ke.label }, z))
                  ] }, g)) })
                ] }),
                /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ t(ft, { def: S, value: c.value, currency: I, path: `audience.rules.${s}.value`, onChange: (g) => Se(s, { value: g }) }),
                  /* @__PURE__ */ t(j, { message: N(`audience.rules.${s}.value`) ?? N(`audience.rules.${s}.rule`) })
                ] }),
                /* @__PURE__ */ t(
                  o,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "sm",
                    "aria-label": e("Remove rule"),
                    onClick: () => K({ ...a.audience, rules: a.audience.rules.filter((g, q) => q !== s) }),
                    children: e("Remove")
                  }
                )
              ] }, s);
            }),
            /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ t(
                o,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => K({ ...a.audience, rules: [...a.audience.rules, { rule: "no_order_for_days", value: $e(d.no_order_for_days) }] }),
                  children: e("Add rule")
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-sm", "aria-live": "polite", children: h && a.audience.rules.length === 0 ? null : se(a.audience, d) ? ze || T === null ? /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Counting…") }) : /* @__PURE__ */ n(Z, { children: [
                /* @__PURE__ */ t("strong", { children: T.count.toLocaleString() }),
                " ",
                h ? T.count === 1 ? e("customer matches these rules now") : e("customers match these rules now") : T.count === 1 ? e("customer matches") : e("customers match")
              ] }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Fill in the rules to see who matches.") }) })
            ] }),
            T && T.sample.length > 0 && se(a.audience, d) && !(h && a.audience.rules.length === 0) && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("For example: :names", { names: T.sample.map((c) => c.name || c.email).join(", ") }) })
          ] })
        ] }),
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ n($, { children: [
            /* @__PURE__ */ t(C, { children: e("Email") }),
            /* @__PURE__ */ t(l, { children: e("Each customer gets it in their language; empty parts use :language.", { language: p.find((c) => c.code === _)?.name ?? _ }) })
          ] }),
          /* @__PURE__ */ n(m, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ n(X, { value: R, onValueChange: Fe, children: [
              p.length > 1 && /* @__PURE__ */ t(Ee, { children: p.map((c) => /* @__PURE__ */ n(Oe, { value: c.code, children: [
                c.name,
                c.code === _ ? " " + e("(main)") : ""
              ] }, c.code)) }),
              p.map((c) => /* @__PURE__ */ t(Re, { value: c.code, className: "cm:grid cm:gap-4 cm:pt-2", children: c.code === R && /* @__PURE__ */ n(Z, { children: [
                Y("subject", e("Subject"), e("Hi {first_name|there}, something new for you")),
                Y("preheader", e("Preview text"), e("Shown after the subject in the inbox"), e("Optional. Most inboxes show it next to the subject.")),
                /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ t(
                  nt,
                  {
                    fields: E,
                    values: { body: Te.body },
                    errors: G,
                    pathPrefix: `content.${R}`,
                    onChange: (s) => ce("body", String(s.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  Y("button_label", e("Button text"), e("Shop now"), e("Optional. Leave empty for no button.")),
                  Y("button_url", e("Button link"), "{store_url}", e("https://…, /a-page, or a smart tag like {cart_url}."))
                ] })
              ] }) }, c.code))
            ] }),
            ne.length > 0 && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: e(ne.length === 1 ? "Unknown smart tag: :tags. They will be sent as typed." : "Unknown smart tags: :tags. They will be sent as typed.", { tags: ne.map((c) => `{${c}}`).join(", ") }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { ref: Ce, "data-editor-side": !0, className: `cm:grid cm:content-start cm:gap-6 cm:lg:self-start${ke ? " cm:lg:sticky" : ""}`, style: ke ? { top: De } : void 0, children: [
        /* @__PURE__ */ t(ht, { tags: f, onPick: Me }),
        /* @__PURE__ */ n(u, { children: [
          /* @__PURE__ */ n($, { children: [
            /* @__PURE__ */ t(C, { children: e("Preview") }),
            /* @__PURE__ */ t(l, { children: k ? e("With the first matching customer (:name), in the language you are editing.", { name: k.to }) : e("With the first matching customer, in the language you are editing.") })
          ] }),
          /* @__PURE__ */ n(m, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ t(o, { type: "button", variant: "outline", onClick: Be, disabled: ve, children: ve ? e("Rendering…") : k ? e("Refresh preview") : e("Show preview") }),
            k && /* @__PURE__ */ n(Z, { children: [
              /* @__PURE__ */ n("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Subject:") }),
                " ",
                k.subject
              ] }),
              /* @__PURE__ */ t(
                o,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => xe(!0),
                  children: e("Open full size")
                }
              ),
              /* @__PURE__ */ t(vt, { html: k.html })
            ] })
          ] })
        ] }),
        r.id && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ t(o, { type: "button", variant: "ghost", size: "sm", onClick: () => F.post(b(`commerce/marketing/${r.id}/duplicate`)), children: e("Duplicate") }),
          /* @__PURE__ */ t(
            o,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: async () => {
                await te({ title: e('Delete ":name"?', { name: r.name }), description: e("Its results go too. This can't be undone."), confirmLabel: e("Delete"), destructive: !0 }) && F.delete(b(`commerce/marketing/${r.id}`));
              },
              children: e("Delete")
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(le, { open: Le, onOpenChange: A, children: /* @__PURE__ */ n(oe, { children: [
      /* @__PURE__ */ n(me, { children: [
        /* @__PURE__ */ t(de, { children: e('Send ":name"', { name: r.name }) }),
        /* @__PURE__ */ n(ue, { children: [
          T ? (T.count === 1 ? e(":count customer matches now.", { count: T.count.toLocaleString() }) : e(":count customers match now.", { count: T.count.toLocaleString() })) + " " : "",
          e("The audience is counted again when sending starts; each customer gets it once.")
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ n(O, { htmlFor: "send_at", children: [
          e("Send at (optional)"),
          he ? ` · ${he}` : ""
        ] }),
        /* @__PURE__ */ t(v, { id: "send_at", type: "datetime-local", value: J, onChange: (c) => ye(c.target.value) }),
        /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Empty: now. Emails go out in the background, in batches.") }),
        /* @__PURE__ */ t(j, { message: N("at") })
      ] }),
      /* @__PURE__ */ n(je, { children: [
        /* @__PURE__ */ t(o, { variant: "outline", onClick: () => A(!1), children: e("Not yet") }),
        /* @__PURE__ */ t(o, { onClick: () => F.post(b(`commerce/marketing/${r.id}/send`), J ? { at: rt(J) } : {}, {
          preserveScroll: !0,
          onSuccess: () => A(!1)
        }), children: J ? e("Schedule") : e("Send now") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(le, { open: He, onOpenChange: xe, children: /* @__PURE__ */ n(oe, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ n(me, { children: [
        /* @__PURE__ */ n(de, { children: [
          e("Email preview"),
          k ? `: ${k.subject}` : ""
        ] }),
        /* @__PURE__ */ t(ue, { children: k ? e("Rendered for :name.", { name: k.to }) : "" })
      ] }),
      k && /* @__PURE__ */ t("iframe", { title: e("Email preview (full size)"), srcDoc: k.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) }),
    Ve
  ] });
}
function ft({ def: r, value: p, currency: _, path: d, onChange: f }) {
  const { Input: x, Select: y, SelectContent: D, SelectItem: E, SelectTrigger: I, SelectValue: P } = ie;
  if (!r || r.input === "none") return /* @__PURE__ */ t("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (r.input === "select")
    return /* @__PURE__ */ n(y, { value: String(p ?? ""), onValueChange: f, children: [
      /* @__PURE__ */ t(I, { "aria-label": r.label, children: /* @__PURE__ */ t(P, { placeholder: e("Choose") }) }),
      /* @__PURE__ */ t(D, { children: (r.options ?? []).map((m) => /* @__PURE__ */ t(E, { value: m.value, children: m.label }, m.value)) })
    ] });
  if (r.input === "products" || r.input === "categories") {
    const m = { handle: d, type: "commerce_targets", config: { api: b("commerce/api/targets"), types: r.input === "products" ? ["product"] : ["term"] } }, $ = (Array.isArray(p) ? p : []).map((C) => ({ ...C, type: r.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ t(at, { field: m, value: $, id: d.replace(/\W+/g, "-"), onChange: (C) => f((C ?? []).map((l) => ({ id: l.id, label: l.label }))) });
  }
  const u = r.input === "days" || r.input === "number" || r.input === "money";
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    r.input === "money" && /* @__PURE__ */ t("span", { className: "cm:text-sm cm:text-muted-foreground", children: _ }),
    /* @__PURE__ */ t(
      x,
      {
        "aria-label": r.label,
        type: u ? "number" : "text",
        min: u ? 0 : void 0,
        value: String(p ?? ""),
        onChange: (m) => f(u && m.target.value !== "" ? Number(m.target.value) : m.target.value)
      }
    ),
    r.input === "days" && /* @__PURE__ */ t("span", { className: "cm:text-sm cm:text-muted-foreground", children: e("days") })
  ] });
}
function vt({ html: r }) {
  const d = i.useRef(null), [f, x] = i.useState(0.45);
  return i.useEffect(() => {
    const y = d.current;
    if (!y) return;
    const D = () => x(Math.min(1, y.clientWidth / 640) || 0.45);
    D();
    const E = typeof ResizeObserver > "u" ? null : new ResizeObserver(D);
    return E?.observe(y), () => E?.disconnect();
  }, []), /* @__PURE__ */ t("div", { ref: d, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * f }, children: /* @__PURE__ */ t("iframe", { title: e("Email preview"), srcDoc: r, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${f})`, transformOrigin: "0 0" } }) });
}
export {
  Nt as default
};
