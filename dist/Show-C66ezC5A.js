import { i as O, u as se, a as le, b as p, t as e, e as me, R as de, g as oe, j as r, P as he, c as t, S as m, f, F as E, K as y, h as w, p as pe, s as ue, C as ge, A as x, d as Z, k as F, l as fe } from "./main-DshkFoqQ.js";
import { S as xe } from "./StoreTimeNote-N7G5JHzn.js";
import { r as Ne } from "./relative-BDmjuiVR.js";
import { s as l } from "./stack-DEgYvhGU.js";
const ve = (i) => ({
  password: e("password"),
  code: e("emailed code"),
  google: e("Google"),
  registration: e("registration"),
  verification: e("email link")
})[i ?? ""] ?? i ?? "";
function Ce({ customer: i, stats: o, account: c, roleOptions: _, roleLabels: C, orders: h, loyalty: s, saved: d, collapsed: K, can: u }) {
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
  le([{ label: e("Shop"), href: p("commerce") }, { label: e("Customers"), href: p("commerce/customers") }, { label: z }]);
  const R = `commerce/customers/${i.id}`, V = { name: i.name ?? "", phone: i.phone ?? "", note: i.note ?? "", accepts_marketing: i.accepts_marketing, roles: c?.roles ?? [] }, n = O.useForm(V), j = me(n, V, i.version, (a) => a.customer?.version), T = de.useRef(!1), A = () => {
    T.current || (T.current = !0, n.transform((a) => ({ ...a, version: j.version() })), n.put(p(R), { preserveScroll: !0, onSuccess: j.saved, onError: j.refused, onFinish: () => {
      T.current = !1;
    } }));
  };
  ae(n.isDirty, A);
  const [$, ie] = oe(), P = (a) => re.post(p(`${R}/${a}`), {}, { preserveScroll: !0 }), I = i.name ? `${i.name} (${i.email})` : i.email, q = async () => {
    await $({ title: e("Are you sure?"), description: e("Email :customer a link to choose a new password?", { customer: I }), confirmLabel: e("Send the link") }) && P("password-reset");
  }, U = async () => {
    await $({ title: e("Are you sure?"), description: e("Mark the email of :customer as verified? Only do this when you know the address is theirs: the welcome email goes there, and past orders made with it join their account.", { customer: I }), confirmLabel: e("Mark email verified") }) && P("verify");
  }, H = (a) => {
    navigator.clipboard?.writeText(a).then(() => fe.success(e("Copied")));
  }, D = (a) => C?.[a] ?? a, W = (c?.roles ?? []).filter((a) => _.includes(a)), ce = [
    ...h && h.total > 0 ? [{ label: e("View all orders"), href: p(h.url) }] : [],
    ...s ? [{ label: e("Adjust points"), href: p(s.url) }] : [],
    ...c && u.edit ? [{ label: e("Send a password reset link"), onSelect: q }] : [],
    ...c && u.edit && !c.email_verified ? [{ label: e("Mark email verified"), onSelect: U }] : [],
    ...u.delete && !i.anonymized ? [{ label: e("Remove personal data…"), destructive: !0, group: e("Delete"), onSelect: async () => {
      await $({ title: e("Remove this customer's personal data?"), description: e("Name, email, phone and addresses are deleted; orders keep their amounts. This can't be undone."), confirmLabel: e("Permanently remove"), destructive: !0 }) && P("anonymize");
    } }] : []
  ];
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      he,
      {
        title: z,
        back: { href: p("commerce/customers"), label: e("Back to customers") },
        description: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-1.5 cm:gap-y-0.5", children: [
          /* @__PURE__ */ t(G, { href: `mailto:${i.email}`, text: i.email, onCopy: H, copyLabel: e("Copy email") }),
          i.phone && /* @__PURE__ */ r(E, { children: [
            /* @__PURE__ */ t("span", { "aria-hidden": "true", children: "·" }),
            /* @__PURE__ */ t(G, { href: `https://wa.me/${i.phone.replace(/\D/g, "")}`, text: i.phone, external: !0, onCopy: H, copyLabel: e("Copy phone") })
          ] })
        ] }),
        menu: ce,
        children: [
          /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            i.anonymized && /* @__PURE__ */ t(m, { tone: "neutral", children: e("Personal data removed") }),
            c ? /* @__PURE__ */ t(m, { tone: "ok", children: e("Registered") }) : /* @__PURE__ */ t(m, { children: e("No account yet") }),
            c && (c.email_verified ? /* @__PURE__ */ t(m, { tone: "ok", children: e("Email verified") }) : /* @__PURE__ */ t(m, { tone: "warning", children: e("Email not verified") })),
            W.map((a) => /* @__PURE__ */ t(m, { children: D(a) }, a)),
            i.accepts_marketing && /* @__PURE__ */ t(m, { children: e("Accepts marketing") }),
            i.deletion_requested_at && /* @__PURE__ */ t(m, { tone: "warning", children: e("Deletion requested :date", { date: f(i.deletion_requested_at) }) })
          ] }),
          /* @__PURE__ */ t(xe, { className: "cm:mt-1.5" })
        ]
      }
    ),
    /* @__PURE__ */ r("div", { className: `cm:grid cm:grid-cols-2 cm:gap-4 cm:sm:grid-cols-3 ${s ? "cm:xl:grid-cols-5" : "cm:xl:grid-cols-4"}`, "data-customer-stats": !0, children: [
      /* @__PURE__ */ t(y, { compact: !0, kpi: { key: "orders", label: e("Orders"), value: w(o.orders), hint: o.has_cancelled ? e("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ t(y, { compact: !0, kpi: { key: "spent", label: e("Total spent"), value: o.spent, hint: o.has_cancelled ? e("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ t(y, { compact: !0, kpi: { key: "average", label: e("Average order"), value: o.average ?? "—" } }),
      /* @__PURE__ */ t(y, { compact: !0, kpi: { key: "last", label: e("Last order"), value: o.last_order_at ? Ne(o.last_order_at, { timeZone: ue(), locale: pe() }) : "—", hint: o.last_order_at ? f(o.last_order_at) : void 0 } }),
      s && /* @__PURE__ */ t(y, { compact: !0, kpi: { key: "points", label: e("Points"), value: w(s.balance), hint: s.value, href: s.url } })
    ] }),
    /* @__PURE__ */ t(ge, { page: "customers", initial: K, children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        h && /* @__PURE__ */ t(
          x,
          {
            id: "orders",
            collapsible: !0,
            title: e("Orders"),
            summary: h.total > 0 ? e(":count orders", { count: h.total }) : e("None yet"),
            contentClassName: "cm:px-0 cm:pb-0",
            actions: h.total > 0 ? /* @__PURE__ */ t(k, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(b, { href: p(h.url), children: e("View all") }) }) : void 0,
            children: h.rows.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: e("No orders yet.") }) : /* @__PURE__ */ r(E, { children: [
              /* @__PURE__ */ t("div", { className: "cm:border-t", children: /* @__PURE__ */ r(Y, { ...l.table, className: `${l.table.className} cm:lg:max-2xl:[&_:is(th,td)]:not-first:not-last:px-2.5`, children: [
                /* @__PURE__ */ t(ee, { className: "cm:bg-muted/60", ...l.group, children: /* @__PURE__ */ r(M, { className: "cm:hover:bg-transparent", ...l.row, children: [
                  /* @__PURE__ */ t(N, { className: "cm:pl-6", ...l.head(), children: e("Order") }),
                  /* @__PURE__ */ t(N, { ...l.head(), children: e("Date") }),
                  /* @__PURE__ */ t(N, { ...l.head(), children: e("Status") }),
                  /* @__PURE__ */ t(N, { className: "cm:lg:max-2xl:hidden", ...l.head(), children: e("Payment") }),
                  /* @__PURE__ */ t(N, { className: "cm:text-right cm:lg:max-2xl:hidden", ...l.head(), children: e("Items") }),
                  /* @__PURE__ */ t(N, { className: "cm:pr-6 cm:text-right", ...l.head(), children: e("Total") })
                ] }) }),
                /* @__PURE__ */ t(te, { ...l.group, children: h.rows.map((a) => /* @__PURE__ */ r(M, { ...l.row, children: [
                  /* @__PURE__ */ r(v, { className: "cm:pl-6", ...l.title, children: [
                    /* @__PURE__ */ t(b, { href: p(a.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: a.number }),
                    a.number_note && /* @__PURE__ */ t("div", { className: "cm:text-xs cm:text-muted-foreground", children: a.number_note })
                  ] }),
                  /* @__PURE__ */ t(v, { className: "cm:text-muted-foreground", ...l.field(e("Date")), children: a.date }),
                  /* @__PURE__ */ t(v, { ...l.field(e("Status")), children: /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:gap-1", children: [
                    /* @__PURE__ */ t(m, { tone: a.status_tone, children: a.status }),
                    a.payment && /* @__PURE__ */ t("span", { className: "cm:hidden cm:lg:max-2xl:inline", children: /* @__PURE__ */ t(m, { tone: a.payment_tone, children: a.payment }) })
                  ] }) }),
                  /* @__PURE__ */ t(v, { className: "cm:lg:max-2xl:hidden", ...l.field(e("Payment")), children: a.payment ? /* @__PURE__ */ t(m, { tone: a.payment_tone, children: a.payment }) : "—" }),
                  /* @__PURE__ */ t(v, { className: "cm:text-right cm:tabular-nums cm:lg:max-2xl:hidden", ...l.field(e("Items")), children: a.items }),
                  /* @__PURE__ */ t(v, { className: "cm:pr-6 cm:text-right cm:tabular-nums", ...l.field(e("Total")), children: a.total })
                ] }, a.id)) })
              ] }) }),
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground", children: [
                /* @__PURE__ */ t("span", { children: e(":shown of :total", { shown: h.rows.length, total: h.total }) }),
                /* @__PURE__ */ r(b, { href: p(h.url), className: "cm:font-medium cm:text-foreground cm:underline-offset-4 cm:hover:underline", children: [
                  e("View all orders"),
                  " →"
                ] })
              ] })
            ] })
          }
        ),
        s && /* @__PURE__ */ t(
          x,
          {
            id: "points",
            collapsible: !0,
            title: e("Loyalty points"),
            summary: e(":points points", { points: w(s.balance) }),
            actions: /* @__PURE__ */ t(k, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t(b, { href: p(s.url), children: e("Adjust points") }) }),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4 cm:text-sm", children: [
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-baseline cm:gap-x-3 cm:gap-y-1", children: [
                /* @__PURE__ */ t("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: w(s.balance) }),
                /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("points · worth :amount", { amount: s.value }) }),
                s.expiring && /* @__PURE__ */ t(m, { tone: "warning", children: e(":points expire :date", { points: w(s.expiring.points), date: f(s.expiring.date) }) })
              ] }),
              s.recent.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("No points activity yet.") }) : /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border cm:border-t", children: s.recent.map((a) => /* @__PURE__ */ r("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-2.5", children: [
                /* @__PURE__ */ r("span", { className: "cm:min-w-0", children: [
                  /* @__PURE__ */ r("span", { className: "cm:block", children: [
                    a.kind,
                    a.note ? /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: [
                      " · ",
                      a.note
                    ] }) : null
                  ] }),
                  /* @__PURE__ */ t("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: F(a.created_at) })
                ] }),
                /* @__PURE__ */ r("span", { className: `cm:shrink-0 cm:font-medium cm:tabular-nums ${a.points > 0 ? "cm:text-emerald-700 cm:dark:text-emerald-400" : a.points < 0 ? "cm:text-red-700 cm:dark:text-red-400" : ""}`, children: [
                  a.points > 0 ? "+" : a.points < 0 ? "−" : "",
                  w(Math.abs(a.points))
                ] })
              ] }, a.id)) }),
              /* @__PURE__ */ r(b, { href: p(s.url), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: [
                e("All points activity"),
                " →"
              ] })
            ] })
          }
        ),
        /* @__PURE__ */ t(x, { id: "addresses", collapsible: !0, title: e("Addresses"), summary: i.addresses.length > 0 ? e(":count saved", { count: i.addresses.length }) : e("None saved"), children: i.addresses.length === 0 ? /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("No saved addresses.") }) : /* @__PURE__ */ t("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: i.addresses.map((a) => /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5 cm:rounded-md cm:border cm:p-3 cm:text-sm", children: [
          (a.label || a.default_shipping || a.default_billing) && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            a.label && /* @__PURE__ */ t("span", { className: "cm:mr-0.5 cm:font-medium", children: a.label }),
            a.default_shipping && /* @__PURE__ */ t(m, { tone: "outline", children: e("Default shipping") }),
            a.default_billing && /* @__PURE__ */ t(m, { tone: "outline", children: e("Default billing") })
          ] }),
          /* @__PURE__ */ t("p", { className: "cm:whitespace-pre-line", children: a.text }),
          a.pin_url ? /* @__PURE__ */ r("a", { href: a.pin_url, target: "_blank", rel: "noopener noreferrer", className: "cm:inline-flex cm:w-fit cm:items-center cm:gap-1 cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: [
            /* @__PURE__ */ t(be, {}),
            " ",
            e("Map pin")
          ] }) : /* @__PURE__ */ t("span", { className: "cm:text-xs cm:text-muted-foreground", children: e("No map pin") })
        ] }, a.id)) }) }),
        (d.cart || d.wishlist_count > 0) && /* @__PURE__ */ t(
          x,
          {
            id: "saved",
            collapsible: !0,
            title: e("Cart and wishlist"),
            summary: [d.cart ? e(":count in the cart", { count: d.cart.quantity }) : null, d.wishlist_count > 0 ? e(":count saved", { count: d.wishlist_count }) : null].filter(Boolean).join(" · "),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-5 cm:text-sm cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5", children: [
                /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: e("In the cart") }),
                d.cart ? /* @__PURE__ */ r(E, { children: [
                  /* @__PURE__ */ t("ul", { className: "cm:grid cm:gap-1", children: d.cart.lines.map((a, g) => /* @__PURE__ */ r("li", { children: [
                    a.quantity,
                    " × ",
                    a.title
                  ] }, g)) }),
                  d.cart.updated_at && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Last changed :date", { date: F(d.cart.updated_at) }) })
                ] }) : /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Empty") })
              ] }),
              /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5", children: [
                /* @__PURE__ */ t("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: e("Wishlist") }),
                d.wishlist.length > 0 ? /* @__PURE__ */ r("ul", { className: "cm:grid cm:gap-1", children: [
                  d.wishlist.map((a, g) => /* @__PURE__ */ t("li", { children: a.href ? /* @__PURE__ */ t(b, { href: p(a.href), className: "cm:underline-offset-4 cm:hover:underline", children: a.title }) : a.title }, g)),
                  d.wishlist_count > d.wishlist.length && /* @__PURE__ */ t("li", { className: "cm:text-muted-foreground", children: e("and :count more", { count: d.wishlist_count - d.wishlist.length }) })
                ] }) : /* @__PURE__ */ t("p", { className: "cm:text-muted-foreground", children: e("Empty") })
              ] })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ r("form", { className: "cm:grid cm:gap-6", onSubmit: (a) => {
          a.preventDefault(), A();
        }, children: [
          j.notice(A),
          /* @__PURE__ */ t(x, { id: "profile", collapsible: !0, title: e("Profile"), summary: [n.data.name, n.data.phone].filter(Boolean).join(" · "), children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(S, { htmlFor: "c-name", children: e("Name") }),
              /* @__PURE__ */ t(B, { id: "c-name", disabled: !u.edit, value: n.data.name, onChange: (a) => n.setData("name", a.target.value) }),
              n.errors.name && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.name })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(S, { htmlFor: "c-phone", children: e("Phone") }),
              /* @__PURE__ */ t(B, { id: "c-phone", type: "tel", disabled: !u.edit, value: n.data.phone, onChange: (a) => n.setData("phone", a.target.value) }),
              n.errors.phone && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.phone })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ r("span", { className: "cm:grid cm:gap-0.5", children: [
                /* @__PURE__ */ t(S, { htmlFor: "c-marketing", children: e("Accepts marketing") }),
                i.accepts_marketing && i.marketing_consent_at && /* @__PURE__ */ t("span", { className: "cm:text-xs cm:text-muted-foreground", children: e("Since :date", { date: f(i.marketing_consent_at) }) })
              ] }),
              /* @__PURE__ */ t(Q, { id: "c-marketing", disabled: !u.edit, checked: n.data.accepts_marketing, onCheckedChange: (a) => n.setData("accepts_marketing", a) })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ t(S, { htmlFor: "c-note", children: e("Note (staff only)") }),
              /* @__PURE__ */ t(J, { id: "c-note", rows: 3, disabled: !u.edit, value: n.data.note, onChange: (a) => n.setData("note", a.target.value) }),
              n.errors.note && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.note })
            ] })
          ] }) }),
          c && /* @__PURE__ */ t(x, { id: "roles", collapsible: !0, title: e("Customer roles"), summary: W.map(D).join(", ") || e("None"), children: /* @__PURE__ */ r("fieldset", { className: "cm:grid cm:gap-2.5", children: [
            /* @__PURE__ */ t("legend", { className: "cm:sr-only", children: e("Customer roles") }),
            _.length === 0 && /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e("No customer roles yet.") }),
            _.map((a) => /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              /* @__PURE__ */ t(
                X,
                {
                  disabled: !u.edit,
                  checked: n.data.roles.includes(a),
                  onCheckedChange: (g) => n.setData("roles", g ? [...n.data.roles, a] : n.data.roles.filter((ne) => ne !== a))
                }
              ),
              D(a)
            ] }, a)),
            c.other_roles.length > 0 && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e("Also has :roles, managed in Users.", { roles: c.other_roles.map(D).join(", ") }) }),
            Object.entries(n.errors).filter(([a]) => a.startsWith("roles")).map(([a, g]) => /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-destructive", children: String(g) }, a))
          ] }) }),
          u.edit && /* @__PURE__ */ r("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
            /* @__PURE__ */ t(k, { type: "submit", disabled: n.processing || !n.isDirty, children: e("Save") }),
            n.isDirty && /* @__PURE__ */ t("span", { className: "cm:text-sm cm:text-muted-foreground", children: e("Unsaved changes") })
          ] })
        ] }),
        c && /* @__PURE__ */ r(x, { id: "account", collapsible: !0, title: e("Account"), summary: c.email_verified ? e("Email verified") : e("Email not verified"), children: [
          /* @__PURE__ */ r("dl", { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ t(L, { label: e("Email"), children: c.email_verified ? c.email_verified_at ? e("Verified :date", { date: f(c.email_verified_at) }) : e("Verified") : e("Not verified") }),
            /* @__PURE__ */ t(L, { label: e("Created"), children: f(c.created_at ?? i.created_at) }),
            /* @__PURE__ */ t(L, { label: e("Last sign-in"), children: c.last_sign_in ? `${F(c.last_sign_in.at)}${c.last_sign_in.method ? ` · ${ve(c.last_sign_in.method)}` : ""}` : /* @__PURE__ */ t("span", { className: "cm:text-muted-foreground", children: e("Not recorded yet") }) }),
            /* @__PURE__ */ t(L, { label: e("Signs in with"), children: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:justify-end cm:gap-1", children: [
              c.code && /* @__PURE__ */ t(m, { children: e("Emailed code") }),
              c.password && /* @__PURE__ */ t(m, { children: e("Password") }),
              c.google && /* @__PURE__ */ t("span", { title: c.google, children: /* @__PURE__ */ t(m, { children: e("Google") }) })
            ] }) })
          ] }),
          u.edit && /* @__PURE__ */ r("div", { className: "cm:mt-4 cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ t(k, { type: "button", variant: "outline", size: "sm", onClick: q, children: e("Send a password reset link") }),
            !c.email_verified && /* @__PURE__ */ t(k, { type: "button", variant: "outline", size: "sm", onClick: U, children: e("Mark email verified") })
          ] })
        ] }),
        !c && /* @__PURE__ */ t("p", { className: "cm:px-1 cm:text-sm cm:text-muted-foreground", children: e("Customer since :date. No account yet: their orders join one when they sign up with this email.", { date: f(i.created_at) }) })
      ] })
    ] }) }),
    ie
  ] });
}
function L({ label: i, children: o }) {
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4", children: [
    /* @__PURE__ */ t("dt", { className: "cm:shrink-0 cm:text-muted-foreground", children: i }),
    /* @__PURE__ */ t("dd", { className: "cm:min-w-0 cm:text-right", children: o })
  ] });
}
function G({ href: i, text: o, external: c, onCopy: _, copyLabel: C }) {
  return /* @__PURE__ */ r("span", { className: "cm:inline-flex cm:items-center cm:gap-0.5", children: [
    /* @__PURE__ */ t("a", { href: i, ...c ? { target: "_blank", rel: "noopener noreferrer" } : {}, className: "cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: o }),
    /* @__PURE__ */ t(
      "button",
      {
        type: "button",
        onClick: () => _(o),
        "aria-label": C,
        title: C,
        className: "cm:inline-flex cm:size-6 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-foreground cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:outline-none",
        children: /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "13", height: "13", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
          /* @__PURE__ */ t("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2" }),
          /* @__PURE__ */ t("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
        ] })
      }
    )
  ] });
}
function be() {
  return /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ t("path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" }),
    /* @__PURE__ */ t("circle", { cx: "12", cy: "10", r: "3" })
  ] });
}
export {
  Ce as default
};
