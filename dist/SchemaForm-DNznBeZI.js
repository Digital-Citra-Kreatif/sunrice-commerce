import { R as g, i as w, t, j as n, c as j, b as r, a as s, D as Q, S as z, G as W, g as M, d as Y, u as J, P as X, F as Z, r as ee } from "./main-Ukb0k-K8.js";
import { D as te, t as re } from "./DataTable-CkDo5NDK.js";
import { u as A } from "./ConfirmDialog-FiYumFZ4.js";
const ce = ["codes", "flash", "errors"];
function ae({ codes: c }) {
  const {
    Card: y,
    CardHeader: d,
    CardTitle: p,
    CardDescription: m,
    CardContent: x,
    Button: o,
    Input: u,
    Label: l,
    DropdownMenu: S,
    DropdownMenuTrigger: C,
    DropdownMenuContent: b,
    DropdownMenuItem: h
  } = j, [i, a] = g.useState("100"), [D, B] = g.useState(c.prefix ?? ""), [k, U] = g.useState(!1), [L, I] = A(), { router: v, Link: F } = w, N = c.total - c.used, G = (e) => {
    e.preventDefault(), U(!0), v.post(s(c.generateUrl), { count: Number(i), prefix: D }, { preserveScroll: !0, onFinish: () => U(!1) });
  }, R = () => {
    const e = new URLSearchParams(), f = re(c.meta);
    typeof f.search == "string" && e.set("search", f.search);
    for (const [O, _] of Object.entries(f.filters ?? {})) e.set(`filters[${O}]`, _);
    const P = e.toString();
    window.location.href = s(c.exportUrl) + (P ? `?${P}` : "");
  }, T = async (e) => {
    try {
      await navigator.clipboard.writeText(e), M.success(t("Copied :code.", { code: e }));
    } catch {
      M.error(t("Couldn’t copy. Select the code and copy it by hand."));
    }
  }, V = (e) => v.patch(s(`${c.codeUrl}/${e.id}`), { disabled: !e.disabled }, { preserveScroll: !0, preserveState: !0 }), q = async (e) => {
    await L({ title: t("Delete code :code?", { code: e.code }), description: t("It stops working and leaves this list."), confirmLabel: t("Delete"), destructive: !0 }) && v.delete(s(`${c.codeUrl}/${e.id}`), { preserveScroll: !0, preserveState: !0 });
  }, E = async () => {
    await L({
      title: t("Delete all :count unused codes?", { count: N }),
      description: t("Nobody can use them any more. Used codes stay: they belong to their orders."),
      confirmLabel: t("Delete :count codes", { count: N }),
      destructive: !0
    }) && v.delete(s(c.codeUrl), { data: { confirm: 1 }, preserveScroll: !0 });
  }, H = [
    t(":count codes", { count: c.total }),
    t(":count used", { count: c.used }),
    t(":count switched off", { count: c.disabled })
  ].join(" · "), K = (e, f) => {
    switch (f.key) {
      case "code":
        return /* @__PURE__ */ n("span", { className: "cm:inline-flex cm:items-center cm:gap-1", children: [
          /* @__PURE__ */ r("code", { className: "cm:font-mono cm:text-sm", children: e.code }),
          /* @__PURE__ */ r(
            o,
            {
              type: "button",
              variant: "ghost",
              size: "icon",
              className: "cm:size-7",
              "aria-label": t("Copy :code", { code: e.code }),
              title: t("Copy"),
              onClick: () => {
                T(e.code);
              },
              children: /* @__PURE__ */ r(W, { className: "cm:size-3.5" })
            }
          )
        ] });
      case "status":
        return /* @__PURE__ */ n("span", { className: "cm:inline-flex cm:flex-wrap cm:gap-1", children: [
          /* @__PURE__ */ r(z, { tone: e.status_tone, children: e.status }),
          e.disabled && e.status_key !== "disabled" && /* @__PURE__ */ r(z, { tone: "neutral", children: t("Switched off") })
        ] });
      case "order":
        return e.order ? e.order.href ? /* @__PURE__ */ r(F, { href: s(e.order.href), className: "cm:font-medium cm:underline cm:underline-offset-4", children: e.order.number }) : e.order.number : "—";
      case "customer":
        return e.customer?.name ? e.customer.href ? /* @__PURE__ */ r(F, { href: s(e.customer.href), className: "cm:underline-offset-4 cm:hover:underline", children: e.customer.name }) : e.customer.name : "—";
      case "actions":
        return /* @__PURE__ */ n(S, { children: [
          /* @__PURE__ */ r(C, { asChild: !0, children: /* @__PURE__ */ r(o, { type: "button", variant: "ghost", size: "icon", className: "cm:size-8", "aria-label": t("Actions for :code", { code: e.code }), children: /* @__PURE__ */ r(Q, {}) }) }),
          /* @__PURE__ */ n(b, { align: "end", className: "cm:w-64", children: [
            /* @__PURE__ */ r(h, { onSelect: () => V(e), children: e.disabled ? t("Switch on") : t("Switch off") }),
            e.deletable ? /* @__PURE__ */ r(h, { variant: "destructive", onSelect: () => {
              q(e);
            }, children: t("Delete") }) : /* @__PURE__ */ n(h, { disabled: !0, className: "cm:flex-col cm:items-start cm:gap-0.5", children: [
              /* @__PURE__ */ r("span", { children: t("Delete") }),
              /* @__PURE__ */ r("span", { className: "cm:text-xs cm:text-muted-foreground cm:whitespace-normal", children: t("Used on an order, so it can’t be deleted. Switch it off instead.") })
            ] })
          ] })
        ] });
      default:
        return;
    }
  };
  return /* @__PURE__ */ n(y, { "data-commerce-voucher-codes": "", children: [
    /* @__PURE__ */ n(d, { children: [
      /* @__PURE__ */ r(p, { children: t("Single-use codes") }),
      /* @__PURE__ */ r(m, { children: c.total > 0 ? c.enabled ? t("Each works once; only these codes apply.") : t("Each works once; only these codes apply once “Single-use codes only” is on.") : t("Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions.") })
    ] }),
    /* @__PURE__ */ n(x, { className: "cm:grid cm:gap-6", children: [
      /* @__PURE__ */ n("form", { onSubmit: G, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", "aria-label": t("Generate codes"), children: [
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ r(l, { htmlFor: "voucher-codes-count", children: t("How many") }),
          /* @__PURE__ */ r(u, { id: "voucher-codes-count", type: "number", min: 1, max: c.max, value: i, onChange: (e) => a(e.target.value), className: "cm:w-28" })
        ] }),
        /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ r(l, { htmlFor: "voucher-codes-prefix", children: t("Prefix") }),
          /* @__PURE__ */ r(u, { id: "voucher-codes-prefix", value: D, onChange: (e) => B(e.target.value.toUpperCase()), className: "cm:w-44 cm:font-mono" })
        ] }),
        /* @__PURE__ */ r(o, { type: "submit", disabled: k, children: k ? t("Generating…") : t("Generate codes") })
      ] }),
      c.total > 0 && /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-3", children: [
        /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ r("p", { className: "cm:text-sm cm:font-medium", "data-commerce-voucher-codes-summary": "", children: H }),
          /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ r(o, { type: "button", variant: "outline", size: "sm", onClick: R, children: t("Download CSV") }),
            N > 0 && /* @__PURE__ */ r(o, { type: "button", variant: "outline", size: "sm", className: "cm:text-destructive", onClick: () => {
              E();
            }, children: t("Delete all unused") })
          ] })
        ] }),
        /* @__PURE__ */ r(
          te,
          {
            tableKey: c.tableKey,
            columns: c.columns,
            rows: c.rows,
            meta: c.meta,
            filters: c.filters,
            bulkActions: c.bulkActions,
            bulkUrl: s(c.bulkUrl),
            searchPlaceholder: t("Search code or order…"),
            only: ce,
            renderCell: K,
            rowClassName: (e) => c.newAfter !== null && e.id > c.newAfter ? "cm:bg-emerald-500/10" : void 0
          }
        ),
        c.used > 0 && /* @__PURE__ */ r("p", { id: "voucher-codes-used-note", className: "cm:text-sm cm:text-muted-foreground", children: t("Used codes can’t be deleted: they belong to their orders and reports. Switch them off instead.") })
      ] })
    ] }),
    I
  ] });
}
const $ = "commerce-schema-form";
function le({ title: c, description: y, form: d, breadcrumbs: p = [], deleteUrl: m, deleteConfirm: x, codes: o, actions: u = [] }) {
  const { Button: l } = j;
  Y(), J([...p.map((a) => ({ ...a, href: a.href ? s(a.href) : void 0 })), { label: c }]);
  const [S, C] = g.useState(!1), [b, h] = A(), i = [...p].reverse().find((a) => a.href && a.href !== "commerce");
  return /* @__PURE__ */ n("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(
      X,
      {
        title: c,
        description: y,
        back: i?.href ? { href: s(i.href), label: t("Back to :page", { page: i.label.toLowerCase() }) } : void 0,
        actions: m || u.length > 0 ? /* @__PURE__ */ n(Z, { children: [
          u.map((a) => /* @__PURE__ */ r(
            l,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                a.confirm && !await b(a.confirm, { confirmLabel: a.label }) || w.router.visit(s(a.url), { method: a.method ?? "post", preserveScroll: !0 });
              },
              children: a.label
            },
            a.url
          )),
          m && /* @__PURE__ */ r(
            l,
            {
              type: "button",
              variant: "outline",
              className: "cm:text-destructive",
              onClick: async () => {
                await b(x || t("Delete this?"), { confirmLabel: t("Delete"), destructive: !0 }) && w.router.delete(s(m));
              },
              children: t("Delete")
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ r(l, { type: "submit", form: $, disabled: S, children: d.submitLabel })
      }
    ),
    /* @__PURE__ */ r(ee, { form: d, id: $, onProcessing: C, storageKey: `commerce:form:${d.action.replace(/\/\d+/g, "")}` }),
    o ? /* @__PURE__ */ r(ae, { codes: o }) : null,
    h
  ] });
}
export {
  le as default
};
