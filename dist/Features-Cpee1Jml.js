import { i as p, R as g, j as s, J as B, c as i, d as q, S as r, t as c } from "./main-CwOdAg3C.js";
function O({ sections: f, mode: d, groups: y, updateUrl: b }) {
  const { Card: v, CardContent: x, CardHeader: k, CardTitle: w, Switch: C, Button: a, Dialog: S, DialogContent: N, DialogDescription: j, DialogFooter: D, DialogHeader: _, DialogTitle: F } = q, { errors: o } = p.usePage().props, [n, l] = g.useState(null), [T, m] = g.useState(null), h = (t, e) => {
    m(t.key), p.router.put(b.replace("__key__", t.key), { on: e }, { preserveScroll: !0, onFinish: () => m(null) });
  };
  return /* @__PURE__ */ s(
    B,
    {
      sections: f,
      current: "features",
      title: c("Features"),
      description: c("Switch store modules on or off. Switching off never deletes data. This store's selling mode is :mode.", { mode: d.label }),
      children: [
        o.feature && /* @__PURE__ */ i("div", { role: "alert", className: "cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive", children: o.feature }),
        y.map((t) => /* @__PURE__ */ s(v, { children: [
          /* @__PURE__ */ i(k, { children: /* @__PURE__ */ i(w, { children: t.label }) }),
          /* @__PURE__ */ i(x, { className: "cm:grid cm:gap-0 cm:divide-y cm:divide-border", children: t.features.map((e) => /* @__PURE__ */ s("div", { className: "cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-3 cm:first:pt-0 cm:last:pb-0", children: [
            /* @__PURE__ */ s("div", { className: "cm:grid cm:gap-1", children: [
              /* @__PURE__ */ s("div", { className: "cm:flex cm:flex-wrap cm:items-center cm:gap-2", children: [
                /* @__PURE__ */ i("label", { htmlFor: `feature-${e.key}`, className: "cm:font-medium", children: e.label }),
                e.core && /* @__PURE__ */ i(r, { children: c("Always on") }),
                e.switched_on && !e.active && /* @__PURE__ */ i(r, { tone: "warning", children: c("Off — :reasons", { reasons: e.reasons.join("; ") }) }),
                e.essential && /* @__PURE__ */ i(r, { tone: "info", children: c("Needed by :mode", { mode: d.label }) })
              ] }),
              /* @__PURE__ */ i("p", { className: "cm:text-sm cm:text-muted-foreground", children: e.description }),
              e.requires.length > 0 && /* @__PURE__ */ i("p", { className: "cm:text-xs cm:text-muted-foreground", children: c("Needs: :features", { features: e.requires.join(", ") }) })
            ] }),
            /* @__PURE__ */ i(
              C,
              {
                id: `feature-${e.key}`,
                checked: e.switched_on,
                disabled: e.core || T === e.key,
                onCheckedChange: (u) => !u && e.dependents.length > 0 ? l(e) : h(e, u)
              }
            )
          ] }, e.key)) })
        ] }, t.key)),
        /* @__PURE__ */ i(S, { open: n !== null, onOpenChange: (t) => !t && l(null), children: /* @__PURE__ */ s(N, { children: [
          /* @__PURE__ */ s(_, { children: [
            /* @__PURE__ */ i(F, { children: c("Switch off :feature?", { feature: n?.label ?? "" }) }),
            /* @__PURE__ */ i(j, { children: c("These are switched off with it: :features. Their data is kept.", { features: n?.dependents.map((t) => t.label).join(", ") ?? "" }) })
          ] }),
          /* @__PURE__ */ s(D, { children: [
            /* @__PURE__ */ i(a, { variant: "outline", onClick: () => l(null), children: c("Cancel") }),
            /* @__PURE__ */ i(
              a,
              {
                variant: "destructive",
                onClick: () => {
                  n && h(n, !1), l(null);
                },
                children: c("Switch off")
              }
            )
          ] })
        ] }) })
      ]
    }
  );
}
export {
  O as default
};
