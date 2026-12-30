import { u as o, a4 as i, c as m, t } from "./main-BaqK6El0.js";
function a({ className: r = "" }) {
  o();
  const e = i();
  return e ? /* @__PURE__ */ m("p", { className: `cm:text-sm cm:text-muted-foreground ${r}`, "data-store-time": !0, children: e.city ? t("Times are in :city time (:zone).", { city: e.city, zone: e.label }) : t("Times are in :zone.", { zone: e.label }) }) : null;
}
export {
  a as S
};
