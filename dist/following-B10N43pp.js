import { R as t } from "./main-NH6LK2JO.js";
function l(i, c, o, s) {
  const r = t.useRef(/* @__PURE__ */ new Set()), n = t.useRef(!1), u = t.useRef(void 0);
  return t.useEffect(() => {
    if (!c)
      return u.current = setTimeout(() => {
        if (n.current) return;
        const e = s().catch(() => {
        }).finally(() => r.current.delete(e));
        r.current.add(e);
      }, o), () => clearTimeout(u.current);
  }, [i, c]), (e) => {
    if (clearTimeout(u.current), r.current.size === 0) return e();
    n.current = !0, Promise.all(r.current).then(() => {
      n.current = !1, e();
    });
  };
}
export {
  l as u
};
