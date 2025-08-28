import React from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  useReactTable,
} from '@tanstack/react-table';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// ────────────────────────────────────────────────────────────────
// Helpers for pinned columns
// ────────────────────────────────────────────────────────────────
function getPinnedStyle(column) {
  // column.getIsPinned() returns 'left' | 'right' | false
  if (column.getIsPinned() === 'left') {
    return {
      position: 'sticky',
      left: `${column.getStart?.('left') ?? 0}px`,
      zIndex: 30,
      background: 'white',
    };
  }
  if (column.getIsPinned() === 'right') {
    return {
      position: 'sticky',
      right: `${column.getAfter?.('right') ?? 0}px`,
      zIndex: 30,
      background: 'white',
    };
  }
  return {};
}

// ────────────────────────────────────────────────────────────────
// Sortable Header
// ────────────────────────────────────────────────────────────────
function SortableHeader({ header }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: header.column.id, data: { type: 'column' } });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const isResizing = header.column.getIsResizing();

  return (
    <th
      ref={setNodeRef}
      style={{ ...style, width: header.getSize(), ...getPinnedStyle(header.column) }}
      className={`relative border px-2 py-2 text-left text-sm font-medium select-none bg-gray-50 ${
        isDragging ? 'opacity-70' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          className="cursor-grab px-1 leading-none"
          aria-label="Drag column"
          {...(!isResizing ? { ...attributes, ...listeners } : {})}
        >
          ⠿
        </button>
        <span className="truncate">
          {header.isPlaceholder
            ? null
            : flexRender(header.column.columnDef.header, header.getContext())}
        </span>
        {header.column.getCanSort() && (
          <button onClick={header.column.getToggleSortingHandler()} className="ml-1 text-xs">
            {header.column.getIsSorted() === 'asc'
              ? '⬆️'
              : header.column.getIsSorted() === 'desc'
              ? '⬇️'
              : '↕️'}
          </button>
        )}
      </div>

      {header.column.getCanResize() && (
        <div
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          className={`absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none hover:bg-gray-300 ${
            header.column.getIsResizing() ? 'bg-gray-500' : ''
          }`}
        />
      )}
    </th>
  );
}

// ────────────────────────────────────────────────────────────────
// Sortable Row
// ────────────────────────────────────────────────
function SortableRow({ row }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: row.id, data: { type: 'row' } });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`odd:bg-white even:bg-gray-50 ${isDragging ? 'opacity-60' : ''}`}
      {...attributes}
      {...listeners}
    >
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          style={{ width: cell.column.getSize(), ...getPinnedStyle(cell.column) }}
          className="border px-4 py-2 text-sm align-middle"
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      ))}
    </tr>
  );
}

// ────────────────────────────────────────────────────────────────
// Advanced filter fn (registered as "advanced")
// filterValue is expected to be { operator, filterValue }
// It handles arrays (for 'in') and numbers when possible.
// ────────────────────────────────────────────────────────────────
const advancedFilterFn = (row, columnId, filterValue) => {
  if (!filterValue) return true;
  const operator = filterValue.operator ?? 'like';
  const raw = filterValue.filterValue;

  const cellValue = row.getValue(columnId);
  // handle nulls/undefined
  if (cellValue == null) {
    if (operator === '!=' && (raw !== null && raw !== '')) return true;
    return false;
  }

  // If user provided an array (select multiple), use it
  if (Array.isArray(raw)) {
    const arr = raw.map((v) => String(v).toLowerCase());
    const cv = String(cellValue).toLowerCase();
    if (operator === 'in') return arr.includes(cv);
    if (operator === 'not in') return !arr.includes(cv);
  }

  const aRaw = String(cellValue).toLowerCase();
  const bRaw = raw == null ? '' : String(raw).toLowerCase();

  // detect numeric comparison when both are numeric
  const numA = parseFloat(String(cellValue));
  const numB = parseFloat(String(raw));
  const bothNumeric = !Number.isNaN(numA) && !Number.isNaN(numB);

  switch (operator) {
    case '=':
      return bothNumeric ? numA === numB : aRaw === bRaw;
    case '!=':
      return bothNumeric ? numA !== numB : aRaw !== bRaw;
    case '>':
      return bothNumeric ? numA > numB : aRaw > bRaw;
    case '<':
      return bothNumeric ? numA < numB : aRaw < bRaw;
    case '>=':
      return bothNumeric ? numA >= numB : aRaw >= bRaw;
    case '<=':
      return bothNumeric ? numA <= numB : aRaw <= bRaw;
    case 'like':
      return aRaw.includes(bRaw);
    case 'in': {
      const arr = String(raw).split(',').map((s) => s.trim().toLowerCase());
      return arr.includes(aRaw);
    }
    case 'not in': {
      const arr = String(raw).split(',').map((s) => s.trim().toLowerCase());
      return !arr.includes(aRaw);
    }
    default:
      return aRaw.includes(bRaw);
  }
};

// ────────────────────────────────────────────────────────────────
// Utility to build terse page numbers with ellipses
// ────────────────────────────────────────────────────────────────
const getPageNumbers = (currentPage, totalPages, maxPages) => {
  const pages = [];
  if (totalPages <= maxPages) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  }

  const half = Math.floor(maxPages / 2);
  let start = Math.max(1, currentPage - half);
  let end = Math.min(totalPages, currentPage + half);

  if (end - start + 1 < maxPages) {
    if (start === 1) {
      end = Math.min(totalPages, start + maxPages - 1);
    } else if (end === totalPages) {
      start = Math.max(1, end - maxPages + 1);
    }
  }

  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push('...');
  }

  for (let i = start; i <= end; i++) pages.push(i);

  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);
  }

  return pages;
};

// ────────────────────────────────────────────────────────────────
// Pagination component
// ────────────────────────────────────────────────────────────────
const Pagination = ({ table, maxPageNumbersToShow = 10 }) => {
  const currentPage = table.getState().pagination.pageIndex + 1;
  const totalPages = table.getPageCount();
  const pages = getPageNumbers(currentPage, totalPages, maxPageNumbersToShow);

  return (
    <div className="flex justify-between items-center p-2 text-sm flex-wrap gap-4">
      <div className="flex items-center gap-4 flex-wrap">
        <span>
          {table.getRowModel().rows.length} Rows | Page {currentPage} of {totalPages}
        </span>
        <label className="flex items-center gap-1">
          <span>Rows per page:</span>
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="border rounded px-1 py-0.5 text-sm"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          className="px-2 py-1 border rounded"
        >
          Prev
        </button>

        {pages.map((p, idx) =>
          p === '...' ? (
            <span key={`dots-${idx}`} className="px-2 py-1">
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => table.setPageIndex(p - 1)}
              className={`px-2 py-1 border rounded ${
                currentPage === p ? 'bg-gray-200 font-semibold' : ''
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          className="px-2 py-1 border rounded"
        >
          Next
        </button>

        <div className="flex items-center gap-1">
          <span>Go to page:</span>
          <input
            type="number"
            min={1}
            max={totalPages}
            defaultValue={currentPage}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0;
              table.setPageIndex(page);
            }}
            className="w-16 border rounded px-1 py-0.5 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────────────────────
// Full-featured Dynamic Table (with advanced filters + pin UI)
// ────────────────────────────────────────────────────────────────
export default function DynamicTable({
  data,
  columns,
  onRowOrderChange,
  isLoading,
  enableColumnPinning = false,
  pinnedColumns = {}, // e.g. { left: ['id'], right: ['actions'] }
  enableColumnPinningUI = true, // show "Columns" dropdown to pin/unpin
  enableAdvancedFilterUI = true, // show "Filters" toggle
}) {
  const [rows, setRows] = React.useState(() => [...data]);
  React.useEffect(() => setRows([...data]), [data]);

  const [columnOrder, setColumnOrder] = React.useState(
    columns.map((c) => c.accessorKey ?? c.id)
  );
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [columnPinning, setColumnPinning] = React.useState(enableColumnPinning ? pinnedColumns : {});
  const [rowSelection, setRowSelection] = React.useState({});
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [columnSizing, setColumnSizing] = React.useState({});
  const [columnSizingInfo, setColumnSizingInfo] = React.useState({});
  const [columnFilters, setColumnFilters] = React.useState([]); // actual column filters state

  const [showPinUI, setShowPinUI] = React.useState(false);
  const [showFilterPanel, setShowFilterPanel] = React.useState(false);

  const defaultColumn = React.useMemo(
    () => ({ size: 160, minSize: 80, maxSize: 600, enableResizing: true, filterFn: 'advanced' }),
    []
  );

  const table = useReactTable({
    data: rows,
    columns,
    defaultColumn,
    state: {
      columnOrder,
      columnVisibility,
      columnPinning,
      rowSelection,
      globalFilter,
      columnSizing,
      columnSizingInfo,
      columnFilters,
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: enableColumnPinning ? setColumnPinning : undefined,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onColumnSizingChange: setColumnSizing,
    onColumnSizingInfoChange: setColumnSizingInfo,
    onColumnFiltersChange: setColumnFilters,
    columnResizeMode: 'onChange',
    filterFns: { advanced: advancedFilterFn },
    // global filter searches any visible cell
    globalFilterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      const q = String(filterValue).toLowerCase();
      // check all visible cells
      return row.getAllCells().some((cell) => String(cell.getValue() ?? '').toLowerCase().includes(q));
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    getRowId: (originalRow, index) => String(originalRow.id ?? index),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const handleRowDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const idOf = (r, i) => String(r.id ?? i);
    const oldIndex = rows.findIndex((r, i) => idOf(r, i) === active.id);
    const newIndex = rows.findIndex((r, i) => idOf(r, i) === over.id);
    const reordered = arrayMove(rows, oldIndex, newIndex);
    setRows(reordered);
    if (onRowOrderChange) onRowOrderChange(reordered);
  };

  const handleColumnDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setColumnOrder((old) => {
      const oldIndex = old.indexOf(active.id);
      const newIndex = old.indexOf(over.id);
      return arrayMove(old, oldIndex, newIndex);
    });
  };

  // default operator options
  const defaultOperators = ['=', '!=', '>', '<', '>=', '<=', 'like', 'in', 'not in'];

  // helper: set filter value for a column (value can be string or array)
  const setColumnAdvancedFilter = (column, operator, value) => {
    column.setFilterValue({ operator, filterValue: value });
  };

  return (
    <div className="border rounded-lg shadow-md flex flex-col max-h-[600px]">
      {/* Toolbar (fixed top) - make relative so dropdowns are positioned correctly */}
      <div className="p-2 flex flex-wrap gap-4 items-center sticky top-0 z-20 bg-white border-b relative">
        {/* Global Search */}
        <input
          type="text"
          placeholder="Search..."
          value={globalFilter ?? ''}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="border rounded px-2 py-1"
        />

        {/* Columns visibility toggles (small) */}
        <div className="flex gap-2 flex-wrap">
          {table.getAllLeafColumns().map((col) => (
            <label key={col.id} className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                checked={col.getIsVisible()}
                onChange={col.getToggleVisibilityHandler()}
              />
              {col.id}
            </label>
          ))}
        </div>

        {/* Column pin UI toggle */}
        {enableColumnPinning && enableColumnPinningUI && (
          <div className="ml-2 ">
            <button
              onClick={() => setShowPinUI((s) => !s)}
              className="px-2 py-1 border rounded text-sm"
              title="Column pin/unpin"
            >
              Columns
            </button>

            {showPinUI && (
              <div className="absolute top-0 mt-12 w-72 bg-white border rounded shadow p-2 z-50">
                <div className="text-sm font-medium mb-2">Pin / Unpin Columns</div>
                {table.getAllLeafColumns().map((column) => (
                  <div key={column.id} className="flex items-center justify-between py-1">
                    <div className="text-sm truncate pr-2">{String(column.columnDef.header ?? column.id)}</div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => column.pin('left')}
                        className={`px-1 border rounded text-xs ${column.getIsPinned() === 'left' ? 'bg-gray-200' : ''}`}
                        title="Pin left"
                      >
                        L
                      </button>
                      <button
                        onClick={() => column.pin('right')}
                        className={`px-1 border rounded text-xs ${column.getIsPinned() === 'right' ? 'bg-gray-200' : ''}`}
                        title="Pin right"
                      >
                        R
                      </button>
                      <button
                        onClick={() => column.pin(false)}
                        className={`px-1 border rounded text-xs ${!column.getIsPinned() ? 'bg-gray-200' : ''}`}
                        title="Unpin"
                      >
                        ✖
                      </button>
                    </div>
                  </div>
                ))}
                <div className="mt-2 text-right">
                  <button onClick={() => setShowPinUI(false)} className="px-2 py-1 border rounded text-sm">Close</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Advanced Filter toggle */}
        {enableAdvancedFilterUI && (
          <div className="ml-2">
            <button
              onClick={() => setShowFilterPanel((s) => !s)}
              className="px-2 py-1 border rounded text-sm"
              title="Advanced Filters"
            >
              Filters
            </button>

            {showFilterPanel && (
              <div className="absolute top-0 mt-12 w-[640px] bg-white border rounded shadow p-3 z-30">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm font-medium">Advanced Filters</div>
                  <div className="text-xs text-gray-500">Operators are configurable per column</div>
                </div>

                <div className="space-y-2 max-h-[320px] overflow-auto pr-2">
                  {table.getAllLeafColumns().map((column) => {
                    // skip system columns if desired
                    const colMeta = column.columnDef.meta ?? {};
                    const allowedOps = colMeta.filterOperators ?? defaultOperators;
                    const current = column.getFilterValue() ?? { operator: allowedOps[0], filterValue: '' };
                    const currentOp = current.operator ?? allowedOps[0];
                    const currentVal = current.filterValue ?? '';

                    return (
                      <div key={column.id} className="flex gap-2 items-center">
                        <div className="w-36 text-sm font-medium truncate">{String(column.columnDef.header ?? column.id)}</div>

                        {/* operator */}
                        <select
                          value={currentOp}
                          onChange={(e) => {
                            const op = e.target.value;
                            // keep previous value
                            setColumnAdvancedFilter(column, op, currentVal);
                          }}
                          className="border px-2 py-1 rounded text-sm"
                        >
                          {allowedOps.map((op) => (
                            <option key={op} value={op}>
                              {op === '=' ? 'Equal (=)' : op === '!=' ? 'Not equal (!=)' : op}
                            </option>
                          ))}
                        </select>

                        {/* value input or select for enum options */}
                        {Array.isArray(colMeta.filterOptions) ? (
                          <select
                            multiple={true}
                            value={Array.isArray(currentVal) ? currentVal : (currentVal ? String(currentVal).split(',') : [])}
                            onChange={(e) => {
                              const vals = Array.from(e.target.selectedOptions).map(o => o.value);
                              setColumnAdvancedFilter(column, currentOp, vals);
                            }}
                            className="border px-2 py-1 rounded text-sm flex-1"
                          >
                            {colMeta.filterOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            value={Array.isArray(currentVal) ? currentVal.join(',') : currentVal}
                            onChange={(e) => setColumnAdvancedFilter(column, currentOp, e.target.value)}
                            placeholder="Value (or csv for 'in')"
                            className="border px-2 py-1 rounded text-sm flex-1"
                          />
                        )}
                        <button
                          onClick={() => column.setFilterValue(undefined)}
                          className="px-2 py-1 border rounded text-sm"
                          title="Clear this column filter"
                        >
                          Clear
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center mt-3">
                  <div>
                    <button
                      onClick={() => {
                        table.resetColumnFilters();
                        setColumnFilters([]);
                      }}
                      className="px-3 py-1 border rounded text-sm mr-2"
                    >
                      Reset Filters
                    </button>
                  </div>
                  <div>
                    <button onClick={() => setShowFilterPanel(false)} className="px-3 py-1 border rounded text-sm">
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scrollable body (only rows) */}
      <div className="flex-1 overflow-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={(event) => {
            const t = event.active?.data?.current?.type;
            if (t === 'column') handleColumnDragEnd(event);
            else if (t === 'row') handleRowDragEnd(event);
          }}
        >
          <table className="w-full border-collapse table-fixed">
            {/* Sticky table header */}
            <thead className="bg-gray-100 sticky top-0 z-10">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  <SortableContext
                    id={`columns-${headerGroup.id}`}
                    items={headerGroup.headers.map((h) => h.column.id)}
                    strategy={horizontalListSortingStrategy}
                  >
                    {headerGroup.headers.map((header) => (
                      <SortableHeader key={header.id} header={header} />
                    ))}
                  </SortableContext>
                </tr>
              ))}
            </thead>

            <tbody>
              {isLoading ? (
                // Skeleton rows
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {table.getAllLeafColumns().map((col) => (
                      <td key={col.id} className="border px-4 py-2">
                        <div className="h-4 w-24 bg-gray-200 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : table.getRowModel().rows.length > 0 ? (
                <SortableContext
                  id="rows"
                  items={table.getRowModel().rows.map((r) => r.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <SortableRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              ) : (
                // Empty view
                <tr>
                  <td
                    colSpan={table.getAllLeafColumns().length}
                    className="text-center text-gray-500 py-6"
                  >
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </DndContext>
      </div>

      {/* Pagination (fixed bottom) */}
      <div className="sticky bottom-0 z-20 bg-white border-t">
        <Pagination table={table} maxPageNumbersToShow={7} />
      </div>
    </div>
  );
}
