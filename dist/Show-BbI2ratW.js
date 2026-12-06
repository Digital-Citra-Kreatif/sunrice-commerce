import { i as k, d as A, u as B, a as p, t as i, R as $, j as d, b as e, P as q, F as S, S as h, c as P, p as E } from "./main-CdOvQdCk.js";
const N = (c) => c ? new Date(c).toLocaleDateString(E(), { dateStyle: "medium" }) : "—";
function O({ customer: c, account: n, roleOptions: _, roleLabels: y, orders: x, can: r }) {
  const { Card: t, CardContent: s, CardHeader: o, CardTitle: g, Button: m, Input: b, Label: f, Textarea: D, Switch: w, Checkbox: z } = P, { Link: F, router: R } = k;
  A(), B([{ label: i("Shop"), href: p("commerce") }, { label: i("Customers"), href: p("commerce/customers") }, { label: c.name ?? c.email }]);
  const l = k.useForm({ name: c.name ?? "", phone: c.phone ?? "", note: c.note ?? "", accepts_marketing: c.accepts_marketing, roles: n?.roles ?? [] }), [L, C] = $.useState(!1), u = (a) => R.post(p(`commerce/customers/${c.id}/${a}`), {}, { preserveScroll: !0 });
  return /* @__PURE__ */ d("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      q,
      {
        title: c.name ?? c.email,
        description: /* @__PURE__ */ d(S, { children: [
          c.email,
          c.phone ? ` · ${c.phone}` : ""
        ] }),
        actions: /* @__PURE__ */ d(S, { children: [
          c.deletion_requested_at && /* @__PURE__ */ e(h, { tone: "warning", children: i("Deletion requested :date", { date: N(c.deletion_requested_at) }) }),
          n ? /* @__PURE__ */ e(h, { tone: "ok", children: i("Registered") }) : /* @__PURE__ */ e(h, { children: i("No account yet") })
        ] })
      }
    ),
    /* @__PURE__ */ e("div", { className: "cm:grid cm:gap-4 cm:sm:grid-cols-3", children: [[i("Orders"), String(c.orders_count)], [i("Spent"), c.total_spent], [i("Last order"), N(c.last_order_at)]].map(([a, v]) => /* @__PURE__ */ e(t, { children: /* @__PURE__ */ d(s, { className: "cm:grid cm:gap-1 cm:pt-6", children: [
      /* @__PURE__ */ e("span", { className: "cm:text-sm cm:text-muted-foreground", children: a }),
      /* @__PURE__ */ e("span", { className: "cm:text-xl cm:font-semibold", children: v })
    ] }) }, a)) }),
    /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]", children: [
      /* @__PURE__ */ d("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ d(t, { children: [
          /* @__PURE__ */ e(o, { children: /* @__PURE__ */ e(g, { children: i("Orders") }) }),
          /* @__PURE__ */ e(s, { children: x.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: i("No orders yet.") }) : /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1", children: x.map((a) => /* @__PURE__ */ e("li", { children: /* @__PURE__ */ d(F, { href: p(a.href), className: "cm:flex cm:justify-between cm:rounded cm:p-2 cm:hover:bg-muted", children: [
            /* @__PURE__ */ d("span", { children: [
              a.number,
              " · ",
              N(a.date)
            ] }),
            /* @__PURE__ */ d("span", { children: [
              /* @__PURE__ */ e(h, { children: a.status }),
              " ",
              a.total
            ] })
          ] }) }, a.id)) }) })
        ] }),
        /* @__PURE__ */ d(t, { children: [
          /* @__PURE__ */ e(o, { children: /* @__PURE__ */ e(g, { children: i("Addresses") }) }),
          /* @__PURE__ */ e(s, { className: "cm:grid cm:gap-3 cm:sm:grid-cols-2", children: c.addresses.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: i("No saved addresses.") }) : c.addresses.map((a) => /* @__PURE__ */ d("div", { className: "cm:rounded-md cm:border cm:p-3 cm:text-sm", children: [
            a.label && /* @__PURE__ */ e("p", { className: "cm:font-medium", children: a.label }),
            /* @__PURE__ */ e("p", { className: "cm:whitespace-pre-line", children: a.text }),
            /* @__PURE__ */ d("div", { className: "cm:mt-1 cm:flex cm:gap-1", children: [
              a.default_shipping && /* @__PURE__ */ e(h, { children: i("Shipping") }),
              a.default_billing && /* @__PURE__ */ e(h, { children: i("Billing") })
            ] })
          ] }, a.id)) })
        ] })
      ] }),
      /* @__PURE__ */ d("div", { className: "cm:grid cm:content-start cm:gap-6", children: [
        /* @__PURE__ */ d(t, { children: [
          /* @__PURE__ */ e(o, { children: /* @__PURE__ */ e(g, { children: i("Details") }) }),
          /* @__PURE__ */ e(s, { children: /* @__PURE__ */ d("form", { className: "cm:grid cm:gap-3", onSubmit: (a) => {
            a.preventDefault(), l.put(p(`commerce/customers/${c.id}`), { preserveScroll: !0 });
          }, children: [
            /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ e(f, { htmlFor: "c-name", children: i("Name") }),
              /* @__PURE__ */ e(b, { id: "c-name", disabled: !r.edit, value: l.data.name, onChange: (a) => l.setData("name", a.target.value) })
            ] }),
            /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ e(f, { htmlFor: "c-phone", children: i("Phone") }),
              /* @__PURE__ */ e(b, { id: "c-phone", disabled: !r.edit, value: l.data.phone, onChange: (a) => l.setData("phone", a.target.value) })
            ] }),
            /* @__PURE__ */ d("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ e(f, { htmlFor: "c-note", children: i("Note (staff only)") }),
              /* @__PURE__ */ e(D, { id: "c-note", disabled: !r.edit, value: l.data.note, onChange: (a) => l.setData("note", a.target.value) })
            ] }),
            /* @__PURE__ */ d("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ e(w, { id: "c-marketing", disabled: !r.edit, checked: l.data.accepts_marketing, onCheckedChange: (a) => l.setData("accepts_marketing", a) }),
              /* @__PURE__ */ e(f, { htmlFor: "c-marketing", children: i("Accepts marketing") })
            ] }),
            n && /* @__PURE__ */ d("fieldset", { className: "cm:grid cm:gap-1.5", children: [
              /* @__PURE__ */ e("legend", { className: "cm:mb-1 cm:text-sm cm:font-medium", children: i("Roles") }),
              _.map((a) => /* @__PURE__ */ d("label", { className: "cm:flex cm:items-center cm:gap-2 cm:text-sm", children: [
                /* @__PURE__ */ e(
                  z,
                  {
                    disabled: !r.edit,
                    checked: l.data.roles.includes(a),
                    onCheckedChange: (v) => l.setData("roles", v ? [...l.data.roles, a] : l.data.roles.filter((j) => j !== a))
                  }
                ),
                y?.[a] ?? a
              ] }, a))
            ] }),
            r.edit && /* @__PURE__ */ e(m, { type: "submit", disabled: l.processing, children: i("Save") })
          ] }) })
        ] }),
        n && /* @__PURE__ */ d(t, { children: [
          /* @__PURE__ */ e(o, { children: /* @__PURE__ */ e(g, { children: i("Account") }) }),
          /* @__PURE__ */ d(s, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e("p", { children: n.email_verified ? i("Email verified") : i("Email not verified") }),
            n.google && /* @__PURE__ */ d("p", { children: [
              "Google: ",
              n.google
            ] }),
            r.edit && /* @__PURE__ */ e(m, { variant: "outline", size: "sm", onClick: () => u("password-reset"), children: i("Send a password reset link") }),
            r.edit && !n.email_verified && /* @__PURE__ */ e(m, { variant: "outline", size: "sm", onClick: () => u("verify"), children: i("Mark email verified") })
          ] })
        ] }),
        r.delete && !c.anonymized && /* @__PURE__ */ d(t, { children: [
          /* @__PURE__ */ e(o, { children: /* @__PURE__ */ e(g, { children: i("Remove personal data") }) }),
          /* @__PURE__ */ d(s, { className: "cm:grid cm:gap-2 cm:text-sm", children: [
            /* @__PURE__ */ e("p", { className: "cm:text-muted-foreground", children: i("Name, email, phone and addresses are deleted; orders keep their amounts.") }),
            L ? /* @__PURE__ */ d("div", { className: "cm:flex cm:gap-2", children: [
              /* @__PURE__ */ e(m, { variant: "destructive", size: "sm", onClick: () => u("anonymize"), children: i("Remove for good") }),
              /* @__PURE__ */ e(m, { variant: "outline", size: "sm", onClick: () => C(!1), children: i("Cancel") })
            ] }) : /* @__PURE__ */ e(m, { variant: "outline", size: "sm", onClick: () => C(!0), children: i("Anonymize") })
          ] })
        ] })
      ] })
    ] })
  ] });
}
export {
  O as default
};
