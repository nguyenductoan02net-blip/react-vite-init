import '@testing-library/jest-dom/vitest';

import { Controller, useForm, useWatch } from 'react-hook-form';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { paths } from '@/config/paths';
import {
  EDocumentType,
  EImageType,
  EUploadModuleType,
} from '@/constants/enums/upload.enum';
import { api } from '@/lib/api-client';
import { useNotifications } from '@/components/ui/notifications';
import { DocumentUpload } from '@/components/ui/upload/document-upload';
import { ImageUpload } from '@/components/ui/upload/image-upload';

function UploadForm() {
  const { control } = useForm<{ images: string[]; document: string | null }>({
    defaultValues: { images: ['old'], document: null },
  });
  const values = useWatch({ control });
  return (
    <>
      <Controller
        control={control}
        name="images"
        render={({ field }) => (
          <ImageUpload
            {...field}
            label="Images"
            moduleType={EUploadModuleType.ORDER}
            imageType={EImageType.OTHER}
          />
        )}
      />
      <Controller
        control={control}
        name="document"
        render={({ field }) => (
          <DocumentUpload
            {...field}
            label="Document"
            moduleType={EUploadModuleType.ORDER}
            documentType={EDocumentType.INVOICE}
          />
        )}
      />
      <output>{JSON.stringify(values)}</output>
    </>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  useNotifications.setState({ notifications: [] });
});

it('renders the stored image and submits multipart uploads into controlled fields', async () => {
  const postSpy = vi
    .spyOn(api, 'post')
    .mockResolvedValueOnce({ data: [{ id: 'new' }] })
    .mockResolvedValueOnce({ data: { id: 'invoice' } });

  render(
    <QueryClientProvider client={new QueryClient()}>
      <UploadForm />
    </QueryClientProvider>,
  );
  expect(screen.getByRole('img')).toHaveAttribute(
    'src',
    paths.upload.content('image', 'old'),
  );
  const image = new File(['image'], 'sample.png');
  fireEvent.change(screen.getByLabelText('Images'), {
    target: { files: Array(11).fill(image) },
  });
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(postSpy).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText('Images'), {
    target: { files: [image] },
  });
  await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(2));

  const document = new File(['pdf'], 'sample.pdf');
  fireEvent.change(screen.getByLabelText('Document'), {
    target: { files: [document] },
  });
  await screen.findByText(
    JSON.stringify({ images: ['old', 'new'], document: 'invoice' }),
  );

  for (const [index, kind, key, file] of [
    [0, 'image', 'files', image],
    [1, 'document', 'file', document],
  ] as const) {
    const [url, body] = postSpy.mock.calls[index];
    expect(url).toBe('/internal/' + kind);
    expect(body).toBeInstanceOf(FormData);
    const formData = body as FormData;
    expect(formData.get(key)).toEqual(file);
    expect(formData.get('module_type')).toBe('ORDER');
    expect(formData.get(kind + '_type')).toBe(
      index === 0 ? 'OTHER' : 'INVOICE',
    );
  }
});

it('exposes the document download in read-only mode', () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DocumentUpload
        readOnly
        value="existing"
        moduleType={EUploadModuleType.ORDER}
        documentType={EDocumentType.OTHER}
      />
    </QueryClientProvider>,
  );
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  expect(
    screen.getAllByRole('link').map((link) => link.getAttribute('href')),
  ).toEqual([
    paths.upload.content('document', 'existing'),
    paths.upload.content('document', 'existing', true),
  ]);
});

it('supports dropzone (default) drag-drop and simple compact variant', async () => {
  vi.spyOn(api, 'post').mockResolvedValueOnce({ data: [{ id: 'dropped-1' }] });

  const onDropzoneChange = vi.fn();
  const { rerender } = render(
    <QueryClientProvider client={new QueryClient()}>
      <ImageUpload
        label="Address Photos"
        value={[]}
        onChange={onDropzoneChange}
        moduleType={EUploadModuleType.ORDER_ADDRESS}
        imageType={EImageType.ADDRESS_SEND_PHOTO}
      />
    </QueryClientProvider>,
  );

  expect(
    screen.getByText('Kéo thả ảnh vào đây để tải lên'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Dung lượng tối đa: 50 MB / ảnh · Tối đa 10 ảnh mỗi lần'),
  ).toBeInTheDocument();

  const file = new File(['photo'], 'photo.png', { type: 'image/png' });
  const dropzone = screen.getByRole('button', {
    name: /Kéo thả ảnh vào đây để tải lên/i,
  });
  fireEvent.drop(dropzone, {
    dataTransfer: { files: [file] },
  });

  await waitFor(() =>
    expect(onDropzoneChange).toHaveBeenCalledWith(['dropped-1']),
  );

  rerender(
    <QueryClientProvider client={new QueryClient()}>
      <ImageUpload
        variant="simple"
        label="Compact Photos"
        value={['dropped-1']}
        onChange={onDropzoneChange}
        moduleType={EUploadModuleType.ORDER_ADDRESS}
        imageType={EImageType.ADDRESS_RECEIVE_PHOTO}
      />
    </QueryClientProvider>,
  );

  expect(
    screen.queryByText('Kéo thả ảnh vào đây để tải lên'),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /Chọn ảnh tải lên/i }),
  ).toBeInTheDocument();
  expect(screen.getByRole('img')).toHaveAttribute(
    'src',
    paths.upload.content('image', 'dropped-1'),
  );
});

