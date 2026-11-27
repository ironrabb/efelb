import mongoose, { Schema } from "mongoose";
import {
  ProductCollection,
  ProductSize,
  ProductStatus,
} from "../libs/enums/product.enum";

const productSchema = new Schema(
  {
    productStatus: {
      type: String,
      enum: ProductStatus,
      default: ProductStatus.PENDING,
      index: true,
    },

    productCollection: {
      type: String,
      enum: ProductCollection,
      required: true,
    },

    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    productPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    productLeftCount: {
      type: Number,
      required: true,
      min: 0,
    },

    productSize: {
      type: String,
      enum: ProductSize,
      default: ProductSize.NORMAL,
    },

    productDesc: {
      type: String,
      maxlength: 2000,
    },

    productImages: {
      type: [String],
      default: [],
    },

    productViews: {
      type: Number,
      default: 0,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },
  },
  { timestamps: true }, // updatedAt, createdAt
);

export default mongoose.model("Product", productSchema);
