import axios from "axios";
import { serverApi } from "../../lib/config";
import { PaymentMethod } from "../../lib/enums/payment.enum";
import { Payment, PaymentConfig, PaymentStart } from "../../lib/types/payment";

class PaymentService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getConfig(): Promise<PaymentConfig> {
    try {
      const result = await axios.get(`${this.path}/payment/config`);
      return result.data;
    } catch (err) {
      console.log("Error, getConfig:", err);
      throw err;
    }
  }

  /** The backend computes the amount from the order; we only say which order and how. */
  public async createPayment(orderId: string, paymentMethod: PaymentMethod): Promise<PaymentStart> {
    try {
      const url = `${this.path}/payment/create`;
      const result = await axios.post(url, { orderId, paymentMethod }, { withCredentials: true });
      console.log("createPayment:", result);
      return result.data;
    } catch (err) {
      console.log("Error, createPayment:", err);
      throw err;
    }
  }

  public async confirmToss(input: { paymentKey: string; orderId: string; amount: number }): Promise<Payment> {
    try {
      const url = `${this.path}/payment/toss/confirm`;
      const result = await axios.post(url, input, { withCredentials: true });
      console.log("confirmToss:", result);
      return result.data;
    } catch (err) {
      console.log("Error, confirmToss:", err);
      throw err;
    }
  }

  public async capturePaypal(paymentId: string): Promise<Payment> {
    try {
      const url = `${this.path}/payment/paypal/capture`;
      const result = await axios.post(url, { paymentId }, { withCredentials: true });
      console.log("capturePaypal:", result);
      return result.data;
    } catch (err) {
      console.log("Error, capturePaypal:", err);
      throw err;
    }
  }
}

export default PaymentService;
