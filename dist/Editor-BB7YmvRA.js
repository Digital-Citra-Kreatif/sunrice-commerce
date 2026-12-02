import { i as ee, d as He, u as Je, a as o, R as h, l as be, j as c, b as e, P as We, F as M, S as Ue, c as ye, n as qe, t as B, T as Ke } from "./main-DGzhCpgl.js";
import { I as O } from "./InputError-DK9l5pIB.js";
import { a as te, u as Ye, g as Ge, d as xe, i as Qe } from "./marketing-Bya9hWH-.js";
const Xe = { active: "ok", paused: "warning", scheduled: "info", draft: "neutral" };
function nt({ campaign: n, locales: v, mainLocale: C, rules: g, tags: _, triggers: D, templates: F, reachable: H, bodyFields: J, currency: W }) {
  const {
    Card: x,
    CardContent: p,
    CardHeader: i,
    CardTitle: y,
    CardDescription: f,
    Button: s,
    Input: R,
    Label: T,
    Switch: we,
    Tabs: Se,
    TabsList: Ne,
    TabsTrigger: ke,
    TabsContent: Ce,
    Select: U,
    SelectContent: q,
    SelectItem: P,
    SelectTrigger: K,
    SelectValue: Y,
    Dialog: ce,
    DialogContent: ne,
    DialogHeader: re,
    DialogTitle: ae,
    DialogDescription: le,
    DialogFooter: _e
  } = ye, { router: $ } = ee, d = n.type === "automation", Te = d ? "commerce/marketing/automations" : "commerce/marketing/campaigns";
  He(), Je([
    { label: "Shop", href: o("commerce") },
    { label: "Marketing", href: o("commerce/marketing") },
    { label: d ? "Automations" : "Campaigns", href: o(Te) },
    { label: n.id ? n.name : "New" }
  ]);
  const G = ee.useForm({
    name: n.name,
    trigger: n.trigger ?? "",
    delay: n.delay ?? "",
    voucher_code: n.voucher_code,
    audience: n.audience,
    content: n.content
  }), { data: a, setData: k, errors: E, processing: ie, isDirty: A } = G, [w, $e] = h.useState(C), [b, se] = h.useState(null), [je, oe] = h.useState(!1), [u, Oe] = h.useState(null), [de, me] = h.useState(!1), [De, ue] = h.useState(!1), [Fe, V] = h.useState(!1), [I, Re] = h.useState(""), he = h.useRef(null), Q = D.find((t) => t.key === a.trigger), ge = n.id !== null && !A, Pe = JSON.stringify(a.audience);
  h.useEffect(() => {
    if (!te(a.audience, g)) return;
    oe(!0);
    const t = setTimeout(() => {
      be(o("commerce/marketing/audience"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: a.audience })
      }).then(se).catch(() => se(null)).finally(() => oe(!1));
    }, 400);
    return () => clearTimeout(t);
  }, [Pe]);
  const z = (t) => k("audience", t), pe = (t, r) => z({
    ...a.audience,
    rules: a.audience.rules.map((m, l) => l === t ? r.rule !== void 0 ? { rule: r.rule, value: xe(g[r.rule]) } : { ...m, ...r } : m)
  }), X = (t, r) => k("content", { ...a.content, [w]: { ...a.content[w], [t]: r } }), Ee = (t) => {
    const r = he.current;
    if (r && document.body.contains(r.el)) {
      const { text: m, cursor: l } = Qe(r.el.value, t, r.el.selectionStart, r.el.selectionEnd);
      X(r.part, m), requestAnimationFrame(() => {
        r.el.focus(), r.el.setSelectionRange(l, l);
      });
      return;
    }
    navigator.clipboard?.writeText(`{${t}}`).then(() => B.success(`Copied {${t}}. Paste it into the text.`), () => B.error(`Type {${t}} into the text.`));
  }, Ae = () => {
    const t = { preserveScroll: !0, onError: () => B.error("Check the highlighted fields.") };
    n.id ? G.put(o(`commerce/marketing/${n.id}`), t) : G.post(o(d ? "commerce/marketing/automations" : "commerce/marketing/campaigns"), t);
  }, ve = () => ({ content: a.content, audience: a.audience, voucher_code: a.voucher_code, locale: w }), Ve = () => {
    me(!0), be(o("commerce/marketing/preview"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ve())
    }).then(Oe).catch(() => B.error("The preview couldn't be made.")).finally(() => me(!1));
  }, Ie = () => $.post(o("commerce/marketing/test"), ve(), { preserveScroll: !0 }), ze = (t) => {
    const r = F.find((m) => m.key === t);
    r && (A && !window.confirm("Replace the audience and texts with this template?") || k({ ...a, audience: r.audience, content: { ...a.content, ...r.content }, name: a.name || r.label }));
  }, Le = (t) => {
    const r = D.find((l) => l.key === t);
    if (!r) return;
    const m = A && !window.confirm(`Start from the "${r.label}" texts?`);
    k({ ...a, trigger: t, delay: r.delay.default, content: m ? a.content : { ...a.content, ...r.content } });
  }, fe = a.content[w] ?? { subject: "", preheader: "", body: "", button_label: "", button_url: "" }, Me = Object.values(a.content).map((t) => `${t.subject} ${t.preheader} ${t.body} ${t.button_label} ${t.button_url}`).join(" "), Z = Ye(Me, Object.keys(_)), S = (t) => E[t], L = (t, r, m, l) => {
    const N = `content.${w}.${t}`;
    return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
      /* @__PURE__ */ e(T, { htmlFor: N, children: r }),
      /* @__PURE__ */ e(
        R,
        {
          id: N,
          value: fe[t],
          placeholder: m,
          "aria-invalid": S(N) ? !0 : void 0,
          onFocus: (j) => {
            he.current = { part: t, el: j.target };
          },
          onChange: (j) => X(t, j.target.value)
        }
      ),
      l && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: l }),
      /* @__PURE__ */ e(O, { message: S(N) })
    ] });
  };
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl", children: [
    /* @__PURE__ */ e(
      We,
      {
        title: n.id ? n.name : d ? "New automation" : "New campaign",
        description: d ? "Sent by itself to each customer the trigger finds, while it is on." : "Sent once, to the customers who match the audience and accept marketing.",
        actions: /* @__PURE__ */ c(M, { children: [
          n.id && /* @__PURE__ */ e(Ue, { tone: Xe[n.status] ?? "neutral", children: n.status }),
          n.id && d && /* @__PURE__ */ c("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e(
              we,
              {
                checked: n.status === "active",
                disabled: A,
                "aria-label": "Automation on",
                onCheckedChange: (t) => $.post(o(`commerce/marketing/${n.id}/status`), { active: t }, { preserveScroll: !0 })
              }
            ),
            n.status === "active" ? "On" : "Off"
          ] }),
          n.id && n.sent_count > 0 && /* @__PURE__ */ e(s, { variant: "outline", asChild: !0, children: /* @__PURE__ */ e(ee.Link, { href: o(`commerce/marketing/${n.id}`), children: "Results" }) }),
          /* @__PURE__ */ e(s, { variant: "outline", onClick: Ie, children: "Send me a test" }),
          /* @__PURE__ */ e(s, { onClick: Ae, disabled: ie, children: ie ? "Saving…" : "Save" }),
          !d && /* @__PURE__ */ e(s, { variant: "default", disabled: !ge, title: ge ? void 0 : "Save first", onClick: () => V(!0), children: "Send…" })
        ] })
      }
    ),
    n.status === "scheduled" && n.scheduled_at && /* @__PURE__ */ c("div", { role: "status", className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm", children: [
      /* @__PURE__ */ c("span", { children: [
        "Scheduled for ",
        new Date(n.scheduled_at).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" }),
        ". Changes you save go out with it."
      ] }),
      /* @__PURE__ */ e(s, { size: "sm", variant: "outline", onClick: () => $.post(o(`commerce/marketing/${n.id}/unschedule`), {}, { preserveScroll: !0 }), children: "Back to draft" })
    ] }),
    E.campaign && /* @__PURE__ */ e("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive", children: E.campaign }),
    /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        F.length > 0 && /* @__PURE__ */ c(x, { children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(y, { children: "Start from" }),
            /* @__PURE__ */ e(f, { children: "A template fills in the audience and the texts. You can change everything." })
          ] }),
          /* @__PURE__ */ e(p, { className: "cm:grid cm:gap-2 cm:sm:grid-cols-2", children: F.map((t) => /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onClick: () => ze(t.key),
              className: "cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-sm cm:font-medium", children: t.label }),
                /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: t.description })
              ]
            },
            t.key
          )) })
        ] }),
        /* @__PURE__ */ c(x, { children: [
          /* @__PURE__ */ e(i, { children: /* @__PURE__ */ e(y, { children: "Details" }) }),
          /* @__PURE__ */ c(p, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(T, { htmlFor: "name", children: "Name" }),
              /* @__PURE__ */ e(
                R,
                {
                  id: "name",
                  value: a.name,
                  placeholder: d ? "Abandoned cart reminder" : "May newsletter",
                  onChange: (t) => k("name", t.target.value)
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Only staff see it." }),
              /* @__PURE__ */ e(O, { message: S("name") })
            ] }),
            d && /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(T, { htmlFor: "trigger", children: "When" }),
                /* @__PURE__ */ c(U, { value: a.trigger, onValueChange: Le, children: [
                  /* @__PURE__ */ e(K, { id: "trigger", children: /* @__PURE__ */ e(Y, { placeholder: "Choose a trigger" }) }),
                  /* @__PURE__ */ e(q, { children: D.map((t) => /* @__PURE__ */ e(P, { value: t.key, children: t.label }, t.key)) })
                ] }),
                Q && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: Q.description }),
                /* @__PURE__ */ e(O, { message: S("trigger") })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
                /* @__PURE__ */ e(T, { htmlFor: "delay", children: Q?.delay.label ?? "Delay" }),
                /* @__PURE__ */ e(
                  R,
                  {
                    id: "delay",
                    type: "number",
                    min: 0,
                    value: a.delay,
                    className: "cm:max-w-32",
                    onChange: (t) => k("delay", t.target.value)
                  }
                ),
                /* @__PURE__ */ e(O, { message: S("delay") })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(T, { htmlFor: "voucher_code", children: "Voucher code (optional)" }),
              /* @__PURE__ */ e(
                R,
                {
                  id: "voucher_code",
                  value: a.voucher_code,
                  className: "cm:max-w-60",
                  placeholder: "WELCOME10",
                  onChange: (t) => k("voucher_code", t.target.value)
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
        /* @__PURE__ */ c(x, { children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(y, { children: "Audience" }),
            /* @__PURE__ */ e(f, { children: d ? "Optional: only customers who also match these rules get it." : `Customers who accept marketing (${H.toLocaleString()}), narrowed by these rules.` })
          ] }),
          /* @__PURE__ */ c(p, { className: "cm:grid cm:gap-3", children: [
            a.audience.rules.length > 1 && /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              "Match",
              /* @__PURE__ */ c(U, { value: a.audience.match, onValueChange: (t) => z({ ...a.audience, match: t }), children: [
                /* @__PURE__ */ e(K, { className: "cm:w-28", "aria-label": "Match", children: /* @__PURE__ */ e(Y, {}) }),
                /* @__PURE__ */ c(q, { children: [
                  /* @__PURE__ */ e(P, { value: "all", children: "all rules" }),
                  /* @__PURE__ */ e(P, { value: "any", children: "any rule" })
                ] })
              ] })
            ] }),
            a.audience.rules.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: d ? "No extra rules: everyone the trigger finds." : "No rules: everyone who accepts marketing." }),
            a.audience.rules.map((t, r) => {
              const m = g[t.rule];
              return /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start", children: [
                /* @__PURE__ */ c(U, { value: t.rule, onValueChange: (l) => pe(r, { rule: l }), children: [
                  /* @__PURE__ */ e(K, { "aria-label": "Rule", children: /* @__PURE__ */ e(Y, { placeholder: "Choose a rule" }) }),
                  /* @__PURE__ */ e(q, { children: Ge(g).map(([l, N]) => /* @__PURE__ */ c(h.Fragment, { children: [
                    /* @__PURE__ */ e("div", { className: "cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground", children: l }),
                    N.map(([j, Be]) => /* @__PURE__ */ e(P, { value: j, children: Be.label }, j))
                  ] }, l)) })
                ] }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
                  /* @__PURE__ */ e(Ze, { def: m, value: t.value, currency: W, path: `audience.rules.${r}.value`, onChange: (l) => pe(r, { value: l }) }),
                  /* @__PURE__ */ e(O, { message: S(`audience.rules.${r}.value`) ?? S(`audience.rules.${r}.rule`) })
                ] }),
                /* @__PURE__ */ e(
                  s,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "sm",
                    "aria-label": "Remove rule",
                    onClick: () => z({ ...a.audience, rules: a.audience.rules.filter((l, N) => N !== r) }),
                    children: "Remove"
                  }
                )
              ] }, r);
            }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ e(
                s,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => z({ ...a.audience, rules: [...a.audience.rules, { rule: "no_order_for_days", value: xe(g.no_order_for_days) }] }),
                  children: "Add rule"
                }
              ),
              /* @__PURE__ */ e("p", { className: "cm:text-sm", "aria-live": "polite", children: d && a.audience.rules.length === 0 ? null : te(a.audience, g) ? je || b === null ? /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Counting…" }) : /* @__PURE__ */ c(M, { children: [
                /* @__PURE__ */ e("strong", { children: b.count.toLocaleString() }),
                " ",
                b.count === 1 ? "customer matches" : "customers match",
                d ? " these rules now" : ""
              ] }) : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Fill in the rules to see who matches." }) })
            ] }),
            b && b.sample.length > 0 && te(a.audience, g) && !(d && a.audience.rules.length === 0) && /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
              "For example: ",
              b.sample.map((t) => t.name || t.email).join(", ")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ c(x, { children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(y, { children: "Email" }),
            /* @__PURE__ */ c(f, { children: [
              "Each customer gets it in their language; empty parts use ",
              v.find((t) => t.code === C)?.name ?? C,
              "."
            ] })
          ] }),
          /* @__PURE__ */ c(p, { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ c(Se, { value: w, onValueChange: $e, children: [
              v.length > 1 && /* @__PURE__ */ e(Ne, { children: v.map((t) => /* @__PURE__ */ c(ke, { value: t.code, children: [
                t.name,
                t.code === C ? " (main)" : ""
              ] }, t.code)) }),
              v.map((t) => /* @__PURE__ */ e(Ce, { value: t.code, className: "cm:grid cm:gap-4 cm:pt-2", children: t.code === w && /* @__PURE__ */ c(M, { children: [
                L("subject", "Subject", "Hi {first_name|there}, something new for you"),
                L("preheader", "Preview text", "Shown after the subject in the inbox", "Optional. Most inboxes show it next to the subject."),
                /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-1.5", children: /* @__PURE__ */ e(
                  qe,
                  {
                    fields: J,
                    values: { body: fe.body },
                    errors: E,
                    pathPrefix: `content.${w}`,
                    onChange: (r) => X("body", String(r.body ?? ""))
                  }
                ) }),
                /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-2", children: [
                  L("button_label", "Button text", "Shop now", "Optional. Leave empty for no button."),
                  L("button_url", "Button link", "{store_url}", "https://…, /a-page, or a smart tag like {cart_url}.")
                ] })
              ] }) }, t.code))
            ] }),
            Z.length > 0 && /* @__PURE__ */ c("p", { role: "alert", className: "cm:text-sm cm:text-amber-700 cm:dark:text-amber-400", children: [
              "Unknown smart ",
              Z.length === 1 ? "tag" : "tags",
              ": ",
              Z.map((t) => `{${t}}`).join(", "),
              ". They will be sent as typed."
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ c(x, { children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(y, { children: "Smart tags" }),
            /* @__PURE__ */ c(f, { children: [
              "Replaced for each customer. Click one to put it in the subject, preview text or button you were editing (or to copy it for the text). Add a fallback after a bar: ",
              "{first_name|there}",
              "."
            ] })
          ] }),
          /* @__PURE__ */ e(p, { children: /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: Object.entries(_).map(([t, r]) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ c(
            "button",
            {
              type: "button",
              onMouseDown: (m) => m.preventDefault(),
              onClick: () => Ee(t),
              className: "cm:flex cm:w-full cm:items-baseline cm:justify-between cm:gap-2 cm:rounded cm:px-2 cm:py-1 cm:text-left cm:hover:bg-muted",
              children: [
                /* @__PURE__ */ e("code", { className: "cm:text-xs", children: `{${t}}` }),
                /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: r })
              ]
            }
          ) }, t)) }) })
        ] }),
        /* @__PURE__ */ c(x, { children: [
          /* @__PURE__ */ c(i, { children: [
            /* @__PURE__ */ e(y, { children: "Preview" }),
            /* @__PURE__ */ c(f, { children: [
              "With the first matching customer",
              u ? ` (${u.to})` : "",
              ", in the language you are editing."
            ] })
          ] }),
          /* @__PURE__ */ c(p, { className: "cm:grid cm:gap-3", children: [
            /* @__PURE__ */ e(s, { type: "button", variant: "outline", onClick: Ve, disabled: de, children: de ? "Rendering…" : u ? "Refresh preview" : "Show preview" }),
            u && /* @__PURE__ */ c(M, { children: [
              /* @__PURE__ */ c("p", { className: "cm:text-sm", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: "Subject:" }),
                " ",
                u.subject
              ] }),
              /* @__PURE__ */ e(
                s,
                {
                  type: "button",
                  variant: "link",
                  size: "sm",
                  className: "cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs",
                  onClick: () => ue(!0),
                  children: "Open full size"
                }
              ),
              /* @__PURE__ */ e("iframe", { title: "Email preview", srcDoc: u.html, sandbox: "", className: "cm:h-[32rem] cm:w-full cm:rounded-md cm:border cm:bg-white" })
            ] })
          ] })
        ] }),
        n.id && /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
          /* @__PURE__ */ e(s, { type: "button", variant: "ghost", size: "sm", onClick: () => $.post(o(`commerce/marketing/${n.id}/duplicate`)), children: "Duplicate" }),
          /* @__PURE__ */ e(
            s,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:text-destructive",
              onClick: () => window.confirm(`Delete "${n.name}"? Its results go too.`) && $.delete(o(`commerce/marketing/${n.id}`)),
              children: "Delete"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e(ce, { open: Fe, onOpenChange: V, children: /* @__PURE__ */ c(ne, { children: [
      /* @__PURE__ */ c(re, { children: [
        /* @__PURE__ */ c(ae, { children: [
          'Send "',
          n.name,
          '"'
        ] }),
        /* @__PURE__ */ c(le, { children: [
          b ? `${b.count.toLocaleString()} ${b.count === 1 ? "customer" : "customers"} match now.` : "",
          " The audience is counted again when sending starts; each customer gets it once."
        ] })
      ] }),
      /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1.5", children: [
        /* @__PURE__ */ e(T, { htmlFor: "send_at", children: "Send at (optional)" }),
        /* @__PURE__ */ e(R, { id: "send_at", type: "datetime-local", value: I, onChange: (t) => Re(t.target.value) }),
        /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: "Empty: now. Emails go out in the background, in batches." }),
        /* @__PURE__ */ e(O, { message: S("at") })
      ] }),
      /* @__PURE__ */ c(_e, { children: [
        /* @__PURE__ */ e(s, { variant: "outline", onClick: () => V(!1), children: "Not yet" }),
        /* @__PURE__ */ e(s, { onClick: () => $.post(o(`commerce/marketing/${n.id}/send`), I ? { at: new Date(I).toISOString() } : {}, {
          preserveScroll: !0,
          onSuccess: () => V(!1)
        }), children: I ? "Schedule" : "Send now" })
      ] })
    ] }) }),
    /* @__PURE__ */ e(ce, { open: De, onOpenChange: ue, children: /* @__PURE__ */ c(ne, { className: "cm:max-w-4xl", children: [
      /* @__PURE__ */ c(re, { children: [
        /* @__PURE__ */ c(ae, { children: [
          "Email preview",
          u ? `: ${u.subject}` : ""
        ] }),
        /* @__PURE__ */ e(le, { children: u ? `Rendered for ${u.to}.` : "" })
      ] }),
      u && /* @__PURE__ */ e("iframe", { title: "Email preview (full size)", srcDoc: u.html, sandbox: "", className: "cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" })
    ] }) })
  ] });
}
function Ze({ def: n, value: v, currency: C, path: g, onChange: _ }) {
  const { Input: D, Select: F, SelectContent: H, SelectItem: J, SelectTrigger: W, SelectValue: x } = ye;
  if (!n || n.input === "none") return /* @__PURE__ */ e("span", { className: "cm:self-center cm:text-sm cm:text-muted-foreground", children: "—" });
  if (n.input === "select")
    return /* @__PURE__ */ c(F, { value: String(v ?? ""), onValueChange: _, children: [
      /* @__PURE__ */ e(W, { "aria-label": n.label, children: /* @__PURE__ */ e(x, { placeholder: "Choose" }) }),
      /* @__PURE__ */ e(H, { children: (n.options ?? []).map((i) => /* @__PURE__ */ e(J, { value: i.value, children: i.label }, i.value)) })
    ] });
  if (n.input === "products" || n.input === "categories") {
    const i = { handle: g, type: "commerce_targets", config: { api: o("commerce/api/targets"), types: n.input === "products" ? ["product"] : ["term"] } }, y = (Array.isArray(v) ? v : []).map((f) => ({ ...f, type: n.input === "products" ? "product" : "term" }));
    return /* @__PURE__ */ e(Ke, { field: i, value: y, id: g.replace(/\W+/g, "-"), onChange: (f) => _((f ?? []).map((s) => ({ id: s.id, label: s.label }))) });
  }
  const p = n.input === "days" || n.input === "number" || n.input === "money";
  return /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
    n.input === "money" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: C }),
    /* @__PURE__ */ e(
      D,
      {
        "aria-label": n.label,
        type: p ? "number" : "text",
        min: p ? 0 : void 0,
        value: String(v ?? ""),
        onChange: (i) => _(p && i.target.value !== "" ? Number(i.target.value) : i.target.value)
      }
    ),
    n.input === "days" && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: "days" })
  ] });
}
export {
  nt as default
};
