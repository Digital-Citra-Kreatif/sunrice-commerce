const e = {
  table: { className: "sunrice-resource-table", role: "table" },
  group: { role: "rowgroup" },
  row: { role: "row" },
  head: (l = "plain") => ({ role: "columnheader", "data-col": l }),
  /** The row's name; it heads the stacked row. */
  title: { role: "cell", "data-col": "title" },
  /** A value with its column's heading beside it on a phone. */
  field: (l) => ({ role: "cell", "data-col": "field", "data-label": l }),
  cell: (l) => ({ role: "cell", "data-col": l })
};
export {
  e as s
};
