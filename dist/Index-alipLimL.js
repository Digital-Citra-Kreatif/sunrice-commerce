import { i, u, a as l, b as s, t, j as o, c as r, P as f, d as n, F as h, S as p, f as b } from "./main-D53EuzU1.js";
import { D as g } from "./DataTable-D9ZPQnI_.js";
import { P as v } from "./PaymentConfirmationDialog-DqRoUW3T.js";
import { C as x } from "./Cut-BJVvFsw4.js";
const y = () => ({ submitted: t("Waiting"), approved: t("Approved"), rejected: t("Rejected") });
function S({ status: m, ...d }) {
  const { Link: c } = i;
  return u(), l([{ label: t("Shop"), href: s("commerce") }, { label: t("Payments to verify") }]), /* @__PURE__ */ o("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(f, { title: t("Payments to verify"), description: t("Customers’ transfer confirmations. Review the proof and the amount expected.") }),
    /* @__PURE__ */ r(n.Tabs, { value: m, onValueChange: (e) => i.router.get(s("commerce/confirmations"), { status: e }), children: /* @__PURE__ */ r(n.TabsList, { "aria-label": t("Confirmation status"), children: Object.entries(y()).map(([e, a]) => /* @__PURE__ */ r(n.TabsTrigger, { value: e, children: a }, e)) }) }),
    /* @__PURE__ */ r(
      g,
      {
        ...d,
        items: t("Payments to verify").toLowerCase(),
        searchPlaceholder: t("Search order number or sender…"),
        renderCell: (e, a) => {
          if (a.key === "order") return /* @__PURE__ */ o(h, { children: [
            /* @__PURE__ */ r(c, { href: s(e.order.href), className: "cm:font-medium cm:hover:underline", children: e.order.number }),
            /* @__PURE__ */ r("div", { className: "cm:text-xs cm:text-muted-foreground", children: /* @__PURE__ */ r(x, { name: !0, text: e.order.customer, children: e.order.customer }) })
          ] });
          if (a.key === "status") return /* @__PURE__ */ r(p, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "neutral" : "warning", children: e.status_label });
          if (a.key === "transferred_at") return b(e.transferred_at);
          if (a.key === "actions") return /* @__PURE__ */ r(v, { confirmation: e });
        }
      }
    )
  ] });
}
export {
  S as default
};
