import { i as o, j as c, J as M, c as i, d as A, t, b as a, E as _, S as v } from "./main-BWrD2t8C.js";
function $({ sections: x, zones: d, types: N, couriers: y, couriersUrl: b, moveUrl: k }) {
  const { Card: h, CardContent: u, CardHeader: p, CardTitle: g, Button: s, Select: w, SelectContent: C, SelectItem: S, SelectTrigger: j, SelectValue: E } = A, { Link: n } = o, m = (e, l, r) => o.router.post(a(k), { kind: e, id: l, direction: r }, { preserveScroll: !0 });
  return /* @__PURE__ */ c(
    M,
    {
      sections: x,
      current: "shipping",
      title: t("Shipping"),
      description: t("Zones are checked in order and the first one matching the address gives its methods. Pickup methods are offered everywhere."),
      children: [
        /* @__PURE__ */ i("div", { className: "cm:flex cm:justify-end", children: /* @__PURE__ */ i(s, { asChild: !0, children: /* @__PURE__ */ i(n, { href: a("commerce/settings/shipping/zones/create"), children: t("Add zone") }) }) }),
        d.length === 0 && /* @__PURE__ */ i(_, { title: t("No shipping zones yet"), description: t("Without a zone, checkout offers no shipping. Add one for your country or provinces.") }),
        d.map((e, l) => /* @__PURE__ */ c(h, { children: [
          /* @__PURE__ */ c(p, { className: "cm:flex cm:flex-row cm:items-start cm:justify-between cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ c(g, { className: "cm:flex cm:items-center cm:gap-2", children: [
                e.name,
                e.everywhere_else && /* @__PURE__ */ i(v, { tone: "info", children: t("Everywhere else") })
              ] }),
              !e.everywhere_else && /* @__PURE__ */ i("p", { className: "cm:text-sm cm:text-muted-foreground", children: e.regions.length > 0 ? e.regions.join(", ") : t("No regions") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:shrink-0 cm:gap-1", children: [
              /* @__PURE__ */ i(s, { variant: "ghost", size: "sm", "aria-label": t("Move :name up", { name: e.name }), disabled: l === 0, onClick: () => m("zone", e.id, "up"), children: "↑" }),
              /* @__PURE__ */ i(s, { variant: "ghost", size: "sm", "aria-label": t("Move :name down", { name: e.name }), disabled: l === d.length - 1, onClick: () => m("zone", e.id, "down"), children: "↓" }),
              /* @__PURE__ */ i(s, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ i(n, { href: a(e.edit_url), "aria-label": t("Edit :name", { name: e.name }), children: t("Edit") }) })
            ] })
          ] }),
          /* @__PURE__ */ c(u, { className: "cm:grid cm:gap-3", children: [
            e.overlap && /* @__PURE__ */ c("p", { className: "cm:rounded-md cm:bg-muted cm:px-3 cm:py-2 cm:text-sm", children: [
              e.overlap.all ? t("All addresses in this zone match :zones first.", { zones: e.overlap.zones.join(", ") }) : t("Some addresses in this zone match :zones first.", { zones: e.overlap.zones.join(", ") }),
              " ",
              e.overlap.zones.length === 1 ? t("Move this zone above that zone if its delivery methods should take priority.") : t("Move this zone above those zones if its delivery methods should take priority.")
            ] }),
            e.methods.length === 0 && /* @__PURE__ */ i("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No methods in this zone.") }),
            e.methods.length > 0 && /* @__PURE__ */ i("ul", { className: "cm:divide-y cm:divide-border cm:rounded-md cm:border", children: e.methods.map((r, f) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:px-3 cm:py-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
                /* @__PURE__ */ i(n, { href: a(r.edit_url), className: "cm:font-medium cm:hover:underline", children: r.title }),
                /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  r.type,
                  r.etd ? ` · ${r.etd}` : ""
                ] })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-1", children: [
                !r.active && /* @__PURE__ */ i(v, { children: t("Inactive") }),
                /* @__PURE__ */ i(s, { variant: "ghost", size: "sm", "aria-label": t("Move :name up", { name: r.title }), disabled: f === 0, onClick: () => m("method", r.id, "up"), children: "↑" }),
                /* @__PURE__ */ i(s, { variant: "ghost", size: "sm", "aria-label": t("Move :name down", { name: r.title }), disabled: f === e.methods.length - 1, onClick: () => m("method", r.id, "down"), children: "↓" })
              ] })
            ] }, r.id)) }),
            /* @__PURE__ */ i("div", { children: /* @__PURE__ */ c(w, { value: "", onValueChange: (r) => o.router.visit(a(`commerce/settings/shipping/zones/${e.id}/methods/create?type=${r}`)), children: [
              /* @__PURE__ */ i(j, { className: "cm:w-48", "aria-label": t("Add a method to :zone", { zone: e.name }), children: /* @__PURE__ */ i(E, { placeholder: t("Add method…") }) }),
              /* @__PURE__ */ i(C, { children: N.map((r) => /* @__PURE__ */ i(S, { value: r.key, children: r.label }, r.key)) })
            ] }) })
          ] })
        ] }, e.id)),
        /* @__PURE__ */ c(h, { children: [
          /* @__PURE__ */ c(p, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
            /* @__PURE__ */ i(g, { children: t("Courier presets") }),
            /* @__PURE__ */ i(s, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ i(n, { href: a(b), children: t("Edit couriers") }) })
          ] }),
          /* @__PURE__ */ c(u, { children: [
            /* @__PURE__ */ i("p", { className: "cm:mb-3 cm:text-sm cm:text-muted-foreground", children: t("Offered when adding a shipment; the tracking link is filled in from the tracking number.") }),
            /* @__PURE__ */ i("ul", { className: "cm:grid cm:gap-1 cm:text-sm cm:sm:grid-cols-2", children: y.map((e) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ i("span", { className: e.active ? "cm:font-medium" : "cm:font-medium cm:text-muted-foreground cm:line-through", children: e.name }),
              !e.active && /* @__PURE__ */ i("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("(off)") }),
              !e.tracking_url && /* @__PURE__ */ i("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("(no tracking link)") })
            ] }, e.key)) })
          ] })
        ] })
      ]
    }
  );
}
export {
  $ as default
};
