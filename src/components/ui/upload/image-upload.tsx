import {
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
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
  ImagePlus,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';

import { paths } from '@/config/paths';
import type {
  EImageType,
  EUploadModuleType,
} from '@/constants/enums/upload.enum';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';
import { useImageUpload } from '@/hooks/use-image-upload';
import { Button } from '@/components/ui/button';
import { Error } from '@/components/ui/form/error';
import { Label } from '@/components/ui/form/label';

export type ImageUploadVariant = 'simple' | 'dropzone';

export interface ImageUploadProps {
  module_id?: string;
  moduleType: EUploadModuleType;
  imageType: EImageType;
  value: string[];
  onChange?: (value: string[]) => void;
  onBlur?: () => void;
  error?: FieldError;
  readOnly?: boolean;
  disabled?: boolean;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  label?: string;
  altText?: string;
  variant?: ImageUploadVariant;
  className?: string;
}

const MAX_FILES_PER_BATCH = 10;
const MAX_IMAGE_BYTES = 50 * 1024 * 1024;

export function ImageUpload({
  module_id,
  moduleType,
  imageType,
  value,
  onChange,
  onBlur,
  error,
  readOnly,
  disabled,
  name,
  ref,
  label,
  altText,
  variant = 'dropzone',
  className,
}: ImageUploadProps) {
  const id = useId();
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const upload = useImageUpload(moduleType, imageType, module_id, altText);
  const [invalidSize, setInvalidSize] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const locked = Boolean(disabled) || upload.isPending;
  const isInteractive = !readOnly && Boolean(onChange);
  const uploadErrorMessage = upload.error?.message.trim() || 'upload.failed';
  const message = invalidSize
    ? 'upload.imageLimit'
    : upload.isError
      ? uploadErrorMessage
      : error?.message;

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

  const handleFiles = (rawFiles: File[]) => {
    const imageFiles = rawFiles.filter(
      (file: File) => !file.type || file.type.startsWith('image/'),
    );
    if (!imageFiles.length || locked || !onChange) return;

    const invalid =
      imageFiles.length > MAX_FILES_PER_BATCH ||
      imageFiles.some((file: File) => file.size > MAX_IMAGE_BYTES);
    setInvalidSize(invalid);
    if (invalid) return;

    upload.mutate(imageFiles, {
      onSuccess: (images) =>
        onChange([...value, ...images.map((image) => image.id)]),
    });
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    handleFiles(files);
  };

  const handleTriggerClick = () => {
    if (!locked && isInteractive) {
      inputRef.current?.click();
    }
  };

  const handleDropzoneKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleTriggerClick();
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!locked && isInteractive && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (locked || !isInteractive) return;
    handleFiles(Array.from(event.dataTransfer?.files ?? []));
  };

  const handleRemove = (imageId: string) => {
    if (!locked && onChange) {
      onChange(value.filter((item: string) => item !== imageId));
    }
  };

  const isSimple = variant === 'simple';

  return (
    <div className={cn('min-w-0 space-y-2.5', className)}>
      {isInteractive && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label
              htmlFor={id}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {label ?? t('upload.image')}
            </Label>

            {!isSimple && value.length > 0 && (
              <span className="inline-flex items-center rounded-full border border-[#F4E7BD] bg-[#FAF4E1] px-2 py-0.5 text-[11px] font-semibold text-[#9A7414] dark:border-[#C59B27]/40 dark:bg-[#C59B27]/15 dark:text-[#E5C158]">
                {t('upload.countBadge', { count: value.length })}
              </span>
            )}
          </div>

          <input
            id={id}
            name={name}
            ref={assignMergedRef}
            type="file"
            multiple
            accept="image/*"
            disabled={locked}
            onBlur={onBlur}
            onChange={handleInputChange}
            aria-invalid={Boolean(message)}
            aria-describedby={message ? `${id}-error` : undefined}
            className="sr-only"
          />

          {isSimple ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={locked}
                onClick={handleTriggerClick}
                className="h-9 gap-1.5 border-[#C59B27]/50 bg-[#FAF4E1]/50 px-3 text-xs font-semibold text-[#9A7414] hover:border-[#C59B27] hover:bg-[#FAF4E1] dark:border-[#C59B27]/40 dark:bg-amber-950/30 dark:text-amber-300"
              >
                {upload.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="size-3.5" />
                )}
                <span>{t('upload.simpleTriggerBtn')}</span>
              </Button>

              {value.length > 0 && (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {t('upload.countBadge', { count: value.length })}
                </span>
              )}

              {upload.isPending && (
                <span
                  role="status"
                  className="text-xs font-medium text-slate-500"
                >
                  {t('upload.pending')}
                </span>
              )}
            </div>
          ) : (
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
                  'group flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors focus-visible:ring-4 focus-visible:ring-[#C59B27]/20 focus-visible:outline-hidden',
                  isDragging
                    ? 'border-[#C59B27] bg-[#FAF4E1]/70 dark:bg-[#C59B27]/15'
                    : 'border-slate-300 bg-slate-50/70 hover:border-[#C59B27]/70 hover:bg-[#FAF4E1]/35 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-[#C59B27]/60',
                  locked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                  Boolean(message) && 'border-destructive/70',
                )}
              >
                <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-[#FAF4E1] text-[#C59B27] shadow-2xs transition-transform duration-150 group-hover:scale-105 dark:bg-[#C59B27]/15">
                  {upload.isPending ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <CloudUpload className="size-5" />
                  )}
                </div>

                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('upload.dropzoneTitle')}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t('upload.dropzoneSubtitle')}
                </p>

                {upload.isPending && (
                  <span
                    role="status"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#9A7414] dark:text-[#E5C158]"
                  >
                    {t('upload.pending')}
                  </span>
                )}
              </div>

              <div className="space-y-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                <p>{t('upload.maxFileSizeHint')}</p>
                <p>{t('upload.permittedTypesHint')}</p>
              </div>
            </div>
          )}
        </>
      )}

      {!isInteractive && upload.isPending && (
        <span role="status" className="text-xs font-medium text-slate-500">
          {t('upload.pending')}
        </span>
      )}

      {value.length > 0 && (
        <div
          className={cn('flex flex-wrap', isSimple ? 'gap-2' : 'gap-3 pt-1')}
        >
          {value.map((imageId: string, index: number) =>
            isSimple ? (
              <div
                key={imageId}
                className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900"
              >
                <a
                  href={paths.upload.content('image', imageId)}
                  target="_blank"
                  rel="noreferrer"
                  className="block"
                >
                  <img
                    width={64}
                    height={64}
                    src={paths.upload.content('image', imageId)}
                    alt={altText || t('upload.preview', { index: index + 1 })}
                    className="size-16 object-cover"
                  />
                </a>
                {isInteractive && (
                  <button
                    type="button"
                    disabled={locked}
                    aria-label={t('upload.removeAria', { index: index + 1 })}
                    onClick={() => handleRemove(imageId)}
                    className="absolute top-1 right-1 inline-flex size-5 items-center justify-center rounded-full bg-slate-900/75 text-white transition-colors hover:bg-rose-600 disabled:opacity-50"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            ) : (
              <div
                key={imageId}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900"
              >
                <a
                  href={paths.upload.content('image', imageId)}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden"
                >
                  <img
                    width={96}
                    height={96}
                    src={paths.upload.content('image', imageId)}
                    alt={altText || t('upload.preview', { index: index + 1 })}
                    className="size-24 object-cover transition-transform duration-150 hover:scale-105"
                  />
                </a>
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-2 py-1.5 text-[11px] dark:border-slate-800">
                  <a
                    href={paths.upload.content('image', imageId, true)}
                    className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#C59B27] hover:underline dark:text-slate-300"
                  >
                    <Download className="size-3 shrink-0" />
                    <span>{t('upload.download')}</span>
                  </a>

                  {isInteractive && (
                    <button
                      type="button"
                      disabled={locked}
                      aria-label={t('upload.removeAria', { index: index + 1 })}
                      onClick={() => handleRemove(imageId)}
                      className="inline-flex items-center gap-1 font-medium text-rose-600 hover:text-rose-700 hover:underline disabled:opacity-50"
                    >
                      <Trash2 className="size-3 shrink-0" />
                      <span>{t('upload.remove')}</span>
                    </button>
                  )}
                </div>
              </div>
            ),
          )}
        </div>
      )}

      <div id={`${id}-error`}>
        <Error errorMessage={message} />
      </div>
    </div>
  );
}
