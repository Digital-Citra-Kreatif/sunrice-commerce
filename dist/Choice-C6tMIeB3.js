import { j as m, d, c as l } from "./main-BvhVSF-m.js";
function C({ id: c, value: t, onChange: a, options: n }) {
  const { Select: r, SelectTrigger: s, SelectValue: i, SelectContent: o, SelectItem: u } = d;
  return /* @__PURE__ */ m(r, { value: `:${t}`, onValueChange: (e) => a(e.slice(1)), children: [
    /* @__PURE__ */ l(s, { id: c, className: "cm:w-full", children: /* @__PURE__ */ l(i, {}) }),
    /* @__PURE__ */ l(o, { children: n.map(([e, h]) => /* @__PURE__ */ l(u, { value: `:${e}`, children: h }, e)) })
  ] });
}
export {
  C
};
