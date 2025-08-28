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
  if (column.getIsPinned() === 'left') {
    return {
      position: 'sticky',
      left: `${column.getStart('left')}px`,
      zIndex: 30,
      background: 'white',
    };
  }
  if (column.getIsPinned() === 'right') {
    return {
      position: 'sticky',
      right: `${column.getAfter('right')}px`,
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
          <button
            onClick={header.column.getToggleSortingHandler()}
            className="ml-1 text-xs"
          >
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
// ────────────────────────────────────────────────────────────────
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
// Page Number ellipses utils
// ────────────────────────────────────────────────────────────────
const getPageNumbers = (currentPage, totalPages, maxPages) => {
  const pages = [];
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

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);
  }

  return pages;
};

// pagination component
const Pagination = ({ table, maxPageNumbersToShow = 10 }) => {
  const currentPage = table.getState().pagination.pageIndex + 1;
  const totalPages = table.getPageCount();
  const pages = getPageNumbers(currentPage, totalPages, maxPageNumbersToShow);

  return (
    <div className="flex justify-between items-center p-2 text-sm flex-wrap gap-4">
      {/* Row Info + Page Size */}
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

      {/* Page Navigation */}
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

        {/* Jump to page */}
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
// Full-featured Dynamic Table
// ────────────────────────────────────────────────────────────────
export default function DynamicTable({
  data,
  columns,
  onRowOrderChange,
  isLoading,
  enableColumnPinning = false,
  pinnedColumns = {}, // e.g. { left: ['id'], right: ['actions'] }
}) {
  const [rows, setRows] = React.useState(() => [...data]);
  const [pinningToggle,setPinningToggle] = React.useState<boolean>(false)
  React.useEffect(() => {
    setRows([...data]);
  }, [data]);

  const [columnOrder, setColumnOrder] = React.useState(
    columns.map((c) => c.accessorKey ?? c.id)
  );
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [columnPinning, setColumnPinning] = React.useState(
    enableColumnPinning ? pinnedColumns : {}
  );
  const [rowSelection, setRowSelection] = React.useState({});
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [columnSizing, setColumnSizing] = React.useState({});
  const [columnSizingInfo, setColumnSizingInfo] = React.useState({});

  const defaultColumn = React.useMemo(
    () => ({ size: 160, minSize: 80, maxSize: 600, enableResizing: true }),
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
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: enableColumnPinning ? setColumnPinning : undefined,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onColumnSizingChange: setColumnSizing,
    onColumnSizingInfoChange: setColumnSizingInfo,
    columnResizeMode: 'onChange',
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

  return (
    <div className="border rounded-lg shadow-md flex flex-col max-h-[600px]">
      {/* Toolbar (fixed top) */}
      <div className="p-2 flex flex-wrap gap-4 items-center sticky top-0 z-20 bg-white border-b">
        <input
          type="text"
          placeholder="Search..."
          value={globalFilter ?? ''}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="border rounded px-2 py-1"
        />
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
        <div className="relative">
  <button className="px-2 py-1 border rounded" onClick={()=>setPinningToggle(pre => !pre)}>⚙️ Columns Pin</button>
        {pinningToggle && <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow p-2 z-50">
            {table.getAllLeafColumns().map((column) => (
            <div key={column.id} className="flex items-center justify-between py-1">
                <span className="text-sm">{column.columnDef.header}</span>
                <div className="flex gap-1">
                <button
                    onClick={() => column.pin("left")}
                    className={`px-1 border rounded text-xs ${
                    column.getIsPinned() === "left" ? "bg-gray-200" : ""
                    }`}
                >
                    L
                </button>
                <button
                    onClick={() => column.pin("right")}
                    className={`px-1 border rounded text-xs ${
                    column.getIsPinned() === "right" ? "bg-gray-200" : ""
                    }`}
                >
                    R
                </button>
                <button
                    onClick={() => column.pin(false)}
                    className={`px-1 border rounded text-xs ${
                    !column.getIsPinned() ? "bg-gray-200" : ""
                    }`}
                >
                    ✖
                </button>
                </div>
            </div>
            ))}
        </div>}
</div>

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
