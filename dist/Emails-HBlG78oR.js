import { i as b, t as a, b as t, y as v, c as y, j as i, a as c, F as k, S as x } from "./main-D98rNy4H.js";
function N({ sections: d, emails: l }) {
  const { CollapsibleCard: o, CollapsibleCardGroup: h, Switch: u, Button: n } = y, { Link: p, router: m } = b, g = [[a("To customers"), l.filter((s) => s.audience === "customer")], [a("To staff"), l.filter((s) => s.audience === "staff")]];
  return /* @__PURE__ */ t(v, { sections: d, current: "emails", title: a("Emails"), description: a("What the store sends, and to whom. Open an email to change its texts, recipients and attachments."), children: /* @__PURE__ */ t(h, { className: "cm:gap-6", children: g.map(([s, r]) => r.length > 0 && // Folds away, remembered per browser; folded, it says how many are sent.
  /* @__PURE__ */ t(
    o,
    {
      title: s,
      storageKey: `commerce:settings:emails:${s}`,
      contentClassName: "cm:p-0",
      summary: `${r.filter((e) => e.locked || e.enabled).length} of ${r.length} sent`,
      children: /* @__PURE__ */ t("ul", { className: "cm:divide-y cm:divide-border", children: r.map((e) => /* @__PURE__ */ i("li", { className: "cm:flex cm:items-center cm:justify-between cm:gap-3 cm:px-6 cm:py-3", children: [
        /* @__PURE__ */ i("div", { className: "cm:min-w-0", children: [
          /* @__PURE__ */ t(p, { href: c(e.edit_url), className: "cm:font-medium cm:hover:underline", children: e.label }),
          e.description && /* @__PURE__ */ t("p", { className: "cm:text-xs cm:text-muted-foreground", children: e.description })
        ] }),
        /* @__PURE__ */ i("div", { className: "cm:flex cm:items-center cm:gap-2", children: [
          e.preview_url && /* @__PURE__ */ i(k, { children: [
            /* @__PURE__ */ t(n, { size: "sm", variant: "ghost", asChild: !0, children: /* @__PURE__ */ t("a", { href: e.preview_url, target: "_blank", rel: "noreferrer", children: a("Preview") }) }),
            /* @__PURE__ */ t(n, { size: "sm", variant: "ghost", onClick: () => m.post(c(`commerce/settings/emails/${e.key}/test`), {}, { preserveScroll: !0 }), children: a("Send test") })
          ] }),
          e.locked ? /* @__PURE__ */ t(x, { children: a("Always sent") }) : /* @__PURE__ */ t(
            u,
            {
              checked: e.enabled,
              "aria-label": a("Send :email", { email: e.label }),
              onCheckedChange: (f) => m.put(c(`commerce/settings/emails/${e.key}/enabled`), { enabled: f }, { preserveScroll: !0 })
            }
          )
        ] })
      ] }, e.key)) })
    },
    s
  )) }) });
}
export {
  N as default
};
