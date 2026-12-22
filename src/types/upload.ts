import type {
  EDocumentType,
  EImageType,
  EStorageProvider,
  EUploadModuleType,
  EUploadStatus,
} from '@/constants/enums/upload.enum';

interface UploadRecord {
  id: string;
  module_id: string | null;
  module_type: EUploadModuleType;
  file_name: string;
  original_name: string | null;
  file_extension: string | null;
  mime_type: string | null;
  file_size: number;
  file_url: string | null;
  storage_provider: EStorageProvider | null;
  status: EUploadStatus;
  created_by: string | null;
  created_at: string | null;
}

export interface InternalImage extends UploadRecord {
  image_type: EImageType;
  alt_text: string | null;
}

export interface InternalDocument extends UploadRecord {
  document_type: EDocumentType;
}
