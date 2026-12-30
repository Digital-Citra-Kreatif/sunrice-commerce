const e = {
  table: { className: "sunrice-resource-table", role: "table" },
  group: { role: "rowgroup" },
  row: { role: "row" },
  head: (a = "plain") => ({ role: "columnheader", "data-col": a }),
  /** The row's name; it heads the stacked row. */
  title: { role: "cell", "data-col": "title" },
  /** A value with its column's heading beside it on a phone. */
  field: (a) => ({ role: "cell", "data-col": "field", "data-label": a }),
  cell: (a) => ({ role: "cell", "data-col": a })
}, l = "cm:max-w-56 cm:truncate cm:max-lg:max-w-none cm:max-lg:whitespace-normal cm:max-lg:[overflow-wrap:anywhere]", c = "cm:max-w-80 cm:truncate cm:max-lg:max-w-none cm:max-lg:whitespace-normal cm:max-lg:[overflow-wrap:anywhere]";
export {
  l as C,
  c as N,
  e as s
};
