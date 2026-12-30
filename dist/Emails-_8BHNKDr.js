import { i as x, t as a, c as t, J as b, d as v, j as l, b as r, F as k, S as w } from "./main-DvbFJ4f3.js";
function C({ sections: d, emails: i }) {
  const { CollapsibleCard: o, CollapsibleCardGroup: u, Switch: h, Button: m } = v, { Link: p, router: n } = x, f = [[a("To customers"), i.filter((s) => s.audience === "customer")], [a("To staff"), i.filter((s) => s.audience === "staff")]];
  return /* @__PURE__ */ t(b, { sections: d, current: "emails", title: a("Emails"), description: a("What the store sends, and to whom. Open an email to change its texts, recipients and attachments."), children: /* @__PURE__ */ t(u, { className: "cm:gap-6", children: f.map(([s, c]) => c.length > 0 && // Folds away, remembered per browser; folded, it says how many are sent.
  /* @__PURE__ */ t(
    o,
    {
      title: s,
      storageKey: `commerce:settings:emails:${s}`,
      contentClassName: "cm:p-0",
      summary: a(":count of :total sent", { count: c.filter((e) => e.locked || e.enabled).length, total: c.length }),
      children: /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: c.map((e) => /* @__PURE__ */ l("li", { className: "cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3 cm:gap-y-2 cm:px-6 cm:py-3 cm:sm:flex-nowrap", children: [
        /* @__PURE__ */ l("div", { className: "cm:w-full cm:min-w-0 cm:sm:w-auto", children: [
          /* @__PURE__ */ t(p, { href: r(e.edit_url), className: "cm:font-medium cm:hover:underline", children: e.label }),
          e.description && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.description })
        ] }),
        /* @__PURE__ */ l("div", { className: "cm:flex cm:w-full cm:shrink-0 cm:items-center cm:gap-2 cm:max-sm:-ml-3 cm:sm:w-auto", children: [
          e.preview_url && /* @__PURE__ */ l(k, { children: [
            /* @__PURE__ */ t(m, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t("a", { href: e.preview_url, target: "_blank", rel: "noreferrer", children: a("Preview") }) }),
            /* @__PURE__ */ t(m, { size: "sm", variant: "ghost", onClick: () => n.post(r(`commerce/settings/emails/${e.key}/test`), {}, { preserveScroll: !0 }), children: a("Send test") })
          ] }),
          e.locked ? /* @__PURE__ */ t(w, { children: a("Always sent") }) : /* @__PURE__ */ t(
            h,
            {
              checked: e.enabled,
              "aria-label": a("Send :email", { email: e.label }),
              onCheckedChange: (g) => n.put(r(`commerce/settings/emails/${e.key}/enabled`), { enabled: g }, { preserveScroll: !0 })
            }
          )
        ] })
      ] }, e.key)) })
    },
    s
  )) }) });
}
export {
  C as default
};
