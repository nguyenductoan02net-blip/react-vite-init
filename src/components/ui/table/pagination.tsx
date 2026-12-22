import * as React from 'react';

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DotsHorizontalIcon,
} from '@radix-ui/react-icons';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

import { useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';
import { ButtonProps, buttonVariants } from '@/components/ui/button';

import { Link } from '../link';

const Pagination = ({ className, ...props }: React.ComponentProps<'nav'>) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn('mx-auto flex w-full justify-center', className)}
    {...props}
  />
);
Pagination.displayName = 'Pagination';

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn('flex flex-row items-center gap-1', className)}
    {...props}
  />
));
PaginationContent.displayName = 'PaginationContent';

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn('', className)} {...props} />
));
PaginationItem.displayName = 'PaginationItem';

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<ButtonProps, 'size'> &
  React.ComponentProps<'a'>;

const PaginationLink = ({
  className,
  isActive,
  size = 'icon',
  children,
  href,
  ...props
}: PaginationLinkProps) => (
  <Link
    to={href ?? ''}
    aria-current={isActive ? 'page' : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? 'outline' : 'ghost',
        size,
      }),
      className,
    )}
    {...props}
  >
    {children}
  </Link>
);
PaginationLink.displayName = 'PaginationLink';

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="default"
    className={cn('gap-1 pl-2.5', className)}
    {...props}
  >
    <ChevronLeftIcon className="size-4" />
    <span>Previous</span>
  </PaginationLink>
);
PaginationPrevious.displayName = 'PaginationPrevious';

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="default"
    className={cn('gap-1 pr-2.5', className)}
    {...props}
  >
    <span>Next</span>
    <ChevronRightIcon className="size-4" />
  </PaginationLink>
);
PaginationNext.displayName = 'PaginationNext';

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<'span'>) => (
  <span
    aria-hidden
    className={cn('flex size-9 items-center justify-center', className)}
    {...props}
  >
    <DotsHorizontalIcon className="size-4" />
    <span className="sr-only">More pages</span>
  </span>
);
PaginationEllipsis.displayName = 'PaginationEllipsis';

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from(
      { length: Math.max(0, totalPages) },
      (_, i: number) => i + 1,
    );
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, '...', totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [
      1,
      '...',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
}

export type TablePaginationProps = {
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  rootUrl?: string;
  className?: string;
  itemUnit?: string;
};

export const TablePagination = ({
  totalPages = 1,
  currentPage = 1,
  pageSize = 10,
  pageSizeOptions = [10, 20, 50, 100],
  totalCount = 0,
  onPageChange,
  onPageSizeChange,
  rootUrl,
  className,
  itemUnit,
}: TablePaginationProps) => {
  const { t } = useI18n();
  const resolvedItemUnit = itemUnit ?? t('table.defaultUnit');
  const [inputPage, setInputPage] = React.useState<string>(String(currentPage));

  React.useEffect(() => {
    setInputPage(String(currentPage));
  }, [currentPage]);

  const handlePageChange = (newPage: number) => {
    const clamped = Math.max(1, Math.min(newPage, totalPages || 1));
    setInputPage(String(clamped));
    if (onPageChange) {
      onPageChange(clamped);
    } else if (rootUrl && typeof window !== 'undefined') {
      window.location.href = `${rootUrl}?page=${clamped}&pageSize=${pageSize}`;
    }
  };

  const handleJump = () => {
    const pageNum = Number(inputPage);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= (totalPages || 1)) {
      handlePageChange(pageNum);
    } else {
      setInputPage(String(currentPage));
    }
  };

  const startRecord =
    totalCount === 0
      ? 0
      : Math.min((currentPage - 1) * pageSize + 1, totalCount);
  const endRecord =
    totalCount === 0 ? 0 : Math.min(currentPage * pageSize, totalCount);

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div
      className={cn(
        'flex flex-col gap-3 py-3 text-xs sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      {/* 1. Left: Range & Page size */}
      <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
        <span>
          {t('table.showing')}{' '}
          <strong className="font-semibold text-foreground">
            {startRecord} - {endRecord}
          </strong>{' '}
          {t('table.ofTotal')}{' '}
          <strong className="font-semibold text-foreground">
            {totalCount}
          </strong>{' '}
          {resolvedItemUnit}
        </span>

        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">
            {t('table.rowsPerPage')}
          </span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                const newSize = Number(e.target.value);
                onPageSizeChange?.(newSize);
              }}
              className="h-8 appearance-none rounded-lg border border-border/80 bg-background pr-7 pl-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:border-slate-400 focus:ring-1 focus:ring-primary focus:outline-hidden dark:hover:border-slate-500"
              aria-label={t('table.rowsPerPageAria')}
            >
              {pageSizeOptions.map((size: number) => (
                <option key={size} value={size}>
                  {size} {resolvedItemUnit} / {t('table.perPage')}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* 2. Right: Controls & Page numbers & Jump */}
      <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
        {/* First */}
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => handlePageChange(1)}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          title={`${t('table.firstPage')} («)`}
          aria-label={t('table.firstPage')}
        >
          <ChevronsLeft className="size-4" />
        </button>

        {/* Prev */}
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => handlePageChange(currentPage - 1)}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          title={`${t('table.prevPage')} (‹)`}
          aria-label={t('table.prevPage')}
        >
          <ChevronLeft className="size-4" />
        </button>

        {/* Numbered Buttons */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((p: number | '...', idx: number) => {
            if (p === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1 text-muted-foreground select-none"
                >
                  ...
                </span>
              );
            }
            const isActive = p === currentPage;
            return (
              <button
                key={p}
                type="button"
                onClick={() => handlePageChange(p)}
                className={cn(
                  'flex size-7 items-center justify-center rounded-lg text-xs font-medium transition-colors',
                  isActive
                    ? 'bg-[#C59B27] font-bold text-white shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                {p}
              </button>
            );
          })}
        </div>

        {/* Next */}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          title={`${t('table.nextPage')} (›)`}
          aria-label={t('table.nextPage')}
        >
          <ChevronRight className="size-4" />
        </button>

        {/* Last */}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => handlePageChange(totalPages)}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          title={`${t('table.lastPage')} (»)`}
          aria-label={t('table.lastPage')}
        >
          <ChevronsRight className="size-4" />
        </button>

        {/* Jump input + button */}
        <div className="ml-1.5 flex items-center gap-1 text-muted-foreground">
          <span>{t('table.goToPage')}</span>
          <input
            type="number"
            min={1}
            max={totalPages || 1}
            value={inputPage}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setInputPage(e.target.value)
            }
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter') {
                handleJump();
              }
            }}
            className="h-7 w-11 [appearance:textfield] rounded-lg border border-border/80 bg-background text-center text-xs font-medium text-foreground shadow-2xs transition-colors hover:border-slate-400 focus:ring-1 focus:ring-primary focus:outline-hidden dark:hover:border-slate-500 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            aria-label={t('table.pageInputAria')}
          />
          <button
            type="button"
            onClick={handleJump}
            className="h-7 rounded-lg bg-muted px-2 text-xs font-medium text-foreground transition-colors hover:bg-[#C59B27] hover:text-white"
          >
            {t('table.go')}
          </button>
        </div>
      </div>
    </div>
  );
};
