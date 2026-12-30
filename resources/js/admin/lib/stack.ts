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

/** Around a cell's content: one line in a table, all of it in a stacked row. The row's name gets more room than the rest. */
export const CELL = 'cm:max-w-56 cm:truncate cm:max-lg:max-w-none cm:max-lg:whitespace-normal cm:max-lg:[overflow-wrap:anywhere]';
export const NAME = 'cm:max-w-80 cm:truncate cm:max-lg:max-w-none cm:max-lg:whitespace-normal cm:max-lg:[overflow-wrap:anywhere]';
