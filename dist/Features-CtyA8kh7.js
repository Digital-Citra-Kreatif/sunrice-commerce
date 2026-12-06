import { i as u, R as g, j as c, x as B, b as i, c as q, S as r, t, F as H } from "./main-BQM1NgpQ.js";
function R({ sections: f, mode: d, groups: b, updateUrl: y }) {
  const { Card: v, CardContent: x, CardHeader: k, CardTitle: w, Switch: C, Button: a, Dialog: S, DialogContent: N, DialogDescription: j, DialogFooter: D, DialogHeader: F, DialogTitle: _ } = q, { errors: o } = u.usePage().props, [l, s] = g.useState(null), [T, m] = g.useState(null), h = (n, e) => {
    m(n.key), u.router.put(y.replace("__key__", n.key), { on: e }, { preserveScroll: !0, onFinish: () => m(null) });
  };
  return /* @__PURE__ */ c(
    B,
    {
      sections: f,
      current: "features",
      title: t("Features"),
      description: /* @__PURE__ */ c(H, { children: [
        t("Switch store modules on or off. Selling mode:"),
        " ",
        /* @__PURE__ */ i("strong", { children: d.label }),
        ". ",
        t("Switching off never deletes data.")
      ] }),
      children: [
        o.feature && /* @__PURE__ */ i("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: o.feature }),
        b.map((n) => /* @__PURE__ */ c(v, { children: [
          /* @__PURE__ */ i(k, { children: /* @__PURE__ */ i(w, { children: n.label }) }),
          /* @__PURE__ */ i(x, { className: "cm:grid cm:gap-0 cm:divide-y cm:divide-border", children: n.features.map((e) => /* @__PURE__ */ c("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-3 cm:first:pt-0 cm:last:pb-0", children: [
            /* @__PURE__ */ c("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ c("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ i("label", { htmlFor: `feature-${e.key}`, className: "cm:font-medium", children: e.label }),
                e.core && /* @__PURE__ */ i(r, { children: t("Always on") }),
                e.switched_on && !e.active && /* @__PURE__ */ i(r, { tone: "warning", children: t("Off — :reasons", { reasons: e.reasons.join("; ") }) }),
                e.essential && /* @__PURE__ */ i(r, { tone: "info", children: t("Needed by :mode", { mode: d.label }) })
              ] }),
              /* @__PURE__ */ i("p", { className: "cm:text-sm cm:text-muted-foreground", children: e.description }),
              e.requires.length > 0 && /* @__PURE__ */ c("p", { className: "cm:text-xs cm:text-muted-foreground", children: [
                "Needs: ",
                e.requires.join(", ")
              ] })
            ] }),
            /* @__PURE__ */ i(
              C,
              {
                id: `feature-${e.key}`,
                checked: e.switched_on,
                disabled: e.core || T === e.key,
                onCheckedChange: (p) => !p && e.dependents.length > 0 ? s(e) : h(e, p)
              }
            )
          ] }, e.key)) })
        ] }, n.key)),
        /* @__PURE__ */ i(S, { open: l !== null, onOpenChange: (n) => !n && s(null), children: /* @__PURE__ */ c(N, { children: [
          /* @__PURE__ */ c(F, { children: [
            /* @__PURE__ */ i(_, { children: t("Switch off :feature?", { feature: l?.label ?? "" }) }),
            /* @__PURE__ */ c(j, { children: [
              "These are switched off with it: ",
              l?.dependents.map((n) => n.label).join(", "),
              ". Their data is kept."
            ] })
          ] }),
          /* @__PURE__ */ c(D, { children: [
            /* @__PURE__ */ i(a, { variant: "outline", onClick: () => s(null), children: t("Cancel") }),
            /* @__PURE__ */ i(
              a,
              {
                variant: "destructive",
                onClick: () => {
                  l && h(l, !1), s(null);
                },
                children: t("Switch off")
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
