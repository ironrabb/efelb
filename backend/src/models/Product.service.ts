import mongoose, { ObjectId } from "mongoose";
import ProductModel from "../schema/Product.model";
import Errors, { HttpCode, Message } from "../libs/Errors";
import {
  Product,
  ProductInput,
  ProductInquiry,
  ProductUpdateInput,
} from "../libs/types/product";
import { Member } from "../libs/types/member";
import { T } from "../libs/types/common";
import { ProductStatus } from "../libs/enums/product.enum";
import { MemberStatus, MemberType } from "../libs/enums/member.enum";
import { ViewGroup } from "../libs/enums/view.enum";
import { ViewInput } from "../libs/types/view";
import { isValidId, shapeIntoMongooseObjectId } from "../libs/config";
import ViewService from "./View.service";

const CONTENT_FIELDS = [
  "productCollection",
  "productName",
  "productPrice",
  "productLeftCount",
  "productSize",
  "productDesc",
] as const;
const ORDERS = ["createdAt", "productPrice", "productViews"];

/** Attaches the seller and hides products of blocked/deleted sellers. */
export const sellerLookup = [
  {
    $lookup: {
      from: "members",
      localField: "memberId",
      foreignField: "_id",
      as: "memberData",
    },
  },
  { $unwind: "$memberData" },
  { $match: { "memberData.memberStatus": MemberStatus.ACTIVE } },
  { $project: { "memberData.memberPassword": 0 } },
];

const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class ProductService {
  private readonly productModel;
  public viewService;

  constructor() {
    this.productModel = ProductModel;
    this.viewService = new ViewService();
  }

  private pickContent(input: T): ProductUpdateInput {
    const result: T = {};
    for (const field of CONTENT_FIELDS) {
      if (input?.[field] === undefined) continue;
      if (typeof input[field] === "object")
        throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);
      result[field] = input[field];
    }
    return result;
  }

  /** SPA */
  public async getProducts(inquiry: ProductInquiry): Promise<Product[]> {
    const match: T = { productStatus: ProductStatus.PROCESS };

    if (inquiry.productCollection)
      match.productCollection = inquiry.productCollection;
    if (inquiry.search)
      match.productName = {
        $regex: new RegExp(escapeRegex(inquiry.search), "i"),
      };
    if (inquiry.memberId && isValidId(inquiry.memberId))
      match.memberId = shapeIntoMongooseObjectId(inquiry.memberId);

    const order = ORDERS.includes(inquiry.order) ? inquiry.order : "createdAt";
    const sort: T =
      order === "productPrice" ? { [order]: 1 } : { [order]: -1, _id: -1 };
    const page = Math.max(1, inquiry.page || 1);
    const limit = Math.min(50, Math.max(1, inquiry.limit || 9));

    const result = await this.productModel
      .aggregate([
        { $match: match },
        ...sellerLookup,
        { $sort: sort },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      ])
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  public async getProduct(
    memberId: ObjectId | null,
    id: string,
  ): Promise<Product> {
    if (!isValidId(id))
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    const productId = shapeIntoMongooseObjectId(id);

    const [result] = await this.productModel
      .aggregate([
        { $match: { _id: productId, productStatus: ProductStatus.PROCESS } },
        ...sellerLookup,
      ])
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    if (memberId) {
      // Check View Log Existence
      const input: ViewInput = {
        memberId: memberId,
        viewRefId: productId,
        viewGroup: ViewGroup.PRODUCT,
      };
      const existView = await this.viewService.checkViewExistence(input);

      // Insert New View Log & Increase Counts
      if (!existView) {
        await this.viewService.insertMemberView(input);
        await this.productModel
          .updateOne({ _id: productId }, { $inc: { productViews: +1 } })
          .exec();
        result.productViews += 1;
      }
    }

    return result;
  }

  public async getMyProducts(member: Member): Promise<Product[]> {
    const result = await this.productModel
      .find({
        memberId: member._id,
        productStatus: { $ne: ProductStatus.DELETE },
      })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return result as unknown as Product[];
  }

  public async createProduct(
    member: Member,
    input: ProductInput,
  ): Promise<Product> {
    try {
      const data: ProductInput = {
        ...(this.pickContent(input) as ProductInput),
        productImages: input.productImages,
        memberId: member._id,
        productStatus:
          member.memberType === MemberType.ADMIN
            ? ProductStatus.PROCESS
            : ProductStatus.PENDING,
      };
      return (await this.productModel.create(data)) as unknown as Product;
    } catch (err) {
      console.error("Error, model:createProduct:", err);
      if (err instanceof Errors) throw err;
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async updateMyProduct(
    member: Member,
    id: string,
    input: ProductUpdateInput,
  ): Promise<Product> {
    if (!isValidId(id))
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    const product = await this.productModel
      .findOne({
        _id: id,
        memberId: member._id,
        productStatus: { $ne: ProductStatus.DELETE },
      })
      .exec();
    if (!product) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    if (product.productStatus === ProductStatus.BLOCK)
      throw new Errors(HttpCode.FORBIDDEN, Message.NOT_ALLOWED);

    const update: T = this.pickContent(input);
    if (input.productImages?.length) update.productImages = input.productImages;
    const contentChanged = Object.keys(update).length > 0;

    const nextStatus = input.productStatus;
    if (nextStatus !== undefined) {
      // Sellers may pause/resume an approved flower or delete it, nothing else.
      const allowed =
        nextStatus === ProductStatus.DELETE ||
        (nextStatus === ProductStatus.PAUSE &&
          product.productStatus === ProductStatus.PROCESS) ||
        (nextStatus === ProductStatus.PROCESS &&
          product.productStatus === ProductStatus.PAUSE);
      if (!allowed) throw new Errors(HttpCode.FORBIDDEN, Message.NOT_ALLOWED);
      update.productStatus = nextStatus;
    }
    // Edited content goes back to admin review.
    if (contentChanged && nextStatus !== ProductStatus.DELETE)
      update.productStatus = ProductStatus.PENDING;

    try {
      product.set(update);
      return (await product.save()) as unknown as Product;
    } catch (err) {
      console.error("Error, model:updateMyProduct:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);
    }
  }

  /** SSR */
  public async getAllProducts(): Promise<Product[]> {
    const result = await this.productModel
      .find({ productStatus: { $ne: ProductStatus.DELETE } })
      .sort({ createdAt: -1 })
      .populate("memberId", "memberNick memberPhone")
      .lean()
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result as unknown as Product[];
  }

  public async updateChosenProduct(
    id: string,
    input: ProductUpdateInput,
  ): Promise<Product> {
    const status = input?.productStatus;
    if (
      !isValidId(id) ||
      ![ProductStatus.PROCESS, ProductStatus.BLOCK, ProductStatus.DELETE].includes(
        status as ProductStatus,
      )
    )
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_INPUT);

    const result = await this.productModel
      .findOneAndUpdate(
        { _id: new mongoose.Types.ObjectId(id) },
        { $set: { productStatus: status } },
        { new: true },
      )
      .lean()
      .exec();
    if (!result) throw new Errors(HttpCode.BAD_REQUEST, Message.UPDATE_FAILED);

    return result as unknown as Product;
  }
}

export default ProductService;
