import { i as te, d as We, u as Be, a as o, R as d, l as ye, j as n, b as e, P as Ge, F as U, S as Je, c as Ne, n as Qe, t as K, T as Ue } from "./main-who-vo3-.js";
import { I as $ } from "./InputError-B3VaF5Ng.js";
import { a as ne, u as Ke, s as Ye, g as Xe, d as we, i as Ze } from "./marketing-C4fYHBs3.js";
const et = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral" };
function lt({ campaign: c, locales: x, mainLocale: q, rules: u, tags: y, triggers: D, templates: w, reachable: j, bodyFields: E, currency: Y, timezones: I = [] }) {
  const {
    Card: v,
    CardContent: l,
    CardHeader: N,
    CardTitle: b,
    CardDescription: S,
    Button: h,
    Input: C,
    Label: O,
    Switch: ce,
    Tabs: Se,
    TabsList: Ce,
    TabsTrigger: _e,
    TabsContent: ke,
    Select: A,
    SelectContent: z,
    SelectItem: P,
    SelectTrigger: H,
    SelectValue: V,
    Dialog: re,
    DialogContent: ae,
    DialogHeader: le,
    DialogTitle: ie,
    DialogDescription: se,
    DialogFooter: Te
  } = Ne, { router: R } = te, s = c.type === "automation", $e = s ? "commerce/marketing/automations" : "commerce/marketing/campaigns";
  We(), Be([
    { label: "Shop", href: o("commerce") },
    { label: "Marketing", href: o("commerce/marketing") },
    { label: s ? "Automations" : "Campaigns", href: o($e) },
    { label: c.id ? c.name : "New" }
  ]);
  const X = te.useForm({
    name: c.name,
    trigger: c.trigger ?? "",
    delay: c.delay ?? "",
    voucher_code: c.voucher_code,
    audience: c.audience,
    content: c.content,
    quiet_hours: c.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: I[0] ?? "UTC" },
    frequency_cap: c.frequency_cap ?? { emails: 3, days: 7 }
  }), { data: r, setData: g, errors: L, processing: oe, isDirty: M } = X, [k, qe] = d.useState(q), [_, me] = d.useState(null), [De, de] = d.useState(!1), [f, Oe] = d.useState(null), [ue, he] = d.useState(!1), [je, ge] = d.useState(!1), [Ee, W] = d.useState(!1), [B, Re] = d.useState(""), pe = d.useRef(null), G = D.find((t) => t.key === r.trigger), fe = c.id !== null && !M, Fe = JSON.stringify(r.audience);
  d.useEffect(() => {
    if (!ne(r.audience, u)) return;
    de(!0);
    const t = setTimeout(() => {
      ye(o("commerce/marketing/audience"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: r.audience })
      }).then(me).catch(() => me(null)).finally(() => de(!1));
    }, 400);
    return () => clearTimeout(t);
  }, [Fe]);
  const J = (t) => g("audience", t), ve = (t, a) => J({
    ...r.audience,
    rules: r.audience.rules.map((m, i) => i === t ? a.rule !== void 0 ? { rule: a.rule, value: we(u[a.rule]) } : { ...m, ...a } : m)
  }), Z = (t, a) => g("content", { ...r.content, [k]: { ...r.content[k], [t]: a } }), Pe = (t) => {
    const a = pe.current;
    if (a && document.body.contains(a.el)) {
      const { text: m, cursor: i } = Ze(a.el.value, t, a.el.selectionStart, a.el.selectionEnd);
      Z(a.part, m), requestAnimationFrame(() => {
        a.el.focus(), a.el.setSelectionRange(i, i);
      });
      return;
    }
    navigator.clipboard?.writeText(`{${t}}`).then(() => K.success(`Copied {${t}}. Paste it into the text.`), () => K.error(`Type {${t}} into the text.`));
  }, Ie = () => {
    const t = { preserveScroll: !0, onError: () => K.error("Check the highlighted fields.") };
    c.id ? X.put(o(`commerce/marketing/${c.id}`), t) : X.post(o(s ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), t);
  }, be = () => ({ content: r.content, audience: r.audience, voucher_code: r.voucher_code, locale: k, trigger: s ? r.trigger : void 0 }), Ae = () => {
    he(!0), ye(o("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(be())
    }).then(Oe).catch(() => K.error("The preview couldn't be made.")).finally(() => he(!1));
  }, ze = () => R.post(o("commerce/marketing/test"), be(), { preserveScroll: !0 }), He = (t) => {
    const a = w.find((m) => m.key === t);
    a && (M && !window.confirm("Replace the audience and texts with this template?") || g({ ...r, audience: a.audience, content: { ...r.content, ...a.content }, name: r.name || a.label }));
  }, Ve = (t) => {
    const a = D.find((i) => i.key === t);
    if (!a) return;
    const m = M && !window.confirm(`Start from the "${a.label}" texts?`);
    g({ ...r, trigger: t, delay: a.delay.default, content: m ? r.content : { ...r.content, ...a.content } });
  }, xe = r.content[k] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, Le = Object.values(r.content).map((t) => `${t.subject} ${t.preheader} ${t.body} ${t.button_label} ${t.button_url}`).join(" "), ee = Ke(Le, Object.keys(y)), p = (t) => L[t], Q = (t, a, m, i) => {
    const T = `content.${k}.${t}`;
    return /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ e(O, { htmlFor: T, children: a }),
      /* @__PURE__ */ e(
        C,
        {
          id: T,
          value: xe[t],
          placeholder: m,
          "aria-invalid": p(T) ? !0 : void 0,
          onFocus: (F) => {
            pe.current = { part: t, el: F.target };
          },
          onChange: (F) => Z(t, F.target.value)
        }
      ),
      i && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: i }),
      /* @__PURE__ */ e($, { message: p(T) })
    ] });
  };
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ e(
      Ge,
      {
        title: c.id ? c.name : s ? "New automation" : "New campaign",
        description: s ? "Sent by itself to each customer the trigger finds, while it is on." : "Sent once, to the customers who match the audience and accept marketing.",
        actions: /* @__PURE__ */ n(U, { children: [
          c.id && /* @__PURE__ */ e(Je, { tone: et[c.status] ?? "neutral", children: Ye(c.status) }),
          c.id && s && /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e(
              ce,
              {
                checked: c.status === "active",
                disabled: M,
                "aria-label": "Automation on",
                onCheckedChange: (t) => R.post(o(`commerce/marketing/${c.id}/status`), { active: t }, { preserveScroll: !0 })
              }
            ),
            c.status === "active" ? "On" : "Off"
          ] }),
          c.id && c.sent_count > 0 && /* @__PURE__ */ e(h, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(te.Link, { href: o(`commerce/marketing/${c.id}`), children: "Results" }) }),
          /* @__PURE__ */ e(h, { variant: "outline", onClick: ze, children: "Send me a test" }),
          /* @__PURE__ */ e(h, { onClick: Ie, disabled: oe, children: oe ? "Saving…" : "Save" }),
          !s && /* @__PURE__ */ e(h, { variant: "default", disabled: !fe, title: fe ? void 0 : "Save first", onClick: () => W(!0), children: "Send…" })
        ] })
      }
    ),
    c.status === "scheduled" && c.scheduled_at && /* @__PURE__ */ n("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ n("span", { children: [
        "Scheduled for ",
        new Date(c.scheduled_at).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" }),
        ". Changes you save go out with it."
      ] }),
      /* @__PURE__ */ e(h, { size: "sm", variant: "outline", onClick: () => R.post(o(`commerce/marketing/${c.id}/unschedule`), {}, { preserveScroll: !0 }), children: "Back to draft" })
    ] }),
    L.campaign && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: L.campaign }),
    /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        w.length > 0 && /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ n(N, { children: [
            /* @__PURE__ */ e(b, { children: "Start from" }),
            /* @__PURE__ */ e(S, { children: "A template fills in the audience and the texts. You can change everything." })
          ] }),
          /* @__PURE__ */ e(l, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: w.map((t) => /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onClick: () => He(t.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-sm cm:font-medium", children: t.label }),
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: t.description })
              ]
            },
            t.key
          )) })
        ] }),
        /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ e(N, { children: /* @__PURE__ */ e(b, { children: "Details" }) }),
          /* @__PURE__ */ n(l, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(O, { htmlFor: "name", children: "Name" }),
              /* @__PURE__ */ e(
                C,
                {
                  id: "name",
                  value: r.name,
                  placeholder: s ? "Abandoned cart reminder" : "May newsletter",
                  onChange: (t) => g("name", t.target.value)
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Only staff see it." }),
              /* @__PURE__ */ e($, { message: p("name") })
            ] }),
            s && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(O, { htmlFor: "trigger", children: "When" }),
                /* @__PURE__ */ n(A, { value: r.trigger, onValueChange: Ve, children: [
                  /* @__PURE__ */ e(H, { id: "trigger", children: /* @__PURE__ */ e(V, { placeholder: "Choose a trigger" }) }),
                  /* @__PURE__ */ e(z, { children: D.map((t) => /* @__PURE__ */ e(P, { value: t.key, children: t.label }, t.key)) })
                ] }),
                G && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: G.description }),
                /* @__PURE__ */ e($, { message: p("trigger") })
              ] }),
              /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(O, { htmlFor: "delay", children: G?.delay.label ?? "Delay" }),
                /* @__PURE__ */ e(
                  C,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: G?.delay.unit === "percent" ? 90 : void 0,
                    value: r.delay,
                    className: "cm:max-w-32",
                    onChange: (t) => g("delay", t.target.value)
                  }
                ),
                /* @__PURE__ */ e($, { message: p("delay") })
              ] })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(O, { htmlFor: "voucher_code", children: "Voucher code (optional)" }),
              /* @__PURE__ */ e(
                C,
                {
                  id: "voucher_code",
                  value: r.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (t) => g("voucher_code", t.target.value)
                }
              ),
              /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                "Shown where the text has ",
                "{voucher_code}",
                ". Create the voucher in Shop → Vouchers."
              ] })
            ] })
          ] })
        ] }),
        s && /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ n(N, { children: [
            /* @__PURE__ */ e(b, { children: "Sending" }),
            /* @__PURE__ */ e(S, { children: "Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended)." })
          ] }),
          /* @__PURE__ */ n(l, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ n("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(
                  ce,
                  {
                    checked: r.quiet_hours.enabled,
                    "aria-label": "Quiet hours",
                    onCheckedChange: (t) => g("quiet_hours", { ...r.quiet_hours, enabled: t })
                  }
                ),
                "Don't send at night"
              ] }),
              r.quiet_hours.enabled && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: "No emails from" }),
                /* @__PURE__ */ e(
                  C,
                  {
                    type: "time",
                    "aria-label": "Quiet from",
                    className: "cm:w-36",
                    value: r.quiet_hours.start,
                    onChange: (t) => g("quiet_hours", { ...r.quiet_hours, start: t.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: "to" }),
                /* @__PURE__ */ e(
                  C,
                  {
                    type: "time",
                    "aria-label": "Quiet until",
                    className: "cm:w-36",
                    value: r.quiet_hours.end,
                    onChange: (t) => g("quiet_hours", { ...r.quiet_hours, end: t.target.value })
                  }
                ),
                /* @__PURE__ */ n(A, { value: r.quiet_hours.timezone, onValueChange: (t) => g("quiet_hours", { ...r.quiet_hours, timezone: t }), children: [
                  /* @__PURE__ */ e(H, { className: "cm:w-48", "aria-label": "Timezone", children: /* @__PURE__ */ e(V, {}) }),
                  /* @__PURE__ */ e(z, { children: Array.from(/* @__PURE__ */ new Set([r.quiet_hours.timezone, ...I])).map((t) => /* @__PURE__ */ e(P, { value: t, children: t.replace("_", " ") }, t)) })
                ] })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Emails due at night wait until the morning." }),
              /* @__PURE__ */ e($, { message: p("quiet_hours.start") ?? p("quiet_hours.end") ?? p("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ e(O, { children: "Frequency cap" }),
              /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: "Skip customers who got" }),
                /* @__PURE__ */ e(
                  C,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": "Emails",
                    className: "cm:w-20",
                    value: r.frequency_cap.emails,
                    onChange: (t) => g("frequency_cap", { ...r.frequency_cap, emails: t.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: "marketing emails in the last" }),
                /* @__PURE__ */ e(
                  C,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": "Days",
                    className: "cm:w-20",
                    value: r.frequency_cap.days,
                    onChange: (t) => g("frequency_cap", { ...r.frequency_cap, days: t.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: "days" })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Counts every campaign and automation. 0 turns it off." }),
              /* @__PURE__ */ e($, { message: p("frequency_cap.emails") ?? p("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ n(N, { children: [
            /* @__PURE__ */ e(b, { children: "Audience" }),
            /* @__PURE__ */ e(S, { children: s ? "Optional: only customers who also match these rules get it." : `Customers who accept marketing (${j.toLocaleString()}), narrowed by these rules.` })
          ] }),
          /* @__PURE__ */ n(l, { className: "cm:grid cm:gap-3", children: [
            r.audience.rules.length > 1 && /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              "Match",
              /* @__PURE__ */ n(A, { value: r.audience.match, onValueChange: (t) => J({ ...r.audience, match: t }), children: [
                /* @__PURE__ */ e(H, { className: "cm:w-28", "aria-label": "Match", children: /* @__PURE__ */ e(V, {}) }),
                /* @__PURE__ */ n(z, { children: [
                  /* @__PURE__ */ e(P, { value: "all", children: "all rules" }),
                  /* @__PURE__ */ e(P, { value: "any", children: "any rule" })
                ] })
              ] })
            ] }),
            r.audience.rules.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: s ? "No extra rules: everyone the trigger finds." : "No rules: everyone who accepts marketing." }),
            r.audience.rules.map((t, a) => {
              const m = u[t.rule];
              return /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ n(A, { value: t.rule, onValueChange: (i) => ve(a, { rule: i }), children: [
                  /* @__PURE__ */ e(H, { "aria-label": "Rule", children: /* @__PURE__ */ e(V, { placeholder: "Choose a rule" }) }),
                  /* @__PURE__ */ e(z, { children: Xe(u).map(([i, T]) => /* @__PURE__ */ n(d.Fragment, { children: [
                    /* @__PURE__ */ e("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: i }),
                    T.map(([F, Me]) => /* @__PURE__ */ e(P, { value: F, children: Me.label }, F))
                  ] }, i)) })
                ] }),
                /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ e(tt, { def: m, value: t.value, currency: Y, path: `audience.rules.${a}.value`, onChange: (i) => ve(a, { value: i }) }),
                  /* @__PURE__ */ e($, { message: p(`audience.rules.${a}.value`) ?? p(`audience.rules.${a}.rule`) })
                ] }),
                /* @__PURE__ */ e(
                  h,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "sm",
                    "aria-label": "Remove rule",
                    onClick: () => J({ ...r.audience, rules: r.audience.rules.filter((i, T) => T !== a) }),
                    children: "Remove"
                  }
                )
              ] }, a);
            }),
            /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ e(
                h,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => J({ ...r.audience, rules: [...r.audience.rules, { rule: "no_order_for_days", value: we(u.no_order_for_days) }] }),
                  children: "Add rule"
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-sm", "aria-live": "polite", children: s && r.audience.rules.length === 0 ? null : ne(r.audience, u) ? De || _ === null ? /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Counting…" }) : /* @__PURE__ */ n(U, { children: [
                /* @__PURE__ */ e("strong", { children: _.count.toLocaleString() }),
                " ",
                _.count === 1 ? "customer matches" : "customers match",
                s ? " these rules now" : ""
              ] }) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Fill in the rules to see who matches." }) })
            ] }),
            _ && _.sample.length > 0 && ne(r.audience, u) && !(s && r.audience.rules.length === 0) && /* @__PURE__ */ n("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              "For example: ",
              _.sample.map((t) => t.name || t.email).join(", ")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ n(N, { children: [
            /* @__PURE__ */ e(b, { children: "Email" }),
            /* @__PURE__ */ n(S, { children: [
              "Each customer gets it in their language; empty parts use ",
              x.find((t) => t.code === q)?.name ?? q,
              "."
            ] })
          ] }),
          /* @__PURE__ */ n(l, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ n(Se, { value: k, onValueChange: qe, children: [
              x.length > 1 && /* @__PURE__ */ e(Ce, { children: x.map((t) => /* @__PURE__ */ n(_e, { value: t.code, children: [
                t.name,
                t.code === q ? " (main)" : ""
              ] }, t.code)) }),
              x.map((t) => /* @__PURE__ */ e(ke, { value: t.code, className: "cm:grid cm:gap-4 cm:pt-2", children: t.code === k && /* @__PURE__ */ n(U, { children: [
                Q("subject", "Subject", "Hi {first_name|there}, something new for you"),
                Q("preheader", "Preview text", "Shown after the subject in the inbox", "Optional. Most inboxes show it next to the subject."),
                /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ e(
                  Qe,
                  {
                    fields: E,
                    values: { body: xe.body },
                    errors: L,
                    pathPrefix: `content.${k}`,
                    onChange: (a) => Z("body", String(a.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  Q("button_label", "Button text", "Shop now", "Optional. Leave empty for no button."),
                  Q("button_url", "Button link", "{store_url}", "https://…, /a-page, or a smart tag like {cart_url}.")
                ] })
              ] }) }, t.code))
            ] }),
            ee.length > 0 && /* @__PURE__ */ n("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: [
              "Unknown smart ",
              ee.length === 1 ? "tag" : "tags",
              ": ",
              ee.map((t) => `{${t}}`).join(", "),
              ". They will be sent as typed."
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ n(N, { children: [
            /* @__PURE__ */ e(b, { children: "Smart tags" }),
            /* @__PURE__ */ n(S, { children: [
              "Replaced for each customer. Click one to put it in the subject, preview text or button you were editing (or to copy it for the text). Add a fallback after a bar: ",
              "{first_name|there}",
              "."
            ] })
          ] }),
          /* @__PURE__ */ e(l, { children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: Object.entries(y).map(([t, a]) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              onMouseDown: (m) => m.preventDefault(),
              onClick: () => Pe(t),
              className: "cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-2 cm:rounded cm:px-2 cm:py-1 cm:text-left cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("code", { className: "cm:text-xs", children: `{${t}}` }),
                /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: a })
              ]
            }
          ) }, t)) }) })
        ] }),
        /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ n(N, { children: [
            /* @__PURE__ */ e(b, { children: "Preview" }),
            /* @__PURE__ */ n(S, { children: [
              "With the first matching customer",
              f ? ` (${f.to})` : "",
              ", in the language you are editing."
            ] })
          ] }),
          /* @__PURE__ */ n(l, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ e(h, { type: "button", variant: "outline", onClick: Ae, disabled: ue, children: ue ? "Rendering…" : f ? "Refresh preview" : "Show preview" }),
            f && /* @__PURE__ */ n(U, { children: [
              /* @__PURE__ */ n("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Subject:" }),
                " ",
                f.subject
              ] }),
              /* @__PURE__ */ e(
                h,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => ge(!0),
                  children: "Open full size"
                }
              ),
              /* @__PURE__ */ e(nt, { html: f.html })
            ] })
          ] })
        ] }),
        c.id && /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ e(h, { type: "button", variant: "ghost", size: "sm", onClick: () => R.post(o(`commerce/marketing/${c.id}/duplicate`)), children: "Duplicate" }),
          /* @__PURE__ */ e(
            h,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: () => window.confirm(`Delete "${c.name}"? Its results go too.`) && R.delete(o(`commerce/marketing/${c.id}`)),
              children: "Delete"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e(re, { open: Ee, onOpenChange: W, children: /* @__PURE__ */ n(ae, { children: [
      /* @__PURE__ */ n(le, { children: [
        /* @__PURE__ */ n(ie, { children: [
          'Send "',
          c.name,
          '"'
        ] }),
        /* @__PURE__ */ n(se, { children: [
          _ ? `${_.count.toLocaleString()} ${_.count === 1 ? "customer" : "customers"} match now.` : "",
          " The audience is counted again when sending starts; each customer gets it once."
        ] })
      ] }),
      /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(O, { htmlFor: "send_at", children: "Send at (optional)" }),
        /* @__PURE__ */ e(C, { id: "send_at", type: "datetime-local", value: B, onChange: (t) => Re(t.target.value) }),
        /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Empty: now. Emails go out in the background, in batches." }),
        /* @__PURE__ */ e($, { message: p("at") })
      ] }),
      /* @__PURE__ */ n(Te, { children: [
        /* @__PURE__ */ e(h, { variant: "outline", onClick: () => W(!1), children: "Not yet" }),
        /* @__PURE__ */ e(h, { onClick: () => R.post(o(`commerce/marketing/${c.id}/send`), B ? { at: new Date(B).toISOString() } : {}, {
          preserveScroll: !0,
          onSuccess: () => W(!1)
        }), children: B ? "Schedule" : "Send now" })
      ] })
    ] }) }),
    /* @__PURE__ */ e(re, { open: je, onOpenChange: ge, children: /* @__PURE__ */ n(ae, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ n(le, { children: [
        /* @__PURE__ */ n(ie, { children: [
          "Email preview",
          f ? `: ${f.subject}` : ""
        ] }),
        /* @__PURE__ */ e(se, { children: f ? `Rendered for ${f.to}.` : "" })
      ] }),
      f && /* @__PURE__ */ e("iframe", { title: "Email preview (full size)", srcDoc: f.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) })
  ] });
}
function tt({ def: c, value: x, currency: q, path: u, onChange: y }) {
  const { Input: D, Select: w, SelectContent: j, SelectItem: E, SelectTrigger: Y, SelectValue: I } = Ne;
  if (!c || c.input === "none") return /* @__PURE__ */ e("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (c.input === "select")
    return /* @__PURE__ */ n(w, { value: String(x ?? ""), onValueChange: y, children: [
      /* @__PURE__ */ e(Y, { "aria-label": c.label, children: /* @__PURE__ */ e(I, { placeholder: "Choose" }) }),
      /* @__PURE__ */ e(j, { children: (c.options ?? []).map((l) => /* @__PURE__ */ e(E, { value: l.value, children: l.label }, l.value)) })
    ] });
  if (c.input === "products" || c.input === "categories") {
    const l = { handle: u, type: "commerce_targets", config: { api: o("commerce/api/targets"), types: c.input === "products" ? ["product"] : ["term"] } }, N = (Array.isArray(x) ? x : []).map((b) => ({ ...b, type: c.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ e(Ue, { field: l, value: N, id: u.replace(/\W+/g, "-"), onChange: (b) => y((b ?? []).map((S) => ({ id: S.id, label: S.label }))) });
  }
  const v = c.input === "days" || c.input === "number" || c.input === "money";
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    c.input === "money" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: q }),
    /* @__PURE__ */ e(
      D,
      {
        "aria-label": c.label,
        type: v ? "number" : "text",
        min: v ? 0 : void 0,
        value: String(x ?? ""),
        onChange: (l) => y(v && l.target.value !== "" ? Number(l.target.value) : l.target.value)
      }
    ),
    c.input === "days" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: "days" })
  ] });
}
function nt({ html: c }) {
  const u = d.useRef(null), [y, D] = d.useState(0.45);
  return d.useEffect(() => {
    const w = u.current;
    if (!w) return;
    const j = () => D(Math.min(1, w.clientWidth / 640) || 0.45);
    j();
    const E = typeof ResizeObserver > "u" ? null : new ResizeObserver(j);
    return E?.observe(w), () => E?.disconnect();
  }, []), /* @__PURE__ */ e("div", { ref: u, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * y }, children: /* @__PURE__ */ e("iframe", { title: "Email preview", srcDoc: c, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${y})`, transformOrigin: "0 0" } }) });
}
export {
  lt as default
};
