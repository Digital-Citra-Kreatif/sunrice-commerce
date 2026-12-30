import { R as i, t as e, j as c, c as te, b as t, y as tt, i as oe, d as nt, u as ct, a as b, e as rt, f as at, P as st, F as ee, S as it, h as lt, z as ot, B as mt, v as Re, k as me, T as dt } from "./main-L0lbGzb1.js";
import { I as F } from "./InputError-DeYxoI9t.js";
import { u as ut } from "./following-1LduKkgp.js";
import { g as ht, u as gt, s as pt, M as ft, a as vt, d as Ee, b as de, i as bt } from "./MissedNotice-BlVUK3A5.js";
function xt({ tags: r, onPick: p }) {
  const { Card: _, CardContent: d, CardHeader: f, CardTitle: x, CardDescription: y } = te, [D, O] = i.useState(null), [H, P] = i.useState(""), u = i.useRef(null);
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
      o !== "failed" && (O({ tag: l, result: o }), P(o === "inserted" ? e(":tag inserted.", { tag: `{${l}}` }) : e("Copied :tag. Paste it into the text.", { tag: `{${l}}` })), u.current && clearTimeout(u.current), u.current = setTimeout(() => O(null), 1800));
    });
  };
  return /* @__PURE__ */ c(_, { "data-smart-tags": !0, children: [
    /* @__PURE__ */ c(f, { children: [
      /* @__PURE__ */ t(x, { children: e("Smart tags") }),
      /* @__PURE__ */ t(y, { children: e("Replaced for each customer. Click one to insert it at the cursor, or to copy it for the email text.") })
    ] }),
    /* @__PURE__ */ c(d, { className: "cm:grid cm:gap-4", children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-1", children: ht(r).map(([l, o]) => /* @__PURE__ */ c("section", { "aria-labelledby": `smart-tags-${l}`, className: "cm:grid cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ t("h3", { id: `smart-tags-${l}`, className: "cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: m[l] ?? l }),
        /* @__PURE__ */ t("ul", { className: "cm:-mx-2 cm:grid", children: o.map(([v, R]) => {
          const L = D?.tag === v ? D.result : null;
          return /* @__PURE__ */ t("li", { children: /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "data-smart-tag": v,
              onMouseDown: (ne) => ne.preventDefault(),
              onClick: () => C(v),
              className: "cm:relative cm:grid cm:w-full cm:justify-items-start cm:gap-0.5 cm:rounded-md cm:px-2 cm:py-1 cm:text-left cm:transition-colors cm:hover:bg-muted cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-muted/60 cm:px-1.5 cm:py-px cm:font-mono cm:text-xs cm:leading-4 cm:text-foreground", children: `{${v}}` }),
                /* @__PURE__ */ t("span", { className: "cm:text-xs cm:leading-4 cm:text-muted-foreground", children: e(R) }),
                L && /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:absolute cm:top-1 cm:right-1 cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-card cm:px-1.5 cm:py-px cm:text-xs cm:leading-4 cm:font-medium cm:whitespace-nowrap cm:text-emerald-700 cm:shadow-sm cm:ring-1 cm:ring-emerald-600/20 cm:dark:text-emerald-400", children: [
                  /* @__PURE__ */ t(tt, { className: "cm:size-3.5" }),
                  L === "inserted" ? e("Inserted") : e("Copied")
                ] })
              ]
            }
          ) }, v);
        }) })
      ] }, l)) }),
      /* @__PURE__ */ c("p", { className: "cm:rounded-md cm:bg-muted/60 cm:px-3 cm:py-2 cm:text-xs cm:leading-5 cm:text-muted-foreground", children: [
        e("Tip: add a fallback for empty values after a bar:"),
        " ",
        /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-background cm:px-1 cm:font-mono cm:text-foreground", children: $ })
      ] }),
      /* @__PURE__ */ t("p", { className: "cm:sr-only", "aria-live": "polite", children: H })
    ] })
  ] });
}
function yt(r, p) {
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
const je = 80, wt = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral", missed: "warning" };
function qt({ campaign: r, locales: p, mainLocale: _, rules: d, tags: f, triggers: x, templates: y, reachable: D, bodyFields: O, currency: H, timezones: P = [] }) {
  const {
    Card: u,
    CardContent: m,
    CardHeader: $,
    CardTitle: C,
    CardDescription: l,
    Button: o,
    Input: v,
    Label: R,
    Switch: L,
    Tabs: ne,
    TabsList: Fe,
    TabsTrigger: Pe,
    TabsContent: ze,
    Select: W,
    SelectContent: B,
    SelectItem: V,
    SelectTrigger: U,
    SelectValue: G,
    Dialog: ue,
    DialogContent: he,
    DialogHeader: ge,
    DialogTitle: pe,
    DialogDescription: fe,
    DialogFooter: Ie
  } = te, { router: z } = oe, h = r.type === "automation", He = h ? "commerce/marketing/automations" : "commerce/marketing/campaigns", { timezone_label: ve } = nt();
  ct([
    { label: e("Shop"), href: b("commerce") },
    { label: e("Marketing"), href: b("commerce/marketing") },
    { label: h ? e("Automations") : e("Campaigns"), href: b(He) },
    { label: r.id ? r.name : e("New") }
  ]);
  const Le = te.useUnsavedChanges, be = {
    name: r.name,
    trigger: r.trigger ?? "",
    delay: r.delay ?? "",
    voucher_code: r.voucher_code,
    audience: r.audience,
    content: r.content,
    quiet_hours: r.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: P[0] ?? e("UTC") },
    frequency_cap: r.frequency_cap ?? { emails: 3, days: 7 }
  }, A = oe.useForm(be), J = rt(A, be, r.version, (n) => n.campaign?.version), { data: a, setData: w, errors: Q, processing: ce, isDirty: E } = A, [j, Ve] = i.useState(_), [T, xe] = i.useState(null), [Ae, ye] = i.useState(!1), [k, Me] = i.useState(null), [we, Ne] = i.useState(!1), [We, Se] = i.useState(!1), [Be, M] = i.useState(!1), [Y, Ce] = i.useState(""), [re, Ue] = at(), ke = i.useRef(null), K = x.find((n) => n.key === a.trigger), _e = r.id !== null && !E, Ge = ut(JSON.stringify(a.audience), ce, 400, async () => {
    de(a.audience, d) && (ye(!0), await Re(b("commerce/marketing/audience"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audience: a.audience })
    }).then(xe).catch(() => xe(null)).finally(() => ye(!1)));
  }), Z = (n) => w("audience", n), Te = (n, s) => Z({
    ...a.audience,
    rules: a.audience.rules.map((S, g) => g === n ? s.rule !== void 0 ? { rule: s.rule, value: Ee(d[s.rule]) } : { ...S, ...s } : S)
  }), ae = (n, s) => w("content", { ...a.content, [j]: { ...a.content[j], [n]: s } }), Je = (n) => {
    const s = ke.current;
    if (s && document.body.contains(s.el)) {
      const { text: g, cursor: q } = bt(s.el.value, n, s.el.selectionStart, s.el.selectionEnd);
      return ae(s.part, g), requestAnimationFrame(() => {
        s.el.focus(), s.el.setSelectionRange(q, q);
      }), Promise.resolve("inserted");
    }
    const S = () => (me.error(e("Type :tag into the text.", { tag: `{${n}}` })), "failed");
    return navigator.clipboard ? navigator.clipboard.writeText(`{${n}}`).then(() => "copied", S) : Promise.resolve(S());
  }, qe = i.useRef(null), $e = yt(qe, je), se = i.useRef(!1), ie = () => {
    if (se.current) return;
    se.current = !0, A.transform((s) => ({ ...s, version: J.version() }));
    const n = { preserveScroll: !0, onSuccess: J.saved, onError: (s) => {
      J.refused(s), s.version || me.error(e("Check the highlighted fields."));
    }, onFinish: () => {
      se.current = !1;
    } };
    Ge(() => r.id ? A.put(b(`commerce/marketing/${r.id}`), n) : A.post(b(h ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), n));
  };
  Le(E, ie);
  const De = () => ({ content: a.content, audience: a.audience, voucher_code: a.voucher_code, locale: j, trigger: h ? a.trigger : void 0 }), Qe = () => {
    Ne(!0), Re(b("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(De())
    }).then(Me).catch(() => me.error(e("The preview couldn't be made."))).finally(() => Ne(!1));
  }, Ye = () => z.post(b("commerce/marketing/test"), De(), { preserveScroll: !0 }), Ke = async (n) => {
    const s = y.find((S) => S.key === n);
    s && (E && !await re({ title: e("Replace the audience and texts with this template?"), description: e("What you wrote here is replaced."), confirmLabel: e("Replace") }) || w({ ...a, audience: s.audience, content: { ...a.content, ...s.content }, name: a.name || s.label }));
  }, Ze = async (n) => {
    const s = x.find((g) => g.key === n);
    if (!s) return;
    const S = E && !await re({ title: e('Start from the ":name" texts?', { name: s.label }), description: e("Your texts are replaced with its texts."), confirmLabel: e("Use its texts"), cancelLabel: e("Keep my texts") });
    w({ ...a, trigger: n, delay: s.delay.default, content: S ? a.content : { ...a.content, ...s.content } });
  }, Oe = a.content[j] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, Xe = Object.values(a.content).map((n) => `${n.subject} ${n.preheader} ${n.body} ${n.button_label} ${n.button_url}`).join(" "), le = gt(Xe, Object.keys(f)), N = (n) => Q[n], X = (n, s, S, g) => {
    const q = `content.${j}.${n}`;
    return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ t(R, { htmlFor: q, children: s }),
      /* @__PURE__ */ t(
        v,
        {
          id: q,
          value: Oe[n],
          placeholder: S,
          "aria-invalid": N(q) ? !0 : void 0,
          onFocus: (I) => {
            ke.current = { part: n, el: I.target };
          },
          onChange: (I) => ae(n, I.target.value)
        }
      ),
      g && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: g }),
      /* @__PURE__ */ t(F, { message: N(q) })
    ] });
  };
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(
      st,
      {
        title: r.id ? r.name : h ? e("New automation") : e("New campaign"),
        description: h ? e("Sent by itself to each customer the trigger finds, while it is on.") : e("Sent once, to the customers who match the audience and accept marketing."),
        actions: /* @__PURE__ */ c(ee, { children: [
          r.id && /* @__PURE__ */ t(it, { tone: wt[r.status] ?? "neutral", children: pt(r.status) }),
          r.id && h && /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ t(
              L,
              {
                checked: r.status === "active",
                disabled: E,
                "aria-label": e("Automation on"),
                onCheckedChange: (n) => z.post(b(`commerce/marketing/${r.id}/status`), { active: n }, { preserveScroll: !0 })
              }
            ),
            r.status === "active" ? e("Switched on") : e("Switched off")
          ] }),
          r.id && r.sent_count > 0 && /* @__PURE__ */ t(o, { variant: "outline", asChild: !0, children: /* @__PURE__ */ t(oe.Link, { href: b(`commerce/marketing/${r.id}`), children: e("Results") }) }),
          /* @__PURE__ */ t(o, { variant: "outline", onClick: Ye, children: e("Send me a test") }),
          /* @__PURE__ */ t(o, { onClick: ie, disabled: ce, children: ce ? e("Saving…") : e("Save") }),
          !h && /* @__PURE__ */ t(o, { variant: "default", disabled: !_e, title: _e ? void 0 : e("Save first"), onClick: () => M(!0), children: e("Send…") })
        ] })
      }
    ),
    J.notice(ie),
    r.status === "scheduled" && r.scheduled_at && /* @__PURE__ */ c("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ t("span", { children: e("Scheduled for :date. Changes you save go out with it.", { date: lt(r.scheduled_at) }) }),
      /* @__PURE__ */ t(o, { size: "sm", variant: "outline", onClick: () => z.post(b(`commerce/marketing/${r.id}/unschedule`), {}, { preserveScroll: !0 }), children: e("Back to draft") })
    ] }),
    r.status === "missed" && /* @__PURE__ */ t(
      ft,
      {
        id: r.id,
        name: r.name,
        due: r.scheduled_at,
        graceMinutes: r.grace_minutes ?? null,
        disabled: E,
        onReschedule: () => {
          Ce(""), M(!0);
        }
      }
    ),
    Q.campaign && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: Q.campaign }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        y.length > 0 && /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c($, { children: [
            /* @__PURE__ */ t(C, { children: e("Start from") }),
            /* @__PURE__ */ t(l, { children: e("A template fills in the audience and the texts. You can change everything.") })
          ] }),
          /* @__PURE__ */ t(m, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: y.map((n) => /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onClick: () => Ke(n.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ t("span", { className: "cm:block cm:text-sm cm:font-medium", children: n.label }),
                /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: n.description })
              ]
            },
            n.key
          )) })
        ] }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ t($, { children: /* @__PURE__ */ t(C, { children: e("Details") }) }),
          /* @__PURE__ */ c(m, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(R, { htmlFor: "name", children: e("Name") }),
              /* @__PURE__ */ t(
                v,
                {
                  id: "name",
                  value: a.name,
                  placeholder: h ? e("Abandoned cart reminder") : e("May newsletter"),
                  onChange: (n) => w("name", n.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Only staff see it.") }),
              /* @__PURE__ */ t(F, { message: N("name") })
            ] }),
            h && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(R, { htmlFor: "trigger", children: e("When") }),
                /* @__PURE__ */ c(W, { value: a.trigger, onValueChange: Ze, children: [
                  /* @__PURE__ */ t(U, { id: "trigger", children: /* @__PURE__ */ t(G, { placeholder: e("Choose a trigger") }) }),
                  /* @__PURE__ */ t(B, { children: x.map((n) => /* @__PURE__ */ t(V, { value: n.key, children: n.label }, n.key)) })
                ] }),
                K && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: K.description }),
                /* @__PURE__ */ t(F, { message: N("trigger") })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(R, { htmlFor: "delay", children: K?.delay.label ?? e("Delay") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: K?.delay.unit === "percent" ? 90 : void 0,
                    value: a.delay,
                    className: "cm:max-w-32",
                    onChange: (n) => w("delay", n.target.value)
                  }
                ),
                /* @__PURE__ */ t(F, { message: N("delay") })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(R, { htmlFor: "voucher_code", children: e("Voucher code (optional)") }),
              /* @__PURE__ */ t(
                v,
                {
                  id: "voucher_code",
                  value: a.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (n) => w("voucher_code", n.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Shown where the text has :tag. Create the voucher in Shop → Vouchers.", { tag: "{voucher_code}" }) })
            ] })
          ] })
        ] }),
        h && /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c($, { children: [
            /* @__PURE__ */ t(C, { children: e("Sending rules") }),
            /* @__PURE__ */ t(l, { children: e("Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended).") })
          ] }),
          /* @__PURE__ */ c(m, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t(
                  L,
                  {
                    checked: a.quiet_hours.enabled,
                    "aria-label": e("Quiet hours"),
                    onCheckedChange: (n) => w("quiet_hours", { ...a.quiet_hours, enabled: n })
                  }
                ),
                e("Don't send at night")
              ] }),
              a.quiet_hours.enabled && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("No emails from") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    type: "time",
                    "aria-label": e("Quiet from"),
                    className: "cm:w-36",
                    value: a.quiet_hours.start,
                    onChange: (n) => w("quiet_hours", { ...a.quiet_hours, start: n.target.value })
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
                    onChange: (n) => w("quiet_hours", { ...a.quiet_hours, end: n.target.value })
                  }
                ),
                /* @__PURE__ */ c(W, { value: a.quiet_hours.timezone, onValueChange: (n) => w("quiet_hours", { ...a.quiet_hours, timezone: n }), children: [
                  /* @__PURE__ */ t(U, { className: "cm:w-48", "aria-label": e("Timezone"), children: /* @__PURE__ */ t(G, {}) }),
                  /* @__PURE__ */ t(B, { children: Array.from(/* @__PURE__ */ new Set([a.quiet_hours.timezone, ...P])).map((n) => /* @__PURE__ */ t(V, { value: n, children: n.replace("_", " ") }, n)) })
                ] })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Emails due at night wait until the morning.") }),
              /* @__PURE__ */ t(F, { message: N("quiet_hours.start") ?? N("quiet_hours.end") ?? N("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ t(R, { children: e("Frequency cap") }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("Skip customers who got") }),
                /* @__PURE__ */ t(
                  v,
                  {
                    type: "number",
                    min: 0,
                    "aria-label": e("Emails"),
                    className: "cm:w-20",
                    value: a.frequency_cap.emails,
                    onChange: (n) => w("frequency_cap", { ...a.frequency_cap, emails: n.target.value })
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
                    onChange: (n) => w("frequency_cap", { ...a.frequency_cap, days: n.target.value })
                  }
                ),
                /* @__PURE__ */ t("span", { children: e("days") })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Counts every campaign and automation. 0 turns it off.") }),
              /* @__PURE__ */ t(F, { message: N("frequency_cap.emails") ?? N("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c($, { children: [
            /* @__PURE__ */ t(C, { children: e("Audience") }),
            /* @__PURE__ */ t(l, { children: h ? e("Optional: only customers who also match these rules get it.") : e("Customers who accept marketing (:count), narrowed by these rules.", { count: D.toLocaleString() }) })
          ] }),
          /* @__PURE__ */ c(m, { className: "cm:grid cm:gap-3", children: [
            a.audience.rules.length > 1 && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              e("Match"),
              /* @__PURE__ */ c(W, { value: a.audience.match, onValueChange: (n) => Z({ ...a.audience, match: n }), children: [
                /* @__PURE__ */ t(U, { className: "cm:w-28", "aria-label": e("Match"), children: /* @__PURE__ */ t(G, {}) }),
                /* @__PURE__ */ c(B, { children: [
                  /* @__PURE__ */ t(V, { value: "all", children: e("all rules") }),
                  /* @__PURE__ */ t(V, { value: "any", children: e("any rule") })
                ] })
              ] })
            ] }),
            a.audience.rules.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: h ? e("No extra rules: everyone the trigger finds.") : e("No rules: everyone who accepts marketing.") }),
            a.audience.rules.map((n, s) => {
              const S = d[n.rule];
              return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ c(W, { value: n.rule, onValueChange: (g) => Te(s, { rule: g }), children: [
                  /* @__PURE__ */ t(U, { "aria-label": e("Rule"), children: /* @__PURE__ */ t(G, { placeholder: e("Choose a rule") }) }),
                  /* @__PURE__ */ t(B, { children: vt(d).map(([g, q]) => /* @__PURE__ */ c(i.Fragment, { children: [
                    /* @__PURE__ */ t("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: g }),
                    q.map(([I, et]) => /* @__PURE__ */ t(V, { value: I, children: et.label }, I))
                  ] }, g)) })
                ] }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ t(Nt, { def: S, value: n.value, currency: H, path: `audience.rules.${s}.value`, onChange: (g) => Te(s, { value: g }) }),
                  /* @__PURE__ */ t(F, { message: N(`audience.rules.${s}.value`) ?? N(`audience.rules.${s}.rule`) })
                ] }),
                /* @__PURE__ */ t(
                  o,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "sm",
                    "aria-label": e("Remove rule"),
                    onClick: () => Z({ ...a.audience, rules: a.audience.rules.filter((g, q) => q !== s) }),
                    children: e("Remove")
                  }
                )
              ] }, s);
            }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ t(
                o,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => Z({ ...a.audience, rules: [...a.audience.rules, { rule: "no_order_for_days", value: Ee(d.no_order_for_days) }] }),
                  children: e("Add rule")
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-sm", "aria-live": "polite", children: h && a.audience.rules.length === 0 ? null : de(a.audience, d) ? Ae || T === null ? /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Counting…") }) : /* @__PURE__ */ c(ee, { children: [
                /* @__PURE__ */ t("strong", { children: T.count.toLocaleString() }),
                " ",
                h ? T.count === 1 ? e("customer matches these rules now") : e("customers match these rules now") : T.count === 1 ? e("customer matches") : e("customers match")
              ] }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Fill in the rules to see who matches.") }) })
            ] }),
            T && T.sample.length > 0 && de(a.audience, d) && !(h && a.audience.rules.length === 0) && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("For example: :names", { names: T.sample.map((n) => n.name || n.email).join(", ") }) })
          ] })
        ] }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c($, { children: [
            /* @__PURE__ */ t(C, { children: e("Email") }),
            /* @__PURE__ */ t(l, { children: e("Each customer gets it in their language; empty parts use :language.", { language: p.find((n) => n.code === _)?.name ?? _ }) })
          ] }),
          /* @__PURE__ */ c(m, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c(ne, { value: j, onValueChange: Ve, children: [
              p.length > 1 && /* @__PURE__ */ t(Fe, { children: p.map((n) => /* @__PURE__ */ c(Pe, { value: n.code, children: [
                n.name,
                n.code === _ ? " " + e("(main)") : ""
              ] }, n.code)) }),
              p.map((n) => /* @__PURE__ */ t(ze, { value: n.code, className: "cm:grid cm:gap-4 cm:pt-2", children: n.code === j && /* @__PURE__ */ c(ee, { children: [
                X("subject", e("Subject"), e("Hi {first_name|there}, something new for you")),
                X("preheader", e("Preview text"), e("Shown after the subject in the inbox"), e("Optional. Most inboxes show it next to the subject.")),
                /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ t(
                  ot,
                  {
                    fields: O,
                    values: { body: Oe.body },
                    errors: Q,
                    pathPrefix: `content.${j}`,
                    onChange: (s) => ae("body", String(s.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  X("button_label", e("Button text"), e("Shop now"), e("Optional. Leave empty for no button.")),
                  X("button_url", e("Button link"), "{store_url}", e("https://…, /a-page, or a smart tag like {cart_url}."))
                ] })
              ] }) }, n.code))
            ] }),
            le.length > 0 && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: e(le.length === 1 ? "Unknown smart tag: :tags. They will be sent as typed." : "Unknown smart tags: :tags. They will be sent as typed.", { tags: le.map((n) => `{${n}}`).join(", ") }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { ref: qe, "data-editor-side": !0, className: `cm:grid cm:content-start cm:gap-6 cm:lg:self-start${$e ? " cm:lg:sticky" : ""}`, style: $e ? { top: je } : void 0, children: [
        /* @__PURE__ */ t(xt, { tags: f, onPick: Je }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c($, { children: [
            /* @__PURE__ */ t(C, { children: e("Preview") }),
            /* @__PURE__ */ t(l, { children: k ? e("With the first matching customer (:name), in the language you are editing.", { name: k.to }) : e("With the first matching customer, in the language you are editing.") })
          ] }),
          /* @__PURE__ */ c(m, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ t(o, { type: "button", variant: "outline", onClick: Qe, disabled: we, children: we ? e("Rendering…") : k ? e("Refresh preview") : e("Show preview") }),
            k && /* @__PURE__ */ c(ee, { children: [
              /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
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
                  onClick: () => Se(!0),
                  children: e("Open full size")
                }
              ),
              /* @__PURE__ */ t(St, { html: k.html })
            ] })
          ] })
        ] }),
        r.id && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ t(o, { type: "button", variant: "ghost", size: "sm", disabled: E, title: E ? e("Save first") : void 0, onClick: () => z.post(b(`commerce/marketing/${r.id}/duplicate`)), children: e("Duplicate") }),
          /* @__PURE__ */ t(
            o,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: async () => {
                await re({ title: e('Delete ":name"?', { name: r.name }), description: e("Its results go too. This can't be undone."), confirmLabel: e("Delete"), destructive: !0 }) && z.delete(b(`commerce/marketing/${r.id}`));
              },
              children: e("Delete")
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(ue, { open: Be, onOpenChange: M, children: /* @__PURE__ */ c(he, { children: [
      /* @__PURE__ */ c(ge, { children: [
        /* @__PURE__ */ t(pe, { children: e('Send ":name"', { name: r.name }) }),
        /* @__PURE__ */ c(fe, { children: [
          T ? (T.count === 1 ? e(":count customer matches now.", { count: T.count.toLocaleString() }) : e(":count customers match now.", { count: T.count.toLocaleString() })) + " " : "",
          e("The audience is counted again when sending starts; each customer gets it once.")
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ c(R, { htmlFor: "send_at", children: [
          e("Send at (optional)"),
          ve ? ` · ${ve}` : ""
        ] }),
        /* @__PURE__ */ t(v, { id: "send_at", type: "datetime-local", value: Y, onChange: (n) => Ce(n.target.value) }),
        /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Empty: now. Emails go out in the background, in batches.") }),
        /* @__PURE__ */ t(F, { message: N("at") })
      ] }),
      /* @__PURE__ */ c(Ie, { children: [
        /* @__PURE__ */ t(o, { variant: "outline", onClick: () => M(!1), children: e("Not yet") }),
        /* @__PURE__ */ t(o, { onClick: () => z.post(b(`commerce/marketing/${r.id}/send`), Y ? { at: mt(Y) } : {}, {
          preserveScroll: !0,
          onSuccess: () => M(!1)
        }), children: Y ? e("Schedule") : e("Send now") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(ue, { open: We, onOpenChange: Se, children: /* @__PURE__ */ c(he, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ c(ge, { children: [
        /* @__PURE__ */ c(pe, { children: [
          e("Email preview"),
          k ? `: ${k.subject}` : ""
        ] }),
        /* @__PURE__ */ t(fe, { children: k ? e("Rendered for :name.", { name: k.to }) : "" })
      ] }),
      k && /* @__PURE__ */ t("iframe", { title: e("Email preview (full size)"), srcDoc: k.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) }),
    Ue
  ] });
}
function Nt({ def: r, value: p, currency: _, path: d, onChange: f }) {
  const { Input: x, Select: y, SelectContent: D, SelectItem: O, SelectTrigger: H, SelectValue: P } = te;
  if (!r || r.input === "none") return /* @__PURE__ */ t("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (r.input === "select")
    return /* @__PURE__ */ c(y, { value: String(p ?? ""), onValueChange: f, children: [
      /* @__PURE__ */ t(H, { "aria-label": r.label, children: /* @__PURE__ */ t(P, { placeholder: e("Choose") }) }),
      /* @__PURE__ */ t(D, { children: (r.options ?? []).map((m) => /* @__PURE__ */ t(O, { value: m.value, children: m.label }, m.value)) })
    ] });
  if (r.input === "products" || r.input === "categories") {
    const m = { handle: d, type: "commerce_targets", config: { api: b("commerce/api/targets"), types: r.input === "products" ? ["product"] : ["term"] } }, $ = (Array.isArray(p) ? p : []).map((C) => ({ ...C, type: r.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ t(dt, { field: m, value: $, id: d.replace(/\W+/g, "-"), onChange: (C) => f((C ?? []).map((l) => ({ id: l.id, label: l.label }))) });
  }
  const u = r.input === "days" || r.input === "number" || r.input === "money";
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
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
function St({ html: r }) {
  const d = i.useRef(null), [f, x] = i.useState(0.45);
  return i.useEffect(() => {
    const y = d.current;
    if (!y) return;
    const D = () => x(Math.min(1, y.clientWidth / 640) || 0.45);
    D();
    const O = typeof ResizeObserver > "u" ? null : new ResizeObserver(D);
    return O?.observe(y), () => O?.disconnect();
  }, []), /* @__PURE__ */ t("div", { ref: d, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * f }, children: /* @__PURE__ */ t("iframe", { title: e("Email preview"), srcDoc: r, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${f})`, transformOrigin: "0 0" } }) });
}
export {
  qt as default
};
