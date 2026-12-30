import { i as d, u as f, a as l, b as s, t as r, j as o, c as t, P as u, d as h, S as p, f as b } from "./main-CwOdAg3C.js";
import { D as x } from "./DataTable-DiOW7DEo.js";
import { P as v } from "./PaymentConfirmationDialog-Cpy0W9z8.js";
const y = () => ({ submitted: r("Waiting"), approved: r("Approved"), rejected: r("Rejected") });
function j({ status: n, ...m }) {
  const { Button: c } = h, { Link: i } = d;
  return f(), l([{ label: r("Shop"), href: s("commerce") }, { label: r("Payments to verify") }]), /* @__PURE__ */ o("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ t(u, { title: r("Payments to verify"), description: r("Customers’ transfer confirmations. Review the proof and the amount expected.") }),
    /* @__PURE__ */ t("nav", { className: "cm:flex cm:flex-wrap cm:gap-2", "aria-label": r("Confirmation status"), children: Object.entries(y()).map(([e, a]) => /* @__PURE__ */ t(c, { size: "sm", variant: e === n ? "default" : "outline", asChild: !0, children: /* @__PURE__ */ t(i, { href: s(`commerce/confirmations?status=${e}`), "aria-current": e === n ? "page" : void 0, children: a }) }, e)) }),
    /* @__PURE__ */ t(
      x,
      {
        ...m,
        items: r("Payments to verify").toLowerCase(),
        searchPlaceholder: r("Search order number or sender…"),
        renderCell: (e, a) => {
          if (a.key === "order") return /* @__PURE__ */ o("div", { children: [
            /* @__PURE__ */ t(i, { href: s(e.order.href), className: "cm:font-medium cm:hover:underline", children: e.order.number }),
            /* @__PURE__ */ t("p", { className: "cm:truncate cm:text-xs cm:text-muted-foreground", children: e.order.customer })
          ] });
          if (a.key === "status") return /* @__PURE__ */ t(p, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "neutral" : "warning", children: e.status_label });
          if (a.key === "transferred_at") return b(e.transferred_at);
          if (a.key === "actions") return /* @__PURE__ */ t(v, { confirmation: e });
        }
      }
    )
  ] });
}
export {
  j as default
};
