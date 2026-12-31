import { i as O, u as se, a as le, b as p, t, e as me, R as de, g as oe, j as r, P as he, c as e, S as m, f, F as E, d as Z, h as pe, K as y, k as w, p as ue, s as ge, C as fe, A as x, l as F, m as xe } from "./main-BvhVSF-m.js";
import { S as Ne } from "./StoreTimeNote-Blq00Gme.js";
import { r as ve } from "./relative-BDmjuiVR.js";
import { s as l } from "./stack-DEgYvhGU.js";
const be = (i) => ({
  password: t("password"),
  code: t("emailed code"),
  google: t("Google"),
  registration: t("registration"),
  verification: t("email link")
})[i ?? ""] ?? i ?? "";
function Se({ customer: i, stats: o, account: c, roleOptions: _, roleLabels: C, orders: h, loyalty: s, saved: d, collapsed: K, can: u }) {
  const {
    Button: k,
    Input: B,
    Label: S,
    Textarea: J,
    Switch: Q,
    Checkbox: X,
    Table: Y,
    TableHeader: ee,
    TableBody: te,
    TableRow: M,
    TableHead: N,
    TableCell: v
  } = Z, ae = Z.useUnsavedChanges, { Link: b, router: re } = O;
  se();
  const z = i.name || i.email;
  le([{ label: t("Shop"), href: p("commerce") }, { label: t("Customers"), href: p("commerce/customers") }, { label: z }]);
  const R = `commerce/customers/${i.id}`, V = { name: i.name ?? "", phone: i.phone ?? "", note: i.note ?? "", accepts_marketing: i.accepts_marketing, roles: c?.roles ?? [] }, n = O.useForm(V), j = me(n, V, i.version, (a) => a.customer?.version), T = de.useRef(!1), A = () => {
    T.current || (T.current = !0, n.transform((a) => ({ ...a, version: j.version() })), n.put(p(R), { preserveScroll: !0, onSuccess: j.saved, onError: j.refused, onFinish: () => {
      T.current = !1;
    } }));
  };
  ae(n.isDirty, A);
  const [$, ie] = oe(), P = (a) => re.post(p(`${R}/${a}`), {}, { preserveScroll: !0 }), I = i.name ? `${i.name} (${i.email})` : i.email, q = async () => {
    await $({ title: t("Are you sure?"), description: t("Email :customer a link to choose a new password?", { customer: I }), confirmLabel: t("Send the link") }) && P("password-reset");
  }, U = async () => {
    await $({ title: t("Are you sure?"), description: t("Mark the email of :customer as verified? Only do this when you know the address is theirs: the welcome email goes there, and past orders made with it join their account.", { customer: I }), confirmLabel: t("Mark email verified") }) && P("verify");
  }, H = (a) => {
    navigator.clipboard?.writeText(a).then(() => xe.success(t("Copied")));
  }, D = (a) => C?.[a] ?? a, W = (c?.roles ?? []).filter((a) => _.includes(a)), ce = [
    ...h && h.total > 0 ? [{ label: t("View all orders"), href: p(h.url) }] : [],
    ...s ? [{ label: t("Adjust points"), href: p(s.url) }] : [],
    ...c && u.edit ? [{ label: t("Send a password reset link"), onSelect: q }] : [],
    ...c && u.edit && !c.email_verified ? [{ label: t("Mark email verified"), onSelect: U }] : [],
    ...u.delete && !i.anonymized ? [{ label: t("Remove personal data…"), destructive: !0, group: t("Delete"), onSelect: async () => {
      await $({ title: t("Remove this customer's personal data?"), description: t("Name, email, phone and addresses are deleted; orders keep their amounts. This can't be undone."), confirmLabel: t("Permanently remove"), destructive: !0 }) && P("anonymize");
    } }] : []
  ];
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      he,
      {
        primary: u.edit && /* @__PURE__ */ r(k, { type: "submit", form: "customer-profile", disabled: n.processing || !n.isDirty, children: [
          n.processing && /* @__PURE__ */ e(pe, {}),
          t("Save")
        ] }),
        title: z,
        back: { href: p("commerce/customers"), label: t("Back to customers") },
        description: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-1.5 cm:gap-y-0.5", children: [
          /* @__PURE__ */ e(G, { href: `mailto:${i.email}`, text: i.email, onCopy: H, copyLabel: t("Copy email") }),
          i.phone && /* @__PURE__ */ r(E, { children: [
            /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "·" }),
            /* @__PURE__ */ e(G, { href: `https://wa.me/${i.phone.replace(/\D/g, "")}`, text: i.phone, external: !0, onCopy: H, copyLabel: t("Copy phone") })
          ] })
        ] }),
        menu: ce,
        children: [
          /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            i.anonymized && /* @__PURE__ */ e(m, { tone: "neutral", children: t("Personal data removed") }),
            c ? /* @__PURE__ */ e(m, { tone: "ok", children: t("Registered") }) : /* @__PURE__ */ e(m, { children: t("No account yet") }),
            c && (c.email_verified ? /* @__PURE__ */ e(m, { tone: "ok", children: t("Email verified") }) : /* @__PURE__ */ e(m, { tone: "warning", children: t("Email not verified") })),
            W.map((a) => /* @__PURE__ */ e(m, { children: D(a) }, a)),
            i.accepts_marketing && /* @__PURE__ */ e(m, { children: t("Accepts marketing") }),
            i.deletion_requested_at && /* @__PURE__ */ e(m, { tone: "warning", children: t("Deletion requested :date", { date: f(i.deletion_requested_at) }) })
          ] }),
          /* @__PURE__ */ e(Ne, { className: "cm:mt-1.5" })
        ]
      }
    ),
    /* @__PURE__ */ r("div", { className: `cm:grid cm:grid-cols-2 cm:gap-4 cm:sm:grid-cols-3 ${s ? "cm:xl:grid-cols-5" : "cm:xl:grid-cols-4"}`, "data-customer-stats": !0, children: [
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "orders", label: t("Orders"), value: w(o.orders), hint: o.has_cancelled ? t("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "spent", label: t("Total spent"), value: o.spent, hint: o.has_cancelled ? t("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "average", label: t("Average order"), value: o.average ?? "—" } }),
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "last", label: t("Last order"), value: o.last_order_at ? ve(o.last_order_at, { timeZone: ge(), locale: ue() }) : "—", hint: o.last_order_at ? f(o.last_order_at) : void 0 } }),
      s && /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "points", label: t("Points"), value: w(s.balance), hint: s.value, href: s.url } })
    ] }),
    /* @__PURE__ */ e(fe, { page: "customers", initial: K, children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        h && /* @__PURE__ */ e(
          x,
          {
            id: "orders",
            collapsible: !0,
            title: t("Orders"),
            summary: h.total > 0 ? t(":count orders", { count: h.total }) : t("None yet"),
            contentClassName: "cm:px-0 cm:pb-0",
            actions: h.total > 0 ? /* @__PURE__ */ e(k, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(b, { href: p(h.url), children: t("View all") }) }) : void 0,
            children: h.rows.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: t("No orders yet.") }) : /* @__PURE__ */ r(E, { children: [
              /* @__PURE__ */ e("div", { className: "cm:border-t", children: /* @__PURE__ */ r(Y, { ...l.table, className: `${l.table.className} cm:lg:max-2xl:[&_:is(th,td)]:not-first:not-last:px-2.5`, children: [
                /* @__PURE__ */ e(ee, { className: "cm:bg-muted/60", ...l.group, children: /* @__PURE__ */ r(M, { className: "cm:hover:bg-transparent", ...l.row, children: [
                  /* @__PURE__ */ e(N, { className: "cm:pl-6", ...l.head(), children: t("Order number") }),
                  /* @__PURE__ */ e(N, { ...l.head(), children: t("Date") }),
                  /* @__PURE__ */ e(N, { ...l.head(), children: t("Status") }),
                  /* @__PURE__ */ e(N, { className: "cm:lg:max-2xl:hidden", ...l.head(), children: t("Payment") }),
                  /* @__PURE__ */ e(N, { className: "cm:text-right cm:lg:max-2xl:hidden", ...l.head(), children: t("Items") }),
                  /* @__PURE__ */ e(N, { className: "cm:pr-6 cm:text-right", ...l.head(), children: t("Total") })
                ] }) }),
                /* @__PURE__ */ e(te, { ...l.group, children: h.rows.map((a) => /* @__PURE__ */ r(M, { ...l.row, children: [
                  /* @__PURE__ */ r(v, { className: "cm:pl-6", ...l.title, children: [
                    /* @__PURE__ */ e(b, { href: p(a.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: a.number }),
                    a.number_note && /* @__PURE__ */ e("div", { className: "cm:text-xs cm:text-muted-foreground", children: a.number_note })
                  ] }),
                  /* @__PURE__ */ e(v, { className: "cm:text-muted-foreground", ...l.field(t("Date")), children: a.date }),
                  /* @__PURE__ */ e(v, { ...l.field(t("Status")), children: /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:gap-1", children: [
                    /* @__PURE__ */ e(m, { tone: a.status_tone, children: a.status }),
                    a.payment && /* @__PURE__ */ e("span", { className: "cm:hidden cm:lg:max-2xl:inline", children: /* @__PURE__ */ e(m, { tone: a.payment_tone, children: a.payment }) })
                  ] }) }),
                  /* @__PURE__ */ e(v, { className: "cm:lg:max-2xl:hidden", ...l.field(t("Payment")), children: a.payment ? /* @__PURE__ */ e(m, { tone: a.payment_tone, children: a.payment }) : "—" }),
                  /* @__PURE__ */ e(v, { className: "cm:text-right cm:tabular-nums cm:lg:max-2xl:hidden", ...l.field(t("Items")), children: a.items }),
                  /* @__PURE__ */ e(v, { className: "cm:pr-6 cm:text-right cm:tabular-nums", ...l.field(t("Total")), children: a.total })
                ] }, a.id)) })
              ] }) }),
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground", children: [
                /* @__PURE__ */ e("span", { children: t(":shown of :total", { shown: h.rows.length, total: h.total }) }),
                /* @__PURE__ */ r(b, { href: p(h.url), className: "cm:font-medium cm:text-foreground cm:underline-offset-4 cm:hover:underline", children: [
                  t("View all orders"),
                  " →"
                ] })
              ] })
            ] })
          }
        ),
        s && /* @__PURE__ */ e(
          x,
          {
            id: "points",
            collapsible: !0,
            title: t("Loyalty points"),
            summary: t(":points points", { points: w(s.balance) }),
            actions: /* @__PURE__ */ e(k, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(b, { href: p(s.url), children: t("Adjust points") }) }),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4 cm:text-sm", children: [
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-baseline cm:gap-x-3 cm:gap-y-1", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: w(s.balance) }),
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("points · worth :amount", { amount: s.value }) }),
                s.expiring && /* @__PURE__ */ e(m, { tone: "warning", children: t(":points expire :date", { points: w(s.expiring.points), date: f(s.expiring.date) }) })
              ] }),
              s.recent.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("No points activity yet.") }) : /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border cm:border-t", children: s.recent.map((a) => /* @__PURE__ */ r("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-2.5", children: [
                /* @__PURE__ */ r("span", { className: "cm:min-w-0", children: [
                  /* @__PURE__ */ r("span", { className: "cm:block", children: [
                    a.kind,
                    a.note ? /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: [
                      " · ",
                      a.note
                    ] }) : null
                  ] }),
                  /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: F(a.created_at) })
                ] }),
                /* @__PURE__ */ r("span", { className: `cm:shrink-0 cm:font-medium cm:tabular-nums ${a.points > 0 ? "cm:text-emerald-700 cm:dark:text-emerald-400" : a.points < 0 ? "cm:text-red-700 cm:dark:text-red-400" : ""}`, children: [
                  a.points > 0 ? "+" : a.points < 0 ? "−" : "",
                  w(Math.abs(a.points))
                ] })
              ] }, a.id)) }),
              /* @__PURE__ */ r(b, { href: p(s.url), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: [
                t("All points activity"),
                " →"
              ] })
            ] })
          }
        ),
        /* @__PURE__ */ e(x, { id: "addresses", collapsible: !0, title: t("Addresses"), summary: i.addresses.length > 0 ? t(":count saved", { count: i.addresses.length }) : t("None saved"), children: i.addresses.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No saved addresses.") }) : /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: i.addresses.map((a) => /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5 cm:rounded-md cm:border cm:p-3 cm:text-sm", children: [
          (a.label || a.default_shipping || a.default_billing) && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            a.label && /* @__PURE__ */ e("span", { className: "cm:mr-0.5 cm:font-medium", children: a.label }),
            a.default_shipping && /* @__PURE__ */ e(m, { tone: "outline", children: t("Default shipping") }),
            a.default_billing && /* @__PURE__ */ e(m, { tone: "outline", children: t("Default billing") })
          ] }),
          /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: a.text }),
          a.pin_url ? /* @__PURE__ */ r("a", { href: a.pin_url, target: "_blank", rel: "noopener noreferrer", className: "cm:inline-flex cm:w-fit cm:items-center cm:gap-1 cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: [
            /* @__PURE__ */ e(we, {}),
            " ",
            t("Map pin")
          ] }) : /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("No map pin") })
        ] }, a.id)) }) }),
        (d.cart || d.wishlist_count > 0) && /* @__PURE__ */ e(
          x,
          {
            id: "saved",
            collapsible: !0,
            title: t("Cart and wishlist"),
            summary: [d.cart ? t(":count in the cart", { count: d.cart.quantity }) : null, d.wishlist_count > 0 ? t(":count saved", { count: d.wishlist_count }) : null].filter(Boolean).join(" · "),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-5 cm:text-sm cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5", children: [
                /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: t("In the cart") }),
                d.cart ? /* @__PURE__ */ r(E, { children: [
                  /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: d.cart.lines.map((a, g) => /* @__PURE__ */ r("li", { children: [
                    a.quantity,
                    " × ",
                    a.title
                  ] }, g)) }),
                  d.cart.updated_at && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Last changed :date", { date: F(d.cart.updated_at) }) })
                ] }) : /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Empty") })
              ] }),
              /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5", children: [
                /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: t("Wishlist") }),
                d.wishlist.length > 0 ? /* @__PURE__ */ r("ul", { className: "cm:grid cm:gap-1", children: [
                  d.wishlist.map((a, g) => /* @__PURE__ */ e("li", { children: a.href ? /* @__PURE__ */ e(b, { href: p(a.href), className: "cm:underline-offset-4 cm:hover:underline", children: a.title }) : a.title }, g)),
                  d.wishlist_count > d.wishlist.length && /* @__PURE__ */ e("li", { className: "cm:text-muted-foreground", children: t("and :count more", { count: d.wishlist_count - d.wishlist.length }) })
                ] }) : /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Empty") })
              ] })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ r("form", { id: "customer-profile", className: "cm:grid cm:gap-6", onSubmit: (a) => {
          a.preventDefault(), A();
        }, children: [
          j.notice(A),
          /* @__PURE__ */ e(x, { id: "profile", collapsible: !0, title: t("Profile"), summary: [n.data.name, n.data.phone].filter(Boolean).join(" · "), children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(S, { htmlFor: "c-name", children: t("Name") }),
              /* @__PURE__ */ e(B, { id: "c-name", disabled: !u.edit, value: n.data.name, onChange: (a) => n.setData("name", a.target.value) }),
              n.errors.name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.name })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(S, { htmlFor: "c-phone", children: t("Phone") }),
              /* @__PURE__ */ e(B, { id: "c-phone", type: "tel", disabled: !u.edit, value: n.data.phone, onChange: (a) => n.setData("phone", a.target.value) }),
              n.errors.phone && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.phone })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ r("span", { className: "cm:grid cm:gap-0.5", children: [
                /* @__PURE__ */ e(S, { htmlFor: "c-marketing", children: t("Accepts marketing") }),
                i.accepts_marketing && i.marketing_consent_at && /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("Since :date", { date: f(i.marketing_consent_at) }) })
              ] }),
              /* @__PURE__ */ e(Q, { id: "c-marketing", disabled: !u.edit, checked: n.data.accepts_marketing, onCheckedChange: (a) => n.setData("accepts_marketing", a) })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(S, { htmlFor: "c-note", children: t("Note (staff only)") }),
              /* @__PURE__ */ e(J, { id: "c-note", rows: 3, disabled: !u.edit, value: n.data.note, onChange: (a) => n.setData("note", a.target.value) }),
              n.errors.note && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.note })
            ] })
          ] }) }),
          c && /* @__PURE__ */ e(x, { id: "roles", collapsible: !0, title: t("Customer roles"), summary: W.map(D).join(", ") || t("None"), children: /* @__PURE__ */ r("fieldset", { className: "cm:grid cm:gap-2.5", children: [
            /* @__PURE__ */ e("legend", { className: "cm:sr-only", children: t("Customer roles") }),
            _.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No customer roles yet.") }),
            _.map((a) => /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              /* @__PURE__ */ e(
                X,
                {
                  disabled: !u.edit,
                  checked: n.data.roles.includes(a),
                  onCheckedChange: (g) => n.setData("roles", g ? [...n.data.roles, a] : n.data.roles.filter((ne) => ne !== a))
                }
              ),
              D(a)
            ] }, a)),
            c.other_roles.length > 0 && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Also has :roles, managed in Users.", { roles: c.other_roles.map(D).join(", ") }) }),
            Object.entries(n.errors).filter(([a]) => a.startsWith("roles")).map(([a, g]) => /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: String(g) }, a))
          ] }) }),
          u.edit && /* @__PURE__ */ e("div", { className: "cm:flex cm:items-center cm:gap-3", children: n.isDirty && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: t("Unsaved changes") }) })
        ] }),
        c && /* @__PURE__ */ r(x, { id: "account", collapsible: !0, title: t("Account"), summary: c.email_verified ? t("Email verified") : t("Email not verified"), children: [
          /* @__PURE__ */ r("dl", { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ e(L, { label: t("Email"), children: c.email_verified ? c.email_verified_at ? t("Verified :date", { date: f(c.email_verified_at) }) : t("Verified") : t("Not verified") }),
            /* @__PURE__ */ e(L, { label: t("Created"), children: f(c.created_at ?? i.created_at) }),
            /* @__PURE__ */ e(L, { label: t("Last sign-in"), children: c.last_sign_in ? `${F(c.last_sign_in.at)}${c.last_sign_in.method ? ` · ${be(c.last_sign_in.method)}` : ""}` : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Not recorded yet") }) }),
            /* @__PURE__ */ e(L, { label: t("Signs in with"), children: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:justify-end cm:gap-1", children: [
              c.code && /* @__PURE__ */ e(m, { children: t("Emailed code") }),
              c.password && /* @__PURE__ */ e(m, { children: t("Password") }),
              c.google && /* @__PURE__ */ e("span", { title: c.google, children: /* @__PURE__ */ e(m, { children: t("Google") }) })
            ] }) })
          ] }),
          u.edit && /* @__PURE__ */ r("div", { className: "cm:mt-4 cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ e(k, { type: "button", variant: "outline", size: "sm", onClick: q, children: t("Send a password reset link") }),
            !c.email_verified && /* @__PURE__ */ e(k, { type: "button", variant: "outline", size: "sm", onClick: U, children: t("Mark email verified") })
          ] })
        ] }),
        !c && /* @__PURE__ */ e("p", { className: "cm:px-1 cm:text-sm cm:text-muted-foreground", children: t("Customer since :date. No account yet: their orders join one when they sign up with this email.", { date: f(i.created_at) }) })
      ] })
    ] }) }),
    ie
  ] });
}
function L({ label: i, children: o }) {
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4", children: [
    /* @__PURE__ */ e("dt", { className: "cm:shrink-0 cm:text-muted-foreground", children: i }),
    /* @__PURE__ */ e("dd", { className: "cm:min-w-0 cm:text-right", children: o })
  ] });
}
function G({ href: i, text: o, external: c, onCopy: _, copyLabel: C }) {
  return /* @__PURE__ */ r("span", { className: "cm:inline-flex cm:items-center cm:gap-0.5", children: [
    /* @__PURE__ */ e("a", { href: i, ...c ? { target: "_blank", rel: "noopener noreferrer" } : {}, className: "cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: o }),
    /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        onClick: () => _(o),
        "aria-label": C,
        title: C,
        className: "cm:inline-flex cm:size-6 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-foreground cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:outline-none",
        children: /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "13", height: "13", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
          /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2" }),
          /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
        ] })
      }
    )
  ] });
}
function we() {
  return /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" }),
    /* @__PURE__ */ e("circle", { cx: "12", cy: "10", r: "3" })
  ] });
}
export {
  Se as default
};
