import { c as a, J as l } from "./main-DycA_Gbr.js";
const n = 20;
function e({ text: m, name: c = !1, children: i }) {
  return /* @__PURE__ */ a("div", { className: m && m.length > n ? l("cm:lg:grid cm:lg:grid-cols-[minmax(0,max-content)]", c ? "cm:lg:min-w-28" : "cm:lg:min-w-20") : void 0, children: /* @__PURE__ */ a("div", { className: l("cm:truncate cm:max-lg:whitespace-normal cm:max-lg:[overflow-wrap:anywhere]", c ? "cm:lg:max-w-80" : "cm:lg:max-w-56"), title: m ?? void 0, children: i }) });
}
export {
  e as C
};
