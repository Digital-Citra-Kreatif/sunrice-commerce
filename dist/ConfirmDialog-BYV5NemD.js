import { R as r, t as f, b as s, c as k, j as d } from "./main-YsXNeseV.js";
function E(t, e = {}) {
  if (typeof t != "string")
    return { ...e, ...t, title: t.title || e.title || "" };
  const n = t.trim(), o = /^([^?]+\?)\s+(\S[\s\S]*)$/.exec(n);
  return o ? { ...e, title: o[1], description: o[2] } : n.endsWith("?") || !e.title ? { ...e, title: n, description: e.description ?? null } : { ...e, title: e.title, description: n };
}
function A(t) {
  let e = null;
  return {
    ask(n) {
      const o = e;
      return e = null, o?.(!1), new Promise((u) => {
        e = u, t(n);
      });
    },
    settle(n) {
      const o = e;
      e = null, t(null), o?.(n);
    },
    get pending() {
      return e !== null;
    }
  };
}
function B() {
  const t = document.activeElement instanceof HTMLElement ? document.activeElement : null, n = t?.closest('[role="menu"]')?.getAttribute("aria-labelledby");
  return n ? document.getElementById(n) ?? t : t;
}
function j() {
  const { Button: t, Dialog: e, DialogContent: n, DialogDescription: o, DialogFooter: u, DialogHeader: g, DialogTitle: v } = k, [b, C] = r.useState(!1), [l, h] = r.useState(null), a = r.useRef(null), m = r.useRef(null), p = r.useRef(null), c = r.useMemo(() => A((i) => {
    C(i !== null), i && h(i);
  }), []);
  r.useEffect(() => () => c.settle(!1), [c]);
  const D = r.useCallback((i, R = {}) => (a.current = B(), c.ask(E(i, { title: f("Are you sure?"), ...R }))), [c]), y = l?.description ? void 0 : { "aria-describedby": void 0 }, O = /* @__PURE__ */ s(e, { open: b, onOpenChange: (i) => {
    i || c.settle(!1);
  }, children: /* @__PURE__ */ d(
    n,
    {
      role: "alertdialog",
      showCloseButton: !1,
      "data-commerce-confirm": "",
      ...y,
      onInteractOutside: (i) => i.preventDefault(),
      onOpenAutoFocus: (i) => {
        i.preventDefault(), (l?.destructive ? m : p).current?.focus();
      },
      onCloseAutoFocus: (i) => {
        i.preventDefault(), a.current?.isConnected && a.current.focus();
      },
      children: [
        /* @__PURE__ */ d(g, { className: "cm:gap-1.5", children: [
          /* @__PURE__ */ s(v, { className: "cm:leading-snug", children: l?.title }),
          l?.description && /* @__PURE__ */ s(o, { children: l.description })
        ] }),
        /* @__PURE__ */ d(u, { children: [
          /* @__PURE__ */ s(t, { ref: m, type: "button", variant: "outline", onClick: () => c.settle(!1), children: l?.cancelLabel || f("Cancel") }),
          /* @__PURE__ */ s(t, { ref: p, type: "button", variant: l?.destructive ? "destructive" : "default", onClick: () => c.settle(!0), children: l?.confirmLabel || f("Continue") })
        ] })
      ]
    }
  ) });
  return [D, O];
}
export {
  B as f,
  j as u
};
