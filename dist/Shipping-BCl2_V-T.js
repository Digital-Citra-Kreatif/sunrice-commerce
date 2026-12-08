import { i as o, j as c, B as A, b as e, c as E, t, a, E as _, S as v } from "./main-BywRDBbt.js";
function B({ sections: x, zones: m, types: N, couriers: y, couriersUrl: b, moveUrl: k }) {
  const { Card: h, CardContent: u, CardHeader: p, CardTitle: g, Button: s, Select: w, SelectContent: C, SelectItem: S, SelectTrigger: j, SelectValue: M } = E, { Link: n } = o, d = (i, l, r) => o.router.post(a(k), { kind: i, id: l, direction: r }, { preserveScroll: !0 });
  return /* @__PURE__ */ c(
    A,
    {
      sections: x,
      current: "shipping",
      title: t("Shipping"),
      description: t("Zones are checked in order and the first one matching the address gives its methods. Pickup methods are offered everywhere."),
      children: [
        /* @__PURE__ */ e("div", { className: "cm:flex cm:justify-end", children: /* @__PURE__ */ e(s, { asChild: !0, children: /* @__PURE__ */ e(n, { href: a("commerce/settings/shipping/zones/create"), children: t("Add zone") }) }) }),
        m.length === 0 && /* @__PURE__ */ e(_, { title: t("No shipping zones yet"), description: t("Without a zone, checkout offers no shipping. Add one for your country or provinces.") }),
        m.map((i, l) => /* @__PURE__ */ c(h, { children: [
          /* @__PURE__ */ c(p, { className: "cm:flex cm:flex-row cm:items-start cm:justify-between cm:gap-4", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ c(g, { className: "cm:flex cm:items-center cm:gap-2", children: [
                i.name,
                i.everywhere_else && /* @__PURE__ */ e(v, { tone: "info", children: t("Everywhere else") })
              ] }),
              !i.everywhere_else && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: i.regions.length > 0 ? i.regions.join(", ") : t("No regions") })
            ] }),
            /* @__PURE__ */ c("div", { className: "cm:flex cm:shrink-0 cm:gap-1", children: [
              /* @__PURE__ */ e(s, { variant: "ghost", size: "sm", "aria-label": t("Move up"), disabled: l === 0, onClick: () => d("zone", i.id, "up"), children: "↑" }),
              /* @__PURE__ */ e(s, { variant: "ghost", size: "sm", "aria-label": t("Move down"), disabled: l === m.length - 1, onClick: () => d("zone", i.id, "down"), children: "↓" }),
              /* @__PURE__ */ e(s, { variant: "outline", size: "sm", asChild: !0, children: /* @__PURE__ */ e(n, { href: a(i.edit_url), children: t("Edit") }) })
            ] })
          ] }),
          /* @__PURE__ */ c(u, { className: "cm:grid cm:gap-3", children: [
            i.overlap && /* @__PURE__ */ c("p", { className: "cm:rounded-md cm:bg-muted cm:px-3 cm:py-2 cm:text-sm", children: [
              /* @__PURE__ */ e("strong", { children: i.overlap.all ? t("All addresses") : t("Some addresses") }),
              " ",
              t("in this zone match :zones first.", { zones: i.overlap.zones.join(", ") }),
              i.overlap.zones.length === 1 ? t("Move this zone above that zone if its delivery methods should take priority.") : t("Move this zone above those zones if its delivery methods should take priority.")
            ] }),
            i.methods.length === 0 && /* @__PURE__ */ e("p", { className: "cm:text-sm cm:text-muted-foreground", children: t("No methods in this zone.") }),
            i.methods.length > 0 && /* @__PURE__ */ e("ul", { className: "cm:divide-y cm:divide-border cm:rounded-md cm:border", children: i.methods.map((r, f) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:px-3 cm:py-2", children: [
              /* @__PURE__ */ c("div", { className: "cm:min-w-0", children: [
                /* @__PURE__ */ e(n, { href: a(r.edit_url), className: "cm:font-medium cm:hover:underline", children: r.title }),
                /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                  r.type,
                  r.etd ? ` · ${r.etd}` : ""
                ] })
              ] }),
              /* @__PURE__ */ c("div", { className: "cm:flex cm:items-center cm:gap-1", children: [
                !r.active && /* @__PURE__ */ e(v, { children: t("Inactive") }),
                /* @__PURE__ */ e(s, { variant: "ghost", size: "sm", "aria-label": t("Move up"), disabled: f === 0, onClick: () => d("method", r.id, "up"), children: "↑" }),
                /* @__PURE__ */ e(s, { variant: "ghost", size: "sm", "aria-label": t("Move down"), disabled: f === i.methods.length - 1, onClick: () => d("method", r.id, "down"), children: "↓" })
              ] })
            ] }, r.id)) }),
            /* @__PURE__ */ e("div", { children: /* @__PURE__ */ c(w, { value: "", onValueChange: (r) => o.router.visit(a(`commerce/settings/shipping/zones/${i.id}/methods/create?type=${r}`)), children: [
              /* @__PURE__ */ e(j, { className: "cm:w-48", "aria-label": t("Add a method to :zone", { zone: i.name }), children: /* @__PURE__ */ e(M, { placeholder: t("Add method…") }) }),
              /* @__PURE__ */ e(C, { children: N.map((r) => /* @__PURE__ */ e(S, { value: r.key, children: r.label }, r.key)) })
            ] }) })
          ] })
        ] }, i.id)),
        /* @__PURE__ */ c(h, { children: [
          /* @__PURE__ */ c(p, { className: "cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3", children: [
            /* @__PURE__ */ e(g, { children: t("Courier presets") }),
            /* @__PURE__ */ e(s, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ e(n, { href: a(b), children: t("Edit couriers") }) })
          ] }),
          /* @__PURE__ */ c(u, { children: [
            /* @__PURE__ */ e("p", { className: "cm:mb-3 cm:text-sm cm:text-muted-foreground", children: t("Offered when adding a shipment; the tracking link is filled in from the tracking number.") }),
            /* @__PURE__ */ e("ul", { className: "cm:grid cm:gap-1 cm:text-sm cm:sm:grid-cols-2", children: y.map((i) => /* @__PURE__ */ c("li", { className: "cm:flex cm:items-center cm:gap-2", children: [
              /* @__PURE__ */ e("span", { className: i.active ? "cm:font-medium" : "cm:font-medium cm:text-muted-foreground cm:line-through", children: i.name }),
              !i.active && /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("(off)") }),
              !i.tracking_url && /* @__PURE__ */ e("span", { className: "cm:text-xs cm:text-muted-foreground", children: t("(no tracking link)") })
            ] }, i.key)) })
          ] })
        ] })
      ]
    }
  );
}
export {
  B as default
};
