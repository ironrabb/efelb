import { ObjectId } from "mongoose";
import OrderModel from "../schema/Order.model";
import OrderItemModel from "../schema/OrderItem.model";
import ProductModel from "../schema/Product.model";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { Member } from "../libs/types/member";
import { Product } from "../libs/types/product";
import { T } from "../libs/types/common";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from "../libs/types/order";
import { OrderStatus } from "../libs/enums/order.enum";
import { ProductStatus } from "../libs/enums/product.enum";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_FROM,
  isValidId,
  shapeIntoMongooseObjectId,
} from "../libs/config";
import { sellerLookup } from "./Product.service";
import PaymentModel from "../schema/Payment.model";
import { PaymentStatus } from "../libs/enums/payment.enum";

/** Buyer may: pay a paused order, cancel it, confirm a processed one. */
const BUYER_TRANSITIONS: Record<string, OrderStatus> = {
  [OrderStatus.PROCESS]: OrderStatus.PAUSE,
  [OrderStatus.DELETE]: OrderStatus.PAUSE,
  [OrderStatus.FINISH]: OrderStatus.PROCESS,
};

const memberProjection = (as: string) => ({
  $lookup: {
    from: "members",
    localField: as === "memberData" ? "memberId" : "sellerId",
    foreignField: "_id",
    as,
    pipeline: [
      { $project: { memberNick: 1, memberPhone: 1, memberAddress: 1, memberImage: 1 } },
    ],
  },
});

const orderDetailLookup = [
  {
    // orders._id === orderItems.orderId
    $lookup: {
      from: "orderItems",
      localField: "_id",
      foreignField: "orderId",
      as: "orderItems",
    },
  },
  {
    // orderItems[].productId === products._id
    $lookup: {
      from: "products",
      localField: "orderItems.productId",
      foreignField: "_id",
      as: "productData",
    },
  },
];

