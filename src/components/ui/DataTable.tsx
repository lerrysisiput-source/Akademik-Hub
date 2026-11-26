import type { ReactNode } from "react";

export interface TableColumn<T> {
  key: string;
  header: string;
  isRowHeader?: boolean;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  caption: string;
  captionId: string;
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyState: ReactNode;
}

export function DataTable<T>({
  caption,
  captionId,
  columns,
  rows,
  rowKey,
  emptyState,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return <>{emptyState}</>;
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="ah-table-region rounded-2xl border border-border bg-canvas"
    >
      <table className="ah-table ah-table--responsive text-sm">
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-border bg-subtle text-left text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {columns.map((col) => (
              <th key={col.key} scope="col" className="px-4 py-3">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="transition-colors hover:bg-subtle/70"
            >
              {columns.map((col) =>
                col.isRowHeader ? (
                  <th
                    key={col.key}
                    scope="row"
                    className="px-4 py-3.5 text-left font-semibold text-ink"
                  >
                    {col.render(row)}
                  </th>
                ) : (
                  <td
                    key={col.key}
                    data-label={col.header}
                    className="px-4 py-3.5 text-ink-muted"
                  >
                    {col.render(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
