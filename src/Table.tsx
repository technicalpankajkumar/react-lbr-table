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

// ────────────────────────────────────────────────────────────────────────────────
// Sortable Header (column drag handle + resizer)
// ────────────────────────────────────────────────────────────────────────────────
function SortableHeader({ header }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: header.column.id, data: { type: 'column' } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Prevent drag when user is resizing
  const isResizing = header.column.getIsResizing();

  return (
    <th
      ref={setNodeRef}
      style={{ ...style, width: header.getSize() }}
      className={`relative border px-2 py-2 text-left text-sm font-medium select-none bg-gray-50 ${
        isDragging ? 'opacity-70' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        {/* Column drag handle */}
        <button
          className="cursor-grab px-1 leading-none"
          aria-label="Drag column"
          {...(!isResizing ? { ...attributes, ...listeners } : {})}
        >
          ⠿
        </button>

        {/* Header content */}
        <span className="truncate">
          {header.isPlaceholder
            ? null
            : flexRender(header.column.columnDef.header, header.getContext())}
        </span>

        {/* Sorting control */}
        {header.column.getCanSort() && (
          <button
            onClick={header.column.getToggleSortingHandler()}
            className="ml-1 text-xs"
            title="Toggle sort"
          >
            {header.column.getIsSorted() === 'asc'
              ? '⬆️'
              : header.column.getIsSorted() === 'desc'
              ? '⬇️'
              : '↕️'}
          </button>
        )}
      </div>

      {/* Column resizer */}
      {header.column.getCanResize() && (
        <div
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          className={`absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none bg-transparent hover:bg-gray-300 ${
            header.column.getIsResizing() ? 'bg-gray-500' : ''
          }`}
          title="Resize column"
        />
      )}
    </th>
  );
}

// ────────────────────────────────────────────────────────────────────────────────
// Sortable Row (row drag support)
// ────────────────────────────────────────────────────────────────────────────────
function SortableRow({ row }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.id, data: { type: 'row' } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`odd:bg-white even:bg-gray-50 ${
        isDragging ? 'opacity-60' : ''
      }`}
      {...attributes}
      {...listeners}
    >
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          style={{ width: cell.column.getSize() }}
          className="border px-4 py-2 text-sm align-middle"
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      ))}
    </tr>
  );
}

// ────────────────────────────────────────────────────────────────────────────────
// Full-featured Dynamic Table
// Includes: row & column drag ordering, sorting, filtering, pagination,
// column visibility, and column resizing (onChange mode)
// ────────────────────────────────────────────────────────────────────────────────
export default function DynamicTable({ data, columns, onRowOrderChange }) {
  // Keep a local copy so row reordering works even if parent doesn't control state
  const [rows, setRows] = React.useState(() => [...data]);
  React.useEffect(() => {
    setRows([...data]);
  }, [data]);

  const [columnOrder, setColumnOrder] = React.useState(
    columns.map((c) => c.accessorKey ?? c.id)
  );
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [columnPinning, setColumnPinning] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [globalFilter, setGlobalFilter] = React.useState('');

  // Column resizing state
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
    onColumnPinningChange: setColumnPinning,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onColumnSizingChange: setColumnSizing,
    onColumnSizingInfoChange: setColumnSizingInfo,
    columnResizeMode: 'onChange', // or 'onEnd'
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    // Use a stable row id from data if available (e.g., row.id)
    getRowId: (originalRow, index) => String(originalRow.id ?? index),
    debugTable: false,
  });

  // DnD sensors with small activation distance to avoid accidental drags
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  // Handle row drag → reorder local state and notify parent (optional)
  const handleRowDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    // Active/over are row IDs (from getRowId). Find their indexes in current rows.
    const idOf = (r, i) => String(r.id ?? i);
    const oldIndex = rows.findIndex((r, i) => idOf(r, i) === active.id);
    const newIndex = rows.findIndex((r, i) => idOf(r, i) === over.id);

    const reordered = arrayMove(rows, oldIndex, newIndex);
    setRows(reordered);
    if (typeof onRowOrderChange === 'function') onRowOrderChange(reordered);
  };

  // Handle column drag → update columnOrder
  const handleColumnDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setColumnOrder((old) => {
      const oldIndex = old.indexOf(active.id);
      const newIndex = old.indexOf(over.id);
      return arrayMove(old, oldIndex, newIndex);
    });
  };

  return (
    <div className="overflow-auto border rounded-lg shadow-md">
      {/* Toolbar */}
      <div className="p-2 flex flex-wrap gap-4 items-center">
        {/* Global Search */}
        <input
          type="text"
          placeholder="Search..."
          value={globalFilter ?? ''}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="border rounded px-2 py-1"
        />

        {/* Toggle Column Visibility */}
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
      </div>

      {/* Table */}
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
          <thead className="bg-gray-100">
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
            <SortableContext
              id="rows"
              items={table.getRowModel().rows.map((r) => r.id)}
              strategy={verticalListSortingStrategy}
            >
              {table.getRowModel().rows.map((row) => (
                <SortableRow key={row.id} row={row} />
              ))}
            </SortableContext>
          </tbody>
        </table>
      </DndContext>

      {/* Pagination */}
<div className="flex justify-between items-center p-2 text-sm">
  <div className="flex items-center gap-4">
    {/* Row Info */}
    <span>
      {table.getRowModel().rows.length} Rows | Page{' '}
      {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
    </span>

    {/* Rows per page selector */}
    <label className="flex items-center gap-1">
      <span>Rows per page:</span>
      <select
        value={table.getState().pagination.pageSize}
        onChange={(e) => {
          table.setPageSize(Number(e.target.value));
        }}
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

  {/* Prev/Next Buttons */}
  <div className="flex gap-2">
    <button
      onClick={() => table.previousPage()}
      disabled={!table.getCanPreviousPage()}
      className="px-2 py-1 border rounded"
    >
      Prev
    </button>
    <button
      onClick={() => table.nextPage()}
      disabled={!table.getCanNextPage()}
      className="px-2 py-1 border rounded"
    >
      Next
    </button>
  </div>
</div>

    </div>
  );
}
