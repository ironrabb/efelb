export enum ProductStatus {
  PENDING = "PENDING", // waiting for admin review
  PROCESS = "PROCESS", // visible in the shop
  PAUSE = "PAUSE", // hidden by the seller
  BLOCK = "BLOCK", // hidden by the admin
  DELETE = "DELETE",
}

export enum ProductCollection {
  BOUQUET = "BOUQUET",
  ROSE = "ROSE",
  TULIP = "TULIP",
  PEONY = "PEONY",
  LILY = "LILY",
  ORCHID = "ORCHID",
  PLANT = "PLANT",
  OTHER = "OTHER",
}

export enum ProductSize {
  SMALL = "SMALL",
  NORMAL = "NORMAL",
  LARGE = "LARGE",
}
