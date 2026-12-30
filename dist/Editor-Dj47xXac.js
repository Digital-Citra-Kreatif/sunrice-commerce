import { R as i, t as e, j as c, d as ee, c as t, B as nt, i as le, u as ct, a as rt, b, e as at, g as st, P as it, F as oe, S as lt, k as ot, h as me, D as mt, G as dt, H as ut, x as Re, l as de, T as ht } from "./main-BpGCN7dO.js";
import { I as F } from "./InputError-g4X7K4K4.js";
import { S as gt } from "./StoreTimeNote-BD7iPBNA.js";
import { u as pt } from "./following-BD6EA4BJ.js";
import { g as ft, u as vt, s as bt, M as xt, a as yt, d as je, b as ue, i as wt } from "./MissedNotice-CyzTMPF8.js";
function Nt({ tags: r, onPick: g }) {
  const { Card: _, CardContent: d, CardHeader: p, CardTitle: x, CardDescription: y } = ee, [D, $] = i.useState(null), [I, P] = i.useState(""), u = i.useRef(null);
  i.useEffect(() => () => {
    u.current && clearTimeout(u.current);
  }, []);
  const o = {
    customer: e("Customer"),
    orders: e("Orders"),
    cart: e("Cart and wishlist"),
    store: e("Store and links"),
    voucher: e("Voucher"),
    other: e("Other")
  }, q = `{first_name|${e("there")}}`, C = (l) => {
    g(l).then((m) => {
      m !== "failed" && ($({ tag: l, result: m }), P(m === "inserted" ? e(":tag inserted.", { tag: `{${l}}` }) : e("Copied :tag. Paste it into the text.", { tag: `{${l}}` })), u.current && clearTimeout(u.current), u.current = setTimeout(() => $(null), 1800));
    });
  };
  return /* @__PURE__ */ c(_, { "data-smart-tags": !0, children: [
    /* @__PURE__ */ c(p, { children: [
      /* @__PURE__ */ t(x, { children: e("Smart tags") }),
      /* @__PURE__ */ t(y, { children: e("Replaced for each customer. Click one to insert it at the cursor, or to copy it for the email text.") })
    ] }),
    /* @__PURE__ */ c(d, { className: "cm:grid cm:gap-4", children: [
      /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-1", children: ft(r).map(([l, m]) => /* @__PURE__ */ c("section", { "aria-labelledby": `smart-tags-${l}`, className: "cm:grid cm:content-start cm:gap-1", children: [
        /* @__PURE__ */ t("h3", { id: `smart-tags-${l}`, className: "cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground", children: o[l] ?? l }),
        /* @__PURE__ */ t("ul", { className: "cm:-mx-2 cm:grid", children: m.map(([f, O]) => {
          const V = D?.tag === f ? D.result : null;
          return /* @__PURE__ */ t("li", { children: /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              "data-smart-tag": f,
              onMouseDown: (te) => te.preventDefault(),
              onClick: () => C(f),
              className: "cm:relative cm:grid cm:w-full cm:justify-items-start cm:gap-0.5 cm:rounded-md cm:px-2 cm:py-1 cm:text-left cm:transition-colors cm:hover:bg-muted cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring",
              children: [
                /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-muted/60 cm:px-1.5 cm:py-px cm:font-mono cm:text-xs cm:leading-4 cm:text-foreground", children: `{${f}}` }),
                /* @__PURE__ */ t("span", { className: "cm:text-xs cm:leading-4 cm:text-muted-foreground", children: e(O) }),
                V && /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "cm:absolute cm:top-1 cm:right-1 cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-card cm:px-1.5 cm:py-px cm:text-xs cm:leading-4 cm:font-medium cm:whitespace-nowrap cm:text-emerald-700 cm:shadow-sm cm:ring-1 cm:ring-emerald-600/20 cm:dark:text-emerald-400", children: [
                  /* @__PURE__ */ t(nt, { className: "cm:size-3.5" }),
                  V === "inserted" ? e("Inserted") : e("Copied")
                ] })
              ]
            }
          ) }, f);
        }) })
      ] }, l)) }),
      /* @__PURE__ */ c("p", { className: "cm:rounded-md cm:bg-muted/60 cm:px-3 cm:py-2 cm:text-xs cm:leading-5 cm:text-muted-foreground", children: [
        e("Tip: add a fallback for empty values after a bar:"),
        " ",
        /* @__PURE__ */ t("code", { className: "cm:whitespace-nowrap cm:rounded cm:border cm:bg-background cm:px-1 cm:font-mono cm:text-foreground", children: q })
      ] }),
      /* @__PURE__ */ t("p", { className: "cm:sr-only", "aria-live": "polite", children: I })
    ] })
  ] });
}
function St(r, g) {
  const [_, d] = i.useState(!1);
  return i.useEffect(() => {
    const p = r.current;
    if (!p) return;
    const x = () => d(p.offsetHeight + g * 2 <= window.innerHeight);
    x();
    const y = typeof ResizeObserver > "u" ? null : new ResizeObserver(x);
    return y?.observe(p), window.addEventListener("resize", x), () => {
      y?.disconnect(), window.removeEventListener("resize", x);
    };
  }, [r, g]), _;
}
const Fe = 80, Ct = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral", missed: "warning" };
function Et({ campaign: r, locales: g, mainLocale: _, rules: d, tags: p, triggers: x, templates: y, reachable: D, bodyFields: $, currency: I, timezones: P = [] }) {
  const {
    Card: u,
    CardContent: o,
    CardHeader: q,
    CardTitle: C,
    CardDescription: l,
    Button: m,
    Input: f,
    Label: O,
    Switch: V,
    Tabs: te,
    TabsList: Pe,
    TabsTrigger: ze,
    TabsContent: He,
    Select: W,
    SelectContent: B,
    SelectItem: A,
    SelectTrigger: U,
    SelectValue: G,
    Dialog: he,
    DialogContent: ge,
    DialogHeader: pe,
    DialogTitle: fe,
    DialogDescription: ve,
    DialogFooter: Ie
  } = ee, { router: z } = le, v = r.type === "automation", Ve = v ? "commerce/marketing/automations" : "commerce/marketing/campaigns", { timezone_label: be } = ct();
  rt([
    { label: e("Shop"), href: b("commerce") },
    { label: e("Marketing"), href: b("commerce/marketing") },
    { label: v ? e("Automations") : e("Campaigns"), href: b(Ve) },
    { label: r.id ? r.name : e("New") }
  ]);
  const Ae = ee.useUnsavedChanges, xe = {
    name: r.name,
    trigger: r.trigger ?? "",
    delay: r.delay ?? "",
    voucher_code: r.voucher_code,
    audience: r.audience,
    content: r.content,
    quiet_hours: r.quiet_hours ?? { enabled: !0, start: "21:00", end: "08:00", timezone: P[0] ?? e("UTC") },
    frequency_cap: r.frequency_cap ?? { emails: 3, days: 7 }
  }, L = le.useForm(xe), J = at(L, xe, r.version, (n) => n.campaign?.version), { data: a, setData: N, errors: Q, processing: ne, isDirty: R } = L, [j, Le] = i.useState(_), [E, ye] = i.useState(null), [Me, we] = i.useState(!1), [k, We] = i.useState(null), [Ne, Se] = i.useState(!1), [Be, Ce] = i.useState(!1), [Ue, M] = i.useState(!1), [Y, ke] = i.useState(""), [ce, Ge] = st(), _e = i.useRef(null), K = x.find((n) => n.key === a.trigger), Te = r.id !== null && !R, Je = pt(JSON.stringify(a.audience), ne, 400, async () => {
    ue(a.audience, d) && (we(!0), await Re(b("commerce/marketing/audience"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audience: a.audience })
    }).then(ye).catch(() => ye(null)).finally(() => we(!1)));
  }), Z = (n) => N("audience", n), qe = (n, s) => Z({
    ...a.audience,
    rules: a.audience.rules.map((w, h) => h === n ? s.rule !== void 0 ? { rule: s.rule, value: je(d[s.rule]) } : { ...w, ...s } : w)
  }), re = (n, s) => N("content", { ...a.content, [j]: { ...a.content[j], [n]: s } }), Qe = (n) => {
    const s = _e.current;
    if (s && document.body.contains(s.el)) {
      const { text: h, cursor: T } = wt(s.el.value, n, s.el.selectionStart, s.el.selectionEnd);
      return re(s.part, h), requestAnimationFrame(() => {
        s.el.focus(), s.el.setSelectionRange(T, T);
      }), Promise.resolve("inserted");
    }
    const w = () => (de.error(e("Type :tag into the text.", { tag: `{${n}}` })), "failed");
    return navigator.clipboard ? navigator.clipboard.writeText(`{${n}}`).then(() => "copied", w) : Promise.resolve(w());
  }, De = i.useRef(null), $e = St(De, Fe), ae = i.useRef(!1), se = () => {
    if (ae.current) return;
    ae.current = !0, L.transform((s) => ({ ...s, version: J.version() }));
    const n = { preserveScroll: !0, onSuccess: J.saved, onError: (s) => {
      J.refused(s), s.version || de.error(e("Check the highlighted fields."));
    }, onFinish: () => {
      ae.current = !1;
    } };
    Je(() => r.id ? L.put(b(`commerce/marketing/${r.id}`), n) : L.post(b(v ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), n));
  };
  Ae(R, se);
  const Oe = () => ({ content: a.content, audience: a.audience, voucher_code: a.voucher_code, locale: j, trigger: v ? a.trigger : void 0 }), Ye = () => {
    Se(!0), Re(b("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Oe())
    }).then(We).catch(() => de.error(e("The preview couldn't be made."))).finally(() => Se(!1));
  }, Ke = () => z.post(b("commerce/marketing/test"), Oe(), { preserveScroll: !0 }), Ze = async (n) => {
    const s = y.find((w) => w.key === n);
    s && (R && !await ce({ title: e("Replace the audience and texts with this template?"), description: e("What you wrote here is replaced."), confirmLabel: e("Replace") }) || N({ ...a, audience: s.audience, content: { ...a.content, ...s.content }, name: a.name || s.label }));
  }, Xe = async (n) => {
    const s = x.find((h) => h.key === n);
    if (!s) return;
    const w = R && !await ce({ title: e('Start from the ":name" texts?', { name: s.label }), description: e("Your texts are replaced with its texts."), confirmLabel: e("Use its texts"), cancelLabel: e("Keep my texts") });
    N({ ...a, trigger: n, delay: s.delay.default, content: w ? a.content : { ...a.content, ...s.content } });
  }, Ee = a.content[j] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, et = Object.values(a.content).map((n) => `${n.subject} ${n.preheader} ${n.body} ${n.button_label} ${n.button_url}`).join(" "), ie = vt(et, Object.keys(p)), S = (n) => Q[n], X = (n, s, w, h) => {
    const T = `content.${j}.${n}`;
    return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ t(O, { htmlFor: T, children: s }),
      /* @__PURE__ */ t(
        f,
        {
          id: T,
          value: Ee[n],
          placeholder: w,
          "aria-invalid": S(T) ? !0 : void 0,
          onFocus: (H) => {
            _e.current = { part: n, el: H.target };
          },
          onChange: (H) => re(n, H.target.value)
        }
      ),
      h && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: h }),
      /* @__PURE__ */ t(F, { message: S(T) })
    ] });
  };
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ t(
      it,
      {
        title: r.id ? r.name : v ? e("New automation") : e("New campaign"),
        description: v ? e("Sent by itself to each customer the trigger finds, while it is on.") : e("Sent once, to the customers who match the audience and accept marketing."),
        actions: /* @__PURE__ */ c(oe, { children: [
          r.id && /* @__PURE__ */ t(lt, { tone: Ct[r.status] ?? "neutral", children: bt(r.status) }),
          r.id && v && /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ t(
              V,
              {
                checked: r.status === "active",
                disabled: R,
                "aria-label": e("Automation on"),
                onCheckedChange: (n) => z.post(b(`commerce/marketing/${r.id}/status`), { active: n }, { preserveScroll: !0 })
              }
            ),
            r.status === "active" ? e("Switched on") : e("Switched off")
          ] }),
          r.id && r.sent_count > 0 && /* @__PURE__ */ t(m, { variant: "outline", asChild: !0, children: /* @__PURE__ */ t(le.Link, { href: b(`commerce/marketing/${r.id}`), children: e("Results") }) }),
          /* @__PURE__ */ t(m, { variant: "outline", onClick: Ke, children: e("Send me a test") }),
          /* @__PURE__ */ t(m, { onClick: se, disabled: ne, children: ne ? e("Saving…") : e("Save") }),
          !v && /* @__PURE__ */ t(m, { variant: "default", disabled: !Te, title: Te ? void 0 : e("Save first"), onClick: () => M(!0), children: e("Send…") })
        ] }),
        children: ["scheduled", "missed"].includes(r.status) && /* @__PURE__ */ t(gt, { className: "cm:mt-1.5" })
      }
    ),
    J.notice(se),
    r.status === "scheduled" && r.scheduled_at && /* @__PURE__ */ c("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ t("span", { children: e("Scheduled for :date. Changes you save go out with it.", { date: ot(r.scheduled_at) }) }),
      /* @__PURE__ */ t(m, { size: "sm", variant: "outline", onClick: () => z.post(b(`commerce/marketing/${r.id}/unschedule`), {}, { preserveScroll: !0 }), children: e("Back to draft") })
    ] }),
    r.status === "missed" && /* @__PURE__ */ t(
      xt,
      {
        id: r.id,
        name: r.name,
        due: r.scheduled_at,
        graceMinutes: r.grace_minutes ?? null,
        disabled: R,
        onReschedule: () => {
          ke(""), M(!0);
        }
      }
    ),
    Q.campaign && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: Q.campaign }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        y.length > 0 && /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c(q, { children: [
            /* @__PURE__ */ t(C, { children: e("Start from") }),
            /* @__PURE__ */ t(l, { children: e("A template fills in the audience and the texts. You can change everything.") })
          ] }),
          /* @__PURE__ */ t(o, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: y.map((n) => /* @__PURE__ */ c(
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
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ t(q, { children: /* @__PURE__ */ t(C, { children: e("Details") }) }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(O, { htmlFor: "name", children: e("Name") }),
              /* @__PURE__ */ t(
                f,
                {
                  id: "name",
                  value: a.name,
                  placeholder: v ? e("Abandoned cart reminder") : e("May newsletter"),
                  onChange: (n) => N("name", n.target.value)
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Only staff see it.") }),
              /* @__PURE__ */ t(F, { message: S("name") })
            ] }),
            v && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(O, { htmlFor: "trigger", children: e("When") }),
                /* @__PURE__ */ c(W, { value: a.trigger, onValueChange: Xe, children: [
                  /* @__PURE__ */ t(U, { id: "trigger", children: /* @__PURE__ */ t(G, { placeholder: e("Choose a trigger") }) }),
                  /* @__PURE__ */ t(B, { children: x.map((n) => /* @__PURE__ */ t(A, { value: n.key, children: n.label }, n.key)) })
                ] }),
                K && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: K.description }),
                /* @__PURE__ */ t(F, { message: S("trigger") })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ t(O, { htmlFor: "delay", children: K?.delay.label ?? e("Delay") }),
                /* @__PURE__ */ t(
                  f,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    max: K?.delay.unit === "percent" ? 90 : void 0,
                    value: a.delay,
                    className: "cm:max-w-32",
                    onChange: (n) => N("delay", n.target.value)
                  }
                ),
                /* @__PURE__ */ t(F, { message: S("delay") })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(O, { htmlFor: "voucher_code", children: e("Voucher code (optional)") }),
              /* @__PURE__ */ t(
                f,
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
        v && /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c(q, { children: [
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
                  f,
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
                  f,
                  {
                    type: "time",
                    "aria-label": e("Quiet until"),
                    className: "cm:w-36",
                    value: a.quiet_hours.end,
                    onChange: (n) => N("quiet_hours", { ...a.quiet_hours, end: n.target.value })
                  }
                ),
                /* @__PURE__ */ c(W, { value: a.quiet_hours.timezone, onValueChange: (n) => N("quiet_hours", { ...a.quiet_hours, timezone: n }), children: [
                  /* @__PURE__ */ t(U, { className: "cm:w-48", "aria-label": e("Timezone"), children: /* @__PURE__ */ t(G, {}) }),
                  /* @__PURE__ */ t(B, { children: Array.from(/* @__PURE__ */ new Set([a.quiet_hours.timezone, ...P])).map((n) => /* @__PURE__ */ t(A, { value: n, children: n.replace("_", " ") }, n)) })
                ] })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Emails due at night wait until the morning.") }),
              /* @__PURE__ */ t(F, { message: S("quiet_hours.start") ?? S("quiet_hours.end") ?? S("quiet_hours.timezone") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2", children: [
              /* @__PURE__ */ t(O, { children: e("Frequency cap") }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ t("span", { children: e("Skip customers who got") }),
                /* @__PURE__ */ t(
                  f,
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
                  f,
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
              /* @__PURE__ */ t(F, { message: S("frequency_cap.emails") ?? S("frequency_cap.days") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c(q, { children: [
            /* @__PURE__ */ t(C, { children: e("Audience") }),
            /* @__PURE__ */ t(l, { children: v ? e("Optional: only customers who also match these rules get it.") : e("Customers who accept marketing (:count), narrowed by these rules.", { count: me(D) }) })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-3", children: [
            a.audience.rules.length > 1 && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              e("Match"),
              /* @__PURE__ */ c(W, { value: a.audience.match, onValueChange: (n) => Z({ ...a.audience, match: n }), children: [
                /* @__PURE__ */ t(U, { className: "cm:w-28", "aria-label": e("Match"), children: /* @__PURE__ */ t(G, {}) }),
                /* @__PURE__ */ c(B, { children: [
                  /* @__PURE__ */ t(A, { value: "all", children: e("all rules") }),
                  /* @__PURE__ */ t(A, { value: "any", children: e("any rule") })
                ] })
              ] })
            ] }),
            a.audience.rules.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: v ? e("No extra rules: everyone the trigger finds.") : e("No rules: everyone who accepts marketing.") }),
            a.audience.rules.map((n, s) => {
              const w = d[n.rule];
              return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ c(W, { value: n.rule, onValueChange: (h) => qe(s, { rule: h }), children: [
                  /* @__PURE__ */ t(U, { "aria-label": e("Rule"), children: /* @__PURE__ */ t(G, { placeholder: e("Choose a rule") }) }),
                  /* @__PURE__ */ t(B, { children: yt(d).map(([h, T]) => /* @__PURE__ */ c(i.Fragment, { children: [
                    /* @__PURE__ */ t("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: h }),
                    T.map(([H, tt]) => /* @__PURE__ */ t(A, { value: H, children: tt.label }, H))
                  ] }, h)) })
                ] }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ t(kt, { def: w, value: n.value, currency: I, path: `audience.rules.${s}.value`, onChange: (h) => qe(s, { value: h }) }),
                  /* @__PURE__ */ t(F, { message: S(`audience.rules.${s}.value`) ?? S(`audience.rules.${s}.rule`) })
                ] }),
                /* @__PURE__ */ t(
                  mt,
                  {
                    name: w?.label ?? n.rule,
                    onClick: () => Z({ ...a.audience, rules: a.audience.rules.filter((h, T) => T !== s) })
                  }
                )
              ] }, s);
            }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ t(
                m,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => Z({ ...a.audience, rules: [...a.audience.rules, { rule: "no_order_for_days", value: je(d.no_order_for_days) }] }),
                  children: e("Add rule")
                }
              ),
              /* @__PURE__ */ t("p", { className: "cm:text-sm", "aria-live": "polite", children: v && a.audience.rules.length === 0 ? null : ue(a.audience, d) ? Me || E === null ? /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Counting…") }) : E.count === 1 ? e("1 customer matches these rules now.") : e(":count customers match these rules now.", { count: me(E.count) }) : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Fill in the rules to see who matches.") }) })
            ] }),
            E && E.sample.length > 0 && ue(a.audience, d) && !(v && a.audience.rules.length === 0) && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("For example: :names", { names: E.sample.map((n) => n.name || n.email).join(", ") }) })
          ] })
        ] }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c(q, { children: [
            /* @__PURE__ */ t(C, { children: e("Email") }),
            /* @__PURE__ */ t(l, { children: e("Each customer gets it in their language; empty parts use :language.", { language: g.find((n) => n.code === _)?.name ?? _ }) })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c(te, { value: j, onValueChange: Le, children: [
              g.length > 1 && /* @__PURE__ */ t(Pe, { children: g.map((n) => /* @__PURE__ */ c(ze, { value: n.code, children: [
                n.name,
                n.code === _ ? " " + e("(main)") : ""
              ] }, n.code)) }),
              g.map((n) => /* @__PURE__ */ t(He, { value: n.code, className: "cm:grid cm:gap-4 cm:pt-2", children: n.code === j && /* @__PURE__ */ c(oe, { children: [
                X("subject", e("Subject"), e("Hi {first_name|there}, something new for you")),
                X("preheader", e("Preview text"), e("Shown after the subject in the inbox"), e("Optional. Most inboxes show it next to the subject.")),
                /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ t(
                  dt,
                  {
                    fields: $,
                    values: { body: Ee.body },
                    errors: Q,
                    pathPrefix: `content.${j}`,
                    onChange: (s) => re("body", String(s.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  X("button_label", e("Button text"), e("Shop now"), e("Optional. Leave empty for no button.")),
                  X("button_url", e("Button link"), "{store_url}", e("https://…, /a-page, or a smart tag like {cart_url}."))
                ] })
              ] }) }, n.code))
            ] }),
            ie.length > 0 && /* @__PURE__ */ t("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: e(ie.length === 1 ? "Unknown smart tag: :tags. They will be sent as typed." : "Unknown smart tags: :tags. They will be sent as typed.", { tags: ie.map((n) => `{${n}}`).join(", ") }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { ref: De, "data-editor-side": !0, className: `cm:grid cm:content-start cm:gap-6 cm:lg:self-start${$e ? " cm:lg:sticky" : ""}`, style: $e ? { top: Fe } : void 0, children: [
        /* @__PURE__ */ t(Nt, { tags: p, onPick: Qe }),
        /* @__PURE__ */ c(u, { children: [
          /* @__PURE__ */ c(q, { children: [
            /* @__PURE__ */ t(C, { children: e("Preview") }),
            /* @__PURE__ */ t(l, { children: k ? e("With the first matching customer (:name), in the language you are editing.", { name: k.to }) : e("With the first matching customer, in the language you are editing.") })
          ] }),
          /* @__PURE__ */ c(o, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ t(m, { type: "button", variant: "outline", onClick: Ye, disabled: Ne, children: Ne ? e("Rendering…") : k ? e("Refresh preview") : e("Show preview") }),
            k && /* @__PURE__ */ c(oe, { children: [
              /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Subject:") }),
                " ",
                k.subject
              ] }),
              /* @__PURE__ */ t(
                m,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => Ce(!0),
                  children: e("Open full size")
                }
              ),
              /* @__PURE__ */ t(_t, { html: k.html })
            ] })
          ] })
        ] }),
        r.id && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ t(m, { type: "button", variant: "ghost", size: "sm", disabled: R, title: R ? e("Save first") : void 0, onClick: () => z.post(b(`commerce/marketing/${r.id}/duplicate`)), children: e("Duplicate") }),
          /* @__PURE__ */ t(
            m,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: async () => {
                await ce({ title: e('Delete ":name"?', { name: r.name }), description: e("Its results go too. This can't be undone."), confirmLabel: e("Delete"), destructive: !0 }) && z.delete(b(`commerce/marketing/${r.id}`));
              },
              children: e("Delete")
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ t(he, { open: Ue, onOpenChange: M, children: /* @__PURE__ */ c(ge, { children: [
      /* @__PURE__ */ c(pe, { children: [
        /* @__PURE__ */ t(fe, { children: e('Send ":name"', { name: r.name }) }),
        /* @__PURE__ */ c(ve, { children: [
          E ? (E.count === 1 ? e("1 customer matches now.") : e(":count customers match now.", { count: me(E.count) })) + " " : "",
          e("The audience is counted again when sending starts; each customer gets it once.")
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ c(O, { htmlFor: "send_at", children: [
          e("Send at (optional)"),
          be ? ` · ${be}` : ""
        ] }),
        /* @__PURE__ */ t(f, { id: "send_at", type: "datetime-local", value: Y, onChange: (n) => ke(n.target.value) }),
        /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Empty: now. Emails go out in the background, in batches.") }),
        /* @__PURE__ */ t(F, { message: S("at") })
      ] }),
      /* @__PURE__ */ c(Ie, { children: [
        /* @__PURE__ */ t(m, { variant: "outline", onClick: () => M(!1), children: e("Not yet") }),
        /* @__PURE__ */ t(m, { onClick: () => z.post(b(`commerce/marketing/${r.id}/send`), Y ? { at: ut(Y) } : {}, {
          preserveScroll: !0,
          onSuccess: () => M(!1)
        }), children: Y ? e("Schedule") : e("Send now") })
      ] })
    ] }) }),
    /* @__PURE__ */ t(he, { open: Be, onOpenChange: Ce, children: /* @__PURE__ */ c(ge, { className: "cm:max-w-4xl", children: [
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
function kt({ def: r, value: g, currency: _, path: d, onChange: p }) {
  const { Input: x, Select: y, SelectContent: D, SelectItem: $, SelectTrigger: I, SelectValue: P } = ee;
  if (!r || r.input === "none") return /* @__PURE__ */ t("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (r.input === "select")
    return /* @__PURE__ */ c(y, { value: String(g ?? ""), onValueChange: p, children: [
      /* @__PURE__ */ t(I, { "aria-label": r.label, children: /* @__PURE__ */ t(P, { placeholder: e("Choose") }) }),
      /* @__PURE__ */ t(D, { children: (r.options ?? []).map((o) => /* @__PURE__ */ t($, { value: o.value, children: o.label }, o.value)) })
    ] });
  if (r.input === "products" || r.input === "categories") {
    const o = { handle: d, type: "commerce_targets", config: { api: b("commerce/api/targets"), types: r.input === "products" ? ["product"] : ["term"] } }, q = (Array.isArray(g) ? g : []).map((C) => ({ ...C, type: r.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ t(ht, { field: o, value: q, id: d.replace(/\W+/g, "-"), onChange: (C) => p((C ?? []).map((l) => ({ id: l.id, label: l.label }))) });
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
        value: String(g ?? ""),
        onChange: (o) => p(u && o.target.value !== "" ? Number(o.target.value) : o.target.value)
      }
    ),
    r.input === "days" && /* @__PURE__ */ t("span", { className: "cm:text-sm cm:text-muted-foreground", children: e("days") })
  ] });
}
function _t({ html: r }) {
  const d = i.useRef(null), [p, x] = i.useState(0.45);
  return i.useEffect(() => {
    const y = d.current;
    if (!y) return;
    const D = () => x(Math.min(1, y.clientWidth / 640) || 0.45);
    D();
    const $ = typeof ResizeObserver > "u" ? null : new ResizeObserver(D);
    return $?.observe(y), () => $?.disconnect();
  }, []), /* @__PURE__ */ t("div", { ref: d, "data-email-preview": !0, className: "cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white", style: { height: 900 * p }, children: /* @__PURE__ */ t("iframe", { title: e("Email preview"), srcDoc: r, sandbox: "", style: { width: 640, height: 900, border: 0, transform: `scale(${p})`, transformOrigin: "0 0" } }) });
}
export {
  Et as default
};
