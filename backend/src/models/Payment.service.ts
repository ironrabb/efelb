import { timingSafeEqual } from "node:crypto";
import PaymentModel from "../schema/Payment.model";
import OrderModel from "../schema/Order.model";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { config, isValidId, shapeIntoMongooseObjectId } from "../libs/config";
import { Member } from "../libs/types/member";
import { Payment, PaymentInput, TossConfirmInput } from "../libs/types/payment";
import { T } from "../libs/types/common";
import { PaymentMethod, PaymentStatus } from "../libs/enums/payment.enum";
import { OrderStatus } from "../libs/enums/order.enum";

const { toss, paypal, payme, siteUrl } = config.payments;
const PAYME_TIMEOUT = 43_200_000; // 12 hours, Payme Merchant API rule
const TIMEOUT_MS = 10_000;

/** Payme JSON-RPC error with the localized message shape Payme expects. */
class PaymeError extends Error {
  constructor(
    public readonly code: number,
    public readonly en: string,
    public readonly data?: string,
  ) {
    super(en);
  }
}
const PAYME_TEXT: Record<number, { ru: string; uz: string }> = {
  [-32504]: { ru: "Недостаточно привилегий для выполнения метода", uz: "Usulni bajarish uchun huquq yetarli emas" },
  [-32600]: { ru: "Неверный запрос", uz: "Noto'g'ri so'rov" },
  [-32601]: { ru: "Метод не найден", uz: "Usul topilmadi" },
  [-31001]: { ru: "Неверная сумма", uz: "Noto'g'ri summa" },
  [-31003]: { ru: "Транзакция не найдена", uz: "Tranzaksiya topilmadi" },
  [-31007]: { ru: "Заказ выполнен. Невозможно отменить транзакцию", uz: "Buyurtma bajarilgan. Tranzaksiyani bekor qilib bo'lmaydi" },
  [-31008]: { ru: "Невозможно выполнить операцию", uz: "Amalni bajarib bo'lmaydi" },
  [-31050]: { ru: "Заказ не найден", uz: "Buyurtma topilmadi" },
  [-31051]: { ru: "Заказ уже оплачивается или оплачен", uz: "Buyurtma to'lanmoqda yoki to'langan" },
};

type Rates = { at: number; USD: number; UZS: number };
let rateCache: Rates | null = null;

class PaymentService {
  private readonly paymentModel;
  private readonly orderModel;

  constructor() {
    this.paymentModel = PaymentModel;
    this.orderModel = OrderModel;
  }

