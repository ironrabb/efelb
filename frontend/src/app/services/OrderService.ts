import axios from "axios";
import { serverApi } from "../../lib/config";
import { CartItem } from "../../lib/types/search";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from "../../lib/types/order";

class OrderService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  private toQuery(input: OrderInquiry): string {
    const params = new URLSearchParams({ page: String(input.page), limit: String(input.limit) });
    if (input.orderStatus) params.set("orderStatus", input.orderStatus);
    return `?${params}`;
  }

  public async createOrder(input: CartItem[]): Promise<Order[]> {
    try {
      // Price is not sent: the backend reads it from the product.
      const orderItems: OrderItemInput[] = input.map((cartItem: CartItem) => ({
        itemQuantity: cartItem.quantity,
        productId: cartItem._id,
      }));

      const url = this.path + "/order/create";
      const result = await axios.post(url, orderItems, { withCredentials: true });
      console.log("createOrder:", result);

      return result.data;
    } catch (err) {
      console.log("Error, createOrder:", err);
      throw err;
    }
  }

  public async getMyOrders(input: OrderInquiry): Promise<Order[]> {
    try {
      const url = `${this.path}/order/all${this.toQuery(input)}`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getMyOrders:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getMyOrders:", err);
      throw err;
    }
  }

  public async getSellerOrders(input: OrderInquiry): Promise<Order[]> {
    try {
      const url = `${this.path}/order/seller${this.toQuery(input)}`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getSellerOrders:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getSellerOrders:", err);
      throw err;
    }
  }

  public async updateOrder(input: OrderUpdateInput): Promise<Order> {
    try {
      const url = `${this.path}/order/update`;
      const result = await axios.post(url, input, { withCredentials: true });
      console.log("updateOrder:", result);

      return result.data;
    } catch (err) {
      console.log("Error, updateOrder:", err);
      throw err;
    }
  }
}

export default OrderService;
