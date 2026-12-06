import { i as ne, d as Be, u as Ge, a as m, t, R as u, l as we, j as a, b as e, P as Je, F as K, S as Ue, c as Se, p as Qe, n as Ke, o as Y, T as Ye } from "./main-CdOvQdCk.js";
import { I as D } from "./InputError-DQPv8Hec.js";
import { a as ae, u as Xe, s as Ze, g as et, d as Ne, i as tt } from "./marketing-YE-fSu4F.js";
const nt = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral" };
function st({ campaign: c, locales: w, mainLocale: j, rules: h, tags: N, triggers: $, templates: S, reachable: E, bodyFields: R, currency: X, timezones: A = [] }) {
  const {
    Card: b,
    CardContent: i,
    CardHeader: C,
    CardTitle: x,
    CardDescription: k,
    Button: g,
    Input: _,
    Label: O,
    Switch: ce,
    Tabs: Ce,
    TabsList: ke,
    TabsTrigger: _e,
    TabsContent: Te,
    Select: z,
    SelectContent: H,
    SelectItem: I,
    SelectTrigger: V,
    SelectValue: L,
    Dialog: re,
    DialogContent: le,
    DialogHeader: ie,
    DialogTitle: se,
    DialogDescription: oe,
    DialogFooter: qe
  } = Se, { router: F } = ne, o = c.type === "automation", De = o ? "commerce/marketing/automations" : "commerce/marketing/campaigns";
  Be(), Ge([
    { label: t("Shop"), href: m("commerce") },
    { label: t("Marketing"), href: m("commerce/marketing") },
    { label: o ? t("Automations") : "Campaigns", href: m(De) },
    { label: c.id ? c.name : t("New") }
  ]);
  const Z = ne.useForm({
    name: c.name,
    trigger: c.trigger ?? "",
    delay: c.delay ?? "",
    voucher_code: c.voucher_code,
    audience: c.audience,
    content: c.content,
    quiet_hours: c.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: A[0] ?? t("UTC") },
    frequency_cap: c.frequency_cap ?? { emails: 3, days: 7 }
  }), { data: r, setData: p, errors: W, processing: me, isDirty: M } = Z, [T, je] = u.useState(j), [y, de] = u.useState(null), [$e, ue] = u.useState(!1), [v, Oe] = u.useState(null), [he, ge] = u.useState(!1), [Ee, pe] = u.useState(!1), [Re, B] = u.useState(!1), [G, Fe] = u.useState(""), fe = u.useRef(null), J = $.find((n) => n.key === r.trigger), ve = c.id !== null && !M, Pe = JSON.stringify(r.audience);
  u.useEffect(() => {
    if (!ae(r.audience, h)) return;
    ue(!0);
    const n = setTimeout(() => {
      we(m("commerce/marketing/audience"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: r.audience })
      }).then(de).catch(() => de(null)).finally(() => ue(!1));
    }, 400);
    return () => clearTimeout(n);
  }, [Pe]);
  const U = (n) => p("audience", n), be = (n, l) => U({
    ...r.audience,
    rules: r.audience.rules.map((d, s) => s === n ? l.rule !== void 0 ? { rule: l.rule, value: Ne(h[l.rule]) } : { ...d, ...l } : d)
  }), ee = (n, l) => p("content", { ...r.content, [T]: { ...r.content[T], [n]: l } }), Ie = (n) => {
    const l = fe.current;
    if (l && document.body.contains(l.el)) {
      const { text: d, cursor: s } = tt(l.el.value, n, l.el.selectionStart, l.el.selectionEnd);
      ee(l.part, d), requestAnimationFrame(() => {
        l.el.focus(), l.el.setSelectionRange(s, s);
      });
      return;
    }
    navigator.clipboard?.writeText(`{${n}}`).then(() => Y.success(t("Copied :tag. Paste it into the text.", { tag: `{${n}}` })), () => Y.error(t("Type :tag into the text.", { tag: `{${n}}` })));
  }, Ae = () => {
    const n = { preserveScroll: !0, onError: () => Y.error(t("Check the highlighted fields.")) };
    c.id ? Z.put(m(`commerce/marketing/${c.id}`), n) : Z.post(m(o ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), n);
  }, xe = () => ({ content: r.content, audience: r.audience, voucher_code: r.voucher_code, locale: T, trigger: o ? r.trigger : void 0 }), ze = () => {
    ge(!0), we(m("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(xe())
    }).then(Oe).catch(() => Y.error(t("The preview couldn't be made."))).finally(() => ge(!1));
  }, He = () => F.post(m("commerce/marketing/test"), xe(), { preserveScroll: !0 }), Ve = (n) => {
    const l = S.find((d) => d.key === n);
    l && (M && !window.confirm(t("Replace the audience and texts with this template?")) || p({ ...r, audience: l.audience, content: { ...r.content, ...l.content }, name: r.name || l.label }));
  }, Le = (n) => {
    const l = $.find((s) => s.key === n);
    if (!l) return;
    const d = M && !window.confirm(t('Start from the ":name" texts?', { name: l.label }));
    p({ ...r, trigger: n, delay: l.delay.default, content: d ? r.content : { ...r.content, ...l.content } });
  }, ye = r.content[T] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, We = Object.values(r.content).map((n) => `${n.subject} ${n.preheader} ${n.body} ${n.button_label} ${n.button_url}`).join(" "), te = Xe(We, Object.keys(N)), f = (n) => W[n], Q = (n, l, d, s) => {
    const q = `content.${T}.${n}`;
    return /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ e(O, { htmlFor: q, children: l }),
      /* @__PURE__ */ e(
        _,
        {
          id: q,
          value: ye[n],
          placeholder: d,
          "aria-invalid": f(q) ? !0 : void 0,
          onFocus: (P) => {
            fe.current = { part: n, el: P.target };
          },
          onChange: (P) => ee(n, P.target.value)
        }
      ),
      s && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: s }),
      /* @__PURE__ */ e(D, { message: f(q) })
    ] });
  };
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ e(
      Je,
      {
        title: c.id ? c.name : o ? t("New automation") : t("New campaign"),
        description: o ? t("Sent by itself to each customer the trigger finds, while it is on.") : t("Sent once, to the customers who match the audience and accept marketing."),
        actions: /* @__PURE__ */ a(K, { children: [
          c.id && /* @__PURE__ */ e(Ue, { tone: nt[c.status] ?? "neutral", children: Ze(c.status) }),
          c.id && o && /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e(
              ce,
              {
                checked: c.status === "active",
                disabled: M,
                "aria-label": t("Automation on"),
                onCheckedChange: (n) => F.post(m(`commerce/marketing/${c.id}/status`), { active: n }, { preserveScroll: !0 })
              }
            ),
            c.status === "active" ? t("Switched on") : t("Switched off")
          ] }),
          c.id && c.sent_count > 0 && /* @__PURE__ */ e(g, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(ne.Link, { href: m(`commerce/marketing/${c.id}`), children: t("Results") }) }),
          /* @__PURE__ */ e(g, { variant: "outline", onClick: He, children: t("Send me a test") }),
          /* @__PURE__ */ e(g, { onClick: Ae, disabled: me, children: me ? t("Saving…") : t("Save") }),
          !o && /* @__PURE__ */ e(g, { variant: "default", disabled: !ve, title: ve ? void 0 : t("Save first"), onClick: () => B(!0), children: t("Send…") })
        ] })
      }
    ),
    c.status === "scheduled" && c.scheduled_at && /* @__PURE__ */ a("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ e("span", { children: t("Scheduled for :date. Changes you save go out with it.", { date: new Date(c.scheduled_at).toLocaleString(Qe(), { dateStyle: "medium", timeStyle: "short" }) }) }),
      /* @__PURE__ */ e(g, { size: "sm", variant: "outline", onClick: () => F.post(m(`commerce/marketing/${c.id}/unschedule`), {}, { preserveScroll: !0 }), children: t("Back to draft") })
    ] }),
    W.campaign && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: W.campaign }),
    /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ a("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        S.length > 0 && /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ a(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Start from") }),
            /* @__PURE__ */ e(k, { children: t("A template fills in the audience and the texts. You can change everything.") })
          ] }),
          /* @__PURE__ */ e(i, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: S.map((n) => /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              onClick: () => Ve(n.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-sm cm:font-medium", children: n.label }),
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: n.description })
              ]
            },
            n.key
          )) })
        ] }),
        /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(x, { children: t("Details") }) }),
          /* @__PURE__ */ a(i, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(O, { htmlFor: "name", children: t("Name") }),
              /* @__PURE__ */ e(
                _,
                {
                  id: "name",
                  value: r.name,
                  placeholder: o ? t("Abandoned cart reminder") : t("May newsletter"),
                  onChange: (n) => p("name", n.target.value)
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Only staff see it.") }),
              /* @__PURE__ */ e(D, { message: f("name") })
            ] }),
            o && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(O, { htmlFor: "trigger", children: t("When") }),
                /* @__PURE__ */ a(z, { value: r.trigger, onValueChange: Le, children: [
                  /* @__PURE__ */ e(V, { id: "trigger", children: /* @__PURE__ */ e(L, { placeholder: t("Choose a trigger") }) }),
                  /* @__PURE__ */ e(H, { children: $.map((n) => /* @__PURE__ */ e(I, { value: n.key, children: n.label }, n.key)) })
                ] }),
                J && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: J.description }),
                /* @__PURE__ */ e(D, { message: f("trigger") })
              ] }),
              /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(O, { htmlFor: "delay", children: J?.delay.label ?? t("Delay") }),
                /* @__PURE__ */ e(
                  _,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: J?.delay.unit === "percent" ? 90 : void 0,
                    value: r.delay,
                    className: "cm:max-w-32",
                    onChange: (n) => p("delay", n.target.value)
                  }
                ),
                /* @__PURE__ */ e(D, { message: f("delay") })
              ] })
            ] }),
            /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(O, { htmlFor: "voucher_code", children: t("Voucher code (optional)") }),
              /* @__PURE__ */ e(
                _,
                {
                  id: "voucher_code",
                  value: r.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (n) => p("voucher_code", n.target.value)
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Shown where the text has :tag. Create the voucher in Shop → Vouchers.", { tag: "{voucher_code}" }) })
            ] })
          ] })
        ] }),
        o && /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ a(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Sending rules") }),
            /* @__PURE__ */ e(k, { children: t("Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended).") })
          ] }),
          /* @__PURE__ */ a(i, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ a("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(
                  ce,
                  {
                    checked: r.quiet_hours.enabled,
                    "aria-label": t("Quiet hours"),
                    onCheckedChange: (n) => p("quiet_hours", { ...r.quiet_hours, enabled: n })
                  }
                ),
                t("Don't send at night")
              ] }),
              r.quiet_hours.enabled && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: t("No emails from") }),
                /* @__PURE__ */ e(
                  _,
                  {
                    type: "time",
                    "aria-label": t("Quiet from"),
                    className: "cm:w-36",
                    value: r.quiet_hours.start,
                    onChange: (n) => p("quiet_hours", { ...r.quiet_hours, start: n.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: t("to") }),
                /* @__PURE__ */ e(
                  _,
                  {
                    type: "time",
                    "aria-label": t("Quiet until"),
                    className: "cm:w-36",
                    value: r.quiet_hours.end,
                    onChange: (n) => p("quiet_hours", { ...r.quiet_hours, end: n.target.value })
                  }
                ),
                /* @__PURE__ */ a(z, { value: r.quiet_hours.timezone, onValueChange: (n) => p("quiet_hours", { ...r.quiet_hours, timezone: n }), children: [
                  /* @__PURE__ */ e(V, { className: "cm:w-48", "aria-label": t("Timezone"), children: /* @__PURE__ */ e(L, {}) }),
                  /* @__PURE__ */ e(H, { children: Array.from(/* @__PURE__ */ new Set([r.quiet_hours.timezone, ...A])).map((n) => /* @__PURE__ */ e(I, { value: n, children: n.replace("_", " ") }, n)) })
                ] })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Emails due at night wait until the morning.") }),
              /* @__PURE__ */ e(D, { message: f("quiet_hours.start") ?? f("quiet_hours.end") ?? f("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ e(O, { children: t("Frequency cap") }),
              /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: t("Skip customers who got") }),
                /* @__PURE__ */ e(
                  _,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": t("Emails"),
                    className: "cm:w-20",
                    value: r.frequency_cap.emails,
                    onChange: (n) => p("frequency_cap", { ...r.frequency_cap, emails: n.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: t("marketing emails in the last") }),
                /* @__PURE__ */ e(
                  _,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": t("Days"),
                    className: "cm:w-20",
                    value: r.frequency_cap.days,
                    onChange: (n) => p("frequency_cap", { ...r.frequency_cap, days: n.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: t("days") })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Counts every campaign and automation. 0 turns it off.") }),
              /* @__PURE__ */ e(D, { message: f("frequency_cap.emails") ?? f("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ a(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Audience") }),
            /* @__PURE__ */ e(k, { children: o ? t("Optional: only customers who also match these rules get it.") : t("Customers who accept marketing (:count), narrowed by these rules.", { count: E.toLocaleString() }) })
          ] }),
          /* @__PURE__ */ a(i, { className: "cm:grid cm:gap-3", children: [
            r.audience.rules.length > 1 && /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              t("Match"),
              /* @__PURE__ */ a(z, { value: r.audience.match, onValueChange: (n) => U({ ...r.audience, match: n }), children: [
                /* @__PURE__ */ e(V, { className: "cm:w-28", "aria-label": t("Match"), children: /* @__PURE__ */ e(L, {}) }),
                /* @__PURE__ */ a(H, { children: [
                  /* @__PURE__ */ e(I, { value: "all", children: t("all rules") }),
                  /* @__PURE__ */ e(I, { value: "any", children: t("any rule") })
                ] })
              ] })
            ] }),
            r.audience.rules.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: o ? t("No extra rules: everyone the trigger finds.") : t("No rules: everyone who accepts marketing.") }),
            r.audience.rules.map((n, l) => {
              const d = h[n.rule];
              return /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ a(z, { value: n.rule, onValueChange: (s) => be(l, { rule: s }), children: [
                  /* @__PURE__ */ e(V, { "aria-label": t("Rule"), children: /* @__PURE__ */ e(L, { placeholder: t("Choose a rule") }) }),
                  /* @__PURE__ */ e(H, { children: et(h).map(([s, q]) => /* @__PURE__ */ a(u.Fragment, { children: [
                    /* @__PURE__ */ e("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: s }),
                    q.map(([P, Me]) => /* @__PURE__ */ e(I, { value: P, children: Me.label }, P))
                  ] }, s)) })
                ] }),
                /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ e(at, { def: d, value: n.value, currency: X, path: `audience.rules.${l}.value`, onChange: (s) => be(l, { value: s }) }),
                  /* @__PURE__ */ e(D, { message: f(`audience.rules.${l}.value`) ?? f(`audience.rules.${l}.rule`) })
                ] }),
                /* @__PURE__ */ e(
                  g,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "sm",
                    "aria-label": t("Remove rule"),
                    onClick: () => U({ ...r.audience, rules: r.audience.rules.filter((s, q) => q !== l) }),
                    children: t("Remove")
                  }
                )
              ] }, l);
            }),
            /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ e(
                g,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => U({ ...r.audience, rules: [...r.audience.rules, { rule: "no_order_for_days", value: Ne(h.no_order_for_days) }] }),
                  children: t("Add rule")
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-sm", "aria-live": "polite", children: o && r.audience.rules.length === 0 ? null : ae(r.audience, h) ? $e || y === null ? /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Counting…") }) : /* @__PURE__ */ a(K, { children: [
                /* @__PURE__ */ e("strong", { children: y.count.toLocaleString() }),
                " ",
                o ? y.count === 1 ? t("customer matches these rules now") : t("customers match these rules now") : y.count === 1 ? t("customer matches") : t("customers match")
              ] }) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Fill in the rules to see who matches.") }) })
            ] }),
            y && y.sample.length > 0 && ae(r.audience, h) && !(o && r.audience.rules.length === 0) && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("For example: :names", { names: y.sample.map((n) => n.name || n.email).join(", ") }) })
          ] })
        ] }),
        /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ a(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Email") }),
            /* @__PURE__ */ e(k, { children: t("Each customer gets it in their language; empty parts use :language.", { language: w.find((n) => n.code === j)?.name ?? j }) })
          ] }),
          /* @__PURE__ */ a(i, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ a(Ce, { value: T, onValueChange: je, children: [
              w.length > 1 && /* @__PURE__ */ e(ke, { children: w.map((n) => /* @__PURE__ */ a(_e, { value: n.code, children: [
                n.name,
                n.code === j ? " " + t("(main)") : ""
              ] }, n.code)) }),
              w.map((n) => /* @__PURE__ */ e(Te, { value: n.code, className: "cm:grid cm:gap-4 cm:pt-2", children: n.code === T && /* @__PURE__ */ a(K, { children: [
                Q("subject", t("Subject"), t("Hi {first_name|there}, something new for you")),
                Q("preheader", t("Preview text"), t("Shown after the subject in the inbox"), t("Optional. Most inboxes show it next to the subject.")),
                /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ e(
                  Ke,
                  {
                    fields: R,
                    values: { body: ye.body },
                    errors: W,
                    pathPrefix: `content.${T}`,
                    onChange: (l) => ee("body", String(l.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  Q("button_label", t("Button text"), t("Shop now"), t("Optional. Leave empty for no button.")),
                  Q("button_url", t("Button link"), "{store_url}", t("https://…, /a-page, or a smart tag like {cart_url}."))
                ] })
              ] }) }, n.code))
            ] }),
            te.length > 0 && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: t(te.length === 1 ? "Unknown smart tag: :tags. They will be sent as typed." : "Unknown smart tags: :tags. They will be sent as typed.", { tags: te.map((n) => `{${n}}`).join(", ") }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ a(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Smart tags") }),
            /* @__PURE__ */ e(k, { children: t("Replaced for each customer. Click one to put it in the subject, preview text or button you were editing (or to copy it for the text). Add a fallback after a bar: :example.", { example: "{first_name|there}" }) })
          ] }),
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: Object.entries(N).map(([n, l]) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ a(
            "button",
            {
              type: "button",
              onMouseDown: (d) => d.preventDefault(),
              onClick: () => Ie(n),
              className: "cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-2 cm:rounded cm:px-2 cm:py-1 cm:text-left cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("code", { className: "cm:text-xs", children: `{${n}}` }),
                /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: l })
              ]
            }
          ) }, n)) }) })
        ] }),
        /* @__PURE__ */ a(b, { children: [
          /* @__PURE__ */ a(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Preview") }),
            /* @__PURE__ */ e(k, { children: v ? t("With the first matching customer (:name), in the language you are editing.", { name: v.to }) : t("With the first matching customer, in the language you are editing.") })
          ] }),
          /* @__PURE__ */ a(i, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ e(g, { type: "button", variant: "outline", onClick: ze, disabled: he, children: he ? t("Rendering…") : v ? t("Refresh preview") : t("Show preview") }),
            v && /* @__PURE__ */ a(K, { children: [
              /* @__PURE__ */ a("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Subject:") }),
                " ",
                v.subject
              ] }),
              /* @__PURE__ */ e(
                g,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => pe(!0),
                  children: t("Open full size")
                }
              ),
              /* @__PURE__ */ e(ct, { html: v.html })
            ] })
          ] })
        ] }),
        c.id && /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ e(g, { type: "button", variant: "ghost", size: "sm", onClick: () => F.post(m(`commerce/marketing/${c.id}/duplicate`)), children: t("Duplicate") }),
          /* @__PURE__ */ e(
            g,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: () => window.confirm(t('Delete ":name"? Its results go too.', { name: c.name })) && F.delete(m(`commerce/marketing/${c.id}`)),
              children: t("Delete")
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e(re, { open: Re, onOpenChange: B, children: /* @__PURE__ */ a(le, { children: [
      /* @__PURE__ */ a(ie, { children: [
        /* @__PURE__ */ e(se, { children: t('Send ":name"', { name: c.name }) }),
        /* @__PURE__ */ a(oe, { children: [
          y ? (y.count === 1 ? t(":count customer matches now.", { count: y.count.toLocaleString() }) : t(":count customers match now.", { count: y.count.toLocaleString() })) + " " : "",
          t("The audience is counted again when sending starts; each customer gets it once.")
        ] })
      ] }),
      /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(O, { htmlFor: "send_at", children: t("Send at (optional)") }),
        /* @__PURE__ */ e(_, { id: "send_at", type: "datetime-local", value: G, onChange: (n) => Fe(n.target.value) }),
        /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Empty: now. Emails go out in the background, in batches.") }),
        /* @__PURE__ */ e(D, { message: f("at") })
      ] }),
      /* @__PURE__ */ a(qe, { children: [
        /* @__PURE__ */ e(g, { variant: "outline", onClick: () => B(!1), children: t("Not yet") }),
        /* @__PURE__ */ e(g, { onClick: () => F.post(m(`commerce/marketing/${c.id}/send`), G ? { at: new Date(G).toISOString() } : {}, {
          preserveScroll: !0,
          onSuccess: () => B(!1)
        }), children: G ? t("Schedule") : t("Send now") })
      ] })
    ] }) }),
    /* @__PURE__ */ e(re, { open: Ee, onOpenChange: pe, children: /* @__PURE__ */ a(le, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ a(ie, { children: [
        /* @__PURE__ */ a(se, { children: [
          t("Email preview"),
          v ? `: ${v.subject}` : ""
        ] }),
        /* @__PURE__ */ e(oe, { children: v ? t("Rendered for :name.", { name: v.to }) : "" })
      ] }),
      v && /* @__PURE__ */ e("iframe", { title: t("Email preview (full size)"), srcDoc: v.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) })
  ] });
}
function at({ def: c, value: w, currency: j, path: h, onChange: N }) {
  const { Input: $, Select: S, SelectContent: E, SelectItem: R, SelectTrigger: X, SelectValue: A } = Se;
  if (!c || c.input === "none") return /* @__PURE__ */ e("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (c.input === "select")
    return /* @__PURE__ */ a(S, { value: String(w ?? ""), onValueChange: N, children: [
      /* @__PURE__ */ e(X, { "aria-label": c.label, children: /* @__PURE__ */ e(A, { placeholder: t("Choose") }) }),
      /* @__PURE__ */ e(E, { children: (c.options ?? []).map((i) => /* @__PURE__ */ e(R, { value: i.value, children: i.label }, i.value)) })
    ] });
  if (c.input === "products" || c.input === "categories") {
    const i = { handle: h, type: "commerce_targets", config: { api: m("commerce/api/targets"), types: c.input === "products" ? ["product"] : ["term"] } }, C = (Array.isArray(w) ? w : []).map((x) => ({ ...x, type: c.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ e(Ye, { field: i, value: C, id: h.replace(/\W+/g, "-"), onChange: (x) => N((x ?? []).map((k) => ({ id: k.id, label: k.label }))) });
  }
  const b = c.input === "days" || c.input === "number" || c.input === "money";
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    c.input === "money" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: j }),
    /* @__PURE__ */ e(
      $,
      {
        "aria-label": c.label,
        type: b ? "number" : "text",
        min: b ? 0 : void 0,
        value: String(w ?? ""),
        onChange: (i) => N(b && i.target.value !== "" ? Number(i.target.value) : i.target.value)
      }
    ),
    c.input === "days" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: t("days") })
  ] });
}
function ct({ html: c }) {
  const h = u.useRef(null), [N, $] = u.useState(0.45);
  return u.useEffect(() => {
    const S = h.current;
    if (!S) return;
    const E = () => $(Math.min(1, S.clientWidth / 640) || 0.45);
    E();
    const R = typeof ResizeObserver > "u" ? null : new ResizeObserver(E);
    return R?.observe(S), () => R?.disconnect();
  }, []), /* @__PURE__ */ e("div", { ref: h, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * N }, children: /* @__PURE__ */ e("iframe", { title: t("Email preview"), srcDoc: c, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${N})`, transformOrigin: "0 0" } }) });
}
export {
  st as default
};
