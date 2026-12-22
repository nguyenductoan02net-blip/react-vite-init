import {
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  useCallback,
  useId,
  useRef,
  useState,
} from 'react';
import type { FieldError } from 'react-hook-form';

import {
  CloudUpload,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';

import { paths } from '@/config/paths';
import type {
  EDocumentType,
  EUploadModuleType,
} from '@/constants/enums/upload.enum';
import type { InternalDocument } from '@/types/upload';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';
import { useDocumentUpload } from '@/hooks/use-document-upload';
import { Error } from '@/components/ui/form/error';
import { Label } from '@/components/ui/form/label';

export interface DocumentUploadProps {
  moduleType: EUploadModuleType;
  documentType: EDocumentType;
  value: string | null;
  onChange?: (value: string | null) => void;
  onBlur?: () => void;
  error?: FieldError;
  readOnly?: boolean;
  disabled?: boolean;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  label?: string;
  extension?: 'xlsx';
  fileName?: string | null;
  badgeText?: string;
  dropzoneTitle?: string;
  dropzoneSubtitle?: string;
  className?: string;
  onUploadingChange?: (uploading: boolean) => void;
}

const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

export function DocumentUpload({
  moduleType,
  documentType,
  value,
  onChange,
  onBlur,
  error,
  readOnly,
  disabled,
  name,
  ref,
  label,
  extension,
  fileName,
  badgeText,
  dropzoneTitle,
  dropzoneSubtitle,
  className,
  onUploadingChange,
}: DocumentUploadProps) {
  const id = useId();
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const upload = useDocumentUpload(moduleType, documentType);
  const [fileErrorKey, setFileErrorKey] = useState<
    'upload.documentLimit' | 'upload.xlsxRequired' | null
  >(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadedDoc, setUploadedDoc] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const locked = Boolean(disabled) || upload.isPending;
  const isInteractive = !readOnly && Boolean(onChange);
  const isExcel = extension === 'xlsx';
  const uploadErrorMessage = upload.error?.message.trim() || 'upload.failed';
  const message =
    fileErrorKey ?? (upload.isError ? uploadErrorMessage : error?.message);

  const resolvedFileName = value
    ? uploadedDoc?.id === value
      ? uploadedDoc.name
      : (fileName ?? null)
    : null;

  const assignMergedRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (!ref) return;
      if (typeof ref === 'function') {
        ref(node);
        return;
      }
      const mutableRef = ref as { current: HTMLInputElement | null };
      mutableRef.current = node;
    },
    [ref],
  );

  const handleFiles = (files: File[]): void => {
    if (!files.length || locked || !onChange) return;
    const file = files[0];
    if (extension && !file.name.toLowerCase().endsWith(`.${extension}`)) {
      setFileErrorKey('upload.xlsxRequired');
      return;
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      setFileErrorKey('upload.documentLimit');
      return;
    }

    setFileErrorKey(null);
    onUploadingChange?.(true);
    upload.mutate(file, {
      onSuccess: (document: InternalDocument) => {
        setUploadedDoc({
          id: document.id,
          name: document.original_name ?? file.name,
        });
        onChange(document.id);
      },
      onSettled: () => onUploadingChange?.(false),
    });
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    handleFiles(files);
  };

  const handleTriggerClick = (): void => {
    if (!locked && isInteractive) {
      inputRef.current?.click();
    }
  };

  const handleDropzoneKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
  ): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleTriggerClick();
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (!locked && isInteractive && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
    if (locked || !isInteractive) return;
    handleFiles(Array.from(event.dataTransfer?.files ?? []));
  };

  const handleRemove = (): void => {
    if (locked || !onChange) return;
    setUploadedDoc(null);
    setFileErrorKey(null);
    onChange(null);
  };

  const FileIcon = isExcel ? FileSpreadsheet : FileText;

  return (
    <div className={cn('min-w-0 space-y-2', className)}>
      {isInteractive && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label
              htmlFor={id}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {label ?? t('upload.document')}
            </Label>

            {(badgeText || isExcel) && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                  isExcel
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
                )}
              >
                {isExcel && <FileSpreadsheet className="size-3 shrink-0" />}
                <span>{badgeText ?? '.XLSX'}</span>
              </span>
            )}
          </div>

          <input
            id={id}
            name={name}
            ref={assignMergedRef}
            type="file"
            accept={extension && `.${extension}`}
            disabled={locked}
            onBlur={onBlur}
            onChange={handleInputChange}
            aria-invalid={Boolean(message)}
            aria-describedby={message ? `${id}-error` : undefined}
            className="sr-only"
          />

          {!value && (
            <div className="space-y-1.5">
              <div
                role="button"
                tabIndex={locked ? -1 : 0}
                aria-disabled={locked}
                onClick={handleTriggerClick}
                onKeyDown={handleDropzoneKeyDown}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  'group flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors focus-visible:outline-hidden',
                  isExcel
                    ? cn(
                        'focus-visible:ring-4 focus-visible:ring-emerald-500/20',
                        isDragging
                          ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                          : 'border-emerald-200 bg-emerald-50/35 hover:border-emerald-400 hover:bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/15 dark:hover:border-emerald-700',
                      )
                    : cn(
                        'focus-visible:ring-4 focus-visible:ring-[#C59B27]/20',
                        isDragging
                          ? 'border-[#C59B27] bg-[#FAF4E1]/70 dark:bg-[#C59B27]/15'
                          : 'border-slate-300 bg-slate-50/70 hover:border-[#C59B27]/70 hover:bg-[#FAF4E1]/35 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-[#C59B27]/60',
                      ),
                  locked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                  Boolean(message) && 'border-destructive/70',
                )}
              >
                <div
                  className={cn(
                    'mb-2 flex size-10 items-center justify-center rounded-full shadow-2xs transition-transform duration-150 group-hover:scale-105',
                    isExcel
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                      : 'bg-[#FAF4E1] text-[#C59B27] dark:bg-[#C59B27]/15',
                  )}
                >
                  {upload.isPending ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : isExcel ? (
                    <FileSpreadsheet className="size-5" />
                  ) : (
                    <CloudUpload className="size-5" />
                  )}
                </div>

                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {dropzoneTitle ??
                    (isExcel
                      ? t('upload.xlsxDropzoneTitle')
                      : t('upload.documentDropzoneTitle'))}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {dropzoneSubtitle ?? t('upload.dropzoneSubtitle')}
                </p>

                {upload.isPending && (
                  <span
                    role="status"
                    className={cn(
                      'mt-2 inline-flex items-center gap-1.5 text-xs font-medium',
                      isExcel
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-[#9A7414] dark:text-[#E5C158]',
                    )}
                  >
                    {t('upload.pending')}
                  </span>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {isExcel ? t('upload.xlsxHint') : t('upload.documentHint')}
              </p>
            </div>
          )}
        </>
      )}

      {!isInteractive && upload.isPending && (
        <span role="status" className="text-xs font-medium text-slate-500">
          {t('upload.pending')}
        </span>
      )}

      {value && (
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 shadow-2xs',
            isExcel
              ? 'border-emerald-200/80 bg-emerald-50/45 dark:border-emerald-900/60 dark:bg-emerald-950/20'
              : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/60',
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-lg',
                isExcel
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                  : 'bg-[#FAF4E1] text-[#C59B27] dark:bg-[#C59B27]/15',
              )}
            >
              {upload.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <FileIcon className="size-4" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100"
                title={resolvedFileName ?? undefined}
              >
                {resolvedFileName ??
                  (isExcel
                    ? t('upload.xlsxAttachedFallback')
                    : t('upload.documentAttachedFallback'))}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  {isExcel ? '.XLSX · ' : ''}
                  {t('upload.attachedStatus')}
                </span>
                {upload.isPending && (
                  <span
                    role="status"
                    className={cn(
                      'font-medium',
                      isExcel
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-[#9A7414] dark:text-[#E5C158]',
                    )}
                  >
                    {t('upload.pending')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-xs">
            <a
              href={paths.upload.content('document', value)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ExternalLink className="size-3 shrink-0" />
              <span>{t('upload.open')}</span>
            </a>

            <a
              href={paths.upload.content('document', value, true)}
              download={resolvedFileName ?? true}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                e.stopPropagation();
                e.nativeEvent.stopPropagation();
                e.nativeEvent.stopImmediatePropagation();
              }}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md border px-2.5 font-medium transition-colors',
                isExcel
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',
              )}
            >
              <Download className="size-3 shrink-0" />
              <span>{t('upload.download')}</span>
            </a>

            {isInteractive && (
              <>
                <button
                  type="button"
                  disabled={locked}
                  onClick={handleTriggerClick}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Upload className="size-3 shrink-0" />
                  <span>{t('upload.replace')}</span>
                </button>

                <button
                  type="button"
                  disabled={locked}
                  onClick={handleRemove}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-rose-50/70 px-2.5 font-medium text-rose-600 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/60"
                >
                  <Trash2 className="size-3 shrink-0" />
                  <span>{t('upload.remove')}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div id={`${id}-error`}>
        <Error errorMessage={message} />
      </div>
    </div>
  );
}
