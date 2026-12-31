import { n as o, R as c, c as s, L as g, z as u, j as y, d, h as l, t as S } from "./main-D53EuzU1.js";
function k({ section: e, sections: i, form: a, parent: n }) {
  const t = o.settingsSections()[e.key], [r, m] = c.useState(!1);
  return /* @__PURE__ */ s(
    g,
    {
      sections: i,
      current: e.key,
      title: e.label,
      parent: n,
      primary: t ? void 0 : /* @__PURE__ */ y(d.Button, { type: "submit", form: "commerce-settings-form", disabled: r, children: [
        r && /* @__PURE__ */ s(l, {}),
        S("Save")
      ] }),
      children: t ? /* @__PURE__ */ s(t, { section: e, form: a }, e.key) : /* @__PURE__ */ s(u, { form: a, id: "commerce-settings-form", onProcessing: m, storageKey: `commerce:settings:${e.key}` }, e.key)
    }
  );
}
export {
  k as default
};
