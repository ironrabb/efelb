import { ObjectId } from "mongoose";
import { PaymentMethod, PaymentStatus } from "../enums/payment.enum";

export interface Payment {
  _id: ObjectId;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentAmount: number; // in paymentCurrency units (KRW, USD, or tiyin for Payme)
  paymentCurrency: "KRW" | "USD" | "UZS";
  orderAmount: number; // order total in KRW when the payment was created
  orderId: ObjectId;
  memberId: ObjectId;
  providerId?: string; // Toss paymentKey / PayPal order id / Payme transaction id
  paidAt?: Date;
  // Payme Merchant API bookkeeping
  paymeState?: number;
  paymeTime?: number;
  paymeCreateTime?: number;
  paymePerformTime?: number;
  paymeCancelTime?: number;
  paymeReason?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentInput {
  orderId: string;
  paymentMethod: PaymentMethod;
}

export interface TossConfirmInput {
  paymentKey: string;
  orderId: string; // our Payment _id (sent to Toss as orderId)
  amount: number;
}
