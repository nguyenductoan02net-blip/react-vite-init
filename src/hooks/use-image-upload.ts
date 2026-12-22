import { useMutation } from '@tanstack/react-query';

import { paths } from '@/config/paths';
import type {
  EImageType,
  EUploadModuleType,
} from '@/constants/enums/upload.enum';
import { api } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type { InternalImage } from '@/types/upload';
import { optimizeImagesToWebp } from '@/utils/image-optimization';

export function useImageUpload(
  moduleType: EUploadModuleType,
  imageType: EImageType,
  module_id?: string,
  altText?: string,
) {
  return useMutation({
    mutationKey: ['image-upload', moduleType, imageType],
    mutationFn: async (files: File[]) => {
      const optimizedFiles = await optimizeImagesToWebp(files);
      const body = new FormData();
      body.set('module_type', moduleType);
      body.set('image_type', imageType);
      if (module_id) body.set('module_id', module_id);
      if (altText) body.set('alt_text', altText);
      for (const file of optimizedFiles) body.append('files', file);
      const response = await api.post<unknown, ApiResponse<InternalImage[]>>(
        paths.upload.image,
        body,
      );
      return response.data;
    },
  });
}
