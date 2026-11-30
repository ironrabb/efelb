import { Request, Response } from "express";
import { T } from "../libs/types/common";
import Errors, { HttpCode } from "../libs/Errors";
import { alertAndGo } from "./admin.controller";
import { ExtendedRequest } from "../libs/types/member";
import { OrderInquiry, OrderUpdateInput } from "../libs/types/order";
import { OrderStatus } from "../libs/enums/order.enum";
import OrderService from "../models/Order.service";

const orderService = new OrderService();

const toInquiry = (query: T): OrderInquiry => {
  const inquiry: OrderInquiry = {
    page: Math.max(1, Number(query.page) || 1),
    limit: Math.min(50, Math.max(1, Number(query.limit) || 20)),
  };
  if (Object.values(OrderStatus).includes(query.orderStatus))
    inquiry.orderStatus = query.orderStatus as OrderStatus;
  return inquiry;
};

const orderController: T = {};
orderController.createOrder = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("createOrder");
    const result = await orderService.createOrder(req.member, req.body); // savatdagi gullar: [{productId, itemQuantity}]

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, createOrder:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.getMyOrders = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("getMyOrders");
    const result = await orderService.getMyOrders(req.member, toInquiry(req.query));

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getMyOrders:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.getSellerOrders = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("getSellerOrders");
    const result = await orderService.getSellerOrders(req.member, toInquiry(req.query));

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getSellerOrders:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

orderController.updateOrder = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("updateOrder");
    const input: OrderUpdateInput = req.body; // {orderId, orderStatus}
    const result = await orderService.updateOrder(req.member, input);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, updateOrder:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** SSR */
orderController.getAllOrders = async (req: Request, res: Response) => {
  try {
    console.log("getAllOrders");
    const { orders, customers } = await orderService.getAdminOrders();

    res.render("orders", { orders, customers });
  } catch (err) {
    console.log("Error, getAllOrders:", err);
    alertAndGo(res, err, "/admin/dashboard");
  }
};

orderController.updateChosenOrder = async (req: Request<{ id: string }>, res: Response) => {
  try {
    console.log("updateChosenOrder");
    const result = await orderService.updateChosenOrder(req.params.id, req.body);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenOrder:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default orderController;
