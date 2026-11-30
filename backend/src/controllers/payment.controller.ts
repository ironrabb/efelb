import { Request, Response } from "express";
import { T } from "../libs/types/common";
import Errors, { HttpCode } from "../libs/Errors";
import { ExtendedRequest } from "../libs/types/member";
import PaymentService from "../models/Payment.service";

const paymentService = new PaymentService();

const paymentController: T = {};
paymentController.getConfig = async (req: Request, res: Response) => {
  try {
    console.log("getConfig");
    const result = await paymentService.getConfig();

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getConfig:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

paymentController.createPayment = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("createPayment");
    const result = await paymentService.createPayment(req.member, req.body); // {orderId, paymentMethod}

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, createPayment:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

paymentController.confirmToss = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("confirmToss");
    const result = await paymentService.confirmToss(req.member, req.body); // {paymentKey, orderId, amount}

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, confirmToss:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

paymentController.capturePaypal = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("capturePaypal");
    const result = await paymentService.capturePaypal(req.member, req.body); // {paymentId}

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, capturePaypal:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** Payme Merchant API endpoint: Payme calls it (Basic auth), answers are always HTTP 200 JSON-RPC. */
paymentController.paymeRpc = async (req: Request, res: Response) => {
  console.log("paymeRpc", req.body?.method);
  res.status(HttpCode.OK).json(await paymentService.paymeRpc(req.get("authorization"), req.body));
};

export default paymentController;
