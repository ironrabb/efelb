import FavoriteModel from "../schema/Favorite.model";
import ProductModel from "../schema/Product.model";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { Member } from "../libs/types/member";
import { Product } from "../libs/types/product";
import { ProductStatus } from "../libs/enums/product.enum";
import { isValidId, shapeIntoMongooseObjectId } from "../libs/config";
import { sellerLookup } from "./Product.service";

class FavoriteService {
  private readonly favoriteModel;
  private readonly productModel;

  constructor() {
    this.favoriteModel = FavoriteModel;
    this.productModel = ProductModel;
  }

  public async toggleFavorite(
    member: Member,
    id: string,
  ): Promise<{ isFavorite: boolean }> {
    if (!isValidId(id))
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    const productId = shapeIntoMongooseObjectId(id);

    const exist = await this.productModel
      .exists({ _id: productId, productStatus: ProductStatus.PROCESS })
      .exec();
    if (!exist) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    const removed = await this.favoriteModel
      .findOneAndDelete({ memberId: member._id, productId })
      .exec();
    if (removed) return { isFavorite: false };

    await this.favoriteModel.create({ memberId: member._id, productId });
    return { isFavorite: true };
  }

  public async getFavoriteIds(member: Member): Promise<string[]> {
    const result = await this.favoriteModel
      .find({ memberId: member._id })
      .select("productId")
      .lean()
      .exec();
    return result.map((ele) => String(ele.productId));
  }

  public async getFavorites(member: Member): Promise<Product[]> {
    const ids = await this.favoriteModel
      .find({ memberId: member._id })
      .sort({ createdAt: -1 })
      .select("productId")
      .lean()
      .exec();

    return await this.productModel
      .aggregate([
        {
          $match: {
            _id: { $in: ids.map((ele) => ele.productId) },
            productStatus: ProductStatus.PROCESS,
          },
        },
        ...sellerLookup,
        { $sort: { createdAt: -1 } },
      ])
      .exec();
  }
}

export default FavoriteService;
