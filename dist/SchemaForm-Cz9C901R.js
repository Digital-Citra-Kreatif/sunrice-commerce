import { R as y, g as j, i as z, t, j as n, d as F, c as e, b as l, N as Y, S as $, O as X, m as T, F as U, l as Z, y as ee, u as te, a as re, Q as ce, P as ne, h as ae, z as ie } from "./main-BvhVSF-m.js";
import { D as se, t as oe } from "./DataTable-Bk4WDg9W.js";
import { C as A } from "./Cut-CnDPUd27.js";
import { S as le } from "./StoreTimeNote-Blq00Gme.js";
import { s as x } from "./stack-DEgYvhGU.js";
const de = ["codes", "flash", "errors"];
function me({ codes: c }) {
  const {
    Card: d,
    CardHeader: m,
    CardTitle: s,
    CardDescription: f,
    CardContent: p,
    Button: u,
    Input: g,
    Label: b,
    DropdownMenu: C,
    DropdownMenuTrigger: h,
    DropdownMenuContent: i,
    DropdownMenuItem: o
  } = F, [S, D] = y.useState("100"), [w, L] = y.useState(c.prefix ?? ""), [N, a] = y.useState(!1), [M, P] = j(), { router: k, Link: v } = z, R = c.total - c.used, I = (r) => {
    r.preventDefault(), a(!0), k.post(l(c.generateUrl), { count: Number(S), prefix: w }, { preserveScroll: !0, onFinish: () => a(!1) });
  }, O = () => {
    const r = new URLSearchParams(), B = oe(c.meta);
    typeof B.search == "string" && r.set("search", B.search);
    for (const [Q, J] of Object.entries(B.filters ?? {})) r.set(`filters[${Q}]`, J);
    const H = r.toString();
    window.location.href = l(c.exportUrl) + (H ? `?${H}` : "");
  }, W = async (r) => {
    try {
      await navigator.clipboard.writeText(r), T.success(t("Copied :code.", { code: r }));
    } catch {
      T.error(t("Couldn’t copy. Select the code and copy it by hand."));
    }
  }, _ = (r) => k.patch(l(`${c.codeUrl}/${r.id}`), { disabled: !r.disabled }, { preserveScroll: !0, preserveState: !0 }), E = async (r) => {
    await M({ title: t("Delete code :code?", { code: r.code }), description: t("It stops working and leaves this list."), confirmLabel: t("Delete"), destructive: !0 }) && k.delete(l(`${c.codeUrl}/${r.id}`), { preserveScroll: !0, preserveState: !0 });
  }, q = async () => {
    await M({
      title: t("Delete all :count unused codes?", { count: R }),
      description: t("Nobody can use them any more. Used codes stay: they belong to their orders."),
      confirmLabel: t("Delete :count codes", { count: R }),
      destructive: !0
    }) && k.delete(l(c.codeUrl), { data: { confirm: 1 }, preserveScroll: !0 });
  }, G = [
    c.total === 1 ? t("1 code") : t(":count codes", { count: c.total }),
    t(":count used", { count: c.used }),
    t(":count switched off", { count: c.disabled })
  ].join(" · "), K = (r, B) => {
    switch (B.key) {
      case "code":
        return /* @__PURE__ */ n("span", { className: "cm:flex cm:items-center cm:gap-1", children: [
          /* @__PURE__ */ e("code", { className: "cm:min-w-0 cm:truncate cm:font-mono cm:text-sm cm:max-lg:whitespace-normal", children: r.code }),
          /* @__PURE__ */ e(
            u,
            {
              type: "button",
              variant: "ghost",
              size: "icon",
              className: "cm:size-7 cm:shrink-0",
              "aria-label": t("Copy :code", { code: r.code }),
              title: t("Copy"),
              onClick: () => {
                W(r.code);
              },
              children: /* @__PURE__ */ e(X, { className: "cm:size-3.5" })
            }
          )
        ] });
      case "status":
        return /* @__PURE__ */ n("span", { className: "cm:inline-flex cm:flex-wrap cm:gap-1", children: [
          /* @__PURE__ */ e($, { tone: r.status_tone, children: r.status }),
          r.disabled && r.status_key !== "disabled" && /* @__PURE__ */ e($, { tone: "neutral", children: t("Switched off") })
        ] });
      case "order":
        return r.order ? r.order.href ? /* @__PURE__ */ e(v, { href: l(r.order.href), className: "cm:font-medium cm:underline cm:underline-offset-4", children: r.order.number }) : r.order.number : "—";
      case "customer":
        return r.customer?.name ? r.customer.href ? /* @__PURE__ */ e(v, { href: l(r.customer.href), className: "cm:underline-offset-4 cm:hover:underline", children: /* @__PURE__ */ e(A, { text: r.customer.name, children: r.customer.name }) }) : /* @__PURE__ */ e(A, { text: r.customer.name, children: r.customer.name }) : "—";
      case "actions":
        return /* @__PURE__ */ n(C, { children: [
          /* @__PURE__ */ e(h, { asChild: !0, children: /* @__PURE__ */ e(u, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": t("Actions for :code", { code: r.code }), children: /* @__PURE__ */ e(Y, {}) }) }),
          /* @__PURE__ */ n(i, { align: "end", className: "cm:w-64", children: [
            /* @__PURE__ */ e(o, { onSelect: () => _(r), children: r.disabled ? t("Switch on") : t("Switch off") }),
            r.deletable ? /* @__PURE__ */ e(o, { variant: "destructive", onSelect: () => {
              E(r);
            }, children: t("Delete") }) : /* @__PURE__ */ n(o, { disabled: !0, className: "cm:flex-col cm:items-start cm:gap-0.5", children: [
              /* @__PURE__ */ e("span", { children: t("Delete") }),
              /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground cm:whitespace-normal", children: t("Used on an order, so it can’t be deleted. Switch it off instead.") })
            ] })
          ] })
        ] });
      default:
        return;
    }
  };
  return /* @__PURE__ */ n(d, { "data-commerce-voucher-codes": "", children: [
    /* @__PURE__ */ n(m, { children: [
      /* @__PURE__ */ e(s, { children: t("Single-use codes") }),
      /* @__PURE__ */ e(f, { children: c.total > 0 ? c.enabled ? t("Each works once; only these codes apply.") : t("Each works once. They apply only while “Single-use codes” is chosen.") : t("Make a batch of unique codes, for example one per email or WhatsApp contact. Each works once.") })
    ] }),
    /* @__PURE__ */ n(p, { className: "cm:grid cm:gap-6", children: [
      /* @__PURE__ */ n("form", { onSubmit: I, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", "aria-label": t("Generate codes"), children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ e(b, { htmlFor: "voucher-codes-count", children: t("How many") }),
          /* @__PURE__ */ e(g, { id: "voucher-codes-count", type: "number", min: 1, max: c.max, value: S, onChange: (r) => D(r.target.value), className: "cm:w-28" })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ e(b, { htmlFor: "voucher-codes-prefix", children: t("Prefix") }),
          /* @__PURE__ */ e(g, { id: "voucher-codes-prefix", value: w, onChange: (r) => L(r.target.value.toUpperCase()), className: "cm:w-44 cm:font-mono" })
        ] }),
        /* @__PURE__ */ e(u, { type: "submit", disabled: N, children: N ? t("Generating…") : t("Generate codes") })
      ] }),
      c.total > 0 && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-3", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e("p", { className: "cm:text-sm cm:font-medium", "data-commerce-voucher-codes-summary": "", children: G }),
          /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ e(u, { type: "button", variant: "outline", size: "sm", onClick: O, children: t("Download CSV") }),
            R > 0 && /* @__PURE__ */ e(u, { type: "button", variant: "outline", size: "sm", className: "cm:text-destructive", onClick: () => {
              q();
            }, children: t("Delete all unused") })
          ] })
        ] }),
        /* @__PURE__ */ e(
          se,
          {
            tableKey: c.tableKey,
            columns: c.columns,
            rows: c.rows,
            meta: c.meta,
            filters: c.filters,
            bulkActions: c.bulkActions,
            bulkUrl: l(c.bulkUrl),
            searchPlaceholder: t("Search code or order…"),
            only: de,
            renderCell: K,
            rowClassName: (r) => c.newAfter !== null && r.id > c.newAfter ? "cm:bg-emerald-500/10" : void 0
          }
        ),
        c.used > 0 && /* @__PURE__ */ e("p", { id: "voucher-codes-used-note", className: "cm:text-sm cm:text-muted-foreground", children: t("Used codes can’t be deleted: they belong to their orders and reports. Switch them off instead.") })
      ] })
    ] }),
    P
  ] });
}
function ue({ webhook: c }) {
  const { Button: d, Card: m, CardContent: s, CardDescription: f, CardHeader: p, CardTitle: u, Input: g } = F, { ending: b, unseen: C, url: h, renew_url: i } = c.secret, [o, S] = y.useState(null), [D, w] = y.useState(!1), [L, N] = j(), a = y.useRef(!1), M = (v, R) => (w(!0), ee(l(v), { method: "POST" }).then((I) => S(I.secret), () => {
    T.error(R);
  }).finally(() => {
    w(!1), z.router.reload({ only: ["webhook"] });
  }));
  y.useEffect(() => {
    !C || a.current || (a.current = !0, M(h, t("The signing secret couldn't be shown. Renew it to get one you can copy.")));
  }, []);
  const P = async () => {
    await L({
      title: t("Are you sure?"),
      description: t("Renew the signing secret? The receiving site needs the new one: until it has it, it can't check what the store sends."),
      confirmLabel: t("Renew"),
      destructive: !0
    }) && M(i, t("The signing secret couldn't be renewed. Try again."));
  }, k = () => {
    const v = () => {
      T.error(t("Copying failed: select the text and copy it yourself."));
    };
    if (!navigator.clipboard) return v();
    navigator.clipboard.writeText(o ?? "").then(() => {
      T.success(t("Copied."));
    }, v);
  };
  return /* @__PURE__ */ n(U, { children: [
    N,
    c.switched_off && /* @__PURE__ */ e("p", { className: "cm:rounded-lg cm:border cm:border-amber-500/40 cm:bg-amber-500/10 cm:p-3 cm:text-sm", children: c.switched_off }),
    /* @__PURE__ */ n(m, { className: o ? "cm:border-primary" : void 0, children: [
      /* @__PURE__ */ n(p, { children: [
        /* @__PURE__ */ e(u, { children: t("Signing secret") }),
        /* @__PURE__ */ e(f, { children: o ? t("Copy it now: it won't be shown again. The receiving site uses it to check that a delivery comes from this store.") : t("The receiving site uses it to check that a delivery comes from this store. It is shown once, when it is made.") })
      ] }),
      /* @__PURE__ */ e(s, { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: o ? /* @__PURE__ */ n(U, { children: [
        /* @__PURE__ */ e(g, { readOnly: !0, value: o, className: "cm:min-w-0 cm:flex-1 cm:font-mono", "aria-label": t("The new signing secret"), onFocus: (v) => v.target.select() }),
        /* @__PURE__ */ e(d, { type: "button", variant: "outline", onClick: k, children: t("Copy") })
      ] }) : /* @__PURE__ */ n(U, { children: [
        /* @__PURE__ */ n("span", { className: "cm:font-mono cm:text-sm", children: [
          /* @__PURE__ */ e("span", { "aria-hidden": "true", children: "•••• " }),
          /* @__PURE__ */ n("span", { className: "cm:sr-only", children: [
            t("Ends in"),
            " "
          ] }),
          b
        ] }),
        /* @__PURE__ */ e(d, { type: "button", variant: "outline", className: "cm:ml-auto", disabled: D, onClick: () => {
          P();
        }, children: t("Renew") })
      ] }) })
    ] })
  ] });
}
function he({ webhook: c }) {
  const { Card: d, CardContent: m, CardHeader: s, CardTitle: f, Table: p, TableBody: u, TableCell: g, TableHead: b, TableHeader: C, TableRow: h } = F;
  return /* @__PURE__ */ n(d, { children: [
    /* @__PURE__ */ n(s, { children: [
      /* @__PURE__ */ e(f, { children: t("Recent deliveries") }),
      c.deliveries.length > 0 && /* @__PURE__ */ e(le, {})
    ] }),
    /* @__PURE__ */ e(m, { children: c.deliveries.length === 0 ? /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No deliveries yet.") }) : /* @__PURE__ */ n(p, { ...x.table, children: [
      /* @__PURE__ */ e(C, { ...x.group, children: /* @__PURE__ */ n(h, { ...x.row, children: [
        /* @__PURE__ */ e(b, { ...x.head(), children: t("What happened") }),
        /* @__PURE__ */ e(b, { ...x.head(), children: t("Result") })
      ] }) }),
      /* @__PURE__ */ e(u, { ...x.group, children: c.deliveries.map((i) => /* @__PURE__ */ n(h, { ...x.row, children: [
        /* @__PURE__ */ n(g, { className: "cm:align-top cm:whitespace-normal", ...x.title, children: [
          i.event,
          /* @__PURE__ */ e("div", { className: "cm:text-xs cm:text-muted-foreground", children: Z(i.at) })
        ] }),
        /* @__PURE__ */ e(g, { className: "cm:align-top cm:whitespace-normal", ...x.field(t("Result")), children: /* @__PURE__ */ n("div", { children: [
          /* @__PURE__ */ e($, { tone: i.tone, children: i.status }),
          i.detail && /* @__PURE__ */ e("div", { className: "cm:mt-1 cm:text-xs cm:text-muted-foreground", children: i.detail }),
          i.attempts > 1 && /* @__PURE__ */ e("div", { className: "cm:text-xs cm:text-muted-foreground", children: t("Tried :count times", { count: i.attempts }) })
        ] }) })
      ] }, i.id)) })
    ] }) })
  ] });
}
const V = "commerce-schema-form";
function Ce({ settingsNavigation: c, title: d, description: m, copy: s, status: f, form: p, breadcrumbs: u = [], deleteUrl: g, deleteConfirm: b, codes: C, webhook: h, actions: i = [] }) {
  const { Button: o } = F;
  te(), re([...u.map((a) => ({ ...a, href: a.href ? l(a.href) : void 0 })), { label: d }]);
  const [S, D] = y.useState(!1), [w, L] = j(), N = [...u].reverse().find((a) => a.href && a.href !== "commerce");
  return /* @__PURE__ */ e(ce, { settingsNavigation: c, children: /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      ne,
      {
        title: d,
        description: s || f ? /* @__PURE__ */ n("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
          f && /* @__PURE__ */ e($, { tone: f.tone, children: f.label }),
          s && /* @__PURE__ */ e(pe, { text: s.text, label: s.label }),
          m && /* @__PURE__ */ e("span", { children: m })
        ] }) : m,
        back: N?.href ? { href: l(N.href), label: t("Back to :page", { page: N.label.toLowerCase() }) } : void 0,
        actions: g || i.length > 0 ? /* @__PURE__ */ n(U, { children: [
          i.map((a) => /* @__PURE__ */ e(
            o,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                a.confirm && !await w(a.confirm, { confirmLabel: a.label }) || z.router.visit(l(a.url), { method: a.method ?? "post", preserveScroll: !0 });
              },
              children: a.label
            },
            a.url
          )),
          g && // As the CMS's entry editor: an outline trash icon before Save, with the styled confirm.
          /* @__PURE__ */ e(
            o,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:text-destructive",
              "aria-label": t("Delete"),
              title: t("Delete"),
              onClick: async () => {
                await w(b || t("Delete this?"), { confirmLabel: t("Delete"), destructive: !0 }) && z.router.delete(l(g));
              },
              children: /* @__PURE__ */ e(fe, {})
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ n(o, { type: "submit", form: V, disabled: S, children: [
          S && /* @__PURE__ */ e(ae, {}),
          p.submitLabel
        ] })
      }
    ),
    h ? /* @__PURE__ */ e(ue, { webhook: h }, h.secret.url) : null,
    /* @__PURE__ */ e(ie, { form: p, id: V, onProcessing: D, storageKey: `commerce:form:${p.action.replace(/\/\d+/g, "")}` }, `${p.method}:${p.action}`),
    C ? /* @__PURE__ */ e(me, { codes: C }) : null,
    h ? /* @__PURE__ */ e(he, { webhook: h }) : null,
    L
  ] }) });
}
function fe() {
  return /* @__PURE__ */ n("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M3 6h18" }),
    /* @__PURE__ */ e("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
    /* @__PURE__ */ e("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
    /* @__PURE__ */ e("path", { d: "M10 11v6" }),
    /* @__PURE__ */ e("path", { d: "M14 11v6" })
  ] });
}
function pe({ text: c, label: d }) {
  const [m, s] = y.useState(!1);
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      onClick: () => {
        navigator.clipboard && navigator.clipboard.writeText(c).then(() => {
          s(!0), window.setTimeout(() => s(!1), 1500);
        }, () => T.error(t("Copy failed.")));
      },
      "aria-label": `${d}: ${c}`,
      title: d,
      className: "cm:inline-flex cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:bg-muted/50 cm:px-2 cm:py-0.5 cm:font-mono cm:text-xs cm:font-medium cm:text-foreground cm:hover:bg-muted cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
      children: [
        c,
        /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3.5 cm:text-muted-foreground", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: m ? /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) : /* @__PURE__ */ n(U, { children: [
          /* @__PURE__ */ e("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
          /* @__PURE__ */ e("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
        ] }) }),
        /* @__PURE__ */ e("span", { "aria-live": "polite", className: "cm:sr-only", children: m ? t("Copied") : "" })
      ]
    }
  );
}
export {
  Ce as default
};
