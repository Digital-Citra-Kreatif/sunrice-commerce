import { i as d, u as f, a as l, b as s, t, j as m, c as r, P as u, d as h, F as p, S as x, f as b } from "./main-DshkFoqQ.js";
import { D as v } from "./DataTable--HRO0zWW.js";
import { P as y } from "./PaymentConfirmationDialog-DG1cFplL.js";
import { C as g } from "./Cut-JGtMZzra.js";
const C = () => ({ submitted: t("Waiting"), approved: t("Approved"), rejected: t("Rejected") });
function D({ status: n, ...o }) {
  const { Button: c } = h, { Link: i } = d;
  return f(), l([{ label: t("Shop"), href: s("commerce") }, { label: t("Payments to verify") }]), /* @__PURE__ */ m("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(u, { title: t("Payments to verify"), description: t("Customers’ transfer confirmations. Review the proof and the amount expected.") }),
    /* @__PURE__ */ r("nav", { className: "cm:flex cm:flex-wrap cm:gap-2", "aria-label": t("Confirmation status"), children: Object.entries(C()).map(([e, a]) => /* @__PURE__ */ r(c, { size: "sm", variant: e === n ? "default" : "outline", asChild: !0, children: /* @__PURE__ */ r(i, { href: s(`commerce/confirmations?status=${e}`), "aria-current": e === n ? "page" : void 0, children: a }) }, e)) }),
    /* @__PURE__ */ r(
      v,
      {
        ...o,
        items: t("Payments to verify").toLowerCase(),
        searchPlaceholder: t("Search order number or sender…"),
        renderCell: (e, a) => {
          if (a.key === "order") return /* @__PURE__ */ m(p, { children: [
            /* @__PURE__ */ r(i, { href: s(e.order.href), className: "cm:font-medium cm:hover:underline", children: e.order.number }),
            /* @__PURE__ */ r("div", { className: "cm:text-xs cm:text-muted-foreground", children: /* @__PURE__ */ r(g, { name: !0, text: e.order.customer, children: e.order.customer }) })
          ] });
          if (a.key === "status") return /* @__PURE__ */ r(x, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "neutral" : "warning", children: e.status_label });
          if (a.key === "transferred_at") return b(e.transferred_at);
          if (a.key === "actions") return /* @__PURE__ */ r(y, { confirmation: e });
        }
      }
    )
  ] });
}
export {
  D as default
};
