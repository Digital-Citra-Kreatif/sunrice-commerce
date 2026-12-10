import { h as c, R as g, b as t, B as u, r as y, c as l, t as i } from "./main-Bsqb591A.js";
function d({ section: e, sections: r, form: a, parent: n }) {
  const s = c.settingsSections()[e.key], [o, m] = g.useState(!1);
  return /* @__PURE__ */ t(
    u,
    {
      sections: r,
      current: e.key,
      title: i("Settings: :section", { section: e.label }),
      parent: n,
      primary: s ? void 0 : /* @__PURE__ */ t(l.Button, { type: "submit", form: "commerce-settings-form", disabled: o, children: i("Save") }),
      children: s ? /* @__PURE__ */ t(s, { section: e, form: a }, e.key) : /* @__PURE__ */ t(y, { form: a, id: "commerce-settings-form", onProcessing: m, storageKey: `commerce:settings:${e.key}` }, e.key)
    }
  );
}
export {
  d as default
};
