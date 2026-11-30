import { OrderStatus } from "../enums/order.enum";
import { Product } from "./product";
import { Member } from "./member";
import { Payment } from "./payment";

export interface OrderItem {
  _id: string;
  itemQuantity: number;
  itemPrice: number;
  orderId: string;
  productId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  _id: string;
  orderTotal: number;
  orderDelivery: number;
  orderStatus: OrderStatus;
  memberId: string;
  sellerId: string;
  createdAt: Date;
  updatedAt: Date;
  /** from aggregations **/
  orderItems: OrderItem[];
  productData: Product[];
  memberData?: Member; // buyer (seller view)
  sellerData?: Member; // florist (buyer view)
  paymentData?: Payment[]; // successful payment (buyer view), empty = unpaid
}

export interface OrderItemInput {
  itemQuantity: number;
  productId: string;
}

export interface OrderInquiry {
  page: number;
  limit: number;
  orderStatus?: OrderStatus;
}

export interface OrderUpdateInput {
  orderId: string;
  orderStatus: OrderStatus;
}
