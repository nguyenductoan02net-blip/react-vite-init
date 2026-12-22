import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  optimizeImagesToWebp,
  optimizeImageToWebp,
  toWebpFilename,
} from '@/utils/image-optimization';

interface MockCanvasSetup {
  drawImageMock: ReturnType<typeof vi.fn>;
  toBlobMock: ReturnType<typeof vi.fn>;
  canvasMock: {
    width: number;
    height: number;
    getContext: ReturnType<typeof vi.fn>;
    toBlob: ReturnType<typeof vi.fn>;
  };
}

const mockCanvasElement = (blobToReturn: Blob | null): MockCanvasSetup => {
  const drawImageMock = vi.fn();
  const toBlobMock = vi.fn((callback: (blob: Blob | null) => void) => {
    callback(blobToReturn);
  });
  const canvasMock = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => ({ drawImage: drawImageMock })),
    toBlob: toBlobMock,
  };

  const origCreateElement = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
    if (tagName.toLowerCase() === 'canvas') {
      return canvasMock as unknown as HTMLCanvasElement;
    }
    return origCreateElement(tagName);
  }) as typeof document.createElement);

  return { drawImageMock, toBlobMock, canvasMock };
};

describe('image-optimization', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('toWebpFilename normalizes extensions cleanly', () => {
    expect(toWebpFilename('photo.png')).toBe('photo.webp');
    expect(toWebpFilename('DSC_001.JPG')).toBe('DSC_001.webp');
    expect(toWebpFilename('order.front.jpeg')).toBe('order.front.webp');
    expect(toWebpFilename('noext')).toBe('noext.webp');
    expect(toWebpFilename('already.WEBP')).toBe('already.WEBP');
    expect(toWebpFilename('   ')).toBe('image.webp');
  });

  it('resizes oversized images to maxDimension and converts them to WebP while closing ImageBitmap', async () => {
    const closeMock = vi.fn();
    const bitmapMock = {
      width: 3840,
      height: 2160,
      close: closeMock,
    } as unknown as ImageBitmap;

    vi.stubGlobal(
      'createImageBitmap',
      vi.fn().mockResolvedValueOnce(bitmapMock),
    );
    const webpBlob = new Blob(['webp-data'], { type: 'image/webp' });
    const { drawImageMock, toBlobMock, canvasMock } =
      mockCanvasElement(webpBlob);

    const inputFile = new File(['x'.repeat(5000)], 'receipt.png', {
      type: 'image/png',
      lastModified: 1700000000000,
    });

    const result = await optimizeImageToWebp(inputFile);

    expect(canvasMock.width).toBe(1920);
    expect(canvasMock.height).toBe(1080);
    expect(drawImageMock).toHaveBeenCalledWith(bitmapMock, 0, 0, 1920, 1080);
    expect(toBlobMock).toHaveBeenCalledWith(
      expect.any(Function),
      'image/webp',
      0.82,
    );
    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(result.name).toBe('receipt.webp');
    expect(result.type).toBe('image/webp');
    expect(result.lastModified).toBe(1700000000000);
    expect(result.size).toBe(webpBlob.size);
  });

  it('skips SVG, GIF, and already-WebP images within maxDimension', async () => {
    const createBitmapMock = vi.fn();
    vi.stubGlobal('createImageBitmap', createBitmapMock);

    const svgFile = new File(['<svg/>'], 'icon.svg', { type: 'image/svg+xml' });
    const gifFile = new File(['gif'], 'anim.gif', { type: 'image/gif' });
    expect(await optimizeImageToWebp(svgFile)).toBe(svgFile);
    expect(await optimizeImageToWebp(gifFile)).toBe(gifFile);
    expect(createBitmapMock).not.toHaveBeenCalled();

    const closeMock = vi.fn();
    createBitmapMock.mockResolvedValueOnce({
      width: 1200,
      height: 800,
      close: closeMock,
    });
    const { toBlobMock } = mockCanvasElement(null);
    const webpFile = new File(['webp'], 'already.webp', { type: 'image/webp' });
    expect(await optimizeImageToWebp(webpFile)).toBe(webpFile);
    expect(toBlobMock).not.toHaveBeenCalled();
    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it('falls back to original file when unresized WebP output is larger, toBlob emits non-webp, or decoding fails', async () => {
    const closeMock = vi.fn();
    const createBitmapMock = vi.fn().mockResolvedValue({
      width: 800,
      height: 600,
      close: closeMock,
    });
    vi.stubGlobal('createImageBitmap', createBitmapMock);

    // 1. Larger output than input when scale === 1
    const smallFile = new File(['tiny'], 'small.png', { type: 'image/png' });
    mockCanvasElement(new Blob(['x'.repeat(100)], { type: 'image/webp' }));
    expect(await optimizeImageToWebp(smallFile)).toBe(smallFile);

    vi.restoreAllMocks();

    // 2. Browser canvas does not support WebP (falls back to image/png)
    const mediumFile = new File(['x'.repeat(200)], 'photo.jpg', {
      type: 'image/jpeg',
    });
    mockCanvasElement(new Blob(['png'], { type: 'image/png' }));
    expect(await optimizeImageToWebp(mediumFile)).toBe(mediumFile);

    vi.restoreAllMocks();

    // 3. Decoding fails (both createImageBitmap and fallback Image element fail)
    createBitmapMock.mockRejectedValueOnce(new Error('decode error'));
    const revokeSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-error');
    vi.stubGlobal(
      'Image',
      class MockErrorImage {
        onerror: (() => void) | null = null;
        onload: (() => void) | null = null;
        set src(_value: string) {
          queueMicrotask(() => this.onerror?.());
        }
      },
    );
    mockCanvasElement(new Blob(['webp'], { type: 'image/webp' }));
    const results = await optimizeImagesToWebp([mediumFile]);
    expect(results).toEqual([mediumFile]);
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-error');
  });

  it('resizes portrait images preserving aspect ratio, supports HTMLImageElement fallback, and optimizes mixed batches selectively', async () => {
    // 1. Portrait image 1500x3000 -> 960x1920
    const closeMock = vi.fn();
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn().mockResolvedValueOnce({
        width: 1500,
        height: 3000,
        close: closeMock,
      }),
    );
    const webpBlob = new Blob(['webp-portrait'], { type: 'image/webp' });
    const { canvasMock } = mockCanvasElement(webpBlob);
    const portraitPng = new File(['x'.repeat(5000)], 'portrait.png', {
      type: 'image/png',
    });

    const portraitResult = await optimizeImageToWebp(portraitPng);
    expect(canvasMock.width).toBe(960);
    expect(canvasMock.height).toBe(1920);
    expect(portraitResult.name).toBe('portrait.webp');
    expect(portraitResult.type).toBe('image/webp');
    expect(closeMock).toHaveBeenCalledTimes(1);

    vi.restoreAllMocks();
    vi.unstubAllGlobals();

    // 2. HTMLImageElement fallback when createImageBitmap is unavailable
    vi.stubGlobal('createImageBitmap', undefined);
    const revokeSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-fallback');
    vi.stubGlobal(
      'Image',
      class MockLoadedImage {
        naturalWidth = 2000;
        naturalHeight = 1000;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(_value: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    const fallbackSetup = mockCanvasElement(
      new Blob(['webp-fallback'], { type: 'image/webp' }),
    );
    const fallbackJpg = new File(['x'.repeat(4000)], 'camera.jpg', {
      type: 'image/jpeg',
    });

    const fallbackResult = await optimizeImageToWebp(fallbackJpg);
    expect(fallbackSetup.canvasMock.width).toBe(1920);
    expect(fallbackSetup.canvasMock.height).toBe(960);
    expect(fallbackResult.name).toBe('camera.webp');
    expect(fallbackResult.type).toBe('image/webp');
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-fallback');

    vi.restoreAllMocks();
    vi.unstubAllGlobals();

    // 3. Mixed batch: [PNG, SVG, small WebP] -> only PNG is converted
    const batchBitmapMock = vi
      .fn()
      .mockResolvedValueOnce({ width: 1200, height: 900, close: vi.fn() })
      .mockResolvedValueOnce({ width: 800, height: 600, close: vi.fn() });
    vi.stubGlobal('createImageBitmap', batchBitmapMock);
    mockCanvasElement(new Blob(['webp-small'], { type: 'image/webp' }));

    const pngItem = new File(['x'.repeat(3000)], 'box.png', {
      type: 'image/png',
    });
    const svgItem = new File(['<svg/>'], 'logo.svg', {
      type: 'image/svg+xml',
    });
    const webpItem = new File(['webp'], 'done.webp', { type: 'image/webp' });

    const batchResults = await optimizeImagesToWebp([
      pngItem,
      svgItem,
      webpItem,
    ]);
    expect(batchResults[0]?.name).toBe('box.webp');
    expect(batchResults[0]?.type).toBe('image/webp');
    expect(batchResults[1]).toBe(svgItem);
    expect(batchResults[2]).toBe(webpItem);
  });
});
