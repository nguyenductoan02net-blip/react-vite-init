export enum EUploadFolder {
  PACKAGES_ITEMS = 'packages-item',
}

export enum EStorageProvider {
  LOCAL = 'LOCAL',
  S3 = 'S3',
}

export enum EUploadStatus {
  TEMP = 'TEMP',
  ACTIVE = 'ACTIVE',
}

export enum EUploadModuleType {
  ORDER = 'ORDER',
  ORDER_FEE = 'ORDER_FEE',
  ORDER_ADDRESS = 'ORDER_ADDRESS',
  ORDER_PACKAGE = 'ORDER_PACKAGE',
  ORDER_PICKUP = 'ORDER_PICKUP',
  USER = 'USER',
}

export enum EImageType {
  ADDRESS_SEND_PHOTO = 'ADDRESS_SEND_PHOTO', // hình gửi
  PAYMENT_RECEIPT = 'PAYMENT_RECEIPT', // hoá đơn thanh toán
  ADDRESS_RECEIVE_PHOTO = 'ADDRESS_RECEIVE_PHOTO',
  PACKAGE_PHOTO = 'PACKAGE_PHOTO',
  PICKUP_PROOF = 'PICKUP_PROOF',
  AVATAR = 'AVATAR',
  OTHER = 'OTHER',
}

export enum EDocumentType {
  PAYMENT_PROOF = 'PAYMENT_PROOF',
  INVOICE = 'INVOICE',
  CUSTOMS_DECLARATION = 'CUSTOMS_DECLARATION',
  AWB = 'AWB',
  OTHER = 'OTHER',
}
