import { e as c, R as g, b as t, z as u, o as y, c as l, t as i } from "./main-BvQXxWqS.js";
function d({ section: e, sections: r, form: a, parent: o }) {
  const s = c.settingsSections()[e.key], [n, m] = g.useState(!1);
  return /* @__PURE__ */ t(
    u,
    {
      sections: r,
      current: e.key,
      title: i("Settings: :section", { section: e.label }),
      parent: o,
      primary: s ? void 0 : /* @__PURE__ */ t(l.Button, { type: "submit", form: "commerce-settings-form", disabled: n, children: i("Save") }),
      children: s ? /* @__PURE__ */ t(s, { section: e, form: a }, e.key) : /* @__PURE__ */ t(y, { form: a, id: "commerce-settings-form", onProcessing: m, storageKey: `commerce:settings:${e.key}` }, e.key)
    }
  );
}
export {
  d as default
};
