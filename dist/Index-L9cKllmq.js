import { i as l, u as f, a as s, t, j as o, b as r, P as u, c as h, S as p } from "./main-A0oUyx4Z.js";
import { D as x } from "./DataTable-CB5BKbvd.js";
import { P as b } from "./PaymentConfirmationDialog-DH58SinN.js";
const c = () => ({ submitted: t("Waiting"), approved: t("Approved"), rejected: t("Rejected") });
function j({ status: i, ...m }) {
  const { Button: d } = h, { Link: n } = l;
  return f([{ label: t("Shop"), href: s("commerce") }, { label: t("Payments to verify") }]), /* @__PURE__ */ o("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(u, { title: t("Payments to verify"), description: t("Customers’ transfer confirmations. Review the proof and the amount expected.") }),
    /* @__PURE__ */ r("nav", { className: "cm:flex cm:flex-wrap cm:gap-2", "aria-label": t("Confirmation status"), children: Object.entries(c()).map(([e, a]) => /* @__PURE__ */ r(d, { size: "sm", variant: e === i ? "default" : "outline", asChild: !0, children: /* @__PURE__ */ r(n, { href: s(`commerce/confirmations?status=${e}`), "aria-current": e === i ? "page" : void 0, children: a }) }, e)) }),
    /* @__PURE__ */ r(
      x,
      {
        ...m,
        searchPlaceholder: t("Search order number or sender…"),
        renderCell: (e, a) => {
          if (a.key === "order") return /* @__PURE__ */ o("div", { children: [
            /* @__PURE__ */ r(n, { href: s(e.order.href), className: "cm:font-medium cm:hover:underline", children: e.order.number }),
            /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.order.customer })
          ] });
          if (a.key === "status") return /* @__PURE__ */ r(p, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "error" : "warning", children: c()[e.status] ?? e.status });
          if (a.key === "actions") return /* @__PURE__ */ r(b, { confirmation: e });
        }
      }
    )
  ] });
}
export {
  j as default
};
