import { useMutation } from '@tanstack/react-query';

import { paths } from '@/config/paths';
import type {
  EDocumentType,
  EUploadModuleType,
} from '@/constants/enums/upload.enum';
import { api } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type { InternalDocument } from '@/types/upload';

export function useDocumentUpload(
  moduleType: EUploadModuleType,
  documentType: EDocumentType,
) {
  return useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData();
      body.set('module_type', moduleType);
      body.set('document_type', documentType);
      body.set('file', file);
      const response = await api.post<unknown, ApiResponse<InternalDocument>>(
        paths.upload.document,
        body,
      );
      return response.data;
    },
  });
}
