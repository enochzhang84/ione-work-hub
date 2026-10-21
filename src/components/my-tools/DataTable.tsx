import { useMemo, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Search as SearchIcon,
} from "lucide-react";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number | null | undefined;
  className?: string;
  width?: string;
};

export type BatchAction<T> = {
  label: string;
  onRun: (rows: T[]) => Promise<void> | void;
  variant?: "default" | "outline" | "destructive";
  confirm?: string;
  clearSelectionOnRun?: boolean;
};

type Props<T> = {
  rows: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  searchable?: (row: T) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  batchActions?: BatchAction<T>[];
  emptyText?: string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  selectionControls?: boolean;
};

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchable,
  searchPlaceholder = "搜索…",
  pageSize = 20,
  batchActions,
  emptyText = "暂无数据",
  loading,
  onRowClick,
  selectionControls = false,
}: Props<T>) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    if (!query.trim() || !searchable) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) => searchable(r).toLowerCase().includes(q));
  }, [rows, query, searchable]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const va = col.sortValue?.(a);
      const vb = col.sortValue?.(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const selectedRows = (selectionControls ? rows : sorted).filter((r) => selected[rowKey(r)]);
  const allOnPageSelected = paged.length > 0 && paged.every((r) => selected[rowKey(r)]);

  function toggleSort(key: string) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
    }
  }

  function toggleAllOnPage() {
    setSelected((prev) => {
      const next = { ...prev };
      if (allOnPageSelected) {
        for (const r of paged) delete next[rowKey(r)];
      } else {
        for (const r of paged) next[rowKey(r)] = true;
      }
      return next;
    });
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="p-3 border-b border-border flex flex-wrap items-center gap-2">
        {searchable && (
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="pl-9 h-9"
            />
          </div>
        )}

        {selectionControls && batchActions && <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={loading || !rows.length} onClick={() => setSelected(Object.fromEntries(rows.map(r => [rowKey(r),true])))}>全选</Button><Button size="sm" variant="ghost" disabled={!selectedRows.length} onClick={() => setSelected({})}>取消选择</Button></div>}
        {selectedRows.length > 0 && batchActions && batchActions.length > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-muted-foreground">已选 {selectedRows.length} 项</span>
            {batchActions.map((a, i) => (
              <Button
                key={i}
                size="sm"
                variant={a.variant ?? "outline"}
                onClick={async () => {
                  if (a.confirm && !window.confirm(a.confirm)) return;
                  await a.onRun(selectedRows);
                  if (a.clearSelectionOnRun !== false) setSelected({});
                }}
              >
                {a.label}
              </Button>
            ))}
          </div>
        )}

        <div className="ml-auto text-xs text-muted-foreground tabular-nums">
          共 {sorted.length} 条{query && rows.length !== sorted.length && ` · 筛选自 ${rows.length}`}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-sm">
          <thead>
            <tr className="bg-muted text-muted-foreground text-xs uppercase tracking-normal">
              {batchActions && (
                <th className="w-10 px-3 py-2.5 text-left">
                  <Checkbox
                    aria-label="选择本页模块"
                    checked={allOnPageSelected}
                    onCheckedChange={toggleAllOnPage}
                  />
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={cn("px-4 py-2.5 text-left font-medium", c.className)}
                  style={{ width: c.width }}
                >
                  {c.sortValue ? (
                    <Button variant="ghost"
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      {c.header}
                      {sortKey === c.key ? (
                        sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                      ) : (
                        <ArrowUpDown size={12} className="opacity-50" />
                      )}
                    </Button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length + (batchActions ? 1 : 0)} className="text-center py-10 text-muted-foreground">
                  加载中…
                </td>
              </tr>
            )}
            {!loading && paged.length === 0 && (
              <tr>
                <td colSpan={columns.length + (batchActions ? 1 : 0)} className="text-center py-10 text-muted-foreground">
                  {emptyText}
                </td>
              </tr>
            )}
            {!loading &&
              paged.map((r) => {
                const key = rowKey(r);
                const isSel = !!selected[key];
                return (
                  <tr
                    key={key}
                    className={cn(
                      "border-t border-border hover:bg-muted/60",
                      onRowClick && "cursor-pointer",
                      isSel && "bg-accent",
                    )}
                    onClick={onRowClick ? () => onRowClick(r) : undefined}
                  >
                    {batchActions && (
                      <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          aria-label={`选择 ${rowKey(r)}`}
                          checked={isSel}
                          onCheckedChange={() =>
                            setSelected((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                        />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} className={cn("px-4 py-2.5 align-middle text-foreground", c.className)}>
                        {c.cell(r)}
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground tabular-nums">
            第 {currentPage} / {totalPages} 页
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} /><span className="sr-only">上一页</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={14} /><span className="sr-only">下一页</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
