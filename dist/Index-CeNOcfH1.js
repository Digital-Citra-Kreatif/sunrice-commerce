import { i as d, u as f, a as l, b as s, t as a, j as o, c as r, P as u, d as h, S as p, f as b } from "./main-CU0ioYBL.js";
import { D as x } from "./DataTable-C1Wfozve.js";
import { P as v } from "./PaymentConfirmationDialog-B6z4PHBd.js";
const g = () => ({ submitted: a("Waiting"), approved: a("Approved"), rejected: a("Rejected") });
function P({ status: n, ...m }) {
  const { Button: c } = h, { Link: i } = d;
  return f(), l([{ label: a("Shop"), href: s("commerce") }, { label: a("Payments to verify") }]), /* @__PURE__ */ o("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ r(u, { title: a("Payments to verify"), description: a("Customers’ transfer confirmations. Review the proof and the amount expected.") }),
    /* @__PURE__ */ r("nav", { className: "cm:flex cm:flex-wrap cm:gap-2", "aria-label": a("Confirmation status"), children: Object.entries(g()).map(([e, t]) => /* @__PURE__ */ r(c, { size: "sm", variant: e === n ? "default" : "outline", asChild: !0, children: /* @__PURE__ */ r(i, { href: s(`commerce/confirmations?status=${e}`), "aria-current": e === n ? "page" : void 0, children: t }) }, e)) }),
    /* @__PURE__ */ r(
      x,
      {
        ...m,
        searchPlaceholder: a("Search order number or sender…"),
        renderCell: (e, t) => {
          if (t.key === "order") return /* @__PURE__ */ o("div", { children: [
            /* @__PURE__ */ r(i, { href: s(e.order.href), className: "cm:font-medium cm:hover:underline", children: e.order.number }),
            /* @__PURE__ */ r("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.order.customer })
          ] });
          if (t.key === "status") return /* @__PURE__ */ r(p, { tone: e.status === "approved" ? "ok" : e.status === "rejected" ? "error" : "warning", children: e.status_label });
          if (t.key === "transferred_at") return b(e.transferred_at);
          if (t.key === "actions") return /* @__PURE__ */ r(v, { confirmation: e });
        }
      }
    )
  ] });
}
export {
  P as default
};
