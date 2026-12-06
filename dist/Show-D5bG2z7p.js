import { i as g, a as i, R as N, d as _, u as k, t, j as s, b as a, P as S, c as j, m as v, p as D } from "./main-CdOvQdCk.js";
import { D as P } from "./DataTable-BpyV5IMA.js";
const n = "commerce-loyalty-adjust", l = new Intl.NumberFormat("id-ID"), d = new Intl.DateTimeFormat(D(), { dateStyle: "medium", timeStyle: "short" });
function I({ title: m, description: o, balance: u, form: h, history: p }) {
  const { Button: f } = j, { Link: b } = g, r = i("commerce/loyalty"), [y, x] = N.useState(!1);
  return _(), k([{ label: t("Shop"), href: i("commerce") }, { label: t("Loyalty points"), href: r }, { label: m }]), /* @__PURE__ */ s("div", { className: "cm:flex cm:min-w-0 cm:flex-col cm:gap-6", children: [
    /* @__PURE__ */ a(S, { title: m, description: o, back: { href: r, label: t("Back to loyalty points") } }),
    /* @__PURE__ */ s("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "adjust-points-title", children: [
      /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3", children: [
        /* @__PURE__ */ a("h2", { className: "cm:text-lg cm:font-semibold", id: "adjust-points-title", children: t("Adjust points") }),
        /* @__PURE__ */ a(f, { type: "submit", form: n, disabled: y, children: t("Save adjustment") })
      ] }),
      /* @__PURE__ */ a(v, { form: h, id: n, onProcessing: x }, u)
    ] }),
    /* @__PURE__ */ s("section", { className: "cm:grid cm:gap-3", "aria-labelledby": "points-history-title", children: [
      /* @__PURE__ */ a("h2", { className: "cm:text-lg cm:font-semibold", id: "points-history-title", children: t("Points history") }),
      /* @__PURE__ */ a(
        P,
        {
          ...p,
          searchPlaceholder: t("Search reasons…"),
          renderCell: (e, c) => {
            if (c.key === "created_at")
              return e.created_at ? /* @__PURE__ */ a("time", { dateTime: e.created_at, children: d.format(new Date(e.created_at)) }) : "—";
            if (c.key === "points") return /* @__PURE__ */ s("span", { className: "cm:font-medium cm:tabular-nums", children: [
              e.points > 0 ? "+" : "",
              l.format(e.points)
            ] });
            if (c.key === "balance_after") return /* @__PURE__ */ a("span", { className: "cm:tabular-nums", children: l.format(e.balance_after) });
            if (c.key === "kind") return /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ a("span", { className: "cm:font-medium", children: e.kind }),
              e.order_url ? /* @__PURE__ */ a(b, { href: e.order_url, className: "cm:text-xs cm:underline cm:underline-offset-4", children: e.order_number }) : e.order_number && /* @__PURE__ */ a("span", { className: "cm:text-xs cm:text-muted-foreground", children: e.order_number })
            ] });
            if (c.key === "actor") return /* @__PURE__ */ s("div", { className: "cm:grid cm:min-w-44 cm:max-w-80 cm:gap-1 cm:wrap-anywhere cm:whitespace-normal", children: [
              /* @__PURE__ */ a("span", { children: e.actor }),
              e.note && /* @__PURE__ */ a("span", { className: "cm:text-muted-foreground", children: e.note }),
              e.expires_at && /* @__PURE__ */ s("span", { className: "cm:text-xs cm:text-muted-foreground", children: [
                t("Expires"),
                " ",
                /* @__PURE__ */ a("time", { dateTime: e.expires_at, children: d.format(new Date(e.expires_at)) })
              ] })
            ] });
          }
        }
      )
    ] })
  ] });
}
export {
  I as default
};
