import { i as te, d as He, u as Je, a as o, R as f, l as ye, j as c, b as e, P as We, F as Q, S as Qe, c as Ne, n as Ue, t as U, T as Ge } from "./main-BBueggeC.js";
import { I as k } from "./InputError-jU_A5cIt.js";
import { a as ce, u as Ke, g as Ye, d as we, i as Xe } from "./marketing-Bya9hWH-.js";
const Ze = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral" };
function at({ campaign: n, locales: x, mainLocale: q, rules: b, tags: $, triggers: O, templates: F, reachable: G, bodyFields: K, currency: Y, timezones: R = [] }) {
  const {
    Card: p,
    CardContent: l,
    CardHeader: y,
    CardTitle: v,
    CardDescription: w,
    Button: d,
    Input: N,
    Label: T,
    Switch: ne,
    Tabs: Se,
    TabsList: Ce,
    TabsTrigger: _e,
    TabsContent: ke,
    Select: P,
    SelectContent: A,
    SelectItem: E,
    SelectTrigger: V,
    SelectValue: z,
    Dialog: ae,
    DialogContent: re,
    DialogHeader: le,
    DialogTitle: ie,
    DialogDescription: se,
    DialogFooter: Te
  } = Ne, { router: j } = te, s = n.type === "automation", qe = s ? "commerce/marketing/automations" : "commerce/marketing/campaigns";
  He(), Je([
    { label: "Shop", href: o("commerce") },
    { label: "Marketing", href: o("commerce/marketing") },
    { label: s ? "Automations" : "Campaigns", href: o(qe) },
    { label: n.id ? n.name : "New" }
  ]);
  const X = te.useForm({
    name: n.name,
    trigger: n.trigger ?? "",
    delay: n.delay ?? "",
    voucher_code: n.voucher_code,
    audience: n.audience,
    content: n.content,
    quiet_hours: n.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: R[0] ?? "UTC" },
    frequency_cap: n.frequency_cap ?? { emails: 3, days: 7 }
  }), { data: a, setData: u, errors: I, processing: oe, isDirty: L } = X, [C, $e] = f.useState(q), [S, me] = f.useState(null), [je, de] = f.useState(!1), [g, De] = f.useState(null), [ue, he] = f.useState(!1), [Oe, ge] = f.useState(!1), [Fe, M] = f.useState(!1), [B, Ee] = f.useState(""), pe = f.useRef(null), H = O.find((t) => t.key === a.trigger), ve = n.id !== null && !L, Re = JSON.stringify(a.audience);
  f.useEffect(() => {
    if (!ce(a.audience, b)) return;
    de(!0);
    const t = setTimeout(() => {
      ye(o("commerce/marketing/audience"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: a.audience })
      }).then(me).catch(() => me(null)).finally(() => de(!1));
    }, 400);
    return () => clearTimeout(t);
  }, [Re]);
  const J = (t) => u("audience", t), fe = (t, r) => J({
    ...a.audience,
    rules: a.audience.rules.map((m, i) => i === t ? r.rule !== void 0 ? { rule: r.rule, value: we(b[r.rule]) } : { ...m, ...r } : m)
  }), Z = (t, r) => u("content", { ...a.content, [C]: { ...a.content[C], [t]: r } }), Pe = (t) => {
    const r = pe.current;
    if (r && document.body.contains(r.el)) {
      const { text: m, cursor: i } = Xe(r.el.value, t, r.el.selectionStart, r.el.selectionEnd);
      Z(r.part, m), requestAnimationFrame(() => {
        r.el.focus(), r.el.setSelectionRange(i, i);
      });
      return;
    }
    navigator.clipboard?.writeText(`{${t}}`).then(() => U.success(`Copied {${t}}. Paste it into the text.`), () => U.error(`Type {${t}} into the text.`));
  }, Ae = () => {
    const t = { preserveScroll: !0, onError: () => U.error("Check the highlighted fields.") };
    n.id ? X.put(o(`commerce/marketing/${n.id}`), t) : X.post(o(s ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), t);
  }, be = () => ({ content: a.content, audience: a.audience, voucher_code: a.voucher_code, locale: C, trigger: s ? a.trigger : void 0 }), Ve = () => {
    he(!0), ye(o("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(be())
    }).then(De).catch(() => U.error("The preview couldn't be made.")).finally(() => he(!1));
  }, ze = () => j.post(o("commerce/marketing/test"), be(), { preserveScroll: !0 }), Ie = (t) => {
    const r = F.find((m) => m.key === t);
    r && (L && !window.confirm("Replace the audience and texts with this template?") || u({ ...a, audience: r.audience, content: { ...a.content, ...r.content }, name: a.name || r.label }));
  }, Le = (t) => {
    const r = O.find((i) => i.key === t);
    if (!r) return;
    const m = L && !window.confirm(`Start from the "${r.label}" texts?`);
    u({ ...a, trigger: t, delay: r.delay.default, content: m ? a.content : { ...a.content, ...r.content } });
  }, xe = a.content[C] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, Me = Object.values(a.content).map((t) => `${t.subject} ${t.preheader} ${t.body} ${t.button_label} ${t.button_url}`).join(" "), ee = Ke(Me, Object.keys($)), h = (t) => I[t], W = (t, r, m, i) => {
    const _ = `content.${C}.${t}`;
    return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ e(T, { htmlFor: _, children: r }),
      /* @__PURE__ */ e(
        N,
        {
          id: _,
          value: xe[t],
          placeholder: m,
          "aria-invalid": h(_) ? !0 : void 0,
          onFocus: (D) => {
            pe.current = { part: t, el: D.target };
          },
          onChange: (D) => Z(t, D.target.value)
        }
      ),
      i && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: i }),
      /* @__PURE__ */ e(k, { message: h(_) })
    ] });
  };
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ e(
      We,
      {
        title: n.id ? n.name : s ? "New automation" : "New campaign",
        description: s ? "Sent by itself to each customer the trigger finds, while it is on." : "Sent once, to the customers who match the audience and accept marketing.",
        actions: /* @__PURE__ */ c(Q, { children: [
          n.id && /* @__PURE__ */ e(Qe, { tone: Ze[n.status] ?? "neutral", children: n.status }),
          n.id && s && /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e(
              ne,
              {
                checked: n.status === "active",
                disabled: L,
                "aria-label": "Automation on",
                onCheckedChange: (t) => j.post(o(`commerce/marketing/${n.id}/status`), { active: t }, { preserveScroll: !0 })
              }
            ),
            n.status === "active" ? "On" : "Off"
          ] }),
          n.id && n.sent_count > 0 && /* @__PURE__ */ e(d, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(te.Link, { href: o(`commerce/marketing/${n.id}`), children: "Results" }) }),
          /* @__PURE__ */ e(d, { variant: "outline", onClick: ze, children: "Send me a test" }),
          /* @__PURE__ */ e(d, { onClick: Ae, disabled: oe, children: oe ? "Saving…" : "Save" }),
          !s && /* @__PURE__ */ e(d, { variant: "default", disabled: !ve, title: ve ? void 0 : "Save first", onClick: () => M(!0), children: "Send…" })
        ] })
      }
    ),
    n.status === "scheduled" && n.scheduled_at && /* @__PURE__ */ c("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ c("span", { children: [
        "Scheduled for ",
        new Date(n.scheduled_at).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" }),
        ". Changes you save go out with it."
      ] }),
      /* @__PURE__ */ e(d, { size: "sm", variant: "outline", onClick: () => j.post(o(`commerce/marketing/${n.id}/unschedule`), {}, { preserveScroll: !0 }), children: "Back to draft" })
    ] }),
    I.campaign && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: I.campaign }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        F.length > 0 && /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ c(y, { children: [
            /* @__PURE__ */ e(v, { children: "Start from" }),
            /* @__PURE__ */ e(w, { children: "A template fills in the audience and the texts. You can change everything." })
          ] }),
          /* @__PURE__ */ e(l, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: F.map((t) => /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onClick: () => Ie(t.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-sm cm:font-medium", children: t.label }),
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: t.description })
              ]
            },
            t.key
          )) })
        ] }),
        /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ e(y, { children: /* @__PURE__ */ e(v, { children: "Details" }) }),
          /* @__PURE__ */ c(l, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(T, { htmlFor: "name", children: "Name" }),
              /* @__PURE__ */ e(
                N,
                {
                  id: "name",
                  value: a.name,
                  placeholder: s ? "Abandoned cart reminder" : "May newsletter",
                  onChange: (t) => u("name", t.target.value)
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Only staff see it." }),
              /* @__PURE__ */ e(k, { message: h("name") })
            ] }),
            s && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(T, { htmlFor: "trigger", children: "When" }),
                /* @__PURE__ */ c(P, { value: a.trigger, onValueChange: Le, children: [
                  /* @__PURE__ */ e(V, { id: "trigger", children: /* @__PURE__ */ e(z, { placeholder: "Choose a trigger" }) }),
                  /* @__PURE__ */ e(A, { children: O.map((t) => /* @__PURE__ */ e(E, { value: t.key, children: t.label }, t.key)) })
                ] }),
                H && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: H.description }),
                /* @__PURE__ */ e(k, { message: h("trigger") })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(T, { htmlFor: "delay", children: H?.delay.label ?? "Delay" }),
                /* @__PURE__ */ e(
                  N,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: H?.delay.unit === "percent" ? 90 : void 0,
                    value: a.delay,
                    className: "cm:max-w-32",
                    onChange: (t) => u("delay", t.target.value)
                  }
                ),
                /* @__PURE__ */ e(k, { message: h("delay") })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(T, { htmlFor: "voucher_code", children: "Voucher code (optional)" }),
              /* @__PURE__ */ e(
                N,
                {
                  id: "voucher_code",
                  value: a.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (t) => u("voucher_code", t.target.value)
                }
              ),
              /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                "Shown where the text has ",
                "{voucher_code}",
                ". Create the voucher in Shop → Vouchers."
              ] })
            ] })
          ] })
        ] }),
        s && /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ c(y, { children: [
            /* @__PURE__ */ e(v, { children: "Sending" }),
            /* @__PURE__ */ e(w, { children: "Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended)." })
          ] }),
          /* @__PURE__ */ c(l, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(
                  ne,
                  {
                    checked: a.quiet_hours.enabled,
                    "aria-label": "Quiet hours",
                    onCheckedChange: (t) => u("quiet_hours", { ...a.quiet_hours, enabled: t })
                  }
                ),
                "Don't send at night"
              ] }),
              a.quiet_hours.enabled && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: "No emails from" }),
                /* @__PURE__ */ e(
                  N,
                  {
                    type: "time",
                    "aria-label": "Quiet from",
                    className: "cm:w-28",
                    value: a.quiet_hours.start,
                    onChange: (t) => u("quiet_hours", { ...a.quiet_hours, start: t.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: "to" }),
                /* @__PURE__ */ e(
                  N,
                  {
                    type: "time",
                    "aria-label": "Quiet until",
                    className: "cm:w-28",
                    value: a.quiet_hours.end,
                    onChange: (t) => u("quiet_hours", { ...a.quiet_hours, end: t.target.value })
                  }
                ),
                /* @__PURE__ */ c(P, { value: a.quiet_hours.timezone, onValueChange: (t) => u("quiet_hours", { ...a.quiet_hours, timezone: t }), children: [
                  /* @__PURE__ */ e(V, { className: "cm:w-48", "aria-label": "Timezone", children: /* @__PURE__ */ e(z, {}) }),
                  /* @__PURE__ */ e(A, { children: Array.from(/* @__PURE__ */ new Set([a.quiet_hours.timezone, ...R])).map((t) => /* @__PURE__ */ e(E, { value: t, children: t.replace("_", " ") }, t)) })
                ] })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Emails due at night wait until the morning." }),
              /* @__PURE__ */ e(k, { message: h("quiet_hours.start") ?? h("quiet_hours.end") ?? h("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ e(T, { children: "Frequency cap" }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e("span", { children: "Skip customers who got" }),
                /* @__PURE__ */ e(
                  N,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": "Emails",
                    className: "cm:w-20",
                    value: a.frequency_cap.emails,
                    onChange: (t) => u("frequency_cap", { ...a.frequency_cap, emails: t.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: "marketing emails in the last" }),
                /* @__PURE__ */ e(
                  N,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": "Days",
                    className: "cm:w-20",
                    value: a.frequency_cap.days,
                    onChange: (t) => u("frequency_cap", { ...a.frequency_cap, days: t.target.value })
                  }
                ),
                /* @__PURE__ */ e("span", { children: "days" })
              ] }),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Counts every campaign and automation. 0 turns it off." }),
              /* @__PURE__ */ e(k, { message: h("frequency_cap.emails") ?? h("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ c(y, { children: [
            /* @__PURE__ */ e(v, { children: "Audience" }),
            /* @__PURE__ */ e(w, { children: s ? "Optional: only customers who also match these rules get it." : `Customers who accept marketing (${G.toLocaleString()}), narrowed by these rules.` })
          ] }),
          /* @__PURE__ */ c(l, { className: "cm:grid cm:gap-3", children: [
            a.audience.rules.length > 1 && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              "Match",
              /* @__PURE__ */ c(P, { value: a.audience.match, onValueChange: (t) => J({ ...a.audience, match: t }), children: [
                /* @__PURE__ */ e(V, { className: "cm:w-28", "aria-label": "Match", children: /* @__PURE__ */ e(z, {}) }),
                /* @__PURE__ */ c(A, { children: [
                  /* @__PURE__ */ e(E, { value: "all", children: "all rules" }),
                  /* @__PURE__ */ e(E, { value: "any", children: "any rule" })
                ] })
              ] })
            ] }),
            a.audience.rules.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: s ? "No extra rules: everyone the trigger finds." : "No rules: everyone who accepts marketing." }),
            a.audience.rules.map((t, r) => {
              const m = b[t.rule];
              return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ c(P, { value: t.rule, onValueChange: (i) => fe(r, { rule: i }), children: [
                  /* @__PURE__ */ e(V, { "aria-label": "Rule", children: /* @__PURE__ */ e(z, { placeholder: "Choose a rule" }) }),
                  /* @__PURE__ */ e(A, { children: Ye(b).map(([i, _]) => /* @__PURE__ */ c(f.Fragment, { children: [
                    /* @__PURE__ */ e("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: i }),
                    _.map(([D, Be]) => /* @__PURE__ */ e(E, { value: D, children: Be.label }, D))
                  ] }, i)) })
                ] }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ e(et, { def: m, value: t.value, currency: Y, path: `audience.rules.${r}.value`, onChange: (i) => fe(r, { value: i }) }),
                  /* @__PURE__ */ e(k, { message: h(`audience.rules.${r}.value`) ?? h(`audience.rules.${r}.rule`) })
                ] }),
                /* @__PURE__ */ e(
                  d,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "sm",
                    "aria-label": "Remove rule",
                    onClick: () => J({ ...a.audience, rules: a.audience.rules.filter((i, _) => _ !== r) }),
                    children: "Remove"
                  }
                )
              ] }, r);
            }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ e(
                d,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => J({ ...a.audience, rules: [...a.audience.rules, { rule: "no_order_for_days", value: we(b.no_order_for_days) }] }),
                  children: "Add rule"
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-sm", "aria-live": "polite", children: s && a.audience.rules.length === 0 ? null : ce(a.audience, b) ? je || S === null ? /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Counting…" }) : /* @__PURE__ */ c(Q, { children: [
                /* @__PURE__ */ e("strong", { children: S.count.toLocaleString() }),
                " ",
                S.count === 1 ? "customer matches" : "customers match",
                s ? " these rules now" : ""
              ] }) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Fill in the rules to see who matches." }) })
            ] }),
            S && S.sample.length > 0 && ce(a.audience, b) && !(s && a.audience.rules.length === 0) && /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              "For example: ",
              S.sample.map((t) => t.name || t.email).join(", ")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ c(y, { children: [
            /* @__PURE__ */ e(v, { children: "Email" }),
            /* @__PURE__ */ c(w, { children: [
              "Each customer gets it in their language; empty parts use ",
              x.find((t) => t.code === q)?.name ?? q,
              "."
            ] })
          ] }),
          /* @__PURE__ */ c(l, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c(Se, { value: C, onValueChange: $e, children: [
              x.length > 1 && /* @__PURE__ */ e(Ce, { children: x.map((t) => /* @__PURE__ */ c(_e, { value: t.code, children: [
                t.name,
                t.code === q ? " (main)" : ""
              ] }, t.code)) }),
              x.map((t) => /* @__PURE__ */ e(ke, { value: t.code, className: "cm:grid cm:gap-4 cm:pt-2", children: t.code === C && /* @__PURE__ */ c(Q, { children: [
                W("subject", "Subject", "Hi {first_name|there}, something new for you"),
                W("preheader", "Preview text", "Shown after the subject in the inbox", "Optional. Most inboxes show it next to the subject."),
                /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ e(
                  Ue,
                  {
                    fields: K,
                    values: { body: xe.body },
                    errors: I,
                    pathPrefix: `content.${C}`,
                    onChange: (r) => Z("body", String(r.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  W("button_label", "Button text", "Shop now", "Optional. Leave empty for no button."),
                  W("button_url", "Button link", "{store_url}", "https://…, /a-page, or a smart tag like {cart_url}.")
                ] })
              ] }) }, t.code))
            ] }),
            ee.length > 0 && /* @__PURE__ */ c("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: [
              "Unknown smart ",
              ee.length === 1 ? "tag" : "tags",
              ": ",
              ee.map((t) => `{${t}}`).join(", "),
              ". They will be sent as typed."
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ c(y, { children: [
            /* @__PURE__ */ e(v, { children: "Smart tags" }),
            /* @__PURE__ */ c(w, { children: [
              "Replaced for each customer. Click one to put it in the subject, preview text or button you were editing (or to copy it for the text). Add a fallback after a bar: ",
              "{first_name|there}",
              "."
            ] })
          ] }),
          /* @__PURE__ */ e(l, { children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: Object.entries($).map(([t, r]) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onMouseDown: (m) => m.preventDefault(),
              onClick: () => Pe(t),
              className: "cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-2 cm:rounded cm:px-2 cm:py-1 cm:text-left cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("code", { className: "cm:text-xs", children: `{${t}}` }),
                /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: r })
              ]
            }
          ) }, t)) }) })
        ] }),
        /* @__PURE__ */ c(p, { children: [
          /* @__PURE__ */ c(y, { children: [
            /* @__PURE__ */ e(v, { children: "Preview" }),
            /* @__PURE__ */ c(w, { children: [
              "With the first matching customer",
              g ? ` (${g.to})` : "",
              ", in the language you are editing."
            ] })
          ] }),
          /* @__PURE__ */ c(l, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ e(d, { type: "button", variant: "outline", onClick: Ve, disabled: ue, children: ue ? "Rendering…" : g ? "Refresh preview" : "Show preview" }),
            g && /* @__PURE__ */ c(Q, { children: [
              /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Subject:" }),
                " ",
                g.subject
              ] }),
              /* @__PURE__ */ e(
                d,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => ge(!0),
                  children: "Open full size"
                }
              ),
              /* @__PURE__ */ e("iframe", { title: "Email preview", srcDoc: g.html, sandbox: "", className: "cm:h-[32rem] cm:w-full cm:rounded-md cm:border cm:bg-white" })
            ] })
          ] })
        ] }),
        n.id && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ e(d, { type: "button", variant: "ghost", size: "sm", onClick: () => j.post(o(`commerce/marketing/${n.id}/duplicate`)), children: "Duplicate" }),
          /* @__PURE__ */ e(
            d,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: () => window.confirm(`Delete "${n.name}"? Its results go too.`) && j.delete(o(`commerce/marketing/${n.id}`)),
              children: "Delete"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e(ae, { open: Fe, onOpenChange: M, children: /* @__PURE__ */ c(re, { children: [
      /* @__PURE__ */ c(le, { children: [
        /* @__PURE__ */ c(ie, { children: [
          'Send "',
          n.name,
          '"'
        ] }),
        /* @__PURE__ */ c(se, { children: [
          S ? `${S.count.toLocaleString()} ${S.count === 1 ? "customer" : "customers"} match now.` : "",
          " The audience is counted again when sending starts; each customer gets it once."
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(T, { htmlFor: "send_at", children: "Send at (optional)" }),
        /* @__PURE__ */ e(N, { id: "send_at", type: "datetime-local", value: B, onChange: (t) => Ee(t.target.value) }),
        /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Empty: now. Emails go out in the background, in batches." }),
        /* @__PURE__ */ e(k, { message: h("at") })
      ] }),
      /* @__PURE__ */ c(Te, { children: [
        /* @__PURE__ */ e(d, { variant: "outline", onClick: () => M(!1), children: "Not yet" }),
        /* @__PURE__ */ e(d, { onClick: () => j.post(o(`commerce/marketing/${n.id}/send`), B ? { at: new Date(B).toISOString() } : {}, {
          preserveScroll: !0,
          onSuccess: () => M(!1)
        }), children: B ? "Schedule" : "Send now" })
      ] })
    ] }) }),
    /* @__PURE__ */ e(ae, { open: Oe, onOpenChange: ge, children: /* @__PURE__ */ c(re, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ c(le, { children: [
        /* @__PURE__ */ c(ie, { children: [
          "Email preview",
          g ? `: ${g.subject}` : ""
        ] }),
        /* @__PURE__ */ e(se, { children: g ? `Rendered for ${g.to}.` : "" })
      ] }),
      g && /* @__PURE__ */ e("iframe", { title: "Email preview (full size)", srcDoc: g.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) })
  ] });
}
function et({ def: n, value: x, currency: q, path: b, onChange: $ }) {
  const { Input: O, Select: F, SelectContent: G, SelectItem: K, SelectTrigger: Y, SelectValue: R } = Ne;
  if (!n || n.input === "none") return /* @__PURE__ */ e("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (n.input === "select")
    return /* @__PURE__ */ c(F, { value: String(x ?? ""), onValueChange: $, children: [
      /* @__PURE__ */ e(Y, { "aria-label": n.label, children: /* @__PURE__ */ e(R, { placeholder: "Choose" }) }),
      /* @__PURE__ */ e(G, { children: (n.options ?? []).map((l) => /* @__PURE__ */ e(K, { value: l.value, children: l.label }, l.value)) })
    ] });
  if (n.input === "products" || n.input === "categories") {
    const l = { handle: b, type: "commerce_targets", config: { api: o("commerce/api/targets"), types: n.input === "products" ? ["product"] : ["term"] } }, y = (Array.isArray(x) ? x : []).map((v) => ({ ...v, type: n.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ e(Ge, { field: l, value: y, id: b.replace(/\W+/g, "-"), onChange: (v) => $((v ?? []).map((w) => ({ id: w.id, label: w.label }))) });
  }
  const p = n.input === "days" || n.input === "number" || n.input === "money";
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    n.input === "money" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: q }),
    /* @__PURE__ */ e(
      O,
      {
        "aria-label": n.label,
        type: p ? "number" : "text",
        min: p ? 0 : void 0,
        value: String(x ?? ""),
        onChange: (l) => $(p && l.target.value !== "" ? Number(l.target.value) : l.target.value)
      }
    ),
    n.input === "days" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: "days" })
  ] });
}
export {
  at as default
};
