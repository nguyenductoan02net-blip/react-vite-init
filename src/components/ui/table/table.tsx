import * as React from 'react';

import { RotateCw, Search } from 'lucide-react';

import { useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';

import { TablePagination, TablePaginationProps } from './pagination';

const TableElement = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement> & {
    wrapperClassName?: string;
  }
>(({ className, wrapperClassName, ...props }, ref) => (
  <div className={cn('relative w-full overflow-x-auto', wrapperClassName)}>
    <table
      ref={ref}
      className={cn('w-full caption-bottom text-sm', className)}
      {...props}
    />
  </div>
));
TableElement.displayName = 'Table';

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      'border-y border-border bg-slate-100/90 dark:bg-muted/60',
      className,
    )}
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn('[&_tr:last-child]:border-0', className)}
    {...props}
  />
));
TableBody.displayName = 'TableBody';

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      'border-t bg-muted/50 font-medium last:[&>tr]:border-b-0',
      className,
    )}
    {...props}
  />
));
TableFooter.displayName = 'TableFooter';

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      'border-b border-border/60 transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted/60',
      className,
    )}
    {...props}
  />
));
TableRow.displayName = 'TableRow';

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      'h-12 px-4 text-left align-middle text-sm font-bold text-slate-900 has-[[role=checkbox]]:pr-0 dark:text-slate-100 *:[[role=checkbox]]:translate-y-[2px]',
      className,
    )}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      'px-4 py-3.5 align-middle text-foreground has-[[role=checkbox]]:pr-0 *:[[role=checkbox]]:translate-y-[2px]',
      className,
    )}
    {...props}
  />
));
TableCell.displayName = 'TableCell';

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn('mt-4 text-sm text-muted-foreground', className)}
    {...props}
  />
));
TableCaption.displayName = 'TableCaption';

export {
  TableBody,
  TableCaption,
  TableCell,
  TableElement,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
};

export type TableColumn<Entry> = {
  title: string;
  field?: keyof Entry;
  Cell?({ entry, index }: { entry: Entry; index?: number }): React.ReactElement;
  className?: string;
  headerClassName?: string;
  cellClassName?: string;
  width?: string | number;
  minWidth?: string | number;
  maxWidth?: string | number;
  align?: 'left' | 'center' | 'right';
  noWrap?: boolean;
  wrap?: boolean;
};

export type TableProps<Entry> = {
  data?: Entry[];
  columns: TableColumn<Entry>[];
  pagination?: TablePaginationProps;
  emptyText?: string;
  showToolbar?: boolean;
  onRefresh?: () => void;
  onSearch?: () => void;
  toolbar?: React.ReactNode;
  containerClassName?: string;
  tableClassName?: string;
  scrollWrapperClassName?: string;
  minWidth?: string | number;
  tableLayout?: 'auto' | 'fixed';
  headerNoWrap?: boolean;
};

const formatDimension = (val?: string | number): string | undefined => {
  if (val === undefined || val === null) return undefined;
  return typeof val === 'number' ? `${val}px` : val;
};

const alignClassMap: Record<'left' | 'center' | 'right', string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export const Table = <Entry extends { id: string }>({
  data = [],
  columns,
  pagination,
  emptyText,
  showToolbar = true,
  onRefresh,
  onSearch,
  toolbar,
  containerClassName,
  tableClassName,
  scrollWrapperClassName,
  minWidth,
  tableLayout = 'auto',
  headerNoWrap = true,
}: TableProps<Entry>) => {
  const { t } = useI18n();
  const resolvedEmptyText = emptyText ?? t('table.emptyText');
  const tableStyle: React.CSSProperties = {
    minWidth: formatDimension(minWidth),
  };

  return (
    <div
      className={cn(
        'w-full rounded-2xl border border-border/70 bg-card p-5 shadow-xs transition-shadow',
        containerClassName,
      )}
    >
      {/* Top Toolbar (Refresh & Search buttons as in UI) */}
      {showToolbar && (
        <div className="mb-4 flex items-center justify-between">
          {toolbar ? (
            toolbar
          ) : (
            <>
              <button
                type="button"
                onClick={onRefresh}
                className="flex size-9 items-center justify-center rounded-xl bg-cyan-500 text-white shadow-xs transition-colors hover:bg-cyan-600 focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-hidden"
                aria-label={t('common.refresh')}
              >
                <RotateCw className="size-4.5" />
              </button>
              <button
                type="button"
                onClick={onSearch}
                className="flex size-9 items-center justify-center rounded-xl border border-cyan-400 bg-background text-cyan-500 shadow-xs transition-colors hover:bg-cyan-50/50 focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-hidden dark:hover:bg-cyan-950/30"
                aria-label={t('common.search')}
              >
                <Search className="size-4.5" />
              </button>
            </>
          )}
        </div>
      )}

      {/* Main Table */}
      <TableElement
        wrapperClassName={scrollWrapperClassName}
        className={cn(
          tableLayout === 'fixed' ? 'table-fixed' : 'table-auto',
          tableClassName,
        )}
        style={minWidth ? tableStyle : undefined}
      >
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => {
              const colStyle: React.CSSProperties = {
                width: formatDimension(column.width),
                minWidth: formatDimension(column.minWidth),
                maxWidth: formatDimension(column.maxWidth),
              };
              const isHeaderNoWrap = column.wrap
                ? false
                : (column.noWrap ?? headerNoWrap);

              return (
                <TableHead
                  key={column.title + index}
                  style={colStyle}
                  className={cn(
                    column.align && alignClassMap[column.align],
                    isHeaderNoWrap && 'whitespace-nowrap',
                    column.wrap && 'break-words whitespace-normal',
                    column.className,
                    column.headerClassName,
                  )}
                >
                  {column.title}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data && data.length > 0 ? (
            data.map((entry, entryIndex) => (
              <TableRow key={entry?.id || entryIndex}>
                {columns.map(
                  (
                    {
                      Cell,
                      field,
                      title,
                      className,
                      cellClassName,
                      width,
                      minWidth: colMinWidth,
                      maxWidth: colMaxWidth,
                      align,
                      noWrap,
                      wrap,
                    },
                    columnIndex,
                  ) => {
                    const colStyle: React.CSSProperties = {
                      width: formatDimension(width),
                      minWidth: formatDimension(colMinWidth),
                      maxWidth: formatDimension(colMaxWidth),
                    };

                    return (
                      <TableCell
                        key={title + columnIndex}
                        style={colStyle}
                        className={cn(
                          align && alignClassMap[align],
                          noWrap && 'whitespace-nowrap',
                          wrap && 'break-words whitespace-normal',
                          className,
                          cellClassName,
                        )}
                      >
                        {Cell ? (
                          <Cell entry={entry} index={entryIndex} />
                        ) : field ? (
                          `${entry[field] ?? ''}`
                        ) : (
                          ''
                        )}
                      </TableCell>
                    );
                  },
                )}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length || 1}
                className="h-24 pl-6 text-left text-sm text-slate-500 dark:text-slate-400"
              >
                {resolvedEmptyText}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </TableElement>

      {/* Pagination Footer */}
      {pagination && <TablePagination {...pagination} />}
    </div>
  );
};
