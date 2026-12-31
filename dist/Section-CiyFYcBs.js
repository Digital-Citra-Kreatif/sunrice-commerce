import { n as c, R as g, c as t, L as u, z as y, d, t as i } from "./main-DycA_Gbr.js";
function S({ section: e, sections: r, form: a, parent: n }) {
  const s = c.settingsSections()[e.key], [o, m] = g.useState(!1);
  return /* @__PURE__ */ t(
    u,
    {
      sections: r,
      current: e.key,
      title: i("Settings: :section", { section: e.label }),
      parent: n,
      primary: s ? void 0 : /* @__PURE__ */ t(d.Button, { type: "submit", form: "commerce-settings-form", disabled: o, children: i("Save") }),
      children: s ? /* @__PURE__ */ t(s, { section: e, form: a }, e.key) : /* @__PURE__ */ t(y, { form: a, id: "commerce-settings-form", onProcessing: m, storageKey: `commerce:settings:${e.key}` }, e.key)
    }
  );
}
export {
  S as default
};
