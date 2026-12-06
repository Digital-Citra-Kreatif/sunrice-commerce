import { e as n, R as c, b as t, x as g, o as u, c as y, t as l } from "./main-r_7-q7lW.js";
function S({ section: e, sections: r, form: a, parent: i }) {
  const s = n.settingsSections()[e.key], [o, m] = c.useState(!1);
  return /* @__PURE__ */ t(
    g,
    {
      sections: r,
      current: e.key,
      title: `${e.label} settings`,
      parent: i,
      primary: s ? void 0 : /* @__PURE__ */ t(y.Button, { type: "submit", form: "commerce-settings-form", disabled: o, children: l("Save") }),
      children: s ? /* @__PURE__ */ t(s, { section: e, form: a }, e.key) : /* @__PURE__ */ t(u, { form: a, id: "commerce-settings-form", onProcessing: m, storageKey: `commerce:settings:${e.key}` }, e.key)
    }
  );
}
export {
  S as default
};
