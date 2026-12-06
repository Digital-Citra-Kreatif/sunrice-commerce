import { i as p, R as g, j as n, y as B, b as t, c as q, S as r, t as i, F as H } from "./main-rIBSsQkt.js";
function R({ sections: f, mode: a, groups: y, updateUrl: b }) {
  const { Card: v, CardContent: x, CardHeader: k, CardTitle: w, Switch: C, Button: d, Dialog: S, DialogContent: N, DialogDescription: j, DialogFooter: D, DialogHeader: F, DialogTitle: _ } = q, { errors: o } = p.usePage().props, [l, s] = g.useState(null), [T, m] = g.useState(null), h = (c, e) => {
    m(c.key), p.router.put(b.replace("__key__", c.key), { on: e }, { preserveScroll: !0, onFinish: () => m(null) });
  };
  return /* @__PURE__ */ n(
    B,
    {
      sections: f,
      current: "features",
      title: i("Features"),
      description: /* @__PURE__ */ n(H, { children: [
        i("Switch store modules on or off. Selling mode:"),
        " ",
        /* @__PURE__ */ t("strong", { children: a.label }),
        ". ",
        i("Switching off never deletes data.")
      ] }),
      children: [
        o.feature && /* @__PURE__ */ t("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: o.feature }),
        y.map((c) => /* @__PURE__ */ n(v, { children: [
          /* @__PURE__ */ t(k, { children: /* @__PURE__ */ t(w, { children: c.label }) }),
          /* @__PURE__ */ t(x, { className: "cm:grid cm:gap-0 cm:divide-y cm:divide-border", children: c.features.map((e) => /* @__PURE__ */ n("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-3 cm:first:pt-0 cm:last:pb-0", children: [
            /* @__PURE__ */ n("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ n("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ t("label", { htmlFor: `feature-${e.key}`, className: "cm:font-medium", children: e.label }),
                e.core && /* @__PURE__ */ t(r, { children: i("Always on") }),
                e.switched_on && !e.active && /* @__PURE__ */ t(r, { tone: "warning", children: i("Off — :reasons", { reasons: e.reasons.join("; ") }) }),
                e.essential && /* @__PURE__ */ t(r, { tone: "info", children: i("Needed by :mode", { mode: a.label }) })
              ] }),
              /* @__PURE__ */ t("p", { className: "cm:text-sm cm:text-muted-foreground", children: e.description }),
              e.requires.length > 0 && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: i("Needs: :features", { features: e.requires.join(", ") }) })
            ] }),
            /* @__PURE__ */ t(
              C,
              {
                id: `feature-${e.key}`,
                checked: e.switched_on,
                disabled: e.core || T === e.key,
                onCheckedChange: (u) => !u && e.dependents.length > 0 ? s(e) : h(e, u)
              }
            )
          ] }, e.key)) })
        ] }, c.key)),
        /* @__PURE__ */ t(S, { open: l !== null, onOpenChange: (c) => !c && s(null), children: /* @__PURE__ */ n(N, { children: [
          /* @__PURE__ */ n(F, { children: [
            /* @__PURE__ */ t(_, { children: i("Switch off :feature?", { feature: l?.label ?? "" }) }),
            /* @__PURE__ */ t(j, { children: i("These are switched off with it: :features. Their data is kept.", { features: l?.dependents.map((c) => c.label).join(", ") ?? "" }) })
          ] }),
          /* @__PURE__ */ n(D, { children: [
            /* @__PURE__ */ t(d, { variant: "outline", onClick: () => s(null), children: i("Cancel") }),
            /* @__PURE__ */ t(
              d,
              {
                variant: "destructive",
                onClick: () => {
                  l && h(l, !1), s(null);
                },
                children: i("Switch off")
              }
            )
          ] })
        ] }) })
      ]
    }
  );
}
export {
  R as default
};
