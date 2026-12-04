"use client";

import { useEffect, useMemo, useState } from 'react';
import {
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type PaginationState,
} from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { MenuPage } from '@/lib/console/menu';
import { registerFor, siteSettings, type Filter, type Text, type Workspace } from '@/lib/console/workspace';

type RowData = { id: string; cells: string[]; status?: string; action?: { label: string; value: string } };

const PAGE_SIZES = [10, 25, 50, 100] as const;

export function ManagementPanel({ page, state, filter, result, t, common, save }: {
  page: MenuPage; state: Workspace; filter: Filter; result?: string;
  t: Text; common: Text; save: (data: FormData) => void | Promise<void>;
}) {
  const register = registerFor(page.key, state, filter, t);
  const site = siteSettings(state);
  const [pageSize, setPageSize] = useState<PaginationState['pageSize']>(10);
  const [pageIndex, setPageIndex] = useState(0);
  const [sorting, setSorting] = useState<SortingState>([]);

  const sortKey = `dashboard-react-next.table.sort.${page.key}`;
  useEffect(() => {
    try {
      const stored = localStorage.getItem(sortKey);
      if (stored) setSorting(JSON.parse(stored));
    } catch { /* localStorage unavailable or invalid; fall back to default. */ }
  }, [sortKey]);

  useEffect(() => {
    try {
      localStorage.setItem(sortKey, JSON.stringify(sorting));
    } catch { /* localStorage unavailable; preference not persisted. */ }
  }, [sortKey, sorting]);

  const columns = useMemo<ColumnDef<RowData>[]>(() => [
    ...register.columns.map((column, index) => ({
      accessorKey: `cell${index}`,
      header: t(column),
      enableSorting: true,
      meta: { column },
    })),
    ...(register.statuses ? [{
      id: 'action',
      header: common('action'),
      enableSorting: false,
    }] : []),
  ], [register.columns, register.statuses, t, common]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: register.rows as unknown as RowData[],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      sorting,
      pagination: { pageIndex, pageSize },
    },
    onSortingChange: setSorting,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function'
        ? updater({ pageIndex, pageSize })
        : updater;
      setPageIndex(next.pageIndex);
      setPageSize(next.pageSize);
    },
  });

  const sortedRows = table.getSortedRowModel().rows;
  const rowCount = register.rows.length;
  const pageStartIndex = pageIndex * pageSize;
  const pageRows = sortedRows.slice(pageStartIndex, pageStartIndex + pageSize);
  const pageStart = pageStartIndex + 1;
  const pageEnd = Math.min(pageStartIndex + pageRows.length, rowCount);
  const canPrevious = pageIndex > 0;
  const canNext = pageEnd < rowCount;

  return (
    <section className="console-page" aria-labelledby="console-title">
      <h1 id="console-title">{common(page.key)}</h1>
      <p className="console-description">{t('description')}</p>
      {result === 'saved' && <p role="status" className="console-feedback">{common('saved')}</p>}
      {result === 'invalid' && <p role="alert" className="console-feedback">{common('invalid')}</p>}
      {page.key === 'settings' ? (
        <form className="console-settings" action={save}>
          <label>{t('name')}<Input name="name" required maxLength={60} defaultValue={site.name} /></label>
          <label>{t('email')}<Input type="email" name="email" required maxLength={254} defaultValue={site.email} /></label>
          <Button type="submit">{t('save')}</Button>
        </form>
      ) : (
        <>
          {register.metrics && <dl className="console-counts">{register.metrics.map(metric => (
            <div key={metric.label}><dt>{t(metric.label)}</dt><dd>{metric.value}</dd></div>
          ))}</dl>}
          {register.statuses && (
            <form className="console-filters" action={page.path} method="get" key={`${page.key}-${filter.q}-${filter.status}`}>
              <label>{common('search')}<Input type="search" name="q" maxLength={80} defaultValue={filter.q} /></label>
              <label>{common('status')}
                <select name="status" defaultValue={filter.status}>
                  <option value="">{common('all')}</option>
                  {register.statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}
                </select>
              </label>
              <Button type="submit">{common('filter')}</Button>
              {(filter.q || filter.status) && <a href={page.path}>{common('reset')}</a>}
            </form>
          )}
          <div className="console-list">
            <table aria-labelledby="console-title" className="font-variant-numeric w-full border-collapse text-sm tabular-nums">
              <thead className="[&_tr]:border-b">
                <tr>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        const columnId = header.id;
                        const tableState = table.getState();
                        const isSorted = tableState.sorting.find((s) => s.id === columnId);
                        const dir = isSorted?.desc ? 'desc' : 'asc';
                        const ariaSort = header.column.getCanSort()
                          ? (isSorted ? (dir === 'desc' ? 'descending' : 'ascending') : 'none')
                          : undefined;
                        return (
                          <th
                            key={columnId}
                            scope="col"
                            onClick={header.column.getToggleSortingHandler()}
                            aria-sort={ariaSort}
                            className="h-10 cursor-pointer px-2 text-left align-middle font-medium select-none [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]"
                          >
                            <span>{header.isPlaceholder ? null : String(header.column.columnDef.header)}</span>
                            {header.column.getCanSort() && (
                              <span aria-hidden="true" className="ml-1 text-muted-foreground">
                                {isSorted ? (dir === 'desc' ? '▼' : '▲') : '↕'}
                              </span>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row: { original: RowData }, rowIndex: number) => {
                  const original = row.original;
                  return (
                    <tr key={original.id} className="border-b transition-colors hover:bg-muted/50">
                      <th scope="row">{original.cells[0]}</th>
                      {original.cells.slice(1).map((cell: string, i: number) => (
                        <td key={register.columns[i + 1]} data-label={t(register.columns[i + 1])}>
                          {register.columns[i + 1] === 'status' ? <span className="console-state">{cell}</span> : cell}
                        </td>
                      ))}
                      {register.statuses && <td className="console-row-action">
                        {original.action ? <form action={save}>
                          <input type="hidden" name="id" value={original.id} />
                          <input type="hidden" name="value" value={original.action.value} />
                          <input type="hidden" name="q" value={filter.q} />
                          <input type="hidden" name="status" value={filter.status} />
                          <Button type="submit" variant="outline">{t(original.action.label)}<span className="sr-only"> · {original.cells[0]}</span></Button>
                        </form> : <span aria-hidden="true">—</span>}
                      </td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!register.rows.length && <p className="console-empty">{common('empty')}</p>}
            {register.rows.length > 0 && (
              <div className="console-pagination mt-4 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <label htmlFor="page-size" className="muted-foreground">{common('rowsPerPage')}</label>
                  <select
                    id="page-size"
                    value={pageSize}
                    onChange={(event) => setPageSize(Number(event.target.value))}
                    className="min-h-44 min-w-[80px] rounded-md border border-input bg-card text-sm"
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!canPrevious}
                    onClick={() => table.setPageIndex(pageIndex - 1)}
                  >
                    {common('prev')}
                  </Button>
                  <span className="muted-foreground">
                    {pageStart} – {pageEnd} {common('of')} {rowCount}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!canNext}
                    onClick={() => table.setPageIndex(pageIndex + 1)}
                  >
                    {common('next')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
      <p className="console-note">{common('demoNote')}</p>
    </section>
  );
}
