import { PaymentMethod, PaymentStatus } from "../enums/payment.enum";

export interface Payment {
  _id: string;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  paymentAmount: number;
  paymentCurrency: "KRW" | "USD" | "UZS";
  paidAt?: Date;
}

/** GET /payment/config — a method is null/false until its keys are set on the backend. */
export interface PaymentConfig {
  toss: { clientKey: string } | null;
  paypal: { clientId: string } | null;
  payme: boolean;
  rates: { USD: number; UZS: number } | null;
}

/** POST /payment/create */
export interface PaymentStart {
  paymentId: string;
  paymentMethod: PaymentMethod;
  amount: number;
  currency: "KRW" | "USD" | "UZS";
  orderName: string;
  paypalOrderId?: string;
  checkoutUrl?: string;
}
