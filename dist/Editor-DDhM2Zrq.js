import { i as ne, d as Ge, u as Je, a as m, t, R as u, m as Ne, j as c, b as e, P as Ue, F as K, S as Qe, c as Ce, n as Ke, q as Ye, r as Ze, s as Y, T as Xe } from "./main-Dbrx2VDs.js";
import { I as $ } from "./InputError-DXTFNuml.js";
import { a as ce, u as et, s as tt, g as nt, d as Se, i as ct } from "./marketing-YE-fSu4F.js";
const at = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral" };
function mt({ campaign: a, locales: w, mainLocale: j, rules: h, tags: N, triggers: D, templates: S, reachable: E, bodyFields: R, currency: Z, timezones: A = [] }) {
  const {
    Card: b,
    CardContent: i,
    CardHeader: C,
    CardTitle: x,
    CardDescription: _,
    Button: g,
    Input: k,
    Label: O,
    Switch: ae,
    Tabs: _e,
    TabsList: ke,
    TabsTrigger: Te,
    TabsContent: qe,
    Select: I,
    SelectContent: H,
    SelectItem: z,
    SelectTrigger: V,
    SelectValue: L,
    Dialog: re,
    DialogContent: le,
    DialogHeader: ie,
    DialogTitle: se,
    DialogDescription: oe,
    DialogFooter: $e
  } = Ce, { router: F } = ne, o = a.type === "automation", je = o ? "commerce/marketing/automations" : "commerce/marketing/campaigns", { timezone_label: me } = Ge();
  Je([
    { label: t("Shop"), href: m("commerce") },
    { label: t("Marketing"), href: m("commerce/marketing") },
    { label: o ? t("Automations") : t("Campaigns"), href: m(je) },
    { label: a.id ? a.name : t("New") }
  ]);
  const X = ne.useForm({
    name: a.name,
    trigger: a.trigger ?? "",
    delay: a.delay ?? "",
    voucher_code: a.voucher_code,
    audience: a.audience,
    content: a.content,
    quiet_hours: a.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: A[0] ?? t("UTC") },
    frequency_cap: a.frequency_cap ?? { emails: 3, days: 7 }
  }), { data: r, setData: p, errors: W, processing: de, isDirty: M } = X, [T, De] = u.useState(j), [y, ue] = u.useState(null), [Oe, he] = u.useState(!1), [v, Ee] = u.useState(null), [ge, pe] = u.useState(!1), [Re, fe] = u.useState(!1), [Fe, B] = u.useState(!1), [G, Pe] = u.useState(""), ve = u.useRef(null), J = D.find((n) => n.key === r.trigger), be = a.id !== null && !M, ze = JSON.stringify(r.audience);
  u.useEffect(() => {
    if (!ce(r.audience, h)) return;
    he(!0);
    const n = setTimeout(() => {
      Ne(m("commerce/marketing/audience"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: r.audience })
      }).then(ue).catch(() => ue(null)).finally(() => he(!1));
    }, 400);
    return () => clearTimeout(n);
  }, [ze]);
  const U = (n) => p("audience", n), xe = (n, l) => U({
    ...r.audience,
    rules: r.audience.rules.map((d, s) => s === n ? l.rule !== void 0 ? { rule: l.rule, value: Se(h[l.rule]) } : { ...d, ...l } : d)
  }), ee = (n, l) => p("content", { ...r.content, [T]: { ...r.content[T], [n]: l } }), Ae = (n) => {
    const l = ve.current;
    if (l && document.body.contains(l.el)) {
      const { text: d, cursor: s } = ct(l.el.value, n, l.el.selectionStart, l.el.selectionEnd);
      ee(l.part, d), requestAnimationFrame(() => {
        l.el.focus(), l.el.setSelectionRange(s, s);
      });
      return;
    }
    navigator.clipboard?.writeText(`{${n}}`).then(() => Y.success(t("Copied :tag. Paste it into the text.", { tag: `{${n}}` })), () => Y.error(t("Type :tag into the text.", { tag: `{${n}}` })));
  }, Ie = () => {
    const n = { preserveScroll: !0, onError: () => Y.error(t("Check the highlighted fields.")) };
    a.id ? X.put(m(`commerce/marketing/${a.id}`), n) : X.post(m(o ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), n);
  }, ye = () => ({ content: r.content, audience: r.audience, voucher_code: r.voucher_code, locale: T, trigger: o ? r.trigger : void 0 }), He = () => {
    pe(!0), Ne(m("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ye())
    }).then(Ee).catch(() => Y.error(t("The preview couldn't be made."))).finally(() => pe(!1));
  }, Ve = () => F.post(m("commerce/marketing/test"), ye(), { preserveScroll: !0 }), Le = (n) => {
    const l = S.find((d) => d.key === n);
    l && (M && !window.confirm(t("Replace the audience and texts with this template?")) || p({ ...r, audience: l.audience, content: { ...r.content, ...l.content }, name: r.name || l.label }));
  }, We = (n) => {
    const l = D.find((s) => s.key === n);
    if (!l) return;
    const d = M && !window.confirm(t('Start from the ":name" texts?', { name: l.label }));
    p({ ...r, trigger: n, delay: l.delay.default, content: d ? r.content : { ...r.content, ...l.content } });
  }, we = r.content[T] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, Me = Object.values(r.content).map((n) => `${n.subject} ${n.preheader} ${n.body} ${n.button_label} ${n.button_url}`).join(" "), te = et(Me, Object.keys(N)), f = (n) => W[n], Q = (n, l, d, s) => {
    const q = `content.${T}.${n}`;
    return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ e(O, { htmlFor: q, children: l }),
      /* @__PURE__ */ e(
        k,
        {
          id: q,
          value: we[n],
          placeholder: d,
          "aria-invalid": f(q) ? !0 : void 0,
          onFocus: (P) => {
            ve.current = { part: n, el: P.target };
          },
          onChange: (P) => ee(n, P.target.value)
        }
      ),
      s && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: s }),
      /* @__PURE__ */ e($, { message: f(q) })
    ] });
  };
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ e(
      Ue,
      {
        title: a.id ? a.name : o ? t("New automation") : t("New campaign"),
        description: o ? t("Sent by itself to each customer the trigger finds, while it is on.") : t("Sent once, to the customers who match the audience and accept marketing."),
        actions: /* @__PURE__ */ c(K, { children: [
          a.id && /* @__PURE__ */ e(Qe, { tone: at[a.status] ?? "neutral", children: tt(a.status) }),
          a.id && o && /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e(
              ae,
              {
                checked: a.status === "active",
                disabled: M,
                "aria-label": t("Automation on"),
                onCheckedChange: (n) => F.post(m(`commerce/marketing/${a.id}/status`), { active: n }, { preserveScroll: !0 })
              }
            ),
            a.status === "active" ? t("Switched on") : t("Switched off")
          ] }),
          a.id && a.sent_count > 0 && /* @__PURE__ */ e(g, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(ne.Link, { href: m(`commerce/marketing/${a.id}`), children: t("Results") }) }),
          /* @__PURE__ */ e(g, { variant: "outline", onClick: Ve, children: t("Send me a test") }),
          /* @__PURE__ */ e(g, { onClick: Ie, disabled: de, children: de ? t("Saving…") : t("Save") }),
          !o && /* @__PURE__ */ e(g, { variant: "default", disabled: !be, title: be ? void 0 : t("Save first"), onClick: () => B(!0), children: t("Send…") })
        ] })
      }
    ),
    a.status === "scheduled" && a.scheduled_at && /* @__PURE__ */ c("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ e("span", { children: t("Scheduled for :date. Changes you save go out with it.", { date: Ke(a.scheduled_at) }) }),
      /* @__PURE__ */ e(g, { size: "sm", variant: "outline", onClick: () => F.post(m(`commerce/marketing/${a.id}/unschedule`), {}, { preserveScroll: !0 }), children: t("Back to draft") })
    ] }),
    W.campaign && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: W.campaign }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        S.length > 0 && /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ c(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Start from") }),
            /* @__PURE__ */ e(_, { children: t("A template fills in the audience and the texts. You can change everything.") })
          ] }),
          /* @__PURE__ */ e(i, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: S.map((n) => /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onClick: () => Le(n.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-sm cm:font-medium", children: n.label }),
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: n.description })
              ]
            },
            n.key
          )) })
        ] }),
        /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ e(C, { children: /* @__PURE__ */ e(x, { children: t("Details") }) }),
          /* @__PURE__ */ c(i, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(O, { htmlFor: "name", children: t("Name") }),
              /* @__PURE__ */ e(
                k,
                {
                  id: "name",
                  value: r.name,
                  placeholder: o ? t("Abandoned cart reminder") : t("May newsletter"),
                  onChange: (n) => p("name", n.target.value)
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Only staff see it.") }),
              /* @__PURE__ */ e($, { message: f("name") })
            ] }),
            o && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(O, { htmlFor: "trigger", children: t("When") }),
                /* @__PURE__ */ c(I, { value: r.trigger, onValueChange: We, children: [
                  /* @__PURE__ */ e(V, { id: "trigger", children: /* @__PURE__ */ e(L, { placeholder: t("Choose a trigger") }) }),
                  /* @__PURE__ */ e(H, { children: D.map((n) => /* @__PURE__ */ e(z, { value: n.key, children: n.label }, n.key)) })
                ] }),
                J && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: J.description }),
                /* @__PURE__ */ e($, { message: f("trigger") })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(O, { htmlFor: "delay", children: J?.delay.label ?? t("Delay") }),
                /* @__PURE__ */ e(
                  k,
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
                /* @__PURE__ */ e($, { message: f("delay") })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(O, { htmlFor: "voucher_code", children: t("Voucher code (optional)") }),
              /* @__PURE__ */ e(
                k,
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
        o && /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ c(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Sending rules") }),
            /* @__PURE__ */ e(_, { children: t("Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended).") })
          ] }),
          /* @__PURE__ */ c(i, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(
                  ae,
                  {
                    checked: r.quiet_hours.enabled,
                    "aria-label": t("Quiet hours"),
                    onCheckedChange: (n) => p("quiet_hours", { ...r.quiet_hours, enabled: n })
                  }
                ),
                t("Don't send at night")
              ] }),
              r.quiet_hours.enabled && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: t("No emails from") }),
                /* @__PURE__ */ e(
                  k,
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
                  k,
                  {
                    type: "time",
                    "aria-label": t("Quiet until"),
                    className: "cm:w-36",
                    value: r.quiet_hours.end,
                    onChange: (n) => p("quiet_hours", { ...r.quiet_hours, end: n.target.value })
                  }
                ),
                /* @__PURE__ */ c(I, { value: r.quiet_hours.timezone, onValueChange: (n) => p("quiet_hours", { ...r.quiet_hours, timezone: n }), children: [
                  /* @__PURE__ */ e(V, { className: "cm:w-48", "aria-label": t("Timezone"), children: /* @__PURE__ */ e(L, {}) }),
                  /* @__PURE__ */ e(H, { children: Array.from(/* @__PURE__ */ new Set([r.quiet_hours.timezone, ...A])).map((n) => /* @__PURE__ */ e(z, { value: n, children: n.replace("_", " ") }, n)) })
                ] })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Emails due at night wait until the morning.") }),
              /* @__PURE__ */ e($, { message: f("quiet_hours.start") ?? f("quiet_hours.end") ?? f("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ e(O, { children: t("Frequency cap") }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: t("Skip customers who got") }),
                /* @__PURE__ */ e(
                  k,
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
                  k,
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
              /* @__PURE__ */ e($, { message: f("frequency_cap.emails") ?? f("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ c(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Audience") }),
            /* @__PURE__ */ e(_, { children: o ? t("Optional: only customers who also match these rules get it.") : t("Customers who accept marketing (:count), narrowed by these rules.", { count: E.toLocaleString() }) })
          ] }),
          /* @__PURE__ */ c(i, { className: "cm:grid cm:gap-3", children: [
            r.audience.rules.length > 1 && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              t("Match"),
              /* @__PURE__ */ c(I, { value: r.audience.match, onValueChange: (n) => U({ ...r.audience, match: n }), children: [
                /* @__PURE__ */ e(V, { className: "cm:w-28", "aria-label": t("Match"), children: /* @__PURE__ */ e(L, {}) }),
                /* @__PURE__ */ c(H, { children: [
                  /* @__PURE__ */ e(z, { value: "all", children: t("all rules") }),
                  /* @__PURE__ */ e(z, { value: "any", children: t("any rule") })
                ] })
              ] })
            ] }),
            r.audience.rules.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: o ? t("No extra rules: everyone the trigger finds.") : t("No rules: everyone who accepts marketing.") }),
            r.audience.rules.map((n, l) => {
              const d = h[n.rule];
              return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ c(I, { value: n.rule, onValueChange: (s) => xe(l, { rule: s }), children: [
                  /* @__PURE__ */ e(V, { "aria-label": t("Rule"), children: /* @__PURE__ */ e(L, { placeholder: t("Choose a rule") }) }),
                  /* @__PURE__ */ e(H, { children: nt(h).map(([s, q]) => /* @__PURE__ */ c(u.Fragment, { children: [
                    /* @__PURE__ */ e("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: s }),
                    q.map(([P, Be]) => /* @__PURE__ */ e(z, { value: P, children: Be.label }, P))
                  ] }, s)) })
                ] }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ e(rt, { def: d, value: n.value, currency: Z, path: `audience.rules.${l}.value`, onChange: (s) => xe(l, { value: s }) }),
                  /* @__PURE__ */ e($, { message: f(`audience.rules.${l}.value`) ?? f(`audience.rules.${l}.rule`) })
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
            /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ e(
                g,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => U({ ...r.audience, rules: [...r.audience.rules, { rule: "no_order_for_days", value: Se(h.no_order_for_days) }] }),
                  children: t("Add rule")
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-sm", "aria-live": "polite", children: o && r.audience.rules.length === 0 ? null : ce(r.audience, h) ? Oe || y === null ? /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Counting…") }) : /* @__PURE__ */ c(K, { children: [
                /* @__PURE__ */ e("strong", { children: y.count.toLocaleString() }),
                " ",
                o ? y.count === 1 ? t("customer matches these rules now") : t("customers match these rules now") : y.count === 1 ? t("customer matches") : t("customers match")
              ] }) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Fill in the rules to see who matches.") }) })
            ] }),
            y && y.sample.length > 0 && ce(r.audience, h) && !(o && r.audience.rules.length === 0) && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("For example: :names", { names: y.sample.map((n) => n.name || n.email).join(", ") }) })
          ] })
        ] }),
        /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ c(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Email") }),
            /* @__PURE__ */ e(_, { children: t("Each customer gets it in their language; empty parts use :language.", { language: w.find((n) => n.code === j)?.name ?? j }) })
          ] }),
          /* @__PURE__ */ c(i, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c(_e, { value: T, onValueChange: De, children: [
              w.length > 1 && /* @__PURE__ */ e(ke, { children: w.map((n) => /* @__PURE__ */ c(Te, { value: n.code, children: [
                n.name,
                n.code === j ? " " + t("(main)") : ""
              ] }, n.code)) }),
              w.map((n) => /* @__PURE__ */ e(qe, { value: n.code, className: "cm:grid cm:gap-4 cm:pt-2", children: n.code === T && /* @__PURE__ */ c(K, { children: [
                Q("subject", t("Subject"), t("Hi {first_name|there}, something new for you")),
                Q("preheader", t("Preview text"), t("Shown after the subject in the inbox"), t("Optional. Most inboxes show it next to the subject.")),
                /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ e(
                  Ye,
                  {
                    fields: R,
                    values: { body: we.body },
                    errors: W,
                    pathPrefix: `content.${T}`,
                    onChange: (l) => ee("body", String(l.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  Q("button_label", t("Button text"), t("Shop now"), t("Optional. Leave empty for no button.")),
                  Q("button_url", t("Button link"), "{store_url}", t("https://…, /a-page, or a smart tag like {cart_url}."))
                ] })
              ] }) }, n.code))
            ] }),
            te.length > 0 && /* @__PURE__ */ e("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: t(te.length === 1 ? "Unknown smart tag: :tags. They will be sent as typed." : "Unknown smart tags: :tags. They will be sent as typed.", { tags: te.map((n) => `{${n}}`).join(", ") }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ c(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Smart tags") }),
            /* @__PURE__ */ e(_, { children: t("Replaced for each customer. Click one to put it in the subject, preview text or button you were editing (or to copy it for the text). Add a fallback after a bar: :example.", { example: "{first_name|there}" }) })
          ] }),
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: Object.entries(N).map(([n, l]) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onMouseDown: (d) => d.preventDefault(),
              onClick: () => Ae(n),
              className: "cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-2 cm:rounded cm:px-2 cm:py-1 cm:text-left cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("code", { className: "cm:text-xs", children: `{${n}}` }),
                /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t(l) })
              ]
            }
          ) }, n)) }) })
        ] }),
        /* @__PURE__ */ c(b, { children: [
          /* @__PURE__ */ c(C, { children: [
            /* @__PURE__ */ e(x, { children: t("Preview") }),
            /* @__PURE__ */ e(_, { children: v ? t("With the first matching customer (:name), in the language you are editing.", { name: v.to }) : t("With the first matching customer, in the language you are editing.") })
          ] }),
          /* @__PURE__ */ c(i, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ e(g, { type: "button", variant: "outline", onClick: He, disabled: ge, children: ge ? t("Rendering…") : v ? t("Refresh preview") : t("Show preview") }),
            v && /* @__PURE__ */ c(K, { children: [
              /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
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
                  onClick: () => fe(!0),
                  children: t("Open full size")
                }
              ),
              /* @__PURE__ */ e(lt, { html: v.html })
            ] })
          ] })
        ] }),
        a.id && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ e(g, { type: "button", variant: "ghost", size: "sm", onClick: () => F.post(m(`commerce/marketing/${a.id}/duplicate`)), children: t("Duplicate") }),
          /* @__PURE__ */ e(
            g,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: () => window.confirm(t('Delete ":name"? Its results go too.', { name: a.name })) && F.delete(m(`commerce/marketing/${a.id}`)),
              children: t("Delete")
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e(re, { open: Fe, onOpenChange: B, children: /* @__PURE__ */ c(le, { children: [
      /* @__PURE__ */ c(ie, { children: [
        /* @__PURE__ */ e(se, { children: t('Send ":name"', { name: a.name }) }),
        /* @__PURE__ */ c(oe, { children: [
          y ? (y.count === 1 ? t(":count customer matches now.", { count: y.count.toLocaleString() }) : t(":count customers match now.", { count: y.count.toLocaleString() })) + " " : "",
          t("The audience is counted again when sending starts; each customer gets it once.")
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ c(O, { htmlFor: "send_at", children: [
          t("Send at (optional)"),
          me ? ` · ${me}` : ""
        ] }),
        /* @__PURE__ */ e(k, { id: "send_at", type: "datetime-local", value: G, onChange: (n) => Pe(n.target.value) }),
        /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Empty: now. Emails go out in the background, in batches.") }),
        /* @__PURE__ */ e($, { message: f("at") })
      ] }),
      /* @__PURE__ */ c($e, { children: [
        /* @__PURE__ */ e(g, { variant: "outline", onClick: () => B(!1), children: t("Not yet") }),
        /* @__PURE__ */ e(g, { onClick: () => F.post(m(`commerce/marketing/${a.id}/send`), G ? { at: Ze(G) } : {}, {
          preserveScroll: !0,
          onSuccess: () => B(!1)
        }), children: G ? t("Schedule") : t("Send now") })
      ] })
    ] }) }),
    /* @__PURE__ */ e(re, { open: Re, onOpenChange: fe, children: /* @__PURE__ */ c(le, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ c(ie, { children: [
        /* @__PURE__ */ c(se, { children: [
          t("Email preview"),
          v ? `: ${v.subject}` : ""
        ] }),
        /* @__PURE__ */ e(oe, { children: v ? t("Rendered for :name.", { name: v.to }) : "" })
      ] }),
      v && /* @__PURE__ */ e("iframe", { title: t("Email preview (full size)"), srcDoc: v.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) })
  ] });
}
function rt({ def: a, value: w, currency: j, path: h, onChange: N }) {
  const { Input: D, Select: S, SelectContent: E, SelectItem: R, SelectTrigger: Z, SelectValue: A } = Ce;
  if (!a || a.input === "none") return /* @__PURE__ */ e("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (a.input === "select")
    return /* @__PURE__ */ c(S, { value: String(w ?? ""), onValueChange: N, children: [
      /* @__PURE__ */ e(Z, { "aria-label": a.label, children: /* @__PURE__ */ e(A, { placeholder: t("Choose") }) }),
      /* @__PURE__ */ e(E, { children: (a.options ?? []).map((i) => /* @__PURE__ */ e(R, { value: i.value, children: i.label }, i.value)) })
    ] });
  if (a.input === "products" || a.input === "categories") {
    const i = { handle: h, type: "commerce_targets", config: { api: m("commerce/api/targets"), types: a.input === "products" ? ["product"] : ["term"] } }, C = (Array.isArray(w) ? w : []).map((x) => ({ ...x, type: a.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ e(Xe, { field: i, value: C, id: h.replace(/\W+/g, "-"), onChange: (x) => N((x ?? []).map((_) => ({ id: _.id, label: _.label }))) });
  }
  const b = a.input === "days" || a.input === "number" || a.input === "money";
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    a.input === "money" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: j }),
    /* @__PURE__ */ e(
      D,
      {
        "aria-label": a.label,
        type: b ? "number" : "text",
        min: b ? 0 : void 0,
        value: String(w ?? ""),
        onChange: (i) => N(b && i.target.value !== "" ? Number(i.target.value) : i.target.value)
      }
    ),
    a.input === "days" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: t("days") })
  ] });
}
function lt({ html: a }) {
  const h = u.useRef(null), [N, D] = u.useState(0.45);
  return u.useEffect(() => {
    const S = h.current;
    if (!S) return;
    const E = () => D(Math.min(1, S.clientWidth / 640) || 0.45);
    E();
    const R = typeof ResizeObserver > "u" ? null : new ResizeObserver(E);
    return R?.observe(S), () => R?.disconnect();
  }, []), /* @__PURE__ */ e("div", { ref: h, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * N }, children: /* @__PURE__ */ e("iframe", { title: t("Email preview"), srcDoc: a, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${N})`, transformOrigin: "0 0" } }) });
}
export {
  mt as default
};
