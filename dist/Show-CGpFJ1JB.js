import { i as G, u as le, a as se, b as h, t, e as me, R as de, g as oe, j as r, P as he, c as e, S as d, f as x, F as A, K as y, h as k, p as pe, s as ue, C as ge, A as N, d as H, k as P, l as fe } from "./main-D4lGpoEA.js";
import { S as xe } from "./StoreTimeNote-l5B2B4p2.js";
function Ne(i, l = {}) {
  if (!i) return "—";
  const c = new Date(i);
  if (Number.isNaN(c.getTime())) return "—";
  const p = W(l.now ?? /* @__PURE__ */ new Date(), l.timeZone) - W(c, l.timeZone);
  let u;
  try {
    u = new Intl.RelativeTimeFormat(l.locale, { numeric: "auto" });
  } catch {
    u = new Intl.RelativeTimeFormat(void 0, { numeric: "auto" });
  }
  const s = Math.max(0, p);
  return s < 7 ? u.format(-s, "day") : s < 30 ? u.format(-Math.floor(s / 7), "week") : s < 365 ? u.format(-Math.floor(s / 30), "month") : u.format(-Math.floor(s / 365), "year");
}
function W(i, l) {
  let c;
  try {
    c = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: l, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(i).map((p) => [p.type, p.value]));
  } catch {
    c = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(i).map((p) => [p.type, p.value]));
  }
  return Math.round(Date.UTC(Number(c.year), Number(c.month) - 1, Number(c.day)) / 864e5);
}
const be = (i) => ({
  password: t("password"),
  code: t("emailed code"),
  google: t("Google"),
  registration: t("registration"),
  verification: t("email link")
})[i ?? ""] ?? i ?? "";
function _e({ customer: i, stats: l, account: c, roleOptions: p, roleLabels: u, orders: s, loyalty: m, saved: o, collapsed: J, can: g }) {
  const {
    Button: _,
    Input: E,
    Label: C,
    Textarea: Q,
    Switch: X,
    Checkbox: Y,
    Table: ee,
    TableHeader: te,
    TableBody: ae,
    TableRow: $,
    TableHead: b,
    TableCell: v
  } = H, re = H.useUnsavedChanges, { Link: w, router: B } = G;
  le();
  const R = i.name || i.email;
  se([{ label: t("Shop"), href: h("commerce") }, { label: t("Customers"), href: h("commerce/customers") }, { label: R }]);
  const I = `commerce/customers/${i.id}`, z = { name: i.name ?? "", phone: i.phone ?? "", note: i.note ?? "", accepts_marketing: i.accepts_marketing, roles: c?.roles ?? [] }, n = G.useForm(z), D = me(n, z, i.version, (a) => a.customer?.version), T = de.useRef(!1), L = () => {
    T.current || (T.current = !0, n.transform((a) => ({ ...a, version: D.version() })), n.put(h(I), { preserveScroll: !0, onSuccess: D.saved, onError: D.refused, onFinish: () => {
      T.current = !1;
    } }));
  };
  re(n.isDirty, L);
  const [F, ie] = oe(), M = (a) => B.post(h(`${I}/${a}`), {}, { preserveScroll: !0 }), V = i.name ? `${i.name} (${i.email})` : i.email, U = async () => {
    await F({ title: t("Are you sure?"), description: t("Email :customer a link to choose a new password?", { customer: V }), confirmLabel: t("Send the link") }) && M("password-reset");
  }, q = async () => {
    await F({ title: t("Are you sure?"), description: t("Mark the email of :customer as verified? Only do this when you know the address is theirs: the welcome email goes there, and past orders made with it join their account.", { customer: V }), confirmLabel: t("Mark email verified") }) && M("verify");
  }, O = (a) => {
    navigator.clipboard?.writeText(a).then(() => fe.success(t("Copied")));
  }, S = (a) => u?.[a] ?? a, Z = (c?.roles ?? []).filter((a) => p.includes(a)), ce = [
    ...s && s.total > 0 ? [{ label: t("View all orders"), href: h(s.url) }] : [],
    ...m ? [{ label: t("Adjust points"), href: h(m.url) }] : [],
    ...c && g.edit ? [{ label: t("Send a password reset link"), onSelect: U }] : [],
    ...c && g.edit && !c.email_verified ? [{ label: t("Mark email verified"), onSelect: q }] : [],
    ...g.delete && !i.anonymized ? [{ label: t("Remove personal data…"), destructive: !0, group: t("Delete"), onSelect: async () => {
      await F({ title: t("Remove this customer's personal data?"), description: t("Name, email, phone and addresses are deleted; orders keep their amounts. This can't be undone."), confirmLabel: t("Permanently remove"), destructive: !0 }) && M("anonymize");
    } }] : []
  ];
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      he,
      {
        title: R,
        back: { href: h("commerce/customers"), label: t("Back to customers") },
        description: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-1.5 cm:gap-y-0.5", children: [
          /* @__PURE__ */ e(K, { href: `mailto:${i.email}`, text: i.email, onCopy: O, copyLabel: t("Copy email") }),
          i.phone && /* @__PURE__ */ r(A, { children: [
            /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "·" }),
            /* @__PURE__ */ e(K, { href: `https://wa.me/${i.phone.replace(/\D/g, "")}`, text: i.phone, external: !0, onCopy: O, copyLabel: t("Copy phone") })
          ] })
        ] }),
        menu: ce,
        children: [
          /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            i.anonymized && /* @__PURE__ */ e(d, { tone: "neutral", children: t("Personal data removed") }),
            c ? /* @__PURE__ */ e(d, { tone: "ok", children: t("Registered") }) : /* @__PURE__ */ e(d, { children: t("No account yet") }),
            c && (c.email_verified ? /* @__PURE__ */ e(d, { tone: "info", children: t("Email verified") }) : /* @__PURE__ */ e(d, { tone: "warning", children: t("Email not verified") })),
            Z.map((a) => /* @__PURE__ */ e(d, { children: S(a) }, a)),
            i.accepts_marketing && /* @__PURE__ */ e(d, { children: t("Accepts marketing") }),
            i.deletion_requested_at && /* @__PURE__ */ e(d, { tone: "warning", children: t("Deletion requested :date", { date: x(i.deletion_requested_at) }) })
          ] }),
          /* @__PURE__ */ e(xe, { className: "cm:mt-1.5" })
        ]
      }
    ),
    /* @__PURE__ */ r("div", { className: `cm:grid cm:grid-cols-2 cm:gap-4 cm:sm:grid-cols-3 ${m ? "cm:xl:grid-cols-5" : "cm:xl:grid-cols-4"}`, "data-customer-stats": !0, children: [
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "orders", label: t("Orders"), value: k(l.orders), hint: l.has_cancelled ? t("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "spent", label: t("Total spent"), value: l.spent, hint: l.has_cancelled ? t("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "average", label: t("Average order"), value: l.average ?? "—" } }),
      /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "last", label: t("Last order"), value: l.last_order_at ? Ne(l.last_order_at, { timeZone: ue(), locale: pe() }) : "—", hint: l.last_order_at ? x(l.last_order_at) : void 0 } }),
      m && /* @__PURE__ */ e(y, { compact: !0, kpi: { key: "points", label: t("Points"), value: k(m.balance), hint: m.value, href: m.url } })
    ] }),
    /* @__PURE__ */ e(ge, { page: "customers", initial: J, children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        s && /* @__PURE__ */ e(
          N,
          {
            id: "orders",
            collapsible: !0,
            title: t("Orders"),
            summary: s.total > 0 ? t(":count orders", { count: s.total }) : t("None yet"),
            contentClassName: "cm:px-0 cm:pb-0",
            actions: s.total > 0 ? /* @__PURE__ */ e(_, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(w, { href: h(s.url), children: t("View all") }) }) : void 0,
            children: s.rows.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: t("No orders yet.") }) : /* @__PURE__ */ r(A, { children: [
              /* @__PURE__ */ e("div", { className: "cm:overflow-x-auto cm:border-t", children: /* @__PURE__ */ r(ee, { children: [
                /* @__PURE__ */ e(te, { className: "cm:bg-muted/60", children: /* @__PURE__ */ r($, { className: "cm:hover:bg-transparent", children: [
                  /* @__PURE__ */ e(b, { className: "cm:pl-6", children: t("Order") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:sm:table-cell", children: t("Date") }),
                  /* @__PURE__ */ e(b, { children: t("Status") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:xl:table-cell", children: t("Payment") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:text-right cm:xl:table-cell", children: t("Items") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:pr-6 cm:text-right cm:sm:table-cell", children: t("Total") })
                ] }) }),
                /* @__PURE__ */ e(ae, { children: s.rows.map((a) => /* @__PURE__ */ r($, { className: "cm:cursor-pointer", onClick: (f) => {
                  f.target.closest("a") || B.visit(h(a.href));
                }, children: [
                  /* @__PURE__ */ r(v, { className: "cm:pl-6 cm:whitespace-nowrap", children: [
                    /* @__PURE__ */ e(w, { href: h(a.href), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: a.number }),
                    /* @__PURE__ */ r("span", { className: "cm:block cm:text-xs cm:text-muted-foreground cm:sm:hidden", children: [
                      a.date,
                      " · ",
                      /* @__PURE__ */ e("span", { className: "cm:tabular-nums cm:text-foreground", children: a.total })
                    ] })
                  ] }),
                  /* @__PURE__ */ e(v, { className: "cm:hidden cm:whitespace-nowrap cm:text-muted-foreground cm:sm:table-cell", children: a.date }),
                  /* @__PURE__ */ e(v, { className: "cm:whitespace-nowrap", children: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:gap-1", children: [
                    /* @__PURE__ */ e(d, { tone: a.status_tone, children: a.status }),
                    a.payment && /* @__PURE__ */ e("span", { className: "cm:xl:hidden", children: /* @__PURE__ */ e(d, { tone: a.payment_tone, children: a.payment }) })
                  ] }) }),
                  /* @__PURE__ */ e(v, { className: "cm:hidden cm:whitespace-nowrap cm:xl:table-cell", children: a.payment && /* @__PURE__ */ e(d, { tone: a.payment_tone, children: a.payment }) }),
                  /* @__PURE__ */ e(v, { className: "cm:hidden cm:text-right cm:tabular-nums cm:xl:table-cell", children: a.items }),
                  /* @__PURE__ */ e(v, { className: "cm:hidden cm:pr-6 cm:text-right cm:whitespace-nowrap cm:tabular-nums cm:sm:table-cell", children: a.total })
                ] }, a.id)) })
              ] }) }),
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground", children: [
                /* @__PURE__ */ e("span", { children: t(":shown of :total", { shown: s.rows.length, total: s.total }) }),
                /* @__PURE__ */ r(w, { href: h(s.url), className: "cm:font-medium cm:text-foreground cm:underline-offset-4 cm:hover:underline", children: [
                  t("View all orders"),
                  " →"
                ] })
              ] })
            ] })
          }
        ),
        m && /* @__PURE__ */ e(
          N,
          {
            id: "points",
            collapsible: !0,
            title: t("Loyalty points"),
            summary: t(":points points", { points: k(m.balance) }),
            actions: /* @__PURE__ */ e(_, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(w, { href: h(m.url), children: t("Adjust points") }) }),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4 cm:text-sm", children: [
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-baseline cm:gap-x-3 cm:gap-y-1", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: k(m.balance) }),
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("points · worth :amount", { amount: m.value }) }),
                m.expiring && /* @__PURE__ */ e(d, { tone: "warning", children: t(":points expire :date", { points: k(m.expiring.points), date: x(m.expiring.date) }) })
              ] }),
              m.recent.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("No points activity yet.") }) : /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border cm:border-t", children: m.recent.map((a) => /* @__PURE__ */ r("li", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-2.5", children: [
                /* @__PURE__ */ r("span", { className: "cm:min-w-0", children: [
                  /* @__PURE__ */ r("span", { className: "cm:block", children: [
                    a.kind,
                    a.note ? /* @__PURE__ */ r("span", { className: "cm:text-muted-foreground", children: [
                      " · ",
                      a.note
                    ] }) : null
                  ] }),
                  /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: P(a.created_at) })
                ] }),
                /* @__PURE__ */ r("span", { className: `cm:shrink-0 cm:font-medium cm:tabular-nums ${a.points > 0 ? "cm:text-emerald-700 cm:dark:text-emerald-400" : a.points < 0 ? "cm:text-red-700 cm:dark:text-red-400" : ""}`, children: [
                  a.points > 0 ? "+" : a.points < 0 ? "−" : "",
                  k(Math.abs(a.points))
                ] })
              ] }, a.id)) }),
              /* @__PURE__ */ r(w, { href: h(m.url), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: [
                t("All points activity"),
                " →"
              ] })
            ] })
          }
        ),
        /* @__PURE__ */ e(N, { id: "addresses", collapsible: !0, title: t("Addresses"), summary: i.addresses.length > 0 ? t(":count saved", { count: i.addresses.length }) : t("None saved"), children: i.addresses.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No saved addresses.") }) : /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: i.addresses.map((a) => /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5 cm:rounded-md cm:border cm:p-3 cm:text-sm", children: [
          (a.label || a.default_shipping || a.default_billing) && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            a.label && /* @__PURE__ */ e("span", { className: "cm:mr-0.5 cm:font-medium", children: a.label }),
            a.default_shipping && /* @__PURE__ */ e(d, { tone: "info", children: t("Default shipping") }),
            a.default_billing && /* @__PURE__ */ e(d, { children: t("Default billing") })
          ] }),
          /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: a.text }),
          a.pin_url ? /* @__PURE__ */ r("a", { href: a.pin_url, target: "_blank", rel: "noopener noreferrer", className: "cm:inline-flex cm:w-fit cm:items-center cm:gap-1 cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: [
            /* @__PURE__ */ e(ve, {}),
            " ",
            t("Map pin")
          ] }) : /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("No map pin") })
        ] }, a.id)) }) }),
        (o.cart || o.wishlist_count > 0) && /* @__PURE__ */ e(
          N,
          {
            id: "saved",
            collapsible: !0,
            title: t("Cart and wishlist"),
            summary: [o.cart ? t(":count in the cart", { count: o.cart.quantity }) : null, o.wishlist_count > 0 ? t(":count saved", { count: o.wishlist_count }) : null].filter(Boolean).join(" · "),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-5 cm:text-sm cm:sm:grid-cols-2", children: [
              /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5", children: [
                /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: t("In the cart") }),
                o.cart ? /* @__PURE__ */ r(A, { children: [
                  /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: o.cart.lines.map((a, f) => /* @__PURE__ */ r("li", { children: [
                    a.quantity,
                    " × ",
                    a.title
                  ] }, f)) }),
                  o.cart.updated_at && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Last changed :date", { date: P(o.cart.updated_at) }) })
                ] }) : /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Empty") })
              ] }),
              /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5", children: [
                /* @__PURE__ */ e("p", { className: "cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground", children: t("Wishlist") }),
                o.wishlist.length > 0 ? /* @__PURE__ */ r("ul", { className: "cm:grid cm:gap-1", children: [
                  o.wishlist.map((a, f) => /* @__PURE__ */ e("li", { children: a.href ? /* @__PURE__ */ e(w, { href: h(a.href), className: "cm:underline-offset-4 cm:hover:underline", children: a.title }) : a.title }, f)),
                  o.wishlist_count > o.wishlist.length && /* @__PURE__ */ e("li", { className: "cm:text-muted-foreground", children: t("and :count more", { count: o.wishlist_count - o.wishlist.length }) })
                ] }) : /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: t("Empty") })
              ] })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ r("form", { className: "cm:grid cm:gap-6", onSubmit: (a) => {
          a.preventDefault(), L();
        }, children: [
          D.notice(L),
          /* @__PURE__ */ e(N, { id: "profile", collapsible: !0, title: t("Profile"), summary: [n.data.name, n.data.phone].filter(Boolean).join(" · "), children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(C, { htmlFor: "c-name", children: t("Name") }),
              /* @__PURE__ */ e(E, { id: "c-name", disabled: !g.edit, value: n.data.name, onChange: (a) => n.setData("name", a.target.value) }),
              n.errors.name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.name })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(C, { htmlFor: "c-phone", children: t("Phone") }),
              /* @__PURE__ */ e(E, { id: "c-phone", type: "tel", disabled: !g.edit, value: n.data.phone, onChange: (a) => n.setData("phone", a.target.value) }),
              n.errors.phone && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.phone })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ r("span", { className: "cm:grid cm:gap-0.5", children: [
                /* @__PURE__ */ e(C, { htmlFor: "c-marketing", children: t("Accepts marketing") }),
                i.accepts_marketing && i.marketing_consent_at && /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("Since :date", { date: x(i.marketing_consent_at) }) })
              ] }),
              /* @__PURE__ */ e(X, { id: "c-marketing", disabled: !g.edit, checked: n.data.accepts_marketing, onCheckedChange: (a) => n.setData("accepts_marketing", a) })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(C, { htmlFor: "c-note", children: t("Note (staff only)") }),
              /* @__PURE__ */ e(Q, { id: "c-note", rows: 3, disabled: !g.edit, value: n.data.note, onChange: (a) => n.setData("note", a.target.value) }),
              n.errors.note && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.note })
            ] })
          ] }) }),
          c && /* @__PURE__ */ e(N, { id: "roles", collapsible: !0, title: t("Customer roles"), summary: Z.map(S).join(", ") || t("None"), children: /* @__PURE__ */ r("fieldset", { className: "cm:grid cm:gap-2.5", children: [
            /* @__PURE__ */ e("legend", { className: "cm:sr-only", children: t("Customer roles") }),
            p.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No customer roles yet.") }),
            p.map((a) => /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              /* @__PURE__ */ e(
                Y,
                {
                  disabled: !g.edit,
                  checked: n.data.roles.includes(a),
                  onCheckedChange: (f) => n.setData("roles", f ? [...n.data.roles, a] : n.data.roles.filter((ne) => ne !== a))
                }
              ),
              S(a)
            ] }, a)),
            c.other_roles.length > 0 && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Also has :roles, managed in Users.", { roles: c.other_roles.map(S).join(", ") }) }),
            Object.entries(n.errors).filter(([a]) => a.startsWith("roles")).map(([a, f]) => /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: String(f) }, a))
          ] }) }),
          g.edit && /* @__PURE__ */ r("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
            /* @__PURE__ */ e(_, { type: "submit", disabled: n.processing || !n.isDirty, children: t("Save") }),
            n.isDirty && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: t("Unsaved changes") })
          ] })
        ] }),
        c && /* @__PURE__ */ r(N, { id: "account", collapsible: !0, title: t("Account"), summary: c.email_verified ? t("Email verified") : t("Email not verified"), children: [
          /* @__PURE__ */ r("dl", { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ e(j, { label: t("Email"), children: c.email_verified ? c.email_verified_at ? t("Verified :date", { date: x(c.email_verified_at) }) : t("Verified") : t("Not verified") }),
            /* @__PURE__ */ e(j, { label: t("Created"), children: x(c.created_at ?? i.created_at) }),
            /* @__PURE__ */ e(j, { label: t("Last sign-in"), children: c.last_sign_in ? `${P(c.last_sign_in.at)}${c.last_sign_in.method ? ` · ${be(c.last_sign_in.method)}` : ""}` : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Not recorded yet") }) }),
            /* @__PURE__ */ e(j, { label: t("Signs in with"), children: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:justify-end cm:gap-1", children: [
              c.code && /* @__PURE__ */ e(d, { children: t("Emailed code") }),
              c.password && /* @__PURE__ */ e(d, { children: t("Password") }),
              c.google && /* @__PURE__ */ e("span", { title: c.google, children: /* @__PURE__ */ e(d, { children: t("Google") }) })
            ] }) })
          ] }),
          g.edit && /* @__PURE__ */ r("div", { className: "cm:mt-4 cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ e(_, { type: "button", variant: "outline", size: "sm", onClick: U, children: t("Send a password reset link") }),
            !c.email_verified && /* @__PURE__ */ e(_, { type: "button", variant: "outline", size: "sm", onClick: q, children: t("Mark email verified") })
          ] })
        ] }),
        !c && /* @__PURE__ */ e("p", { className: "cm:px-1 cm:text-sm cm:text-muted-foreground", children: t("Customer since :date. No account yet: their orders join one when they sign up with this email.", { date: x(i.created_at) }) })
      ] })
    ] }) }),
    ie
  ] });
}
function j({ label: i, children: l }) {
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4", children: [
    /* @__PURE__ */ e("dt", { className: "cm:shrink-0 cm:text-muted-foreground", children: i }),
    /* @__PURE__ */ e("dd", { className: "cm:min-w-0 cm:text-right", children: l })
  ] });
}
function K({ href: i, text: l, external: c, onCopy: p, copyLabel: u }) {
  return /* @__PURE__ */ r("span", { className: "cm:inline-flex cm:items-center cm:gap-0.5", children: [
    /* @__PURE__ */ e("a", { href: i, ...c ? { target: "_blank", rel: "noopener noreferrer" } : {}, className: "cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: l }),
    /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        onClick: () => p(l),
        "aria-label": u,
        title: u,
        className: "cm:inline-flex cm:size-6 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-foreground cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:outline-none",
        children: /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "13", height: "13", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
          /* @__PURE__ */ e("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2" }),
          /* @__PURE__ */ e("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
        ] })
      }
    )
  ] });
}
function ve() {
  return /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" }),
    /* @__PURE__ */ e("circle", { cx: "12", cy: "10", r: "3" })
  ] });
}
export {
  _e as default
};
