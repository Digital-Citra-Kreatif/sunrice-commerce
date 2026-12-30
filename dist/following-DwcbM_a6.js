import { R as t } from "./main-DO-x7dVz.js";
function f(c, u, o, i) {
  const e = t.useRef(null), r = t.useRef(void 0);
  return t.useEffect(() => {
    if (!u)
      return r.current = setTimeout(() => {
        e.current = i().finally(() => {
          e.current = null;
        });
      }, o), () => clearTimeout(r.current);
  }, [c, u]), (n) => {
    clearTimeout(r.current), e.current ? e.current.then(n) : n();
  };
}
export {
  f as u
};
