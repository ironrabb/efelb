import mongoose, { Schema } from "mongoose";
import { PaymentMethod, PaymentStatus } from "../libs/enums/payment.enum";

const paymentSchema = new Schema(
  {
    paymentMethod: {
      type: String,
      enum: PaymentMethod,
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: PaymentStatus,
      default: PaymentStatus.PENDING,
      index: true,
    },

    paymentAmount: {
      type: Number,
      required: true,
    },

    paymentCurrency: {
      type: String,
      enum: ["KRW", "USD", "UZS"],
      required: true,
    },

    orderAmount: {
      type: Number,
      required: true,
    },

    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    providerId: {
      type: String,
      index: { sparse: true },
    },

    paidAt: { type: Date },

    // Payme Merchant API transaction fields (ms timestamps, 0 = not set)
    paymeState: { type: Number },
    paymeTime: { type: Number },
    paymeCreateTime: { type: Number, default: 0 },
    paymePerformTime: { type: Number, default: 0 },
    paymeCancelTime: { type: Number, default: 0 },
    paymeReason: { type: Number, default: null },
  },
  { timestamps: true, collection: "payments" },
);

export default mongoose.model("Payment", paymentSchema);
