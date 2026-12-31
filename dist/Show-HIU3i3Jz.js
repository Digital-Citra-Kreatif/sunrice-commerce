import { i as x, b as r, R as N, u as _, a as k, t, j as s, c as a, P as j, d as v, h as S, z as C, l, k as d } from "./main-C-H9m538.js";
import { D as P } from "./DataTable-DZYs5-NG.js";
const o = "commerce-loyalty-adjust";
function T({ title: m, description: u, balance: h, form: p, history: f }) {
  const { Button: b } = v, { Link: y } = x, i = r("commerce/loyalty/customers"), [n, g] = N.useState(!1);
  return _(), k([{ label: t("Shop"), href: r("commerce") }, { label: t("Loyalty"), href: r("commerce/loyalty") }, { label: t("Customers"), href: i }, { label: m }]), /* @__PURE__ */ s("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(
      j,
      {
        primary: /* @__PURE__ */ s(b, { type: "submit", form: o, disabled: n, children: [
          n && /* @__PURE__ */ a(S, {}),
          t("Save adjustment")
        ] }),
        title: m,
        description: u,
        back: { href: i, label: t("Back to customers' points") }
      }
    ),
    /* @__PURE__ */ s("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "adjust-points-title", children: [
      /* @__PURE__ */ a("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: /* @__PURE__ */ a("h2", { className: "cm:text-lg cm:font-semibold", id: "adjust-points-title", children: t("Adjust points") }) }),
      /* @__PURE__ */ a(C, { form: p, id: o, onProcessing: g }, h)
    ] }),
    /* @__PURE__ */ s("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "points-history-title", children: [
      /* @__PURE__ */ a("h2", { className: "cm:text-lg cm:font-semibold", id: "points-history-title", children: t("Points history") }),
      /* @__PURE__ */ a(
        P,
        {
          ...f,
          items: t("Changes").toLowerCase(),
          searchPlaceholder: t("Search reasons…"),
          renderCell: (e, c) => {
            if (c.key === "created_at")
              return e.created_at ? /* @__PURE__ */ a("time", { dateTime: e.created_at, children: l(e.created_at) }) : "—";
            if (c.key === "points") return /* @__PURE__ */ s("span", { className: "cm:font-medium cm:tabular-nums", children: [
              e.points > 0 ? "+" : "",
              d(e.points)
            ] });
            if (c.key === "balance_after") return /* @__PURE__ */ a("span", { className: "cm:tabular-nums", children: d(e.balance_after) });
            if (c.key === "kind") return /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a("span", { className: "cm:font-medium", children: e.kind }),
              e.order_url ? /* @__PURE__ */ a(y, { href: e.order_url, className: "cm:text-xs cm:underline cm:underline-offset-4", children: e.order_number }) : e.order_number && /* @__PURE__ */ a("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.order_number })
            ] });
            if (c.key === "actor") return /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1 cm:lg:min-w-44 cm:wrap-anywhere cm:whitespace-normal", children: [
              /* @__PURE__ */ a("span", { children: e.actor }),
              e.note && /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: e.note }),
              e.expires_at && /* @__PURE__ */ s("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
                t("Expires"),
                " ",
                /* @__PURE__ */ a("time", { dateTime: e.expires_at, children: l(e.expires_at) })
              ] })
            ] });
          }
        }
      )
    ] })
  ] });
}
export {
  T as default
};
