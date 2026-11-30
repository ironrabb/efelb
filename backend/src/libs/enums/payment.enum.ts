export enum PaymentMethod {
  TOSS = "TOSS", // Korea, KRW
  PAYPAL = "PAYPAL", // USD (PayPal does not support KRW)
  PAYME = "PAYME", // Uzbekistan, UZS (amount in tiyin)
}

export enum PaymentStatus {
  PENDING = "PENDING", // created, buyer is in the provider's window
  PAID = "PAID",
  CANCELED = "CANCELED",
  FAILED = "FAILED",
}
