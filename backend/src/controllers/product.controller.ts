import { Request, Response } from "express";
import { ObjectId } from "mongoose";
import { T } from "../libs/types/common";
import ProductService from "../models/Product.service";
import FavoriteService from "../models/Favorite.service";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { ExtendedRequest } from "../libs/types/member";
import {
  ProductInput,
  ProductInquiry,
  ProductUpdateInput,
} from "../libs/types/product";
import { ProductCollection } from "../libs/enums/product.enum";

const productService = new ProductService();
const favoriteService = new FavoriteService();

const uploadedPaths = (files?: Express.Multer.File[]) =>
  (files ?? []).map((ele) => ele.path.replace(/\\/g, "/"));

const productController: T = {};
/** SPA */
productController.getProducts = async (req: Request, res: Response) => {
  try {
    console.log("getProducts");
    const { page, limit, order, productCollection, search, memberId } =
      req.query;
    const inquiry: ProductInquiry = {
      order: String(order),
      page: Number(page),
      limit: Number(limit),
    };

    if (
      Object.values(ProductCollection).includes(
        productCollection as ProductCollection,
      )
    )
      inquiry.productCollection = productCollection as ProductCollection;
    if (typeof search === "string" && search.trim())
      inquiry.search = search.trim().slice(0, 60);
    if (typeof memberId === "string") inquiry.memberId = memberId;

    const result = await productService.getProducts(inquiry);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getProduct = async (
  req: ExtendedRequest & { params: { id: string } },
  res: Response,
) => {
  try {
    console.log("getProduct");
    const { id } = req.params;
    const memberId: ObjectId | null = req.member?._id ?? null;
    const result = await productService.getProduct(memberId, id);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getMyProducts = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getMyProducts");
    const result = await productService.getMyProducts(req.member);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getMyProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.createProduct = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("createProduct");
    if (!req.files?.length)
      throw new Errors(HttpCode.BAD_REQUEST, Message.UPLOAD_FAILED);

    const data: ProductInput = req.body;
    data.productImages = uploadedPaths(req.files);

    const result = await productService.createProduct(req.member, data);

    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, createProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.updateMyProduct = async (
  req: ExtendedRequest & { params: { id: string } },
  res: Response,
) => {
  try {
    console.log("updateMyProduct");
    const input: ProductUpdateInput = req.body ?? {};
    input.productImages = uploadedPaths(req.files);

    const result = await productService.updateMyProduct(
      req.member,
      req.params.id,
      input,
    );

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, updateMyProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** FAVORITE */
productController.toggleFavorite = async (
  req: ExtendedRequest & { params: { id: string } },
  res: Response,
) => {
  try {
    console.log("toggleFavorite");
    const result = await favoriteService.toggleFavorite(
      req.member,
      req.params.id,
    );

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, toggleFavorite:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getFavorites = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getFavorites");
    const result = await favoriteService.getFavorites(req.member);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getFavorites:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getFavoriteIds = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getFavoriteIds");
    const result = await favoriteService.getFavoriteIds(req.member);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getFavoriteIds:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** SSR */
productController.getAllProducts = async (req: Request, res: Response) => {
  try {
    console.log("getAllProducts");
    const data = await productService.getAllProducts();

    res.render("products", { products: data });
  } catch (err) {
    console.log("Error, getAllProducts:", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(
      `<script> alert("${message}"); window.location.replace('/admin') </script>`,
    );
  }
};

productController.updateChosenProduct = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    console.log("updateChosenProduct");
    const result = await productService.updateChosenProduct(
      req.params.id,
      req.body,
    );

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default productController;
