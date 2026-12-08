import { R as g, i as k, t, j as s, c as j, b as c, a as n, S as L, g as F, d as T, u as V, P as _, F as M, r as Q } from "./main-CoJY6fjW.js";
import { D as W, t as Y } from "./DataTable-C18_zc9_.js";
import { u as $ } from "./ConfirmDialog-BWUXEW6h.js";
const J = ["codes", "flash", "errors"];
function X({ codes: r }) {
  const { Card: y, CardHeader: m, CardTitle: p, CardDescription: d, CardContent: x, Button: o, Input: u, Label: i } = j, [b, S] = g.useState("100"), [h, C] = g.useState(r.prefix ?? ""), [l, a] = g.useState(!1), [w, z] = $(), { router: v, Link: D } = k, N = r.total - r.used, B = (e) => {
    e.preventDefault(), a(!0), v.post(n(r.generateUrl), { count: Number(b), prefix: h }, { preserveScroll: !0, onFinish: () => a(!1) });
  }, A = () => {
    const e = new URLSearchParams(), f = Y(r.meta);
    typeof f.search == "string" && e.set("search", f.search);
    for (const [K, O] of Object.entries(f.filters ?? {})) e.set(`filters[${K}]`, O);
    const U = e.toString();
    window.location.href = n(r.exportUrl) + (U ? `?${U}` : "");
  }, R = async (e) => {
    try {
      await navigator.clipboard.writeText(e), F.success(t("Copied :code.", { code: e }));
    } catch {
      F.error(t("Couldn’t copy. Select the code and copy it by hand."));
    }
  }, q = (e) => v.patch(n(`${r.codeUrl}/${e.id}`), { disabled: !e.disabled }, { preserveScroll: !0, preserveState: !0 }), E = async (e) => {
    await w({ title: t("Delete code :code?", { code: e.code }), description: t("It stops working and leaves this list."), confirmLabel: t("Delete"), destructive: !0 }) && v.delete(n(`${r.codeUrl}/${e.id}`), { preserveScroll: !0, preserveState: !0 });
  }, G = async () => {
    await w({
      title: t("Delete all :count unused codes?", { count: N }),
      description: t("Nobody can use them any more. Used codes stay: they belong to their orders."),
      confirmLabel: t("Delete :count codes", { count: N }),
      destructive: !0
    }) && v.delete(n(r.codeUrl), { data: { confirm: 1 }, preserveScroll: !0 });
  }, H = [
    t(":count codes", { count: r.total }),
    t(":count used", { count: r.used }),
    t(":count switched off", { count: r.disabled })
  ].join(" · "), I = (e, f) => {
    switch (f.key) {
      case "code":
        return /* @__PURE__ */ s("span", { className: "cm:inline-flex cm:items-center cm:gap-1", children: [
          /* @__PURE__ */ c("code", { className: "cm:font-mono cm:text-sm", children: e.code }),
          /* @__PURE__ */ c(
            o,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "cm:h-7 cm:px-2 cm:text-xs",
              "aria-label": t("Copy :code", { code: e.code }),
              onClick: () => {
                R(e.code);
              },
              children: t("Copy")
            }
          )
        ] });
      case "status":
        return /* @__PURE__ */ s("span", { className: "cm:inline-flex cm:flex-wrap cm:gap-1", children: [
          /* @__PURE__ */ c(L, { tone: e.status_tone, children: e.status }),
          e.disabled && e.status_key !== "disabled" && /* @__PURE__ */ c(L, { tone: "neutral", children: t("Switched off") })
        ] });
      case "order":
        return e.order ? e.order.href ? /* @__PURE__ */ c(D, { href: n(e.order.href), className: "cm:font-medium cm:underline cm:underline-offset-4", children: e.order.number }) : e.order.number : "—";
      case "customer":
        return e.customer?.name ? e.customer.href ? /* @__PURE__ */ c(D, { href: n(e.customer.href), className: "cm:underline-offset-4 cm:hover:underline", children: e.customer.name }) : e.customer.name : "—";
      case "actions":
        return /* @__PURE__ */ s("span", { className: "cm:flex cm:justify-end cm:gap-1", children: [
          /* @__PURE__ */ c(o, { type: "button", variant: "ghost", size: "sm", onClick: () => q(e), children: e.disabled ? t("Switch on") : t("Switch off") }),
          e.deletable ? /* @__PURE__ */ c(o, { type: "button", variant: "ghost", size: "sm", className: "cm:text-destructive", onClick: () => {
            E(e);
          }, children: t("Delete") }) : (
            // A disabled button gets no hover: the reason sits on its wrapper (and in the note under the list).
            /* @__PURE__ */ c("span", { title: t("Used on an order, so it can’t be deleted. Switch it off instead."), className: "cm:inline-flex", children: /* @__PURE__ */ c(o, { type: "button", variant: "ghost", size: "sm", disabled: !0, "aria-describedby": "voucher-codes-used-note", children: t("Delete") }) })
          )
        ] });
      default:
        return;
    }
  };
  return /* @__PURE__ */ s(y, { "data-commerce-voucher-codes": "", children: [
    /* @__PURE__ */ s(m, { children: [
      /* @__PURE__ */ c(p, { children: t("Single-use codes") }),
      /* @__PURE__ */ c(d, { children: r.total > 0 ? r.enabled ? t("Each works once; only these codes apply.") : t("Each works once; only these codes apply once “Single-use codes only” is on.") : t("Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions.") })
    ] }),
    /* @__PURE__ */ s(x, { className: "cm:grid cm:gap-6", children: [
      /* @__PURE__ */ s("form", { onSubmit: B, className: "cm:flex cm:flex-wrap cm:items-end cm:gap-3", "aria-label": t("Generate codes"), children: [
        /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ c(i, { htmlFor: "voucher-codes-count", children: t("How many") }),
          /* @__PURE__ */ c(u, { id: "voucher-codes-count", type: "number", min: 1, max: r.max, value: b, onChange: (e) => S(e.target.value), className: "cm:w-28" })
        ] }),
        /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1.5", children: [
          /* @__PURE__ */ c(i, { htmlFor: "voucher-codes-prefix", children: t("Prefix") }),
          /* @__PURE__ */ c(u, { id: "voucher-codes-prefix", value: h, onChange: (e) => C(e.target.value.toUpperCase()), className: "cm:w-44 cm:font-mono" })
        ] }),
        /* @__PURE__ */ c(o, { type: "submit", disabled: l, children: l ? t("Generating…") : t("Generate codes") })
      ] }),
      r.total > 0 && /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-3", children: [
        /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2", children: [
          /* @__PURE__ */ c("p", { className: "cm:text-sm cm:font-medium", "data-commerce-voucher-codes-summary": "", children: H }),
          /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:gap-2", children: [
            /* @__PURE__ */ c(o, { type: "button", variant: "outline", size: "sm", onClick: A, children: t("Download CSV") }),
            N > 0 && /* @__PURE__ */ c(o, { type: "button", variant: "outline", size: "sm", className: "cm:text-destructive", onClick: () => {
              G();
            }, children: t("Delete all unused") })
          ] })
        ] }),
        /* @__PURE__ */ c(
          W,
          {
            tableKey: r.tableKey,
            columns: r.columns,
            rows: r.rows,
            meta: r.meta,
            filters: r.filters,
            bulkActions: r.bulkActions,
            bulkUrl: n(r.bulkUrl),
            searchPlaceholder: t("Search code or order…"),
            only: J,
            renderCell: I,
            rowClassName: (e) => r.newAfter !== null && e.id > r.newAfter ? "cm:bg-emerald-500/10" : void 0
          }
        ),
        r.used > 0 && /* @__PURE__ */ c("p", { id: "voucher-codes-used-note", className: "cm:text-sm cm:text-muted-foreground", children: t("Used codes can’t be deleted: they belong to their orders and reports. Switch them off instead.") })
      ] })
    ] }),
    z
  ] });
}
const P = "commerce-schema-form";
function re({ title: r, description: y, form: m, breadcrumbs: p = [], deleteUrl: d, deleteConfirm: x, codes: o, actions: u = [] }) {
  const { Button: i } = j;
  T(), V([...p.map((a) => ({ ...a, href: a.href ? n(a.href) : void 0 })), { label: r }]);
  const [b, S] = g.useState(!1), [h, C] = $(), l = [...p].reverse().find((a) => a.href && a.href !== "commerce");
  return /* @__PURE__ */ s("div", { className: "cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ c(
      _,
      {
        title: r,
        description: y,
        back: l?.href ? { href: n(l.href), label: t("Back to :page", { page: l.label.toLowerCase() }) } : void 0,
        actions: d || u.length > 0 ? /* @__PURE__ */ s(M, { children: [
          u.map((a) => /* @__PURE__ */ c(
            i,
            {
              type: "button",
              variant: "outline",
              onClick: async () => {
                a.confirm && !await h(a.confirm, { confirmLabel: a.label }) || k.router.visit(n(a.url), { method: a.method ?? "post", preserveScroll: !0 });
              },
              children: a.label
            },
            a.url
          )),
          d && /* @__PURE__ */ c(
            i,
            {
              type: "button",
              variant: "outline",
              className: "cm:text-destructive",
              onClick: async () => {
                await h(x || t("Delete this?"), { confirmLabel: t("Delete"), destructive: !0 }) && k.router.delete(n(d));
              },
              children: t("Delete")
            }
          )
        ] }) : void 0,
        primary: /* @__PURE__ */ c(i, { type: "submit", form: P, disabled: b, children: m.submitLabel })
      }
    ),
    /* @__PURE__ */ c(Q, { form: m, id: P, onProcessing: S, storageKey: `commerce:form:${m.action.replace(/\/\d+/g, "")}` }),
    o ? /* @__PURE__ */ c(X, { codes: o }) : null,
    C
  ] });
}
export {
  re as default
};
