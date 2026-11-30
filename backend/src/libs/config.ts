import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} is required`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3003),
  mongoUrl: required("MONGO_URL"),
  secretToken: required("SECRET_TOKEN"),
  sessionSecret: required("SESSION_SECRET"),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB ?? 5),
  /** Payment providers (test/sandbox by default). A method is offered only when its keys are set. */
  payments: {
    siteUrl: process.env.SITE_URL ?? "http://localhost:3001", // where Payme sends the buyer back
    toss: {
      clientKey: process.env.TOSS_CLIENT_KEY ?? "",
      secretKey: process.env.TOSS_SECRET_KEY ?? "",
      apiBase: process.env.TOSS_API_BASE ?? "https://api.tosspayments.com",
    },
    paypal: {
      clientId: process.env.PAYPAL_CLIENT_ID ?? "",
      secret: process.env.PAYPAL_CLIENT_SECRET ?? "",
      apiBase: process.env.PAYPAL_API_BASE ?? "https://api-m.sandbox.paypal.com",
    },
    payme: {
      merchantId: process.env.PAYME_MERCHANT_ID ?? "",
      key: process.env.PAYME_KEY ?? "",
      checkoutUrl: process.env.PAYME_CHECKOUT_URL ?? "https://test.paycom.uz",
    },
  },
};

export const AUTH_TIMER = 24; // hours
export const DELIVERY_FEE = 3000; // ₩ per florist order
export const FREE_DELIVERY_FROM = 50000; // ₩
export const MORGAN_FORMAT = `:method :url :response-time [:status] \n`;

export const shapeIntoMongooseObjectId = (target: any) => {
  return typeof target === "string"
    ? new mongoose.Types.ObjectId(target)
    : target;
};

export const isValidId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.isValidObjectId(id);

/** Trust-boundary check: blocks objects like {$gt: ""} reaching Mongo queries. */
export const isText = (value: unknown, max = 200): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;