it('displays exact API error messages when uploads fail', async () => {
  vi.spyOn(api, 'post')
    .mockRejectedValueOnce(new Error('image_type must be a valid enum value'))
    .mockRejectedValueOnce(new Error('Unsupported document format'));

  const onImageChange = vi.fn();
  const onDocChange = vi.fn();

  render(
    <QueryClientProvider client={new QueryClient()}>
      <>
        <ImageUpload
          label="Address Photos"
          value={[]}
          onChange={onImageChange}
          moduleType={EUploadModuleType.ORDER_ADDRESS}
          imageType={EImageType.ADDRESS_SEND_PHOTO}
        />
        <DocumentUpload
          label="Order Document"
          value={null}
          onChange={onDocChange}
          moduleType={EUploadModuleType.ORDER}
          documentType={EDocumentType.INVOICE}
        />
      </>
    </QueryClientProvider>,
  );

  const photo = new File(['bad'], 'bad.png', { type: 'image/png' });
  fireEvent.change(screen.getByLabelText('Address Photos'), {
    target: { files: [photo] },
  });

  expect(
    await screen.findByText('image_type must be a valid enum value'),
  ).toBeInTheDocument();

  const doc = new File(['bad'], 'bad.exe', {
    type: 'application/octet-stream',
  });
  fireEvent.change(screen.getByLabelText('Order Document'), {
    target: { files: [doc] },
  });

  expect(
    await screen.findByText('Unsupported document format'),
  ).toBeInTheDocument();
});

it('supports xlsx drag-and-drop dropzone and displays fileName metadata', async () => {
  vi.spyOn(api, 'post').mockResolvedValueOnce({
    data: { id: 'invoice-xlsx-1', original_name: 'invoice-april.xlsx' },
  });

  const onChange = vi.fn();
  const { rerender } = render(
    <QueryClientProvider client={new QueryClient()}>
      <DocumentUpload
        extension="xlsx"
        label="File Invoice (Excel .xlsx)"
        badgeText="Invoice · .xlsx"
        value={null}
        onChange={onChange}
        moduleType={EUploadModuleType.ORDER_FEE}
        documentType={EDocumentType.INVOICE}
      />
    </QueryClientProvider>,
  );

  expect(screen.getByText('Invoice · .xlsx')).toBeInTheDocument();
  const dropzone = screen.getByRole('button', {
    name: /Kéo thả tệp Excel \(\.xlsx\) vào đây để tải lên/i,
  });

  const xlsxFile = new File(['sheet'], 'invoice-april.xlsx', {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  fireEvent.drop(dropzone, { dataTransfer: { files: [xlsxFile] } });

  await waitFor(() => expect(onChange).toHaveBeenCalledWith('invoice-xlsx-1'));

  rerender(
    <QueryClientProvider client={new QueryClient()}>
      <DocumentUpload
        extension="xlsx"
        label="File Invoice (Excel .xlsx)"
        badgeText="Invoice · .xlsx"
        fileName="invoice-april.xlsx"
        value="invoice-xlsx-1"
        onChange={onChange}
        moduleType={EUploadModuleType.ORDER_FEE}
        documentType={EDocumentType.INVOICE}
      />
    </QueryClientProvider>,
  );

  expect(screen.getByText('invoice-april.xlsx')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Thay tệp/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Gỡ/i })).toBeInTheDocument();
});

it('optimizes uploaded PNG images to WebP before posting FormData when canvas WebP is supported', async () => {
  const closeMock = vi.fn();
  const bitmapMock = {
    width: 2400,
    height: 1800,
    close: closeMock,
  } as unknown as ImageBitmap;
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn().mockResolvedValueOnce(bitmapMock),
  );

  const webpBlob = new Blob(['optimized-webp'], { type: 'image/webp' });
  const origCreateElement = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
    if (tagName.toLowerCase() === 'canvas') {
      return {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage: vi.fn() }),
        toBlob: (cb: (blob: Blob | null) => void) => cb(webpBlob),
      } as unknown as HTMLCanvasElement;
    }
    return origCreateElement(tagName);
  }) as typeof document.createElement);

  const postSpy = vi
    .spyOn(api, 'post')
    .mockResolvedValueOnce({ data: [{ id: 'webp-1' }] });

  const onChange = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ImageUpload
        label="Package Photos"
        value={[]}
        onChange={onChange}
        moduleType={EUploadModuleType.ORDER}
        imageType={EImageType.OTHER}
      />
    </QueryClientProvider>,
  );

  const rawPng = new File(['x'.repeat(2000)], 'package.png', {
    type: 'image/png',
  });
  fireEvent.change(screen.getByLabelText('Package Photos'), {
    target: { files: [rawPng] },
  });

  await waitFor(() => expect(onChange).toHaveBeenCalledWith(['webp-1']));
  const [, body] = postSpy.mock.calls[0];
  const uploadedFile = (body as FormData).get('files') as File;
  expect(uploadedFile).toBeInstanceOf(File);
  expect(uploadedFile.name).toBe('package.webp');
  expect(uploadedFile.type).toBe('image/webp');
  expect(closeMock).toHaveBeenCalledTimes(1);
});
