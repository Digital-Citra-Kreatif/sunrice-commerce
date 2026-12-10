import { i as z, d as ae, u as re, a as h, t, R as ce, j as r, b as e, P as ie, S as d, f as x, F, K as C, p as ne, s as le, C as me, A as N, c as U, e as L, g as se } from "./main-Dg9-k4o0.js";
import { u as de } from "./ConfirmDialog-CaGWMdTb.js";
function oe(c, l = {}) {
  if (!c) return "—";
  const i = new Date(c);
  if (Number.isNaN(i.getTime())) return "—";
  const p = V(l.now ?? /* @__PURE__ */ new Date(), l.timeZone) - V(i, l.timeZone);
  let u;
  try {
    u = new Intl.RelativeTimeFormat(l.locale, { numeric: "auto" });
  } catch {
    u = new Intl.RelativeTimeFormat(void 0, { numeric: "auto" });
  }
  const m = Math.max(0, p);
  return m < 7 ? u.format(-m, "day") : m < 30 ? u.format(-Math.floor(m / 7), "week") : m < 365 ? u.format(-Math.floor(m / 30), "month") : u.format(-Math.floor(m / 365), "year");
}
function V(c, l) {
  let i;
  try {
    i = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: l, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(c).map((p) => [p.type, p.value]));
  } catch {
    i = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(c).map((p) => [p.type, p.value]));
  }
  return Math.round(Date.UTC(Number(i.year), Number(i.month) - 1, Number(i.day)) / 864e5);
}
const _ = (c) => c.toLocaleString("id-ID"), he = (c) => ({
  password: t("password"),
  code: t("emailed code"),
  google: t("Google"),
  registration: t("registration"),
  verification: t("email link")
})[c ?? ""] ?? c ?? "";
function fe({ customer: c, stats: l, account: i, roleOptions: p, roleLabels: u, orders: m, loyalty: s, saved: o, collapsed: Z, can: g }) {
  const {
    Button: k,
    Input: M,
    Label: D,
    Textarea: G,
    Switch: H,
    Checkbox: O,
    Table: W,
    TableHeader: K,
    TableBody: J,
    TableRow: A,
    TableHead: b,
    TableCell: v
  } = U, Q = U.useUnsavedChanges, { Link: w, router: B } = z;
  ae();
  const P = c.name || c.email;
  re([{ label: t("Shop"), href: h("commerce") }, { label: t("Customers"), href: h("commerce/customers") }, { label: P }]);
  const E = `commerce/customers/${c.id}`, n = z.useForm({ name: c.name ?? "", phone: c.phone ?? "", note: c.note ?? "", accepts_marketing: c.accepts_marketing, roles: i?.roles ?? [] }), S = ce.useRef(!1), I = () => {
    S.current || (S.current = !0, n.put(h(E), { preserveScroll: !0, onFinish: () => {
      S.current = !1;
    } }));
  };
  Q(n.isDirty, I);
  const [X, Y] = de(), y = (a) => B.post(h(`${E}/${a}`), {}, { preserveScroll: !0 }), R = (a) => {
    navigator.clipboard?.writeText(a).then(() => se.success(t("Copied")));
  }, j = (a) => u?.[a] ?? a, $ = (i?.roles ?? []).filter((a) => p.includes(a)), ee = [
    ...m && m.total > 0 ? [{ label: t("View all orders"), href: h(m.url) }] : [],
    ...s ? [{ label: t("Adjust points"), href: h(s.url) }] : [],
    ...i && g.edit ? [{ label: t("Send a password reset link"), onSelect: () => y("password-reset") }] : [],
    ...i && g.edit && !i.email_verified ? [{ label: t("Mark email verified"), onSelect: () => y("verify") }] : [],
    ...g.delete && !c.anonymized ? [{ label: t("Remove personal data…"), destructive: !0, group: t("Delete"), onSelect: async () => {
      await X({ title: t("Remove this customer's personal data?"), description: t("Name, email, phone and addresses are deleted; orders keep their amounts. This can't be undone."), confirmLabel: t("Remove for good"), destructive: !0 }) && y("anonymize");
    } }] : []
  ];
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      ie,
      {
        title: P,
        back: { href: h("commerce/customers"), label: t("Back to customers") },
        description: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-x-1.5 cm:gap-y-0.5", children: [
          /* @__PURE__ */ e(q, { href: `mailto:${c.email}`, text: c.email, onCopy: R, copyLabel: t("Copy email") }),
          c.phone && /* @__PURE__ */ r(F, { children: [
            /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "·" }),
            /* @__PURE__ */ e(q, { href: `https://wa.me/${c.phone.replace(/\D/g, "")}`, text: c.phone, external: !0, onCopy: R, copyLabel: t("Copy phone") })
          ] })
        ] }),
        menu: ee,
        children: /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
          c.anonymized && /* @__PURE__ */ e(d, { tone: "neutral", children: t("Personal data removed") }),
          i ? /* @__PURE__ */ e(d, { tone: "ok", children: t("Registered") }) : /* @__PURE__ */ e(d, { children: t("No account yet") }),
          i && (i.email_verified ? /* @__PURE__ */ e(d, { tone: "info", children: t("Email verified") }) : /* @__PURE__ */ e(d, { tone: "warning", children: t("Email not verified") })),
          $.map((a) => /* @__PURE__ */ e(d, { children: j(a) }, a)),
          c.accepts_marketing && /* @__PURE__ */ e(d, { children: t("Accepts marketing") }),
          c.deletion_requested_at && /* @__PURE__ */ e(d, { tone: "warning", children: t("Deletion requested :date", { date: x(c.deletion_requested_at) }) })
        ] })
      }
    ),
    /* @__PURE__ */ r("div", { className: `cm:grid cm:grid-cols-2 cm:gap-4 cm:sm:grid-cols-3 ${s ? "cm:xl:grid-cols-5" : "cm:xl:grid-cols-4"}`, "data-customer-stats": !0, children: [
      /* @__PURE__ */ e(C, { compact: !0, kpi: { key: "orders", label: t("Orders"), value: _(l.orders), hint: l.has_cancelled ? t("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ e(C, { compact: !0, kpi: { key: "spent", label: t("Total spent"), value: l.spent, hint: l.has_cancelled ? t("excl. cancelled") : void 0 } }),
      /* @__PURE__ */ e(C, { compact: !0, kpi: { key: "average", label: t("Average order"), value: l.average ?? "—" } }),
      /* @__PURE__ */ e(C, { compact: !0, kpi: { key: "last", label: t("Last order"), value: l.last_order_at ? oe(l.last_order_at, { timeZone: le(), locale: ne() }) : "—", hint: l.last_order_at ? x(l.last_order_at) : void 0 } }),
      s && /* @__PURE__ */ e(C, { compact: !0, kpi: { key: "points", label: t("Points"), value: _(s.balance), hint: s.value, href: s.url } })
    ] }),
    /* @__PURE__ */ e(me, { page: "customers", initial: Z, children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ r("div", { className: "cm:grid cm:min-w-0 cm:content-start cm:gap-6", children: [
        m && /* @__PURE__ */ e(
          N,
          {
            id: "orders",
            collapsible: !0,
            title: t("Orders"),
            summary: m.total > 0 ? t(":count orders", { count: m.total }) : t("None yet"),
            contentClassName: "cm:px-0 cm:pb-0",
            actions: m.total > 0 ? /* @__PURE__ */ e(k, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(w, { href: h(m.url), children: t("View all") }) }) : void 0,
            children: m.rows.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground", children: t("No orders yet.") }) : /* @__PURE__ */ r(F, { children: [
              /* @__PURE__ */ e("div", { className: "cm:overflow-x-auto cm:border-t", children: /* @__PURE__ */ r(W, { children: [
                /* @__PURE__ */ e(K, { className: "cm:bg-muted/60", children: /* @__PURE__ */ r(A, { className: "cm:hover:bg-transparent", children: [
                  /* @__PURE__ */ e(b, { className: "cm:pl-6", children: t("Order") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:sm:table-cell", children: t("Date") }),
                  /* @__PURE__ */ e(b, { children: t("Status") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:xl:table-cell", children: t("Payment") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:text-right cm:xl:table-cell", children: t("Items") }),
                  /* @__PURE__ */ e(b, { className: "cm:hidden cm:pr-6 cm:text-right cm:sm:table-cell", children: t("Total") })
                ] }) }),
                /* @__PURE__ */ e(J, { children: m.rows.map((a) => /* @__PURE__ */ r(A, { className: "cm:cursor-pointer", onClick: (f) => {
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
                /* @__PURE__ */ e("span", { children: t(":shown of :total", { shown: m.rows.length, total: m.total }) }),
                /* @__PURE__ */ r(w, { href: h(m.url), className: "cm:font-medium cm:text-foreground cm:underline-offset-4 cm:hover:underline", children: [
                  t("View all orders"),
                  " →"
                ] })
              ] })
            ] })
          }
        ),
        s && /* @__PURE__ */ e(
          N,
          {
            id: "points",
            collapsible: !0,
            title: t("Loyalty points"),
            summary: t(":points points", { points: _(s.balance) }),
            actions: /* @__PURE__ */ e(k, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ e(w, { href: h(s.url), children: t("Adjust points") }) }),
            children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4 cm:text-sm", children: [
              /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-baseline cm:gap-x-3 cm:gap-y-1", children: [
                /* @__PURE__ */ e("span", { className: "cm:text-2xl cm:font-semibold cm:tabular-nums", children: _(s.balance) }),
                /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("points · worth :amount", { amount: s.value }) }),
                s.expiring && /* @__PURE__ */ e(d, { tone: "warning", children: t(":points expire :date", { points: _(s.expiring.points), date: x(s.expiring.date) }) })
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
                  /* @__PURE__ */ e("span", { className: "cm:block cm:text-xs cm:text-muted-foreground", children: L(a.created_at) })
                ] }),
                /* @__PURE__ */ r("span", { className: `cm:shrink-0 cm:font-medium cm:tabular-nums ${a.points > 0 ? "cm:text-emerald-700 cm:dark:text-emerald-400" : a.points < 0 ? "cm:text-red-700 cm:dark:text-red-400" : ""}`, children: [
                  a.points > 0 ? "+" : a.points < 0 ? "−" : "",
                  _(Math.abs(a.points))
                ] })
              ] }, a.id)) }),
              /* @__PURE__ */ r(w, { href: h(s.url), className: "cm:font-medium cm:underline-offset-4 cm:hover:underline", children: [
                t("All points activity"),
                " →"
              ] })
            ] })
          }
        ),
        /* @__PURE__ */ e(N, { id: "addresses", collapsible: !0, title: t("Addresses"), summary: c.addresses.length > 0 ? t(":count saved", { count: c.addresses.length }) : t("None saved"), children: c.addresses.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No saved addresses.") }) : /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: c.addresses.map((a) => /* @__PURE__ */ r("div", { className: "cm:grid cm:content-start cm:gap-1.5 cm:rounded-md cm:border cm:p-3 cm:text-sm", children: [
          (a.label || a.default_shipping || a.default_billing) && /* @__PURE__ */ r("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-1.5", children: [
            a.label && /* @__PURE__ */ e("span", { className: "cm:mr-0.5 cm:font-medium", children: a.label }),
            a.default_shipping && /* @__PURE__ */ e(d, { tone: "info", children: t("Default shipping") }),
            a.default_billing && /* @__PURE__ */ e(d, { children: t("Default billing") })
          ] }),
          /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: a.text }),
          a.pin_url ? /* @__PURE__ */ r("a", { href: a.pin_url, target: "_blank", rel: "noopener noreferrer", className: "cm:inline-flex cm:w-fit cm:items-center cm:gap-1 cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: [
            /* @__PURE__ */ e(pe, {}),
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
                o.cart ? /* @__PURE__ */ r(F, { children: [
                  /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: o.cart.lines.map((a, f) => /* @__PURE__ */ r("li", { children: [
                    a.quantity,
                    " × ",
                    a.title
                  ] }, f)) }),
                  o.cart.updated_at && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Last changed :date", { date: L(o.cart.updated_at) }) })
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
          a.preventDefault(), I();
        }, children: [
          /* @__PURE__ */ e(N, { id: "profile", collapsible: !0, title: t("Profile"), summary: [n.data.name, n.data.phone].filter(Boolean).join(" · "), children: /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-4", children: [
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(D, { htmlFor: "c-name", children: t("Name") }),
              /* @__PURE__ */ e(M, { id: "c-name", disabled: !g.edit, value: n.data.name, onChange: (a) => n.setData("name", a.target.value) }),
              n.errors.name && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.name })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(D, { htmlFor: "c-phone", children: t("Phone") }),
              /* @__PURE__ */ e(M, { id: "c-phone", type: "tel", disabled: !g.edit, value: n.data.phone, onChange: (a) => n.setData("phone", a.target.value) }),
              n.errors.phone && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.phone })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-3", children: [
              /* @__PURE__ */ r("span", { className: "cm:grid cm:gap-0.5", children: [
                /* @__PURE__ */ e(D, { htmlFor: "c-marketing", children: t("Accepts marketing") }),
                c.accepts_marketing && c.marketing_consent_at && /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("Since :date", { date: x(c.marketing_consent_at) }) })
              ] }),
              /* @__PURE__ */ e(H, { id: "c-marketing", disabled: !g.edit, checked: n.data.accepts_marketing, onCheckedChange: (a) => n.setData("accepts_marketing", a) })
            ] }),
            /* @__PURE__ */ r("div", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e(D, { htmlFor: "c-note", children: t("Note (staff only)") }),
              /* @__PURE__ */ e(G, { id: "c-note", rows: 3, disabled: !g.edit, value: n.data.note, onChange: (a) => n.setData("note", a.target.value) }),
              n.errors.note && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: n.errors.note })
            ] })
          ] }) }),
          i && /* @__PURE__ */ e(N, { id: "roles", collapsible: !0, title: t("Customer roles"), summary: $.map(j).join(", ") || t("None"), children: /* @__PURE__ */ r("fieldset", { className: "cm:grid cm:gap-2.5", children: [
            /* @__PURE__ */ e("legend", { className: "cm:sr-only", children: t("Customer roles") }),
            p.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No customer roles yet.") }),
            p.map((a) => /* @__PURE__ */ r("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
              /* @__PURE__ */ e(
                O,
                {
                  disabled: !g.edit,
                  checked: n.data.roles.includes(a),
                  onCheckedChange: (f) => n.setData("roles", f ? [...n.data.roles, a] : n.data.roles.filter((te) => te !== a))
                }
              ),
              j(a)
            ] }, a)),
            i.other_roles.length > 0 && /* @__PURE__ */ e("p", { className: "cm:text-xs cm:text-muted-foreground", children: t("Also has :roles, managed in Users.", { roles: i.other_roles.map(j).join(", ") }) }),
            Object.entries(n.errors).filter(([a]) => a.startsWith("roles")).map(([a, f]) => /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-destructive", children: String(f) }, a))
          ] }) }),
          g.edit && /* @__PURE__ */ r("div", { className: "cm:flex cm:items-center cm:gap-3", children: [
            /* @__PURE__ */ e(k, { type: "submit", disabled: n.processing || !n.isDirty, children: t("Save") }),
            n.isDirty && /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: t("Unsaved changes") })
          ] })
        ] }),
        i && /* @__PURE__ */ r(N, { id: "account", collapsible: !0, title: t("Account"), summary: i.email_verified ? t("Email verified") : t("Email not verified"), children: [
          /* @__PURE__ */ r("dl", { className: "cm:grid cm:gap-3 cm:text-sm", children: [
            /* @__PURE__ */ e(T, { label: t("Email"), children: i.email_verified ? i.email_verified_at ? t("Verified :date", { date: x(i.email_verified_at) }) : t("Verified") : t("Not verified") }),
            /* @__PURE__ */ e(T, { label: t("Created"), children: x(i.created_at ?? c.created_at) }),
            /* @__PURE__ */ e(T, { label: t("Last sign-in"), children: i.last_sign_in ? `${L(i.last_sign_in.at)}${i.last_sign_in.method ? ` · ${he(i.last_sign_in.method)}` : ""}` : /* @__PURE__ */ e("span", { className: "cm:text-muted-foreground", children: t("Not recorded yet") }) }),
            /* @__PURE__ */ e(T, { label: t("Signs in with"), children: /* @__PURE__ */ r("span", { className: "cm:flex cm:flex-wrap cm:justify-end cm:gap-1", children: [
              i.code && /* @__PURE__ */ e(d, { children: t("Emailed code") }),
              i.password && /* @__PURE__ */ e(d, { children: t("Password") }),
              i.google && /* @__PURE__ */ e("span", { title: i.google, children: /* @__PURE__ */ e(d, { children: t("Google") }) })
            ] }) })
          ] }),
          g.edit && /* @__PURE__ */ r("div", { className: "cm:mt-4 cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ e(k, { type: "button", variant: "outline", size: "sm", onClick: () => y("password-reset"), children: t("Send a password reset link") }),
            !i.email_verified && /* @__PURE__ */ e(k, { type: "button", variant: "outline", size: "sm", onClick: () => y("verify"), children: t("Mark email verified") })
          ] })
        ] }),
        !i && /* @__PURE__ */ e("p", { className: "cm:px-1 cm:text-sm cm:text-muted-foreground", children: t("Customer since :date. No account yet: their orders join one when they sign up with this email.", { date: x(c.created_at) }) })
      ] })
    ] }) }),
    Y
  ] });
}
function T({ label: c, children: l }) {
  return /* @__PURE__ */ r("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4", children: [
    /* @__PURE__ */ e("dt", { className: "cm:shrink-0 cm:text-muted-foreground", children: c }),
    /* @__PURE__ */ e("dd", { className: "cm:min-w-0 cm:text-right", children: l })
  ] });
}
function q({ href: c, text: l, external: i, onCopy: p, copyLabel: u }) {
  return /* @__PURE__ */ r("span", { className: "cm:inline-flex cm:items-center cm:gap-0.5", children: [
    /* @__PURE__ */ e("a", { href: c, ...i ? { target: "_blank", rel: "noopener noreferrer" } : {}, className: "cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline", children: l }),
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
function pe() {
  return /* @__PURE__ */ r("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" }),
    /* @__PURE__ */ e("circle", { cx: "12", cy: "10", r: "3" })
  ] });
}
export {
  fe as default
};