class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly productModel;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.productModel = ProductModel;
  }

  private parseItems(input: unknown): OrderItemInput[] {
    if (!Array.isArray(input) || !input.length || input.length > 30)
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    // Merge duplicates so the stock check sees the real total per flower.
    const merged = new Map<string, number>();
    for (const item of input) {
      const quantity = Number(item?.itemQuantity);
      if (!isValidId(item?.productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)
        throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);
      merged.set(item.productId, (merged.get(item.productId) ?? 0) + quantity);
    }
    return [...merged].map(([productId, itemQuantity]) => ({ productId, itemQuantity }));
  }

  public async createOrder(member: Member, input: unknown): Promise<Order[]> {
    const items = this.parseItems(input);
    const memberId = shapeIntoMongooseObjectId(member._id);

    const products: Product[] = await this.productModel
      .aggregate([
        {
          $match: {
            _id: { $in: items.map((ele) => shapeIntoMongooseObjectId(ele.productId)) },
            productStatus: ProductStatus.PROCESS,
          },
        },
        ...sellerLookup,
      ])
      .exec();
    if (products.length !== items.length)
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    if (products.some((ele) => String(ele.memberId) === String(memberId)))
      throw new Errors(HttpCode.FORBIDDEN, Message.NOT_ALLOWED);

    const productById = new Map(products.map((ele) => [String(ele._id), ele]));
    const reserved: OrderItemInput[] = [];
    const createdOrderIds: ObjectId[] = [];

    try {
      // 1. Reserve stock atomically, item by item.
      for (const item of items) {
        const result = await this.productModel
          .updateOne(
            {
              _id: item.productId,
              productStatus: ProductStatus.PROCESS,
              productLeftCount: { $gte: item.itemQuantity },
            },
            { $inc: { productLeftCount: -item.itemQuantity } },
          )
          .exec();
        if (!result.modifiedCount)
          throw new Errors(HttpCode.BAD_REQUEST, Message.OUT_OF_STOCK);
        reserved.push(item);
      }

      // 2. One order per florist, prices from the DB.
      const bySeller = new Map<string, OrderItemInput[]>();
      for (const item of items) {
        const sellerId = String(productById.get(item.productId)!.memberId);
        bySeller.set(sellerId, [...(bySeller.get(sellerId) ?? []), item]);
      }

      const orders: Order[] = [];
      for (const [sellerId, sellerItems] of bySeller) {
        const amount = sellerItems.reduce(
          (sum, item) => sum + productById.get(item.productId)!.productPrice * item.itemQuantity,
          0,
        );
        const delivery = amount < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;

        const newOrder = await this.orderModel.create({
          orderTotal: amount + delivery,
          orderDelivery: delivery,
          memberId: memberId,
          sellerId: shapeIntoMongooseObjectId(sellerId),
        });
        createdOrderIds.push(newOrder._id as unknown as ObjectId);

        await this.orderItemModel.insertMany(
          sellerItems.map((item) => ({
            itemQuantity: item.itemQuantity,
            itemPrice: productById.get(item.productId)!.productPrice,
            orderId: newOrder._id,
            productId: shapeIntoMongooseObjectId(item.productId),
          })),
        );
        orders.push(newOrder as unknown as Order);
      }

      return orders;
    } catch (err) {
      console.log("Error, model:createOrder:", err);
      // Roll back: give the stock back and drop half-written orders.
      await Promise.all(
        reserved.map((item) =>
          this.productModel
            .updateOne({ _id: item.productId }, { $inc: { productLeftCount: item.itemQuantity } })
            .exec(),
        ),
      );
      if (createdOrderIds.length) {
        await this.orderItemModel.deleteMany({ orderId: { $in: createdOrderIds } }).exec();
        await this.orderModel.deleteMany({ _id: { $in: createdOrderIds } }).exec();
      }
      if (err instanceof Errors) throw err;
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async findOrders(match: T, inquiry: OrderInquiry, contact: string): Promise<Order[]> {
    const result = await this.orderModel
      .aggregate([
        { $match: match },
        { $sort: { updatedAt: -1 } },
        { $skip: (inquiry.page - 1) * inquiry.limit },
        { $limit: inquiry.limit },
        ...orderDetailLookup,
        memberProjection(contact),
        { $unwind: { path: `$${contact}`, preserveNullAndEmptyArrays: true } },
        {
          // successful payment of this order (Payments page shows paid / unpaid)
          $lookup: {
            from: "payments",
            localField: "_id",
            foreignField: "orderId",
            as: "paymentData",
            pipeline: [
              { $match: { paymentStatus: "PAID" } },
              { $project: { paymentMethod: 1, paymentAmount: 1, paymentCurrency: 1, paidAt: 1 } },
            ],
          },
        },
      ])
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  /** Buyer: own orders + florist contact. */
  public async getMyOrders(member: Member, inquiry: OrderInquiry): Promise<Order[]> {
    const match: T = {
      memberId: shapeIntoMongooseObjectId(member._id),
      orderStatus: inquiry.orderStatus ?? { $ne: OrderStatus.DELETE },
    };
    return await this.findOrders(match, inquiry, "sellerData");
  }

  /** Florist: orders for own flowers + buyer contact. */
  public async getSellerOrders(member: Member, inquiry: OrderInquiry): Promise<Order[]> {
    const match: T = {
      sellerId: shapeIntoMongooseObjectId(member._id),
      orderStatus: inquiry.orderStatus ?? { $ne: OrderStatus.DELETE },
    };
    return await this.findOrders(match, inquiry, "memberData");
  }

  /** SSR: dashboard numbers — orders of the last 7 days, confirmed revenue of the last 30 days. */
  public async getAdminStats(): Promise<{ newOrders: number; revenue: number }> {
    const week = new Date(Date.now() - 7 * 86400000);
    const month = new Date(Date.now() - 30 * 86400000);
    const [newOrders, [revenue]] = await Promise.all([
      this.orderModel.countDocuments({ createdAt: { $gte: week }, orderStatus: { $ne: OrderStatus.DELETE } }).exec(),
      this.orderModel
        .aggregate([
          { $match: { createdAt: { $gte: month }, orderStatus: { $in: [OrderStatus.PROCESS, OrderStatus.FINISH] } } },
          { $group: { _id: null, total: { $sum: "$orderTotal" } } },
        ])
        .exec(),
    ]);
    return { newOrders, revenue: revenue?.total ?? 0 };
  }

  public async updateOrder(member: Member, input: OrderUpdateInput): Promise<Order> {
    const fromStatus = BUYER_TRANSITIONS[input?.orderStatus];
    if (!isValidId(input?.orderId) || !fromStatus)
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const orderId = shapeIntoMongooseObjectId(input.orderId);
    // "I received it" only after the order is paid, otherwise payment could be skipped.
    if (
      input.orderStatus === OrderStatus.FINISH &&
      !(await PaymentModel.exists({ orderId, paymentStatus: PaymentStatus.PAID }).exec())
    )
      throw new Errors(HttpCode.BAD_REQUEST, Message.PAY_FIRST);
    // Status condition in the filter makes the transition atomic.
    const result = await this.orderModel
      .findOneAndUpdate(
        {
          _id: orderId,
          memberId: shapeIntoMongooseObjectId(member._id),
          orderStatus: fromStatus,
        },
        { orderStatus: input.orderStatus },
        { new: true },
      )
      .exec();
    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    if (input.orderStatus === OrderStatus.DELETE) await this.restoreStock(orderId);

    return result as unknown as Order;
  }

  /** A cancelled order gives its flowers back to the shop. */
  private async restoreStock(orderId: ObjectId): Promise<void> {
    const items = await this.orderItemModel.find({ orderId }).lean().exec();
    await Promise.all(
      items.map((item) =>
        this.productModel
          .updateOne({ _id: item.productId }, { $inc: { productLeftCount: item.itemQuantity } })
          .exec(),
      ),
    );
  }

  /** SSR: every order with buyer, florist and flowers, plus a per-customer summary. */
  public async getAdminOrders(): Promise<{ orders: Order[]; customers: T[] }> {
    // shortcut: loads all orders (fine for hundreds); paginate + aggregate counts when it grows.
    const orders: Order[] = await this.orderModel
      .aggregate([
        { $sort: { createdAt: -1 } },
        ...orderDetailLookup,
        memberProjection("memberData"),
        { $unwind: { path: "$memberData", preserveNullAndEmptyArrays: true } },
        memberProjection("sellerData"),
        { $unwind: { path: "$sellerData", preserveNullAndEmptyArrays: true } },
      ])
      .exec();

    const byMember = new Map<string, T>();
    for (const order of orders) {
      const key = String(order.memberId);
      const row = byMember.get(key) ?? {
        memberId: key,
        member: order.memberData,
        total: 0,
        spent: 0,
        [OrderStatus.PAUSE]: 0,
        [OrderStatus.PROCESS]: 0,
        [OrderStatus.FINISH]: 0,
        [OrderStatus.DELETE]: 0,
      };
      row.total += 1;
      row[order.orderStatus] += 1;
      if (order.orderStatus !== OrderStatus.DELETE) row.spent += order.orderTotal;
      byMember.set(key, row);
    }
    const customers = [...byMember.values()].sort((a, b) => b.total - a.total || b.spent - a.spent);

    return { orders, customers };
  }

  /** SSR: admin fixes a problem order. Cancelled orders stay cancelled (their stock is already back). */
  public async updateChosenOrder(id: string, input: { orderStatus?: OrderStatus }): Promise<Order> {
    const status = input?.orderStatus;
    if (!isValidId(id) || !Object.values(OrderStatus).includes(status as OrderStatus))
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const orderId = shapeIntoMongooseObjectId(id);
    const result = await this.orderModel
      .findOneAndUpdate(
        { _id: orderId, orderStatus: { $ne: OrderStatus.DELETE } },
        { orderStatus: status },
        { new: true },
      )
      .exec();
    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    if (status === OrderStatus.DELETE) await this.restoreStock(orderId);

    return result as unknown as Order;
  }
}

export default OrderService;
