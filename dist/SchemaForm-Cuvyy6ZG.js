import { R as g, i as D, t as r, j as a, c as P, b as e, a as o, D as Q, S as L, G as Y, g as M, d as J, u as X, P as Z, F as T, r as ee } from "./main-Bsqb591A.js";
import { D as te, t as re } from "./DataTable-BgV4xwwa.js";
import { u as I } from "./ConfirmDialog-vfqymRIw.js";
const ce = ["codes", "flash", "errors"];
function ae({ codes: c }) {
  const {
    Card: d,
    CardHeader: s,
    CardTitle: i,
    CardDescription: m,
    CardContent: y,
    Button: l,
    Input: x,
    Label: h,
    DropdownMenu: C,
    DropdownMenuTrigger: f,
    DropdownMenuContent: S,
    DropdownMenuItem: p
  } = P, [b, k] = g.useState("100"), [u, n] = g.useState(c.prefix ?? ""), [U, $] = g.useState(!1), [z, V] = I(), { router: N, Link: B } = D, w = c.total - c.used, A = (t) => {
    t.preventDefault(), $(!0), N.post(o(c.generateUrl), { count: Number(b), prefix: u }, { preserveScroll: !0, onFinish: () => $(!1) });
  }, G = () => {
    const t = new URLSearchParams(), v = re(c.meta);
    typeof v.search == "string" && t.set("search", v.search);
    for (const [W, _] of Object.entries(v.filters ?? {})) t.set(`filters[${W}]`, _);
    const j = t.toString();
    window.location.href = o(c.exportUrl) + (j ? `?${j}` : "");
  }, H = async (t) => {
    try {
      await navigator.clipboard.writeText(t), M.success(r("Copied :code.", { code: t }));
    } catch {
      M.error(r("Couldn’t copy. Select the code and copy it by hand."));
    }
  }, R = (t) => N.patch(o(`${c.codeUrl}/${t.id}`), { disabled: !t.disabled }, { preserveScroll: !0, preserveState: !0 }), q = async (t) => {
    await z({ title: r("Delete code :code?", { code: t.code }), description: r("It stops working and leaves this list."), confirmLabel: r("Delete"), destructive: !0 }) && N.delete(o(`${c.codeUrl}/${t.id}`), { preserveScroll: !0, preserveState: !0 });
  }, E = async () => {
    await z({
      title: r("Delete all :count unused codes?", { count: w }),
      description: r("Nobody can use them any more. Used codes stay: they belong to their orders."),
      confirmLabel: r("Delete :count codes", { count: w }),
      destructive: !0
    }) && N.delete(o(c.codeUrl), { data: { confirm: 1 }, preserveScroll: !0 });
  }, K = [
    c.total === 1 ? r("1 code") : r(":count codes", { count: c.total }),
    r(":count used", { count: c.used }),
    r(":count switched off", { count: c.disabled })
  ].join(" · "), O = (t, v) => {
    switch (v.key) {
      case "code":
        return /* @__PURE__ */ a("span", { className: "cm:inline-flex cm:items-center cm:gap-1", children: [
          /* @__PURE__ */ e("code", { className: "cm:font-mono cm:text-sm", children: t.code }),
          /* @__PURE__ */ e(
            l,
            {
              type: "button",
              variant: "ghost",
              size: "icon",
              className: "cm:size-7",
              "aria-label": r("Copy :code", { code: t.code }),
              title: r("Copy"),
              onClick: () => {
                H(t.code);
              },
              children: /* @__PURE__ */ e(Y, { className: "cm:size-3.5" })
            }
          )
        ] });
      case "status":
        return /* @__PURE__ */ a("span", { className: "cm:inline-flex cm:flex-wrap cm:gap-1", children: [
          /* @__PURE__ */ e(L, { tone: t.status_tone, children: t.status }),
          t.disabled && t.status_key !== "disabled" && /* @__PURE__ */ e(L, { tone: "neutral", children: r("Switched off") })
        ] });
      case "order":
        return t.order ? t.order.href ? /* @__PURE__ */ e(B, { href: o(t.order.href), className: "cm:font-medium cm:underline cm:underline-offset-4", children: t.order.number }) : t.order.number : "—";
      case "customer":
        return t.customer?.name ? t.customer.href ? /* @__PURE__ */ e(B, { href: o(t.customer.href), className: "cm:underline-offset-4 cm:hover:underline", children: t.customer.name }) : t.customer.name : "—";
      case "actions":
        return /* @__PURE__ */ a(C, { children: [
          /* @__PURE__ */ e(f, { asChild: !0, children: /* @__PURE__ */ e(l, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": r("Actions for :code", { code: t.code }), children: /* @__PURE__ */ e(Q, {}) }) }),
          /* @__PURE__ */ a(S, { align: "end", className: "cm:w-64", children: [
            /* @__PURE__ */ e(p, { onSelect: () => R(t), children: t.disabled ? r("Switch on") : r("Switch off") }),
            t.deletable ? /* @__PURE__ */ e(p, { variant: "destructive", onSelect: () => {
              q(t);
            }, children: r("Delete") }) : /* @__PURE__ */ a(p, { disabled: !0, className: "cm:flex-col cm:items-start cm:gap-0.5", children: [
              /* @__PURE__ */ e("span", { children: r("Delete") }),
              /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground cm:whitespace-normal", children: r("Used on an order, so it can’t be deleted. Switch it off instead.") })
            ] })
          ] })
        ] });
      default:
        return;
    }
  };
  return /* @__PURE__ */ a(d, { "data-commerce-voucher-codes": "", children: [
    /* @__PURE__ */ a(s, { children: [
      /* @__PURE__ */ e(i, { children: r("Single-use codes") }),
      /* @__PURE__ */ e(m, { children: c.total > 0 ? c.enabled ? r("Each works once; only these codes apply.") : r("Each works once. They apply only while “Single-use codes” is chosen.") : r("Make a batch of unique codes, for example one per email or WhatsApp contact. Each works once.") })
    ] }),
    /* @__PURE__ */ a(y, { className: "cm:grid cm:gap-6", children: [
      /* @__PURE__ */ a("form", { onSubmit: A, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", "aria-label": r("Generate codes"), children: [
        /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ e(h, { htmlFor: "voucher-codes-count", children: r("How many") }),
          /* @__PURE__ */ e(x, { id: "voucher-codes-count", type: "number", min: 1, max: c.max, value: b, onChange: (t) => k(t.target.value), className: "cm:w-28" })
        ] }),
        /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ e(h, { htmlFor: "voucher-codes-prefix", children: r("Prefix") }),
          /* @__PURE__ */ e(x, { id: "voucher-codes-prefix", value: u, onChange: (t) => n(t.target.value.toUpperCase()), className: "cm:w-44 cm:font-mono" })
        ] }),
        /* @__PURE__ */ e(l, { type: "submit", disabled: U, children: U ? r("Generating…") : r("Generate codes") })
      ] }),
      c.total > 0 && /* @__PURE__ */ a("div", { className: "cm:grid cm:gap-3", children: [
        /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ e("p", { className: "cm:text-sm cm:font-medium", "data-commerce-voucher-codes-summary": "", children: K }),
          /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ e(l, { type: "button", variant: "outline", size: "sm", onClick: G, children: r("Download CSV") }),
            w > 0 && /* @__PURE__ */ e(l, { type: "button", variant: "outline", size: "sm", className: "cm:text-destructive", onClick: () => {
              E();
            }, children: r("Delete all unused") })
          ] })
        ] }),
        /* @__PURE__ */ e(
          te,
          {
            tableKey: c.tableKey,
            columns: c.columns,
            rows: c.rows,
            meta: c.meta,
            filters: c.filters,
            bulkActions: c.bulkActions,
            bulkUrl: o(c.bulkUrl),
            searchPlaceholder: r("Search code or order…"),
            only: ce,
            renderCell: O,
            rowClassName: (t) => c.newAfter !== null && t.id > c.newAfter ? "cm:bg-emerald-500/10" : void 0
          }
        ),
        c.used > 0 && /* @__PURE__ */ e("p", { id: "voucher-codes-used-note", className: "cm:text-sm cm:text-muted-foreground", children: r("Used codes can’t be deleted: they belong to their orders and reports. Switch them off instead.") })
      ] })
    ] }),
    V
  ] });
}
const F = "commerce-schema-form";
function de({ title: c, description: d, copy: s, status: i, form: m, breadcrumbs: y = [], deleteUrl: l, deleteConfirm: x, codes: h, actions: C = [] }) {
  const { Button: f } = P;
  J(), X([...y.map((n) => ({ ...n, href: n.href ? o(n.href) : void 0 })), { label: c }]);
  const [S, p] = g.useState(!1), [b, k] = I(), u = [...y].reverse().find((n) => n.href && n.href !== "commerce");
  return /* @__PURE__ */ a("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ e(
      Z,
      {
        title: c,
        description: s || i ? /* @__PURE__ */ a("span", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
          i && /* @__PURE__ */ e(L, { tone: i.tone, children: i.label }),
          s && /* @__PURE__ */ e(oe, { text: s.text, label: s.label }),
          d && /* @__PURE__ */ e("span", { children: d })
        ] }) : d,
        back: u?.href ? { href: o(u.href), label: r("Back to :page", { page: u.label.toLowerCase() }) } : void 0,
        actions: l || C.length > 0 ? /* @__PURE__ */ a(T, { children: [
          C.map((n) => /* @__PURE__ */ e(
            f,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                n.confirm && !await b(n.confirm, { confirmLabel: n.label }) || D.router.visit(o(n.url), { method: n.method ?? "post", preserveScroll: !0 });
              },
              children: n.label
            },
            n.url
          )),
          l && // As the CMS's entry editor: an outline trash icon before Save, with the styled confirm.
          /* @__PURE__ */ e(
            f,
            {
              type: "button",
              variant: "outline",
              size: "icon",
              className: "cm:text-destructive",
              "aria-label": r("Delete"),
              title: r("Delete"),
              onClick: async () => {
                await b(x || r("Delete this?"), { confirmLabel: r("Delete"), destructive: !0 }) && D.router.delete(o(l));
              },
              children: /* @__PURE__ */ e(ne, {})
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ e(f, { type: "submit", form: F, disabled: S, children: m.submitLabel })
      }
    ),
    /* @__PURE__ */ e(ee, { form: m, id: F, onProcessing: p, storageKey: `commerce:form:${m.action.replace(/\/\d+/g, "")}` }, `${m.method}:${m.action}`),
    h ? /* @__PURE__ */ e(ae, { codes: h }) : null,
    k
  ] });
}
function ne() {
  return /* @__PURE__ */ a("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ e("path", { d: "M3 6h18" }),
    /* @__PURE__ */ e("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
    /* @__PURE__ */ e("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
    /* @__PURE__ */ e("path", { d: "M10 11v6" }),
    /* @__PURE__ */ e("path", { d: "M14 11v6" })
  ] });
}
function oe({ text: c, label: d }) {
  const [s, i] = g.useState(!1);
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      onClick: () => {
        navigator.clipboard && navigator.clipboard.writeText(c).then(() => {
          i(!0), window.setTimeout(() => i(!1), 1500);
        }, () => M.error(r("Copy failed.")));
      },
      "aria-label": `${d}: ${c}`,
      title: d,
      className: "cm:inline-flex cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:bg-muted/50 cm:px-2 cm:py-0.5 cm:font-mono cm:text-xs cm:font-medium cm:text-foreground cm:hover:bg-muted cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none",
      children: [
        c,
        /* @__PURE__ */ e("svg", { "aria-hidden": "true", viewBox: "0 0 24 24", className: "cm:size-3.5 cm:text-muted-foreground", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: s ? /* @__PURE__ */ e("path", { d: "M20 6 9 17l-5-5" }) : /* @__PURE__ */ a(T, { children: [
          /* @__PURE__ */ e("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
          /* @__PURE__ */ e("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })
        ] }) }),
        /* @__PURE__ */ e("span", { "aria-live": "polite", className: "cm:sr-only", children: s ? r("Copied") : "" })
      ]
    }
  );
}
export {
  de as default
};
