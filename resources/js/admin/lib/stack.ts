/**
 * What makes the panel's Table show as stacked rows under 1024px instead of
 * scrolling sideways: its class (styled by the panel) and the parts' names.
 * The roles are said because the changed layout drops them.
 */
export const stack = {
    table: { className: 'sunrice-resource-table', role: 'table' },
    group: { role: 'rowgroup' },
    row: { role: 'row' },
    head: (col: 'select' | 'sort' | 'plain' | 'actions' = 'plain') => ({ role: 'columnheader', 'data-col': col }),
    /** The row's name; it heads the stacked row. */
    title: { role: 'cell', 'data-col': 'title' },
    /** A value with its column's heading beside it on a phone. */
    field: (label: string) => ({ role: 'cell', 'data-col': 'field', 'data-label': label }),
    cell: (col: 'select' | 'actions' | 'trash-actions' | 'empty') => ({ role: 'cell', 'data-col': col }),
} as const;
