import { R as y, i as U, t, j as n, c as z, b as e, a as m, B as J, S as $, D as Q, g as D, F as R, e as Y, o as X, d as Z, u as ee, P as te, q as re } from "./main-YsXNeseV.js";
import { D as ce, t as ne } from "./DataTable-DaNUiNjI.js";
import { u as I } from "./ConfirmDialog-BYV5NemD.js";
const ae = ["codes", "flash", "errors"];
function se({ codes: c }) {
  const {
    Card: i,
    CardHeader: o,
    CardTitle: l,
    CardDescription: u,
    CardContent: x,
    Button: d,
    Input: g,
    Label: p,
    DropdownMenu: h,
    DropdownMenuTrigger: b,
    DropdownMenuContent: s,
    DropdownMenuItem: f
  } = z, [N, S] = y.useState("100"), [C, w] = y.useState(c.prefix ?? ""), [a, T] = y.useState(!1), [L, P] = I(), { router: k, Link: v } = U, M = c.total - c.used, F = (r) => {
    r.preventDefault(), T(!0), k.post(m(c.generateUrl), { count: Number(N), prefix: C }, { preserveScroll: !0, onFinish: () => T(!1) });
  }, A = () => {
    const r = new URLSearchParams(), B = ne(c.meta);
    typeof B.search == "string" && r.set("search", B.search);
    for (const [G, K] of Object.entries(B.filters ?? {})) r.set(`filters[${G}]`, K);
    const j = r.toString();
    window.location.href = m(c.exportUrl) + (j ? `?${j}` : "");
  }, V = async (r) => {
    try {
      await navigator.clipboard.writeText(r), D.success(t("Copied :code.", { code: r }));
    } catch {
      D.error(t("Couldn’t copy. Select the code and copy it by hand."));
    }
  }, W = (r) => k.patch(m(`${c.codeUrl}/${r.id}`), { disabled: !r.disabled }, { preserveScroll: !0, preserveState: !0 }), _ = async (r) => {
    await L({ title: t("Delete code :code?", { code: r.code }), description: t("It stops working and leaves this list."), confirmLabel: t("Delete"), destructive: !0 }) && k.delete(m(`${c.codeUrl}/${r.id}`), { preserveScroll: !0, preserveState: !0 });
  }, E = async () => {
    await L({
      title: t("Delete all :count unused codes?", { count: M }),
      description: t("Nobody can use them any more. Used codes stay: they belong to their orders."),
      confirmLabel: t("Delete :count codes", { count: M }),
      destructive: !0
    }) && k.delete(m(c.codeUrl), { data: { confirm: 1 }, preserveScroll: !0 });
  }, O = [
    c.total === 1 ? t("1 code") : t(":count codes", { count: c.total }),
    t(":count used", { count: c.used }),
    t(":count switched off", { count: c.disabled })
  ].join(" · "), q = (r, B) => {
    switch (B.key) {
      case "code":
        return /* @__PURE__ */ n("span", { className: "cm:inline-flex cm:items-center cm:gap-1", children: [
          /* @__PURE__ */ e("code", { className: "cm:font-mono cm:text-sm", children: r.code }),
          /* @__PURE__ */ e(
            d,
            {
              type: "button",
              variant: "ghost",
              size: "icon",
              className: "cm:size-7",
              "aria-label": t("Copy :code", { code: r.code }),
              title: t("Copy"),
              onClick: () => {
                V(r.code);
              },
              children: /* @__PURE__ */ e(Q, { className: "cm:size-3.5" })
            }
          )
        ] });
      case "status":
        return /* @__PURE__ */ n("span", { className: "cm:inline-flex cm:flex-wrap cm:gap-1", children: [
          /* @__PURE__ */ e($, { tone: r.status_tone, children: r.status }),
          r.disabled && r.status_key !== "disabled" && /* @__PURE__ */ e($, { tone: "neutral", children: t("Switched off") })
        ] });
      case "order":
        return r.order ? r.order.href ? /* @__PURE__ */ e(v, { href: m(r.order.href), className: "cm:font-medium cm:underline cm:underline-offset-4", children: r.order.number }) : r.order.number : "—";
      case "customer":
        return r.customer?.name ? r.customer.href ? /* @__PURE__ */ e(v, { href: m(r.customer.href), className: "cm:underline-offset-4 cm:hover:underline", children: r.customer.name }) : r.customer.name : "—";
      case "actions":
        return /* @__PURE__ */ n(h, { children: [
          /* @__PURE__ */ e(b, { asChild: !0, children: /* @__PURE__ */ e(d, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": t("Actions for :code", { code: r.code }), children: /* @__PURE__ */ e(J, {}) }) }),
          /* @__PURE__ */ n(s, { align: "end", className: "cm:w-64", children: [
            /* @__PURE__ */ e(f, { onSelect: () => W(r), children: r.disabled ? t("Switch on") : t("Switch off") }),
            r.deletable ? /* @__PURE__ */ e(f, { variant: "destructive", onSelect: () => {
              _(r);
            }, children: t("Delete") }) : /* @__PURE__ */ n(f, { disabled: !0, className: "cm:flex-col cm:items-start cm:gap-0.5", children: [
              /* @__PURE__ */ e("span", { children: t("Delete") }),
              /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground cm:whitespace-normal", children: t("Used on an order, so it can’t be deleted. Switch it off instead.") })
            ] })
          ] })
        ] });
      default:
        return;
    }
  };
  return /* @__PURE__ */ n(i, { "data-commerce-voucher-codes": "", children: [
    /* @__PURE__ */ n(o, { children: [
      /* @__PURE__ */ e(l, { children: t("Single-use codes") }),
      /* @__PURE__ */ e(u, { children: c.total > 0 ? c.enabled ? t("Each works once; only these codes apply.") : t("Each works once. They apply only while “Single-use codes” is chosen.") : t("Make a batch of unique codes, for example one per email or WhatsApp contact. Each works once.") })
    ] }),
    /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-6", children: [
      /* @__PURE__ */ n("form", { onSubmit: F, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", "aria-label": t("Generate codes"), children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ e(p, { htmlFor: "voucher-codes-count", children: t("How many") }),
          /* @__PURE__ */ e(g, { id: "voucher-codes-count", type: "number", min: 1, max: c.max, value: N, onChange: (r) => S(r.target.value), className: "cm:w-28" })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ e(p, { htmlFor: "voucher-codes-prefix", children: t("Prefix") }),
          /* @__PURE__ */ e(g, { id: "voucher-codes-prefix", value: C, onChange: (r) => w(r.target.value.toUpperCase()), className: "cm:w-44 cm:font-mono" })
        ] }),
        /* @__PURE__ */ e(d, { type: "submit", disabled: a, children: a ? t("Generating…") : t("Generate codes") })
      ] }),
      c.total > 0 && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-3", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e("p", { className: "cm:text-sm cm:font-medium", "data-commerce-voucher-codes-summary": "", children: O }),
          /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ e(d, { type: "button", variant: "outline", size: "sm", onClick: A, children: t("Download CSV") }),
            M > 0 && /* @__PURE__ */ e(d, { type: "button", variant: "outline", size: "sm", className: "cm:text-destructive", onClick: () => {
              E();
            }, children: t("Delete all unused") })
          ] })
        ] }),
        /* @__PURE__ */ e(
          ce,
          {
            tableKey: c.tableKey,
            columns: c.columns,
            rows: c.rows,
            meta: c.meta,
            filters: c.filters,
            bulkActions: c.bulkActions,
            bulkUrl: m(c.bulkUrl),
            searchPlaceholder: t("Search code or order…"),
            only: ae,
            renderCell: q,
            rowClassName: (r) => c.newAfter !== null && r.id > c.newAfter ? "cm:bg-emerald-500/10" : void 0
          }
        ),
        c.used > 0 && /* @__PURE__ */ e("p", { id: "voucher-codes-used-note", className: "cm:text-sm cm:text-muted-foreground", children: t("Used codes can’t be deleted: they belong to their orders and reports. Switch them off instead.") })
      ] })
    ] }),
    P
  ] });
}
function ie({ webhook: c }) {
  const { Button: i, Card: o, CardContent: l, CardDescription: u, CardHeader: x, CardTitle: d, Input: g } = z, { ending: p, unseen: h, url: b, renew_url: s } = c.secret, [f, N] = y.useState(null), [S, C] = y.useState(!1), [w, a] = I(), T = y.useRef(!1), L = (v, M) => (C(!0), X(m(v), { method: "POST" }).then((F) => N(F.secret), () => {
    D.error(M);
  }).finally(() => {
    C(!1), U.router.reload({ only: ["webhook"] });
  }));
  y.useEffect(() => {
    !h || T.current || (T.current = !0, L(b, t("The signing secret couldn't be shown. Renew it to get one you can copy.")));
  }, []);
  const P = async () => {
    await w({
      title: t("Are you sure?"),
      description: t("Renew the signing secret? The receiving site needs the new one: until it has it, it can't check what the store sends."),
      confirmLabel: t("Renew"),
      destructive: !0
    }) && L(s, t("The signing secret couldn't be renewed. Try again."));
  }, k = () => {
    const v = () => {
      D.error(t("Copying failed: select the text and copy it yourself."));
    };
    if (!navigator.clipboard) return v();
    navigator.clipboard.writeText(f ?? "").then(() => {
      D.success(t("Copied."));
    }, v);
  };
  return /* @__PURE__ */ n(R, { children: [
    a,
    c.switched_off && /* @__PURE__ */ e("p", { className: "cm:rounded-lg cm:border cm:border-amber-500/40 cm:bg-amber-500/10 cm:p-3 cm:text-sm", children: c.switched_off }),
    /* @__PURE__ */ n(o, { className: f ? "cm:border-primary" : void 0, children: [
      /* @__PURE__ */ n(x, { children: [
        /* @__PURE__ */ e(d, { children: t("Signing secret") }),
        /* @__PURE__ */ e(u, { children: f ? t("Copy it now: it won't be shown again. The receiving site uses it to check that a delivery comes from this store.") : t("The receiving site uses it to check that a delivery comes from this store. It is shown once, when it is made.") })
      ] }),
      /* @__PURE__ */ e(l, { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: f ? /* @__PURE__ */ n(R, { children: [
        /* @__PURE__ */ e(g, { readOnly: !0, value: f, className: "cm:min-w-0 cm:flex-1 cm:font-mono", "aria-label": t("The new signing secret"), onFocus: (v) => v.target.select() }),
        /* @__PURE__ */ e(i, { type: "button", variant: "outline", onClick: k, children: t("Copy") })
      ] }) : /* @__PURE__ */ n(R, { children: [
        /* @__PURE__ */ n("span", { className: "cm:font-mono cm:text-sm", children: [
          /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "•••• " }),
          /* @__PURE__ */ n("span", { className: "cm:sr-only", children: [
            t("Ends in"),
            " "
          ] }),
          p
        ] }),
        /* @__PURE__ */ e(i, { type: "button", variant: "outline", className: "cm:ml-auto", disabled: S, onClick: () => {
          P();
        }, children: t("Renew") })
      ] }) })
    ] })
  ] });
}
function oe({ webhook: c }) {
  const { Card: i, CardContent: o, CardHeader: l, CardTitle: u, Table: x, TableBody: d, TableCell: g, TableHead: p, TableHeader: h, TableRow: b } = z;
  return /* @__PURE__ */ n(i, { children: [
    /* @__PURE__ */ e(l, { children: /* @__PURE__ */ e(u, { children: t("Recent deliveries") }) }),
    /* @__PURE__ */ e(o, { children: c.deliveries.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No deliveries yet.") }) : /* @__PURE__ */ n(x, { children: [
      /* @__PURE__ */ e(h, { children: /* @__PURE__ */ n(b, { children: [
        /* @__PURE__ */ e(p, { children: t("What happened") }),
        /* @__PURE__ */ e(p, { children: t("Result") })
      ] }) }),
      /* @__PURE__ */ e(d, { children: c.deliveries.map((s) => /* @__PURE__ */ n(b, { children: [
        /* @__PURE__ */ n(g, { className: "cm:align-top cm:whitespace-normal", children: [
          s.event,
          /* @__PURE__ */ e("div", { className: "cm:text-xs cm:text-muted-foreground", children: Y(s.at) })
        ] }),
        /* @__PURE__ */ n(g, { className: "cm:align-top cm:whitespace-normal", children: [
          /* @__PURE__ */ e($, { tone: s.tone, children: s.status }),
          s.detail && /* @__PURE__ */ e("div", { className: "cm:mt-1 cm:text-xs cm:text-muted-foreground", children: s.detail }),
          s.attempts > 1 && /* @__PURE__ */ e("div", { className: "cm:text-xs cm:text-muted-foreground", children: t("Tried :count times", { count: s.attempts }) })
        ] })
      ] }, s.id)) })
    ] }) })
  ] });
}
const H = "commerce-schema-form";
function fe({ title: c, description: i, copy: o, status: l, form: u, breadcrumbs: x = [], deleteUrl: d, deleteConfirm: g, codes: p, webhook: h, actions: b = [] }) {
  const { Button: s } = z;
  Z(), ee([...x.map((a) => ({ ...a, href: a.href ? m(a.href) : void 0 })), { label: c }]);
  const [f, N] = y.useState(!1), [S, C] = I(), w = [...x].reverse().find((a) => a.href && a.href !== "commerce");
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      te,
      {
        title: c,
        description: o || l ? /* @__PURE__ */ n("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
          l && /* @__PURE__ */ e($, { tone: l.tone, children: l.label }),
          o && /* @__PURE__ */ e(de, { text: o.text, label: o.label }),
          i && /* @__PURE__ */ e("span", { children: i })
        ] }) : i,
        back: w?.href ? { href: m(w.href), label: t("Back to :page", { page: w.label.toLowerCase() }) } : void 0,
        actions: d || b.length > 0 ? /* @__PURE__ */ n(R, { children: [
          b.map((a) => /* @__PURE__ */ e(
            s,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                a.confirm && !await S(a.confirm, { confirmLabel: a.label }) || U.router.visit(m(a.url), { method: a.method ?? "post", preserveScroll: !0 });
              },
              children: a.label
            },
            a.url
          )),
          d && // As the CMS's entry editor: an outline trash icon before Save, with the styled confirm.
          /* @__PURE__ */ e(
            s,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:text-destructive",
              "aria-label": t("Delete"),
              title: t("Delete"),
              onClick: async () => {
                await S(g || t("Delete this?"), { confirmLabel: t("Delete"), destructive: !0 }) && U.router.delete(m(d));
              },
              children: /* @__PURE__ */ e(le, {})
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ e(s, { type: "submit", form: H, disabled: f, children: u.submitLabel })
      }
    ),
    h ? /* @__PURE__ */ e(ie, { webhook: h }, h.secret.url) : null,
    /* @__PURE__ */ e(re, { form: u, id: H, onProcessing: N, storageKey: `commerce:form:${u.action.replace(/\/\d+/g, "")}` }, `${u.method}:${u.action}`),
    p ? /* @__PURE__ */ e(se, { codes: p }) : null,
    h ? /* @__PURE__ */ e(oe, { webhook: h }) : null,
    C
  ] });
}
function le() {
  return /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M3 6h18" }),
    /* @__PURE__ */ e("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
    /* @__PURE__ */ e("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
    /* @__PURE__ */ e("path", { d: "M10 11v6" }),
    /* @__PURE__ */ e("path", { d: "M14 11v6" })
  ] });
}
function de({ text: c, label: i }) {
  const [o, l] = y.useState(!1);
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      onClick: () => {
        navigator.clipboard && navigator.clipboard.writeText(c).then(() => {
          l(!0), window.setTimeout(() => l(!1), 1500);
        }, () => D.error(t("Copy failed.")));
      },
      "aria-label": `${i}: ${c}`,
      title: i,
      className: "cm:inline-flex cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:bg-muted/50 cm:px-2 cm:py-0.5 cm:font-mono cm:text-xs cm:font-medium cm:text-foreground cm:hover:bg-muted cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
      children: [
        c,
        /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3.5 cm:text-muted-foreground", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: o ? /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) : /* @__PURE__ */ n(R, { children: [
          /* @__PURE__ */ e("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
          /* @__PURE__ */ e("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
        ] }) }),
        /* @__PURE__ */ e("span", { "aria-live": "polite", className: "cm:sr-only", children: o ? t("Copied") : "" })
      ]
    }
  );
}
export {
  fe as default
};
