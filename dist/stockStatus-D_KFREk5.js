import { t as o } from "./main-B3DbN54_.js";
function c(t) {
  return { in_stock: o("In stock"), out_of_stock: o("Out of stock"), backorder: o("On backorder") }[t] ?? t.replace(/_/g, " ");
}
export {
  c as s
};