  /** KRW → USD / UZS from open.er-api.com (updates daily; cached for an hour). */
  private async getRates(): Promise<Rates> {
    if (rateCache && Date.now() - rateCache.at < 3_600_000) return rateCache;
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/KRW", { signal: AbortSignal.timeout(TIMEOUT_MS) });
      const data = await res.json();
      if (data.result !== "success" || !(data.rates?.USD > 0) || !(data.rates?.UZS > 0)) throw new Error("bad rates");
      rateCache = { at: Date.now(), USD: data.rates.USD, UZS: data.rates.UZS };
      return rateCache;
    } catch (err) {
      console.log("Error, getRates:", err);
      if (rateCache) return rateCache; // stale rate is better than no payment
      throw new Errors(HttpCode.INTERNAL_SERVER_ERROR, Message.RATE_UNAVAILABLE);
    }
  }

  private async isOrderPaid(orderId: unknown): Promise<boolean> {
    return Boolean(await this.paymentModel.exists({ orderId, paymentStatus: PaymentStatus.PAID }).exec());
  }

  /** SPA: which methods are set up + today's rates (for showing USD / UZS amounts). */
  public async getConfig(): Promise<T> {
    let rates: Omit<Rates, "at"> | null = null;
    try {
      const { USD, UZS } = await this.getRates();
      rates = { USD, UZS };
    } catch {}
    return {
      toss: toss.clientKey && toss.secretKey ? { clientKey: toss.clientKey } : null,
      paypal: paypal.clientId && paypal.secret ? { clientId: paypal.clientId } : null,
      payme: Boolean(payme.merchantId && payme.key),
      rates,
    };
  }

  /** SPA: start a payment for one confirmed order. Amount always comes from the DB order. */
  public async createPayment(member: Member, input: PaymentInput): Promise<T> {
    const method = input?.paymentMethod;
    if (!isValidId(input?.orderId) || !Object.values(PaymentMethod).includes(method))
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const configured =
      (method === PaymentMethod.TOSS && toss.clientKey && toss.secretKey) ||
      (method === PaymentMethod.PAYPAL && paypal.clientId && paypal.secret) ||
      (method === PaymentMethod.PAYME && payme.merchantId && payme.key);
    if (!configured) throw new Errors(HttpCode.BAD_REQUEST, Message.METHOD_NOT_CONFIGURED);

    const order = await this.orderModel
      .findOne({ _id: shapeIntoMongooseObjectId(input.orderId), memberId: shapeIntoMongooseObjectId(member._id) })
      .lean()
      .exec();
    if (!order) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    if (order.orderStatus !== OrderStatus.PROCESS) throw new Errors(HttpCode.BAD_REQUEST, Message.NOT_PAYABLE);
    if (await this.isOrderPaid(order._id)) throw new Errors(HttpCode.BAD_REQUEST, Message.ALREADY_PAID);

    const krw = order.orderTotal;
    let amount = krw;
    let currency: Payment["paymentCurrency"] = "KRW";
    if (method === PaymentMethod.PAYPAL) {
      const { USD } = await this.getRates();
      amount = Math.max(0.01, Math.round(krw * USD * 100) / 100);
      currency = "USD";
    } else if (method === PaymentMethod.PAYME) {
      const { UZS } = await this.getRates();
      amount = Math.round(krw * UZS * 100); // tiyin
      currency = "UZS";
    }

    const payment = await this.paymentModel.create({
      paymentMethod: method,
      paymentAmount: amount,
      paymentCurrency: currency,
      orderAmount: krw,
      orderId: order._id,
      memberId: order.memberId,
    });
    const paymentId = String(payment._id);
    const orderName = `EfelB order #${String(order._id).slice(-6).toUpperCase()}`;
    const result: T = { paymentId, paymentMethod: method, amount, currency, orderName };

    if (method === PaymentMethod.PAYPAL) {
      try {
        const data = await this.paypalRequest("/v2/checkout/orders", {
          intent: "CAPTURE",
          purchase_units: [
            { reference_id: paymentId, description: orderName, amount: { currency_code: "USD", value: amount.toFixed(2) } },
          ],
        });
        if (!data.id) throw new Error("no PayPal order id");
        payment.providerId = data.id;
        await payment.save();
        result.paypalOrderId = data.id;
      } catch (err) {
        console.log("Error, model:createPayment(PayPal):", err);
        payment.paymentStatus = PaymentStatus.FAILED;
        await payment.save();
        throw new Errors(HttpCode.BAD_REQUEST, Message.PAYMENT_FAILED);
      }
    }
    if (method === PaymentMethod.PAYME) {
      const params = `m=${payme.merchantId};ac.order_id=${paymentId};a=${amount};l=en;c=${siteUrl}/payments`;
      result.checkoutUrl = `${payme.checkoutUrl}/${Buffer.from(params).toString("base64")}`;
    }
    return result;
  }

  /** SPA: Toss redirected back with paymentKey — approve it with our secret key, then mark PAID. */
  public async confirmToss(member: Member, input: TossConfirmInput): Promise<Payment> {
    if (!isValidId(input?.orderId) || typeof input.paymentKey !== "string" || !input.paymentKey || input.paymentKey.length > 200)
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    // PENDING → FAILED first works as a lock: the same payment can't be confirmed twice in parallel.
    const payment = await this.paymentModel
      .findOneAndUpdate(
        {
          _id: shapeIntoMongooseObjectId(input.orderId),
          memberId: shapeIntoMongooseObjectId(member._id),
          paymentMethod: PaymentMethod.TOSS,
          paymentStatus: PaymentStatus.PENDING,
        },
        { $set: { paymentStatus: PaymentStatus.FAILED } },
        { new: true },
      )
      .exec();
    if (!payment) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    if (Number(input.amount) !== payment.paymentAmount) throw new Errors(HttpCode.BAD_REQUEST, Message.PAYMENT_FAILED);
    // shortcut: two different payments of one order confirmed at the same second could both charge; add a refund path if that ever shows up.
    if (await this.isOrderPaid(payment.orderId)) throw new Errors(HttpCode.BAD_REQUEST, Message.ALREADY_PAID);

    try {
      const res = await fetch(`${toss.apiBase}/v1/payments/confirm`, {
        method: "POST",
        headers: {
          Authorization: "Basic " + Buffer.from(toss.secretKey + ":").toString("base64"),
          "Content-Type": "application/json",
          "Idempotency-Key": String(payment._id),
        },
        body: JSON.stringify({ paymentKey: input.paymentKey, orderId: String(payment._id), amount: payment.paymentAmount }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const data = await res.json();
      if (!res.ok || data.status !== "DONE" || data.totalAmount !== payment.paymentAmount) {
        console.log("Error, model:confirmToss:", res.status, data?.code, data?.message);
        throw new Errors(HttpCode.BAD_REQUEST, Message.PAYMENT_FAILED);
      }
      payment.set({ paymentStatus: PaymentStatus.PAID, providerId: input.paymentKey, paidAt: new Date() });
      return (await payment.save()) as unknown as Payment;
    } catch (err) {
      if (err instanceof Errors) throw err;
      console.log("Error, model:confirmToss:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.PAYMENT_FAILED);
    }
  }

  private async paypalRequest(path: string, body?: T): Promise<T> {
    const tokenRes = await fetch(`${paypal.apiBase}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${paypal.clientId}:${paypal.secret}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || !token.access_token) throw new Error(`PayPal auth failed: ${tokenRes.status}`);

    const res = await fetch(`${paypal.apiBase}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`PayPal ${path} failed: ${res.status} ${data?.name ?? ""}`);
    return data;
  }

  /** SPA: buyer approved in the PayPal popup — capture on PayPal's side and check the amount. */
  public async capturePaypal(member: Member, input: { paymentId?: string }): Promise<Payment> {
    if (!isValidId(input?.paymentId)) throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const payment = await this.paymentModel
      .findOneAndUpdate(
        {
          _id: shapeIntoMongooseObjectId(input.paymentId),
          memberId: shapeIntoMongooseObjectId(member._id),
          paymentMethod: PaymentMethod.PAYPAL,
          paymentStatus: PaymentStatus.PENDING,
          providerId: { $exists: true },
        },
        { $set: { paymentStatus: PaymentStatus.FAILED } },
        { new: true },
      )
      .exec();
    if (!payment) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    if (await this.isOrderPaid(payment.orderId)) throw new Errors(HttpCode.BAD_REQUEST, Message.ALREADY_PAID);

    try {
      const data = await this.paypalRequest(`/v2/checkout/orders/${encodeURIComponent(payment.providerId!)}/capture`);
      const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
      const ok =
        data.status === "COMPLETED" &&
        capture?.status === "COMPLETED" &&
        capture.amount?.currency_code === "USD" &&
        Number(capture.amount?.value) === payment.paymentAmount;
      if (!ok) throw new Error(`PayPal capture not completed: ${data.status}/${capture?.status}`);
      payment.set({ paymentStatus: PaymentStatus.PAID, paidAt: new Date() });
      return (await payment.save()) as unknown as Payment;
    } catch (err) {
      console.log("Error, model:capturePaypal:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.PAYMENT_FAILED);
    }
  }

  /* ===================== PAYME MERCHANT API (JSON-RPC, called by Payme) ===================== */

  /** Returns the full JSON-RPC response; Payme always expects HTTP 200. */
  public async paymeRpc(authorization: string | undefined, body: T): Promise<T> {
    const id = body?.id ?? null;
    try {
      if (!this.paymeAuthorized(authorization)) throw new PaymeError(-32504, "Insufficient privileges");
      if (typeof body?.method !== "string" || typeof body.params !== "object" || body.params === null)
        throw new PaymeError(-32600, "Invalid request");

      const p = body.params;
      let result: T;
      switch (body.method) {
        case "CheckPerformTransaction":
          await this.paymeFindPayable(p.account, p.amount);
          result = { allow: true };
          break;
        case "CreateTransaction":
          result = await this.paymeCreate(p);
          break;
        case "PerformTransaction":
          result = await this.paymePerform(p.id);
          break;
        case "CancelTransaction":
          result = await this.paymeCancel(p.id, p.reason);
          break;
        case "CheckTransaction": {
          const t = await this.paymeByTransaction(p.id);
          result = {
            create_time: t.paymeCreateTime,
            perform_time: t.paymePerformTime,
            cancel_time: t.paymeCancelTime,
            transaction: String(t._id),
            state: t.paymeState,
            reason: t.paymeReason ?? null,
          };
          break;
        }
        case "GetStatement":
          result = await this.paymeStatement(p.from, p.to);
          break;
        default:
          throw new PaymeError(-32601, "Method not found", body.method);
      }
      return { result, id };
    } catch (err) {
      const e = err instanceof PaymeError ? err : new PaymeError(-32400, "System error");
      if (!(err instanceof PaymeError)) console.log("Error, model:paymeRpc:", err);
      const text = PAYME_TEXT[e.code] ?? { ru: e.en, uz: e.en };
      return { error: { code: e.code, message: { ...text, en: e.en }, data: e.data }, id };
    }
  }

  private paymeAuthorized(header?: string): boolean {
    if (!payme.key || !header?.startsWith("Basic ")) return false;
    const decoded = Buffer.from(header.slice(6), "base64").toString();
    const given = Buffer.from(decoded.slice(decoded.indexOf(":") + 1)); // login is "Paycom", the key is what matters
    const expected = Buffer.from(payme.key);
    return given.length === expected.length && timingSafeEqual(given, expected);
  }

  /** Payment that Payme may charge: ours, PAYME, PENDING, order still payable, exact amount. */
  private async paymeFindPayable(account: T, amount: unknown) {
    const paymentId = account?.order_id;
    if (!isValidId(paymentId)) throw new PaymeError(-31050, "Order not found", "order_id");
    const payment = await this.paymentModel
      .findOne({ _id: shapeIntoMongooseObjectId(paymentId), paymentMethod: PaymentMethod.PAYME })
      .exec();
    if (!payment || payment.paymentStatus !== PaymentStatus.PENDING) throw new PaymeError(-31050, "Order not found", "order_id");
    if (amount !== payment.paymentAmount) throw new PaymeError(-31001, "Invalid amount");

    const order = await this.orderModel.findById(payment.orderId).lean().exec();
    if (!order || order.orderStatus !== OrderStatus.PROCESS || (await this.isOrderPaid(payment.orderId)))
      throw new PaymeError(-31051, "Order is already paid or not payable", "order_id");
    return payment;
  }

  private async paymeByTransaction(transactionId: unknown) {
    if (typeof transactionId !== "string" || !transactionId) throw new PaymeError(-31003, "Transaction not found");
    const payment = await this.paymentModel
      .findOne({ providerId: transactionId, paymentMethod: PaymentMethod.PAYME })
      .exec();
    if (!payment) throw new PaymeError(-31003, "Transaction not found");
    return payment;
  }

  /** A created (state 1) transaction older than 12 h is cancelled with reason 4. */
  private async paymeExpireIfNeeded(payment: InstanceType<typeof PaymentModel>): Promise<boolean> {
    if (payment.paymeState === 1 && Date.now() - (payment.paymeCreateTime ?? 0) > PAYME_TIMEOUT) {
      payment.set({ paymeState: -1, paymeReason: 4, paymeCancelTime: Date.now(), paymentStatus: PaymentStatus.CANCELED });
      await payment.save();
      return true;
    }
    return false;
  }

  private async paymeCreate(p: T): Promise<T> {
    // Repeated CreateTransaction with the same id must return the same answer.
    const existing = await this.paymentModel
      .findOne({ providerId: p?.id, paymentMethod: PaymentMethod.PAYME })
      .exec();
    if (existing) {
      if (existing.paymeState !== 1 || (await this.paymeExpireIfNeeded(existing)))
        throw new PaymeError(-31008, "Transaction cannot be performed");
      return { create_time: existing.paymeCreateTime, transaction: String(existing._id), state: existing.paymeState };
    }
    if (typeof p?.id !== "string" || !p.id || typeof p.time !== "number")
      throw new PaymeError(-32600, "Invalid request");

    const payment = await this.paymeFindPayable(p.account, p.amount);
    if (payment.providerId) throw new PaymeError(-31051, "Order is already being paid", "order_id"); // another Payme transaction holds it

    payment.set({ providerId: p.id, paymeState: 1, paymeTime: p.time, paymeCreateTime: Date.now() });
    await payment.save();
    return { create_time: payment.paymeCreateTime, transaction: String(payment._id), state: 1 };
  }

  private async paymePerform(transactionId: unknown): Promise<T> {
    const payment = await this.paymeByTransaction(transactionId);
    if (payment.paymeState === 2)
      return { transaction: String(payment._id), perform_time: payment.paymePerformTime, state: 2 };
    if (payment.paymeState !== 1 || (await this.paymeExpireIfNeeded(payment)))
      throw new PaymeError(-31008, "Transaction cannot be performed");
    if (await this.isOrderPaid(payment.orderId)) throw new PaymeError(-31008, "Order is already paid");

    payment.set({ paymeState: 2, paymePerformTime: Date.now(), paymentStatus: PaymentStatus.PAID, paidAt: new Date() });
    await payment.save();
    return { transaction: String(payment._id), perform_time: payment.paymePerformTime, state: 2 };
  }

  private async paymeCancel(transactionId: unknown, reason: unknown): Promise<T> {
    const payment = await this.paymeByTransaction(transactionId);
    if (payment.paymeState === 1) {
      payment.set({ paymeState: -1, paymeCancelTime: Date.now(), paymeReason: Number(reason) || null, paymentStatus: PaymentStatus.CANCELED });
      await payment.save();
    } else if (payment.paymeState === 2) {
      const order = await this.orderModel.findById(payment.orderId).lean().exec();
      if (order?.orderStatus === OrderStatus.FINISH) throw new PaymeError(-31007, "Order is completed, cannot cancel");
      payment.set({ paymeState: -2, paymeCancelTime: Date.now(), paymeReason: Number(reason) || null, paymentStatus: PaymentStatus.CANCELED });
      await payment.save();
    }
    // Already cancelled (-1 / -2): same answer as the first cancel.
    return { transaction: String(payment._id), cancel_time: payment.paymeCancelTime, state: payment.paymeState };
  }

  private async paymeStatement(from: unknown, to: unknown): Promise<T> {
    if (typeof from !== "number" || typeof to !== "number") throw new PaymeError(-32600, "Invalid request");
    const list = await this.paymentModel
      .find({ paymentMethod: PaymentMethod.PAYME, paymeTime: { $gte: from, $lte: to } })
      .sort({ paymeTime: 1 })
      .lean()
      .exec();
    return {
      transactions: list.map((t) => ({
        id: t.providerId,
        time: t.paymeTime,
        amount: t.paymentAmount,
        account: { order_id: String(t._id) },
        create_time: t.paymeCreateTime,
        perform_time: t.paymePerformTime,
        cancel_time: t.paymeCancelTime,
        transaction: String(t._id),
        state: t.paymeState,
        reason: t.paymeReason ?? null,
      })),
    };
  }
}

export default PaymentService;
