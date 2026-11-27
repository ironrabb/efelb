import mongoose, { Schema } from "mongoose";

const favoriteSchema = new Schema(
  {
    memberId: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
  },
  { timestamps: true },
);
favoriteSchema.index({ memberId: 1, productId: 1 }, { unique: true });

export default mongoose.model("Favorite", favoriteSchema);
